import {packedProbes,unpackedProbes} from './compact.js'
import {gatherWard} from './wardBounce.js'
import {streetBounce,gatherStreet} from './streetBounce.js'
import * as T from 'three'
import {expand,unpack} from '../loading/archive.js'

// X, Z, Y order matches the offline solver. Only the active time slot lives on the GPU.
const width=256, depth=224, layers=20
const count=width*depth*layers

export function decodeProbes(compressed) {
  const raw=unpack(compressed)
  const header=new DataView(raw.buffer,raw.byteOffset,raw.length)
  if(raw.length!==16+13*count||[width,depth,layers,4].some((n,i)=>header.getUint32(4*i,true)!==n))
    throw new Error('Invalid Kaifeng radiance volume')
  const data=raw.subarray(16)
  const pixels=new Uint8Array(count*4)
  for(let i=0;i<count;i++)pixels[4*i+3]=data[12*count+i]
  const map=new T.Data3DTexture(pixels,width,depth,layers)
  map.name='汴京·间接光'
  map.minFilter=map.magFilter=T.LinearFilter
  // Read the same sky visibility as the shader. The eye adjusts gradually
  // while walking, and immediately when teleporting or switching time.
  const eye=new T.Vector3()
  const strength={value:1},streetFill={value:0}
  let current=-1, gain=0
  function skyVisibility(p){
    const x=p.x+width/2-.5,z=p.z+depth/2-.5,y=Math.max(p.y-.5,0)
    const a=Math.floor(x),b=Math.floor(z),c=Math.floor(y)
    if(a<0||a>=width-1||b<0||b>=depth-1||c>=layers-1)return 1
    const base=12*count+a+width*(b+depth*c)
    const lerp=T.MathUtils.lerp
    const row=n=>lerp(data[n],data[n+1],x-a)
    const floor=n=>lerp(row(n),row(n+width),z-b)
    return lerp(floor(base),floor(base+width*depth),y-c)/255
  }
  function adapt(p,dt,field){
    const local=1-T.MathUtils.smoothstep(skyVisibility(p),.02,.33)
    const outer=field?T.MathUtils.smoothstep(Math.max(Math.abs(p.x),Math.abs(p.z)),95,113):0
    const shadow=outer?Math.max(local,.66*outer*field.cover(p)):local
    const target=1+shadow*[.68,1.12,.38,.054][current]
    if(!gain||eye.distanceToSquared(p)>16)gain=target
    else gain=T.MathUtils.damp(gain,target,gain<target?2.9:5.6,dt)
    eye.copy(p)
    return gain
  }
  function set(phase){
    if(!Number.isInteger(phase)||phase<0||phase>3)throw new RangeError('Unknown light phase')
    if(phase===current)return
    const first=3*count*phase
    for(let i=0;i<count;i++){
      pixels[4*i]=data[first+i]
      pixels[4*i+1]=data[first+count+i]
      pixels[4*i+2]=data[first+2*count+i]
    }
    map.needsUpdate=true
    streetFill.value=[.083,.394,.108,0][phase]
    current=phase
    gain=0
  }
  return {map,strength,streetFill,skyVisibility,adapt,set}
}

export function entryVisibility(bytes){
  const raw=unpack(bytes)
  const w=192,h=96
  if(raw.length!==4*w*h*h)throw new Error('Invalid entry visibility field')
  const map=new T.Data3DTexture(raw,w,h,h)
  map.name='樊楼·檐下可见度'
  map.minFilter=map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return {map,strength:{value:1}}
}

export function shopVisibility(bytes){
  const raw=unpack(bytes)
  if(raw.length!==144*192*256)throw new Error('Invalid shop visibility field')
  const map=new T.Data3DTexture(raw,144,192,256)
  map.name='南门大街·梁下遮蔽'
  map.format=T.RedFormat
  map.minFilter=map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}

async function get(url){
  const source=await fetch(url)
  if(!source.ok)throw new Error('Could not load the baked lighting')
  return expand(source)
}

