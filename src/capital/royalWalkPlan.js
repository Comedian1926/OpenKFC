import {facing} from './bearing.js'
import {shadeWalks} from './processionPlan.js'
import {axis} from './scale.js'
import {gatePaths} from './xuandePlan.js'

// Fictional waiting rooms in the breaks behind the original avenue shops.
// The existing yu/* walks own their posts and roofs, including the two
// sections cut by the south boundary. Count only new addresses as lots.
export const royalWalkTrim=shadeWalks.filter(l=>l.z-l.length/2>=-1350&&l.z+l.length/2<=-600)
export const royalWalkPostZ=1.06
export const royalWalkFloor=.16,royalWalkDeck=3.76
export const royalWalkStair={z:-1.85,width:1.8,count:18,tread:.34}
const forms={
  // Post grid, bays, eave, rise, hip, corner lift and levels.
  porch:[9.1,3.15,3,4.05,1.54,.41,.32],
  long:[19.8,4.4,7,4.53,1.91,.72,.52],
  gallery:[12.2,4.4,5,4.3,1.62,.5,.36],
  robing:[11,5.3,3,4.82,2.23,0,0],
  flags:[13.2,7.4,5,7.95,3.15,.73,.73,2],
  tea:[14.2,7.6,5,7.28,2.78,.47,.63,2],
  drum:[16,8,5,8.31,3.45,.82,.91,2],
  books:[15.6,8.2,5,7.55,2.94,.36,.5,2]
}
export const royalWalkLots=[
  ['cross','宣鼓过廊',-14.1,-809.5,0,'porch'],
  ['westPass','西引班长廊',-20,-1298.15,0,'long'],
  ['westTower','西列仪仗楼',-44.3,-1293,0,'flags'],
  ['westHall','西班整冠堂',-61.7,-1298,2,'robing'],
  ['westTurn','听松廊',-73.6,-1300,1,'porch'],
  ['westLodge','候驾茶阁',-73.6,-1315,1,'tea'],
  ['eastPass','东授简廊',30.4,-1306.5,0,'gallery'],
  ['eastTower','东列更鼓楼',28,-1336.1,3,'drum'],
  ['eastHall','东班点名厅',39,-1332.2,3,'porch'],
  ['inkPass','西传笺廊',-26.3,-1150.3,0,'gallery'],
  ['inkLink','接简廊',-40.5,-1152.7,0,'porch'],
  ['inkTower','誊录阁',-56.5,-1152.1,0,'books'],
  ['inkHall','整冠后堂',-73.8,-1153,0,'robing'],
  ['eastLink','东候骑廊',24,-1152.8,0,'porch'],
  ['eastLodge','递奏茶阁',51.2,-1150.6,2,'tea'],
  ['pine','松阴引马廊',-15.2,-1325.8,0,'porch'],
  ['southLodge','南班歇马阁',-38.6,-713.3,1,'tea'],
  ['southPass','南引班廊',26.7,-726.8,0,'gallery'],
  ['southHall','南班更衣堂',45.6,-719.2,2,'robing']
].map(([key,name,x,z,side,use])=>{
  const [w,d,bays,h,rise,hip,wing,levels=1]=forms[use],high=levels===2,over=high?.92:.74
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing,
    tint:high?0x506a66:use==='long'?0x616f70:0x777671}
  if(!hip)Object.assign(roof,{gable:'loft',lined:true,local:true})
  if(high)roof.sweep=.23
  return {id:'royal-walk/'+key,key,name,x,z,side,use,w,d,bays,h,roof,over,
    levels,open:!high&&use!=='robing',width:w/bays-.36}
})

