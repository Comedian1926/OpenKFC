import {lakeLoop} from './jinmingPlan.js'
import {riverCourse} from './floodplain.js'
// North is -Z. Layout informed by 故宫学刊 2008, figs. 2, 3 and 38.
// Coordinates are gameplay metres, registered to the old Royal Street.
import {cross,innerAxis,flank} from './courtPlan.js'
import {rainbow} from './bridgeMarket.js'
import {axis,courtOffset,circuit,bounds,inner,palace} from './scale.js'
export {circuit,bounds,inner,palace}

export const surveyCircuit=[[-237,-385],[310,-286],[246,258],[-310,162]]
const oldInner=[[-131,-222],[131,-222],[131,106],[-131,106]]
// Fixed survey keeps the seeded address book stable when the imperial precinct changes.
export const surveyPalace=[[-49,-191],[49,-191],[49,-106],[-49,-106]]
const oldPalace=[[-68,-196],[68,-196],[68,-106],[-68,-106]]
export const lake={x:-4000,z:-28,w:24,d:32}
const oldChannels=[
  ['汴河',14,[[-950,-147],[-470,-93],[-301,-68],[-252,-68],[-219,-41],[-173,-41],[-149,-4],[-140,0],[140,0],[156,5],[174,37],[217,37],[224,64],[224,139],[236,171],[273,171],[292,199],[343,199],[464,264],[930,383]]],
  ['五丈河',5,[[-231,-810],[-206,-406],[-206,-358],[-144,-315],[-66,-286],[118,-286],[174,-262],[210,-208],[292,-185],[680,-155]]],
  ['金水河',3.5,[[-750,-324],[-303,-271],[-214,-262],[-155,-251],[-113,-242],[-100,-232],[-100,-216],[-80,-204],[-31,-202]]],
  ['蔡河',5,[[-65,760],[-85,218],[-85,170],[-99,143],[-94,132],[-75,126],[72,126],[86,134],[86,152],[62,184],[62,289],[102,770]]]
]
// Keep local embankments and extend the waterways outside the ground clip.
export const channelAxes=[
  ['汴河',14,[[-5800,-83],[-3900,-83],[-3100,-62],[-980,-62],[-470,-76],...oldChannels[0][2].slice(2,-1),[930,383],[5800,585]]],
  ['五丈河',5,[[-660,-5800],[-660,-750],[-206,-406],...oldChannels[1][2].slice(2),[5800,-155]]],
  ['金水河',3.5,[[-5800,-324],...oldChannels[2][2]]],
  ['蔡河',5,[[-85,5800],...oldChannels[3][2].slice(1,-1),[62,5800]]]
]
export const channels=channelAxes.map(riverCourse)
export const surveyRoads=[
  [0,-132,0,355,14],[-441,19,0,19,8],[0,-19,438,-19,8],
  [-449,-171,-145,-171,8],[-452,-105,-59,-105,8],[58,-114,446,-114,8],
  [-169,-473,-169,-110,8],[34,-467,34,-196,9],[93,-472,93,-96,9],[227,-483,227,-101,8],
  [-141,355,-141,146,8],[-141,146,-82,116,7],[82,106,113,163,8],[113,163,113,354,8],
  [-195,-316,-195,149,7],[195,-231,195,233,7],
  [-230,-236,139,-236,7],[-121,-151,-49,-151,8],[49,-151,121,-151,8],
  [-244,52,-144,52,6],[138,101,204,101,6],[-279,153,143,153,6],
  [-82,106,-82,122,8],[82,106,82,121,8],[-122,-211,126,-211,6],[-77,-211,-77,-114,7],[316,149,316,273,7],
  [-77,-329,-77,-108,6],[0,-191,0,-211,6],[93,-115,93,-101,8]
]
const coreRoads=surveyRoads.map(([x,z,a,b,w])=>{
  if(z===-151&&b===z)return [x===49?68:x,z,a===-49?-68:a,b,w]
  if(x===58&&z===-114)return [74,z,a,b,w]
  if(x===34&&b===-196)return [x,z,a,-202,w]
  if(x===0&&z===-191)return [0,-196,a,b,w]
  if(x===-452&&z===-105)return [x,z,-77,b,w]
  return [x,z,a,b,w]
})
// Small canals have short flat crossings. The Bian has independent arched decks.
// Continue the radial streets through their corresponding portals. The four
// peripheral avenues and shorter cross streets leave the old market intact.
export const extensionAxes=[
  [0,355,0,4100,14],[0,-132,0,axis.宣德门,14],[innerAxis,palace[0][1],innerAxis,-2130,10],
  ...[-1100,850].map(x=>[x,501,x,4100,10]),
  ...[-900,-400,400,1100].map(x=>[x,x===1100?-2420:-584,x,-5530,10]),
  ...[[19,-441],[-105,-452]].map(([z,x])=>[x,z,-4800,z,8]),
  [-449,-171,-1260,-171,8],[-1800,-171,-4800,-171,8],[438,-19,4750,-19,8],[446,-114,4700,-114,8],[1500,19.5,1100,19.5,6],
  [-1500,-19.5,-1100,-19.5,6],
  ...[-525,-405,402,527].map(x=>[x,-584,x,501,7]),
  ...[-584,-465,501].map(z=>[-1260,z,1260,z,8]),[-1260,334,527,334,8],
  [-525,-315,-315,-315,6],[227,-362,527,-362,6],
  [-525,153,-272,153,7],[316,149,527,149,7],[316,273,316,501,7],
  [-302,153,-302,501,6],[-141,268,113,268,6],
  [-400,courtOffset+cross,-285,courtOffset+cross,8],[285,courtOffset+cross,400,courtOffset+cross,8],
  [-1260,-2130,1260,-2130,9],[-1260,-800,1260,-800,7],
  ...[-1260,1260].map(x=>[x,-2130,x,555,8]),
  [-1260,555,1260,555,8],[-1260,-1250,-400,-1250,7],[400,-1250,1260,-1250,7],
  ...[-3220,-2730,-2280,-2420,1140,1620,1900,2250].map(z=>[-2600,z,2580,z,9]),
  ...[-2600,-2180,-1800,1800,2200,2580].map(x=>[x,-3220,x,2250,9]),
  ...[-1250,-425,710,1260].flatMap(z=>[[-2600,z,-1800,z,8],[1800,z,2580,z,8]]),
  ...[-2100,-1340,0,1400,2100].map(x=>[x,-3220,x,-2420,8]),
  ...[-1460,-495,505,1450].map(x=>[x,1140,x,2250,8])
]
export const roadAxes=[...coreRoads,...extensionAxes]
export const crossings=[
  [0,126,15,15],[-86,153,26,6],[80,153,34,6],[-66,126,6,15],[54,126,6,15],
  [-169,-332,9,22],[34,-286,10,16],[93,-286,10,16],[227,-203,9,19],
  [-195,-259,8,15],[-169,-254,9,15],[-92,-211,23,6],[-77,-204,8,13],[-105,-236,24,6],
  [-77,-289,7,17],[195,-227,7,22],[184,-236,24,6],
  [lake.x,-6,6,26]
]
// Local Z at the channel centre varies across oblique decks. Keep the
// approach corners open for traffic following either bank.
export const crossingRails=new Map()
// Adjacent perpendicular decks share a level turning apron. Both sets of
// rails and both ramps stop before the other road enters the deck.
for(const site of crossings){
  const [x,z,w,d]=site,alongX=w>d
  let run=Math.max(w,d)/2
  for(const [a,b,aw,ad] of crossings){
    if(alongX===(aw>ad)||Math.abs(x-a)>=(w+aw)/2||Math.abs(z-b)>=(d+ad)/2)continue
    run=Math.min(run,(alongX?Math.abs(x-a)-aw/2:Math.abs(z-b)-ad/2)-.15)
  }
  if(run<Math.max(w,d)/2)crossingRails.set(site,{skew:0,length:2*run})
}
// Project each canal's width onto the street direction, with dry abutments.
for(const [x,z,a,b,w] of extensionAxes){
  const vertical=x===a
  for(const [,r,path] of channels)for(let i=1;i<path.length;i++){
    const [u,v]=path[i-1],[j,k]=path[i],dx=j-u,dz=k-v
    const t=vertical?(x-u)/dx:(z-v)/dz
    if(!(t>=0&&t<1))continue
    const px=u+t*dx,pz=v+t*dz
    if((vertical?(pz-z)*(pz-b):(px-x)*(px-a))>0)continue
    const span=2*r*Math.hypot(dx,dz)/Math.abs(vertical?dx:dz)+w*Math.abs(vertical?dz/dx:dx/dz)+4
    const site=[px,pz,vertical?w:span,vertical?span:w]
    crossings.push(site)
    const skew=vertical?dz/dx:-dx/dz
    crossingRails.set(site,{skew,length:span-w*Math.abs(skew)-2})
  }
}
export const bridges=[
  {x:0,z:0,width:9,run:18,rise:4.2,name:'州桥'},
  ...[-82,82].map(x=>({x,z:0,width:6.5,run:16,rise:2.7})),
  {x:-195,z:-41,width:8,run:17,rise:3.1,name:'金梁桥'},
  {x:195,z:37,width:8,run:17,rise:3.2,name:'下土桥'},
  {x:316,z:199,width:9,run:18,rise:4.2,name:'东埠桥'},
  rainbow
]
export function contains(poly,x,z){
  let odd=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const p=poly[i],q=poly[j],b=p[1],d=q[1]
    if((b>z)===(d>z))continue
    const a=p[0],c=q[0]
    if(x<a+(z-b)*(c-a)/(d-b))odd=!odd
  }
  return odd
}
export function distance(x,z,[a,b,c,d]){
  const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  return Math.hypot(x-a-u*t,z-b-v*t)
}
const norm=(x,z)=>[x/Math.hypot(x,z),z/Math.hypot(x,z)]
const waterShapes=lines=>lines.map(([name,w,path])=>{
  const sections=path.map(([x,z],i)=>{
    const [a,b]=path[i-1]||path[i],[c,d]=path[i+1]||path[i]
    const [u,v]=i?norm(b-z,x-a):norm(z-d,c-x)
    const [s,t]=i<path.length-1?norm(z-d,c-x):[u,v]
    const k=w/(1+u*s+v*t),dx=(u+s)*k,dz=(v+t)*k
    return [[x-dx,z-dz],[x+dx,z+dz]]
  })
  return {name,w,path,sections,polygon:[...sections.map(p=>p[0]),...sections.map(p=>p[1]).reverse()]}
})
export const waters=waterShapes(channels)
export const surveyHoles=waterShapes(oldChannels).map(w=>w.polygon)
const pond=Array.from({length:60},(_,i)=>{
  const a=Math.PI*i/30
  return [lake.x+lake.w*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.6,lake.z+lake.d*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.6]
})
export const routingHoles=[...waterShapes(channelAxes).map(w=>w.polygon),pond]
export const parcelHoles=[...waters.map(w=>w.polygon),pond]
export const holes=[...waters.map(w=>w.polygon),lakeLoop]
export function parcelWater(x,z){
  if(x< -3750&&x> -4320&&z>=-60&&z<=4)return contains(pond,x,z)
  return nearWater(x,z)
}
// Each dry parcel used to ray-test every edge of all four channels and the
// lake for each attempted lot. Keep only edges in the queried 128 m strip.
// Test each polygon separately so overlapping water still counts as wet.
const strips=new Map()
for(const poly of holes){
  const groups=new Map()
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j]
    if(b===d)continue
    const end=Math.floor(Math.max(b,d)/128)
    for(let k=Math.floor(Math.min(b,d)/128);k<=end;k++){
      if(!groups.has(k)){
        const group={west:Infinity,east:-Infinity,edges:[]}
        if(!strips.has(k))strips.set(k,[])
        strips.get(k).push(group)
        groups.set(k,group)
      }
      const g=groups.get(k)
      g.west=Math.min(g.west,a,c)
      g.east=Math.max(g.east,a,c)
      g.edges.push(a,b,c-a,d,d-b)
    }
  }
}
export function nearWater(x,z){
  const candidates=strips.get(Math.floor(z/128))
  if(!candidates)return false
  for(const g of candidates){
    if(x<g.west||x>g.east)continue
    const e=g.edges
    let odd=false
    for(let i=0;i<e.length;i+=5)
      if((e[i+1]>z)!==(e[i+3]>z)&&x<e[i]+(z-e[i+1])*e[i+2]/e[i+4])odd=!odd
    if(odd)return true
  }
  return false
}
export const onCrossing=(x,z)=>crossings.some(([a,b,w,d])=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2)
  ||(Math.abs(x-lake.x)<10&&Math.abs(z-lake.z)<10)
