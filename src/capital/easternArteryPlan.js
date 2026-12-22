import {streets} from './course.js'
import {facing,yawOf} from './bearing.js'
import {westResidencesLots,westPoint,westFlight} from './westResidencesPlan.js'

// The two gate streets bend independently. Only their approach to the
// inner gates still follows the old map at -19 and -114.
const axes=[-19,-114].map(z=>streets.find(r=>r.base[0]>400&&r.base[2]>4000&&r.base[1]===z).legs)
function street(n,x){
  const [a,b,u,v]=axes[n].find(([a,,u])=>x>=a&&x<=u)
  return [x,b+(v-b)*(x-a)/(u-a)]
}
const song=x=>street(0,x),cao=x=>street(1,x)
export const easternArteryLots=[],easternArteryPaths=[],easternArteryWalls=[],easternArteryWalks=[]

// Retain the original kit keys for the guest rooms, lofts and workrooms.
// The new shops have matched doorways across the middle (or end) bay.
const frames=new Map(westResidencesLots.map(l=>[l.use,l]))
function passage(use,name,spans,d,h,rise,hip,front,rear,goods){
  const w=spans.reduce((a,b)=>a+b),posts=[-w/2],over=w<6?.51:.62
  for(const span of spans)posts.push(posts.at(-1)+span)
  const j=front.indexOf('D'),entry=(posts[j]+posts[j+1])/2
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*.66,tint:hip?0x59686a:0x7a766c}
  if(!hip)Object.assign(roof,{gable:'brick',local:true,lined:true})
  frames.set(use,{use,name,prototype:'eastern-artery/'+use,w,d,h,rise,roof,over,posts,bays:spans.length,
    front,rear,entry,exit:entry,through:true,stair:0,levels:1,deck:[.14],rooms:[goods]})
}
passage('ticket','寄物过厅',[2.42,2.44],3.74,3.62,1.44,0,'CD','WD',['tags'])
passage('gear','行具作',[2.44,2.59],4.24,3.89,1.52,.36,'DR','DW',[,'belts'])
passage('tea','歇脚茶棚',[2.13,2.54,2.13],4.36,4.02,1.67,.8,'RDC','WDR',['cups','bench'])
passage('rice','米行斗厅',[2.45,2.7,2.45],4.64,4.33,2.04,0,'CDW','BDR',['scale','bin'])
passage('cloth','裁衣铺',[2.45,2.85,2.45],4.18,4.14,1.95,.49,'WDC','WDW',['sew','cloth'])
passage('porter','歇担长厅',[2.59,1.92,3.1,1.92,2.59],5.3,4.75,2.16,.66,'WRDRC','BWDWB',['poles','sacks'])

function line(list,id,p,q,width){
  if(Math.hypot(p[0]-q[0],p[1]-q[1])<.05)return
  const edge=[...p,...q]
  edge.id='eastern-artery/'+id+'/'+edge.join('/')
  if(width)edge.push(width)
  list.push(edge)
}
function wall(x,z,a,b){line(easternArteryWalls,'wall',[x,z],[a,b])}

// Author each cut in walking order. The first and last marks are on the
// original street. A minus sign enters from the yard, through the back.
// The approach stops at the existing verge and the step of each doorway.
const cuts=new Map()
function court(key,name,start,...steps){
  const end=steps.pop(),points=[start]
  function add(p){
    const [x,z]=p
    if(points.at(-1)[0]!==x||points.at(-1)[1]!==z)points.push(p)
  }
  function pave(a,b){
    let p=a,q=b
    if(p===start||q===end){
      const len=Math.hypot(q[0]-p[0],q[1]-p[1])
      // The two flared street corners share the old turning apron.
      const verge=q===end&&(key==='corner'||key==='west')?7.7:key==='west'?5.8:5.25
      const trim=([x,z],[u,v])=>[x+(u-x)*verge/len,z+(v-z)*verge/len]
      if(len<=verge+.2)return
      if(p===start)p=trim(p,q)
      else q=trim(q,p)
    }
    line(easternArteryPaths,'path',p,q,1.56)
  }
  let prev=start
  for(const step of steps){
    if(typeof step[0]==='number'){
      pave(prev,step)
      prev=step
      add(step)
      continue
    }
    const [code,x,z,side=0]=step,back=code.startsWith('-'),use=back?code.slice(1):code
    const l={...frames.get(use),x,z,side,yaw:yawOf({side}),id:'eastern-artery/'+key+'/'+x+'/'+z}
    easternArteryLots.push(l)
    const {entry,exit,d,rooms,through}=l,at=(u,v)=>westPoint(l,u,v)
    const lip=sign=>at(sign>0?entry:exit,sign*(d/2+.63))
    const outside=sign=>at(sign>0?entry:exit,sign*(d/2+1))
    const from=back?-1:1,to=through?-from:from
    pave(prev,lip(from))
    const turn=prev
    prev=through?lip(to):turn
    add(outside(from))
    if(back&&entry!==exit)add(at(exit,0))
    const mid=at(entry,0),focus=at((rooms[0][0]?-1:1)*(l.w/2-1.32),0)
    add([...mid,...focus,-.23,0,.67])
    if(l.stair){
      const climb=westFlight(l).path.map(p=>at(...p))
      for(const p of climb.slice(0,-1))add(p)
      add([...mid,...focus,-.3,0,1])
      for(const p of climb.reverse().slice(1))add(p)
      add(mid)
    }
    if(!back&&through&&entry!==exit)add(at(exit,0))
    add(outside(to))
    if(!through)add(turn)
  }
  pave(prev,end)
  add(end)
  cuts.set(key,{name,points})
}

