import {westTowLots} from '../capital/westTowPlan.js'
import {facing,yawOf} from '../capital/bearing.js'
import {addressKey} from '../capital/trades.js'
import {onDuty} from './housework.js'
import {opensLate} from './population.js'

// The centre aisle carries the through visits, including the turns at the
// stairs. Keep a transaction on one wing and the tools on the opposite one.
// Local X follows the sill, positive Z points out of the building.
const counters={
  hostel:[-4.6,'客邸掌柜','投宿行商'],
  parcel:[-3.6,'寄铺掌柜','取箱客'],
  relay:[3.27,'换驮牙人','雇驮行商'],
  barrow:[3.3,'脚行牙人','雇车客'],
  case:[2.43,'封箱铺主','寄货客'],
  clogs:[-2.35,'鞋匠','换履客'],
  rest:[-2.7,'茶棚主人','歇肩脚夫'],
  meal:[-3.1,'汤饼店主','吃饼客'],
  canopy:[3.85,'篷楼掌柜','订篷船户'],
  loft:[3.35,'席商','收席客']
}
// Brush, shears, split cane and drying fork from workPose.
const hands={
  hostel:[4.6,'洒扫伙计',1,.94],
  parcel:[3.6,'理绳脚夫',3,1.05],
  relay:[-4.65,'刷车伙计',1,.98],
  barrow:[-3.3,'修车匠',1,1.03],
  case:[-2.3,'裁绳匠',2,1.08],
  sling:[-2.8,'编索脚夫',3,1.04],
  canopy:[-3.85,'扎篷匠',3,1.12],
  loft:[-3.35,'晾席工',0,1.51],
  mat:[-2.8,'编席匠',3,1.04],
  split:[2.38,'剖篾匠',3,.96],
  steam:[2.13,'修篾匠',2,1.11]
}

const address=(x,z)=>6*2**32+addressKey(x,z)
const cells=new Map()
function post(row){
  const {x,z}=row.point??row
  const i=Math.floor(x/48)
  if(!cells.has(i))cells.set(i,[])
  cells.get(i).push({...row,x,z})
}
function at(house,u,v,angle){
  const [c,s]=facing(house)
  return {x:house.x+c*u+s*v,z:house.z-s*u+c*v,yaw:yawOf(house)+angle}
}
const errands={
  hostel:'引客伙计',parcel:'送箱脚夫',relay:'赶驮脚夫',barrow:'运货脚夫',case:'收货行商',
  sling:'卸担脚夫',canopy:'取篷船工',loft:'运席脚夫',mat:'贩席货郎',split:'送竹脚夫',
  steam:'挑柴脚夫',clogs:'行脚客',rest:'送茶伙计',meal:'赶集货郎'
}
function walk(house,occupation,a,b,c,vertical,display){
  const mid=(a+b)/2,x=vertical?c:mid,z=vertical?mid:c,id=address(x,z)
  const route=[vertical?'z':'x',Math.min(a,b),Math.max(a,b),c,.32,1,.87+id%13*.018]
  const pitches=display?[[display.x,display.z,0,id%11]]:undefined
  post({id,x,z,house,route,occupation,pitches})
}

