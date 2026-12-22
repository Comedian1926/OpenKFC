import {rng} from '../craft.js'
import {addressKey} from './trades.js'
import {distance} from './survey.js'
import {datum} from './relief.js'
import {facing} from './bearing.js'
import {dwellingTypes} from './householdPlan.js'
import {fieldUV,parcel} from './tilth.js'

// A continuous fallow strip winds uphill from the two southern hollows.
// It reaches the Dai Lou road south of the last roadside compound. Only
// the approach crosses -1500. No connection across the moat or the crops.
const approach=[[-1100,3876],[-1147,3876],[-1181,3867],[-1206,3858],
  [-1229,3850],[-1268,3831],[-1291,3824],[-1302,3811],[-1323,3806],
  [-1370,3803],[-1405,3801],[-1424,3798],[-1456,3785],[-1500,3766]]
const road=[approach.at(-1),[-1523,3761],[-1531,3746],[-1550,3738],
  [-1564,3733],[-1617,3733],[-1651,3731],[-1683,3731],[-1700,3728],
  [-1711,3714],[-1734,3704],[-1751,3691],[-1768,3691],[-1794,3673],
  [-1804,3665],[-1840,3665],[-1862,3658],[-1876,3652],[-1893,3652],
  [-1904,3649],[-1922,3649],[-1936,3642],[-1964,3642],[-2002,3623],
  [-2017,3617],[-2049,3617],[-2063,3603],[-2076,3585],[-2122,3585],[-2126,3582],
  [-2137,3582],[-2143,3579],[-2173,3579],[-2192,3573],[-2209,3573],[-2209,3570]]
const south=[[-1683,3731],[-1683,3755],[-1651,3755],[-1651,3731]]
const north=[[-1953,3642],[-1953,3620],[-1934,3613],[-1921,3601]]
const high=[[-2041,3617],[-2041,3636],[-2027,3636]]
export const plumFarmPaths=[],plumFarmWalls=[],plumFarmLots=[]
function trace(list,points,width){
  for(let i=1;i<points.length;i++){
    const line=[...points[i-1],...points[i]]
    if(width)line.push(width)
    line.id='plum/'+(width?'lane/':'rail/')+line.slice(0,4).join('/')
    list.push(line)
  }
}
const lane=(points,width=2.6)=>trace(plumFarmPaths,points,width)
const fence=(...points)=>trace(plumFarmWalls,points)
lane(approach,3.6)
export const plumFarmLink=plumFarmPaths.slice()
lane(road,3.4)
lane(south,3.1)
lane(north)
lane(high)

export const plumFarmTypes={
  hall:dwellingTypes.hall,loft:dwellingTypes.loft,range:dwellingTypes.range,
  dry:{name:'透风晾李棚',w:12.6,d:5.6,h:3.58,half:2.3,rise:1.32},
  sort:{name:'分果装箩场',w:10.4,d:7.6,h:4.12,half:2.32,rise:2.08}
}

