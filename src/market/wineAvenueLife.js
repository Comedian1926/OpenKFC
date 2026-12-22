import {wineAvenueLots} from '../capital/wineAvenuePlan.js'
import {winePoint} from '../capital/wineAvenueVisits.js'
import {yawOf} from '../capital/bearing.js'
import {datum} from '../capital/relief.js'
import {addressKey,trades} from '../capital/trades.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

const address=(x,z)=>28*2**32+addressKey(x,z)
const bands=new Map()
function post(house,row){
  const {x,z}=row.point??row,i=Math.floor(z/48)
  if(!bands.has(i))bands.set(i,[])
  bands.get(i).push({house,x,z,...row})
}
function at(l,u,v,turn,level){
  const [x,z]=winePoint(l,u,v)
  return {x,z,yaw:yawOf(l,turn),level,indoor:level!==undefined}
}
function dress(slot,item){
  if(item==='绢')slot.silk='silk'
  else if(['朱笔','朱印','勘合','谷筛','果筐'].includes(item))slot.registry=item
  else if(typeof item==='string')slot.backstreet=item
}

// Bay coordinates match wineRooms (+v faces the street). The guide uses
// the centre aisle, both ends of the rear stair and the upper front window.
// On narrow three-storey plots the top room opens after the ground shift:
// wardRoutes reserves 2.4 m in plan even between different storeys.
const rooms={
  red:[
    [5.52,-1.68,2,'点窖酒保','酒坊伙计','勘合',1.22,'early'],
    [-3.38,2.83,2,'分盏酒娘','酒娘','汤碗',1.23],
    [3.37,2.88,0,'添酒店伙','店小二','汤碗',1.21]],
  moon:[
    [5.88,-1.71,2,'核账掌柜','酒楼掌柜','朱笔',1.3,'early'],
    [3.79,3,0,'奉酒娘','酒娘','汤碗',1.25],
    [-3.96,3.06,2,'煎茶侍者','茶水娘','汤碗',1.18]],
  high:[
    [5.28,-1.42,2,'开瓮酒保','酒坊伙计','勘合',1.2,'early'],
    [-2.53,1.64,2,'校谱乐师','琵琶乐师','书卷',1.34],
    [2.43,1.57,0,'行酒娘','酒娘','汤碗',1.26]],
  gateway:[
    [-1.97,1.49,2,'验封酒保','酒坊伙计','朱印',1.22,'early'],
    [2.06,1.57,0,'引座店伙','店小二','名帖',1.26],
    [-1.83,1.63,2,'晚席酒娘','酒娘','汤碗',1.2,'late']],
  lamp:[
    [-1.94,1.73,2,'剪彩灯匠','灯彩艺人',2,1.4,'early'],
    [1.88,1.91,0,'检灯艺人','灯彩艺人','勘合',1.3],
    [-2.02,1.98,2,'候场歌姬','歌姬','书卷',1.32,'late']],
  tall:[
    [1.39,1.53,0,'开缸酒保','酒坊伙计','勘合',1.28,'early'],
    [-1.38,1.59,2,'分酒娘','酒娘','汤碗',1.25],
    [1.5,1.68,0,'夜场点曲人','歌姬','名帖',1.29,'late']],
  feast:[
    [1.63,1.52,0,'记账掌柜','酒楼掌柜','朱笔',1.22],
    [-1.44,1.65,2,'上酒店伙','店小二','汤碗',1.2]],
  inn:[
    [-1.79,1.93,2,'点房店伙','店小二','房牌',1.21,'early'],
    [1.49,1.84,0,'理铺店伙','店小二',1,1.08]],
  actor:[
    [1.46,1.59,0,'检衣裁缝','裁缝','名帖',1.24],
    [-1.42,1.49,2,'理妆扇舞伎','扇舞伎','名帖',1.29]],
  strings:[
    [-1.93,2.56,2,'校场说书人','说书人','书卷',1.25,'day'],
    [2.93,2.75,0,'读谱乐师','琵琶乐师','书卷',1.33]],
  drum:[
    [-2.36,1.56,2,'拭鼓人','腰鼓手',1,1.41,'day'],
    [2.39,1.67,0,'奉茶娘','茶水娘','汤碗',1.23]],
  song:[[-2.87,-1.43,2,'说书先生','说书人','书卷',1.31,'day']],
  show:[[-2.76,-1.37,2,'整线傀儡师','傀儡师',2,1.29,'day']],
  music:[[-2.48,-1.32,2,'校弦乐师','琵琶乐师','书卷',1.26,'day']],
  cloth:[[2.93,-1.29,0,'点衣针工','针线娘','名帖',1.26]],
  arc:[[-3.27,-1.32,2,'候客伙计','店小二','名帖',1.19]],
  link:[[-2.63,-1.31,2,'寄伞伙计','布衣青年','房牌',1.17]],
  silk:[[-4.13,-1.29,0,'验帛绣工','绣娘','名帖',1.24]],
  oil:[[-2.38,-1.23,2,'点油掌柜','货栈掌柜','朱笔',1.24,'early']],
  drink:[[-2.47,-1.37,2,'分酒伙计','酒坊伙计','汤碗',1.19]],
  brew:[[-3.29,-1.54,2,'筛曲酒工','酒坊伙计','谷筛',1.23,'early']],
  seal:[[-2.64,-1.35,2,'封缸酒工','酒坊伙计','朱印',1.27,'early']],
  vat:[[-2.86,-1.33,2,'净瓮酒工','酒坊伙计',1,1.26,'early']],
  cellar:[[-2.78,-1.54,2,'温酒娘','酒娘','汤碗',1.22]],
  tea:[[-2.73,-1.42,2,'调茶娘','茶坊娘子','汤碗',1.19]],
  soup:[[-2.33,-1.29,2,'调醒酒汤厨人','厨师','汤碗',1.26]],
  grill:[[-2.47,-1.29,2,'分肉厨人','切肉师傅',2,1.17]],
  sweets:[[-2.35,-1.13,2,'拣果铺主','卖糕点娘','果筐',1.18]]
}
// The day crew hands the stage to a different household at dusk.
const evening={
  strings:['晚场歌姬','歌姬','书卷'],drum:['夜场鼓手','腰鼓手','名帖'],
  song:['晚场说唱人','说书人','书卷'],show:['夜场傀儡师','傀儡师','名帖'],
  music:['夜场乐师','琵琶乐师','书卷']
}
function workAt(l,level,u,v,turn,occupation,look,item,h,shift='service'){
  if(l.use==='sweets'&&l.entry==='L'){u=-u;turn=0}
  const point=at(l,u,v,turn,level),reach=shift==='late'?.54:.73
  const id=address(point.x+reach*Math.cos(point.yaw),point.z-reach*Math.sin(point.yaw))
  const work={id:typeof item==='number'?item:3,h,seed:id*10+(shift==='late'?2:1),sign:1}
  dress(work,item)
  post(l,{id,point,work,occupation,look,shift})
}

