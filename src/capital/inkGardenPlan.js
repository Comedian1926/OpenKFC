import {facing} from './bearing.js'

// 清荫扇园 · a fictional family of flower-and-bird painters. The north-west
// entrance and east porch follow the two existing, differently skewed lanes.
// The Z-shaped upper walk spans a dry court. Its lower bays are crossroads.
// D passage, W translucent lattice, C sales counter, R rail, B solid.
// Each elevation is indexed in local +X, including the back of the house.
export const inkGardenLots=[
  // key, name, x, z, side, width, depth, front, rear, eave, rise, hip, overhang, upper front/back
  ['gate','团扇门肆',846,-1730.65,2,9,4.3,'CDW','WDW',4.46,1.96,.53,.69],
  ['colour','碾青调朱厢',836.6,-1724.6,1,7.8,4.5,'WDW','BWB',3.87,1.65,.23,.57],
  ['guest','双翎会客轩',845,-1722.2,2,7.9,3.6,'RDR','BBB',4.21,2.04,.73,.61],
  ['model','透绢粉本堂',854.7,-1727.5,1,8.7,3.9,'WDW','WDW',4.84,2.18,.37,.63],
  ['home','南院青纱寝室',855,-1716.7,2,9,4.4,'WDW','BWB',4.03,2.07,.54,.62],
  ['hearth','槐下小灶',861,-1709.9,2,5.7,4.2,'WD','BB',3.72,1.56,.32,.55],
  ['north','北楼·临花写生阁',860,-1746,0,7.8,8.4,'WDW','BWB',8.65,3.02,.69,.86,'RDR','RRR'],
  ['frame','绷绢小舍',869.1,-1746,3,8.4,4.8,'WDW','WWW',4.3,2.18,.27,.62],
  ['shade','蔽日桥廊',860,-1739.15,1,4.5,2.6,'D','D',6.46,.94,.42,.54,'R','R'],
  ['bend','双折观扇楼',863,-1735,0,9,3,'DRD','DRR',7.91,1.94,.75,.72,'RRD','DRR'],
  ['breeze','引风桥廊',866,-1730.85,1,4.5,2.6,'D','D',6.46,.94,.42,.54,'R','R'],
  ['south','南楼·桐阴琴室',866,-1724,0,8.4,8.4,'WDW','WDW',8.24,2.67,.45,.83,'RRR','RDR'],
  ['study','题扇东斋',875.3,-1735.7,0,7.2,6.4,'WDW','BWB',4.62,2.37,.77,.72],
  ['porch','外巷竹骨廊',885,-1728.85,0,9.6,3.2,'RDR','RCR',3.84,1.34,.32,.54]
].map(([key,name,x,z,side,w,d,front,rear,eave,rise,hip,over,top,back])=>{
  const wing=key==='shade'||key==='breeze',tower=key==='north'||key==='south'
  const ends=wing||key==='porch',bays=front.length,pitch=w/bays,doors=[]
  for(const t of [-1,1]){
    const row=t>0?front:rear
    for(let j=0;j<bays;j++)if(row[j]==='D')doors.push([(j-(bays-1)/2)*pitch,t*d/2,0,t,pitch-.44])
    if(ends)doors.push([t*w/2,0,t,0,d-.44])
  }
  const formal=tower||key==='gate'||key==='bend'||key==='model'
  const roof={hw:w/2+over,hd:d/2+over,eave,rise,hip,wing:tower?.72:hip*.66,
    tint:tower?0x486568:formal?0x566969:0x747974,cap:formal?.2325:.179}
  const deck=top?[.16,3.36]:[.16]
  return {key,id:'ink-garden/'+key,prototype:'ink/'+(wing?'bridge':key),use:key,name,x,z,side,yaw:side*Math.PI/2,
    w,d,front,rear,top,back,bays,pitch,ends,doors,formal,wing,tower,roof,over,deck,levels:deck.length}
})
const byKey=new Map(inkGardenLots.map(l=>[l.key,l]))
export const inkStair={x:2.54,half:2.4,steps:16,width:1.68,landing:3.26}
export function inkPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
export function inkGardenDaylight(field){
  for(const l of inkGardenLots){
    const [c,s]=facing(l)
    for(const [u,v,a,b,width] of l.doors){
      const half=(a?l.d:l.w)/2,offset=b*u-a*v
      field.opening(...inkPoint(l,u,v),c*b-s*a,s*b+c*a,width,-half-offset,half-offset)
    }
  }
}

