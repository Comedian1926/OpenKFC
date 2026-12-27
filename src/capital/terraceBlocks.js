import {terraceSites} from './terraceSites.js'

// Local origins keep float precision on the survey grid. Each cluster belongs
// to exactly one ward page, even when viewed from across the page boundary.
export function terraceBlocks(j){
  const groups=new Map()
  for(const site of terraceSites){
    if(site.j!==j)continue
    const u=Math.floor((site.x-144)/36),v=Math.floor((site.z-144*j)/36)
    const id=j+'-'+u+'-'+v
    if(!groups.has(id))groups.set(id,{id,x:162+u*36,z:144*j+18+v*36,sites:[]})
    groups.get(id).sites.push(site)
  }
  return [...groups.values()]
}
