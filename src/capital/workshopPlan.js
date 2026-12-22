import {workshopCellarWalk} from './workshopCellar.js'
import {workshopLots} from '../workshops/addresses.js'
import {facing} from './bearing.js'
import {workshopStairWalk} from './workshopStairs.js'

// Source origins are at the centre of the facade. Plot and ground layers use
// building centres. Never offset the GLB, contacts or doorway with this value.
export const workshopPlots=workshopLots.map(lot=>{
  const [c,s]=facing(lot)
  return {...lot,x:lot.x-s*lot.d/2,z:lot.z-c*lot.d/2}
})
export const workshopPaths=workshopLots.map(lot=>{
  const [c,s]=facing(lot),u=lot.entry[0]
  return [lot.roadX,lot.roadZ,lot.x+c*u,lot.z-s*u,1.95]
})

function groundVisit(lot){
  const {id,x,z,entry:[door],w,d,roadX,roadZ}=lot
  const [c,s]=facing(lot)
  const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  const step=(v,u,b,pitch,wait=0)=>[...point(door,v),...point(u,b),pitch,0,wait]
  // Stay in the surveyed work aisle. Look across it at the benches on
  // both sides, then follow the same walk back through the real doorway.
  const first=door<0?1:-1,deep=-d*.49,front=-d*.28
  return {id:'workshop/'+id,path:[
    [roadX,roadZ,...point(door,0),.14],
    step(.98,door,-2,.02,.35),
    step(front,first*w*.36,-d*.39,-.2,1.4),
    step(deep,door,-d*.93,-.1,1),
    step(deep,-first*w*.4,-d*.53,-.24,1.65),
    step(front,door,.8,-.06),
    step(.98,door,4,-.03),
    [roadX,roadZ,...point(door,-1),.18,0,1.8]
  ]}
}

export const workshopWalks=workshopLots.map(lot=>({
  ...(workshopStairWalk(lot)??workshopCellarWalk(lot)??groundVisit(lot)),
  name:lot.id+' '+lot.name,district:'百工作坊'
}))