// The inner gate approach. Leave the old street shops and the trees in
// the middle of the block in place, returning by the adjoining doorway.
court('bedding','宋门南街·歇脚茶与客房',song(1641),
  ['tea',1641,-10,2],[1641,-5],[1645.5,-5],['guest',1646,-.8,2],[1650,-5],song(1650))
court('twine','宋门南街·绳铺后的里寝',song(1675),
  ['gear',1673.705,-10,2],[1675,-5],['sleep',1673.77,-.5,2],[1683,-5],
  ['rack',1684,-10],[1695,-5],['-court',1695,-10,2],song(1695))
court('porter','宋门北街·歇担院入账',song(1706),
  ['porter',1706,-28],[1706,-33],[1718.175,-33],['-ledger',1719,-28],song(1717.35))
court('needle','绣楼南巷与裁衣铺',song(1721),
  ['cloth',1721,-10,2],[1721,-5],['loft',1721,0,2],[1730,-5],['-tea',1730,-10,2],song(1730))
court('corner','醋坊对街·从寄物铺绕回十字街',song(1812),
  ['ticket',1813.21,-9,2],[1812,-4],[1800,-4])
court('kitchen','东巷米行与炊房',song(1838),
  ['rice',1838,-10,2],[1838,-5],['cook',1838,0,2],[1845,-5],song(1845))
court('chest','东柜后巷穿门厅',song(1880),
  ['ticket',1878.79,-29],[1880,-32.4],[1888,-32.6],[1892,-35.3],[1897,-35.5],['-court',1897,-31.6],song(1897))

// The northern bend of Songmen Street. Turn just inside the shop backs.
court('portage','宋门折街·歇担换带',song(1935),
  ['gear',1936.295,-36],[1935,-41],[1945,-42],['-tea',1945,-37],song(1945))
court('scales','宋门折街·寄存巷',song(1958),
  ['ticket',1956.79,-37.7],[1958,-41],[1964,-41.3],song(1964))
court('cloth','绢行院·楼上看布',song(1979),
  ['cloth',1979,-40.5],[1979,-46],[1981.875,-46],['loft',1982.5,-51,0],[1991,-46],
  ['-gear',1992.295,-42],song(1991))
court('inn','从门厅进院，经茶棚出街',song(2011),
  ['court',2011,-44],[2011,-48],[2023,-49],['-tea',2023,-45],song(2023))
court('slips','东折街·会账楼与米行',song(2034),
  ['rice',2034,-46.5],[2034,-51],[2045.825,-53],['-ledger',2046.65,-48],song(2045))
court('belts','南巷过寄物厅',song(2069),
  ['ticket',2070.21,-33.5,2],[2069,-29.5],[2074,-30.5],song(2074))

// Narrow waist between the two streets. Cut all the way through to the
// other street. Stagger doorways to leave a short transverse yard.
court('pass','从宋门北铺穿抵曹门街',song(2112),
  ['tea',2112,-56],[2112,-60],[2122,-60],['-ticket',2123.21,-67,2],cao(2122))
court('grain','曹门弯·米栈后堂',cao(2038),
  ['court',2038,-81,2],[2038,-77],[2028,-77],['-rice',2028,-83,2],cao(2028))
court('hemp','曹门弯·米栈与歇担院',cao(2006),
  ['porter',2006,-87,2],[2006,-82],[1995,-82],['-gear',1993.705,-90,2],cao(1995))
court('divide','曹门横巷转入宋门茶棚',cao(2154),
  ['gear',2152.705,-69.5,2],[2154,-65.5],[2163,-65.5],['-tea',2163,-61.8],song(2163))
