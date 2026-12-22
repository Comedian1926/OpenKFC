import {sites} from '../capital/bridgeQuarter.js'
import {addressKey} from '../capital/trades.js'
import {festivalLife} from './festivalLife.js'

// Keep the same family, interest seed and exchange clock across both shifts.
// The counter, not either actor's shoes, owns the address.
const address=(x,z)=>15*2**32+addressKey(x,z)
function home(parcel){
  const [x,z]=sites.get(parcel)
  return {x,z}
}
const east=home(2407583516),well=home(1146956245),west=home(2735890414),tea=home(3218078793),silk=home(334768681)
const goods={
  steamer:['蒸餅','笼饼摊主','买饼脚夫'],
  preserve:['花果','蜜煎果贩','选果游人'],
  kettle:['素茶','点茶人','歇脚茶客'],
  lotus:['灯匠','扎灯人','请灯香客']
}
function counter(house,x,z,kit,dir=1){
  const id=address(x,z),yaw=-dir*Math.PI/2
  const [trade,occupation,client]=goods[kit]
  return {x,z,id,house,trade,occupation,client,point:{x,z:z-dir*.73,yaw},
    guest:{x,z:z+dir*.73,yaw:yaw+Math.PI},nightPitch:{x,z,kit,dir}}
}
function lane(house,occupation,axis,a,b,c,r,speed){
  const x=axis==='x'?(a+b)/2:c,z=axis==='x'?c:(a+b)/2,id=address(x,z)
  return {x,z,id,house,occupation,route:[axis,a,b,c,r,1,speed],phase:id%1021/1021}
}

export const bridgeNightSites=[
  // Leave the dog at the freight landing, the jars at x=49,65,74 and
  // the five existing lantern strings in place. Break at the market gate.
  counter(well,46.58,16.45,'steamer'),
  counter(east,52.04,16.39,'preserve'),
  counter(east,54.52,16.48,'lotus'),
  counter(east,62.42,16.42,'kettle'),
  counter(east,68.12,16.48,'steamer'),
  counter(east,70.38,16.53,'preserve'),
  counter(east,73.35,22.45,'kettle',-1),
  counter(east,76.13,22.52,'steamer',-1),
  // Beyond the existing central loop, starting after the gate jambs.
  lane(east,'送热饼的伙计','x',61.47,68.49,19.15,.4,1.13),
  lane(east,'沽茶行客','x',70.41,78.37,19.7,.41,.91),

  // Behind the return track of the wagon. Keep both bookshop approaches
  // and the view from the bank through the temple's middle bay clear.
  counter(west,19.12,-23.22,'steamer'),
  counter(west,21.78,-23.16,'kettle'),
  counter(tea,38.35,-23.15,'preserve'),
  counter(tea,40.95,-23.26,'kettle'),
  counter(tea,43.58,-23.12,'lotus'),
  counter(silk,50.27,-22.97,'lotus'),
  counter(silk,52.46,-22.99,'preserve'),
  lane(west,'挑担茶商','z',-35.23,-25.65,21.15,.38,1.04),
  lane(tea,'归寺香客','x',35.51,44.29,-26.57,.34,.9)
]

// Point and *entire* home loop must be outside the central cast's view.
// Even an off-camera walker can come back into view on the next turn.
function away(a,p){
  if(a.point)return Math.hypot(a.point.x-p.x,a.point.z-p.z)>60
  const [axis,u,v,c,r]=a.route
  const along=axis==='x'?p.x:p.z,across=axis==='x'?p.z:p.x
  return Math.hypot(Math.max(0,u-along,along-v),across-c)>60+r
}

