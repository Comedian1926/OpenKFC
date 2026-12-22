import {walls} from './survey.js'

// Fictional gate courts on the existing road axes. The foregate is skewed
// with its wall, but its centre lies on the approach road, not the normal.
const plans=new Map([
  ['南薰门',[21,20.8,14,'gallery']],['顺天门',[18.8,21.4,11,'gallery']],
  ['新宋门',[19.8,22.1,11,'gallery']],['新封丘门',[19.5,21.8,12,'gallery']],
  ['陈桥门',[18.3,20.1,11,'battlement']],['陈州门',[18.5,21.9,11,'battlement']],
  ['戴楼门',[19,22.3,11,'battlement']],['朱雀门',[19.3,19.8,14,'gallery']]
])

export const barbicans=[]
for(const {u,v,portals} of walls)for(const p of portals){
  if(!plans.has(p.name))continue
  const [radius,reach,clear,kind]=plans.get(p.name)
  const offset=reach*(p.edge%2?u/v:-v/u)
  const point=(a,b)=>[p.x+u*a-v*b,p.z+v*a+u*b]
  const top=6.48,steps=34,start=-8.35,end=-reach+2.55
  barbicans.push({...p,id:'gate-court-'+p.name,u,v,radius,reach,clear,kind,offset,point,
    top,steps,start,end,stair:radius-4.42})
}

// Enter by the road, ascend beside the east return, cross the gate head
// and descend by the opposite stair. No camera flight or forced heights.
export function parapetWalk(name){
  const {point,reach,offset,stair,start,end}=barbicans.find(p=>p.name===name)
  return [
    [offset*1.7,-reach*1.7,offset,-reach,.21],[offset,-reach,0,0,.12],
    [offset*.5,-10,-stair,-9,.11],[0,-7.6,-stair,-8,.09],
    [-stair,start+.69,-stair,end,.38],[-stair,end-.86,0,-reach,.14],
    [-stair,-reach,offset,-reach,.1],[offset,-reach,0,0,.21,0,1.2],
    [stair,-reach,stair,start,-.27],[stair,end-.75,stair,start,-.38],
    [stair,start+.72,0,0,.08],[0,-7.6,0,0,.33],[0,6,0,18,.09],[0,18,0,0,.32,0,.76]
  ].map(([x,z,a,b,...pose])=>[...point(x,z),...point(a,b),...pose])
}

// Signed distances along the existing scarp, in the same frame as the
// barbican. Keep clear of the watch-house stairs and the two Cai sluices.
const ascents=new Map([
  ['新封丘门',[-105,-46]],['陈桥门',[-88,-28]],['新宋门',[53,113]],
  ['陈州门',[49,101]],['南薰门',[-183,-125]],['戴楼门',[-111,-54]],
  ['顺天门',[-120,-61]],['朱雀门',[-188,-129]]
])
export const horseRamps=barbicans.map(({name,point,u,v,x,z,yaw})=>{
  const [foot,head]=ascents.get(name)
  return {name,id:'horse-road-'+name,point,u,v,x,z,yaw,foot,head,
    turn:head+3.3,lane:7.2,crest:10.52}
})

export function rampWalk(name){
  const {foot,head,lane,turn,point}=horseRamps.find(r=>r.name===name)
  const mid=(foot+head)/2
  return [
    [foot-5,lane,head,lane,.2],[foot+3,lane,head,lane,.22],
    [mid,lane,turn,4,.23],[turn,lane,turn,0,-.04],
    [turn,2,turn,-17,-.21],[turn,-2.25,turn,-27,-.25,0,.94],
    [turn-12,-2.25,0,-14,.06,0,.92],[turn,-2.25,turn,6,.23],
    [turn,lane,foot,14,-.1],[mid,lane,foot,lane,-.21],[foot-5,lane,0,1,.08]
  ].map(([a,b,c,d,...pose])=>[...point(a,b),...point(c,d),...pose])
}
