import {addressKey} from '../capital/trades.js'
import {facing,yawOf} from '../capital/bearing.js'
import {granaryLots} from '../capital/granaryCourtPlan.js'
import {cartStreetLots} from '../capital/cartStreetPlan.js'
import {opensLate} from './population.js'

// Borrow the district's existing adult pairs at the open side of a door.
// The central bay, steps and the turning apron are deliberately unstaffed.
const rows=[]
const address=(x,z)=>2**33+addressKey(x,z)
const trades={wheel:'辋辐作',harness:'挽具铺',grain:'分斛行',tally:'交割行',inn:'车夫通铺',tea:'车脚茶寮',relay:'脚行'}
export const grainScales=[]
for(const house of cartStreetLots){
  const {x,z,w,d,use}=house,[c,s]=facing(house)
  const at=(u,v,yaw)=>({x:x+c*u+s*v,z:z-s*u+c*v,yaw:yawOf(house)+yaw})
  if(use==='scale'){
    grainScales.push(at(-1.53,.74,Math.PI))
    continue
  }
  if(!trades[use]||house.id==='cart-street/quay/bridle')continue
  const u=use==='wheel'?-2.73:w/2-.98
  const point=at(u,d/2+.76,-Math.PI/2),guest=at(u,d/2+1.91,Math.PI/2)
  rows.push({x:point.x,z:point.z,id:address(x,z),house,point,guest,trade:trades[use]})
}

// A separate messenger on each reach, anchored to the nearest working
// building. Keep shared household walkers off the cart's return circuit.
for(const [axis,a,b,c] of [
  ['x',-608,-588,-3168],['x',-569,-552,-3168],
  ['x',-614,-606,-3225.56],['z',-3232,-3226,-594],['x',-586,-580.6,-3236],
  ['x',-632,-624,-3311.68],['x',-594,-576,-3312],['x',-568,-549,-3312],
  ['z',-3452,-3435,-581],['z',-3468,-3459,-581],['x',-577,-555,-3455.6],
  ['x',-550,-539,-3455.6],['x',-527,-513,-3455.6],['x',-500,-493,-3454.1],
  ['x',-458,-453,-3456.48]
]){
  const x=axis==='x'?(a+b)/2:c,z=axis==='x'?c:(a+b)/2
  const id=address(x,z)
  let house,nearest=Infinity
  for(const lot of [...granaryLots,...cartStreetLots]){
    const d=(lot.x-x)**2+(lot.z-z)**2
    if(d<nearest){house=lot;nearest=d}
  }
  rows.push({x,z,id,house,route:[axis,a,b,c,.41,1,.88+id%13*.019]})
}

export function grainShifts(p,low,time,wet){
  if(time===3||wet>=.7||p.x< -696||p.x> -385||p.z< -3525||p.z> -3110)return []
  const range=low?24:39,local=[]
  for(const row of rows){
    const r=Math.hypot(row.x-p.x,row.z-p.z)
    if(r>range||time===0&&row.trade&&opensLate(row.trade))continue
    local.push({...row,r})
  }
  return local.sort((a,b)=>a.r-b.r)
}
