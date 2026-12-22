// Ordinary street alignments, in metres along each original survey axis.
// Each range starts and ends on the survey. Intermediate numbers locate
// the *stations* where builders can favour the higher of two nearby sites.
// Keep the ceremonial axis, protected walks, bridge landings and gates.
// These are design decisions on the game floodplain, not historical fixes.
import {lineIndex} from './lineIndex.js'
import {surveyLevels,plainDatum} from './relief.js'
import {roadAxes,extensionAxes,crossings,portals,distance,nearWater,contains,circuit} from './survey.js'
import gardens from './garden-sites.json' with {type:'json'}
import {addressKey} from './trades.js'

const meridians={
  '-1100':[[745,927,1080,1310,1570,1907,2140,2460]],
  850:[[705,808,931],[1218,1386,1515],[1990,2200,2450,2690]],
  '-900':[[-4980,-4610,-4210,-4030,-3760,-3470,-3050],[-2510,-2365,-2250],[-2030,-1615,-1350,-1033,-820]],
  '-400':[[-4890,-4460,-4070,-3810,-3520,-3180,-2890,-2540,-2290],[-1190,-1030,-852,-652]],
  400:[[-4780,-4510,-4010,-3660,-3350,-2920,-2750,-2450,-2240],[-1200,-987,-657]],
  1100:[[-4740,-4270,-3910,-3490,-3050,-2880,-2640,-2420]],
  '-1260':[[-2060,-1870,-1590,-1360,-1080,-720,-423]],
  1260:[[-2130,-1995,-1760,-1530],[-1180,-925,-677,-542],[92,310,555]],
  '-2600':[[-3220,-2860,-2460,-2210,-1890,-1530,-1045,-732,-379],[148,445,883,1160,1497,1710,2020,2250]],
  '-2180':[[-3220,-3020,-2640,-2400,-2090,-1780,-1460,-1120,-770,-420],[666,815,943,1205,1390,1660]],
  '-1800':[[-3220,-2840,-2560,-2210,-1920,-1565,-1170,-971,-685,-370],[212,474,803,1020,1380,1570,1880,2250]],
  1800:[[-3220,-2940,-2670,-2470,-2120,-1880,-1520,-1050,-812,-565,-320],[550,817,1035,1350,1570,1880,2050,2250]],
  2200:[[-3220,-3020,-2680,-2350,-1980,-1695,-1420,-986,-722,-355],[562,944,1160,1400,1520]],
  2580:[[-3220,-2870,-2480,-2230,-1940,-1620,-1170,-934,-665,-300],[590,805,1170,1380,1700,1970,2250]],
  '-2100':[[-2870,-2650,-2420]],
  0:[[-3220,-2910,-2680,-2420]],1400:[[-3220,-3020,-2610,-2420]],2100:[[-3220,-2940,-2700,-2420]],
  '-1460':[[1515,1660,1890,2250]],'-495':[[1140,1360,1510,1805,2070,2250]],
  505:[[1140,1425,1600,1814],[2070,2175,2250]],1450:[[1140,1320,1605,1870]]
}
const parallels={
  19:[[-3540,-3250,-3060,-2710,-2440,-2090],[-1390,-1010,-788,-592]],
  '-105':[[-3490,-3150,-2900,-2610,-2210],[-1380,-1080,-886,-642]],
  '-171':[[-3460,-3090,-2800,-2510,-2240,-2060]],
  '-19':[[628,890,1130,1390],[1860,2070,2360,2680,2890,3250]],
  '-114':[[606,834,1120,1370],[1920,2260,2520,2930,3260]],
  '-584':[[-1260,-987,-657],[622,794,943]],
  501:[[-1260,-983,-655],[607,814,1090,1260]],
  '-2130':[[-1080,-850,-543],[517,772,1020,1260]],
  '-800':[[-1260,-980,-726,-486],[484,830,1070,1260]],
  '-1250':[[-2600,-2390,-2040,-1800],[-1260,-1000,-722,-400],[400,660,924],[1800,2150,2380,2580]],
  '-3220':[[-2600,-2370,-1980,-1620,-1260,-980,-660,-333,130,470,840,1060,1320,1720,2020,2310,2580]],
  '-2730':[[-2600,-2310,-1930,-1530],[-522,-236,68,320,664,856,1090,1480,1810,2230,2580]],
  '-2420':[[-2600,-2170,-1750,-1390],[-1070,-886,-735,-486,-160,116,446,906,1280,1550,1940,2220,2580]],
  '-2280':[[-2600,-2250,-1890,-1510],[-1040,-808,-448,-38,253,630,860,1270,1610,1910,2350,2580]],
  1140:[[-2600,-2220,-2010,-1630],[-1195,-851,-517,-198,-92],[138,457,740],[1330,1740,2050,2290,2580]],
  1620:[[-2600,-2300,-2030,-1615,-1340,-1080,-817],[-400,-200,-110],[130,420,643],[1084,1220,1390,1720,1920,2083],[2380,2480,2580]],
  1900:[[-1960,-1650,-1400,-1170,-901,-661,-424,-200,-112],[115,250,348],[942,1120,1340,1690,1870]],
  2250:[[-2600,-2230,-1980,-1750,-1330,-967,-740,-425,-136],[136,386,752,1110,1380,1805,2050,2300,2580]],
  '-425':[[-2600,-2260,-2020,-1800],[1800,2020,2310,2580]],
  710:[[-2600,-2210,-1995,-1800],[1800,2110,2370,2580]],
  1260:[[-2600,-2450,-2190,-1800],[1800,2050,2370,2580]]
}

