import * as T from 'three'
import {expand,unpack} from '../loading/archive.js'

// Four hours on disk. Keep just the active eight panoramas resident;
// expand sqrt HDR to linear before letting the driver filter roughness.
const width=192,height=96,depth=8,stride=width*height*depth*4
export function shopProbes(compressed){
  const bytes=unpack(compressed)
  if(bytes.length!==4*stride)throw Error('Invalid shop reflection atlas')
  const lut=Uint16Array.from({length:256},(_,v)=>T.DataUtils.toHalfFloat(8*(v/255)**2))
  const data=new Uint16Array(stride)
  const map=new T.DataArrayTexture(data,width,height,depth)
  map.type=T.HalfFloatType
  map.name='南门大街·门前倒影'
  map.wrapS=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  let current=-1
  function set(phase){
    if(!Number.isInteger(phase)||phase<0||phase>3)throw RangeError('Invalid shop reflection time')
    if(phase===current)return
    for(let j=0,k=phase*stride;j<stride;j+=4,k+=4){
      data[j]=lut[bytes[k]];data[j+1]=lut[bytes[k+1]];data[j+2]=lut[bytes[k+2]]
      data[j+3]=0x3c00
    }
    current=phase
    map.needsUpdate=true
  }
  set(0)
  return {map,set}
}

export async function loadShopProbes(){
  const source=await fetch(new URL('./shop-probes.bin',import.meta.url))
  if(!source.ok)throw Error('Could not load shop reflections')
  return shopProbes(await expand(source))
}

// Project the reflected ray onto an approximate street enclosure. Near
// the side alleys fade to the shared sky rather than jump across probes.
export function reflectStreet(shader,atlas){
  shader.uniforms.frontageMaps={value:atlas.map}
  shader.fragmentShader='uniform highp sampler2DArray frontageMaps;\n'+shader.fragmentShader
    .replace('#include <opaque_fragment>',`
      float rowZ=cityPosition.z;
      float shopZ=rowZ<64. ? (rowZ<50.5?44.:57.) : (rowZ<79.5?71.:88.);
      float shopFade=(1.-smoothstep(4.91,6.45,abs(rowZ-shopZ)))
        *smoothstep(4.65,7.6,abs(cityPosition.x))
        *(1.-smoothstep(11.85,13.91,abs(cityPosition.x)))
        *(1.-smoothstep(6.87,9.6,cityPosition.y));
      if(shopFade>.001){
        float side=sign(cityPosition.x);
        float slot=step(0.,side)+2.*(step(57.,shopZ)+step(71.,shopZ)+step(88.,shopZ));
        vec3 eye=normalize(cameraPosition-cityPosition);
        vec3 ray=reflect(-eye,surfaceNormal);
        vec3 centre=vec3(0.,5.,shopZ);
        vec3 extent=vec3(13.95,5.12,11.);
        vec3 raySign=step(vec3(0.),ray)*2.-1.;
        vec3 travelToBox=(extent-(cityPosition-centre)*raySign)/max(abs(ray),vec3(.0001));
        float reach=max(.0,min(travelToBox.x,min(travelToBox.y,travelToBox.z)));
        vec3 pole=vec3(side*8.24,1.65,shopZ);
        vec3 dir=normalize(cityPosition-pole+ray*reach);
        vec2 panorama=.5+vec2(atan(dir.z,dir.x+1.e-7)*.15915494,asin(clamp(dir.y,-1.,1.))*.31830989);
        float rough=clamp(roughnessFactor,.08,1.);
        vec3 incoming=textureLod(frontageMaps,vec3(panorama,slot),clamp(rough*6.-.25,.0,5.7)).rgb;
        float grazing=pow(1.-clamp(dot(eye,surfaceNormal),0.,1.),5.);
        vec3 f0=mix(vec3(.042),diffuseColor.rgb,metalnessFactor);
        vec3 specTint=mix(f0,max(f0,vec3(1.-rough)),grazing);
        float weight=shopFade*(1.-smoothstep(.62,.91,rough));
        outgoingLight+=weight*(incoming*specTint*(1.28-.73*rough)*entryAO
          -.76*reflectedLight.indirectSpecular);
      }
      #include <opaque_fragment>
    `)
}
