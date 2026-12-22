import {workshopLots} from '../workshops/addresses.js'
import {facing,yawOf} from '../capital/bearing.js'
import {addressKey} from '../capital/trades.js'
import {onDuty} from './housework.js'
import {opensLate} from './population.js'

// Use the delivered facade origin, not the centre of a plot. The signed
// bay coordinate runs along the wall. Keep both sides of a sale on the
// same wing so neither handoff nor queue crosses the approach to the door.
const lots=new Map(workshopLots.map(lot=>[lot.id,lot]))
const rows=[]

// wardRoutes probes from id % pool.length. These household offsets were
// surveyed against unclaimed adults at the road, door and adjacent cells.
// Keep them independent of quality and stream order. They only set the
// first choice, never reserve a body ahead of an existing ward assignment.
const sales={B02:1,B07:2,B08:4,B13:2,B16:3,B23:2,B32:1,B33:3,B39:1,B41:2,B42:9,
  B44:6,B45:3,B47:3,B48:8,B50:1,B60:2,B61:4,B64:2}
const hands={B01:1,B18:1,B22:1,B46:1}
const visitors={B02:116,B09:13,B21:33,B30:102,B32:112,B43:129,B49:32,B54:99,B56:390,B58:26,B59:168}
const address=(x,z,offset=0)=>5*2**32+addressKey(x,z)+offset
function at(house,u,v,angle=0){
  const [c,s]=facing(house)
  return {x:house.x+c*u+s*v,z:house.z-s*u+c*v,yaw:yawOf(house)+angle}
}

// All counters open at noon. Early shifts add dawn, late shifts add dusk,
// long shifts cover both. Clients are paired by wardRoutes after dawn.
function sale(key,u,client,shift='day',occupation){
  const house=lots.get(key),trade=house.name
  const point=at(house,u-.66,1.16,-.15),guest=at(house,u+.66,1.36,Math.PI-.15)
  rows.push({id:address(house.x,house.z,sales[key]),house,trade,client,shift,point,guest,
    x:point.x,z:point.z,occupation:occupation??trade+'掌柜'})
}
sale('B01',-2.75,'买伞客','long')
sale('B02',-4.35,'提油客','early')
sale('B03',1.32,'选篦客')
sale('B04',2.88,'灶户','long')
sale('B05',2.05,'打醋客','early')
sale('B07',1.32,'校秤商人')
sale('B08',2.92,'买烛客','late')

sale('B09',-4.36,'取印书贾')
sale('B10',1.32,'求印客')
sale('B11',-4.38,'收纸人','early','纸户')
sale('B13',-2.82,'买墨书生')
sale('B14',2.92,'挑砚客')
sale('B15',-2.94,'借版书商','day','掌版人')
sale('B16',1.32,'选笺客')

sale('B21',-4.36,'订锦商人')
sale('B22',-2.95,'试衣客','late','裁缝')
sale('B23',1.32,'取履客','late','鞋匠')
sale('B25',2.9,'换桨船工','early','船桨匠')
sale('B30',-4.38,'候渡客','long','渡夫')
sale('B31',-2.92,'托运商人','early','水脚牙人')
sale('B32',-4.35,'寄网渔户','long','看库人')

sale('B33',-2.94,'买豆腐客','early')
sale('B34',2.1,'送麦农户','early','磨户')
sale('B36',2.86,'取菜食店伙计','early')
sale('B37',1.32,'订模糕师')
sale('B38',2.91,'买蜜饯客','late')
sale('B39',2.88,'吃冷淘客','late')
sale('B40',-2.92,'收鱼行商','early')

sale('B41',-2.86,'修锄农户','early','铁匠')
sale('B42',1.32,'取镜客','day','磨镜人')
sale('B43',3.42,'订钟僧人','day','铸钟师')
sale('B44',1.32,'补锅客','early','补锅匠')
sale('B45',-2.88,'验漆器客')
sale('B47',-4.38,'换轮车夫','early','车匠')
sale('B48',1.32,'配钥客','late','锁匠')
sale('B49',-4.55,'换马驿卒','long','驿吏')
sale('B50',2.87,'取鞍骑客','early','鞍匠')
sale('B51',-4.39,'领草马夫','early','草料行掌柜')
sale('B53',1.36,'挑水脚夫','early','掌井人')
sale('B54',-4.34,'沐浴客','late','浴堂伙计')
sale('B56',-4.61,'领粥人','early','施粥人')

sale('B57',-4.38,'看影戏客','late','影戏班主')
sale('B58',-4.38,'看傀儡戏客','late','傀儡戏班主')
sale('B59',3.41,'听书客','late','说书人')
sale('B60',-2.86,'取鼓乐工','day','鼓匠')
sale('B61',1.32,'送琴乐师','day','修琴师')
sale('B63',-2.82,'取面具伶人','late')
sale('B64',-2.88,'订彩棚客','late')

