import {facing,yawOf} from './bearing.js'

// One entry per timber frame, not per sign or address. Bay widths run
// left to right as seen from the street, including on the rear elevation.
// D passage, C serving sill, W lattice, B plaster, R balustrade.
const types={}
function frame(use,name,spans,d,h,rise,hip,over,front,rear,stock,stair=0,upper=''){
  const w=spans.reduce((a,b)=>a+b,0),posts=[-w/2]
  for(const span of spans)posts.push(posts.at(-1)+span)
  const door=row=>{
    const i=row.indexOf('D')
    return i<0?null:(posts[i]+posts[i+1])/2
  }
  const deck=stair?[.14,3.34]:[.14]
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*.66,
    tint:stair?0x546469:hip>.4?0x7a7d73:0x756d62}
  if(!hip)Object.assign(roof,{gable:'brick',local:true,lined:true})
  if(stair)roof.sweep=.17
  const rooms=stock.split('/').map(pair=>{
    const row=[]
    pair.split(' ').forEach((v,i)=>{if(v!=='-')row[i]=v})
    return row
  })
  types[use]={use,name,w,d,h,rise,roof,over,posts,bays:spans.length,front,rear,upper,
    entry:door(front),exit:door(rear),through:rear.includes('D'),rooms,levels:deck.length,deck,stair,
    prototype:'west-residences/'+use}
}
frame('weigh','过秤行',[2.55,2.7,2.7,2.45],5.4,4.63,2.17,0,.65,'CDWW','BWDW','weights sacks')
frame('bale','转运行',[2.35,3.3,2.35],4.75,4.32,1.85,.52,.64,'CDR','WDB','bales tags')
frame('ledger','会账楼',[2.45,2.85,1.85,2.25],6.2,7.16,2.54,.72,.71,'CDWB','WDBB','slips/seals',1,'WRRW')
frame('guest','邸舍',[3.3,2.8,2.3],6,6.93,2.24,0,.62,'BDW','BBW','- cups/- bed',-1,'WRW')
frame('loft','绣楼',[2.1,2.55,3.35],5.9,6.76,2.12,.37,.61,'WDW','WBB','sew/bed',1,'RRW')
frame('court','门厅',[1.95,2.72,1.93],4.1,3.84,1.74,.75,.54,'WDR','BDW','bench chest')
frame('lease','赁屋',[2.55,3.15],4.2,3.53,1.5,0,.51,'WD','BD','chest')
frame('sleep','里寝',[3.04,2.46],4.55,3.71,1.75,.26,.52,'DW','BW','- bed')
frame('cook','炊房',[1.84,2.48,1.88],4,3.92,1.37,.2,.54,'CDW','BWB','pot jars')
frame('weft','络丝作',[2.54,2.54,2.42],4.52,4.17,1.85,0,.56,'WDC','BBW','wheel cloth')
frame('hemp','理麻棚',[2.28,2.72],3.8,3.58,1.21,.43,.5,'DC','DR','- hemp')
frame('rack','绳铺',[2.78,2.22],3.72,3.44,1.32,0,.5,'DC','WB','- coils')
frame('tea','茶寮',[2.3,2.48,2.22],4.3,3.91,1.67,.84,.61,'RDC','WRW','cups bench')
frame('mill','磨坊',[2.32,2.66,2.22],4.56,4.12,1.68,.33,.58,'CDW','WBB','rice bin')

export const westResidencesLots=[],westResidencesPaths=[],westResidencesWalls=[],westResidencesWalks=[]
export function westPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}

// The wall run climbs first. The embroidery loft turns above the front
// windows to leave the back wall free for the entry to the upper room.
export function westFlight(l){
  const a=l.w/2,s=l.stair
  const outer=s*(a-.99),inner=s*(a-2.55)
  const dir=l.use==='loft'?-1:1,landing=dir*2
  return {outer,inner,half:1.16,width:1.56,landing,dir,
    path:[[l.entry,landing],[outer,landing],[outer,-landing],[inner,-landing],[inner,landing],[l.entry,landing],[l.entry,0]]}
}
function line(lines,key,p,q,width){
  if(Math.hypot(p[0]-q[0],p[1]-q[1])<.05)return
  const id='west-residences/'+key+'/'+p.join('/')+'/'+q.join('/')
  if(!lines.some(l=>l.id===id))lines.push(Object.assign([...p,...q,...(width?[width]:[])],{id}))
}
function wall(...points){
  for(let i=1;i<points.length;i++)line(westResidencesWalls,'wall',points[i-1],points[i])
}
function aisle(a,b){line(westResidencesPaths,'lane',a,b,1.42)}

