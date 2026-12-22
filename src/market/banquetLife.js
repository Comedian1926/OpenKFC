import {banquetWardLots,banquetPoint,courtPieces} from '../capital/banquetWardPlan.js'
import {yawOf} from '../capital/bearing.js'
import {datum} from '../capital/relief.js'
import {addressKey,trades} from '../capital/trades.js'
import {occupationLook} from './occupationLook.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

const address=(x,z)=>33*2**32+addressKey(x,z)
const houses=new Map(banquetWardLots.map(l=>[l.key,l])),columns=new Map()
function post(house,row){
  if(!row.look||occupationLook({role:row.route?'行人':'摊主'},row)!==row.look)return
  if(row.trade&&(!row.clientLook||occupationLook({role:'顾客'},{look:row.clientLook})!==row.clientLook))return
  const {x,z}=row.point??row,k=Math.floor(x/48)
  if(!columns.has(k))columns.set(k,[])
  columns.get(k).push({house,x,z,...row})
}
function at(l,level,u,v,turn){
  const [x,z]=banquetPoint(l,u,v)
  return {x,z,yaw:yawOf(l,turn),level,indoor:level!==undefined&&Math.abs(v)<l.d/2}
}
function equip(slot,item){
  if(['朱笔','朱印','勘合','谷筛','果筐'].includes(item))slot.registry=item
  else if(typeof item==='string')slot.backstreet=item
}
function workAt(l,point,occupation,look,item,h,shift,anchor=point){
  const id=address(anchor.x+.72*Math.cos(anchor.yaw),anchor.z-.72*Math.sin(anchor.yaw))
  const work={id:typeof item==='number'?item:3,h,sign:1,seed:id*10+id%3}
  equip(work,item)
  post(l,{id,point,occupation,look,work,shift})
}

