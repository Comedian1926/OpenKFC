import {prefectureWardLots,prefecturePoint} from '../capital/prefectureWardPlan.js'
import {westResidencesLots,westPoint} from '../capital/westResidencesPlan.js'
import {yawOf} from '../capital/bearing.js'
import {datum} from '../capital/relief.js'
import {addressKey,trades} from '../capital/trades.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

const address=(x,z)=>21*2**32+addressKey(x,z)
const columns=new Map()
function post(house,row){
  const {x,z}=row.point??row,key=Math.floor(x/48)
  if(!columns.has(key))columns.set(key,[])
  columns.get(key).push({house,x,z,...row})
}
function at(l,u,v,turn,level){
  const [x,z]=l.posts?westPoint(l,u,v):prefecturePoint(l,u,v)
  return {x,z,yaw:yawOf(l,turn),indoor:level!==undefined,level}
}

// Existing residentPose attachments. The ordinary two-handed load is
// already a tied bundle, and a tea guest has a separate tasting cycle.
function article(slot,item){
  if(item==='绢')slot.silk='silk'
  else if(item==='丝绷')slot.silk='reel'
  else if(['书卷','房牌','名帖','蒸饼','汤碗'].includes(item))slot.backstreet=item
  else if(item!=='包袱')slot.registry=item
}
function workAt(l,u,v,turn,occupation,look,item,h,shift,level=0){
  const point=at(l,u,v,turn,level)
  const id=address(point.x+.72*Math.cos(point.yaw),point.z-.72*Math.sin(point.yaw))
  const work={id:typeof item==='number'?item:3,h,seed:id*10+shift,sign:1}
  if(typeof item==='string')article(work,item)
  post(l,{id,point,occupation,look,work})
}
function meet(l,u,v,occupation,look,client,clientLook,item){
  const level=Math.abs(v)<l.d/2?0:undefined
  const point=at(l,u-.69,v,0,level),guest=at(l,u+.69,v,2,level)
  if(item!=='茶'){
    point.towLoad=eastTowLoad
    article(point,item)
  }
  const id=address((point.x+guest.x)/2,(point.z+guest.z)/2)
  post(l,{id,point,guest,occupation,look,client,clientLook,trade:item==='茶'?'茶坊':l.name})
}

// The street clock follows terrain. Hand off at the two door aprons,
// never run a loaded lane over a raised sill or across the public tour.
// The porter faces east at pickup and west at the receiving end.
function carry(l,pick,z,drop,stackZ,side,occupation,look,item){
  const x=(pick+drop)/2,mid=(z+stackZ)/2,delivery={pick,drop,z,stackZ,side}
  article(delivery,item)
  post(l,{id:address(x,mid),x,z:mid,route:['x',drop,pick,mid,.09,1,.96],delivery,occupation,look})
}

// The petition and tally rooms share the shallow north frontage. Keep
// exchanges inside the side bays so the two facing queues leave the
// centre of the court open. The rear shift uses a separate door.
for(const l of prefectureWardLots){
  switch(l.use){
    case 'gate':
      meet(l,-3.38,1.12,'验牌捕快','捕快','应召人','中年男子','名帖')
      workAt(l,3.28,1.56,1,'核鼓筹人','巡城刀手','勘合',1.24,1)
      break
    case 'petition':
      meet(l,2.82,.35,'受状书吏','书吏','递状人','朴素妇人','书卷')
      workAt(l,-2.8,-1.04,-1,'录状人','录事','朱笔',1.31,2)
      break
    case 'shelter':
      workAt(l,-2.05,.37,2,'候讼取水人','老年男子','汤碗',1.15,2)
      break
    case 'inner':
      meet(l,2.86,1.03,'传呼捕快','捕快','候讯人','布衣青年','名帖')
      workAt(l,-2.91,-1.23,-1,'点名书吏','书吏','书卷',1.26,1)
      break
    case 'sign':
      meet(l,2.82,1.43,'听讼官','开封府官员','陈情人','中年妇人','书卷')
      workAt(l,-2.82,1.36,1,'签押官','开封府官员','朱印',1.19,2)
      break
    case 'check':
      workAt(l,2.7,.25,1,'对读书吏','书吏','勘合',1.23,2)
      break
    case 'relay':
      meet(l,-2.8,-.91,'发卷录事','录事','接卷驿卒','驿使','书卷')
      workAt(l,1.68,0,0,'验封书吏','书吏','名帖',1.25,1)
      break
    case 'vault':
      workAt(l,-2.84,1.27,-1,'点收库吏','书吏','勘合',1.23,1)
      workAt(l,2.83,1.27,-1,'检籍录事','录事','书卷',1.31,2,1)
      carry(l,-322.96,-97.38,-325.23,-96.58,1,'送卷书吏','书吏','书卷')
      break
    case 'dorm':
      workAt(l,-2.78,3.11,1,'当直煎茶吏','书吏','汤碗',1.16,1)
      workAt(l,2.78,3.11,1,'退值理铺人','录事',1,1.08,2,1)
      break
    case 'west':
      meet(l,-2.35,1.45,'交班捕快','捕快','接更巡卒','巡城刀手','勘合')
      workAt(l,2.35,1.31,1,'交割书吏','书吏','朱笔',1.21,1)
      carry(l,-350.03,-97.84,-352.09,-97.61,-1,'递匣驿卒','驿使','印匣')
      break
  }
}

