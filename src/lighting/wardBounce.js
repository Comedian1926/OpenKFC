import {wardCell} from '../capital/wardCell.js'
import {DataTexture,LinearFilter,Vector2,Vector3} from 'three'
import {inflateSync} from 'three/addons/libs/fflate.module.js'

const size=36, side=3*size, count=72*72
const headerSize=8+count*4
function header(bytes,total){
  if(bytes.length<headerSize)throw Error('Short ward light header')
  const index=new DataView(bytes.buffer,bytes.byteOffset,bytes.length)
  const offset=i=>index.getUint32(4+4*i,true)
  if(index.getUint32(0)!==0x574c4232||
    offset(0)!==8+count*4||offset(count)!==total)throw Error('Invalid ward light header')
  for(let i=0;i<count;i++)if(offset(i)>=offset(i+1))throw Error('Invalid ward light page')
  return offset
}

export function decodeWardBounce(bytes){
  const offset=header(bytes,bytes.length)
  return lightingWindow(k=>bytes.subarray(offset(k),offset(k+1)))
}

function lightingWindow(read){
  const pixels=new Uint8Array(side*side*16)
  const map=new DataTexture(pixels,side*2,side*2)
  map.name='街坊·天空与地面回光'
  map.magFilter=map.minFilter=LinearFilter
  const center=new Vector2(),sun=new Vector3()
  let cache=new Map()
  function update(p){
    const x=wardCell(p.x,144),z=wardCell(p.z,144)
    if(center.x===144*x+72&&center.y===144*z+72)return false
    const next=new Map()
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      const u=x+i+35,v=z+j+40
      if(u<0||u>=72||v<0||v>=72)throw RangeError('Outside Kaifeng lighting grid')
      const k=v*72+u
      const page=cache.get(k)??inflateSync(read(k))
      if(page.length!==size*size*8)throw Error('Invalid ward light data')
      next.set(k,page)
      for(let y=0;y<size;y++){
        // Each quadrant spans exactly the same 432 m footprint. The
        // right-hand pair holds +X, -X, +Z, -Z sky visibility.
        const row=((size*j+y)*side*2+i*size)*4
        for(let x=0;x<size;x++)for(let c=0;c<8;c++){
          const pair=page[(y*size+x)*8+c]
          const k=row+4*x+(c&3)+(c>=4?4*side:0)
          pixels[k]=(pair&15)*17
          pixels[k+8*side*side]=(pair>>4)*17
        }
      }
    }
    cache=next
    center.set(144*x+72,144*z+72)
    map.needsUpdate=true
    return true
  }
  function set(i){sun.set(i===0?.16:0,i===1?.36:0,i===2?.21:0)}
  return {map,center,sun,set,update}
}

// The 72x72 atlas is independently compressed by 144 m page. Each row
// is contiguous, so a 5x5 prefetch needs at most five range requests.
export async function loadWardBounce(stream=true,url=new URL('./ward-light.bin',import.meta.url)){
  const range=(start,end,signal)=>fetch(url,{signal,headers:{Range:'bytes='+start+'-'+(end-1)}})
  let size,offset
  try{
    const response=await (stream?range(0,headerSize):fetch(url))
    if(response.status===200)return decodeWardBounce(new Uint8Array(await response.arrayBuffer()))
    if(response.status!==206||!stream)throw Error('街坊光照读取失败 · HTTP '+response.status)
    size=Number(response.headers.get('Content-Range')?.split('/')[1])
    offset=header(new Uint8Array(await response.arrayBuffer()),size)
  }catch(error){
    if(!stream)throw error
    // A preview proxy can strip Content-Range or reject partial requests.
    // Retry once as a normal file, with the same header and page checks.
    return loadWardBounce(false,url)
  }
  let pages=new Map(),active,standby,last,full,retry=0
  const window=lightingWindow(k=>pages.get(k))
  const keyOf=p=>(wardCell(p.z,144)+41)*72+wardCell(p.x,144)+36
  // Fetching an atlas destination must never move the live lighting window.
  // Adoption of an already prepared window is synchronous on the first frame.
  function request(key){
    const x=key%72,z=Math.floor(key/72)
    const rows=[],next=new Map(),controller=new AbortController()
    for(let j=Math.max(0,z-2);j<=Math.min(71,z+2);j++){
      const a=j*72+Math.max(0,x-2),b=j*72+Math.min(71,x+2)
      let first=b+1,end=a
      for(let k=a;k<=b;k++){
        if(pages.has(k))next.set(k,pages.get(k))
        else{first=Math.min(first,k);end=k+1}
      }
      if(first>=end)continue
      rows.push((async()=>{
        const from=offset(first),to=offset(end)
        let data=full
        if(!data){
          const r=await range(from,to,controller.signal)
          if(!r.ok)throw Error('Missing ward light row')
          data=new Uint8Array(await r.arrayBuffer())
          if(r.status===200&&data.length===size)full=data
          else if(r.status!==206||data.length!==to-from)throw Error('Invalid ward light range')
        }
        const base=data.length===size?0:from
        for(let k=first;k<end;k++)next.set(k,data.slice(offset(k)-base,offset(k+1)-base))
      })())
    }
    const task={key,controller,next}
    task.ready=Promise.all(rows).then(()=>{task.complete=true})
    return task
  }
  function preview(p){
    const key=p&&keyOf(p)
    if(standby?.key===key)return standby?.ready
    standby?.controller.abort()
    standby=null
    if(!p||key===last||key===active?.key)return
    const task=standby=request(key)
    task.ready.catch(()=>{if(standby===task)standby=null})
    return task.ready
  }
  function prepare(p){
    const key=keyOf(p)
    if(active?.key===key)return active.commit
    if(active){
      const previous=active
      active=null
      previous.controller.abort()
    }
    if(key===last)return Promise.resolve()
    const task=active=standby?.key===key?standby:request(key)
    if(task===standby)standby=null
    const commit=()=>{
      if(active!==task)return
      pages=task.next
      window.update({x:(key%72-36)*144,z:(Math.floor(key/72)-41)*144})
      last=key
      active=null
    }
    if(task.complete){
      try{commit();return Promise.resolve()}
      catch(error){active=null;return Promise.reject(error)}
    }
    task.commit=task.ready.then(commit).catch(error=>{
      if(active!==task)return
      active=null
      throw error
    })
    return task.commit
  }
  function update(p){
    const key=keyOf(p)
    if(key===active?.key||key===last&&!active||performance.now()<retry)return false
    prepare(p).catch(error=>{
      retry=performance.now()+3000
      console.warn('街坊回光稍后重试',error.message)
    })
    return true
  }
  return {...window,update,prepare,preview}
}