// Keep the two sides of a transaction in one bay. Large halls use the
// rear room so that food and tea service can continue in light rain.
const service={
  red:[-5.72,-1.67,'接宴掌柜','酒楼掌柜','赴宴客','富商','名帖'],
  moon:[-5.84,-1.71,'引席店伙','店小二','登楼客','富家公子','名帖'],
  feast:[-3.72,null,'送菜店伙','店小二','候席食客','食客','蒸饼'],
  high:[4.58,null,'沽酒娘','酒娘','取酒客','异乡商人','汤碗'],
  tall:[-3.37,null,'引宴店伙','店小二','听曲客','词人','名帖'],
  inn:[3.45,null,'引宿伙计','店小二','投宿客','背包旅人','房牌'],
  strings:[5.07,null,'点曲乐师','琵琶乐师','听弦客','富家小姐','名帖'],
  drum:[-4.24,null,'验券伙计','布衣青年','候场戏客','青衫青年','名帖'],
  song:[3.74,null,'开场说书人','说书人','听书客','老年男子','书卷'],
  show:[2.97,null,'引座伙计','青年男子','看傀儡戏客','年轻妇人','名帖'],
  cloth:[-3.58,null,'送衣绣工','绣娘','取衣舞伎','扇舞伎','绢'],
  drink:[2.23,-1.36,'斟酒娘','酒娘','歇脚酒客','行脚客','汤碗'],
  soup:[2.19,-1.31,'分汤店伙','店小二','醒酒客','醉汉','汤碗'],
  cellar:[2.5,-1.46,'分盏酒保','酒坊伙计','暖酒客','异乡旅客','汤碗'],
  tea:[2.49,-1.44,'奉茶娘','茶水娘','歇脚茶客','行脚客','茶'],
  grill:[2.67,null,'递食店伙','店小二','取炙肉客','食客','蒸饼'],
  sweets:[2.48,null,'卖果娘','卖蜜饯娘','买果客','提篮女子','果筐']
}
// Keep both participants off the diagonal approaches and the cross
// street shared by the east and west circuits. Use the side of the hall
// away from the tour when the front apron has no spare width.
const windows={
  'veil/cloth':[4.55,2.98],'sleeve/cloth':[-4.55,-2.98],
  'eaves/inn':[4.1,-3.955],'eastlamp/inn':[4.1,-3.955],
  'main/feast':[3.9,3.63],
  'north/drum':[-4.65,-3.73],'star/drum':[-4.65,3.56],
  'bell/strings':[5.4,-4.78]
}
function meet(l,u,v,occupation,look,client,clientLook,item){
  const key=l.site+'/'+l.use
  if(key==='sleeve/high')return
  if(windows[key])[u,v]=windows[key]
  if(l.use==='feast'&&l.z===-936)[u,v]=[-3.9,-3.63]
  v??=l.d/2+1.03
  const level=Math.abs(v)<l.d/2?0:undefined
  const point=at(l,u-.69,v,0,level),guest=at(l,u+.69,v,2,level)
  if(item!=='茶'){
    point.towLoad=eastTowLoad
    dress(point,item)
  }
  post(l,{id:address(...winePoint(l,u,v)),point,guest,occupation,look,client,clientLook,
    trade:item==='茶'?'茶坊':l.name})
}