// Each row is clockwise from the north. Land gates use the x or z coordinate
// along that edge. Water gates are cut by intersection with the river axes.
const entrances=[
  [[-169,'卫州门'],[34,'新酸枣门'],[93,'新封丘门'],[227,'陈桥门']],
  [[-114,'新曹门'],[-19,'新宋门']],
  [[-141,'戴楼门'],[0,'南薰门'],[113,'陈州门']],
  [[-171,'固子门'],[-105,'万胜门'],[19,'顺天门']],
  [[-77,'天波门'],[34,'景龙门'],[93,'旧封丘门']],
  [[-114,'旧曹门'],[-19.5,'旧宋门'],[19.5,'角门']],
  [[-82,'崇明门'],[0,'朱雀门'],[82,'保康门']],
  [[-105,'梁门'],[-19.5,'角门'],[19.5,'旧郑门']],
  [[0,'拱宸门']],[[-151,'东华门']],[[30,'左掖门'],[0,'宣德门'],[-30,'右掖门']],[[-151,'西华门']]
]
const riverGates=[['西水门','东水门'],['永顺水门','东北水门'],['西北水门'],['广利水门','普济水门']]
const gates=[
  [[-900,'卫州门'],[-400,'新酸枣门'],[400,'新封丘门'],[1100,'陈桥门']],
  entrances[1],[[-1100,'戴楼门'],[0,'南薰门'],[850,'陈州门']],entrances[3],
  [[-900,'天波门'],[-400,'景龙门'],[400,'旧封丘门']],entrances[5],
  [[-1100,'崇明门'],[0,'朱雀门'],[850,'保康门']],entrances[7],
  [[innerAxis,'拱宸门']],[[courtOffset+cross,'东华门']],entrances[10],[[courtOffset+cross,'西华门']]
]
const makeWalls=(boundary,sideGate,outer=circuit,rivers=channelAxes)=>[outer,outer===circuit?inner:oldInner,boundary].flatMap((polygon,ring)=>polygon.map(([x,z],edge)=>{
  const [a,b]=polygon[(edge+1)%4],len=Math.hypot(a-x,b-z)
  const u=(a-x)/len,v=(b-z)/len, yaw=Math.atan2(-v,u)
  const portals=[]
  const point=k=>[x+u*k,z+v*k]
  function add(k,name,w,water=false){
    const [cx,cz]=point(k)
    portals.push({x:cx,z:cz,k,name,w,water,ring,edge,yaw})
  }
  for(const [pos,name] of (outer===circuit?gates:entrances)[ring*4+edge])
    add(edge%2?(pos-z)/v:((name.endsWith('掖门')?Math.sign(pos)*sideGate:pos)-x)/u,name,name.endsWith('掖门')?8:name==='角门'?6:/旧[宋郑]/.test(name)?7:name==='宣德门'?24:11)
  rivers.forEach(([,r,path],i)=>{
    for(let j=1;j<path.length;j++){
      const [p,q]=path[j-1],[l,m]=path[j],dx=l-p,dz=m-q
      const dot=dz*u-dx*v
      if(Math.abs(dot)<.0001)continue
      const k=((p-x)*dz-(q-z)*dx)/dot,t=((p-x)*v-(q-z)*u)/dot
      if(k<=0||k>=len||t<0||t>=1)continue
      const name=ring===1?(i===2?'金水门':i===0?(x<0?'上水门':'下水门'):riverGates[i][i===3?Number(p>0):Number(edge===1)]):riverGates[i][i===3?Number(p>0):Number(edge===1)]
      add(k,name,Math.min(39,2*r*Math.hypot(dx,dz)/Math.abs(dot)+2),true)
    }
  })
  portals.sort((a,b)=>a.k-b.k)
  return {x,z,len,u,v,yaw,point,ring,edge,portals}
}))
export const surveyWalls=makeWalls(surveyPalace,30,surveyCircuit,oldChannels)
export const assetWalls=makeWalls(oldPalace,42,surveyCircuit,oldChannels)
export const walls=makeWalls(palace,flank)
export const portals=walls.flatMap(w=>w.portals)

// Blender wall segments include a projecting tower on alternating long spans.
export function wallCuts(lines){
  const cuts=[]
  for(const {portals,len,ring} of lines){
    let left=0
    for(const {k,w} of [...portals,{k:len,w:0}]){
      const run=k-w/2-left,n=Math.ceil(run/42)
      for(let i=0;i<n;i++)cuts.push({ring,width:run/n,tower:ring!==2&&run/n>27&&i%2===0})
      left=k+w/2
    }
  }
  return cuts
}
