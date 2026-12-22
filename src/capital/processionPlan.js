// The route and its shops are the pre-existing street. The festival gates,
// side walks and planting breaks are staging, not surveyed monuments.
export const avenueStart=-394,avenueEnd=-1376
export const shadeAxis=5.44
export const festivalGates=[
  {id:'yu/south',z:-484,high:false},
  {id:'yu/crossing',z:-818,high:false},
  {id:'yu/north',z:-1294,high:true}
]
// Centres and bay counts. Keep the three transverse streets open across
// both walks. The rows separate into shorter stretches by the taverns.
const west=[
  [-410,6],[-441,7],[-507,5],[-548,9],[-612,8],[-659,6],
  [-696,7],[-738,9],[-779,5],[-843,6],[-879,5],[-915,7],
  [-960,8],[-1009,6],[-1042,5],[-1089,9],[-1136,6],[-1178,7],
  [-1222,8],[-1260,5],[-1322,7],[-1359,6]
]
const east=[
  [-420,8],[-449,4],[-512,8],[-551,6],[-604,5],[-640,7],
  [-687,9],[-728,5],[-767,8],[-840,5],[-876,8],[-927,9],
  [-968,6],[-1004,5],[-1045,9],[-1089,6],[-1123,5],[-1166,9],
  [-1211,6],[-1254,7],[-1321,7],[-1359,6]
]
const sides=[-1,1]
export const shadeWalks=sides.flatMap(s=>(s===1?east:west).map(([z,bays])=>{
  const court=z< -1130
  const length=bays*(court?3.94:3.65)
  return {id:'yu/'+(s>0?'e':'w')+(-z),x:s*shadeAxis,z,s,bays,length,court}
}))
export const avenueTrees=[]
for(const s of sides){
  const stretches=shadeWalks.filter(q=>q.s===s)
  const breaks=[-465,-584,-800,...festivalGates.map(g=>g.z)]
  for(let i=1;i<stretches.length;i++){
    const a=stretches[i-1],b=stretches[i]
    const start=a.z-a.length/2,end=b.z+b.length/2
    if(breaks.some(v=>start>v&&end<v)||start-end<10)continue
    const pair=start-end>=17.8
    for(const t of pair?sides:[0]){
      const x=s*(shadeAxis+.24*t),z=(start+end)/2+t*3.72
      const key=Math.abs(Math.round(z*100))+s*17
      avenueTrees.push({x,z,key,kind:z< -1130||key%7<2?'ginkgo':key%11===0?'maple':'scholar'})
    }
  }
}

// The last stretch alternates between shade and the unobstructed middle.
// Keep the tips of the route away from the two original que stairways.
export function audienceWalk(){
  const x=shadeAxis
  return [
    [x,-1196,x,-1211,.11],[x,-1210,15,-1210,.07],[x,-1225,0,-1250,.15],
    [0,-1234,0,-1294,.16],[0,-1253,-14,-1261,.14],[0,-1275,0,-1294,.28],
    [0,-1285,0,-1294,.47,0,.65],[0,-1297,0,-1400,.1],
    [-x,-1302,-x,-1321,.14],[-x,-1327,-18,-1339,.18],[-x,-1336,1,-1356,.14],
    [0,-1347,0,-1400,.24],[0,-1366,0,-1400,.28],[0,-1384,0,-1400,.47,0,1.08]
  ]
}
