import {rowSoil} from './rowSoil.js'
import {yardGravel} from './southwestSoil.js'
import {soilPages} from '../capital/livedYards.js'
import {rollingRoadField,axleField,sectionSize} from '../capital/verges.js'
import {yardWear} from './yardWear.js'
import {extents,facing,flat} from '../capital/bearing.js'
import * as T from 'three'
import {span} from '../capital/compounds.js'

// Five by five streamed parcels, in fixed world slots. One texel spans
// 1.5 metres. At most two pages either side can affect the 256 m disk.
// The near soil texture lives below this field in the same sampler.
const slots=5,step=1.5,tile=span/step,n=slots*tile,offset=n+2
const mod=i=>((i%slots)+slots)%slots
export function plotField(near,workshops){
  const {width,height}=near.image
  const stride=n*4,data=new Uint8Array(stride*(offset+height))
  const map=new T.DataTexture(data,n,offset+height)
  map.name='里坊·巷道与庭土'
  map.wrapS=T.RepeatWrapping
  map.minFilter=map.magFilter=T.LinearFilter
  const owners=new Array(slots*slots)
  let dirty=false,last=-1
  function ready(i,j){
    const old=owners[mod(j)*slots+mod(i)]
    return old?.i===i&&old.j===j
  }
  function visit(i,j,lots,lanes){
    const col=mod(i),row=mod(j),key=row*slots+col
    if(ready(i,j))return
    owners[key]={i,j}
    dirty=true
    const start=(row*tile+1)*stride+col*tile*4
    for(let z=start;z<start+tile*stride;z+=stride)data.fill(0,z,z+tile*4)
    function mark(x,z,w,d,ch,strength,spread,axis){
      const [rx,rz]=extents(w,d,axis),[co,si]=axis??flat
      const u=x-i*span,v=z-j*span
      const a=Math.max(0,Math.floor((u-rx-spread)/step)),b=Math.min(tile,Math.ceil((u+rx+spread)/step))
      const c=Math.max(0,Math.floor((v-rz-spread)/step)),e=Math.min(tile,Math.ceil((v+rz+spread)/step))
      for(let y=c;y<e;y++)for(let t=a;t<b;t++){
        const px=(t+.5)*step-u,pz=(y+.5)*step-v
        const dx=Math.max(0,Math.abs(px*co+pz*si)-w)
        const dz=Math.max(0,Math.abs(pz*co-px*si)-d)
        const weight=Math.max(0,1-(dx*dx+dz*dz)/(spread*spread))
        const k=start+y*stride+t*4+ch
        data[k]=Math.max(data[k],Math.round(strength*weight*weight))
      }
    }
    // R compacted soil, G planted edges, B foot traffic, A stone paths.
    function route({x,z,w,d,axis},half){
      const wide=w>d,[c,s]=axis??flat
      mark(x,z,w,d,0,191,1.4,axis)
      mark(x,z,wide?w:half,wide?half:d,2,246,1.65,axis)
      for(const sign of [-1,1])mark(x+sign*(wide?-s*d:c*w),z+sign*(wide?c*d:s*w),wide?w:.2,wide?.2:d,1,165,1.38,axis)
    }
    for(const lane of lanes){
      const {w,d,width}=lane
      route({...lane,w:w||width/2,d:d||width/2},width*.24)
    }
    for(const g of soilPages(i,j))for(const m of g.marks)
      mark(m.x,m.z,m.w,m.d,m.ch,m.strength*255,m.spread+.36,m.axis)
    function soil(x,z,w,d,ch,spread,weight,axis){
      if(ch!==3)mark(x,z,w,d,ch,weight*255,spread+.51,axis)
    }
    workshops?.soil(i,j,soil)
    for(const lot of lots){
      if(lot.plot){
        const {x,z,w,d,depth}=lot.plot
        const {axis,length,bank,strength}=yardWear(lot)
        mark(x,z,w,d,0,229,1.53,lot.axis)
        mark(x,z,length*.45,.57,2,222,1.43,axis)
        const a=depth*.36
        mark(...bank,lot.side%2?a:.26,lot.side%2?.26:a,1,255*strength,1.35,lot.axis)
      }
      if(lot.passage||lot.apron)route(lot.passage||lot.apron,.78)
      if(lot.roof?.rowStyle!==undefined)rowSoil(lot,soil,workshops?.at(lot))
      else if(lot.type<0)mark(lot.x,lot.z,.36,.36,1,221,3)
      else mark(lot.x,lot.z,lot.w,lot.d,1,173,1.66,lot.axis)
      if(!lot.yard)continue
      const gate=lot.yard[0],[c,s]=facing(gate),swap=gate.side%2
      mark(gate.x-s*9,gate.z-c*9,swap?7:6,swap?6:7,0,240,3,lot.axis)
      for(const {kind,x,z,w,d} of lot.yard){
        if(kind==='path'){
          mark(x,z,w,d,2,255,1.39,lot.axis)
          mark(x,z,w*.84,d*.84,3,255,.91,lot.axis)
        }else if(kind!=='portal')mark(x,z,w,d,1,kind==='garden'?255:194,1.33,lot.axis)
      }
    }
  }
  function flush(){
    if(!dirty&&last===near.version)return
    if(dirty){
      // Duplicate opposite rows for linear filtering across the Z wrap.
      data.copyWithin(0,n*stride,(n+1)*stride)
      data.copyWithin((n+1)*stride,stride,2*stride)
      dirty=false
    }
    if(last!==near.version){
      last=near.version
      for(let j=0;j<height;j++)data.set(near.image.data.subarray(j*width*4,(j+1)*width*4),(offset+j)*stride)
    }
    map.needsUpdate=true
  }
  const start=offset*stride+width*4
  const paintRoad=rollingRoadField(data,stride,start)
  function verges(x,z,paths,dirtYards=[]){
    paintRoad(x,z,paths)
    for(const lot of dirtYards)yardGravel(lot,data,start,stride,sectionSize,x,z)
    axleField(data,stride,start+sectionSize*stride,x,z,paths)
    dirty=true
  }
  return {map,ready,visit,flush,verges,period:n*step,offset}
}

