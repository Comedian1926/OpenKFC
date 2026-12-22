import {expand,unpack} from '../loading/archive.js'
import {lampTexture} from '../lanternVolume.js'

// Reuse the original canvas orientation and channel order on both backends.
// Decode off the main thread alongside the city, not in the first frame.
async function read(url,length){
  const response=await fetch(url)
  if(!response.ok)throw Error('Missing static lighting')
  const data=unpack(await expand(response))
  if(data.length!==length)throw Error('Invalid static lighting size')
  return data
}

export async function loadCityLights(grid){
  try{
    const [pools,volume]=await Promise.all([
      read(new URL('./pools-high.bin',import.meta.url),1024*1024*4),
      grid?read(grid===256?new URL('./lamps-256.bin',import.meta.url):
        new URL('./lamps-384.bin',import.meta.url),grid*grid*26):null
    ])
    return {pools,lanterns:volume?lampTexture(volume,grid):null}
  }catch(error){
    console.warn('静态灯光不可用，按现场灯位计算',error.message)
    return null
  }
}
