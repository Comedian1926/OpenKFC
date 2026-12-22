import {watchStoresLots,watchStoresPoint} from '../capital/watchStoresPlan.js'
import {privyGardenLots} from '../capital/privyGardenPlan.js'
import {innerPatrol} from '../capital/patrolPlan.js'
import {yawOf} from '../capital/bearing.js'
import {datum} from '../capital/relief.js'
import {addressKey} from '../capital/trades.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

const cells=new Map()
const cell=(i,j)=>i*1024+j
const address=(x,z)=>27*2**32+addressKey(x,z)
function post(house,row){
  const {x,z}=row.point??row,key=cell(Math.floor(x/48),Math.floor(z/48))
  if(!cells.has(key))cells.set(key,[])
  cells.get(key).push({house,x,z,...row})
}

// The stores, inner court and east lodge all face local +Z. Ground
// patrols and carrying lanes alone use the ordinary street height.
function at(l,u,v,turn,level){
  const [x,z]=watchStoresPoint(l,u,v)
  return {x,z,yaw:yawOf(l,turn),level,indoor:level!==undefined}
}
function equip(slot,item){
  if(item==='绢')slot.silk='silk'
  else if(item==='团扇')slot.silk='fan'
  else if(['书卷','汤碗','名帖'].includes(item))slot.backstreet=item
  else if(item!=='包袱')slot.registry=item
}
function tend(l,level,[u,v,turn,occupation,look,item,h,shift='day']){
  const point=at(l,u,v,turn,level)
  const id=address(point.x+.72*Math.cos(point.yaw),point.z-.72*Math.sin(point.yaw))
  const work={id:typeof item==='number'?item:3,h,sign:1,seed:id*10+id%3}
  if(typeof item==='string')equip(work,item)
  post(l,{point,id,work,occupation,look,shift})
}
function handover(l,level,u,v,occupation,look,client,clientLook,item,shift='day'){
  const point=at(l,u-.69,v,0,level),guest=at(l,u+.69,v,2,level)
  point.towLoad=eastTowLoad
  equip(point,item)
  post(l,{point,guest,id:address(...watchStoresPoint(l,u,v)),occupation,look,client,clientLook,trade:l.name,shift})
}

// Walk the long side of the apron. A patrol can pause to check a door
// and yield to a rider. Carriers cross once loaded and return empty.
function lane(l,drop,pick,z,occupation,look,item){
  const x=(drop+pick)/2,id=address(x,z)
  const row={x,z,id,occupation,look,route:['x',drop,pick,z,.18,1,item?.96:1.07]}
  if(item){
    row.delivery={drop,pick,z,stackZ:z,side:-1}
    equip(row.delivery,item)
  }else row.pitches=[[x,z-2.6,0,0]]
  post(l,row)
}

