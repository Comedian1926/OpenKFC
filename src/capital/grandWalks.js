import {bianPassages} from './bianPassages.js'
import {lakeCourtWalks} from './lakeCourtPlan.js'
import {palacePassages} from './palacePassages.js'

// Keep the arrival pose (including its hold) at shared feet. The orchard
// ends one metre beyond the farm lane, so walk back to its first point.
function join(parts){
  const path=[]
  for(const part of parts){
    const prev=path.at(-1),[x,z]=part.path[0]
    const gap=prev?Math.hypot(x-prev[0],z-prev[1]):0
    const shared=prev&&gap<1e-6
    if(prev&&!shared&&!(part.id==='road-village/fq-farm'&&gap===1))
      throw new Error('畅游接点不连通 '+part.id)
    for(let i=shared?1:0;i<part.path.length;i++){
      // Settle the turn before the first gallery post at Z -1780.
      // The original straight leaves just 6 cm lateral clearance.
      if(part.id==='palace-passage/council'&&i===2)
        path.push([-126.5,-1784,-126.5,-1761,.06])
      path.push(part.path[i])
    }
  }
  return path
}

function tour(key,name,budget,parts){
  // Menu indexing only needs metadata. On first use cache an array of
  // references to the original points for createWalk's indexed reads.
  let path
  return {id:'grand-walk/'+key,name,district:'整段畅游',budget,
    get path(){return path??=join(parts)}}
}

export function grandWalks(walks){
  const route=id=>{
    const part=walks.find(w=>w.id===id)
    if(!part)throw new Error('畅游缺少分段 '+id)
    return part
  }
  const country=(...keys)=>keys.map(k=>route('country-passage/'+k))
  const avenue=country('drum','shade','zhou')
  // The legacy lake court walk has no ID. Use the original route.
  const saddle=lakeCourtWalks.find(w=>w.name==='穿饮马廊回望东堤')
  return [
    tour('south','南郊畅游 · 御街南行，从宣德门前经州桥、朱雀门、南薰门到蔡河田埂',1800,[
      ...avenue,...country('market','redbird','silk','rice'),
      route('south-avenue/walk/gate'),...country('cloud'),
      route('nanxun/walk/avenue'),route('nanxun/walk/axis'),route('nanxun/walk/fair'),...country('fields')
    ]),
    tour('north','北郊畅游 · 从宣德门前经旧封丘门、新封丘门到织厢',2160,[
      avenue[0],...country('east','flank','huamen','old-fengqiu','bend','paper','ledger','relay','guards','new-fengqiu'),
      route('north-groves/2'),route('road-village/fq-farm')
    ]),
    tour('west','西郊畅游 · 从宣德门前经州桥、旧郑门、顺天门（新郑门）到金明池',2160,[
      ...avenue,...country('tea','west-bend','cross','zheng','inn','bundle','mat','shuntian'),
      route('wall-passage/顺天池路'),...country('lake'),saddle
    ]),
    tour('bian','白昼畅游 · 汴河两岸环行',3780,bianPassages),
    // The right gate is an alternate entrance, outside the circuit.
    tour('palace','皇城畅游 · 宣德门御行一周',2820,
      palacePassages.filter(w=>w.id!=='palace-passage/right'))
  ]
}