// A connecting street that ends on another must keep that exact junction.
// X crossings are free to slide along both alignments.
function trace(base,datum){
  const [x,z,u,v,w]=base,vertical=x===u
  const origin=vertical?x:z,start=vertical?z:x,end=vertical?v:u
  const ranges=(vertical?meridians:parallels)[origin]?.filter(a=>a[0]>=Math.min(start,end)&&a.at(-1)<=Math.max(start,end))
  if(!ranges?.length)return [base]
  const xy=(t,y)=>vertical?[origin+y,t]:[t,origin+y]
  const stations=new Map([[start,0],[end,0]])
  for(const range of ranges)range.forEach((t,i)=>stations.set(t,i&&i<range.length-1?null:0))
  for(const [a,b,c,d] of roadAxes)for(const [p,q] of [[a,b],[c,d]]){
    if(distance(p,q,base)<.001)stations.set(vertical?q:p,0)
  }
  for(const [p,q,width,depth] of crossings){
    if(distance(p,q,base)>.001)continue
    const centre=vertical?q:p,span=(vertical?depth:width)*.5+32
    for(const k of stations.keys())if(Math.abs(k-centre)<span)stations.set(k,0)
    for(const k of [centre-span,centre+span])if((k-start)*(k-end)<0)stations.set(k,0)
  }
  const keys=[...stations.keys()].sort((a,b)=>a-b)
  const points=[]
  for(const [n,k] of keys.entries()){
    let y=stations.get(k)
    if(y===null){
      const reach=Math.min(k-keys[n-1],keys[n+1]-k)
      const cap=Math.min(origin===-2130?17:37,reach*.118)
      // A single 20 m grid cell is a poor guide for a whole block. Compare
      // three cross sections on each side, with extra weight at the bend.
      const level=d=>datum(...xy(k,d))*.5+(datum(...xy(k-42,d))+datum(...xy(k+42,d)))*.25
      const delta=level(cap)-level(-cap)
      const bias=(addressKey(...xy(k,0))%1024)/1024
      y=Math.sign(delta)*cap*(.67+.17*bias+.16*Math.min(1,Math.abs(delta)*12))
      if(cap<5||nearWater(...xy(k,y)))y=0
    }
    if(!y&&points.length>1&&points.at(-1)[1]===0&&points.at(-2)[1]===0)points.pop()
    points.push([k,y])
  }
  // Ease sharp changes with a short diagonal instead of a sawtooth apex.
  const path=[]
  for(const [n,[t,y]] of points.entries()){
    if(y&&n&&n+1<points.length){
      const [a,b]=points[n-1],[c,d]=points[n+1]
      const l=(y-b)/(t-a),r=(d-y)/(c-t),run=Math.min(26,(t-a)*.23,(c-t)*.23)
      if(Math.abs(l-r)>.106){
        path.push(xy(t-run,y-l*run),xy(t+run,y+r*run))
        continue
      }
    }
    path.push(xy(t,y))
  }
  if(start>end)path.reverse()
  return path.slice(1).map((p,n)=>[...path[n],...p,w])
}

