import * as T from 'three'

// Four 3D samplers become one, without reducing the resolution of any
// bake. The street's longest axis is rotated onto X. Four consecutive
// shop slices share a texel; interpolate their scalar values in Z.
export function compactLighting(probes,field){
  const width=256,height=224,depth=180
  const pixels=new Uint8Array(width*height*depth*4)
  const volume=new T.Data3DTexture(pixels,width,height,depth)
  volume.name='汴京·合并间接光'
  volume.minFilter=volume.magFilter=T.LinearFilter
  const at=(x,y,z)=>4*(x+width*(y+height*z))
  const entry=probes.entry.map.image.data,shops=probes.shops.image.data
  for(let z=0,k=0;z<96;z++)for(let y=0;y<96;y++,k+=768)
    pixels.set(entry.subarray(k,k+768),at(0,y,z+20))
  for(let z=0,k=0;z<256;z++)for(let y=0;y<192;y++){
    let dest=at(0,y,116+(z>>2))+(z&3)
    for(let x=0;x<144;x++,dest+=4)pixels[dest]=shops[k++]
  }
  const ward=new T.DataTexture(new Uint8Array(256*1240*4),256,1240)
  ward.name='街坊·合并回光与灯窗'
  ward.minFilter=ward.magFilter=T.LinearFilter
  let cityVersion=-1,streetVersion=-1,wardVersion=-1,bounceVersion=-1
  function sync(){
    const city=probes.map,street=probes.bounce.map,bounce=probes.wardBounce.map
    if(cityVersion!==city.version||streetVersion!==street.version){
      cityVersion=city.version
      streetVersion=street.version
      pixels.set(city.image.data)
      const src=new Uint32Array(street.image.data.buffer,street.image.data.byteOffset,96*96*192)
      const dest=new Uint32Array(pixels.buffer)
      for(let z=0;z<96;z++)for(let y=0;y<96;y++){
        let k=at(0,y+96,z+20)/4
        for(let x=0;x<192;x++)dest[k++]=src[z+96*(y+96*x)]
      }
      volume.needsUpdate=true
    }
    if(wardVersion!==field.map.version||bounceVersion!==bounce.version){
      const target=ward.image.data
      if(wardVersion!==field.map.version)target.set(field.map.image.data)
      if(bounceVersion!==bounce.version)for(let y=0;y<216;y++)
        target.set(bounce.image.data.subarray(y*864,y*864+864),1024*(1024+y))
      wardVersion=field.map.version
      bounceVersion=bounce.version
      ward.needsUpdate=true
    }
  }
  return {volume,ward,sync}
}

// Clamp to the original texel centres before adding atlas offsets.
// Hardware trilinear filtering must never reach an adjacent bake.
export const packedProbes=`
  uniform highp sampler3D probeField;
  vec4 sampleBake(vec3 p,vec3 size,vec3 offset){
    return texture(probeField,(offset+clamp(p*size,vec3(.5),size-.5))/vec3(256.,224.,180.));
  }
  vec4 cityBake(vec3 p){return sampleBake(p,vec3(256.,224.,20.),vec3(0.));}
  vec4 entryBake(vec3 p){return sampleBake(p,vec3(192.,96.,96.),vec3(0.,0.,20.));}
  // Packing transposes X and Z only. Y still selects the height and normal band.
  vec4 streetBake(vec3 p){return sampleBake(p.zyx,vec3(192.,96.,96.),vec3(0.,96.,20.));}
  float shopSlice(vec2 uv,int z){
    return texture(probeField,vec3(uv,(116.5+float(z/4))/180.))[z%4];
  }
  float shopBake(vec3 p){
    vec2 uv=clamp(p.xy*vec2(144.,192.),vec2(.5),vec2(143.5,191.5))/vec2(256.,224.);
    float z=clamp(p.z*256.-.5,0.,255.);
    return mix(shopSlice(uv,int(z)),shopSlice(uv,min(255,int(z)+1)),fract(z));
  }
`
export const unpackedProbes=`
  uniform highp sampler3D probeField,entryField,shopField,streetField;
  vec4 cityBake(vec3 p){return texture(probeField,p);}
  vec4 entryBake(vec3 p){return texture(entryField,p);}
  vec4 streetBake(vec3 p){return texture(streetField,p);}
  float shopBake(vec3 p){return texture(shopField,p).r;}
`
