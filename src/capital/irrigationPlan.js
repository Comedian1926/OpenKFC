// Surveyed across the gaps between the existing roadside courts. U follows
// the trunk canal. Positive V points away from the nearest public road.
// The second half of each entry specifies the road axis, orientation,
// direction to the fields, end with the head pond and branch layout.
import {distance} from './survey.js'
const sites=[
  ['fq-west',290,-5290,400,true,-1,1,0],
  ['fq-east',490,-5130,400,true,1,-1,2],
  ['cq-west',1010,-5010,1100,true,-1,1,1],
  ['cq-east',1210,-5010,1100,true,1,-1,0],
  ['xs-north',3710,-170,-19,false,-1,1,2],
  ['xs-south',3570,110,-19,false,1,-1,1],
  ['cz-west',770,2930,850,true,-1,-1,0],
  ['cz-east',970,2950,850,true,1,1,1],
  ['dl-west',-1190,2970,-1100,true,-1,1,2],
  ['dl-east',-1010,2870,-1100,true,1,-1,1],
  ['st-south',-4090,130,19,false,1,-1,0],
  // The two northern roads pass through a cart village and a threshing
  // court. Reach them from the open stretches, never across a yard.
  ['wz-turn',-970,-5250,-900,true,-1,-1,3],
  ['wz-west',-1030,-5430,-900,true,-1,1,1],
  ['wz-east',-810,-5250,-900,true,1,-1,2],
  ['sz-north',-590,-5510,-400,true,-1,1,4],
  ['sz-west',-510,-5270,-400,true,-1,1,2],
  ['sz-east',-310,-5210,-400,true,1,-1,3],
  ['sz-orchard',-270,-5490,-400,true,1,-1,0],
  ['sz-mill',-250,-5350,-400,true,1,-1,0]
]
const cells=new Map(),key=(x,z)=>Math.floor(x/20)*1024+Math.floor(z/20)
export const ditches=sites.map(([id,x,z,road,vertical,s,t,layout])=>{
  const point=(u,v)=>vertical?[x+s*v,z+t*u]:[x+t*u,z+s*v]
  const reach=Math.abs((vertical?x:z)-road)
  const branches=[
    [[-17,0,-17,-18],[14,0,14,18],[34,0,34,-19],[14,18,37,18]],
    [[-15,0,-15,-19],[14,0,14,19],[14,19,34,19],[34,19,34,0],[34,0,34,-17]],
    [[-17,0,-17,-18],[-17,-18,-36,-18],[14,0,14,20],[34,0,34,-16],[34,-16,20,-16]],
    // A folded supply arm with a terminal fork, and a double-sided
    // feeder around a long raised vegetable plot.
    [[-18,0,-18,-16],[-18,-16,-31,-21],[11,0,11,15],[11,15,25,21],
     [33,0,33,-16],[33,-16,19,-21],[33,-16,41,-23]],
    [[-16,0,-16,-22],[-16,-22,-5,-22],[15,0,15,16],[15,16,36,16],
     [36,16,36,-19],[36,-19,12,-19],[36,16,39,24]]
  ][layout]
  const tail=[42,34,42,39,36][layout]
  const shape=[[-36,0,tail,0,2.43],...branches.map(l=>[...l,1.68])]
  const head=[[-37,0,-33,layout===1?10:5,7.11],[-32,0,-31,2,5.49]]
  if(layout===2)head.push([-37,5,-26,11,4.91])
  if(layout===3)head.push([-34,4,-30,13,5.17],[-30,13,-21,16,3.26])
  if(layout===4)head.push([-36,1,-35,-12,5.83],[-35,-12,-27,-15,3.1])
  const convert=([u,v,a,b,r])=>[...point(u,v),...point(a,b),r]
  const beds=shape.concat(head).map(convert)
  const turn=[25,25,25,21,27][layout],left=branches[0][0],right=branches.find(([u,v])=>u>0&&v===0)[0]
  const lanes=[[0,-reach,0,7,2.87],[0,7,turn,7,2.31],[turn,7,turn,-7,2.42],
    [turn,-7,-23,-7,2.26],layout===4?[-23,-7,-26,-5,2.16]:[-23,-7,-31,-11,2.16]].map(convert)
  // The timber footbridges run across the main course and two feeders.
  const bridges=[[0,0,false],[turn,0,false],[right,7,true],[left,-7,true]]
  // The northwestern ground rises along the canal. Cut a working shelf
  // on the high bank and include its full transition in the tile index.
  const terrace=id==='wz-west'||id==='wz-east'
  const farm={id,x,z,vertical,layout,point,reach,lanes,beds,bridges,runs:shape.map(convert),tiles:[],terrace}
  for(let a=x-40;a<=x+40;a+=20)for(let b=z-40;b<=z+40;b+=20){
    if(!beds.some(l=>distance(a,b,l)<l[4]+(terrace?19.35:14.15)))continue
    const tile={x:a,z:b,farm}
    cells.set(key(a,b),tile)
    farm.tiles.push(tile)
  }
  return farm
})
export const fieldLanes=ditches.flatMap(f=>f.lanes)
export const irrigationTile=(x,z)=>cells.get(key(x,z))
export const bankDistance=(farm,x,z)=>farm.beds.reduce((d,l)=>Math.min(d,distance(x,z,l)-l[4]),Infinity)

