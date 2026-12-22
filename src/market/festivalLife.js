import {pagodaCourtLots} from '../capital/pagodaCourtPlan.js'
import {sutraMarketLots} from '../capital/sutraMarketPlan.js'
import {wineStreetLots} from '../capital/wineStreetPlan.js'
import {wardCell} from '../capital/wardCell.js'
import {trades,addressKey} from '../capital/trades.js'
import {wardRoutes} from './wardRoutes.js'
import {opensLate} from './population.js'
import {onDuty} from './housework.js'

// Same household on either side of a streaming seam, including the inner
// 210 m where ordinary wardRoutes returns the central cast to its own jobs.
const address=(x,z)=>3*2**32+addressKey(x,z)
const shop=(lots,key)=>lots.find(l=>l.key===key)
const books=shop(sutraMarketLots,'books'),proof=shop(sutraMarketLots,'proof')
const lamp=shop(pagodaCourtLots,'lotus'),flowers=shop(pagodaCourtLots,'flowers')
const wine=shop(wineStreetLots,'wine'),hoist=shop(wineStreetLots,'hoist')

// Counter centre and seller-to-guest unit vector. Leave the long side
// parallel to the kerb when the customer approaches across the footway.
function sale(house,trade,occupation,client,x,z,dx,dz,kit){
  const yaw=Math.atan2(-dz,dx)
  const point={x:x-.7*dx,z:z-.7*dz,yaw},guest={x:x+.7*dx,z:z+.7*dz,yaw:yaw+Math.PI}
  return {id:address(x,z),x,z,point,guest,house,trade,occupation,client,
    pitch:kit?{kit,x,z,side:dx!==0}:null}
}
function lane(house,occupation,axis,a,b,c,r,speed,stops=[]){
  const x=axis==='x'?(a+b)/2:c,z=axis==='x'?c:(a+b)/2,id=address(x,z)
  const pitches=stops.map(({x,z,trade,id})=>({id,display:[x,z,0,trades.indexOf(trade==='灯匠'?'花絹':trade)]}))
  return {x,z,id,house,occupation,phase:id%1021/1021,route:[axis,a,b,c,r,1,speed],pitches}
}
function tend(house,x,z,yaw,craft,h){
  // Registry mixes the job address with the feet. Use the item being
  // tended so separate workers don't all receive a zero identity seed.
  const id=address(x+.55*Math.cos(yaw),z-.55*Math.sin(yaw))
  return {id,x,z,house,point:{x,z,yaw},work:{id:craft,h,seed:id*10+id%9,sign:1}}
}

const folios=sale(books,'書畫','行脚书贾','访书客',94,-70.34,0,1,'books')
const prints=sale(proof,'紙畫','卖帖人','选帖客',118.4,-65.24,0,-1,'books')
const proofs=sale(proof,'筆墨','校印坊掌柜','校书人',138.21,-76.36,-1,0)
const lights=sale(lamp,'灯匠','莲灯掌柜','请灯香客',221.88,-252.99,0,-1)
const blossoms=sale(flowers,'花絹','卖花人','供花香客',220.97,-269.18,0,-1,'flowers')
const cups=sale(wine,'酒肆','分酒楼酒保','尝酒食客',-174.88,-138.14,1,0,'cups')
const cakes=sale(shop(wineStreetLots,'west'),'蒸餅','笼饼摊主','买饼食客',-199.4,-144,1,0)
const tasting=sale(shop(wineStreetLots,'taste'),'酒肆','试酒亭酒保','尝酒食客',-165.47,-132.83,-1,0,'cups')

