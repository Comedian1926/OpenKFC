import {yawOf} from '../capital/bearing.js'
import {timberLane,timberPoint,timberWardLots} from '../capital/timberWardPlan.js'
import {scrollEstateLots,scrollPoint,scrollRack} from '../capital/scrollEstatePlan.js'
import {addressKey,trades} from '../capital/trades.js'
import {onDuty} from './housework.js'

// The produce wards use band 10. Hash the fixture rather than the feet,
// which the resident registry will mix into the identity a second time.
const address=(x,z)=>11*2**32+addressKey(x,z)
const bands=new Map()
function post(row){
  const {x,z}=row.point??row,k=Math.floor(z/48)
  if(!bands.has(k))bands.set(k,[])
  bands.get(k).push({...row,x,z})
}

// Number the bays from local -X, including on the opposite side of the
// street. Stay off the stone footing and leave the central doors clear.
function bay(house,index){
  const u=house.pitch*(index+.5)-house.w/2
  const at=house.axis?timberPoint:scrollPoint
  return (offset,out,turn)=>{
    const [x,z]=at(house,u+offset,house.d/2+out)
    return {x,z,yaw:yawOf(house,turn)}
  }
}
function receive(house,index,occupation,client,shift='day'){
  const at=bay(house,index),{x,z}=at(0,0,0)
  post({id:address(x,z),house,occupation,client,shift,trade:house.name,
    point:at(-.65,.85,0),guest:at(.65,.85,2)})
}
function tend(house,index,occupation,tool,shift){
  const at=bay(house,index),{x,z}=at(0,0,0),id=address(x,z)
  const sill=house.front[index]==='S'
  const point=at(0,sill?.84:.75,1)
  post({id,house,point,occupation,work:{id:tool,h:sill?1.14:1.08,sign:1,seed:id*10+shift}})
}

// A pair stands along a serving sill. The measurer works with the bamboo
// strip, and the joiners dress the rails with the existing hand brush.
const timber=new Map(timberWardLots.map(l=>[l.key,l]))
for(const [key,occupation,client,shift] of [
  ['logs','验木牙人','原木货主','early'],['dry','板行掌柜','收板货主','early'],
  ['bracket','斗栱样师','营造访客'],['frame','立架木师','订梁货主','early'],
  ['pegs','木销铺主','取销学徒'],['hoops','藤箍掌柜','桶行货主'],
  ['bath','浴斛行主','浴堂买办'],['pail','提桶铺主','买桶客'],
  ['wash','盆行掌柜','采盆客'],['chairs','交椅行主','选椅访客'],
  ['chest','箱笼铺主','订箱客'],['desk','书案店主','试案客'],
  ['cupboard','碗橱作主','置橱客'],['stand','衣桁铺主','买架客'],
  ['mirror','妆奁铺主','选奁客'],['store','桶底库吏','领料桶匠','early'],
  ['hall','行会管事','家什货主','late'],['cases','箱笼经纪','送箱货主','early']
]){
  const l=timber.get(key)
  receive(l,l.front.indexOf('S'),occupation,client,shift)
}
for(const task of [
  ['logs',3,'量径木工',3,5],['saw',0,'解锯木工',1,5],['dry',0,'晾板工',3,7],
  ['rule',2,'量尺匠',3,5],['plane',2,'刨料木工',1,2],['tenon',0,'榫眼量尺匠',3,2],
  ['bracket',3,'试样木工',1,6],['staves',2,'桶板木工',1,5],['bend',2,'煨箍匠',3,7],
  ['tub',0,'合桶匠',3,2],['bath',3,'验斛木工',1,1],['vat',0,'量桶匠',3,6],
  ['bench',2,'制凳木工',1,4],['screen',1,'围屏木工',1,6],['bed',2,'床架木工',3,5],
  ['lacquer',0,'髹漆匠',1,8],['tools',2,'校尺匠',3,2],
  ['gate',2,'门房洒扫人',1,1],['cross',0,'榫样学徒',3,3],['bunks',2,'洒扫学徒',1,3],
  ['stove',2,'炊房杂役',1,1],['home',1,'后堂洒扫人',1,2],['shrine',2,'拂龛人',1,4],
  ['well',2,'试漏桶匠',1,5],['basin',0,'箍盆匠',3,2],['hoopYard',0,'收箍匠',3,1],
  ['sew',0,'裁衣人',2,2],['loft',3,'行楼洒扫人',1,3]
]){
  const [key,...args]=task
  tend(timber.get(key),...args)
}