// The last point is the junction with the yard. Omitted for a shed
// straddling a cartway. Pins are independent of tree and crop sampling.
function yard(key,name,rows){
  const site='plum/'+key
  const lots=rows.map(([use,x,z,side,junction])=>{
    const spec=plumFarmTypes[use],{w,d,half,bays}=spec,[c,s]=facing({side})
    const entry=[x+s*(d/2+.98),z+c*(d/2+.98)]
    const width=half?2*half-.3:use==='range'?w-.25:w/bays-.23
    const setback=half||use==='range'?0:use==='loft'?1.41:.79
    if(junction)lane([junction,entry],2.45)
    return {...spec,id:site+'/'+use+'/'+x+'/'+z,site,use,x,z,side,entry,junction,
      width,setback,levels:use==='loft'?2:1,through:!!half}
  })
  plumFarmLots.push(...lots)
  return {id:site,name,lots}
}
export const plumFarmCourts=[
  yard('scales','东口收李场',[
    ['sort',-1597,3733,1],['loft',-1580,3716,0,[-1580,3733]],
    ['range',-1566,3721,0,[-1566,3733]],['hall',-1614,3723,0,[-1614,3733]]
  ]),
  yard('bend','曲埂双院',[
    ['dry',-1683,3744,0],['hall',-1666,3741,2,[-1666,3731]],
    ['loft',-1679,3766,2,[-1679,3755]],['range',-1695,3755,1,[-1683,3755]],
    ['sort',-1651,3743,2],['range',-1658,3764,2,[-1658,3755]]
  ]),
  yard('spur','斜坡果寮',[
    ['dry',-1760,3691,1],['range',-1744,3688,0,[-1744,3696.35]],
    ['range',-1731,3712,2,[-1731,3705.3]]
  ]),
  yard('ridge','长垄李家',[
    ['loft',-1816,3657,0,[-1816,3665]],['hall',-1827,3672,2,[-1827,3665]],
    ['range',-1833,3655,0,[-1833,3665]]
  ]),
  yard('sieve','筛坊',[
    ['sort',-1884,3652,3],['hall',-1871,3665,2,[-1871,3654.14]],
    ['range',-1894,3645,0,[-1894,3651.73]]
  ]),
  yard('fork','老李坡',[
    ['loft',-1943,3651,2,[-1943,3642]],['range',-1960,3649,2,[-1960,3642]],
    ['sort',-1953,3631,0],['dry',-1955,3611,0,[-1953,3620]],
    ['hall',-1921,3592,0,[-1921,3601]]
  ]),
  yard('upper','高场晾果院',[
    ['loft',-2035,3602,0,[-2035,3617]],['range',-2019,3606,0,[-2019,3617]],
    ['dry',-2041,3629,2],['range',-2028,3624,0,[-2028,3636]],
    ['sort',-2027,3644,2,[-2027,3636]]
  ]),
  yard('terrace','西坡灶院',[
    ['hall',-2107,3578,0,[-2107,3585]],['range',-2096,3595,2,[-2096,3585]],
    ['dry',-2131,3582,1]
  ]),
  yard('end','林尽草堂',[
    ['hall',-2160,3571,0,[-2160,3579]],['range',-2150,3589,2,[-2150,3579]],
    ['loft',-2200,3565,0,[-2200,3573]],['sort',-2218,3570,1,[-2209,3570]]
  ])
]

fence([-1591,3726],[-1591,3708],[-1560,3708],[-1560,3727])
fence([-1624,3730],[-1624,3717],[-1605,3717])
fence([-1699,3748],[-1699,3764],[-1690,3764],[-1690,3775],[-1672,3775])
fence([-1645,3749],[-1645,3759],[-1651,3759])
fence([-1675,3737],[-1675,3748],[-1658,3748])
fence([-1749,3689],[-1749,3683],[-1738,3683])
fence([-1839,3660],[-1839,3650],[-1826,3650])
fence([-1837,3670],[-1837,3678],[-1818,3678])
fence([-1899,3647],[-1899,3641],[-1889,3641])
fence([-1867,3671],[-1860,3671],[-1860,3662])
fence([-1966,3646],[-1966,3653],[-1956,3653])
fence([-1954,3646],[-1954,3657],[-1933,3657],[-1933,3648])
fence([-2047,3612],[-2047,3594],[-2024,3594])
fence([-2056,3625],[-2056,3631],[-2050,3631])
fence([-2117,3581],[-2117,3572],[-2097,3572])
fence([-2169,3575],[-2169,3565],[-2151,3565])
fence([-2210,3559.5],[-2189,3559.5],[-2189,3568])

export function plumFarmDaylight(field){
  for(const lot of plumFarmLots){
    const {x,z,d,w,width,through,setback}=lot,[c,s]=facing(lot)
    for(const t of through?[1,-1]:[1]){
      const v=t*(d/2-setback)
      field.opening(x+s*v,z+c*v,c*t,s*t,width,-w/2,w/2)
    }
  }
}

// Index only the actual strips and footings, never the enclosing farm.
// The caller tests a finished seed, after all crop/meadow random draws.
const cells=new Map(),cell=(x,z)=>Math.floor(x/24)*1024+Math.floor(z/24)
function reserve(x,z,w,d,line){
  for(let i=Math.floor((x-w)/24);i<=Math.floor((x+w)/24);i++)
    for(let j=Math.floor((z-d)/24);j<=Math.floor((z+d)/24);j++){
      const k=i*1024+j
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push({x,z,w,d,line})
    }
}
for(const {x,z,w,d,side} of plumFarmLots)reserve(x,z,(side%2?d:w)/2+1.25,(side%2?w:d)/2+1.25)
for(const l of [...plumFarmPaths,...plumFarmWalls]){
  const [x,z,u,v,w=.36]=l,r=w/2+.54
  reserve((x+u)/2,(z+v)/2,Math.abs(u-x)/2+r,Math.abs(v-z)/2+r,l)
}
export function plumFarmClearing(x,z){
  if(x< -2230||x> -1096||z<3545||z>3882)return false
  const row=cells.get(cell(x,z))
  if(row)for(const o of row){
    if(Math.abs(x-o.x)>o.w||Math.abs(z-o.z)>o.d)continue
    if(!o.line||distance(x,z,o.line)<(o.line[4]??.36)/2+.54)return true
  }
  return false
}

