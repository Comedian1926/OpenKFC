import {facing,yawOf} from './bearing.js'
import {westFlight} from './westResidencesPlan.js'

// Independent bay schedules in street coordinates (+Z towards the entry).
// D passage, W lattice, C counter, R balustrade, B solid infill.
const frames=new Map()
function frame(use,name,spans,d,h,rise,hip,over,front,rear,stock,stair=0,upper=''){
  const posts=[0]
  for(const span of spans)posts.push(posts.at(-1)+span)
  const w=posts.at(-1)
  for(let i=0;i<posts.length;i++)posts[i]-=w/2
  const door=row=>{
    const i=row.indexOf('D')
    return i<0?null:(posts[i]+posts[i+1])/2
  }
  const deck=stair?[.14,3.34]:[.14]
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,cap:.179,wing:hip*.66,
    tint:stair?0x515f62:hip>.4?0x757568:0x726859}
  if(!hip)Object.assign(roof,{gable:'brick',local:true,lined:true})
  if(stair)roof.sweep=.17
  const rooms=stock.split('/').map(pair=>pair.split(' '))
  frames.set(use,{use,name,w,d,h,rise,roof,over,posts,bays:spans.length,front,rear,upper,
    entry:door(front),exit:door(rear),through:rear.includes('D'),rooms,levels:deck.length,deck,stair,
    prototype:'bamboo-ward/'+use})
}
// Unload under the broad bay. Wheel hoops and the paired shafts stay
// visible from the yard. The account desk overlooks the turn.
frame('wain','双辕卸担堂',[2.9,4,2.9],6,4.81,2.14,.58,.78,'RDR','BDR','cart yoke')
frame('rim','辋木间',[2.3,2.7,2.3],4.4,4.07,1.68,0,.59,'RDC','BWB','rims pegs')
frame('bind','捆脚棚',[1.91,2.88,1.91],4.2,3.68,1.32,.76,.54,'RDR','RDR','coils loads')
frame('rope','络头铺',[2.4,2.5],3.8,3.77,1.46,.34,.49,'CD','BW','belts -')
frame('keep','宿货楼',[3.55,2.7,3.55],6.2,7.22,2.32,0,.7,'WDB','CDW','loads -/book -',1,'WRW')
frame('chest','寄箧房',[2.1,2.44,2.1],4.1,3.82,1.63,0,.54,'BDW','WBW','chest tags')
// Split the long culms before shaving narrow splints. The open gallery
// keeps the unfinished panels in view from both sides of the work lane.
frame('poles','青筠料栈',[2.31,2.11,3.1,2.11,2.31],5.1,4.47,2.07,.23,.69,'BRDRB','WWBWW','canes canes')
frame('split','破竹棚',[2.35,2.6,2.35],4.52,3.96,1.51,.69,.6,'RDC','BDB','cleave canes')
frame('strip','刮篾间',[2.36,2.5],3.8,3.59,1.42,0,.51,'WD','BC','shave -')
frame('weave','晒编廊',[1.94,2.62,1.94],4.25,3.76,1.39,.53,.55,'RDR','RDW','panel mats')
frame('basket','提篮作',[2.56,2.32],3.76,3.58,1.49,.27,.5,'DC','WR','- baskets')
frame('shade','卷帘楼',[3.6,2.68,3.6],6.1,6.92,2.55,.64,.71,'BDR','WDW','- panel/- blinds',-1,'RRR')
frame('hamper','行笥铺',[2.14,2.54,2.14],4.23,3.98,1.76,0,.58,'CDW','WWB','baskets loads')
// Kitchens, shared tables, rented beds and the smaller household yards.
frame('steam','笼饼灶',[2.44,2.66,2.44],4.52,4.14,1.84,.39,.64,'CDC','BCW','steam rice')
frame('soup','汤面摊屋',[2.53,2.41],3.85,3.61,1.44,.55,.5,'DC','BC','- bowls')
frame('supper','长案食廊',[2.4,2.8,2.4],4.73,4.07,1.76,.18,.62,'CDR','WDW','bowls cups')
frame('guest','留客楼',[1.9,1.99,2.78,1.99,1.9],6.38,7.32,2.64,.73,.76,'WRDWB','WCBWB','cups -/bunk -',1,'WRRRW')
frame('cot','夹院客房',[2.11,2.45,2.11],4.09,3.91,1.69,0,.56,'WDW','BBW','bed chest')
frame('wash','盥洗棚',[2.41,2.4],3.84,3.47,1.33,.62,.48,'RD','RW','tubs -')
frame('home','巷尾小楼',[3.58,2.64,3.58],6,6.86,2.13,.26,.66,'WDC','BWC','- sew/- bed',-1,'WRW')
frame('light','灯笼门屋',[1.86,2.52,1.86],4,3.74,1.53,0,.52,'WDR','RDB','lamps shoes')
frame('quilt','补衾房',[2.15,2.48,2.15],4.32,3.89,1.52,.48,.55,'WDW','BWW','sew cloth')