function walk(house,occupation,[a,b],[u,v],shift='day',pitches){
  const x=(a+u)/2,z=(b+v)/2,id=address(x,z),length=Math.hypot(u-a,v-b)
  const route=['x',x-length/2,x+length/2,z,.23,1,.85+.016*(id%13)]
  if(b!==v)route.push({x,z,axis:[(u-a)/length,(v-b)/length],bearing:Math.atan2(v-b,u-a)})
  post({id,x,z,house,occupation,route,pitches,shift})
}

// The old alley already has through walkers. Use the shop-side strip
// between door approaches, then short errands beside the courtyard paths.
// Each end includes space for the turn and the rider dodge.
for(const [key,occupation,u,v,a,b,shift] of [
  ['logs','送木脚夫',-55.6,-2.22,-50.2,-2.22,'early'],
  ['rule','取尺学徒',-20,-2.22,-12.8,-2.22,'early'],
  ['tenon','看样货主',16,-2.22,23.9,-2.22],
  ['frame','送梁伙计',33.8,-2.22,39.6,-2.22,'early'],
  ['staves','收板伙计',65.2,-2.22,71.2,-2.22,'early'],
  ['hoops','订箍客',101.2,-2.22,108.4,-2.22],
  ['pail','提桶客',134.5,-2.22,141.6,-2.22],
  ['vat','验货客',182.9,-2.22,188.9,-2.22],
  ['bench','送凳伙计',197,-2.22,206.2,-2.22,'late'],
  ['desk','访木师客',239,-2.22,247,-2.22],
  ['screen','围屏买办',266.5,-2.22,273.5,-2.22],
  ['hall','行会访客',298.5,-2.22,301.9,-2.22],
  ['stand','收铺伙计',310,-2.22,318.6,-2.22,'late'],
  ['gate','入院学徒',5,10.8,5,17.15,'early'],
  ['home','后堂访客',14.4,50.15,19.6,50.15,'summer'],
  ['porch','送饭家人',31.5,49.6,39.4,49.6,'late'],
  ['well','取水学徒',110.7,34,114.5,34,'early'],
  ['store','领板伙计',126.3,27.6,132.2,27.6,'early'],
  ['hoopYard','验桶货主',147.9,24.25,154.7,24.25],
  ['hall','传帖伙计',297.5,10.8,297.5,15.4,'late'],
  ['loft','行楼访客',301.5,11.3,301.5,15.5]
])walk(timber.get(key),occupation,timberLane(u,v),timberLane(a,b),shift)

const estate=new Map(scrollEstateLots.map(l=>[l.key,l]))
receive(estate.get('gate'),2,'收卷管事','寄画货主','early')
receive(estate.get('hall'),2,'别业主人','对卷访客')
tend(estate.get('paste'),0,'装背匠',1,2)
tend(estate.get('home'),2,'西院洒扫人',1,1)
walk(estate.get('gate'),'携卷访客',[-683.6,-873.6],[-680.45,-873.6])
walk(estate.get('west'),'送茶侍者',[-715.37,-875.35],[-715.37,-871.85],'late')

// Three paintings hang on the north face of the drying frame. The path
// between them and the delivery lane keeps both turning arcs clear.
const {x,z}=scrollRack
const art=trades.indexOf('書畫')
walk(estate.get('paste'),'看画客',[x-2.18,z-1.44],[x+2.18,z-1.44],'day',
  [-1,0,1].map(i=>[x+1.63*i,z-.08,0,art]))
const gallery=estate.get('south')
walk(gallery,'读画访客',[-705.85,-868.32],[-701.7,-868.32],'summer',
  [[...scrollPoint(gallery,-gallery.pitch,1.16),0,art]])

function open(row,time,wet,season){
  if(row.work)return onDuty(row.work,time,wet)
  if(wet>.2)return false
  if(time===0)return row.shift==='early'
  if(time===2)return row.shift==='late'||row.shift==='summer'&&season==='summer'
  return true
}

export function timberLife(p,low,time,wet,season='autumn'){
  const rows=[],range=low?24:39
  if(time===3||wet>=.7)return rows
  for(let j=Math.floor((p.z-range)/48);j<=Math.floor((p.z+range)/48);j++){
    const local=bands.get(j)
    if(!local)continue
    for(const row of local){
      const d=(p.x-row.x)**2+(p.z-row.z)**2
      if(d<=range*range&&open(row,time,wet,season))rows.push({...row,r:Math.sqrt(d)})
    }
  }
  return rows
}