// Work behind the visitors' turning point in the narrow dead ends.
// The paired guards below the stairs use the opposite end of the bay.
const stores={
  arms:[-.94,-1.57,-1.62,'点弓库吏','书吏','书卷',1.27,'early'],
  shaft:[-.76,-1.29,-1.71,'理箭步弓手','步弓手','勘合',1.26],
  rack:[.72,-1.31,-.32,'验盾库吏','书吏','朱笔',1.28],
  rig:[-.63,-1.48,-1.63,'拂鞍马夫','马夫',1,1.29,'early'],
  water:[-.66,-1.28,-1.67,'汲水守卒','城门盾卫','汤碗',1.32,'watch'],
  fodder:[-.71,-1.44,-1.68,'查草料马夫','马夫','名帖',1.26,'early'],
  light:[.43,-1.25,-.32,'核灯筹巡卒','巡城刀手','勘合',1.25,'late'],
  rice:[.83,-1.33,-.32,'分汤厨人','厨师','汤碗',1.35,'watch'],
  coat:[.86,-1.45,-.36,'清点衣甲库吏','书吏','书卷',1.27,'late']
}
const upper={
  rest:[-3.52,-2.33,-1,'整铺替直军士','城门盾卫',1,1.18,'early'],
  drums:[3.87,-1.77,-1,'核更筹都头','禁军都头','勘合',1.31,'watch'],
  lift:[-3.72,-1.96,-1,'点滑车库吏','书吏','朱笔',1.33]
}
for(const l of watchStoresLots){
  if(stores[l.use])tend(l,0,stores[l.use])
  if(l.stair)tend(l,1,upper[l.use])
  const apron=l.d/2+.92
  switch(l.use){
    case 'rest':handover(l,0,-3.27,2.08,'交直巡卒','巡城刀手','接直盾卫','城门盾卫','勘合','late');break
    case 'drums':handover(l,0,3.57,2.11,'传更掌旗兵','掌旗兵','接令军士','传令兵','名帖','late');break
    case 'lift':handover(l,0,-3.41,2.09,'卸绳脚夫','脚夫','接绳挑夫','挑夫','包袱');break
    case 'check':handover(l,undefined,-2.35,apron+.26,'验筹库吏','书吏','交筹军士','传令兵','勘合');break
    case 'relay':handover(l,undefined,l.side?-2.32:2.32,apron,'交担挑夫','挑夫','接担脚夫','脚夫','包袱');break
    case 'pack':handover(l,undefined,2.41,apron,'交驮马夫','马夫','领驮军士','赤缨枪兵','包袱');break
    case 'sign':handover(l,undefined,2.4,apron,'递令军士','传令兵','受令掌旗兵','掌旗兵','名帖','late');break
  }
  switch(l.id){
    case 'watch-stores/arms/arms':lane(l,1326,1332,-2160.15,'巡弓库刀手','巡城刀手');break
    case 'watch-stores/signal/rig':lane(l,1380,1386,-2158.36,'巡驮道军士','赤缨枪兵');break
    case 'watch-stores/change/light':lane(l,1459,1464,-2158.2,'巡铺点灯军士','巡城刀手');break
    case 'watch-stores/north/relay':lane(l,1473,1475.48,-131.55,'巡曹门盾卫','城门盾卫');break
  }
}

// The last stair of the change walk serves an existing lodge. Its
// ledger stands on the raised floor (+.24), the lookout on the landing.
// Suppress the vendor's automatic sales gesture while scanning the wall.
function scan(actor,job,now,resume=1){
  if(!actor.task&&!actor.reaction&&!actor.rejoin&&!actor.danger&&!actor.pushSteps){
    actor.animation.interrupt()
    actor.root.rotation.y=job.point.yaw+resume*.32*Math.sin(now*.57)
  }
  return true
}
{
  const east=innerPatrol[1],{k}=east.decks[0].piers.find(p=>p.kind==='post')
  const [x,z]=east.point(k,0),landing=9+1.42
  const lodge={x,z,side:3,name:'东垣巡铺',id:'watch/east-post',deck:[landing+.24,landing]}
  tend(lodge,0,[-2.71,.46,1,'登记巡铺录事','录事','朱笔',1.26,'watch'])
  const point=at(lodge,-1.72,5.59,-1,1)
  point.indoor=false
  point.towLoad=scan
  post(lodge,{point,id:address(point.x,point.z),occupation:'登城瞭望军士',look:'步弓手',shift:'watch'})
}