export const bambooWardLots=[],bambooWardPaths=[],bambooWardWalls=[],bambooWardWalks=[]
export function bambooPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
function line(lines,kind,a,b,width){
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<.05)return
  const id='bamboo-ward/'+kind+'/'+a.join('/')+'/'+b.join('/')
  lines.push(Object.assign([...a,...b,...(width?[width]:[])],{id}))
}
function wall(x,z,a,b){
  line(bambooWardWalls,'wall',[x,z],[a,b])
}
// The first step either follows an old alley to its end, or starts at
// a previous walk's junction. Only the continuation gets new surfacing.
function lane(key,name,start,shoulder,...route){
  const points=[start]
  let junction=shoulder,width=1.6
  if(shoulder!==start)points.push(shoulder)
  function pave(b){
    line(bambooWardPaths,'path',junction,b,width)
    junction=b
  }
  for(const stop of route){
    if(typeof stop==='number'){width=stop;continue}
    if(typeof stop[0]==='number'){
      pave(stop)
      points.push(stop)
      continue
    }
    const [use,x,z,side=0]=stop
    const l={...frames.get(use),x,z,side,yaw:yawOf({side}),id:'bamboo-ward/'+key+'/'+x+'/'+z}
    bambooWardLots.push(l)
    const {entry,exit,d,w,rooms}=l,at=(u,v)=>bambooPoint(l,u,v)
    const front=at(entry,d/2+.96),mid=at(entry,0),prev=junction
    const look=i=>[...mid,...at((rooms[i][0]==='-'?1:-1)*(w/2-1.32),0),-.27,0,.94]
    pave(at(entry,d/2+.63))
    points.push(front,look(0))
    if(l.stair){
      const climb=westFlight(l).path.slice(0,-1).map(p=>at(...p))
      points.push(...climb,look(1),[...at(entry,2),...at(entry,17),-.21,0,1.25],...climb.reverse(),mid)
    }
    if(l.through){
      points.push(at(exit,-d/2-.96))
      junction=at(exit,-d/2-.63)
    }else{
      points.push(front,prev)
      junction=prev
    }
  }
  const stops=points.filter(([x,z],i)=>!i||Math.hypot(x-points[i-1][0],z-points[i-1][1])>.04)
  const path=stops.map((p,i)=>{
    if(p.length>2)return p
    const [a,b]=stops[i+1]??stops[i-1]
    return [...p,a,b,.04]
  })
  bambooWardWalks.push({id:'bamboo-ward/walk/'+key,name,district:'西南外城·竹行里',path,budget:200})
}
function branch(key,name,start,...route){lane(key,name,start,start,...route)}

// West. The old alley ends at (-2145.46,2351.69). The track widens only
// inside the receiving court. A second passage leads to the night store.
lane('turn','歇车院·看双辕车穿堂卸担',[-2147.6,2368],[-2146,2349],
  [-2149.8,2347],2.8,[-2149.8,2340],['wain',-2149.8,2335],[-2149.8,2328],
  1.65,['rim',-2150,2322],[-2156,2328],['rope',-2160,2334,2],[-2162,2328],
  ['keep',-2161.8,2320.5],[-2162,2314])