// The marks are on the existing towpath. No new paving on these stretches.
// A branch is entered from its first mark and retraced on the ground after
// the last visit. A bare point between houses turns the path in the court.
function tour(key,name,...branches){
  const path=[]
  for(const [street,...stops] of branches){
    path.push(street)
    let prev,back=[]
    for(const stop of stops){
      if(typeof stop[0]==='number'){
        if(prev)aisle(prev,stop)
        prev=stop
        path.push(stop)
        back.push(stop)
        continue
      }
      const [use,x,z,side=2]=stop
      const l={...types[use],x,z,side,yaw:yawOf({side}),id:'west-residences/'+key+'/'+x+'/'+z}
      westResidencesLots.push(l)
      const at=(u,v)=>westPoint(l,u,v),{entry,exit,d,stair}=l
      const front=at(entry,d/2+.91),mid=at(entry,0)
      if(prev)aisle(prev,at(entry,d/2+.61))
      const focus=at((l.rooms[0][0]?-1:1)*(l.w/2-1.32),0)
      path.push(front,[...mid,...focus,-.23,0,.76])
      back.push(front,mid)
      if(stair){
        const climb=westFlight(l).path.map(p=>at(...p))
        path.push(...climb.slice(0,-1),[...mid,...focus,-.32,0,.87],...climb.reverse().slice(1),mid)
      }
      if(exit==null){prev=null;continue}
      if(exit!==entry){
        const turn=at(exit,0)
        path.push(turn)
        back.push(turn)
      }
      const rear=at(exit,-d/2-.91)
      path.push(rear)
      back.push(rear)
      prev=at(exit,-d/2-.61)
    }
    path.push(...back.reverse().slice(1),street)
  }
  const points=path.filter(([x,z],i)=>!i||x!==path[i-1][0]||z!==path[i-1][1])
  const route=points.map((p,i)=>{
    if(p.length>2)return p
    const [a,b]=points[i+1]??points[i-1]
    return [...p,a,b,.04]
  })
  westResidencesWalks.push({id:'west-residences/walk/'+key,name,district:'金水河西街',path:route,budget:180})
}

// West bend. Approach the leases down the existing spur between the
// willows. The lane turns west in the first court and east at the next.
tour('willow','柳湾河街·麻棚后院与绣楼',
  [[-2815,-296],[-2815,-291],['hemp',-2815,-287],['sleep',-2814,-278]],
  [[-2807,-298]],[[-2776,-303.6]],[[-2746,-309]],[[-2743,-293],[-2743,-290],[-2743,-288],[-2754,-288],[-2764,-288],['loft',-2764,-282]],
  [[-2743,-293],[-2743,-290],[-2743,-288],[-2754,-288],['cook',-2754,-282]],
  [[-2743,-293],[-2743,-290],['lease',-2744,-283],['sleep',-2744,-273]],
  [[-2743,-293],[-2743,-290],[-2743,-288],[-2736,-288],['rack',-2736,-282]])
wall([-2759,-287],[-2759,-278])
wall([-2749.5,-287],[-2749.5,-277])

tour('reed','东折巷·理麻穿屋到茶寮',
  [[-2711,-312],[-2711,-308.6],['lease',-2711.95,-305],['sleep',-2711.9,-295]],
  [[-2707,-313],[-2707.5,-309],[-2707.5,-294],[-2706,-293],[-2699.275,-293],['lease',-2698,-289],['tea',-2697,-276]],
  [[-2667,-316],[-2667,-312],['hemp',-2666.5,-308],['rack',-2666.5,-298]])


// Western bridge street. The narrow east shoulder opens up on the far
// side of the cross street. Keep the kitchen row short at the old trees.
tour('west-bridge','西桥南口·夹巷两院与赁屋',
  [[-2600,-293],[-2610.5,-293],['court',-2614,-293,1],['guest',-2623,-293,1]],
  [[-2600,-278],[-2593,-278],['sleep',-2589,-278,3]],
  [[-2600,-267],[-2593,-267],['cook',-2589,-267,3]],
  [[-2600,-257],[-2593,-257],['tea',-2589,-257,3]])
wall([-2619,-299],[-2619,-295.3])
wall([-2619,-290.8],[-2619,-288])