// Long blocks drift towards the higher shoulder. Preserve straight
// approaches at surveyed junctions, water crossings and gate houses.
const walks=[[-2180,-1290],[1800,-2570],[400,-2835],[505,1778],[-495,1646],
  [1450,2083],[-2100,-3073],[1032,-1397],[2200,1900]]
const anchors=[...roadAxes.flatMap(l=>[l.slice(0,2),l.slice(2,4)]),
  ...crossings,...portals.map(p=>[p.x,p.z])]
function meander(line){
  const [x,z,a,b,w]=line,len=Math.hypot(a-x,b-z)
  if(len<265||distance(0,-50,line)<640||distance(0,-1750,line)<525||
    walks.some(([u,v])=>distance(u,v,line)<180)||
    anchors.some(([u,v])=>distance(u,v,line)<45&&Math.min(Math.hypot(u-x,v-z),Math.hypot(u-a,v-b))>.001))return [line]
  const dx=(a-x)/len,dz=(b-z)/len
  const point=(t,d)=>[x+t*dx-d*dz,z+t*dz+d*dx]
  const seed=addressKey(x,z)%1024/1024
  const peak=.36+seed*.28,cap=Math.min(32,len*(.041+.026*seed))
  const side=plainDatum(...point(len*peak,cap))>plainDatum(...point(len*peak,-cap))?1:-1
  const n=Math.max(5,Math.ceil(len/86)),legs=[]
  let prev=[x,z]
  for(let i=1;i<=n;i++){
    const t=i/n,f=t<peak?t/peak:(1-t)/(1-peak)
    const next=i===n?[a,b]:point(len*t,side*cap*f*f*(3-2*f))
    const u=next[0]-prev[0],v=next[1]-prev[1]
    for(let k=0;k<=1;k+=4/Math.hypot(u,v)){
      if(nearWater(prev[0]+u*k,prev[1]+v*k))return [line]
    }
    legs.push([...prev,...next,w])
    prev=next
  }
  for(const [,,,u,v,r,s] of gardens){
    if(distance(u,v,line)>cap+45)continue
    if(legs.some(l=>distance(u,v,l)<Math.hypot(r,s)+w/2+1))return [line]
  }
  return legs
}

export const courses=new Map()
function layoutStreets(){
  const datum=surveyLevels()
  return roadAxes.map(base=>{
    const legs=extensionAxes.includes(base)?trace(base,datum).flatMap(meander):[base]
    const street={base,legs,length:0,openings:[]}
    for(const line of legs){
      const [x,z,u,v]=line,len=Math.hypot(u-x,v-z)
      courses.set(line,{street,offset:street.length,len})
      street.length+=len
    }
    return street
  })
}
export const streets=layoutStreets()
export const roads=streets.flatMap(s=>s.legs)
export const extensions=streets.slice(-extensionAxes.length).flatMap(s=>s.legs)

export const nearbyRoads=lineIndex(roads)

