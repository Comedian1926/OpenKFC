import {supplyWardLots,supplyPoint} from '../capital/supplyWardPlan.js'
import {yawOf} from '../capital/bearing.js'
import {datum} from '../capital/relief.js'
import {addressKey,trades} from '../capital/trades.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

const address=(x,z)=>24*2**32+addressKey(x,z)
const cells=new Map()
const cell=(i,j)=>i*1024+j
function post(house,row){
  const {x,z}=row.point??row,key=cell(Math.floor(x/48),Math.floor(z/48))
  if(!cells.has(key))cells.set(key,[])
  cells.get(key).push({house,x,z,...row})
}
function at(l,u,v,turn,level){
  const [x,z]=supplyPoint(l,u,v)
  return {x,z,yaw:yawOf(l,turn),indoor:level!==undefined,level}
}

// A plain parcel uses the resident's stock two-hand grip. The ledger,
// grain and textile items travel with the job through every reassignment.
function article(slot,item){
  if(item==='绢'||item==='丝绷')slot.silk=item==='绢'?'silk':'reel'
  else if(['书卷','房牌','汤碗','名帖'].includes(item))slot.backstreet=item
  else if(item!=='包袱')slot.registry=item
}

// Local metres from the centre of the deck. Work from the short end
// of each table or the aisle side of the bins. In the two-bay shops,
// leave the entire return from the visitor's dead end unobstructed.
const benches={
  ticket:[2.58,-1.61,-1,'勾销筹簿书吏','书吏','朱笔',1.32,1],
  bid:[-2.73,-1.69,-1,'检粮牙人','货栈掌柜','谷筛',1.36,2],
  cell:[.57,-1.27,-.56,'查袋库吏','书吏','勘合',1.3,2],
  bulk:[-1.94,.65,2,'验廒掌柜','货栈掌柜','谷筛',1.32,1],
  sieve:[.08,-1.04,-1,'风筛农妇','农妇','谷筛',1.25,4],
  mat:[-.04,-1.09,-1,'编苫作手','中年男子',3,1.14,4],
  meal:[-2.18,-1.54,-1,'分粥厨人','厨师','汤碗',1.29,1],
  rest:[-.64,-1.24,-1.27,'理铺店伙','店小二',1,1.07,2],
  cut:[2.26,-1.49,-1.68,'裁衣人','裁缝',2,1.46,4],
  coat:[-1.33,-.81,-1,'补袄针工','针线娘','丝绷',1.26,2],
  sew:[.08,-1.03,-1,'补缀绣工','绣娘','丝绷',1.21,2],
  boot:[-.08,-1.04,-1,'剪履带作手','短褐青年',2,1.17,4],
  issue:[2.12,-1.55,-1.5,'核领衣筹书吏','书吏','勘合',1.34,1],
  pack:[2.27,-1.46,-1.65,'断绳脚夫','脚夫',2,1.31,2]
}
const upstairs={
  watch:[-3.98,-2.12,-1,'点更筹巡卒','巡城刀手','勘合',1.24,1],
  inn:[3.53,-2.35,-1,'拂席店伙','店小二',1,1.04,1],
  bolt:[-3.68,-1.96,-1,'登录匹数录事','录事','朱笔',1.24,2]
}
function tend(l,level,[u,v,turn,occupation,look,item,h,shift],relief){
  const point=at(l,u,v,turn,level)
  // Hash the working end of the fixture. The relief brings its own book
  // and household even when it takes over the exact same standing spot.
  const id=address(...supplyPoint(l,u+.72*Math.cos(turn*Math.PI/2),v-.72*Math.sin(turn*Math.PI/2)+(relief?.18:0)))
  const work={id:typeof item==='number'?item:3,h,seed:id*10+shift,sign:1}
  if(typeof item==='string')article(work,item)
  post(l,{id,point,occupation,look,work,relief})
}