const visitors={
  arc:[1,'候车行旅','背包旅人','客店'],link:[-1,'寄伞行客','异乡旅客','客店'],
  silk:[-1,'观彩行商','布庄掌柜','綾羅'],lamp:[1,'看灯游人','青年女子','花絹'],
  actor:[1,'访伎词人','词人','花絹'],music:[1,'听曲书生','赴考书生','書畫'],
  strings:[-1,'候场行客','行脚客','茶坊'],inn:[-1,'寻宿行客','赶路青年','客店'],
  moon:[-1,'问席行商','异乡商人','酒肆'],red:[1,'登阁酒客','富家公子','酒肆']
}
// Negative setbacks use the rear lane. Keep the actual counter target
// on that face so the visitor can turn to it from the approaching lane.
const approaches={
  'south/link':[-1,-1.28],'fruit/music':[1,-1.28],'kitchen/silk':[-1,1.13],
  'fruit/inn':[-1,-1.28],'court/moon':[1,1.28],'rear/lamp':[1,1.28,2.52],
  'rear/strings':[-1,1.13],'east/actor':[-1,1.28,2.52],'veil/moon':[-1,1.13],
  'perform/red':[1,1.13],'veil/lamp':[1,.97,3.09],'street/actor':[1,-1.13],
  'eaves/inn':[-1,-1.13],'yard/moon':[-1,1.13],'north/link':[-1,-1.28],
  'jar/music':[-1,1.28],'main/moon':[-1,1.28,1.96,5.13],
  'night/strings':[-1,1.13],'night/link':[-1,-1.28],'bell/strings':[-1,-1.28],
  'eastlamp/link':[1,1.28],'eastlamp/strings':[-1,1.13],'early/actor':[-1,1.28,2.52]
}
function visit(l,side,occupation,look,trade){
  const key=l.site+'/'+l.use
  if(key==='sleeve/link')return
  const [wing,pad,start=1.96,end=l.w/2-.52]=approaches[key]??[side,1.28]
  const v=Math.sign(pad)*l.d/2+pad,axis=l.side%2?'z':'x'
  const a=at(l,wing*start,v,0),b=at(l,wing*end,v,0)
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2,id=address(x,z)
  const target=winePoint(l,wing*(start+end)/2,Math.sign(pad)*(l.d/2-.11))
  const route=[axis,Math.min(a[axis],b[axis]),Math.max(a[axis],b[axis]),axis==='x'?z:x,.12,1,.87+.018*(id%9)]
  post(l,{id,x,z,route,occupation,look,pitches:[[...target,0,trades.indexOf(trade)]]})
}
for(const l of wineAvenueLots){
  rooms[l.use].forEach((args,level)=>workAt(l,level,...args))
  if(evening[l.use])workAt(l,0,...rooms[l.use][0].slice(0,3),...evening[l.use],1.28,'late')
  if(service[l.use])meet(l,...service[l.use])
  if(visitors[l.use])visit(l,...visitors[l.use])
}

