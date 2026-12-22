import {bambooWardLots,bambooPoint} from '../capital/bambooWardPlan.js'
import {yawOf} from '../capital/bearing.js'
import {datum} from '../capital/relief.js'
import {addressKey,trades} from '../capital/trades.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

const address=(x,z)=>29*2**32+addressKey(x,z)
const cells=new Map()
const cell=(i,j)=>i*1024+j
function post(house,row){
  const {x,z}=row.point??row,key=cell(Math.floor(x/48),Math.floor(z/48))
  if(!cells.has(key))cells.set(key,[])
  cells.get(key).push({house,x,z,...row})
}
function at(l,u,v,turn,level){
  const [x,z]=bambooPoint(l,u,v)
  return {x,z,yaw:yawOf(l,turn),indoor:level!==undefined,level}
}

function article(slot,item){
  if(item==='绢')slot.silk='silk'
  else if(['房牌','名帖','汤碗','蒸饼'].includes(item))slot.backstreet=item
  else if(item!=='包袱')slot.registry=item
}
function tend(l,point,occupation,look,item,h,shift='day'){
  const id=address(point.x+.72*Math.cos(point.yaw),point.z-.72*Math.sin(point.yaw))
  const work={id:typeof item==='number'?item:3,h,seed:id*10+id%3,sign:1}
  if(typeof item==='string')article(work,item)
  post(l,{id,point,occupation,look,work,shift})
}

// Local deck metres, quarter turns, occupation, library model, implement,
// working height and shift. The cleaver and shaving blade are already on
// the benches. Feed a splint along the edge instead of swinging a new tool.
const ground={
  wain:[-1.51,-.91,2,'刷辕车夫','车夫',1,1.13,'early'],
  rim:[-2.48,-1.58,-1.55,'修辋木工','木匠',1,1.19],
  bind:[-2.27,1.5,1,'剪绳脚夫','脚夫',2,1.38,'early'],
  rope:[.38,-1.07,2,'剪带作手','短褐青年',2,1.28],
  keep:[-1.81,-.4,2,'验包栈伙','脚夫','名帖',1.26,'early'],
  chest:[-2.27,-1.47,-1,'封箧栈主','货栈掌柜','朱印',1.37,'late'],
  poles:[-2.46,-.91,2,'点竹行首','货栈掌柜','名帖',1.28,'early'],
  split:[-1.16,.49,1.14,'劈篾匠','竹编匠',3,1.39,'early'],
  strip:[.25,-1.09,2,'刮篾匠','竹编匠',3,1.26,'early'],
  weave:[1.94,-1.582,-.19,'收席编户','中年男子',3,1.36,'dry'],
  basket:[-.61,-1.25,0,'编提篮匠','竹编匠',3,1.39,'craft'],
  shade:[3.44,2.23,1,'穿帘篾工','竹编匠',3,1.33,'craft'],
  hamper:[-.63,-1.18,1.77,'扎筐笼匠','竹编匠',3,1.28,'craft'],
  steam:[-.94,-1.09,1.86,'揭笼饼师','卖饼人','蒸饼',1.34,'early'],
  soup:[-.31,-1.08,0,'调汤面主','面摊老板','汤碗',1.42,'meal'],
  supper:[2.53,-1.79,-1.21,'拭盏店伙','店小二',1,1.18,'meal'],
  guest:[-2.03,-.41,2,'煎茶娘','茶水娘','汤碗',1.31,'meal'],
  cot:[2.21,-1.47,-1,'理箧房客','异乡旅客','房牌',1.36,'rest'],
  wash:[.17,-1.08,2,'浣衣人','洗衣妇',0,1.22,'early'],
  home:[3.39,2.11,1,'补衣街坊','年轻妇人',2,1.29,'craft'],
  light:[2.32,-1.41,-1,'收履门人','布衣青年','名帖',1.48,'late'],
  quilt:[-2.22,-1.52,-1,'补衾针工','针线娘',2,1.52,'craft']
}
// The return flight and screen occupy the front half of each upper room.
// Stagger the two floors even in XZ, as wardRoutes reserves both together.
const upper={
  keep:[-3.55,-2.27,-1,'记货掌柜','货栈掌柜','朱笔',1.24,'late'],
  shade:[3.47,-2.23,-1,'收卷帘匠','竹编匠',3,1.37,'craft'],
  guest:[-3.97,-2.36,-1,'理铺店伙','店小二',1,1.16,'rest'],
  home:[3.6,-2.27,-1,'叠被街坊','朴素妇人','绢',1.2,'rest']
}

