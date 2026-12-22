import {streets} from './course.js'
import {yawOf} from './bearing.js'
import {westResidencesLots,westPoint,westFlight,westResidencesDaylight} from './westResidencesPlan.js'

export const eastWardLinkLots=[],eastWardLinkPaths=[],eastWardLinkWalls=[],eastWardLinkWalks=[]
const frames=new Map(westResidencesLots.map(l=>[l.use,l]))
const prefix='east-ward-link/'

// The survey meridians bow considerably here. Only use the old street
// for arrival. The other end of each route meets a surviving alley tip.
function street(axis,z){
  const legs=streets.find(r=>r.base[0]===axis&&r.base[2]===axis&&r.base[1]<z&&r.base[3]>z).legs
  const [x,a,u,b]=legs.find(([,a,,b])=>a<=z&&z<b)
  return [x+(u-x)*(z-a)/(b-a),z]
}
function edge(list,type,p,q,width){
  const line=[...p,...q]
  line.id=prefix+type+'/'+line.join('/')
  if(width)line.push(width)
  list.push(line)
}
function wall(x,z,a,b){
  edge(eastWardLinkWalls,'wall',[x,z],[a,b])
}

// A fifth coordinate is the lane at the foot of a side house. Return to
// it after the visit. A hall without that coordinate crosses the lane and
// the guide continues from the rear door. Leave both thresholds unpaved.
function lane(key,name,start,...stops){
  const points=[start],end=stops.pop()
  let prev=start
  function pave(p){
    const [x,z]=prev,[u,v]=p,len=Math.hypot(u-x,v-z)
    const front=prev===start?5.4:0,back=p===end?2.1:0
    if(len>front+back+.1){
      const at=t=>[x+(u-x)*t/len,z+(v-z)*t/len]
      edge(eastWardLinkPaths,'lane',at(front),at(len-back),1.6)
    }
    prev=p
  }
  function turn(p){
    pave(p)
    points.push(p)
  }
  for(const stop of stops){
    if(typeof stop[0]==='number'){turn(stop);continue}
    const [use,x,z,side,spur]=stop
    const id=prefix+key+'/'+x+'/'+z
    const l={...frames.get(use),x,z,side,yaw:yawOf({side}),id}
    eastWardLinkLots.push(l)
    const {d,entry,exit}=l,at=(u,v)=>westPoint(l,u,v)
    const mid=at(entry,0),front=at(entry,d/2+1)
    const foot=side%2?[spur,front[1]]:[front[0],spur]
    if(spur!=null)turn(foot)
    pave(at(entry,d/2+.64))
    const focus=at((l.rooms[0][0]?-1:1)*(l.w/2-1.32),0)
    points.push(front,[...mid,...focus,-.23,0,.65])
    if(l.stair){
      const stair=westFlight(l).path.map(p=>at(...p))
      points.push(...stair.slice(0,-1),[...mid,...focus,-.3,0,.96],...stair.reverse().slice(1),mid)
    }
    if(spur!=null){
      points.push(front,foot)
      prev=foot
    }else{
      if(entry!==exit)points.push(at(exit,0))
      points.push(at(exit,-d/2-1))
      prev=at(exit,-d/2-.64)
    }
  }
  turn(end)
  const path=points.map((p,i)=>{
    if(p.length>2)return p
    const [x,z]=points[i+1]??points[i-1]
    return [...p,x,z,.04]
  })
  eastWardLinkWalks.push({id:prefix+key+'/walk',name,district:'东城三街里巷',path,budget:270})
}

// West street. The work and sleeping rooms face a small cross court.
// Turn north by the ledger house, inside the old row of yards.
lane('spindle','西街北段·穿门厅访绣楼',street(1800,-2018),
  [1787,-2018],[1794,-2018],
  ['weft',1799,-2023,0,-2018],['sleep',1802,-2013,2,-2018],
  ['rack',1807.5,-2023,0,-2018],['court',1817,-2018,3],
  [1826,-2016],['guest',1829.5,-2010,2,-2016],['rack',1838,-2012,2,-2016],
  ['court',1849,-2017,3],['mill',1860,-2013,2,-2018],
  [1872,-2018],['ledger',1878,-2025.5,3,1872],['loft',1878,-2036,3,1872],
  ['tea',1865,-2046,1,1872],[1870.5,-2054],[1870.5,-2064],
  ['hemp',1873,-2069,0],[1871.64,-2074],[1887,-2076])

lane('lodgings','西街南段·茶寮后穿两重院',street(1800,-1586),
  [1823,-1587],[1833,-1587],[1844,-1587],
  ['tea',1854,-1593,0,-1587],['guest',1863.5,-1591.5,0,-1586],
  ['cook',1865,-1580,2,-1586],['sleep',1873,-1579,2,-1585],
  ['weft',1874,-1590,0,-1585],['court',1882,-1582,3],
  [1894,-1581],[1899,-1578],[1904,-1573],[1912,-1570],[1918,-1570],[1921,-1572],
  ['loft',1926,-1579,0,-1574],[1931.5,-1574],[1932,-1576],['rack',1936,-1572,2,-1577],
  [1944,-1583],[1954,-1584])