court('loom','南街绢行与络丝作',song(2130),
  ['cloth',2130,-41,2],[2130,-36],[2140,-37],['weft',2140,-41.75],[2149,-37.6],
  ['-court',2149,-42.5,2],song(2149))
court('west','十字街西·穿赁屋出侧巷',song(2190.175),
  ['lease',2188.9,-66],[2190.175,-72],[2200,-72])
court('east','十字街东·从糖糕铺旁穿巷', [2200,-67.7],
  [2210,-67.7],['-ticket',2208.79,-63.5],song(2210))
court('cuts','糖糕铺东·茶棚与寄物厅',cao(2238),
  ['tea',2238,-74,2],[2238,-69],[2247,-69],['-ticket',2245.79,-63],song(2247))

// Outer side of the crossing. A longer rear lane serves the south row.
court('rice','南街粮栈·米行与磨坊',song(2291),
  ['rice',2291,-41,2],[2291,-36],[2305,-36],['mill',2305,-31,2],[2314,-36],
  ['-ledger',2313.175,-40.5,2],song(2314.825))
court('pack','从南行具铺到北寄物过厅',song(2321),
  ['gear',2322.295,-58],[2321,-62],[2319,-69],['-ticket',2319.71,-75,2],cao(2318.5))
court('knot','曹门街南·系带双铺',cao(2303),
  ['ticket',2304.21,-75.5,2],[2303,-70.5],[2296,-70.5],['-gear',2294.705,-75.5,2],cao(2296))
court('thread','曹门北街·衣铺与寄物厅',cao(2320),
  ['cloth',2320,-93],[2320,-98],[2329,-98],['-ticket',2327.79,-93],cao(2329))
court('double','两街夹院·过歇担厅登会账楼',cao(2378),
  ['porter',2378,-74.5,2],[2378,-68],[2376,-68],['-ledger',2377.65,-59.5],song(2376))
court('kettle','茶棚后巷进炊房',song(2365),
  ['tea',2365,-40.5,2],[2365,-35],[2374,-35],['cook',2374,-40],
  [2383,-35],['-rice',2383,-40.5,2],song(2383))
court('bales','南街长巷·过栈进赁屋',song(2394),
  ['bale',2394,-41.5,2],[2394,-37.8],[2404,-38],['-lease',2405.275,-42.5,2],song(2404))
court('bend','曲巷西口·脚店寄衣',song(2443),
  ['cloth',2443,-64],[2443,-69],[2455,-69],['-court',2455,-75.5,2],cao(2455))
court('bundle','驿厨西·由寄物厅入宋门街',cao(2483),
  ['ticket',2484.21,-76,2],[2483,-72],[2481,-72],['-gear',2482.295,-68.5],song(2481))
court('porters','从门厅入米栈',song(2480.5),
  ['court',2480.5,-50,2],[2480.5,-45],[2489,-45],['-rice',2489,-50.5,2],song(2489))

// Keep the horse market and the whole crossing unbuilt. Resume the street
// where the old porters' route ends on the east side of the exchange.
court('relay','换乘院东·茶棚与行具铺',song(2696),
  ['tea',2696,-51],[2696,-56],[2706,-56],['-gear',2707.295,-51],song(2706))
court('straw','南街寄存院',song(2700),
  ['ticket',2701.21,-33.5,2],[2700,-29],[2696.7,-30],song(2696.7))
court('mantle','东街南巷·穿茶棚',song(2756),
  ['tea',2756,-33,2],[2756,-28],[2762,-30],song(2762))

// Along the Cao gate road, before the first canal bridge.
court('reed','曹门前街·穿门厅入衣铺',cao(1656),
  ['court',1656,-105,2],[1656,-101],[1667,-101],['-cloth',1667,-105.5,2],cao(1667))
court('landing','曹门北巷·米行后进与邸舍',cao(1689),
  ['rice',1689,-123],[1689,-128],[1695.5,-128],['guest',1695,-134],
  [1701,-128],['-ticket',1699.79,-123],cao(1701))
court('baskets','浆洗院前街·穿柜入茶棚',cao(1871),
  ['ticket',1869.79,-122.5],[1871,-126.5],[1880,-126.5],['-tea',1880,-123],cao(1880))
court('shuttle','浆洗院东·织户夹巷',cao(1891),
  ['cloth',1891,-123],[1891,-128],[1899,-128],cao(1899))
court('clerk','窖屋南街·茶棚',cao(2159),
  ['tea',2160,-87],[2160,-91],[2169,-91],cao(2169))

// The two small infill sites abreast of the horse market are reached
// from different roads. Keep the mounted approach and tether posts clear.
court('horses','驿厨东巷入寄存过厅',cao(2513),
  ['ticket',2511.79,-93],[2513,-96.5],[2522,-96.5],cao(2522))
