import {banquetLife} from './banquetLife.js'
import {wardCell} from '../capital/wardCell.js'
import {marketFront,marketZ,innDelivery,courtDelivery,inCourt,teaCourt} from '../capital/stoneMarketPlan.js'
import {opensLate} from './population.js'
import {gardenPages} from '../capital/gardenPlan.js'
import {facing,yawOf,within} from '../capital/bearing.js'
import {ferryJobs} from '../capital/bridgeMarket.js'
import {workstation,yardStation,onDuty} from './housework.js'
import {alleys} from '../capital/alleys.js'
import {avenueRoutes,alleyWalks} from './avenueRoutes.js'
import {printLife} from './printLife.js'
import {pagodaLife} from './pagodaLife.js'
import {gateTempleLife} from './gateTempleLife.js'
import {districtLife} from './districtLife.js'
import {span,forms} from '../capital/compounds.js'
import {addressKey,trades} from '../capital/trades.js'
import {nearWater,portals} from '../capital/plan.js'

// Reuse the city-centre actors when their home routes are far outside the
// view. A persistent assignment prevents costumes from changing as we walk.
export function wardRoutes(people,districts,low){
  const pairs=new Map(people.filter(a=>a.root.userData.companion).map(a=>[a.root.userData.companion,a]))
  const walkers=people.filter(a=>a.root.name.startsWith('行人'))
  const families=walkers.filter(a=>pairs.has(a.root.name))
  const singles=walkers.filter(a=>!pairs.has(a.root.name))
  const sellers=people.filter(a=>a.root.name.startsWith('摊主'))
  const clients=people.filter(a=>a.root.name.startsWith('顾客'))
  const central=[...singles,...sellers,...clients]
  // Reserve the entire home circuit including turns, even when the
  // actor is currently off screen or reassigned to a different ward.
  function nearHome(a,p){
    if(a.point)return Math.hypot(a.point.x-p.x,a.point.z-p.z)<=60
    if(!a.route||!a.visit)return true
    const [axis,u,v,c,r]=a.route
    const along=axis==='x'?p.x:p.z,across=axis==='x'?p.z:p.x
    return Math.hypot(Math.max(0,u-along,along-v),across-c)<=60+r
  }
  const avenues=avenueRoutes()
  const bindings=new Map(),jobs=new Map(),recovering=new Set()
  let last=''
  function refresh(p,quiet,time=quiet?3:1,wet=0){
    const season=districts.year?.key??'autumn'
    const core=Math.hypot(p.x,p.z)<210
    const key=[core,wardCell(p.x,5),wardCell(p.z,5),p.y>55,quiet,time,wet>.2,wet>=.7,season].join('/')
    if(key===last&&(!recovering.size||[...recovering].every(a=>a.reaction)))return jobs
    last=key
    recovering.clear()
    if(p.y>55){bindings.clear();jobs.clear();return jobs}
    // A shift change may retire a whole street. Let nearby falls finish
    // first and keep the companion on the same route until recovery.
    const next=new Map(),taken=new Set()
    for(const [actor,job] of jobs){
      if(!actor.reaction)continue
      const q=actor.reaction.origin
      if(Math.hypot(q.x-p.x,q.z-p.z)>22)continue
      recovering.add(actor)
      const adult=bindings.get(job.key)
      next.set(job.key,adult)
      taken.add(adult)
      const child=pairs.get(adult.root.name)
      if(child)taken.add(child)
    }
    for(const actor of jobs.keys())if(!taken.has(actor))jobs.delete(actor)
    let reserved
    if(core){
      // Leave the ordinary ward scan disabled. The temple and banquet plans
      // reach across this boundary. Save the original street and active falls.
      const local=quiet?[]:gateTempleLife(p,low,time,wet,season).concat(
        pagodaLife(p,low,time,wet,season),printLife(p,low,time,wet,season),
        banquetLife(p,low,time,wet,season))
      if(local.length){
        for(const a of central){
          const ours=a.assignment&&bindings.get(a.assignment)===a
          if(a.reaction||nearHome(a,p)||!ours&&(a.task||a.rejoin||a.assignment&&a.root.visible))taken.add(a)
        }
        bindDistrict(local,[...jobs.values()].filter(j=>j.point).map(j=>j.point))
      }
      return finish()
    }
    const deliveries=[]
    const range=low?37:56,rows=[],stalls=[],chores=[]
    for(let i=Math.floor((p.x-range)/span);i<=Math.floor((p.x+range)/span);i++)
      for(let j=Math.floor((p.z-range)/span);j<=Math.floor((p.z+range)/span);j++){
        if(!quiet)for(const {worker} of gardenPages(i,j)){
          if(!worker||!onDuty(worker.work,time,wet))continue
          const r=Math.hypot(worker.point.x-p.x,worker.point.z-p.z)
          if(r<(low?21:32))chores.push({...worker,r})
        }
        for(const lot of districts.at(i*span+1,j*span+1)){
          if(lot.yard&&!quiet&&wet<.7){
            for(const item of lot.yard){
              if(!item.rear||item.kind==='return'||item.kind==='fuel')continue
              if(Math.hypot(item.x-p.x,item.z-p.z)>(low?20:33))continue
              const row=yardStation(item,districts.at(item.x,item.z))
              if(row&&onDuty(row.work,time,wet)){
                const r=Math.hypot(row.point.x-p.x,row.point.z-p.z)
                if(r<(low?19:31))chores.push({...row,r,house:lot})
              }
            }
          }
          if(lot.stoops&&!quiet&&Math.hypot(lot.x-p.x,lot.z-p.z)<(low?31:43)){
            const row=workstation(lot,districts.at(lot.x,lot.z))
            if(row&&onDuty(row.work,time,wet)){
              const r=Math.hypot(row.point.x-p.x,row.point.z-p.z)
              if(r<(low?21:32))chores.push({...row,r,house:lot})
            }
          }
          if(!lot.trade)continue
          const {x,z,side,type}=lot
          const r=Math.hypot(x-p.x,z-p.z)
          if(r>range)continue
          const id=addressKey(x,z)
          if(!quiet&&wet<.7&&time!==3){
            const stop=innDelivery(lot)??(r<25&&courtDelivery(lot))
            if(stop)deliveries.push({id,delivery:stop,route:['x',stop.drop,stop.pick,stop.z,stop.side===-1?.06:.15,1,.96]})
          }
          if(quiet&&id%3)continue
          const [c,s]=facing(lot),swap=side%2
          // The stone market has a continuous paved footway between
          // the drainage run and the benches, independent of the facade.
          // The flared tea steps start 3.54 m from the centre line.
          // Leave space for the 0.54 m turn and the walker's shoulders.
          const footway=lot.house==='tea'?2.43:3.95
          const [w,d]=forms[type],offset=marketFront(lot)?Math.abs(z-marketZ)-footway:d/2+3.95
          const cx=x+s*offset,cz=z+c*offset
          const along=swap?cz:cx,across=swap?cx:cz
          const half=w/2-.83
          const route=[swap?'z':'x',along-half,along+half,across,.54,1,.83+.075*(id%5)]
          if(lot.axis)route.push({x:cx,z:cz,axis:lot.axis,bearing:lot.bearing})
          if(portals.some(g=>Math.hypot(g.x-cx,g.z-cz)<13))continue
          const open=time!==0||!opensLate(lot.trade)
          if(open&&lot.stand&&lot.stand.style!=='stack')stalls.push({id,r,point:lot.stand.seller,trade:lot.trade})
          // Test the whole swept strip, including turns, against water
          // and the neighbouring page when a frontage straddles a seam.
          let clear=true
          for(let k=-Math.ceil(half);k<=Math.ceil(half)&&clear;k++){
            for(const t of [-.65,0,.65]){
              const a=cx+c*k+s*t,b=cz-s*k+c*t
              const occupied=q=>q.kind!=='path'&&q.kind!=='portal'&&within(q,a,b,q.w+.65,q.d+.65)
              if(nearWater(a,b)||gardenPages(Math.floor(a/span),Math.floor(b/span)).some(occupied)||districts.at(a,b).some(q=>occupied(q)||q.yard?.some(occupied)||q.stand?.parts.some(part=>!part.min&&occupied(part)))){
                clear=false
                break
              }
            }
          }
          if(clear){
            const {stand}=lot
            const counter=marketFront(lot)&&stand&&stand.style!=='stack'
            const point=counter?{x:stand.x,z:stand.z+c*.92,yaw:stand.visitor.yaw}:stand?.visitor??{x:x+s*(d/2+1.35)+c*1.87,z:z+c*(d/2+1.35)-s*1.87,yaw:yawOf(lot,1)}
            // Only the display on this frontage is reachable from its loop.
            const pitches=open&&stand?[[stand.x,stand.z,0,trades.indexOf(lot.trade)]]:null
            rows.push({id,r,route,point,pitches,open,counter,tea:inCourt(lot)&&lot.trade==='素茶'})
          }
        }
      }
    rows.sort((a,b)=>a.r-b.r)
    // A newly streamed stall should not take the body of a neighbour
    // currently in view. Small actor pools may still need that last slot.
    reserved=new Set(chores.map(q=>bindings.get('work-'+q.id)).filter(Boolean))
    function bind(list,pool,walk,role){
      for(const row of list){
        const tag=role+'-'+row.id,actor=bindings.get(tag)
        if(actor&&!taken.has(actor)){next.set(tag,actor);taken.add(actor)}
      }
      for(const row of list){
        const tag=role+'-'+row.id
        let choice=next.get(tag)
        if(core&&choice?.reaction)continue
        let spare
        for(let n=0;!choice&&n<pool.length;n++){
          const candidate=pool[(row.id+n)%pool.length]
          if(taken.has(candidate))continue
          if(role==='seller'&&reserved?.has(candidate))spare??=candidate
          else choice=candidate
        }
        choice??=spare
        if(!choice)continue
        taken.add(choice)
        next.set(tag,choice)
        const phase=row.phase??(row.id%1021)/1021
        jobs.set(choice,walk?{key:tag,id:row.id,route:row.route,phase,pitches:row.pitches,delivery:row.delivery,house:row.house,occupation:row.occupation,look:row.look}:
          {key:tag,id:row.id,point:row.point,work:row.work,trade:row.trade,house:row.house,occupation:row.occupation,look:row.look})
        const child=pairs.get(choice.root.name)
        if(child){
          const [,a,b,,radius]=row.route
          jobs.set(child,{key:tag,id:row.id,route:row.route,phase:(phase+1-.91/(2*(b-a+Math.PI*radius)))%1})
        }
      }
    }
    // Replace the inn's ordinary passer-by, without splitting a family
    // or growing the visible walker budget.
    const walks=rows.slice(0,low?4:9)
    for(const delivery of deliveries){
      if(!singles.length)break
      const at=walks.findIndex(row=>row.id===delivery.id)
      if(at>=0)walks.splice(at,1)
      else walks.pop()
    }
    bind(deliveries,singles,true,'delivery')
    // A longer circuit between the cloth rolls and the steamers crosses
    // several shop fronts. Keep its walkers clear of the through traffic.
    if(!quiet&&time!==3&&wet<.7&&p.x>teaCourt.west-24&&p.x<teaCourt.east+24&&Math.abs(p.z-marketZ)<18){
      const pitches=[[-533.15,marketZ-5.15,0,2],[-520.64,marketZ-5.15,0,1],[-523.93,marketZ+5.15,0,6]]
      const circuit=[teaCourt.west+2,teaCourt.east-2].map((x,k)=>({
        id:addressKey(x,marketZ),phase:k?.61:.17,pitches,
        route:['x',teaCourt.west,teaCourt.east,marketZ,1.61,1,k?1.21:.97]
      }))
      bind(circuit,singles,true,'crossing')
    }
    walks.push(...avenues(p,quiet,low))
    const lines=[]
    for(let i=Math.floor((p.x-65)/span);i<=Math.floor((p.x+65)/span);i++)
      for(let j=Math.floor((p.z-65)/span);j<=Math.floor((p.z+65)/span);j++)
        lines.push(...alleys(i,j))
    if(lines.length)walks.push(...alleyWalks(p,quiet,low,lines))
    ferryJobs(p,quiet,low,walks,stalls)
    // Family membership belongs to the address. Re-entering from a
    // different direction must not swap a parent for a solo shopper.
    const paired=row=>families.length&&(!singles.length||row.id%7===0)
    bind(walks.filter(paired),families,true,'walk')
    bind(walks.filter(row=>!paired(row)),singles,true,'walk')
    stalls.sort((a,b)=>a.r-b.r)
    bind(stalls.filter(a=>a.r<(low?28:39)).slice(0,low?2:5),sellers,false,'seller')
    // A staffed counter gets first choice of the existing customer pool.
    const shoppers=rows.filter(a=>a.open&&a.r<32&&(a.counter?next.has('seller-'+a.id):a.id%5<3))
    shoppers.sort((a,b)=>(b.counter?1:0)-(a.counter?1:0))
    bind(shoppers.slice(0,low?2:4),clients,false,'client')
    function exchange(id,tea,standing=false){
      const seller=next.get('seller-'+id),client=next.get('client-'+id)
      if(!client||seller.reaction||client.reaction)return
      jobs.get(seller).exchange=id
      jobs.get(client).exchange=id
      if(tea&&!quiet&&time!==3&&wet<.7){
        const job=jobs.get(client)
        job.tasting=true
        job.standingTea=standing
      }
    }
    for(const {id,counter,tea} of shoppers)if(counter)exchange(id,tea)
    // Assign spare adult vendors only after every street stall is staffed.
    // Keep adjacent workers apart, including across a streaming boundary.
    const occupied=[...jobs.values()].filter(j=>j.point).map(j=>j.point),selected=[]
    chores.sort((a,b)=>a.r-b.r)
    for(const row of chores){
      if(occupied.some(q=>Math.hypot(q.x-row.point.x,q.z-row.point.z)<2.4))continue
      occupied.push(row.point)
      selected.push(row)
      if(selected.length===(low?3:6))break
    }
    bind(selected,sellers,false,'work')
    // The new courts borrow only unclaimed adults. Leave every original
    // stall, delivery, family and recovering actor in place.
    if(!quiet)bindDistrict(districtLife(p,low,time,wet,season),occupied)
    return finish()

    function bindDistrict(local,occupied){
      if(local.length){
        const counters=[],workers=[],errands=[]
        const clear=point=>!occupied.some(q=>Math.hypot(q.x-point.x,q.z-point.z)<2.4)
        for(const row of local){
          if(row.route){
            if(errands.length<(low?2:4))errands.push(row)
          }else if(row.trade){
            if(counters.length>=(low?2:4)||!clear(row.point)||!clear(row.guest))continue
            counters.push(row)
            occupied.push(row.point,row.guest)
          }else if(workers.length<(low?2:4)&&clear(row.point)){
            workers.push(row)
            occupied.push(row.point)
          }
        }
        bind(errands,singles,true,'walk')
        bind(workers,sellers,false,'work')
        bind(counters,sellers,false,'seller')
        // The client registry sends most dawn shoppers home. Wait for
        // daytime before starting an exchange with a visible partner.
        if(time!==0){
          const clientsHere=counters.filter(row=>next.has('seller-'+row.id)&&row.r<(low?19:30))
            .slice(0,low?1:3).map(row=>({id:row.id,point:row.guest,tea:row.trade==='茶坊',occupation:row.client,look:row.clientLook,house:row.house}))
          bind(clientsHere,clients,false,'client')
          for(const {id,tea} of clientsHere)exchange(id,tea,true)
        }
      }
    }
    function finish(){
      bindings.clear()
      for(const [key,actor] of next)bindings.set(key,actor)
      return jobs
    }
  }
  return refresh
}
