import {facing} from './bearing.js'
import {garrisonPlans} from './garrisonRoomsPlan.js'

// Local +Z faces the approach. Body solids, soffits and station footprints
// share the same recipe. The independent roof and upper skirt stay streamed.
export const deck=.14
export const canopyY=z=>3.05+.31*(6.18-z)
const signs=[-1,1]
export function garrisonStructure(use,box,station){
  const {opening,through,lamps}=garrisonPlans[use]
  const eave=3.66
  box('stone',0,0,16,10,-.55,deck)
  box('ceiling',0,0,16,10,3.5,eave)
  box('lintel',0,4.9,16.12,.32,3,3.5)
  // Four strips follow the rake from the wall plate to the fascia.
  for(let i=0;i<4;i++){
    const z=4.96+.305*i
    box('canopy',0,z+.1525,16.4,.305,canopyY(z+.305)-.122,canopyY(z)+.124)
  }
  for(const z of [-3,0,3])box('beam',0,z,15.76,.22,3.275,3.505)
  if(through)box('lintel',0,-4.9,16,.3,3,3.5)
  else box('wall',0,-4.9,16,.2,deck,3.5)
  for(const s of signs){
    box('wall',s*7.9,0,.2,9.6,deck,3.5)
    if(opening<8)box('wall',s*(4+opening/2),4.9,8-opening,.2,deck,3)
    if(through)box('wall',s*5,-4.9,6,.2,deck,3)
    box('post',s*7.8,5.92,.32,.32,-.18,3.1)
    box('post',s*7.8,-4.8,.32,.32,deck,3.5)
    box('beam',s*4.8,0,.15,9.8,3.23,3.43)
    box('lamp',s*7.07,5.9,.5,.5,1.97,3.1)
    box('standard',s*5.91,5.22,.75,.065,2.404,3.32)
    const jamb=use==='drill'?3.9:opening+.15
    box('post',s*jamb,4.93,.3,.36,deck,3.5)
    if(use==='gate'){
      // Two wickets off a straight mounted lane. Each wing has an open
      // leaf folded against the inner face and a work bay behind the jamb.
      for(const t of signs){
        box('screen',s*2.15,t*2.95,.2,3.7,deck,3.5)
        box('leaf',s*1.96,t*3.88,.16,1.82,deck,2.85)
      }
      box('lintel',s*2.15,0,.24,2.2,2.64,3.5)
      station(s<0?'ledger':'spears',s*4.92,-3.52,3,.94,s<0?1.17:2.73)
      station('chest',s*5.9,3.66,2.34,.94,1.05)
    }else if(use==='rest'){
      // Walk around either end of the transverse screen. A short spine
      // separates the two sleeping bays from the check-in bench.
      box('screen',s*1.97,1.06,3.94,.19,deck,3.5)
      station('bunks',s*4.01,-3.4,6.48,2.16,1.01)
      station('chest',s*6.35,3.89,2.34,.94,1.05)
    }else{
      box('post',s*3.9,-4.78,.3,.32,deck,3.5)
      station('spears',s*5.9,3.85,3,.94,2.73)
      station('target',s*2.5,-3.57,1.68,1.46,2.32)
    }
  }
  if(use==='rest'){
    box('screen',0,-1.87,.19,5.67,deck,3.5)
    station('ledger',0,1.79,3,.94,1.17)
  }
  for(const [x,y,z] of lamps)box('lamp',x,z,.42,.42,y-.29,3.5)
}

export function garrisonContacts(lot,use){
  const lower=[],overhead=[],[c,s]=facing(lot),axis=[c,-s]
  function add(_kind,u,v,w,d,min,h){
    const row=min<=deck?lower:overhead
    row.push({x:lot.x+c*u+s*v,z:lot.z-s*u+c*v,axis,w:w/2,d:d/2,min,h})
  }
  garrisonStructure(use,add,(kind,x,z,w,d,h)=>add(kind,x,z,w,d,deck,h))
  return {lower,overhead,eave:lot.roof.tier?.eave??lot.roof.eave}
}