branch('store','宿货楼后·过捆脚棚入寄箧夹院',[-2162,2314],
  [-2155,2314],['chest',-2150.5,2312.8,3],[-2155,2306],
  ['bind',-2155,2300],[-2155,2294],['hamper',-2162.5,2294,1],
  ['cot',-2155,2288.5],[-2149,2294],['rope',-2143,2295.2,3])
branch('oven','脚夫巷·汤面摊边穿长案食廊',[-2155,2306],
  [-2164,2306],['soup',-2163,2301],[-2173,2306],['chest',-2173,2311.7,2],
  [-2183,2306],['supper',-2183,2312,2],[-2183,2318])
branch('linen','食廊西·补衾放箧到灯笼门',[-2183,2306],
  [-2194,2306],['quilt',-2194,2311,2],[-2203,2306],['wash',-2204,2299],
  [-2214,2304],[-2225.5,2304],['light',-2225.5,2310,2],[-2225.5,2316])
branch('bed','灯下夹院·客房与巷尾楼',[-2225.5,2316],
  [-2225.5,2324.5],['cot',-2230.25,2324.5,1],['home',-2214,2326.5,3],
  [-2225.5,2327],['wash',-2227,2332,2])
branch('shoe','西尽头·行笥与络头小铺',[-2225.5,2304],
  [-2230,2304],['basket',-2229.5,2295],[-2247.8,2303.5],['strip',-2248,2294.5],
  [-2259,2303.5],[-2268,2303.5],['rope',-2269,2313,2],[-2271,2303.5],['hamper',-2271,2299.5],
  [-2275,2303],['soup',-2281,2302,1])
wall(-2167,2300,-2167,2304)
wall(-2167,2308,-2167,2314)
wall(-2155.7,2318,-2155.7,2325)
wall(-2188,2316,-2188,2319)
wall(-2232,2315,-2232,2319)

// North. The only approach from the nine-metre street narrows between
// the old crowns. Keep the entire first stretch pedestrian.
lane('reed','竹行北口·穿晒编廊登卷帘楼',[-1726.5,2252],[-1726.5,2260],
  [-1726.5,2280],1.42,[-1726.5,2298],[-1726.5,2307],1.6,
  ['weave',-1726.5,2313,2],[-1726.5,2318],['shade',-1725.6,2322.6,2],[-1726.5,2329])
branch('east','卷帘楼东·看提篮与行笥',[-1726.5,2307],
  [-1717,2307],['basket',-1716,2303.5],['hamper',-1717,2314,2],
  [-1709,2307],['strip',-1708,2314,2],['rope',-1700,2308,3])
branch('split','顺篾巷·过破竹棚寻料栈',[-1726.5,2307],
  [-1735,2307],['strip',-1736.2,2300],['basket',-1734,2315,2],
  ['split',-1743,2307,1],[-1749,2307],['poles',-1748.5,2315.1,2],
  [-1759,2307],['hamper',-1760,2314,2],[-1771,2307])
branch('tea','竹行西·登留客楼看巷中晚炊',[-1771,2307],
  ['guest',-1771,2301],[-1781,2307],['steam',-1782,2301.5],
  ['soup',-1780,2312,2],[-1791,2307],['cot',-1791,2301],['quilt',-1790,2311.5,2])
wall(-1765,2310,-1765,2316)
wall(-1739.5,2310,-1739.5,2319)

// Central passage. Enter from the west tip of the existing diagonal
// alley. Two successive courtyards lead on to the southern cart shed.
lane('kitchen','折巷北院·汤面铺与长案食廊',[-1556,2364.25],[-1572,2362],
  [-1584,2362],['supper',-1584,2356],[-1584,2350],['soup',-1577,2349,3],
  ['steam',-1596,2346,1],[-1586,2346],['guest',-1586,2339])
branch('wheel','折巷南院·过捆脚棚看车辋',[-1584,2362],
  [-1584,2365],['bind',-1584,2370,2],[-1584,2377],['rim',-1596,2377,1],
  [-1584,2383],[-1584,2386],
  ['light',-1584,2391,2],[-1584,2396])
