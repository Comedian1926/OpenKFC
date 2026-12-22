import {nanxunFairLots} from '../capital/nanxunFairPlan.js'
import {gateFairLots} from '../capital/gateFairPlan.js'
import {postCourtsLots} from '../capital/postCourtsPlan.js'
import {facing,yawOf} from '../capital/bearing.js'
import {addressKey} from '../capital/trades.js'
import {onDuty} from './housework.js'

// The two people meeting at a window share an address. The hand at
// the other end of the frontage and the runner each have their own.
const service={
  bond:['验券牙人','过货行商','递券脚夫'],
  inn:['行馆掌柜','投宿客','引客伙计'],
  derrick:['卸包领班','接货商','卸包脚夫'],
  porters:['脚行牙人','雇担客','挑担脚夫'],
  mat:['席商','买席客','送席货郎'],
  rope:['绳铺掌柜','买索脚夫','运绳脚夫'],
  shade:['伞铺掌柜','挑伞客','送伞货郎'],
  basket:['竹器摊主','买笼客','贩笼货郎'],
  water:['茶寮主人','歇脚客','送水脚夫'],
  deed:['代书人','立契行商','递契伙计'],
  meal:['饼师','买饼客','送饼货郎'],
  rest:['歇担伙计','歇肩脚夫','行脚客'],
  bale:['封包栈主','寄包客','收包脚夫'],
  change:['换车牙人','雇车客','接车脚夫'],
  beam:['过秤人','验货商','送秤脚夫'],
  letter:['传书人','寄信客','递书脚夫'],
  tally:['寄货掌柜','取货行商','送货脚夫'],
  wait:['迎客伙计','候车客','赶车脚夫'],
  broth:['汤饼店主','吃面客','送面货郎'],
  pickle:['酱铺掌柜','买酱客','贩酱货郎'],
  steam:['蒸饼摊主','买饼客','送笼伙计'],
  watch:['望桥楼掌柜','歇马客','引路伙计'],
  stable:['马厩管事','换马驿卒','牵马驿卒'],
  hitch:['饮马厩夫','歇马驿卒','送水脚夫'],
  link:['候骑驿卒','候马使客','报到驿卒'],
  office:['驿丞','交牒使客','送牒驿卒'],
  lodging:['值宿管事','投宿驿卒','引宿伙计'],
  dispatch:['勘合书吏','领牒驿卒','传牒驿卒'],
  fodder:['管草料人','领料厩夫','运料脚夫'],
  kitchen:['驿厨','取饭驿卒','送饭伙计'],
  saddle:['鞍匠','修鞍骑客','送鞍脚夫'],
  tea:['茶屋掌柜','候更驿卒','送茶伙计']
}
const hands={
  bond:['理索脚夫',3],inn:['洒扫伙计',1],derrick:['修索脚夫',2],
  porters:['编担索脚夫',3],mat:['编席匠',3],rope:['裁绳匠',2],
  shade:['修伞匠',3],basket:['篾匠',3],bale:['裁索脚夫',2],
  change:['刷辕车夫',1],beam:['清秤伙计',1],tally:['扎包脚夫',3],
  wait:['扫廊伙计',1],watch:['洒扫伙计',1],
  gate:['扫门驿卒',1],stable:['刷栏厩夫',1],hitch:['刷槽厩夫',1],
  link:['扫廊驿卒',1],lodging:['洒扫驿卒',1],fodder:['裁草厩夫',2],
  saddle:['裁带鞍匠',2],quiver:['编箙匠',3]
}

const bands=new Map()
const address=({x,z})=>8*2**32+addressKey(x,z)
function add(row){
  const {x,z}=row.point??row,k=Math.floor(z/48)
  if(!bands.has(k))bands.set(k,[])
  bands.get(k).push({...row,x,z})
}
function front(house,u,v,angle=0){
  const [c,s]=facing(house),depth=house.d/2+v
  return {x:house.x+c*u+s*depth,z:house.z-s*u+c*depth,yaw:yawOf(house)+angle}
}

