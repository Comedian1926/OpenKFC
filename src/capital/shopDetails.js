import {wardDetails} from './wardDetails.js'
import {shopPilotSites} from './shopPilotSites.js'

const urls=[new URL('./p8-assets/shops-4-4.bin',import.meta.url),
  new URL('./p8-assets/shops-5-4.bin',import.meta.url),
  new URL('./p8-assets/shops-6-4.bin',import.meta.url)]

// Group each bank separately so a view along the road can cull the other side.
export function shopBlocks(i){
  const groups=new Map()
  for(const site of shopPilotSites){
    if(site.i!==i)continue
    const u=Math.floor((site.x-144*i)/36),v=Math.floor((site.z-144*site.j)/36)
    const id=i+'-'+u+'-'+v
    if(!groups.has(id))groups.set(id,{id,x:144*i+18+u*36,z:144*site.j+18+v*36,sites:[]})
    groups.get(id).sites.push(site)
  }
  return [...groups.values()]
}

export function shopDetails(batch,createWorker,low){
  const sources=urls.map((url,k)=>({i:k+4,j:-4,url,blocks:shopBlocks(k+4)}))
  return wardDetails(batch,createWorker,low,sources,'商街·前店后坊')
}