export const festivalSites=[
  // From the market bridge: two staggered sides of the lane, then the
  // open book table at the south-west corner of the existing arcade.
  folios,prints,proofs,
  sale(shop(sutraMarketLots,'library'),'書畫','经架楼书贾','求经人',120.78,-97.42,1,0),
  sale(books,'書畫','书廊书贾','藏书客',131.73,-85.63,0,1),
  lane(books,'送帖伙计','x',87.6,100.1,-66.5,.33,1.08,[folios]),
  lane(books,'访书客','x',102,126.2,-69.13,.34,.91,[prints]),
  lane(books,'书坊伙计','z',-82.7,-72.47,133.57,.35,1.03),
  lane(shop(sutraMarketLots,'library'),'抄经人','x',124.6,132.1,-97.48,.23,.83),
  lane(shop(sutraMarketLots,'fold'),'装帧伙计','x',112,127.1,-54.98,.36,1.02),

  // Pilgrims follow the west margin of the 8 m street. Separate visits
  // by the flower arcade, the dye-room doorway and the bridge pavilion.
  lights,blossoms,
  sale(shop(pagodaCourtLots,'vow'),'灯匠','香烛摊主','还愿香客',208.36,-224.59,0,1),
  lane(lamp,'礼塔香客','z',-261.48,-245.5,224.24,.4,.88,[lights]),
  lane(flowers,'游寺访客','z',-270.4,-263.9,224.08,.4,.99,[blossoms]),
  lane(shop(pagodaCourtLots,'sew'),'缝幡绣工','z',-305,-285,224.18,.4,1.12),
  lane(shop(pagodaCourtLots,'water'),'礼佛香客','x',201.3,207.9,-231.7,.28,.82),
  lane(shop(pagodaCourtLots,'air'),'晾绢工','x',202.1,209.55,-304.57,.27,.94),
  tend(flowers,220.38,-274.73,Math.PI,2,1.24),
  tend(shop(pagodaCourtLots,'dye'),201.3,-302.28,Math.PI,0,1.01),
  sale(shop(pagodaCourtLots,'rest'),'茶坊','茶棚掌柜','歇脚香客',219.34,-313.12,1,0,'cups'),

  // Stay outside the new wine gate and its flanking posts. The porter
  // crosses behind the jar shed, visible through the open centre bay.
  cups,cakes,tasting,
  sale(shop(wineStreetLots,'noodle'),'湯餅','汤饼铺掌柜','食客',-164.51,-156.5,-1,0),
  lane(wine,'赴宴食客','z',-139.48,-127.91,-171.92,.4,.97,[cups]),
  lane(hoist,'酒库脚夫','x',-191.9,-176.1,-152.69,.37,1.13),
  lane(shop(wineStreetLots,'press'),'榨酒伙计','z',-158.19,-148.36,-197.85,.39,1.04),
  lane(shop(wineStreetLots,'east'),'寻食客','z',-130.73,-121.45,-166.13,.38,.89),
  sale(hoist,'酒肆','卸瓮行商','验酒人',-182.84,-165.05,1,0),
  tend(hoist,-179.23,-165.05,-Math.PI/2,1,.98)
]

function open(row,time,wet){
  // Only the lamp shop and a skeleton staff at the wine counters
  // trade after dark. The ordinary customer routine has gone indoors.
  if(time===3)return row===lights||row===cups||row===tasting
  if(row.work)return onDuty(row.work,time,wet)
  if(time===0&&row.trade&&opensLate(row.trade))return false
  if(wet>.2&&(row.pitch?.kit==='books'||row.pitch?.kit==='flowers'))return false
  if(time===2&&row.house.id.startsWith('sutra-market/')&&row.pitch)return false
  return true
}