// Middle street. Pass between the long backs of the old plots. The lane
// narrows halfway up, then opens into a court with facing shops.
lane('grain','中街·从行栈转入北磨坊',street(2200,-1875),
  ['court',2241,-1875,3],['rack',2251,-1877,0,-1872],[2254.8,-1872],[2255,-1875],
  ['hemp',2260,-1874,3],[2268,-1873],[2276,-1870],
  [2282,-1870],[2289,-1871],[2297,-1873],[2302,-1877],
  ['tea',2308,-1885,3,2302],[2302,-1895],
  ['court',2301,-1903,0],[2301,-1908],[2304,-1910],['guest',2310,-1915,3,2304],
  ['cook',2300,-1916,1,2304],[2303,-1924],
  ['rack',2307.5,-1930,3,2303],[2305.75,-1943],[2305.75,-1955],
  ['weft',2299.75,-1964,1,2305],['sleep',2311,-1964,3,2305],
  [2305,-1969],[2300,-1973],[2300,-1984],[2304,-1987],['bale',2304,-1992,0],
  ['mill',2300,-2002,1,2305],['cook',2309,-2004,3,2305],
  [2305,-2010],[2311,-2021],[2316,-2022],['ledger',2322,-2021.25,3],[2327,-2022],[2327,-2017.5],
  ['loft',2333,-2022,0,-2017],[2338,-2017],[2339,-2019],['lease',2344,-2020.25,3],[2349,-2019],[2353,-2016])

// East street. Set the two outer rows back from the main road's curve.
lane('linen','东街北段·麻行与巷中赁舍',street(2580,-2160),
  [2549,-2159],[2538,-2159],['hemp',2531,-2160,1],[2526,-2159],
  ['cook',2521,-2165,0,-2160.5],
  ['weft',2512,-2166,0,-2161],['lease',2500,-2160,1],
  [2492,-2160],['loft',2485,-2166,0,-2160],['tea',2483.5,-2155.5,2,-2160],
  ['bale',2473.5,-2159.5,1],[2464,-2160],['guest',2455,-2170,0,-2160],
  ['cook',2446,-2166,0,-2160],['sleep',2446,-2154,2,-2160],
  [2438,-2160],[2430,-2160],[2424,-2161],
  [2414,-2159],[2408,-2155],[2407,-2147],[2399,-2145])

lane('weavers','东街中段·过账楼出织户西巷',street(2580,-1733),
  ['bale',2570,-1733,1],[2565,-1733],[2563,-1730],
  ['tea',2558,-1734.5,0,-1730],['rack',2556,-1725,2,-1730],
  ['weft',2548,-1734,0,-1729.75],['sleep',2547.5,-1725.5,2,-1729.75],
  [2544.3,-1729.75],[2543,-1728.5],['guest',2538,-1733.5,0,-1728.75],['loft',2533,-1723,2,-1728],
  ['cook',2527,-1733,0,-1728],['mill',2522,-1723.5,2,-1728],
  [2517,-1728],[2516,-1723],['ledger',2511,-1723.825,1],[2505,-1723],[2502,-1725],['hemp',2494,-1726,1],
  [2487,-1725],['court',2480,-1726,1],[2471,-1726],
  ['sleep',2469,-1720,2,-1726],[2463,-1727],[2458,-1734],[2456,-1741],[2450,-1743],
  [2447,-1747],['guest',2442,-1752,1,2448],['cook',2443.5,-1761,1,2448],
  ['weft',2453,-1771,3,2447],['rack',2453,-1779,3,2447],
  ['lease',2448,-1790,0],[2449,-1795],[2445,-1796],[2441,-1799],[2433,-1801])


// Dividers stop before the lane and leave the service side open.
wall(1806,-2015,1806,-2010)
wall(1824,-2013,1824,-2005)
wall(1874,-2019,1881,-2019)
wall(1849,-1590,1849,-1599)
wall(1856,-1598,1864,-1598)
wall(1860.5,-1583,1860.5,-1576)
wall(2308,-1921,2315,-1921)
wall(2306,-1969,2313,-1969)
wall(2297,-2007,2303,-2007)
wall(2312,-2028,2312,-2023)
wall(2480,-2171,2480,-2163)
wall(2449.4,-2174,2449.4,-2169.5)
wall(2442,-2149,2449,-2149)
wall(2528,-1726,2528,-1720)
wall(2533,-1718,2537,-1718)
wall(2465,-1715,2472,-1715)
wall(2440,-1746,2446,-1746)
wall(2450,-1765,2456,-1765)

export function eastWardLinkDaylight(field){
  westResidencesDaylight(field,eastWardLinkLots)
}
const cells=new Map()
function reserve(x,z,w,d){
  for(let i=Math.floor((x-w)/32);i<=Math.floor((x+w)/32);i++)
    for(let j=Math.floor((z-d)/32);j<=Math.floor((z+d)/32);j++){
      const key=i*1024+j
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push([x,z,w,d])
    }
}
for(const {x,z,side,roof:{hw,hd}} of eastWardLinkLots)
  reserve(x,z,(side%2?hd:hw)+.21,(side%2?hw:hd)+.21)
for(const [x,z,a,b,width=.64] of [...eastWardLinkPaths,...eastWardLinkWalls]){
  const n=Math.ceil(Math.hypot(a-x,b-z)/2),r=width/2+.18
  for(let i=0;i<n;i++)reserve(x+(a-x)*(i+.5)/n,z+(b-z)*(i+.5)/n,Math.abs(x-a)/(2*n)+r,Math.abs(z-b)/(2*n)+r)
}
export function eastWardLinkClearing(x,z){
  return cells.get(Math.floor(x/32)*1024+Math.floor(z/32))?.some(([a,b,w,d])=>
    Math.abs(x-a)<w&&Math.abs(z-b)<d)??false
}
