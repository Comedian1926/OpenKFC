import {waters} from './survey.js'

// Width along the bank, projection from the coping and Chinese atlas name.
// The apron overlaps dry stone by 60 cm. Trees have no built footprint.
export const eastTowTypes={
  sling:[15,4.8,'麻包吊栈'],poles:[12,3.3,'篙材排架'],jars:[10,3.7,'封瓮转运台'],
  rest:[9,3.5,'纤夫歇席'],lines:[7,2.9,'盘缆系船台'],draw:[6,3.92,'桔槔水阶'],
  willow:[0,0,'岸柳']
}

// Fixed pins on vacant reaches. Leave the three bridge approaches, loaded
// barges and old willow runs intact. Opposite banks trade the longer pauses.
const north={
  sling:[1616,1983,2281,2639,2909],
  poles:[1641,2021,2320,2540,2746,3057],
  jars:[1717,2117,2417,2879],
  rest:[1885,2155,2461,2777],
  lines:[1870,2038,2223,2363,2607,3012],
  draw:[1691,1961,2251,2496,2854,3144],
  willow:[1588,1596,1709,1898,2008,2127,2134,2299,2336,2343,2399,2442,2450,2527,2619,2627,2735,2761,2768,2894,3019,3026]
}
const south={
  sling:[1666,2073,2318,2492,3024],
  poles:[1719,1880,2289,2440,2771,3140],
  jars:[1609,1969,2153,2611,2907],
  rest:[1746,2016,2425,2745,3051],
  lines:[1590,1899,2037,2270,2451,2641,2877,2971],
  draw:[1697,1989,2337,2509,2762,2924],
  willow:[1620,1685,1867,1891,1959,2004,2029,2052,2060,2085,2144,2299,2307,2390,2397,2460,2473,2623,2631,2650,2657,2735,2756,2889,2897,3004,3012,3038]
}

const {sections}=waters.find(o=>o.name==='汴河')
function site(side,station,kind){
  // Use each mitred face separately. Local +Z points into the river and
  // local +X follows the current on the north and opposes it on the south.
  const i=sections.findIndex(p=>p[side][0]>=station)
  const [a,b]=sections[i-1][side],[c,d]=sections[i][side]
  const length=Math.hypot(c-a,d-b)*(side?-1:1)
  const u=(c-a)/length,v=(d-b)/length,x=station,z=b+(x-a)*v/u
  const point=(s,t)=>[x+u*s-v*t,z+v*s+u*t]
  const [width,reach,title]=eastTowTypes[kind]
  return {id:'east-tow/'+side+'/'+station,kind,side,name:(side?'南岸':'北岸')+title,
    width,reach,x,z,point,axis:[u,v],yaw:Math.atan2(-v,u)}
}
export const eastTowSites=[north,south].flatMap((bank,side)=>
  Object.entries(bank).flatMap(([kind,list])=>list.map(x=>site(side,x,kind))).sort((a,b)=>a.x-b.x))
const stages=eastTowSites.filter(o=>o.width)
export const eastTowMap=stages.map(({id,point,width:w,reach,name,axis,yaw})=>{
  const [x,z]=point(0,(reach-.6)/2)
  return {id,x,z,w,d:reach+.6,axis,yaw,name}
})
// Only the dry spurs are new paths. The long roads already belong to alleys.
export const eastTowPaths=stages.map(({id,point})=>{
  const line=[...point(0,-2.5),...point(0,-.6),2.2]
  line.id=id+'/apron'
  return line
})

// Intersect consecutive 4.6 m offsets at the same joins as traceBanks.
export function eastTowRoad(side){
  const faces=sections.map(pair=>pair[side])
  const path=[]
  for(let i=1;i<faces.length-1;i++){
    const [x,z]=faces[i]
    if(x<1550||x>3240)continue
    const [a,b]=faces[i-1],[c,d]=faces[i+1]
    const l=Math.hypot(x-a,z-b),r=Math.hypot(c-x,d-z)
    const u=(x-a)/l,v=(z-b)/l,p=(c-x)/r,q=(d-z)/r
    const k=(side?4.6:-4.6)/(1+u*p+v*q)
    path.push([x-k*(v+q),z+k*(u+p)])
  }
  return [onRoad(path,1580),...path.filter(([x])=>x>1580&&x<3150),onRoad(path,3150)]
}
function onRoad(road,x){
  const i=road.findIndex(p=>p[0]>=x)
  if(i===0)return road[0]
  const [a,b]=road[i-1],[c,d]=road[i]
  return [x,b+(x-a)*(d-b)/(c-a)]
}
function tour(side,start,end,name){
  const road=eastTowRoad(side),pin=x=>onRoad(road,x)
  const stops=road.filter(([x])=>x>start&&x<end).map(at=>({at}))
  for(const o of stages)if(o.side===side&&o.x>start&&o.x<end)stops.push({at:o.point(0,-4.6),o})
  stops.sort((a,b)=>a.at[0]-b.at[0])
  stops.push({at:pin(end)})
  const path=[]
  let prev=pin(start)
  for(const {at,o} of stops){
    const n=Math.ceil(Math.hypot(at[0]-prev[0],at[1]-prev[1])/31)
    for(let j=0;j<n;j++)path.push([...prev.map((v,k)=>v+(at[k]-v)*j/n),...at,.065])
    if(o){
      const {kind,point}=o,steps=kind==='draw'
      const landing=point(0,steps?2.68:o.reach-.84)
      const look=point(kind==='sling'||steps?-2.3:2.8,steps?3.7:2)
      path.push([...at,...landing,.16],[...landing,...look,steps?.26:.04,0,.85],
        [...point(0,-.9),...at,.035])
    }
    prev=at
  }
  path.push([...prev,...pin(Math.min(3150,end+5)),.04])
  return {name,path,district:'汴河东段'}
}
export const eastTowWalks=[
  tour(0,1582,1800,'北纤道过吊栈看封瓮'),tour(0,1800,2200,'北岸沿柳堤访篙场'),
  tour(0,2200,2580,'北岸转运台下汲水阶'),tour(0,2580,3148,'北岸盘缆台望东水门'),
  tour(1,1582,1800,'南纤道看卸麻歇船'),tour(1,1800,2200,'南岸穿曲堤看桔槔'),
  tour(1,2200,2580,'南岸篙材场访纤夫席'),tour(1,2580,3148,'南岸追汴水看货栈')
]