// Both TSL backends sample the same two volumes. The extra visibility
// fields belong to the GLSL material hooks below.
export async function loadCityProbes(withStreet=true){
  const [city,street]=await Promise.all([
    get(new URL('./kaifeng.bin',import.meta.url)),withStreet?get(new URL('./street.bin',import.meta.url)):null
  ])
  const base=decodeProbes(city)
  if(!withStreet)return base
  const bounce=streetBounce(street)
  return {...base,bounce,
    set(phase){base.set(phase);bounce.set(phase)}}
}

export async function loadProbes(){
  const [base,entry,shops]=await Promise.all([
    loadCityProbes(),get(new URL('./entry.bin',import.meta.url)),get(new URL('./shops.bin',import.meta.url))
  ])
  return {...base,entry:entryVisibility(entry),shops:shopVisibility(shops)}
}

// Replace the uniform hemisphere's occluded part, preserving direct sun and
// shadow maps. The receiver offset keeps the lookup on its side of the wall.
export function illuminate(shader,probes) {
  const packed=probes.compact
  shader.uniforms.probeField={value:packed?.volume??probes.map}
  shader.uniforms.indirectMix=probes.strength
  shader.uniforms.streetFill=probes.streetFill
  shader.uniforms.entryMix=probes.entry.strength
  if(!packed){
    shader.uniforms.entryField={value:probes.entry.map}
    shader.uniforms.streetField={value:probes.bounce.map}
    shader.uniforms.shopField={value:probes.shops}
  }
  shader.fragmentShader=(packed?packedProbes:unpackedProbes)+'uniform float indirectMix,entryMix,streetFill;\n'+
    shader.fragmentShader.replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      vec3 surfaceNormal=normal*mat3(viewMatrix);
      // A travelling break in the clouds crosses roofs and road together.
      vec2 shadowAt=cityPosition.xz*.048+vec2(.016,.007)*weatherSeconds;
      float sunGap=weatherNoise(shadowAt)+.31*weatherNoise(shadowAt*2.71);
      float directMask=mix(.665,1.054,smoothstep(.31,.96,sunGap));
      reflectedLight.directDiffuse*=directMask;
      reflectedLight.directSpecular*=directMask;
      // The city field has finite support. The travelling cloud and the
      // local ward bake must still run outside the original city centre.
      vec3 probePoint=cityPosition+.58*surfaceNormal;
      vec3 probeUVW=(probePoint.xzy+vec3(128.,112.,0.))/vec3(256.,224.,20.);
      vec3 border=vec3(128.,112.,20.)-vec3(abs(probePoint.xz),probePoint.y);
      float coverage=indirectMix*smoothstep(.3,4.,min(border.x,min(border.y,border.z)));
      float row=abs(cityPosition.x);
      if(coverage>0.){
        vec4 sampleLight=cityBake(probeUVW);
        float skyView=sqrt(sampleLight.a);
        float exposureToSky=.392+.644*skyView;
        vec3 bounced=sampleLight.rgb*sampleLight.rgb;
        // Lower-facing eaves receive more of the ground's reflected light.
        float returnGain=1.39-.75*surfaceNormal.y;
        // Compress very local emissive hits so saturated lanterns retain their hue.
        vec3 diffuseReturn=bounced*returnGain/(1.+.61*bounced.r);
        // On the east side of South Street the sun is behind the roof. A
        // broad return from the sunlit opposite row compensates for the
        // direction lost in scalar probes. Fade behind the shop windows.
        vec2 marginToRow=vec2(5.3,29.)-abs(cityPosition.xz-vec2(9.,66.));
        float shopLight=streetFill*smoothstep(0.,3.,min(marginToRow.x,marginToRow.y))
          *(1.-smoothstep(5.6,8.2,cityPosition.y));
        diffuseReturn+=vec3(.972,.889,.796)*shopLight*(.23+.77*max(0.,-surfaceNormal.x))
          *(.56+.44*skyView);
        // Sunlit pavement returns light into both rows of recessed workshops.
        // Only surfaces facing the opening receive this directional component.
        float doorway=smoothstep(9.,10.2,row)*(1.-smoothstep(10.8,15.,row))
          *(1.-smoothstep(23.,28.,abs(cityPosition.z-66.)))
          *(1.-smoothstep(2.5,3.6,cityPosition.y));
        float opening=max(0.,-sign(cityPosition.x)*surfaceNormal.x);
        diffuseReturn+=doorway*(.065+.47*streetFill)*vec3(1.,.812,.564)
          *(.27+.73*opening)*(1.-.68*skyView);
        ${gatherStreet}
        // The pavement is a broad source below the eaves. Keep the bounce
        // on inward-facing wood and soffits, off the pavement and roof tops.
        float fascia=(1.-smoothstep(.05,.8,surfaceNormal.y))*smoothstep(.4,1.8,cityPosition.y)
          *(1.-smoothstep(5.4,8.4,cityPosition.y));
        diffuseReturn+=vec3(.176,.128,.079)*streetFill*insideStreet*fascia
          *(.33+.67*opening)*(.57+.43*skyView);
        // North face of Tingyu receives a cooler return across the canal.
        float riverFront=(1.-smoothstep(7.8,10.,abs(cityPosition.x+32.)))
          *(1.-smoothstep(1.2,3.4,abs(cityPosition.z-24.5)));
        diffuseReturn+=riverFront*vec3(.34,.415,.486)*streetFill*
          (.27+.73*max(0.,-surfaceNormal.z));
        diffuseReturn*=mix(vec3(1.08,.996,.896),vec3(.51,.604,.716),climate.w);
        diffuseReturn+=climate.y*vec3(.087,.099,.123)*returnGain*skyView;
        reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,
          reflectedLight.indirectDiffuse*exposureToSky*mix(vec3(.78,.855,.95),vec3(1.05,1.02,.98),skyView)+diffuseColor.rgb*diffuseReturn,coverage);
        reflectedLight.indirectSpecular*=mix(1.,.24+.76*skyView,coverage);
      }
      ${gatherWard}
      // 6.25 cm cells resolve brackets and door reveals the city probes miss.
      // A planar receiver sees half the sphere and has a first moment of .25.
      float entryAO=1.;
      // Same slot order as shop-visibility.h. A whole facade shares
      // one field, so a rail can shade a different material on its sill.
      if(abs(row-10.75)<3. && cityPosition.y<8. && cityPosition.z>38. && cityPosition.z<94.){
        float streetZ=cityPosition.z;
        float bay=streetZ<64. ? (streetZ<50.5?44.:57.) : (streetZ<79.5?71.:88.);
        vec3 slot=vec3(step(0.,cityPosition.x),float(bay==57.||bay==88.),step(71.,bay));
        vec3 halfBox=vec3(3.,4.,128./24.);
        vec3 local=cityPosition-vec3(sign(cityPosition.x)*10.75,4.,bay);
        vec3 gap=halfBox-abs(local);
        float blend=smoothstep(.03,.39,min(gap.x,min(gap.y,gap.z)));
        if(blend>0.){
          vec3 coord=clamp(.5+(local+surfaceNormal*.129)/(2.*halfBox),.009,.991);
          float freeSpace=shopBake((coord+slot)*.5);
          float shelter=smoothstep(.09,.74,freeSpace);
          entryAO=mix(1.,.39+.76*shelter,blend*indirectMix);
          reflectedLight.indirectDiffuse*=entryAO;
          reflectedLight.indirectSpecular*=sqrt(entryAO);
        }
      }
      {
        vec3 delta=cityPosition-vec3(-20.,3.,-26.);
        vec3 extents=vec3(6.,3.,3.);
        vec3 margin=extents-abs(delta);
        float edge=min(margin.x,min(margin.y,margin.z));
        if(edge>0.){
          vec3 front=.5+(delta+surfaceNormal*.105)/(2.*extents);
          vec4 v=entryBake(front);
          float ambient=clamp(v.a+1.75*dot(v.rgb-.5,surfaceNormal),0.,1.);
          entryAO=mix(1.,.37+.74*ambient,entryMix*smoothstep(0.,.78,edge));
          reflectedLight.indirectDiffuse*=entryAO;
          reflectedLight.indirectSpecular*=sqrt(entryAO);
        }
      }
    `)
}
