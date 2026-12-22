import {eastRegaliaLots,regaliaPoint} from '../capital/eastRegaliaPlan.js'
import {yawOf} from '../capital/bearing.js'
import {datum} from '../capital/relief.js'
import {addressKey} from '../capital/trades.js'
import {occupationLook} from './occupationLook.js'
import {onDuty} from './housework.js'
import {eastTowLoad} from './eastTowLife.js'

const address=(x,z)=>31*2**32+addressKey(x,z)
const posts=[]
function post(house,row){
  // A presentation needs both named adults. Never fill either place
  // with the borrowed actor's original street costume.
  if(!row.look||!occupationLook({role:row.route?'行人':'摊主'},row))return
  if(row.trade&&(!row.clientLook||!occupationLook({role:'顾客'},{look:row.clientLook})))return
  const {x,z}=row.point??row
  posts.push({house,x,z,...row})
}
function at(l,level,u,v,turn){
  const [x,z]=regaliaPoint(l,u,v)
  return {x,z,level,indoor:true,yaw:yawOf(l,turn)}
}
function equip(slot,item){
  if(item==='绢')slot.silk='silk'
  else if(item==='绢尺')slot.fuelDye=item
  else if(item==='书卷'||item==='名帖')slot.backstreet=item
  else slot.registry=item
}
function tend(l,level,u,v,turn,occupation,look,item,h,shift='day'){
  const point=at(l,level,u,v,turn)
  const id=address(point.x+.72*Math.cos(point.yaw),point.z-.72*Math.sin(point.yaw))
  const work={id:typeof item==='number'?item:3,h,sign:1,seed:id*10+id%3}
  if(typeof item==='string')equip(work,item)
  post(l,{id,point,work,occupation,look,shift})
}
function present(l,level,u,v,occupation,look,client,clientLook,item,shift='day'){
  const point=at(l,level,u-.69,v,0),guest=at(l,level,u+.69,v,2)
  point.towLoad=eastTowLoad
  equip(point,item)
  post(l,{id:address(...regaliaPoint(l,u,v)),point,guest,occupation,look,client,clientLook,trade:l.name,shift})
}
// The carrying animation turns at each end of an east-west run. Keep
// the whole sidestep inside the court, off the paved processional paths.
function carry(l,drop,pick,z,side,occupation,look,item){
  const x=(drop+pick)/2,delivery={drop,pick,z,stackZ:z,side}
  equip(delivery,item)
  post(l,{x,z,id:address(x,z),occupation,look,route:['x',drop,pick,z,.12,1,.96],delivery})
}

