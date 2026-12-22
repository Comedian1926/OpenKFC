import {DataTexture,LinearFilter,LinearMipmapLinearFilter,RedFormat,RepeatWrapping} from 'three'
import {diffuseColor,materialAO,materialEmissive,normalWorld,texture,uv} from 'three/tsl'

async function readMask(){
  const response=await fetch(new URL('./workshopSilk.bin',import.meta.url))
  if(!response.ok)throw Error('M37 HTTP '+response.status)
  const bytes=new Uint8Array(await response.arrayBuffer())
  const levels=[]
  let offset=0
  for(let n=128;n>=1;n/=2){
    levels.push({data:bytes.subarray(offset,offset+n*n),width:n,height:n})
    offset+=n*n
  }
  if(bytes.length!==offset)throw Error('M37 mask size')
  const map=new DataTexture(levels[0].data,128,128,RedFormat)
  map.name='M37 transmittance'
  map.wrapS=map.wrapT=RepeatWrapping
  map.minFilter=LinearMipmapLinearFilter
  map.magFilter=LinearFilter
  map.mipmaps=levels
  map.needsUpdate=true
  return map
}

// Wrap only the streamed workshop converter. Both city backends use this
// node graph. workshopQuarter.load resolves the returned promise before bind.
export function workshopSilk(convert,sunDir,night,climate,sheltered){
  let pending
  function mask(){
    if(!pending)pending=readMask().then(map=>{
      // workshopResources counts the enumerable map across both LOD slots.
      // Once the final owner leaves, a later visit needs a fresh upload.
      map.addEventListener('dispose',()=>{pending=null})
      return map
    },error=>{
      pending=null
      console.warn('M37: retaining original opaque finish',error)
      return null
    })
    return pending
  }

  return source=>{
    const m=convert(source)
    if((source.name!=='M37-0'&&source.name!=='M37-1')||!m.isMeshStandardNodeMaterial)return m
    return mask().then(map=>{
      if(!map||m.workshopSilkMap)return m
      m.workshopSilkMap=map
      // The screen is a closed shell (19 mm on B57). The far skin shadows
      // the near one. Approximate a small diffuse return through the weave
      // without changing the shadow receiver, opacity or the direct BRDF.
      const back=normalWorld.dot(sunDir).negate().clamp()
      const daylight=night.oneMinus().mul(climate.w.mul(-.91).add(1))
      const gain=back.mul(daylight,sheltered.mul(-.5).add(1),materialAO,.105)
      const through=texture(map,uv()).r.mul(gain)
      m.emissiveNode=(m.emissiveNode??materialEmissive).add(diffuseColor.rgb.mul(through))
      return m
    })
  }
}