court('riders','马市南口·入茶棚转寄存院',[2580,-10],
  ['tea',2589,-10,3],[2594,-10],[2594,-.29],['-ticket',2589,-1.5,3],[2580,-.29])
court('loads','候行廊背巷接宋门街',song(2634.21),
  ['ticket',2633,-62],[2634.21,-66],[2637,-68],[2637,-60],song(2637))
court('tram','曹门东街·客楼与长厅',cao(2729),
  ['court',2729,-95,2],[2729,-89],[2732.5,-89],['guest',2733,-84,2],
  [2747,-89],['-porter',2747,-95,2],cao(2747))
court('book','东街曲巷·会账楼出米行',cao(2833),
  ['ledger',2834.65,-100.7],[2833.825,-106],[2846,-105],['-rice',2846,-99],cao(2846))
court('innkeeper','东行茶棚与行具铺',cao(2842),
  ['tea',2842,-80,2],[2842,-76],[2855,-75],['-gear',2853.705,-78.5,2],cao(2855))
court('eastbend','东弯寄衣巷',song(2850.71),
  ['ticket',2849.5,-50],[2850.71,-54],[2857,-54],song(2857))

// Link neighbouring courts by the existing streets only. Split long legs
// before the guide's per-leg timeout. No duplicate paving on these links.
function walk(keys,...via){
  const points=[],yards=keys.split(' ')
  for(const [i,key] of yards.entries()){
    const cut=cuts.get(key)
    if(i)for(const p of [...(via[i-1]??[]),cut.points[0]]){
      const [x,z]=points.at(-1),n=Math.ceil(Math.hypot(p[0]-x,p[1]-z)/24)
      for(let k=1;k<n;k++)points.push([x+(p[0]-x)*k/n,z+(p[1]-z)*k/n])
      if(n)points.push(p)
    }
    points.push(...cut.points.slice(i?1:0))
  }
  const path=points.map((p,i)=>{
    if(p.length>2)return p
    const [x,z]=points[i+1]??points[i-1]
    return [...p,x,z,.04]
  })
  const name=cuts.get(yards[0]).name
  easternArteryWalks.push({id:'eastern-artery/walk/'+yards[0],name,district:'曹门街与宋门街',yards,path,budget:180})
}
walk('bedding twine')
walk('porter needle')
walk('corner kitchen chest',[song(1800)],[song(1860)])
walk('portage scales cloth')
walk('inn slips belts')
walk('pass clerk divide')
walk('loom west east')
walk('cuts rice')
walk('pack knot thread')
walk('double kettle bales')
walk('bend bundle porters')
walk('reed landing')
walk('baskets shuttle')
walk('grain hemp')
walk('horses riders',[cao(2580)])
walk('loads straw relay',[song(2680)])
walk('mantle eastbend')
walk('tram')
walk('book innkeeper')

wall(1691,-4,1691,0)
wall(1977,-47,1977,-55)
wall(2011,-49.7,2016,-49.7)
wall(2157,-45,2157,-38)
wall(2291,-34,2299,-34)
wall(2371,-70,2371,-64)
wall(2385,-70,2385,-61)
wall(2449,-68,2449,-62)
wall(2493,-46,2493,-41)
wall(2691,-57.55,2709,-57.55)
wall(2739.8,-88,2739.8,-84)
export function easternArteryDaylight(field){
  for(const l of easternArteryLots){
    const [c,s]=facing(l)
    for(const sign of [1,-1]){
      const row=sign>0?l.front:l.rear
      for(let i=0;i<row.length;i++){
        if(!'DCR'.includes(row[i]))continue
        const u=(l.posts[i]+l.posts[i+1])/2
        field.opening(...westPoint(l,u,sign*l.d/2),sign*c,sign*s,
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
for(const {x,z,side,roof:{hw,hd}} of easternArteryLots)
  reserve(x,z,(side%2?hd:hw)+.21,(side%2?hw:hd)+.21)
for(const [x,z,a,b,width=.64] of [...easternArteryPaths,...easternArteryWalls]){
  const n=Math.ceil(Math.hypot(a-x,b-z)/2),r=width/2+.18
  for(let i=0;i<n;i++)reserve(x+(a-x)*(i+.5)/n,z+(b-z)*(i+.5)/n,Math.abs(x-a)/(2*n)+r,Math.abs(z-b)/(2*n)+r)
}
export function easternArteryClearing(x,z){
  return cells.get(Math.floor(x/32)*1024+Math.floor(z/32))?.some(([a,b,w,d])=>
    Math.abs(x-a)<w&&Math.abs(z-b)<d)??false
}