for(const l of eastRegaliaLots){
  // The two end bays in regaliaRooms share this offset. Stagger the
  // tower posts in plan too: the resident pool reserves both floors in XZ.
  const end=l.w/2-2.06
  switch(l.use){
    case 'cut':
      tend(l,0,-end,1.51,1,'裁旌裁缝','裁缝',2,1.25,'early')
      present(l,0,end,1.5,'呈旌样绣工','绣娘','审样女官','宫中女官','绢')
      carry(l,81.5,85.52,-1800.24,-1,'送帛宫人','宫女','绢')
      break
    case 'stretch':
      tend(l,0,end,1.39,1,'量帛绣工','绣娘','绢尺',1.34,'early')
      present(l,0,-2.64,1.48,'交帛宫人','宫女','验幅裁缝','裁缝','绢')
      break
    case 'treasure':
      tend(l,0,-3.66,1.34,-1,'登簿库吏','书吏','朱笔',1.22,'early')
      tend(l,0,9.82,-2.42,1,'核封内侍','内侍','勘合',1.29,'late')
      tend(l,1,3.66,1.31,-1,'点尊女官','宫中女官','书卷',1.33)
      tend(l,1,-9.82,-2.42,1,'验匣库吏','书吏','印匣',1.28,'late')
      present(l,1,-8.28,.22,'呈宝匣内侍','内侍','监收女官','宫中女官','印匣')
      present(l,0,8.28,.22,'递库券录事','录事','验券侍卫','御前侍卫','勘合','late')
      break
    case 'tally':
      tend(l,0,end,1.49,1,'勘契录事','录事','朱印',1.24,'early')
      present(l,0,-end-.28,1.44,'呈契书吏','书吏','领契内侍','内侍','勘合')
      break
    case 'casket':
      tend(l,0,end-.52,1.56,1,'拂匣木工','木匠',1,1.31)
      present(l,0,-end,1.52,'呈匣木工','木匠','验扣金银匠','金银匠','印匣')
      carry(l,151.56,156.22,-1811.25,1,'送匣内侍','内侍','印匣')
      break
    case 'issue':
      tend(l,0,-end,1.44,1,'销簿库吏','书吏','朱笔',1.24,'late')
      present(l,0,end,1.46,'颁匣内侍','内侍','奉匣侍卫','御前侍卫','印匣')
      break
    case 'audience':
      tend(l,0,-5.6,-.79,1,'校旗掌旗兵','掌旗兵','名帖',1.29,'early')
      tend(l,0,9.8,-.19,1,'核礼器录事','录事','书卷',1.27)
      present(l,0,5.8,1.54,'呈仪注内侍','内侍','阅仪注学士','翰林学士','书卷')
      present(l,0,-9.8,1.54,'呈班次录事','录事','核班朝臣','年迈朝臣','名帖')
      break
    case 'rods':
      tend(l,0,-end,.23,1,'点节侍卫','御前侍卫','勘合',1.32,'late')
      break
    case 'robe':
      tend(l,0,end,1.42,1,'缀带针工','针线娘',2,1.32,'early')
      present(l,0,-end,1.4,'奉衣宫人','宫女','掌服女官','宫中女官','绢')
      carry(l,160.04,164.4,-1630.43,1,'送衣内侍','内侍','绢')
      break
    case 'bells':
      tend(l,0,end,1.29,-1,'验钟内侍','内侍','名帖',1.28,'early')
      tend(l,1,-end,1.29,-1,'录钟次书吏','书吏','朱笔',1.22,'late')
      break
    case 'chime':
      // The long guide runs down the middle. Read the score from the
      // open colonnade opposite the stones, between pairs of pillars.
      tend(l,0,2*l.pitch,1.39,1,'校磬谱乐师','琵琶乐师','书卷',1.26)
      present(l,0,-2*l.pitch,1.36,'呈乐谱录事','录事','接谱乐师','琵琶乐师','书卷')
      carry(l,155.95,158.4,-1564.45,-1,'送乐谱内侍','内侍','书卷')
      break
    case 'vessel':
      tend(l,0,end,1.56,1,'点尊内侍','内侍','勘合',1.29,'late')
      present(l,0,-end,1.51,'呈器目书吏','书吏','收目女官','宫中女官','名帖','late')
      break
  }
}

export function regaliaLife(p,low,time,wet,season='autumn'){
  const range=low?24:39,rows=[]
  if(time===3||wet>=.7||p.x<80-range||p.x>167+range||p.z< -1837-range||p.z> -1540+range)return rows
  for(const row of posts){
    const d=(p.x-row.x)**2+(p.z-row.z)**2
    if(d>range*range)continue
    const {point,guest,house,work,shift,delivery}=row
    if(delivery){
      if(wet>.2||time!==1)continue
    }else{
      if(time===0&&shift!=='early')continue
      if(time===2&&shift!=='late'&&!(season==='summer'&&house.use==='cut'))continue
      if(work&&!onDuty(work,time,wet))continue
      if(point.floorY===undefined){
        point.floorY=datum(house.x,house.z)+house.deck[point.level]
        if(guest)guest.floorY=point.floorY
      }
    }
    rows.push({...row,r:Math.sqrt(d)})
  }
  return rows.sort((a,b)=>a.r-b.r||a.id-b.id)
}