export const royalWalkWalls=[
  [-68.8,-1304.8,-68.8,-1301],[-68.8,-1304.8,-60,-1304.8],
  [-59,-1293.5,-54.5,-1293.5],[-54.5,-1293.5,-54.5,-1290.6],
  [35.2,-1345.9,35.2,-1339],[35.2,-1345.9,38,-1345.9],
  [35.6,-1325.3,39.4,-1325.3],
  [-66.2,-1158.9,-66.2,-1155.4],[-66.2,-1158.9,-71,-1158.9],
  [-66.2,-1149.1,-66.2,-1146.7],[-66.2,-1146.7,-74,-1146.7],
  [39,-1146.1,39,-1151],[39,-1146.1,41,-1146.1],
  [-45,-722,-45,-717],[-45,-722,-50.8,-722],
  [37.8,-718,37.8,-715.1],[37.8,-715.1,40.4,-715.1]
]
// Shallow stone beds sit inside the returns. All existing courtyard
// trees, including the large crown west of the pine portico, remain.
export const royalWalkBeds=[
  [-65,-1303.6,0],[34.1,-1342,1],[-69.1,-1157.8,0],[-71,-1147.8,2],
  [40.1,-1148.5,1],[-46.2,-719.4,1]
].map(([x,z,side])=>({x,z,side,id:'royal-walk/bed/'+x+'/'+z}))

export const royalWalkPaths=[]
function pave(width,...points){
  for(let i=1;i<points.length;i++)royalWalkPaths.push([...points[i-1],...points[i],width])
}
// Stop the stone strips at the raised plinths. Widen around the middle
// tree well only after passing the south wall of the eastern shop.
pave(1.86,[-7,-809.5],[-9.28,-809.5])
pave(1.88,[-18.92,-809.5],[-20.3,-809.5],[-20.3,-800])
pave(2.08,[-7.35,-1325.8],[-10.38,-1325.8])
pave(2.2,[-7,-1298.15],[-9.83,-1298.15])
pave(1.64,[-30.17,-1298.15],[-33.5,-1298.15],[-33.5,-1293],[-37.43,-1293])
pave(1.17,[-51.17,-1293],[-52.7,-1293],[-52.7,-1297.78],[-55.93,-1298])
pave(1.16,[-52.7,-1297.78],[-37,-1297.78],[-33.5,-1298.15])
pave(1.58,[-67.47,-1298],[-70.2,-1298],[-70.2,-1300],[-71.755,-1300])
pave(1.6,[-73.6,-1304.82],[-73.6,-1307.63])
pave(1.43,[7,-1301.9],[20.6,-1301.9],[26.5,-1301],[30.4,-1301],[30.4,-1304.03])
pave(1.48,[36.77,-1306.5],[37.8,-1306.5],[37.8,-1323.7],[28,-1323.7],[28,-1327.83])
pave(1.45,[7.35,-1332],[22.6,-1332],[22.6,-1336.1],[23.73,-1336.1])
pave(1.72,[33.8,-1332.2],[37.155,-1332.2])
pave(1.72,[33.8,-1332.2],[33.8,-1323.7])
pave(1.85,[-7,-1153],[-18.5,-1153],[-18.5,-1150.3],[-19.93,-1150.3])
pave(1.9,[-32.67,-1150.3],[-34.5,-1150.3],[-34.5,-1152.7],[-35.68,-1152.7])
pave(1.5,[-45.32,-1152.7],[-48.43,-1152.1])
pave(1.58,[-64.57,-1152.1],[-68.03,-1153])
pave(1.65,[7.35,-1151],[16,-1151],[17,-1152.8],[19.18,-1152.8])
pave(1.72,[28.82,-1152.8],[34,-1153.4],[41.9,-1153.4],[41.9,-1150.6],[43.83,-1150.6])
pave(1.9,[-7,-719.8],[-33,-719.8],[-33,-713.3],[-34.53,-713.3])
pave(1.43,[7.35,-720],[21,-720],[26.7,-720],[26.7,-724.33])
pave(1.4,[26.7,-720],[38.1,-720],[38.1,-719.2],[39.83,-719.2])
for(const line of [...royalWalkPaths,...royalWalkWalls])
  line.id='royal-walk/'+(line.length===5?'path':'wall')+'/'+line.slice(0,4).join('/')

export function royalWalkDaylight(field){
  for(const l of royalWalkLots){
    const {x,z,d,w,width,open,levels,bays}=l,[c,s]=facing(l)
    for(const k of [-1,1]){
      field.opening(x+c*k*w/2,z-s*k*w/2,-k*s,k*c,open?d-.36:2.4,-d/2,d/2)
      if(k<0&&levels>1)continue
      const bench=k<0&&open&&l.use!=='porch'
      const n=open?(bays-1)/2-Number(bench):0
      for(let i=-n;i<=n;i++){
        const a=i*w/bays
        field.opening(x+c*a+s*k*d/2,z-s*a+c*k*d/2,k*c,k*s,width,-w/2-k*a,w/2-k*a)
      }
    }
  }
}