// Give a meeting of streets one generous corner. The opposite shop line
// holds close to the road. Use arc length so the flare survives a bend.
export const junctions=[]
const near=(k,len)=>k>=-1e-7&&k<=len+1e-7
for(const l of extensions){
  const [x,z,u,v,width]=l,first=courses.get(l)
  if(first.street.base[0]!==first.street.base[2]||width<8||!x&&!u)continue
  const c=(u-x)/first.len,s=(v-z)/first.len
  for(const r of extensions){
    const second=courses.get(r)
    if(second.street.base[1]!==second.street.base[3]||r[4]<8||
      first.street.legs.length+second.street.legs.length===2)continue
    const [a,b,h,k]=r,m=(h-a)/second.len,n=(k-b)/second.len
    const det=c*n-s*m
    const p=((a-x)*n-(b-z)*m)/det,q=((a-x)*s-(b-z)*c)/det
    if(!near(p,first.len)||!near(q,second.len))continue
    const cx=x+c*p,cz=z+s*p
    if(!contains(circuit,cx,cz)||Math.abs(cx)<570&&cz>-2220&&cz<800||
      junctions.some(t=>Math.hypot(cx-t.x,cz-t.z)<12))continue
    const key=addressKey(cx,cz)
    const corner=(info,t,side,scale)=>{
      const d=info.offset+t
      const direction=d<32?1:d>info.street.length-32?-1:key&1?1:-1
      info.street.openings.push({at:d+direction*9,side,radius:18+(key>>>6)%17,
        spread:scale*(1.65+(key>>>12)%16*.1)})
      return direction
    }
    const side=key&2?1:-1,turn=corner(first,p,side,1)
    // For the perpendicular street, face the same corner.
    const sign=-Math.sign(det)
    const next=second.offset+q
    const direction=next<32?1:next>second.street.length-32?-1:-side*sign
    if(direction!==-side*sign)first.street.openings.at(-1).side=-direction*sign
    second.street.openings.push({at:next+direction*9,side:turn*sign,radius:17+(key>>>19)%13,
      spread:.92+(key>>>15)%10*.11})
    junctions.push({x:cx,z:cz})
  }
}
export function flare(info,t,side){
  if(!info)return 0
  let extra=0
  for(const j of info.street.openings){
    if(j.side!==side)continue
    const r=(info.offset+t-j.at)/j.radius
    if(Math.abs(r)<1)extra=Math.max(extra,j.spread*(1-r*r)**2)
  }
  return extra
}

// One orientation per streamed group keeps halls, thresholds and rear
// wings in the same frame in the near geometry and the packed skyline.
export function streetBearing(x,z){
  let angle=0,total=0
  for(const line of nearbyRoads(x,z)){
    const [a,b,u,v]=line,dx=u-a,dz=v-b
    const {len,street}=courses.get(line)
    const gap=distance(x,z,line)
    if(gap>92)continue
    const vertical=street.base[0]===street.base[2]
    const weight=(94-gap)**2*Math.min(1,len/95)
    angle+=weight*Math.atan(vertical?-dx/dz:dz/dx)
    total+=weight
  }
  return total&&Math.abs(angle/total)>.008?angle/total:0
}

// Interpolate each threshold on the actual polyline in the local parcel
// frame. Run the frontage allocator just once even if there is a bend or
// a short transition inside the page.
export function localFronts(lanes,frame){
  const rows=[],used=new Set()
  for(const l of lanes){
    const {street}=courses.get(l)
    if(used.has(street))continue
    used.add(street)
    const [x,z,a,b,w]=street.base,vertical=x===a
    if(!vertical&&z!==b)continue
    if(!frame.axis&&street.legs.length===1&&!street.openings.length){
      rows.push(l)
      continue
    }
    const pieces=[]
    for(const line of street.legs){
      const [u,v]=frame.local(line[0],line[1]),[p,q]=frame.local(line[2],line[3])
      const info=courses.get(line)
      const t=vertical?v:u,h=vertical?q:p
      const y=vertical?u:v,r=vertical?p:q
      pieces.push({t,h,y,r,info})
    }
    const start=pieces[0].t,end=pieces.at(-1).h
    const row=vertical?[x,start,x,end,w]:[start,z,end,z,w]
    row.atStation=(k,sign)=>{
      const part=pieces.find(o=>(k-o.t)*(k-o.h)<=0)
      if(!part)return null
      const {t,h,y,r,info}=part,ratio=(k-t)/(h-t)
      const side=(vertical?-1:1)*Math.sign(h-t)*sign
      return {cross:y+(r-y)*ratio,extra:flare(info,info.len*ratio,side),
        skew:Math.abs((r-y)/(h-t))}
    }
    rows.push(row)
  }
  return rows
}