// Borrow only unassigned adults after all ward, family and delivery jobs.
// Never add festival actors to the map memoized inside wardRoutes.
export function festivalLife(people,districts,low){
  const ordinary=wardRoutes(people,districts,low)
  const parents=new Set(people.map(a=>a.root.userData.companion))
  const singles=people.filter(a=>a.visit&&a.root.name.startsWith('行人·')&&!parents.has(a.root.name))
  const sellers=people.filter(a=>a.root.name.startsWith('摊主·'))
  const clients=people.filter(a=>a.root.name.startsWith('顾客·'))
  let last,local=new Map(),combined,waiting
  return function refresh(p,closed,time=closed?3:1,wet=0){
    const base=ordinary(p,closed,time,wet)
    if(!local.size&&(p.z>20||p.z< -360||p.x< -250||p.x>270||Math.abs(p.x)<45))return base
    const key=[wardCell(p.x,5),wardCell(p.z,5),p.y>55,closed,time,wet>.2,wet>=.7].join('/')
    if(last===key&&(!waiting||Math.hypot(p.x-waiting.x,p.z-waiting.z)<.5)){
      if(!combined)return base
      let same=combined.size===base.size+local.size
      for(const [actor,job] of base)if(combined.get(actor)!==job)same=false
      for(const [actor,job] of local)if(!!actor.reaction!==!!job.recovering)same=false
      if(same)return combined
    }
    last=key
    waiting=null
    const old=local
    local=new Map()
    combined=null
    if(p.y>55)return base
    for(const [actor,job] of old){
      const q=actor.reaction?.origin
      if(q&&!base.has(actor)&&Math.hypot(q.x-p.x,q.z-p.z)<22)local.set(actor,{...job,recovering:true})
    }
    const rows=[]
    if((!closed||time===3)&&wet<.7)for(const row of festivalSites){
      const r=Math.hypot(row.x-p.x,row.z-p.z)
      if(r<(low?24:38)&&open(row,time,wet))rows.push({row,r})
    }
    if(!rows.length&&!local.size)return base
    rows.sort((a,b)=>a.r-b.r)
    const previous=new Map()
    for(const [actor,job] of old)previous.set(job.key,actor)
    // Keep a visible neighbour's costume when a nearer post opens.
    // A returning central worker must also be far beyond the view.
    function available(a){
      if(!a||a.reaction||base.has(a)||local.has(a))return false
      if(a.point)return Math.hypot(a.point.x-p.x,a.point.z-p.z)>60
      const [axis,u,v,c,r]=a.route
      const along=axis==='x'?p.x:p.z,across=axis==='x'?p.z:p.x
      return Math.hypot(Math.max(0,u-along,along-v),across-c)>60+r
    }
    function post(pool,job){
      const holder=previous.get(job.key)
      if(local.has(holder))return
      let actor=holder
      if(!available(actor)){
        let spare
        for(let i=0;i<pool.length;i++){
          const candidate=pool[(job.id+i)%pool.length]
          if(!available(candidate))continue
          if(old.has(candidate))spare??=candidate
          else{actor=candidate;break}
        }
        if(!available(actor))actor=spare
      }
      if(!available(actor))return
      local.set(actor,job)
      return job
    }
    let walks=0,stands=0,guests=0
    for(const job of local.values()){
      if(job.route)walks++
      else if(job.work||job.trade)stands++
      else guests++
    }
    for(const {row,r} of rows){
      const {id,route,phase,house,occupation,point,work,trade,pitch}=row
      if(route){
        if(walks>=(low?2:4))continue
        if(post(singles,{key:'walk-'+id,id,house,occupation,route,phase,pitches:row.pitches}))walks++
      }else{
        if(stands>=(low?2:4))continue
        // On a shift change, hold the whole exchange until the player
        // steps away. In particular, don't leave a floating tasting cup.
        if(pitch&&Math.abs(p.x-row.x)<1.1&&Math.abs(p.z-row.z)<1.1){
          const holder=previous.get('seller-'+id)
          if(!holder||old.get(holder).recovering){
            waiting={x:p.x,z:p.z}
            continue
          }
        }
        const seller=post(sellers,{key:(work?'work-':'seller-')+id,id,point,house,work,trade,occupation,pitch})
        if(!seller)continue
        stands++
        if(work||!time||time===3||wet>.2||guests>=(low?1:3)||r>(low?19:30))continue
        const client=post(clients,{key:'client-'+id,id,house,point:row.guest,occupation:row.client})
        if(client){
          guests++
          seller.exchange=client.exchange=id
          client.tasting=pitch?.kit==='cups'
        }
      }
    }
    // Only staffed displays may attract a passer-by. A shuttered
    // bookseller or a seller who has fallen cannot offer a new stop.
    const staffed=new Set()
    for(const job of local.values())if(job.trade&&!job.recovering)staffed.add(job.id)
    for(const job of local.values())if(job.route&&!job.recovering){
      job.pitches=job.pitches.filter(stop=>staffed.has(stop.id)).map(stop=>stop.display)
    }
    combined=new Map(base)
    for(const [actor,job] of local)combined.set(actor,job)
    return combined
  }
}