export function applyWardBounce(shader,field,packed){
  if(!packed)shader.uniforms.wardBounce={value:field.map}
  shader.uniforms.bounceCenter={value:field.center}
  shader.uniforms.bounceSun={value:field.sun}
  shader.fragmentShader=`#define WARD_BOUNCE
    #ifdef COMPACT_WARD
      vec4 bounceSample(vec2 uv){
        vec2 at=clamp(uv*vec2(216.),vec2(.5),vec2(215.5));
        return texture2D(wardMap,(at+vec2(0.,1024.))/vec2(256.,1240.));
      }
    #else
      uniform sampler2D wardBounce;
      vec4 bounceSample(vec2 uv){return texture2D(wardBounce,uv);}
    #endif
    uniform vec2 bounceCenter;
    uniform vec3 bounceSun;
  `+shader.fragmentShader
}

export const gatherWard=`
#ifdef WARD_BOUNCE
  // Fade before the nearest edge of the three-page window even at a page crossing.
  float wardWeight=indirectMix*smoothstep(160.,310.,length(cityPosition.xz))
    *(1.-smoothstep(104.,140.,length(cameraPosition.xz-cityPosition.xz)))
    *(1.-smoothstep(6.,14.,(cityPosition.y-groundLevel)));
  if(wardWeight>0.){
    vec2 uvWard=(cityPosition.xz+surfaceNormal.xz*1.15-bounceCenter)/432.+.5;
    uvWard=clamp(uvWard,vec2(.5/108.),vec2(107.5/108.))*.5;
    float upperSky=smoothstep(1.35,5.6,(cityPosition.y-groundLevel));
    vec4 flux=mix(bounceSample(uvWard),bounceSample(uvWard+vec2(0.,.5)),upperSky);
    vec4 windowsSky=mix(bounceSample(uvWard+vec2(.5,0.)),bounceSample(uvWard+vec2(.5)),upperSky);
    vec2 facingSky=mix(windowsSky.yw,windowsSky.xz,step(vec2(0.),surfaceNormal.xz));
    // Squared normal components partition unity. Flat paving retains
    // horizontal exposure and the soffit sees reflected ground light.
    vec3 squaredSky=surfaceNormal*surfaceNormal;
    float wallSky=dot(facingSky,squaredSky.xz);
    float aperture=wallSky+squaredSky.y*flux.r;
    float shade=wardWeight*(1.-clamp(aperture,0.,1.));
    reflectedLight.indirectDiffuse*=1.-shade*vec3(.76,.68,.56);
    reflectedLight.indirectSpecular*=1.-.74*shade;
    float pavement=dot(bounceSun,flux.gba)*directMask*(1.-.86*climate.w);
    float receiver=1.-smoothstep(-.2,.85,surfaceNormal.y);
    // A wall looking out over an open lane sees more of its sunlit paving.
    receiver*=clamp(1.+.85*(wallSky-flux.r*(1.-squaredSky.y)),.45,1.42);
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.794,.56)*pavement*receiver*wardWeight;
  }
#endif
`