// Use the window opposite an offset door, bend in the guide path or
// grazing buffalo. Positive local Z points from the sill into the lane.
const left=new Set([
  'nanxun/umbrella/rack','nanxun/rush/mat','nanxun/caravan/shade','nanxun/south/deed',
  'nanxun/south/water','gate-fair/ridge/steam','gate-fair/bank/bun',
  'post-courts/north/check','post-courts/north/cook','post-courts/east/hitch'
])
const single=new Set([
  'nanxun/north/basket','nanxun/east/rope','nanxun/post/mat','nanxun/hostel/inn',
  'nanxun/umbrella/rack','nanxun/porter/basket','nanxun/rush/mat','nanxun/caravan/shade',
  'nanxun/supply/shade','nanxun/south/shade','gate-fair/bank/bun',
  'post-courts/north/straw','post-courts/west/saddle','post-courts/east/hitch'
])
// Only the following aprons have room for a full return arc and the
// rider sidestep. Walk on the counter side or use the opposite wing.
const browse=new Set([
  'nanxun/north/shade','nanxun/water/deed','nanxun/water/tea','nanxun/east/store',
  'nanxun/east/rope','nanxun/quay/lift','nanxun/bank/inn','nanxun/garden/rope',
  'nanxun/garden/hall','nanxun/garden/deed','nanxun/post/mat','nanxun/exchange/rope',
  'nanxun/exchange/deed','nanxun/hostel/rest','nanxun/umbrella/rack','nanxun/umbrella/knot',
  'nanxun/parcels/hall','nanxun/parcels/gate','nanxun/parcels/loft','nanxun/parcels/tea',
  'nanxun/parcels/shed','nanxun/porter/rest','nanxun/porter/basket','nanxun/rush/store',
  'nanxun/caravan/bench','nanxun/supply/gate','nanxun/supply/shade','nanxun/supply/rope',
  'nanxun/supply/meal','nanxun/south/rest','nanxun/south/deed',
  'gate-fair/shafts/account','gate-fair/ridge/pickle','gate-fair/ridge/steam',
  'gate-fair/scale/store','gate-fair/turn/shelter','gate-fair/turn/stove',
  'gate-fair/elm/seat','gate-fair/elm/baggage','gate-fair/elm/food',
  'gate-fair/east/store','gate-fair/east/snack','gate-fair/bridge/soup','gate-fair/bridge/bun',
  'gate-fair/gate/vat','gate-fair/west/bun','gate-fair/lane/letter','gate-fair/lane/soup',
  'post-courts/north/check','post-courts/north/bunks','post-courts/north/cook',
  'post-courts/north/tea','post-courts/west/saddle','post-courts/east/strap'
])
const opposite=new Set([
  'nanxun/north/mat','nanxun/umbrella/tea','nanxun/porter/pass','nanxun/rush/bench',
  'nanxun/rush/food','nanxun/caravan/pass','nanxun/caravan/store','nanxun/lamps/rush',
  'gate-fair/shafts/hearth','gate-fair/scale/scale','gate-fair/scale/supper',
  'gate-fair/turn/wain','gate-fair/east/beam','gate-fair/east/look','gate-fair/west/beam',
  'post-courts/yard/stalls','post-courts/north/straw','post-courts/north/record',
  'post-courts/south/desk','post-courts/turn/desk','post-courts/east/stay'
])
// The narrow strip between the southern shops and the 14 m highway
// only opens up past a gable. End before the next shop's queue.
const gaps={
  'nanxun/north/rush':[-3,11.8],'nanxun/north/oven':[-3,11.8],
  'nanxun/north/twine':[5,11.8],'nanxun/north/east':[-4,11.8],
  'nanxun/water/pass':[5.5,11.6],'nanxun/lane/rest':[-3,10],
  'nanxun/lane/tea':[-3,8],'nanxun/lane/papers':[-3,11.8],
  'nanxun/lane/shade':[-5,8.2],'nanxun/lane/hearth':[-3,11.8],
  'nanxun/lane/east':[-3,11.8],'nanxun/lane/west':[-4.3,7.7],
  'nanxun/lane/meal':[-3,6.2],'nanxun/post/fruit':[5,11.8],
  'nanxun/post/shade':[-5,11.8],'nanxun/post/rest':[-3,11.8],
  'nanxun/post/paper':[-3,11.8],'nanxun/exchange/bond':[7,11.8],
  'nanxun/hostel/pass':[5.6,8.7,1.7],'nanxun/porter/lift':[8.3,11.8],
  'nanxun/rush/gate':[5.5,9],
  'nanxun/tail/tea':[-3,11.8],
  'nanxun/tail/deed':[-3,6.2],
  'nanxun/lamps/mat':[7.3,10],
  'nanxun/lamps/oven':[-3,6.2],'nanxun/lamps/water':[-3,5.7],
  'post-courts/yard/wash':[-6,11.8]
}
function walk(house,sign,display){
  const vertical=house.side%2,axis=vertical?'z':'x'
  const [start,end,v=1.25]=gaps[house.id]??[sign*(house.use==='change'?3.42:2.7),house.w/2+2.35,2.8]
  const a=front(house,start,v),b=front(house,Math.sign(start)*end,v)
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2,id=address({x,z})
  const route=[axis,Math.min(a[axis],b[axis]),Math.max(a[axis],b[axis]),vertical?x:z,.3,1,.89+id%13*.018]
  const pitches=display?[[display.x,display.z,0,id%11]]:undefined
  add({id,x,z,house,route,pitches,occupation:service[house.use][2]})
}