tour('cross','西桥北街·穿谷行登邸舍',
  [[-2600,-371],[-2593,-371],['rack',-2589,-371,3]],
  [[-2600,-379],[-2591.94,-382.23],['sleep',-2588.68,-381,3]],
  [[-2600,-425]],[[-2602,-439],[-2594,-439],['mill',-2588,-439,3]],
  [[-2604,-451],[-2594,-451],['guest',-2588,-451,3]],
  [[-2606,-462],[-2594,-462],['weft',-2589,-462,3]])

// The next courtyards share a long landing lane along the south bank.
tour('reel','南纤巷·赁屋穿棚到绳铺',
  [[-2540,-316],[-2540,-312],['lease',-2540,-307],['hemp',-2540,-298],['rack',-2540,-290]],
  [[-2532,-315]])
tour('freight','金水河南·穿过秤行登会账楼',
  [[-2464,-308],[-2464,-303],['court',-2464.5,-299],['ledger',-2464,-286]],
  [[-2454,-306],[-2454,-301.8],['weigh',-2453,-297],[-2454.4,-291],['weft',-2453.35,-285]],
  [[-2444,-304],[-2444,-300],['court',-2442.5,-296],['loft',-2443.5,-285.5]],
  [[-2435,-303],[-2435,-299],['lease',-2435,-295],['cook',-2435,-285]])
wall([-2458.2,-293],[-2458.2,-282])
wall([-2448.61,-293],[-2448.61,-289.8])
wall([-2439,-292.6],[-2439,-290])
wall([-2467,-281.4],[-2432,-281.4])
tour('almond','河湾南街·茶寮磨坊过绣户',
  [[-2400,-300]],[[-2397,-299],[-2397,-295],['tea',-2397,-291]],
  [[-2387,-299],[-2387,-295],['mill',-2387,-291]],
  [[-2377,-300],[-2377,-296],['loft',-2377,-291.5]],
  [[-2366,-301],[-2366,-296],['cook',-2366,-291]],
  [[-2354,-302],[-2354,-296],['weft',-2354,-291]])

tour('cloth','布行里·看打包穿楼到绳铺',
  [[-2317,-307],[-2317,-303],['bale',-2317,-299],['loft',-2317,-291]],
  [[-2307,-309],[-2307,-305],['lease',-2307,-300],['sleep',-2307,-291]],
  [[-2304,-309]],[[-2289,-312]],[[-2276,-313],[-2276,-309],['ledger',-2276,-304],
    ['court',-2276,-295],[-2276,-290],[-2271,-289],['rack',-2269,-282]])
wall([-2311.8,-302],[-2311.8,-288])
wall([-2281.9,-303],[-2281.9,-290])

tour('bridge','中桥东市·穿货行入楼院',
  [[-2168,-316],[-2168,-312],['weigh',-2168,-308],['loft',-2168,-299]],
  [[-2158,-316],[-2158,-312],['court',-2158,-308],['guest',-2158,-299]],
  [[-2150,-316],[-2150,-312],['lease',-2149.5,-308],['hemp',-2149.5,-299],[-2149,-291],['rack',-2139,-290,3]])
wall([-2162,-304],[-2162,-303])
wall([-2153.5,-312],[-2153.5,-303])
wall([-2173,-294.6],[-2154,-294.6])

tour('north','中桥北巷·门厅后磨坊',
  [[-2180,-375],[-2173,-375],['guest',-2169,-375,3]],
  [[-2180,-332]],[[-2156,-332],[-2156,-336],['court',-2156,-340,0],['mill',-2156,-350,0]])

// Turn at the old southern spur. The long alley skirts the willow crowns.
tour('thread','河街东口·丝铺与茶座',
  [[-2110,-317]],[[-2109,-309],[-2106,-309],['rack',-2103,-309,3]],
  [[-2108,-293],[-2105,-289],[-2091,-289],['weft',-2091,-297,0]],
  [[-2108,-293],[-2105,-289],[-2091,-289],[-2082,-289],['tea',-2082,-297,0]],
  [[-2108,-293],[-2105,-289],[-2091,-289],[-2082,-289],[-2075,-289.4],['cook',-2075,-286]])
tour('granary','米巷·过三重门会账寄宿',
  [[-1982,-329]],[[-1985,-295],[-1988,-295],['bale',-1993,-295,1],['court',-2002,-295,1],
    ['ledger',-2012,-295,1],[-2017,-294],['guest',-2026,-295,1]],
  [[-1985,-295],[-1989,-288.8],[-2027,-288.8],['mill',-2026,-281]])