// Local bay coordinates, in the same frame as waterGateGoods. Work
// from the foot of each bed and the end of the rice and silk tables.
// Reserve different footprints on the two decks for the district pool.
const benches={
  weigh:[-3.88,-1.89,-1,'校秤掌柜','货栈掌柜','勘合',1.24,1],
  bale:[1.45,0,0,'验签伙计','短褐青年','名帖',1.23,1],
  ledger:[-3.38,-1.84,-1,'抄秤书吏','书吏','朱笔',1.23,1],
  guest:[2.88,1.72,1,'温茶店伙','店小二','汤碗',1.17,1],
  loft:[-2.68,-1.76,-1,'绷绣娘','绣娘','丝绷',1.31,4],
  court:[-1.244,0,2,'拂凳门子','青年男子',1,1.05,1],
  lease:[-.22,0,2,'点箱赁户','中年妇人','房牌',1.28,2],
  sleep:[.09,0,0,'理被家人','年轻妇人',1,1.13,2],
  cook:[-1.78,-1.41,-1,'调羹厨人','厨师','汤碗',1.3,1],
  weft:[-2.43,-1.67,-1,'络丝针工','针线娘','丝绷',1.34,4],
  hemp:[-.095,-.84,-.74,'理麻作手','短褐青年',2,1.46,4],
  rack:[-.34,-1.21,-.43,'剪绳作手','中年男子',2,1.37,2],
  tea:[-2.18,-1.57,-1,'洗盏茶娘','茶水娘','汤碗',1.23,1],
  mill:[-2.28,-1.68,-1,'筛米磨户','农妇','谷筛',1.32,1]
}
const upstairs={
  ledger:[-3.38,1.86,1,'封账录事','录事','朱印',1.2,2],
  guest:[2.88,-2.12,-1,'铺席店伙','店小二',1,1.09,2],
  loft:[-2.68,2.13,1,'补被针工','针线娘',2,1.13,4]
}
const windows={
  weigh:['报重书吏','书吏','取筹货商','异乡商人','勘合'],
  bale:['收包掌柜','货栈掌柜','交包脚夫','脚夫','包袱'],
  ledger:['交券掌柜','货栈掌柜','结账货商','富商','名帖'],
  lease:['交房管事','管家','短赁房客','背包旅人','房牌'],
  guest:['引宿店伙','店小二','投宿行客','异乡旅客','房牌'],
  cook:['分饭灶户','朴素妇人','取饭赁户','提篮女子','蒸饼'],
  weft:['送丝织户','养蚕妇','收丝绣工','绣娘','绢'],
  hemp:['交麻作手','布衣青年','领麻挑夫','挑夫','包袱'],
  rack:['交索铺主','清瘦大叔','取索船工','船夫','包袱'],
  tea:['奉茶娘','茶坊娘子','歇担客','挑夫','茶'],
  mill:['验米掌柜','货栈掌柜','送米农户','农夫','谷筛']
}
function visit(l,from,to,occupation,look,trade){
  const v=l.d/2+1.31,axis=l.side%2?'z':'x'
  const a=at(l,from,v,0),b=at(l,to,v,0),x=(a.x+b.x)/2,z=(a.z+b.z)/2
  const id=address(x,z),target=westPoint(l,(from+to)/2,l.d/2-.12)
  const route=[axis,Math.min(a[axis],b[axis]),Math.max(a[axis],b[axis]),axis==='x'?z:x,.12,1,.86+.02*(id%8)]
  post(l,{id,x,z,route,occupation,look,pitches:[[...target,0,trades.indexOf(trade)]]})
}
for(const l of westResidencesLots){
  const {use,posts}=l
  workAt(l,...benches[use])
  if(l.stair)workAt(l,...upstairs[use],1)
  if(windows[use]){
    const bay=Math.max(0,l.front.indexOf('C'))
    let u=(posts[bay]+posts[bay+1])/2
    let v=l.d/2+(use==='ledger'?1.24:use==='cook'?1.12:.89)
    // Short diagonal approaches cut across the inner end of these
    // windows. Use the outer end, or the lease's other entrance.
    if(use==='hemp'&&l.z===-287)u+=.35
    if(use==='hemp'&&l.z===-308)u+=.53
    if(use==='rack'&&l.x===-2103)u+=.81
    if(use==='tea'&&l.x===-1859)u+=.52
    if(use==='lease'&&l.x===-2711.95)v=-v
    if(use==='guest'&&l.x===-2623)v+=1.08
    meet(l,u,v,...windows[use])
  }
  switch(use){
    case 'weigh':visit(l,2.7,4.86,'候秤行商','异乡商人','糧斛');break
    case 'bale':visit(l,1.68,3.72,'问脚价行商','富态大叔','邸店');break
    case 'tea':visit(l,-1.68,-3.37,'候茶行客','行脚客','茶坊');break
    case 'loft':visit(l,l.x===-2168?3.02:1.61,l.x===-2168?4.33:3.8,'取绣邻妇','素衣女子','花絹');break
    case 'weft':visit(l,-1.67,-3.59,'看丝布商','布庄掌柜','綾羅');break
  }
}