branch('loft','窄院·从盥洗棚登宿货楼',[-1584,2396],
  ['chest',-1590,2399,1],[-1586,2403],['wash',-1591,2408,1],
  [-1587,2411],[-1589,2419],[-1591,2422],
  ['keep',-1591.8,2428,2],[-1591,2434])
branch('shafts','宿货后院·从车下货到寄箧房',[-1591,2434],
  [-1586,2439.7],2.72,['wain',-1586,2446,2],[-1586,2452],1.6,
  ['chest',-1595,2452.6,1],['rope',-1579,2454,3])
branch('loads','卸担院东·看轮辋与行笥',[-1586,2439.7],
  [-1579.4,2439.7],[-1579.4,2441.6],[-1575,2441.6],['rim',-1575,2436.9],[-1566,2441.6],['hamper',-1566,2437])
wall(-1588.7,2385,-1588.7,2394)
wall(-1599,2430,-1599,2434)

// East. Two old dead ends now reach the same lane on either side of the
// curtain workshop, with a private washing court to the south.
lane('guest','东巷西口·留客楼前的食宿院',[-1423.4,2475],[-1421.5,2458],
  [-1421.5,2449],[-1432,2449],['guest',-1432,2440],['cot',-1432,2455,2],
  [-1443,2449],['steam',-1443,2438],['soup',-1442,2455,2])
branch('shade','东巷·穿帘楼与灯笼门入盥洗院',[-1421.5,2449],
  [-1412,2449],['basket',-1411,2442],['quilt',-1412,2455,2],
  [-1402,2449],['hamper',-1403,2442.5],['shade',-1402,2456,2],[-1402,2462],
  ['light',-1402,2467,2],[-1402,2472],['wash',-1405,2478,2])
branch('canes','东巷·过晒编廊看青筠料栈',[-1402,2449],
  [-1392,2449],['strip',-1393,2455,2],['weave',-1387,2449,3],
  [-1377.25,2449.9],['poles',-1377.25,2444.8],[-1363.8,2450.2],['rope',-1365,2446],
  [-1359,2449])
lane('night','东巷东口·灯笼门后入客房',[-1331.6,2420],[-1335,2436],
  [-1339,2439],['light',-1339,2444,2],[-1339,2449],['cot',-1339,2455,2],
  [-1349,2449],['hamper',-1349,2443.5],[-1359,2449])
wall(-1425.5,2435,-1425.5,2445)
wall(-1448.5,2451,-1448.5,2458)
wall(-1407,2463,-1407,2471)
export function bambooWardDaylight(field){
  for(const l of bambooWardLots){
    const [c,s]=facing(l)
    for(const sign of [1,-1]){
      const row=sign>0?l.front:l.rear
      for(let i=0;i<row.length;i++){
        if(!'DCR'.includes(row[i]))continue
        const u=(l.posts[i]+l.posts[i+1])/2
        field.opening(...bambooPoint(l,u,sign*l.d/2),sign*c,sign*s,
          l.posts[i+1]-l.posts[i]-.28,-l.w/2-sign*u,l.w/2-sign*u)
      }
    }
  }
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
for(const l of bambooWardLots){
  const {x,z,side,roof:{hw,hd}}=l
  reserve(x,z,(side%2?hd:hw)+.21,(side%2?hw:hd)+.21)
  if(l.use==='wain'){
    const [a,b]=bambooPoint(l,0,l.d/2+1)
    reserve(a,b,side%2?1.15:hw,side%2?hw:1.15)
  }
}
for(const [x,z,a,b,width=.64] of [...bambooWardPaths,...bambooWardWalls]){
  const n=Math.ceil(Math.hypot(a-x,b-z)/2),r=width/2+.18
  for(let i=0;i<n;i++)reserve(x+(a-x)*(i+.5)/n,z+(b-z)*(i+.5)/n,Math.abs(x-a)/(2*n)+r,Math.abs(z-b)/(2*n)+r)
}
export function bambooWardClearing(x,z){
  return cells.get(Math.floor(x/32)*1024+Math.floor(z/32))?.some(([a,b,w,d])=>
    Math.abs(x-a)<w&&Math.abs(z-b)<d)??false
}