const tracks=new Map()
for(const lane of fieldLanes){
  const [x,z,a,b]=lane
  for(let i=Math.min(x,a)-12;i<=Math.max(x,a)+12;i+=10)
    for(let j=Math.min(z,b)-12;j<=Math.max(z,b)+12;j+=10){
      const k=key(i,j)
      if(!tracks.has(k))tracks.set(k,new Set())
      tracks.get(k).add(lane)
    }
}
export function byIrrigation(x,z,margin=0){
  const k=key(x,z),tile=cells.get(k)
  if(tile&&bankDistance(tile.farm,x,z)<margin)return true
  const row=tracks.get(k)
  if(row)for(const l of row)if(distance(x,z,l)<l[4]/2+margin)return true
  return false
}

// Cut each connected system to one surveyed waterline. Evaluate shared
// edge vertices in world coordinates so neighbouring 20 m beds agree.
export function digField(tile,surface){
  if(tile.heights)return tile
  const {farm,x,z}=tile
  if(farm.level===undefined){
    let low=Infinity
    for(const t of farm.tiles)for(let a=-10;a<=10;a+=10)for(let b=-10;b<=10;b+=10){
      if(bankDistance(farm,t.x+a,t.z+b)<6)low=Math.min(low,surface(t.x+a,t.z+b))
    }
    farm.level=low-.068
  }
  const heights=new Float32Array(441)
  for(let j=0;j<=20;j++)for(let i=0;i<=20;i++){
    const a=x+i-10,b=z+j-10,h=surface(a,b)
    const edge=bankDistance(farm,a,b)
    const f=farm.terrace?Math.min(1,Math.max(0,(5.2-edge)/2.78)):0
    const bench=h-Math.max(0,h-farm.level-.452)*f*f*(3-2*f)
    const lip=edge+.21*Math.sin(a*.83+b*.49)+.12*Math.cos(b*1.27-a*.51)
    const t=Math.min(1,Math.max(0,(.84-lip)/1.92))
    const bed=farm.level-.21-.23*Math.min(1,Math.max(0,-lip*.22))
    heights[j*21+i]=bench+(bed-bench)*t*t*(3-2*t)
  }
  return Object.assign(tile,{heights,level:farm.level})
}

export function bambooWalk(){
  const {point,reach}=ditches.find(f=>f.id==='xs-south')
  const path=[[0,-reach,0,-12],[0,-54,0,0],[0,-26,0,0],[0,-7,0,12],
    [0,0,-30,0],[0,7,25,7],[14,7,14,19],[25,7,25,-12],[25,0,37,0],
    [25,-7,-16,-7],[0,-7,-23,0],[-15,-7,-15,-20],[-23,-7,-34,0],[-31,-11,-33,4]]
  return path.flatMap(([u,v,a,b],i)=>{
    const [l,r]=path[i-1]??path[0],n=Math.max(1,Math.ceil(Math.hypot(l-u,r-v)/26))
    return Array.from({length:n},(_,k)=>{
      const end=k===n-1,look=end&&[4,6,8,11,13].includes(i)
      return [...point(l+(u-l)*(k+1)/n,r+(v-r)*(k+1)/n),...point(a,b),look?-.21:-.06,0,look?1.05:0]
    })
  })
}