// Survey pins of the neighbouring crowns (rounded out with a 7 m
// exclusion). Do not regenerate streamed pages from the ground shader.
const crowns=[[-2242,3564],[-2236,3575],[-2180,3603],[-2081,3593],[-2039,3580],
  [-2021,3632],[-2123,3604],[-1929,3577],[-1988,3578],[-1887,3586],[-1884,3595],
  [-1900,3658],[-2006,3670],[-1992,3656],[-1922,3677],[-1936,3605],[-1969,3667],
  [-1804,3700],[-1856,3652],[-1797,3706],[-1676,3705],[-1693,3716],[-1665,3719],
  [-1628,3713],[-1716,3784],[-1723,3697],[-1637,3702],[-1637,3758],[-1611,3778],[-1511,3790],
  [-1517,3750],[-1547,3784],[-1565,3759],[-1540,3755],[-1499,3752],[-1509,3773],[-1564,3750]]

// Each patch follows its own bent centreline, half-width and generation.
// Older stools occupy the shoulders, with closer, younger replacements
// in the lee of the sheds. Gaps continue through the contours at gates.
export const plumFarmPlots=[
  ['foot',-1505,3766,-1587,3729,24,1],['stock',-1560,3715,-1607,3711,15,0],
  ['back',-1585,3733,-1664,3735,18,1],['elbow',-1653,3764,-1714,3767,23,2],
  ['lower',-1648,3724,-1719,3710,21,0],['rise',-1717,3712,-1801,3669,19,2],
  ['crown',-1796,3670,-1909,3653,18,1],['fork',-1907,3656,-1964,3635,23,0],
  ['old',-1918,3584,-1955,3635,21,2],['hollow',-1959,3638,-2029,3617,20,1],
  ['yard',-2019,3642,-2059,3627,19,0],['rise-west',-2013,3609,-2090,3586,23,2],
  ['bench',-2087,3586,-2169,3578,19,1],['head',-2166,3577,-2233,3560,18,2]
]
function fallow(x,z){
  for(const [a,b] of [[0,0],[2,0],[-2,0],[0,2],[0,-2],[1.5,1.5],[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5]])
    if(parcel(...fieldUV(x+a,z+b)).crop>=4)return false
  return true
}
export function plumFarmPlanting(){
  const trees=[]
  for(const [patch,a,b,u,v,span,generation] of plumFarmPlots){
    const len=Math.hypot(u-a,v-b),c=(u-a)/len,s=(v-b)/len
    const seed=addressKey(a,b)
    // Oversample the contours, accepting only spaced stems. No common
    // grid, and no draw from one candidate influences the next.
    for(let pass=0;pass<2;pass++)for(let j=-4;j<=4;j++)for(let i=0;i<len/5;i++){
      const random=rng(seed^addressKey(i+pass*200,j+9))
      const along=5*(i+random()),cross=span*(j+.95*random()-.5)/4+2*Math.sin(along*.098+j*.3)
      const x=a+c*along-s*cross,z=b+s*along+c*cross
      if(x> -1504||x< -2232||z<3547||!fallow(x,z))continue
      if(crowns.some(([p,q])=>(p-x)**2+(q-z)**2<49))continue
      if(plumFarmLots.some(l=>Math.abs(x-l.x)<(l.side%2?l.d:l.w)/2+4.6&&
        Math.abs(z-l.z)<(l.side%2?l.w:l.d)/2+4.6))continue
      if(plumFarmPaths.some(l=>distance(x,z,l)<l[4]/2+3.1)||plumFarmWalls.some(l=>distance(x,z,l)<2.8))continue
      const age=random()<.56?generation:Math.floor(random()*3)
      const size=.86+.26*random(),space=[1.8,2.55,2.93][age]*size
      if(trees.some(o=>(o.x-x)**2+(o.z-z)**2<(o.space+space)**2))continue
      const id='plum/tree/'+patch+'/'+pass+'/'+j+'/'+i,y=datum(x,z)
      const width=size*(.92+.14*random()),height=size*(.93+.17*random())
      const yaw=random()*Math.PI*2,tone=.83+.31*random(),w=[.082,.158,.238][age]*width
      trees.push({id,patch,x,z,y,age,width,height,yaw,tone,space,
        contact:{id,x,z,w,d:w,min:0,h:[1.83,2.24,2.07][age]*height}})
    }
  }
  return trees
}