// Guests wait under the gallery or at the side counter, off the door axis.
const exchanges={
  wain:[3.42,2.17,'交担行头','挑夫','接担行商','异乡商人','包袱'],
  keep:[-3.36,2.18,'发签栈主','货栈掌柜','存包旅客','背包旅人','勘合'],
  guest:[-3.51,2.21,'引宿伙计','店小二','投宿行脚客','行脚客','房牌'],
  rim:[2.62,null,'递楔车匠','木匠','换轮车夫','车夫','包袱'],
  chest:[2.54,null,'交签掌柜','货栈掌柜','取箧行客','异乡旅客','名帖'],
  poles:[3.44,null,'交契竹商','富商','进料编匠','竹编匠','勘合'],
  hamper:[-2.42,null,'交笥铺主','中年妇人','买笥行脚客','行脚客','包袱'],
  steam:[-2.64,null,'分饼灶户','卖饼人','买饼脚夫','脚夫','蒸饼'],
  supper:[2.7,null,'奉茶娘','茶坊娘子','歇担茶客','挑夫','茶'],
  cot:[-2.48,null,'发牌客主','富态大叔','借宿旅人','背包旅人','房牌'],
  quilt:[2.46,null,'交衾裁缝','裁缝','收衾店伙','店小二','绢']
}
function receive(l,u,v,occupation,look,client,clientLook,item){
  const level=v===null?undefined:0
  // At the west end of the shoe lane the front sill meets the
  // bend. Trade at the rear window there and clear the wash court.
  if(l.use==='hamper'&&l.side===0&&l.z<2300)v=-l.d/2-1.48
  if(l.use==='cot'&&l.side===1)u=-u
  if(l.use==='chest'&&l.side===1)u=2.78
  v??=l.d/2+.94
  const point=at(l,u-.69,v,0,level),guest=at(l,u+.69,v,2,level)
  if(item!=='茶'){
    point.towLoad=eastTowLoad
    article(point,item)
  }
  post(l,{id:address(...bambooPoint(l,u,v)),point,guest,occupation,look,client,clientLook,
    trade:item==='茶'?'茶坊':l.name})
}

// The visitors and porters use terrain, never the raised threshold.
function visit(l,a,b,occupation,look,trade,side=1){
  const v=side*(l.d/2+1.29),axis=l.side%2?'z':'x'
  const start=at(l,a,v,0),end=at(l,b,v,0),x=(start.x+end.x)/2,z=(start.z+end.z)/2
  const id=address(x,z),target=bambooPoint(l,(a+b)/2,side*(l.d/2-.14))
  const route=[axis,Math.min(start[axis],end[axis]),Math.max(start[axis],end[axis]),axis==='x'?z:x,.12,1,.86+.02*(id%8)]
  post(l,{id,x,z,route,occupation,look,pitches:[[...target,0,trades.indexOf(trade)]]})
}
function carry(l,a,b,occupation){
  const v=l.d/2+(l.use==='wain'?.72:1.05),[p,z]=bambooPoint(l,a,v),[q]=bambooPoint(l,b,v)
  const x=(p+q)/2,drop=Math.min(p,q),pick=Math.max(p,q)
  const delivery={drop,pick,z,stackZ:z,side:l.side?-1:1}
  post(l,{id:address(x,z),x,z,delivery,occupation,look:'脚夫',route:['x',drop,pick,z,.1,1,.96]})
}

for(const l of bambooWardLots){
  function work(level,[u,v,turn,...task]){
    tend(l,at(l,u,v,turn,level),...task)
  }
  work(0,ground[l.use])
  if(l.stair)work(1,upper[l.use])
  if(exchanges[l.use])receive(l,...exchanges[l.use])
  switch(l.use){
    case 'wain':carry(l,-4.27,-2.69,'卸车脚夫');break
    case 'keep':carry(l,1.86,4.19,'寄包脚夫');break
    case 'bind':carry(l,1.73,3.53,'转担脚夫');break
    case 'guest':carry(l,1.81,4.46,'送铺盖脚夫');break
    case 'poles':visit(l,-4.81,-2.07,'挑竹伞匠','制伞匠','竹器',-1);break
    case 'split':visit(l,1.74,3.45,'候篾作手','短褐青年','竹器');break
    case 'weave':visit(l,-3.39,-1.74,'选席行商','异乡商人','竹器');break
    case 'shade':visit(l,2.49,4.37,'问帘女客','商人妻','竹器');break
    case 'basket':visit(l,.69,2.38,'选篮邻妇','提篮女子','竹器',l.z===2303.5?-1:1);break
    case 'light':visit(l,-3.31,-1.72,'看灯行客','赶路青年','花絹');break
  }
}

function open(row,time,wet,season){
  const {point,work,shift,house:{use}}=row
  if(wet>.2&&!point?.indoor||work&&!onDuty(work,time,wet))return false
  if(row.pitches)return time===1&&(season!=='winter'||use!=='weave')
  if(row.delivery)return time===1||time===0&&season!=='winter'
  if(row.trade)return time===1||time===2&&['supper','guest','cot','keep'].includes(use)
  if(shift==='dry')return wet<=.2&&(time===1||time===0&&season==='summer')
  if(shift==='rest')return time!==1
  if(time===0)return shift==='early'||shift==='meal'
  if(time===2)return shift==='late'||shift==='meal'||shift==='craft'&&season==='summer'
  return true
}
export function bambooLife(p,low,time,wet,season='autumn'){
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
        if(point?.indoor&&point.floorY===undefined){
          point.floorY=datum(house.x,house.z)+house.deck[point.level]
          if(guest)guest.floorY=point.floorY
        }
        rows.push({...row,r:Math.sqrt(d)})
      }
    }
  return rows.sort((a,b)=>a.r-b.r||a.id-b.id)
}