// One station per furnished floor, bottom to top. +v leads out of the
// front door. Keep the stairs and centre aisle clear in plan, even where
// the flight runs across the back wall of a shallow loft.
const rooms={
  bill:[[-1.36,-.73,2,'抄席单掌柜','酒楼掌柜','朱笔',1.25,'early']],
  // Keep the registered identity at the former end counter after the turn.
  fruit:[[-2.96,.43,1,'拣蜜果娘','卖蜜饯娘','果筐',1.18,'early',at(houses.get('fruit'),0,-1.78,0,2)]],
  basket:[[-1.51,2.12,1,'洗篮店伙','店小二',1,1.06,'early']],
  water:[[1.51,.16,2,'调凉水娘','茶水娘','汤碗',1.2,'early']],
  flour:[[-1.87,1.64,1,'筛面师傅','面摊老板','谷筛',1.24,'early']],
  chill:[[-1.77,-2.04,-1,'分冰店伙','店小二','汤碗',1.18,'early'],
    [-1.79,1.88,1,'拣冰果贩','果贩','果筐',1.21,'early']],
  oil:[[2.32,1.47,2,'验油封掌柜','货栈掌柜','朱印',1.26,'early'],
    [-1.33,1.45,0,'记油账伙计','店小二','朱笔',1.27,'early']],
  fire:[[-2.09,1.5,1,'点柴樵夫','樵夫','勘合',1.28,'early']],
  slice:[[-.83,-1.91,-1,'验肉师傅','切肉师傅','名帖',1.23,'early']],
  steam:[[1.37,-.78,0,'分面卖饼人','卖饼人','谷筛',1.4,'early']],
  sauce:[[1.39,-.18,0,'尝酱厨人','厨师','汤碗',1.15,'early']],
  lamp:[[2.55,.89,2,'候席店伙','店小二','名帖',1.19,'late']],
  tea:[[-2.29,1.85,1,'点茶娘','茶坊娘子','汤碗',1.17,'early'],
    [1.36,0,2,'奉盏茶娘','茶水娘','汤碗',1.25,'late'],
    [-2.31,-2.27,-1,'分席酒娘','酒娘','汤碗',1.21,'late']],
  cloth:[[-1.93,2.08,1,'理帕洗衣妇','洗衣妇',1,1.12,'early']],
  wine:[[-4,1,0,'温酒伙计','酒坊伙计','汤碗',1.24,'early'],
    [2.17,1.87,2,'斟酒娘','酒娘','汤碗',1.22,'late']],
  tray:[[-2.49,1.82,1,'验盘店伙','店小二','名帖',1.21,'late']],
  reed:[[-2.32,-2.09,-1,'编罩竹匠','竹编匠',3,1.21],
    [-2.29,1.8,1,'剪衬针工','针线娘',2,1.34]],
  view:[[-2.43,0,2,'核席掌柜','酒楼掌柜','朱笔',1.23,'early'],
    [-3.69,2.28,1,'上菜店伙','店小二','汤碗',1.19,'late'],
    [-3.85,-2.24,-1,'煎茶娘','茶坊娘子','汤碗',1.24,'late']],
  fan:[[-2,1.74,1,'裁扇绣娘','绣娘',2,1.46]],
  arch:[[-2.18,1.95,1,'验菜店伙','店小二','名帖',1.22,'late']],
  jug:[[-1.72,0,2,'沽酒伙计','酒坊伙计','汤碗',1.23,'late']],
  wok:[[-2.39,1.98,1,'调味厨师','厨师','汤碗',1.26,'early']],
  salt:[[-1.96,-1.98,-1,'验腌瓮伙计','店小二','勘合',1.27,'early']],
  fish:[[-1.36,1.78,2,'验鲜鱼贩','鱼贩','名帖',1.22,'early'],
    [2.53,1.71,2,'备席酒娘','酒娘','汤碗',1.21,'early']],
  rice:[[-1.64,.42,2,'淘米厨人','厨师','谷筛',1.22,'early']],
  rinse:[[-2.25,0,2,'洗盘店伙','店小二',1,1.13,'early']],
  store:[[-1.66,.19,2,'记炭掌柜','货栈掌柜','朱笔',1.27,'early']],
  register:[[-1.47,.12,2,'登簿管家','管家','朱笔',1.2,'both']],
  bath:[[-1.49,-.35,2,'净桶店伙','店小二',1,1.09,'early']],
  keys:[[-1.98,1.88,1,'点箱管家','管家','房牌',1.17,'both'],
    [-1.99,-2.1,-1,'理铺店伙','店小二',1,1.11,'early']],
  linen:[[-1.05,-2.26,-1,'晾衣妇','洗衣妇',0,1.45,'early']],
  rest:[[-2.04,0,2,'迎客茶娘','茶水娘','汤碗',1.24,'both'],
    [-3.26,2.22,1,'整席店伙','店小二',1,1.06,'early'],
    [-3.27,-2.19,-1,'核房管家','管家','房牌',1.23,'late']],
  porter:[[1.84,2.13,1,'供水茶娘','茶水娘','汤碗',1.16,'early']],
  wash:[[-2.22,0,2,'涤盏伙计','店小二',1,1.11,'early']],
  pass:[[-1.61,2.02,1,'煨汤厨人','厨师','汤碗',1.19,'both']],
  soup:[[-2.4,1.48,1,'分羹厨师','厨师','汤碗',1.24,'late'],
    [2.37,2.14,2,'调茶娘','茶坊娘子','汤碗',1.22,'late']],
  lyre:[[-1.52,1.68,0,'迎宾店伙','店小二','名帖',1.22,'late'],
    [1.68,1.73,0,'候宴乐师','琵琶乐师','书卷',1.26,'late']],
  screen:[[-2.17,.15,2,'引宴管家','管家','名帖',1.26,'late']],
  flame:[[-2.3,1.54,1,'守灶厨人','厨师','汤碗',1.23,'early']],
  pavilion:[[-1.36,-.11,2,'赏石词人','词人','书卷',1.25,'late']],
  peak:[[-3.44,-2.29,-1,'布席店伙','店小二','名帖',1.28,'early'],
    [-3.46,2.27,1,'侑酒娘','酒娘','汤碗',1.21,'late'],
    [-2.19,0,2,'烹茶娘','茶坊娘子','汤碗',1.22,'late']]
}
for(const l of banquetWardLots)rooms[l.key].forEach(([u,v,turn,...args],level)=>
  workAt(l,at(l,level,u,v,turn),...args))

const well=courtPieces.find(o=>o.kind==='well')
workAt(houses.get('bath'),{x:well.x-1.55,z:well.z,yaw:0},'井边汲水店伙','店小二','汤碗',1.16,'early')