// Match the existing fork, brush, shears and split bamboo to the racks,
// posts and hanging work on the supplied models. The final digit of seed
// belongs to onDuty. No new display, furniture or permanent actor.
function tend(key,u,v,occupation,tool,h,shift,angle=0){
  const house=lots.get(key),point=at(house,u,v,Math.PI/2+angle)
  const anchor=at(house,u,0),id=address(anchor.x,anchor.z,hands[key])
  rows.push({id,point,x:point.x,z:point.z,house,occupation,work:{id:tool,h,seed:10*id+shift,sign:1}})
}
tend('B01',3.81,1.3,'削伞骨匠',3,1.11,2)
tend('B06',1.68,1.15,'刷毡工',1,.98,4)
tend('B12',4.3,1.29,'晒纸工',0,1.53,5)
tend('B17',3.09,1.1,'理丝工',3,1.06,3)
tend('B18',-4.05,1.4,'络线工',3,1.13,5)
tend('B19',-3.95,1.3,'晾帛工',0,1.51,4)
tend('B20',2.85,.76,'整经工',3,1.12,6)
tend('B22',4.08,1.44,'裁衣工',2,1.18,6)
// The 3 m repair shed has no spare bay. Work from outside its right post.
tend('B24',1.94,.98,'补衣匠',2,1.15,3,.91)
tend('B26',3.12,1.18,'修篷工',2,1.08,5)
tend('B27',2.84,.76,'搓缆工',3,.99,1)
tend('B28',-3.17,1.04,'补网渔户',2,1.2,2)
tend('B29',-4.28,1.12,'捻缝船工',1,1.02,3)
tend('B35',2.83,1.3,'挂面工',0,1.52,4)
tend('B46',-3.5,1.39,'箍桶匠',3,1.06,3)
tend('B52',2.88,.81,'刷洗马具人',1,1,1)
tend('B55',2.8,1.29,'晾衣人',0,1.5,2)
tend('B62',2.55,1.41,'扎鸢匠',3,1.13,5)
tend('B64',4.07,1.43,'剪彩工',2,1.14,7)

// Only the wide forecourts have room to turn on one side of the door.
// The last two have a deep apron where visitors can pause by the seller.
function visit(key,occupation,a,b,v,watch=false){
  const house=lots.get(key),{x,z}=at(house,(a+b)/2,v)
  const vertical=house.side%2,mid=vertical?z:x,half=(b-a)/2
  const id=address(x,z,visitors[key]),route=[vertical?'z':'x',mid-half,mid+half,vertical?x:z,.28,1,.88+id%11*.018]
  const seller=rows.find(row=>row.house===house&&row.trade)
  const pitches=watch?[[seller.x,seller.z,0,id%11]]:undefined
  rows.push({id,house,occupation,x,z,route,pitches,shift:seller.shift})
}
visit('B02','送籽脚夫',.95,4.49,1.31)
visit('B09','送稿书生',.95,4.49,1.31)
visit('B21','验锦商人',.76,4.68,1.31)
visit('B30','候船行旅',2.17,6.41,1.38)
visit('B32','取篓渔人',.76,4.68,1.31)
visit('B49','送信驿卒',2.17,6.41,1.4)
visit('B54','浴堂送巾人',2.17,6.41,1.38)
visit('B56','送米脚夫',2.54,6.04,1.37)
visit('B58','候场戏客',.76,4.68,1.31)
visit('B43','看钟香客',2.17,6.41,3.12,true)
visit('B59','候座听客',2.17,6.41,3.12,true)

const dryOnly=new Set(['B12','B19','B28','B35','B38','B55','B62','B64'])
const rainTrade=new Set(['B01','B04','B08','B30','B33','B36','B49','B54','B56'])
function open(row,time,wet,season){
  const key=row.house.id
  if(season==='winter'&&(key==='B39'||key==='B62'))return false
  if(wet>.2){
    if(row.route||dryOnly.has(key)||row.trade&&!rainTrade.has(key))return false
  }
  if(row.work)return onDuty(row.work,time,wet)&&(key!=='B62'||time!==0||season==='spring')
  if(time===0){
    if(row.route&&!/脚夫|船工|货郎/.test(row.occupation))return false
    if(key==='B38'&&season==='autumn'||key==='B39'&&season==='summer')return true
    return (row.shift==='early'||row.shift==='long')&&!opensLate(row.trade??row.occupation)
  }
  if(time===2)return row.shift==='late'||row.shift==='long'||key==='B33'&&season==='winter'
  return true
}

// Index each post in the few cells that can see it, including across a
// page seam. The streamed parcels and their meshes can be evicted freely.
const reach=39,cells=new Map()
const cell=x=>Math.floor(x/96)
const key=(i,j)=>i*1024+j
for(const row of rows){
  for(let i=cell(row.x-reach);i<=cell(row.x+reach);i++)
    for(let j=cell(row.z-reach);j<=cell(row.z+reach);j++){
      const k=key(i,j)
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push(row)
    }
}

export function workshopLife(p,low,time,wet,season='autumn'){
  const local=[]
  if(time===3||wet>=.7)return local
  const nearby=cells.get(key(cell(p.x),cell(p.z)))
  if(!nearby)return local
  const range=low?24:reach
  for(const row of nearby){
    const d=(row.x-p.x)**2+(row.z-p.z)**2
    if(d<=range*range&&open(row,time,wet,season))local.push({...row,r:Math.sqrt(d)})
  }
  return local
}