// festivalLife already owns wardRoutes (including districtLife), festival
// shifts and their recoveries. Its cached map must never acquire these jobs.
export function bridgeNight(people,districts,low){
  const existing=festivalLife(people,districts,low)
  const parents=new Set(people.map(a=>a.root.userData.companion))
  const pool=role=>people.filter(a=>a.root.name.startsWith(role+'·')&&!parents.has(a.root.name))
  const sellers=pool('摊主'),clients=pool('顾客'),walkers=pool('行人').filter(a=>a.visit)
  let local=new Map(),combined,lastX,lastZ,lastShift,waiting
  return (p,closed,time=closed?3:1,wet=0)=>{
    const base=existing(p,closed,time,wet)
    const open=(time===2&&!closed||time===3)&&wet<.7&&p.y<=55&&
      p.x> -25&&p.x<120&&p.z> -75&&p.z<65
    if(!open&&!local.size)return base
    const shift=open?time+(wet>.2?4:0):-1
    if(shift===lastShift&&Math.hypot(p.x-lastX,p.z-lastZ)<(waiting?.3:1.5)){
      let same=combined.size===base.size+local.size
      for(const [a,j] of base)if(combined.get(a)!==j)same=false
      for(const [a,j] of local)if(!!a.reaction!==!!j.recovering)same=false
      if(same)return combined
    }
    lastShift=shift
    lastX=p.x
    lastZ=p.z
    waiting=false
    const old=local,previous=new Map()
    local=new Map()
    for(const [a,j] of old){
      previous.set(j.key,a)
      const q=a.reaction?.origin
      if(q&&!base.has(a)&&Math.hypot(q.x-p.x,q.z-p.z)<22)
        local.set(a,{...j,recovering:true,exchange:undefined})
    }

    const rows=[]
    if(open)for(const row of bridgeNightSites){
      if(wet>.2&&row.nightPitch?.kit==='lotus')continue
      const r=Math.hypot(row.x-p.x,row.z-p.z)
      const held=previous.has((row.route?'walk-':'seller-')+row.id)
      if(r<(low?24:38)+(held?3:0))rows.push({row,r,priority:r-(held?3:0)})
    }
    rows.sort((a,b)=>a.priority-b.priority)
    function available(a){
      return a&&!a.reaction&&!base.has(a)&&!local.has(a)&&away(a,p)
    }
    function post(pool,job){
      const holder=previous.get(job.key)
      if(holder?.reaction)return
      let actor=holder
      if(!available(actor)){
        actor=null
        for(let i=0;i<pool.length;i++){
          const a=pool[(job.id+i)%pool.length]
          if(!available(a))continue
          if(!old.has(a)){actor=a;break}
          actor??=a
        }
      }
      if(!actor)return
      local.set(actor,job)
      return job
    }

    let stands=0,guests=0,walks=0
    for(const j of local.values()){
      if(j.route)walks++
      else if(j.trade)stands++
      else guests++
    }
    for(const {row,r} of rows){
      const {id,house,occupation,route,phase,point,guest,trade,nightPitch}=row
      if(route){
        if(walks<(low?2:4)&&post(walkers,{id,house,occupation,route,phase,key:'walk-'+id}))walks++
        continue
      }
      if(stands>=(low?4:7))continue
      const key='seller-'+id,prior=old.get(previous.get(key))
      // Never unfold through the player when night falls, the weather
      // clears, or a fallen seller gets back on their feet.
      if((!prior||prior.recovering)&&Math.abs(p.x-row.x)<1.56&&Math.abs(p.z-row.z)<1.22){
        waiting=true
        continue
      }
      const seller=post(sellers,{id,house,occupation,point,trade,nightPitch,key,routine:time===3?'夜市营业':'开摊'})
      if(!seller)continue
      stands++
      if(guests>=(low?2:4)||r>(low?19:30))continue
      const buyer=post(clients,{id,house,occupation:row.client,point:guest,key:'client-'+id,
        routine:time===3?'逛夜市':'采买'})
      if(buyer){
        guests++
        seller.exchange=buyer.exchange=id
      }
    }
    combined=new Map(base)
    for(const [a,j] of local)combined.set(a,j)
    return combined
  }
}