export function plumFarmVisit(lot){
  const {x,z,d,through,levels}=lot,[c,s]=facing(lot)
  const out=d/2+.98,inside=[[0,out],[0,0]]
  if(through)inside.push([0,-out])
  else{
    if(levels===2)inside.push([-5.8,0],[-5.8,-2.46],[1.66,-2.46],[1.66,1.9],[0,1.9])
    inside.push(...inside.slice(0,-1).reverse())
  }
  return inside.map(([u,v])=>[x+c*u+s*v,z-s*u+c*v])
}
function tour(key,name,points){
  const path=[]
  for(const [i,[x,z]] of points.entries()){
    const [a,b]=points[i+1]??points[i-1]
    const count=i===points.length-1?1:Math.ceil(Math.hypot(x-a,z-b)/22)
    for(let j=0;j<count;j++){
      const at=!j&&plumFarmLots.find(l=>Math.hypot(l.x-x,l.z-z)<.05)
      const [c,s]=at?facing(at):[0,0]
      path.push([x+(a-x)*j/count,z+(b-z)*j/count,at?x+4*c:a,at?z-4*s:b,at?-.15:.06,0,at?.72:0])
    }
  }
  return {id:'plum/walk/'+key,name,path}
}
// Link the end of each visit to the next yard. A side shed has its own
// rear landing. A gate shed continues straight onto the next lane.
function visit(x){
  const lot=plumFarmLots.find(l=>l.x===x),path=plumFarmVisit(lot)
  if(lot.through)path.push(...path.slice(0,-1).reverse())
  return [lot.junction,...path,lot.junction]
}
const run=(start,end)=>road.slice(road.findIndex(p=>p[0]===start),road.findIndex(p=>p[0]===end)+1)
export const plumFarmWalks=[
  tour('road','戴楼门官道转入李园',[...approach,...run(-1523,-1564)]),
  tour('scales','东口灶下登楼看分李',[
    [-1564,3733],...visit(-1566),...visit(-1580),[-1597,3733],...visit(-1614),...run(-1617,-1651)
  ]),
  tour('bend','穿筛场上果农寝楼',[
    south[3],[-1651,3743],south[2],...visit(-1658),...visit(-1679),...visit(-1695),
    [-1683,3744],south[0],...visit(-1666),...run(-1683,-1711)
  ]),
  tour('ridge','沿长垄访筛坊',[
    [-1711,3714],...visit(-1731),[-1734,3704],...visit(-1744),[-1751,3691],[-1760,3691],
    ...run(-1768,-1804),...visit(-1816),...visit(-1827),...visit(-1833),...run(-1840,-1862),
    ...visit(-1871),[-1876,3652],[-1884,3652],[-1893,3652],...visit(-1894),...run(-1904,-1936)
  ]),
  tour('fork','老李坡穿箩场访北院',[
    [-1936,3642],...visit(-1943),north[0],[-1953,3631],...visit(-1955),north[2],
    ...visit(-1921),...north.slice(0,-1).reverse()
  ]),
  tour('high','高场晾果院看晒架',[
    north[0],...visit(-1960),...run(-1964,-2017),...visit(-2019),...visit(-2035),
    high[0],[-2041,3629],high[1],...visit(-2028),...visit(-2027),high[1],high[0]
  ]),
  tour('west','穿晾棚到西坡草堂',[
    high[0],...run(-2049,-2076),...visit(-2096),...visit(-2107),...run(-2122,-2126),
    [-2131,3582],...run(-2137,-2143),...visit(-2150),...visit(-2160),...run(-2173,-2192),
    ...visit(-2200),[-2209,3573],...visit(-2218)
  ])
]