export const inkGardenWalls=[],inkGardenPaths=[]
function lines(target,key,size,points){
  for(let i=1;i<points.length;i++){
    const line=[...points[i-1],...points[i]]
    line.id='ink-garden/'+key+'/'+i
    if(target===inkGardenWalls)line.height=size
    else line.push(size)
    target.push(line)
  }
}
const wall=(key,h,...p)=>lines(inkGardenWalls,'wall/'+key,h,p)
const path=(key,w,...p)=>lines(inkGardenPaths,'path/'+key,w,p)
wall('shop',2.36,[841.5,-1731.7],[833.51,-1731.7],[833.51,-1719.72],[849.56,-1719.72])
wall('return',2.08,[849.56,-1719.72],[849.56,-1712.9],[857.49,-1712.9],[857.49,-1706.58],[864.43,-1706.58],[864.43,-1717.56])
wall('south',2.26,[864.43,-1717.56],[870.1,-1717.56],[870.1,-1718.56],[874.07,-1718.56],[874.07,-1725.53],[881,-1725.53],[881,-1727.25])
wall('study',2.14,[880,-1730.69],[880,-1734.82],[878.9,-1734.82])
wall('north',2.48,[871.5,-1743.63],[872.33,-1743.63],[872.33,-1751.53],[855.44,-1751.53],[855.44,-1739.98])
wall('entry',2.07,[850.5,-1732.58],[852.75,-1732.58],[852.75,-1735.03])
wall('leaf',2.23,[849.56,-1719.72],[849.56,-1723.88])
wall('fan',2.32,[868.32,-1739.26],[868.32,-1734.29],[871.7,-1734.29])
wall('shade',1.99,[863.24,-1741.8],[863.24,-1738.85])
path('west',2.06,[846,-1734.27],[846,-1733.08])
path('guest',1.81,[846,-1728.26],[846,-1725.36],[845,-1725.36],[845,-1724.25])
path('blue',1.57,[845,-1725.36],[840.04,-1725.36],[840.04,-1724.6],[839.08,-1724.6])
path('pattern',1.78,[846,-1725.36],[851.53,-1725.36],[851.53,-1727.5],[852.36,-1727.5])
path('south',1.49,[851.53,-1725.36],[851.53,-1720.73],[855,-1720.73],[855,-1719.16])
path('kitchen',1.39,[855,-1720.73],[860.62,-1720.73],[860.62,-1713.26],[859.575,-1713.26],[859.575,-1712.24])
path('link',1.42,[860.62,-1718.72],[866,-1718.72],[866,-1719.55])
path('court',1.84,[857.04,-1727.5],[860,-1727.5],[860,-1730.85],[864.46,-1730.85])
path('sun',1.7,[860,-1730.85],[860,-1733.02])
path('north',1.71,[855.4,-1738.73],[858.49,-1739.15])
path('frame',1.38,[861.51,-1739.15],[862.02,-1739.15],[862.02,-1737.64],[865.28,-1737.64],[865.28,-1746],[866.42,-1746])
path('east',1.8,[867.53,-1730.85],[875.3,-1730.85],[875.3,-1732.23])
path('bone',1.79,[875.3,-1730.85],[875.3,-1728.85],[879.98,-1728.85])
path('alley',2.2,[890.04,-1728.85],[897,-1729.29],[901.74,-1728.62])

export const inkBeds=[
  ['bird',840.14,-1728.46],['peony',854.04,-1734.66],['rock',857.27,-1737.21],
  ['lotus',870.13,-1736.18],['orchid',871.89,-1723],['bamboo',852,-1713.72]
].map(([key,x,z])=>({id:'ink-garden/bed/'+key,key,x,z,side:0,w:1.82,d:1.18}))