export const soilGLSL=`
  float plotDistance=length(cameraPosition.xz-landXZ);
  float nearPlot=1.-smoothstep(33.,54.,plotDistance);
  vec2 soilSize=vec2(textureSize(yardSoil,0));
  vec2 localSoil=clamp(vec2(128.)+2.*(landXZ-wardCenter),vec2(.5),vec2(255.5));
  groundMark=textureLod(yardSoil,(localSoil+vec2(0.,${offset}.))/soilSize,0.)*nearPlot;
  if(plotDistance<51.){
    vec2 st=clamp(vec2(112.)+2.*(landXZ-wardCenter),vec2(.5),vec2(223.5));
    section=textureLod(yardSoil,(st+vec2(256.,${offset}.))/soilSize,0.);
    section.r*=(1.-smoothstep(37.,51.,plotDistance))*precinct;
  }
  plinth=sampleWard(cityPosition).g*nearPlot;
  float eyeDistance=length(cameraPosition-cityPosition);
  if(eyeDistance>33.&&plotDistance<256.){
    vec2 pageUV=fract(landXZ/${n*step}.)*${n}.+vec2(0.,1.);
    vec4 plots=textureLod(yardSoil,pageUV/soilSize,0.);
    float fieldWeight=(1.-nearPlot)*(1.-smoothstep(188.,256.,plotDistance));
    groundMark.rgb+=plots.rgb*fieldWeight;
    // Geometry uses eye distance even directly below an airborne viewer.
    paving=plots.a*(1.-smoothstep(188.,256.,plotDistance))*smoothstep(43.,82.,eyeDistance);
  }
`
