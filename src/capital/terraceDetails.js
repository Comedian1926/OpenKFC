import {wardDetails} from './wardDetails.js'
import {terraceBlocks} from './terraceBlocks.js'
import {terraceStyle} from './terraceSites.js'

const urls=[new URL('./p8-assets/lane-5.bin',import.meta.url),
  new URL('./p8-assets/lane-6.bin',import.meta.url)]

export function terraceDetails(batch,createWorker,low){
  const sources=urls.map((url,index)=>({i:1,j:index+5,url,blocks:terraceBlocks(index+5)}))
  const details=wardDetails(batch,createWorker,low,sources,'巷宅·檐廊')
  const planned=o=>o.group==='terrace'&&terraceStyle(o)>=0
  return {...details,planned,replaced:o=>planned(o)&&details.covers(o)}
}