function meet(key,level,u,v,occupation,look,client,clientLook,item,shift,along=false){
  const l=houses.get(key)
  const point=along?at(l,level,u,v-.69,-1):at(l,level,u-.69,v,0)
  const guest=along?at(l,level,u,v+.69,1):at(l,level,u+.69,v,2)
  if(item!=='茶'){
    point.towLoad=eastTowLoad
    equip(point,item)
  }
  post(l,{id:address(...banquetPoint(l,u,v)),point,guest,occupation,look,client,clientLook,
    trade:item==='茶'?'茶坊':l.name,shift})
}
// A single cantilever on each top floor. Keep the middle bay for the
// lookout stop. Each exposed bay is level with the adjoining room.
for(const [key,client,clientLook] of [['view','临街茶客','富家公子'],['rest','歇宿茶客','异乡旅客'],['peak','望石茶客','富家小姐']]){
  const l=houses.get(key)
  meet(key,l.levels-1,2.14,l.d/2+.84,'挑台奉茶娘','茶水娘',client,clientLook,'茶','terrace')
}
meet('bill',0,2.48,-1.56,'交席单店伙','店小二','订席管家','管家','名帖')
meet('fruit',undefined,2.81,2.79,'卖果娘','卖蜜饯娘','买果妇人','提篮女子','果筐')
meet('tray',0,2.49,-1.85,'递饼店伙','店小二','取饼食客','食客','蒸饼','late')
meet('view',1,2.54,0,'奉酒娘','酒娘','登阁酒客','富商','汤碗','late')
meet('fan',0,2.09,-1.79,'呈扇绣工','绣娘','题扇画师','画师','名帖')
meet('arch',0,2.25,-2.09,'送盘厨师','厨师','接盘店伙','店小二','鲜鱼盘','late')
meet('jug',0,1.6,.1,'奉凉饮娘','茶水娘','买水行客','行脚客','汤碗',null,true)
meet('wok',0,2.34,-2.02,'送肉师傅','切肉师傅','验肉厨人','厨师','名帖')
meet('register',0,2.18,1.55,'发房牌店伙','店小二','投宿旅人','背包旅人','房牌','late')
meet('rest',0,2.19,0,'接帖管家','管家','问宿商人','异乡商人','名帖','late')
meet('wash',0,3.38,-2.05,'送盏店伙','店小二','收盏茶娘','茶坊娘子','汤碗')
meet('lyre',0,-4.69,-1.21,'呈曲目歌姬','歌姬','点曲客','词人','名帖','late',true)
meet('peak',1,2.38,0,'传羹店伙','店小二','赴宴食客','食客','汤碗','late')

// World X follows the existing delivery turn and the outward side of the
// shop loops. Visitors look back towards their own shop, never across a lane.
function trip(key,a,b,z,occupation,look,trade,item,side=1){
  const l=houses.get(key),x=(a+b)/2,id=address(x,z)
  const row={id,x,z,occupation,look,route:['x',a,b,z,.12,1,.96]}
  if(trade)row.pitches=[[x,l.z+Math.sign(z-l.z)*(l.d/2-.12),0,trades.indexOf(trade)]]
  else{
    row.delivery={pick:b,drop:a,z,stackZ:z,side}
    equip(row.delivery,item)
  }
  post(l,row)
}
trip('tea',239.61,241.92,-108.38,'寻茶行客','行脚客','茶坊')
trip('view',280.21,283.28,-108.27,'问席客','富家公子','酒肆')
trip('register',325.92,328.47,-99.97,'寻宿行旅','赶路青年','客店')
trip('porter',368.64,372.49,-103.99,'歇担挑夫','挑夫','客店')
trip('fire',232.15,236.8,-149.59,'送柴脚夫','脚夫',null,null,-1)
trip('fish',294.13,301.49,-150.26,'送鱼店伙','店小二',null,'鲜鱼盘')
trip('rest',332.22,335.36,-80.22,'送包脚夫','脚夫')
trip('lyre',368.02,374.68,-133.51,'送饼店伙','店小二',null,'蒸饼',-1)

function open(row,time,wet,season){
  if(wet>.2&&!row.point?.indoor)return false
  if(row.work&&!onDuty(row.work,time,wet))return false
  if(row.house.key==='linen'&&(wet>.2||season==='winter'))return false
  if(row.shift==='terrace')return season!=='winter'&&(time===1||time===2&&season==='summer')
  if(time===0)return row.shift==='early'||row.shift==='both'
  if(time===2)return row.shift==='late'||row.shift==='both'
  return true
}

export function banquetLife(p,low,time,wet,season='autumn'){
  const range=low?24:39,rows=[]
  if(time===3||wet>=.7||p.z< -175-range||p.z> -65+range)return rows
  for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++){
    const local=columns.get(i)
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