wall([-2001,-301],[-2019,-301])
wall([-1998,-290.4],[-2007,-290.4])
tour('bin','东仓后巷·穿麻棚寻赁户',
  [[-1985,-295],[-1989,-288.8],[-2027,-288.8],[-2033,-288.8],[-2034,-295],['hemp',-2040,-295,1],['sleep',-2046,-295,1]],
  [[-1985,-295],[-1989,-288.8],[-2027,-288.8],[-2033,-288.8],['cook',-2034.4,-281]])
tour('jar','南岸垂柳·麻棚穿厅与后厨',
  [[-1943,-325],[-1943,-320],[-1943,-312],['court',-1946,-306],['hemp',-1946,-296],['cook',-1946,-286]])

tour('eaves','东桥西侧·行栈三进转后楼',
  [[-1880,-318],[-1880,-314],['bale',-1880,-309],['court',-1880,-300],
    ['ledger',-1880,-290],['sleep',-1880,-281]],
  [[-1871,-317],[-1871,-313],['lease',-1871,-308],['cook',-1871,-298]])
wall([-1875,-313],[-1875,-302])
wall([-1885.8,-306],[-1885.8,-288])

tour('east','东桥横巷·夹街邸舍与磨坊',
  [[-1800,-291],[-1807,-291],['court',-1811,-292,1],['guest',-1820,-292,1]],
  [[-1800,-316]],[[-1825,-316]],[[-1851,-316]],[[-1851,-292],[-1848,-292],['lease',-1844,-292,3],['mill',-1835,-292,3]],
  [[-1851,-292],[-1854,-292],['tea',-1859,-290,1]])
wall([-1814,-298],[-1827,-298])
wall([-1830,-287],[-1844,-287])

tour('cart','东桥北横街·穿行四院到里寝',
  [[-1800,-431],[-1793,-431],['court',-1789,-431,3],['bale',-1780,-431,3],
    ['hemp',-1771,-431,3],['sleep',-1763,-431,3]])
wall([-1792,-425.9],[-1771,-425.9])

export function westResidencesDaylight(field,lots=westResidencesLots){
  for(const l of lots){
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
for(const {x,z,side,roof:{hw,hd}} of westResidencesLots)
  reserve(x,z,(side%2?hd:hw)+.21,(side%2?hw:hd)+.21)
for(const [x,z,a,b,width=.64] of [...westResidencesPaths,...westResidencesWalls]){
  const n=Math.ceil(Math.hypot(a-x,b-z)/2),r=width/2+.18
  for(let i=0;i<n;i++)reserve(x+(a-x)*(i+.5)/n,z+(b-z)*(i+.5)/n,Math.abs(x-a)/(2*n)+r,Math.abs(z-b)/(2*n)+r)
}
export function westResidencesClearing(x,z){
  return cells.get(Math.floor(x/32)*1024+Math.floor(z/32))?.some(([a,b,w,d])=>
    Math.abs(x-a)<w&&Math.abs(z-b)<d)??false
}

// Join the tours along surviving public streets, including the two bridge
// crossings. These waypoints never write a path into the terrain plan.
const links=[
  [[-2746,-309]],
  [[-2600,-316]],
  [],
  [[-2600,-425],[-2600,-316]],
  [[-2491,-312]],
  [[-2441,-303]],
  [[-2339,-303]],
  [[-2240,-316]],
  [[-2180,-316]],
  [[-2180,-332],[-2180,-316],[-2120,-316]],
  [[-2110,-317],[-2076,-320],[-2032,-326]],
  [],
  [[-1982,-329]],
  [[-1904,-320]],
  [[-1860,-316],[-1800,-316]],
  [[-1851,-316],[-1800,-316]]
]
for(const [i,via] of links.entries()){
  const path=westResidencesWalks[i].path,end=westResidencesWalks[i+1].path[0]
  for(const [x,z] of [...via,end]){
    const prev=path.at(-1)
    if(x===prev[0]&&z===prev[1])continue
    prev[2]=x
    prev[3]=z
    // The controller times out one leg after 15 seconds.
    const n=Math.ceil(Math.hypot(x-prev[0],z-prev[1])/30)
    for(let j=1;j<=n;j++)path.push([prev[0]+(x-prev[0])*j/n,prev[1]+(z-prev[1])*j/n,x,z,.03])
  }
}