// The galleries have sheltered handovers in front of the stair-free
// wing. On the through porters' walk, yokes and tags fill both bays:
// use the apron just outside the rail, keeping the centre open.
const exchanges={
  pass:[2.45,'交担脚夫','脚夫','接担挑夫','挑夫','包袱'],
  ticket:[-2.66,'发筹库吏','书吏','存粮农户','农夫','勘合'],
  bid:[-2.72,'报粮价行首','清瘦大叔','议价粮商','异乡商人','谷筛'],
  cell:[-2.24,'寄仓掌柜','货栈掌柜','寄粮货主','富态大叔','名帖'],
  mat:[1.32,'发苫铺主','中年妇人','领席船工','船夫','包袱'],
  meal:[-2.41,'添饭店伙','店小二','歇担食客','食客','汤碗'],
  rest:[2.61,'分铺掌柜','管家','投宿行客','背包旅人','房牌'],
  watch:[-3.48,'交班巡卒','巡城刀手','接更护卫','商队护卫','勘合'],
  inn:[3.34,'奉茶娘','茶坊娘子','歇脚纤夫','纤夫','茶'],
  bolt:[-3.23,'点匹掌柜','布庄掌柜','收料裁缝','裁缝','绢'],
  cut:[2.43,'递样裁缝','裁缝','核样绣工','绣娘','绢'],
  sew:[-1.34,'交衣针工','针线娘','取衣驿卒','驿使','绢'],
  boot:[1.34,'交履作手','布衣青年','领履步卒','步弓手','包袱'],
  issue:[2.39,'发袄库吏','书吏','领袄都头','禁军都头','包袱'],
  pack:[2.43,'点驮行头','车夫','接驮马夫','马夫','勘合']
}
function handover(l,[u,occupation,look,client,clientLook,item]){
  // The boot shop's sill faces the back. The narrowest alleys also
  // take the receiving pair around to the far end of the workroom.
  const rear=l.use==='boot'||l.use==='mat'&&l.x!==-541.8||
    l.use==='sew'&&l.x===-294.83||l.use==='issue'&&l.side===2
  const level=l.stair?0:undefined
  const gap=rear?1.84:l.use==='pass'?.72:l.use==='sew'?.96:.89
  const v=l.stair?2.1:(rear?-1:1)*(l.d/2+gap)
  const point=at(l,u-.68,v,0,level),guest=at(l,u+.68,v,2,level)
  if(item!=='茶'){
    point.towLoad=eastTowLoad
    article(point,item)
  }
  post(l,{id:address(...supplyPoint(l,u,v)),point,guest,occupation,look,client,clientLook,trade:item==='茶'?'茶坊':l.name})
}

// Stay on one side of each spur. The handcart clock always picks up
// facing east, sets down facing west and yields away from the sill.
function freight(l,from,to,occupation,item){
  const v=l.d/2+.99
  const [a,z]=supplyPoint(l,from,v),[b]=supplyPoint(l,to,v)
  const x=(a+b)/2,pick=Math.max(a,b),drop=Math.min(a,b)
  const delivery={pick,drop,z,stackZ:z,side:l.side?-1:1}
  article(delivery,item)
  post(l,{id:address(x,z),x,z,delivery,occupation,look:'脚夫',route:['x',drop,pick,z,.1,1,.96]})
}
function visit(l,from,to,occupation,look,trade){
  const v=l.d/2+1.31
  const [a,z]=supplyPoint(l,from,v),[b]=supplyPoint(l,to,v)
  const x=(a+b)/2,id=address(x,z)
  const target=supplyPoint(l,(from+to)/2,l.d/2-.13)
  const route=['x',Math.min(a,b),Math.max(a,b),z,.12,1,.86+.017*(id%10)]
  post(l,{id,x,z,occupation,look,route,pitches:[[...target,0,trades.indexOf(trade)]]})
}
for(const l of supplyWardLots){
  if(benches[l.use])tend(l,0,benches[l.use])
  if(l.stair)tend(l,1,upstairs[l.use],l.use==='watch'?false:undefined)
  if(exchanges[l.use])handover(l,exchanges[l.use])
  switch(l.use){
    case 'watch':
      tend(l,1,[-3.98,-2.12,-1,'接值更夫',null,'书卷',1.21,1],true)
      break
    case 'cell':freight(l,1.61,3.16,'送粮脚夫','包袱');break
    case 'bulk':
      freight(l,-1.77,-4.63,'移廒脚夫','包袱')
      visit(l,1.75,4.56,'候粮行商','富商','糧斛')
      break
    case 'bid':visit(l,1.66,3.79,'看样粮商','异乡商人','米行');break
    case 'bolt':
      freight(l,1.78,4.44,'送衣料脚夫','绢')
      visit(l,-1.78,-4.37,'候料织户','养蚕妇','綾羅')
      break
    case 'inn':visit(l,1.77,4.42,'候茶行客','行脚客','茶坊');break
    case 'coat':freight(l,1.66,3.61,'转袄脚夫','包袱');break
    case 'cut':visit(l,-1.68,-3.41,'看样布商','布庄掌柜','花絹');break
    case 'pack':freight(l,-1.67,-3.37,'送驮脚夫','包袱');break
    case 'meal':visit(l,1.7,3.35,'候饭脚夫','脚夫','湯餅');break
  }
}

const early=new Set(['pass','ticket','cell','bulk','sieve','meal','watch','inn','issue','pack'])
const late=new Set(['pass','ticket','meal','rest','watch','inn','issue','pack'])
function open(row,time,wet,season){
  const {house:{use},work,point,relief}=row
  if(relief!==undefined&&relief!==(time===2))return false
  if(wet>.2&&!point?.indoor||work&&!onDuty(work,time,wet))return false
  if(row.pitches)return time===1&&(season!=='winter'||use!=='bid')
  if(row.delivery)return time===1||time===0&&season!=='winter'&&early.has(use)
  if(time===0)return early.has(use)
  if(time===2)return late.has(use)||season==='summer'&&['cut','sew','coat'].includes(use)
  return true
}

export function supplyLife(p,low,time,wet,season='autumn'){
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
