import {axis} from './scale.js'
import {courtGates,halls} from './courtPlan.js'
import {roofForms} from './courtRoofs.js'
import {floorsFor} from './courtLofts.js'

// All dimensions are metres in the live controller's world. These are
// ceremonial additions to the game, not reconstructions of excavated bays.
// Keep both halves of each court in the same visibility group.
const gates=new Map(courtGates.map(([name,x,z,w])=>[name,{name,x,z,w}]))
const hall=name=>halls.find(h=>h.name===name)
const xuande={name:'宣德门',x:0,z:axis.宣德门,w:29}
const daqing=gates.get('大庆门')
const state=hall('大庆殿'),west=hall('文德殿'),inner=hall('紫宸殿')
const sides=[-1,1]
function pair(host,key,dx,dz,data){
  return sides.map(s=>({...data,x:host.x+s*dx,z:host.z+dz,s,
    id:'royal/'+key+(s<0?'/west':'/east'),court:host.name}))
}

// Post centre to post centre. At Wende the two approaches at x=-74.4,
// -113.6 cross the inner bays and the east-west return runs down the aisle.
function walk(host,key,dx,dz,bays,pitch,depth,eave,rise,hip,wing,sweep,tint){
  const w=bays*pitch
  const roof={hw:w/2+1.24,hd:depth/2+1.21,eave,rise,hip,wing,sweep,tint,cap:.293}
  return pair(host,key,dx,dz,{key,w,bays,pitch,depth,roof})
}
export const royalGalleries=[
  ...walk(xuande,'approach',27.5,-13.25,5,3.74,3.1,5.14,2.32,.75,.72,.27,0x597674),
  ...walk(daqing,'reception',26.5,8,7,3.4,3.42,5.63,2.73,.82,.87,.31,0x66837a),
  ...walk(daqing,'music',26,-28.95,6,3.6,2.65,4.98,2.07,.53,.67,.24,0x58736b),
  ...walk(west,'ranks',20.98,13.1,4,3.6,2.5,4.62,1.94,.55,.61,.23,0x657f7b),
  ...walk(inner,'petition',20.2,17.4,5,3.74,3.54,5.27,2.84,.92,.93,.42,0x496c69)
]

// Split tails clear the old tablet, the last shade walks, the twelve
// archived short standards at ±11.25 and both upper landings. Only the
// four elevated sockets sit on the wall. No pole pierces a roof pitch.
function rank(host,key,dx,dz,bar,width,fall,field,base=0){
  return pair(host,key,dx,dz,{bar,width,fall,field,base})
}
export const royalStandards=[
  ...rank(xuande,'outer',20.25,18.1,10.6,2.34,5.4,'red'),
  ...rank(xuande,'wall',16.54,.93,25.35,3.06,5.45,'red',8.02),
  ...rank(xuande,'return',29.9,.93,23.8,2.67,5.94,'blue',8.02),
  ...rank(daqing,'arrival',12.75,54,10.8,2.31,5.1,'blue'),
  ...rank(daqing,'assembly',12.75,29,12.15,2.56,5.7,'red'),
  ...rank(daqing,'court',12.38,6.8,14.17,2.55,6.21,'red'),
  ...rank(daqing,'watch',14.45,-18,10.6,2.34,5.4,'blue'),
  ...rank(state,'drums',14.45,83.8,12.15,2.56,5.7,'red'),
  ...rank(state,'bells',14.45,71.2,12.15,2.56,5.7,'red'),
  ...rank(state,'call',13.35,27.4,14.17,2.55,6.21,'blue'),
  ...rank(state,'dais',13,12.61,15.65,2.81,6.5,'red'),
  ...rank(west,'westGate',9.3,40.42,10.8,2.31,5.1,'blue'),
  ...rank(west,'westHall',10.85,18.8,9.15,2.38,5.3,'red'),
  ...rank(inner,'innerGate',9.85,39.5,10.6,2.34,5.4,'red'),
  ...rank(inner,'innerHall',11.26,23,13.05,2.73,5.98,'blue')
]

// Derive the final (inset) hip from the same loft that owns the stair.
// The old ceramic cap and curled end occupy the first 0.64 m past the
// ridge. The new swept fins stand further down the two exposed hips.
function crown(host,hw,hd,eave,profile,size){
  const {x,z,name}=host
  return {id:'royal/'+name,court:name,x,z,hw,hd,eave,...profile,size}
}
export const royalCrowns=[
  crown(xuande,29*.885/2+1.915,6.2*.885/2+1.915,10.6+7.85,{hip:.72,rise:6.2*.885*.292},1.13),
  crown(daqing,daqing.w/2+1,3.6,6.35,{hip:.72,rise:2.64},.83),
  ...[state,west,inner].map(h=>{
    const level=floorsFor(h).at(-1),{w,d}=level??h
    const over=h===state?1.88:1.34
    return crown(h,w/2+over,d/2+over,level?level.floor+level.lift:h.h+h.eave,
      roofForms[h.name],h===state?1.46:h===inner?1.19:1.04)
  })
]