const strips=[...royalWalkWalls,...royalWalkPaths].map(([x,z,a,b,width=.56])=>{
  const dx=a-x,dz=b-z
  return {x,z,dx,dz,length2:dx*dx+dz*dz,r2:(width/2+.52)**2}
})
export function royalWalkClearing(x,z){
  if(x< -82||x>61||z< -1348||z> -703||Math.abs(x)<5)return false
  for(const l of royalWalkLots){
    const pad=l.over+.5
    if(Math.abs(x-l.x)<(l.side%2?l.d:l.w)/2+pad&&Math.abs(z-l.z)<(l.side%2?l.w:l.d)/2+pad)return true
  }
  for(const b of royalWalkBeds)
    if(Math.abs(x-b.x)<(b.side%2?1:2)&&Math.abs(z-b.z)<(b.side%2?2:1))return true
  for(const a of strips){
    const u=x-a.x,v=z-a.z,t=Math.max(0,Math.min(1,(u*a.dx+v*a.dz)/a.length2))
    if((u-t*a.dx)**2+(v-t*a.dz)**2<a.r2)return true
  }
  return false
}

// Landing, upper room, front balustrade and back down. The camera looks
// across the occupied bays while the controller stays in the central aisle.
function climb(key){
  const l=royalWalkLots.find(l=>l.key===key),[c,s]=facing(l)
  const {z,width}=royalWalkStair,rear=(z-width/2-l.d/2)/2
  const at=(u,v)=>[l.x+c*u+s*v,l.z-s*u+c*v]
  const pose=(u,v,a,b,pitch,rest=0)=>[...at(u,v),...at(a,b),pitch,0,rest]
  return [
    pose(0,0,-4.8,1.8,-.13,.45),pose(-4.8,0,-4.8,-3,.09),
    pose(-4.8,z,4.8,z,.35),pose(4.8,z,4.8,1,.09),
    pose(4.8,.3,0,2,.04),pose(0,.3,-4,2,-.08,.64),
    pose(0,l.d/2-.75,0,20,-.14,.74),pose(0,.3,-4.8,0,.05),
    pose(-4.8,.3,-4.8,rear,.09),pose(-4.8,rear,4.8,rear,-.12),
    pose(4.8,rear,0,0,-.15),pose(4.8,z,-4.8,z,-.36),
    pose(-4.8,z,-4.8,1,.02),pose(-4.8,0,0,1,.08),pose(0,0,0,6,.04)
  ]
}
function walk(key,name,points){
  const path=points.map((p,i)=>{
    if(p.length>2)return p
    const [a,b]=points[i+1]??points[i-1]
    return [...p,a,b,.11]
  })
  return {id:'royal-walk/walk/'+key,name,path}
}
export const royalWalkWalks=[
  walk('west','穿西引班廊登仪仗楼看松院',[
    [0,-1283,0,-1294,.39],[0,-1298.15],[-20,-1298.15],[-33.5,-1298.15],[-33.5,-1293],
    ...climb('westTower'),[-52.7,-1293],[-52.7,-1297.78],[-61.7,-1298,-62,-1296,-.12,0,.54],
    [-70.2,-1298],[-70.2,-1300],[-73.6,-1300],...climb('westLodge'),
    [-73.6,-1300],[-70.2,-1300],[-70.2,-1298],[-61.7,-1298],[-52.7,-1297.78],
    [-33.5,-1298.15],[-20,-1298.15],[0,-1298.15,0,-1400,.15,0,.8]
  ]),
  walk('east','北牌楼穿东班院登更鼓楼望宣德',[
    [0,-1299,0,-1400,.12],[0,-1301.9],[14,-1301.9],[20.6,-1301.9],[26.5,-1301],
    [30.4,-1301],[30.4,-1306.5],[37.8,-1306.5],[37.8,-1314.8,45,-1314.8,.09,0,.48],
    [43,-1314.8],[49,-1314.8,44,-1310,-.13,0,.8],[37.8,-1314.8],
    [37.8,-1323.7],[33.8,-1323.7],[33.8,-1332.2],[39,-1332.2,39,-1335,-.08,0,.5],
    [33.8,-1332.2],[33.8,-1323.7],[28,-1323.7],...climb('eastTower'),
    [22.6,-1336.1],[22.6,-1332],[5.44,-1332],[0,-1332,0,-1400,.21,0,.9],
    [0,-1325.8],[-15.2,-1325.8],[-5.44,-1325.8],[-5.44,-1336],[0,-1346,0,-1400,.24,0,.9]
  ]),
  walk('ink','御街穿传笺巷登阁访茶院',[
    [0,-1153],[-18.5,-1153],[-18.5,-1150.3],[-26.3,-1150.3],[-34.5,-1150.3],
    [-34.5,-1152.7],[-40.5,-1152.7],[-47,-1152.1],...climb('inkTower'),
    [-65.5,-1152.1],[-73.8,-1153,-75,-1155,-.11,0,.68],[-65.5,-1152.1],[-56.5,-1152.1],
    [-47,-1152.1],[-40.5,-1152.7],[-34.5,-1152.7],[-34.5,-1150.3],[-26.3,-1150.3],
    [-18.5,-1150.3],[-18.5,-1153],[0,-1153],[0,-1151],[17,-1151],[19.18,-1152.8],
    [24,-1152.8],[34,-1153.4],[41.9,-1153.4],[41.9,-1150.6],...climb('eastLodge'),
    [41.9,-1150.6],[41.9,-1153.4],[34,-1153.4],[24,-1152.8],[19.18,-1152.8],
    [17,-1151],[5.44,-1151],[5.44,-1166,0,-1294,.13,0,.63]
  ]),
  walk('south','南班换衣过歇马阁到横街',[
    [0,-720],[21,-720],[26.7,-720],[26.7,-726.8],[26.7,-720],[38.1,-720],
    [45.6,-719.2,42,-721,-.1,0,.58],[38.1,-720],[21,-720],[0,-720],[-17,-719.8],
    [-33,-719.8],[-33,-713.3],...climb('southLodge'),[-33,-713.3],[-33,-719.8],
    [-17,-719.8],[0,-719.8],[0,-743],[0,-766],[0,-789],[0,-809.5,0,-818,.31,0,.6],
    [-14.1,-809.5],[-20.3,-809.5],[-20.3,-800,0,-818,.16]
  ])
]

