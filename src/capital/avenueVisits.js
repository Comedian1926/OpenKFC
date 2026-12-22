import {facing} from './bearing.js'
import {southAvenueLots,southAvenueWalks,terraceVisit} from './southAvenuePlan.js'

const lots=new Map(southAvenueLots.map(l=>[l.name,l]))
// Local +Z faces the street. Look across the aisle at the shelves, stove,
// fruit baskets, bolts of cloth or mounting desk, clear of the door posts.
const views={
  jars:[2.8,0,-.11,.62],
  tea:[-2.28,-1.71,-.23,.85],
  fruit:[-.68,-.39,-.31,.58],
  silk:[3.15,-.65,-.13,.73],
  turn:[-3.75,-.53,-.15,.77]
}
// Pick out different work on the return side of the street. The pear
// stall looks up to the drying loft after the baskets under the lamps.
const displays={
  里巷瓷廊:[-2.8,0,-.1,.9],
  白釉铺:[-2.8,0,.12,.71],
  槐影茶:[-2.45,1.25,-.28,.83],
  煎茶棚:[2.49,-1.32,-.21,.86],
  双柜绸庄:[-3.15,-.65,-.15,.77],
  回巷茶:[2.49,-1.32,-.21,.91],
  秋梨棚:[0,-1.36,.48,1.05],
  夹绸行:[-4.72,-2.37,.13,.84],
  收市茶:[-2.45,1.25,-.28,.98]
}
function inside(name){
  const lot=lots.get(name),[c,s]=facing(lot)
  const point=(u,v)=>[lot.x+c*u+s*v,lot.z-s*u+c*v]
  const [a,b,pitch,wait]=displays[name]??views[lot.use]
  return [...point(lot.front,lot.use==='silk'?.94:0),...point(a,b),pitch,0,wait]
}

// On the main street, approach square to the surveyed opening, then
// pick out the next shop from the road edge. Yards have their own turns.
function street(...names){
  return names.flatMap((name,i)=>{
    const lot=lots.get(name)
    if(lot.use==='terrace')return terraceVisit(lot)
    const sign=Math.sign(lot.x),x=sign*6.6,z=lot.z+sign*lot.front
    const next=lots.get(names[i+1])
    const exit=next?[next.x,next.z,next.floors===2?.32:.12]:[0,z+9,.07]
    return [[x,z,lot.x,z,.09],inside(name),[x,z,...exit]]
  })
}

export const avenueVisits=[
  ...southAvenueWalks,
  {id:'south-avenue/walk/porcelain',name:'北口寻里巷青瓷过穿针廊',path:[
    [0,851,-11,859,.14],...street('花担'),
    [-6.6,865.35,-29,865,.07],[-19,865.35,-29,860,.14],[-19,860.1,-29,860,.09],
    inside('花担后茶'),[-19,860.1,-11,865,.06],[-19,865.35,-34,865,.09],
    [-34.2,865.35,-43,857,.18],[-34.2,861.5,-43,857,.11],[-43,861.5,-43,857,.08],
    inside('里巷瓷廊'),[-43,861.5,-34,862,.06],
    [-34.2,861.5,-29,865,.09],[-34.2,865.35,-11,873,.15],[-6.6,865.35,-11,873,.11],
    ...street('穿针廊','北口青瓷','白釉铺','槐影茶','北口果棚'),[0,911,14,919,.29]
  ]},
  {id:'south-avenue/walk/pear',name:'听街客舍下楼看书画尝梨',path:[
    [0,911,14,919,.29],...street('听街客舍','曲水书肆','缬帛行','双盏茶','青瓷行','夹道梨摊','香橙棚'),
    [0,993,-12,1000,.26]
  ]},
  {id:'south-avenue/walk/bridge',name:'堤下看绢穿画肆访煎茶棚',path:[
    [-44,1144.5,-44,1151,.09],inside('堤下茶'),
    [-44,1144.5,-29,1151,.16],[-29,1144.5,-29,1151,.09],inside('桥街绢庄'),
    [-29,1144.5,12,1152,.11],[0,1144.5,12,1152,.21],[6.6,1150.75,12,1151,.1],
    inside('横街画肆'),[12.8,1153.25,19.5,1153,.03],[19.5,1153.25,26,1152,.12],
    [19.5,1146.5,26,1152,.12],[26,1146.5,26,1152,.08],inside('煎茶棚'),
    [26,1146.5,19,1145,.04],[19.5,1144.5,0,1144,.07],
    [0,1144.5,-10,1172,.11],...street('篱下果'),[0,1200,-11,1234,.14],
    ...street('素绢廊','开片窑','时鲜棚','东巷茶','盏托廊'),[3,1292,-14,1282,.31]
  ]},
  {id:'south-avenue/walk/fans',name:'夹巷穿扇肆登留月对槐两楼',path:[
    // Leave the walled lane through the offset rear door of the fan shop.
    [-38,1293,-38,1297,.08],inside('夹巷茶'),[-38,1293,-26,1297,.09],
    [-27.65,1293,-28,1297,.03],inside('青梅棚'),[-27.65,1293,-19,1293,.12],
    [-19,1293,-12,1296,.13],[-19,1295.75,-12,1296,.07],
    [-12,1295.75,-12,1298,.03],inside('写扇肆'),[-6.6,1298.25,-14,1282,.26],
    ...street('留月楼','双柜绸庄','南纸行','花果棚','茶研','对槐楼')
  ]},
  {id:'south-avenue/walk/stove',name:'翠縠廊过回巷茶坊登驻马店',path:[
    ...street('新样绫','绢本铺'),
    // Enter the silk aisle through its open north gable, leave by the street.
    [10.9,1387.7,11,1395,.09],inside('翠縠廊'),[6.6,1395,-12,1396,.12],
    ...street('分水茶','堂前梨'),
    [-6.6,1447.5,-19,1448,.1],[-19,1447.5,-25,1440,.18],[-19,1440,-25,1440,.08],
    inside('回巷茶'),[-19,1440,-12,1441,.12],[-19,1447.5,0,1448,.09],
    [-6.6,1447.5,-11,1466,.08],...street('南檐果','榆下茶'),[6.6,1491,13,1517,.18],
    ...street('驻马店')
  ]},
  {id:'south-avenue/walk/gate',name:'南关邸望长街访灯下梅棚',path:[
    [0,1723,-11,1731,.15],...street('织金廊','入城茶','青盏棚','晚市果','南关邸','灯下梅','秋梨棚'),
    [0,1892,11,1884,.12]
  ]},
  {id:'south-avenue/walk/cloud',name:'南栈挑花瓷登接云楼看收市',path:[
    ...street('南栈书铺','桔棚','转角茶','南栈绫','花瓷架','西栈茶',
      '香梨棚','夹绸行','接云楼','南集果','收市茶'),[0,2144,12,2126,.14]
  ]},
  {id:'south-avenue/walk/books',name:'南街尽头看书帖与素瓷',path:[
    [0,2295,12,2304,.13],...street('书帖铺'),
    [-6.6,2309,-11,2309,.1],inside('窄巷绸行'),
    [-10.1,2313.5,-12,2312,-.19,0,.97],[-10.1,2316.6,10,2316,.16],
    ...street('素瓷行'),[0,2326,-11,2309,.13]
  ]}
]