// Follow the two old tree crowns, the return around the kitchen and the
// narrow alley tail. Keep the old plots on either side outside the mask.
export function inkGardenClearing(x,z){
  return x>=833.13&&x<=855.8&&z>= (x<840?-1732.1:x<851?-1734.65:-1733.04)&&z<=-1719.36||
    x>=849.21&&x<=864.88&&z>=-1722&&z<=(x<857.11?-1712.54:-1706.23)||
    x>=852.35&&x<=855.8&&z>=-1735.52&&z<=-1732||
    x>=855&&x<=872.74&&z>=-1751.92&&z<=(x<870.3?-1717.19:-1718.18)||
    x>=871.34&&x<=880.38&&z>=-1740&&z<=(x<874.4?-1718.18:-1725.12)||
    x>=879.98&&x<=902&&z>=-1731.12&&z<=(x<881.38?-1725.12:-1726.61)
}

function look(key,u,v,h){
  const l=byKey.get(key)
  return [l.x,l.z,...inkPoint(l,u,v),Math.atan2(h-1.67,Math.hypot(u,v)),0,1.34]
}
function tour(key,name,points){
  const path=points.map((p,i)=>p.length>2?p:[...p,...(points[i+1]??points[i-1]).slice(0,2),.06,0,0])
  return {id:'ink-garden/walk/'+key,district:'清荫扇园',name,path}
}
function climb(key){
  const l=byKey.get(key),{x,landing:v}=inkStair
  return [[0,v],[x,v],[x,-v],[0,-v]].map(([u,v])=>inkPoint(l,u,v))
}
const west=[[837,-1735.47],[846,-1737.16],look('gate',-3.18,0,1.54),[846,-1725.36]]
const entry=[[851.53,-1725.36],[851.53,-1727.5],look('model',-2.83,0,1.52),[860,-1727.5],[860,-1730.85]]
const east=[[875.3,-1730.85],[875.3,-1728.85],look('porch',0,-1.46,1.12),[897,-1729.29],[905,-1728]]
const bridge=[[860,-1735],look('bend',0,1.43,1.46),[866,-1735],look('breeze',0,1.3,1.29)]
const north=look('north',-2.66,0,1.04),south=look('south',-2.71,0,.79)
const lane=[[853.25,-1738.51],[860,-1739.15,854.04,-1734.66,-.05,0,0]]
export const inkGardenWalks=[
  tour('cross','清荫扇园·登北楼，循双折飞廊下南楼',[
    ...west,...entry,[860,-1735],[860,-1739.15],north,...climb('north'),look('north',-2.67,0,1.59),
    look('shade',0,-1.3,1.36),...bridge,look('south',-2.68,0,.89),...climb('south').reverse(),south,
    [866,-1730.85],...east
  ]),
  tour('silk','清荫扇园·从绷绢小舍穿廊下至题扇东斋',[
    ...lane,[862.02,-1739.15],[862.02,-1737.64],[865.28,-1737.64],[865.28,-1746],
    look('frame',-2.71,0,1.34),[865.28,-1746],[865.28,-1737.64],[862.02,-1737.64],
    [862.02,-1739.15],[860,-1739.15],...bridge.slice(0,-1),[866,-1730.85],east[0],look('study',-2.17,0,.79),...east
  ]),
  tour('home','清荫扇园·调朱见客，入南院小厨',[
    ...west,[840.04,-1725.36],[840.04,-1724.6],look('colour',-2.42,0,1.04),[840.04,-1724.6],
    [840.04,-1725.36],[845,-1725.36],look('guest',0,-1.54,1.53),[845,-1725.36],
    [851.53,-1725.36],[851.53,-1720.73],[855,-1720.73],look('home',-2.74,0,.71),[855,-1720.73],
    [860.62,-1720.73],[860.62,-1713.26],[859.575,-1713.26],[859.575,-1709.9],look('hearth',-1.58,0,1.01),
    [859.575,-1709.9],[859.575,-1713.26],[860.62,-1713.26],[860.62,-1718.72],[866,-1718.72],south,[866,-1730.85],...east
  ]),
  tour('return','清荫扇园·听琴返阁，俯看西巷',[
    ...east.slice().reverse(),[866,-1730.85],south,...climb('south'),look('south',-2.68,0,.89),
    ...bridge.slice().reverse(),[860,-1739.15],look('north',-2.67,0,1.59),...climb('north').reverse(),north,
    [860,-1739.15],...bridge.slice(0,-1),[866,-1730.85],...entry.slice().reverse(),...west.slice().reverse()
  ])
]