// The existing parcel animation picks up facing east and unloads facing
// west. An east-facing warehouse therefore receives the load, a west-
// facing one sends it. Leave the through bay and both gate ramps clear.
const loads={
  'nanxun/exchange/store':'收包脚夫','nanxun/porter/inn':'接箱脚夫',
  'nanxun/porter/pass':'卸担脚夫','nanxun/contracts/rope':'送绳脚夫',
  'nanxun/caravan/store':'发包脚夫','nanxun/south/hall':'送箱脚夫',
  'nanxun/south/pass':'送担脚夫','gate-fair/scale/scale':'上秤脚夫',
  'gate-fair/turn/wain':'装车脚夫','gate-fair/elm/ticket':'上秤脚夫',
  'gate-fair/east/beam':'下秤脚夫','gate-fair/east/look':'送箱脚夫',
  'gate-fair/west/beam':'上秤脚夫','post-courts/yard/stalls':'接料脚夫',
  'post-courts/north/straw':'送草料脚夫'
}
function carry(house,point,guest){
  const {id:key}=house,side=house.side===1?1:-1
  const outer=['nanxun/contracts/rope','gate-fair/elm/ticket','post-courts/yard/stalls'].includes(key)
  const x=point.x+side*2.82,z=point.z+(outer?.7:0)*(guest.z-point.z)
  const pick=x+1.5,drop=x-1.5
  const delivery={pick,drop,z,stackZ:z,side}
  add({id:address({x,z}),house,x,z,occupation:loads[key],delivery,route:['x',drop,pick,z,.15,1,.96]})
}

const lots=[...nanxunFairLots,...gateFairLots,...postCourtsLots]
for(const house of lots){
  const {id:key,use,w,d,name}=house
  const sign=left.has(key)||use==='pickle'||use==='bond'&&key!=='nanxun/caravan/pass'?-1:1
  const bay=w/2-(use==='basket'?.76:use==='beam'?.58:1.05)
  // In the two blind turns the guide runs parallel to the whole sill.
  // Leave that side free and move the lone craftsman to the rear.
  const rear=key==='nanxun/porter/rope'||key==='post-courts/west/quiver'
  if(service[use]&&!rear){
    const [occupation,client]=service[use]
    const yaw=sign===1?-.11:Math.PI+.11
    const point=front(house,sign*(bay-.67),.72,yaw)
    const guest=front(house,sign*(bay+.67),.87,yaw+Math.PI)
    add({id:address(house),house,occupation,client,point,guest,trade:use==='tea'||use==='water'?'茶坊':name})
    if(loads[key])carry(house,point,guest)
    if(browse.has(key))walk(house,sign,bay>3.4?point:guest)
    if(opposite.has(key)||gaps[key])walk(house,-sign)
  }
  if(hands[use]&&!single.has(key)){
    const [occupation,tool]=hands[use]
    const u=use==='gate'?-3:use==='quiver'?-2.35:-sign*(w/2-1.05)
    const point=front(house,u,rear?-d-1.05:1.05,rear?-Math.PI/2:Math.PI/2)
    const id=address(front(house,u,rear?-d:0))
    add({id,house,occupation,point,work:{id:tool,h:tool===1?.98:1.05,sign:1,seed:id*10+id%9}})
  }
}

const evening=new Set(['inn','water','meal','rest','wait','broth','steam','watch','stable','hitch','link','lodging','kitchen','tea'])
function open(row,time,wet,season){
  const {use}=row.house
  if(row.work)return onDuty(row.work,time,wet)
  if(row.route&&wet>.2)return false
  if(wet>.2&&!evening.has(use)&&!['bond','tally','dispatch','office'].includes(use))return false
  if(time===2)return evening.has(use)
  if(time!==0)return true
  if(row.route&&!/脚夫|货郎/.test(row.occupation))return false
  if(use==='shade')return season==='summer'
  if(use==='mat')return season==='autumn'
  return !['deed','pickle','saddle'].includes(use)
}

export function relayLife(p,low,time,wet,season='autumn'){
  const rows=[],range=low?24:39
  if(time===3||wet>=.7)return rows
  for(let k=Math.floor((p.z-range)/48);k<=Math.floor((p.z+range)/48);k++){
    const local=bands.get(k)
    if(!local)continue
    for(const row of local){
      const d=(row.x-p.x)**2+(row.z-p.z)**2
      if(d<=range*range&&open(row,time,wet,season))rows.push({...row,r:Math.sqrt(d)})
    }
  }
  return rows
}