// Use the existing shade frames south of Xuande Gate, including any
// outside the ornamental bracket district. Never reorder the source rows.
export function royalWalkRailBays(){
  const north=l=>l.z-l.length/2
  const six=shadeWalks.filter(l=>l.bays===6&&north(l)>=axis.宣德门)
    .sort((a,b)=>north(a)-north(b)||Math.abs(a.x)-Math.abs(b.x))
  const [west,east]=[-1,1].map(side=>six.find(l=>side*l.x>0))
  if(!west||!east||Math.abs(west.z-east.z)>=(west.length+east.length)/2)return []

  // Preserve the paved crossings and allow a 1.1 m clear strip along
  // the existing walking tour. Only the placement of the woodwork changes.
  const routes=[...gatePaths,...royalWalkPaths]
  for(const {path} of royalWalkWalks)for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[u,v]=path[i]
    routes.push([a,b,u,v,1.1])
  }
  const rails=[]
  for(const {id,x,z,s,length,bays} of [west,east]){
    const pitch=length/bays,edge=x-s*royalWalkPostZ
    const at=i=>z+length*((i+.5)/bays-.5)
    function clear(i){
      const mid=at(i)
      return !routes.some(([a,b,u,v,width])=>{
        // Test the route segment against the bay widened by its clearance.
        const r=width/2+.1,h=pitch/2+r
        if(edge<Math.min(a,u)-r||edge>Math.max(a,u)+r||
           mid<Math.min(b,v)-h||mid>Math.max(b,v)+h)return false
        const dx=u-a,dz=v-b
        return Math.abs(dx*(mid-b)-dz*(edge-a))<=Math.abs(dx)*h+Math.abs(dz)*r
      })
    }
    // Leave both end bays completely open and at least one opening in
    // each interior pair. The spacing is a reconstruction for the game.
    for(const choices of [[2,1],[4,3]]){
      const i=choices.find(clear)
      if(i!==undefined)rails.push({id:id+'/black-rail/'+i,x,z:at(i),s,pitch})
    }
  }
  return rails
}