// deliveryPoint turns to world east at pickup and west at the stack.
// Carry the sealed wine as the existing rope-bound load, off the sill.
for(const [x,z,pick,drop,lane,side] of [
  [140,-490,138.1,134.8,-493.8,-1],[-148,-620,-143,-146,-616.2,1],
  [140,-490,145.1,142,-493.8,-1],[144,-871,149,146,-867.2,1],
  [144,-701,142,140.3,-704.37,-1],[-141,-501,-143,-145.2,-504.44,-1],
  [25,-750.5,29.25,27,-747,1],[-71,-832,-72.99,-74.93,-828.33,1],
  [-70,-721,-66.52,-68.12,-717.44,1],[-130,-860,-126.52,-128.12,-856.44,1],
  [103,-643,106.51,104.87,-639.44,1],[-28,-604,-24.51,-26.12,-607.56,-1]
]){
  const house=wineAvenueLots.find(l=>l.x===x&&l.z===z),mid=(pick+drop)/2
  post(house,{id:address(mid,lane),x:mid,z:lane,occupation:'搬酒脚夫',look:'脚夫',
    route:['x',drop,pick,lane,.1,1,.96],delivery:{pick,drop,z:lane,stackZ:lane,side}})
}

const dawn=new Set(['soup','grill','tea','sweets','arc','link'])
function open(row,time,wet,season){
  if(wet>.2&&!row.point?.indoor)return false
  if(row.delivery)return time===1||time===0&&season!=='winter'
  if(row.pitches)return time===1&&(season!=='winter'||row.house.use!=='lamp')||
    time===2&&season==='summer'&&row.house.use==='arc'
  if(row.trade)return time!==0
  if(!onDuty(row.work,time,wet))return false
  if(row.shift==='late')return time===2
  if(row.shift==='early')return time!==2
  if(row.shift==='day')return time===1
  return time!==0||dawn.has(row.house.use)
}

export function wineAvenueLife(p,low,time,wet,season='autumn'){
  const range=low?24:39,rows=[]
  if(time===3||wet>=.7)return rows
  for(let i=Math.floor((p.z-range)/48);i<=Math.floor((p.z+range)/48);i++){
    const local=bands.get(i)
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