// Keep the stair return at v=-2.16 and the entire axial gallery clear.
// Upper posts are staggered from the lower desks even in plan view.
const garden={
  painting:[4,2.06,-1,'核画目内侍','内侍','朱笔',1.25,'early'],
  album:[-3.49,1.74,-1,'理帖宫人','宫女','书卷',1.24],
  cases:[4.7,1.48,-1,'点书籍内侍','内侍','书卷',1.26,'early'],
  span:[-2.82,-1.28,-1,'捧画内侍','内侍','书卷',1.28],
  view:[4.94,-.17,-1,'展扇宫人','宫女','团扇',1.31,'cool'],
  bowl:[2.61,-1.47,-1,'涤盏宫人','宫女','汤碗',1.19,'early'],
  spring:[-2.91,1.32,1,'候泉内侍','内侍','汤碗',1.24,'early'],
  tea:[4.01,-1.51,-1,'调茶宫人','宫女','汤碗',1.22,'late'],
  paper:[4.03,1.35,1,'校纸女官','宫中女官','校样',1.31],
  dry:[-5.57,1.33,1,'展卷内侍','内侍','书卷',1.25,'sun'],
  relay:[4.98,-1.32,1,'检简女官','宫中女官','朱印',1.24,'watch'],
  rest:[-3.29,-1.33,-1,'值宿内侍','内侍','勘合',1.23,'late'],
  frames:[4.84,-1.53,-1,'扎灯宫人','宫女',3,1.34],
  silk:[3.72,1.4,1,'裁灯绢宫人','宫女',2,1.31],
  lantern:[-4.47,-1.54,-1,'检灯内侍','内侍','名帖',1.3,'late']
}
for(const l of privyGardenLots){
  tend(l,0,garden[l.use])
  switch(l.use){
    case 'painting':tend(l,1,[-4,2.13,-1,'鉴画女官','宫中女官','校样',1.3]);break
    case 'album':tend(l,1,[3.48,1.75,-1,'录帖内侍','内侍','朱笔',1.24,'late']);break
    case 'cases':tend(l,1,[-4.76,1.48,-1,'收帙宫人','宫女','书卷',1.27,'late']);break
    case 'span':handover(l,1,2.92,1.27,'递画宫人','宫女','收画内侍','内侍','书卷');break
    case 'tea':handover(l,0,-3.95,1.68,'奉茶宫人','宫女','接盏女官','宫中女官','汤碗','late');break
    case 'dry':
      handover(l,0,5.7,1.32,'收书内侍','内侍','护帙女官','宫中女官','书卷','sun')
      lane(l,-164,-160,-1974.15,'运帙内侍','内侍','书卷')
      break
    case 'relay':
      handover(l,0,-5.65,-1.29,'递简内侍','内侍','受简女官','宫中女官','名帖','late')
      lane(l,-46,-42,-1888.4,'送简内侍','内侍','名帖')
      break
    case 'silk':handover(l,0,-3.72,1.38,'交绢宫人','宫女','领绢内侍','内侍','绢');break
  }
}

function open(row,time,wet,season){
  const {point,work,shift}=row
  if(wet>.2&&(!point?.indoor||shift==='sun')||work&&!onDuty(work,time,wet))return false
  if(row.route)return time===1||time===0&&(!row.delivery||season!=='winter')
  if(shift==='cool')return season!=='winter'&&(time===1||season==='summer'&&time===2)
  if(shift==='sun')return time===1||season==='summer'&&time===0&&!row.trade
  if(time===0)return shift==='early'||shift==='watch'
  return time===1||shift==='watch'||shift==='late'
}

export function watchLife(p,low,time,wet,season='autumn'){
  const range=low?24:39,rows=[]
  if(time===3||wet>=.7)return rows
  for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++)
    for(let j=Math.floor((p.z-range)/48);j<=Math.floor((p.z+range)/48);j++){
      const local=cells.get(cell(i,j))
      if(!local)continue
      for(const row of local){
        const d=(p.x-row.x)**2+(p.z-row.z)**2
        if(d>range*range||!open(row,time,wet,season))continue
        const {point,guest,house}=row
        if(point?.level!==undefined&&point.floorY===undefined){
          point.floorY=datum(house.x,house.z)+house.deck[point.level]
          if(guest)guest.floorY=point.floorY
        }
        rows.push({...row,r:Math.sqrt(d)})
      }
    }
  return rows.sort((a,b)=>a.r-b.r||a.id-b.id)
}