// Court relays use the unpaved side of each connecting walk. At the
// three bridges these are respectively bedding, weighed cloth and bales.
function yard(x,z,...trip){
  const l=westResidencesLots.find(l=>l.x===x&&l.z===z)
  carry(l,...trip)
}
yard(-2614,-293,-2617.01,-295.28,-2618.01,-295.16,-1,'送铺盖脚夫','脚夫','包袱')
yard(-2540,-298,-2541.82,-294.47,-2543.92,-294.15,-1,'运麻脚夫','脚夫','包袱')
yard(-2464.5,-299,-2460.72,-295.66,-2462.03,-293.14,1,'送秤帖伙计','短褐青年','名帖')
yard(-2453,-297,-2455.94,-292.94,-2457.08,-289.74,-1,'运绢脚夫','脚夫','绢')
yard(-2317,-299,-2313.05,-295.55,-2314.85,-295.36,-1,'送绣料脚夫','脚夫','绢')
yard(-2168,-308,-2164.15,-304.33,-2166.03,-303.24,1,'转绢脚夫','脚夫','绢')
yard(-2158,-308,-2154.8,-304.78,-2156.55,-304.11,-1,'送箱脚夫','脚夫','包袱')
yard(-2156,-340,-2152.44,-344.46,-2154.55,-344.21,-1,'送粮脚夫','脚夫','包袱')
yard(-2002,-295,-2005.12,-297.68,-2007.96,-297.83,-1,'递账伙计','布衣青年','书卷')
yard(-1946,-306,-1942.58,-302.47,-1943.44,-300.36,1,'送麻挑夫','挑夫','包袱')
yard(-1880,-300,-1876.42,-296.98,-1877.98,-295.71,-1,'运箱脚夫','脚夫','包袱')
yard(-1811,-292,-1813.97,-294.47,-1816.04,-294.64,-1,'接箱脚夫','脚夫','包袱')
yard(-1789,-431,-1784.68,-433.11,-1786.22,-433.3,-1,'接包脚夫','脚夫','包袱')

const dawn=new Set(['gate','inner','relay','west','dorm','weigh','bale','court','mill','guest','cook','tea'])
const dusk=new Set(['gate','relay','west','dorm','lease','sleep','guest','cook','tea'])
function open(row,time,wet,season){
  const {house:{use},work,point}=row
  if(wet>.2&&!point?.indoor)return false
  if(work&&!onDuty(work,time,wet))return false
  if(row.pitches)return time===1&&(season!=='winter'||use!=='loft')
  if(row.delivery)return time===1||time===0&&row.look==='脚夫'&&season!=='winter'
  if(time===0)return dawn.has(use)
  if(time===2)return dusk.has(use)||season==='summer'&&(use==='loft'||use==='weft')
  return true
}

export function prefectureLife(p,low,time,wet,season='autumn'){
  const range=low?24:39,rows=[]
  if(time===3||wet>=.7)return rows
  for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++){
    const local=columns.get(i)
    if(!local)continue
    for(const row of local){
      const d=(p.x-row.x)**2+(p.z-row.z)**2
      if(d>range*range||!open(row,time,wet,season))continue
      const {point,house,guest}=row
      if(point?.indoor&&point.floorY===undefined){
        point.floorY=datum(house.x,house.z)+house.deck[point.level]
        if(guest)guest.floorY=point.floorY
      }
      rows.push({...row,r:Math.sqrt(d)})
    }
  }
  return rows.sort((a,b)=>a.r-b.r||a.id-b.id)
}