// Surveyed exceptions to the left apron. Narrow corners share the
// neighbouring errand instead of putting a second loop across the lane.
const narrow=new Set([
  '-2296/-98','-3163/-157','-3209/-143','-2586/-89','-2546/-128','-2568/-1',
  '-2555/-1','-2451/6','-3356/-141','-3343/-142','-3278/-146','-3265/-35',
  '-3263/-145','-3104/-122','-3043/3','-3002/-123','-2969/-143','-2950/-124',
  '-2939/-6','-2930/4','-2866/-146','-2854/3','-2838/-103','-2819/-36',
  '-2794/-102','-2776/-157','-2692/-133','-2667/-4','-2649/-101','-2590/-171',
  '-2589/-146','-2447/-132','-2446/-153','-2444/17','-2438/-12','-2375/-153',
  '-2309/-28','-2301/27','-2259/-87','-2194/-22','-2033/-128','-2031/-16',
  '-2024/-146','-2016/-142','-1990/-79','-3180.7/-155'
])
const right=new Set([
  '-3170/-169','-3157/-143','-3144/-143','-3133/-143','-2571/-89',
  '-2560/-89','-2451/-9','-3286/-34','-3281/-89','-3247/-122','-3228/-7',
  '-3168/3','-3093/5','-2873/-176','-2794/-2','-2738/2','-2736/15',
  '-2723/-159','-2654/-129','-2639/-150','-2470/-29','-2434/-129','-2405/-79',
  '-2401/-127','-2389/-5','-2372/-1','-2364/-146','-2304/-1','-2303/-153',
  '-2284/-108','-2273/-127','-2233/3','-2152/-89','-2146/-156','-2129/-150',
  '-2116/-1','-2033/-114','-2015/-128','-1977/-82','-1964/-81'
])
function wing({x,z}){
  const key=x+'/'+z
  return narrow.has(key)?0:right.has(key)?1:-1
}
for(const house of westTowLots){
  const {x,z,d,use,name}=house
  const sign=wing(house)
  let display
  if(counters[use]){
    // The east return lane passes the left window of this shoe shop.
    const [bay,occupation,client]=counters[use],u=x===-2438?-bay:bay
    const point=at(house,u-.66,d/2+.78,-.14),guest=at(house,u+.66,d/2+.97,Math.PI-.14)
    if(Math.sign(u)===sign)display=point
    post({id:address(x,z),house,point,guest,occupation,client,trade:use==='rest'?'茶坊':name})
  }
  if(hands[use]){
    // Work the other end of the split bench beside the narrow rear lane.
    const [bay,occupation,tool,h]=hands[use],u=x===-2296?-bay:bay
    const point=at(house,u,d/2+(use==='sling'?.69:.76),Math.PI/2)
    const sill=at(house,u,d/2,0),id=address(sill.x,sill.z)
    post({id,house,point,occupation,work:{id:tool,h,seed:id*10+id%9,sign:1}})
  }
  if(sign){
    // End the short runs before the fence or the next yard.
    const end=x===-2873||x===-2038?6.9:x===-2036?5.8:house.w/2+2.5
    const a=at(house,2.24*sign,d/2+2.8,0),b=at(house,end*sign,d/2+2.8,0)
    const vertical=house.side%2
    walk(house,errands[use],vertical?a.z:a.x,vertical?b.z:b.x,vertical?a.x:a.z,vertical,display)
  }
}

// Stay inland of the established towpath walks. Do not extend the loops
// through the bridge street or down to the mooring steps.
for(const [x,z,a,b,c,job] of [
  [-2586,-89,-2594.8,-2591.95,-83.14,'接驮脚夫'],
  [-2584,-1,-2594,-2582,-40.9,'贩席货郎'],
  [-2649,-101,-2623,-2619,-83.2,'送篾脚夫'],
  [-2621,-1,-2623,-2617,-40.7,'行脚客'],
  [-2194,-22,-2191.2,-2185.7,-40.6,'运竹脚夫'],
  [-2152,-89,-2174,-2160,-83.3,'行脚货郎'],
  [-2154,-35,-2174.4,-2170.8,-40.7,'送席脚夫']
])walk(westTowLots.find(h=>h.x===x&&h.z===z),job,a,b,c,false)

function open(row,time,wet,season){
  const use=row.house.use
  // Boat covers go out early in summer, dried mats in autumn. Leave
  // the winter loft open for sales of stored stock, without the drying shift.
  const early=use==='canopy'&&season==='summer'||use==='loft'&&season==='autumn'
  const morning=early||!['loft','canopy','clogs'].includes(use)
  if(row.route){
    if(wet>.2||use==='loft'&&season==='winter')return false
    if(time===0)return /脚夫|船工|货郎/.test(row.occupation)&&(!row.pitches||morning)
    if(time===2)return ['hostel','parcel','meal','rest'].includes(use)
    return true
  }
  if(row.work){
    if(use==='loft'&&(wet>.2||season==='winter'))return false
    return onDuty(row.work,time,wet)
  }
  if(wet>.2&&!['meal','rest','hostel','parcel','relay'].includes(use))return false
  if(time===0)return morning&&!opensLate(row.trade)
  if(time===2)return ['meal','rest','hostel','parcel'].includes(use)
  return true
}

export function westTowLife(p,low,time,wet,season='autumn'){
  const rows=[],range=low?24:39
  if(time===3||wet>=.7)return rows
  for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++){
    const local=cells.get(i)
    if(!local)continue
    for(const row of local){
      const d=(row.x-p.x)**2+(row.z-p.z)**2
      if(d<=range*range&&open(row,time,wet,season))rows.push({...row,r:Math.sqrt(d)})
    }
  }
  return rows
}
