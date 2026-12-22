import {addressKey} from './trades.js'

// Surveyed main house (cm), type, facing, translation (m), yard part count.
// Move in whole soil cells. The lateral offsets avoid existing trees.
// Neither the page RNG nor the order of lots/trees changes.
const sites=[
  [-55802,429155,3,0,27,-21,21],
  [127823,429418,3,0,-30,-21,10],
  [210553,429218,0,0,-9,-21,13],
  [268117,429199,4,0,0,-21,23],
  [325750,429444,3,0,0,-21,10],
  [-188995,-570262,5,1,0,9],
  [-104576,-569734,2,3,0,3],
  [120835,-570419,2,3,0,12],
  [176926,-570415,2,1,0,12],
  [500165,-225799,5,1,-9,0],
  [500189,110769,5,1,-9,0],
  [-499942,312660,5,3,6,0],
  [9025,430143,2,2,0,-6],
  [150431,430273,5,0,0,-12]
]
const byPage=new Map()
for(const [a,b,type,side,dx,dz,count] of sites){
  const x=a/100,z=b/100,i=Math.floor(x/144),j=Math.floor(z/144)
  const houses=[[x,z,type,side]]
  if(count)houses.push([x-11,z+13,5,1])
  if(a===-55802)houses.push([x+11,z+13,5,3])
  byPage.set(i*256+j,{x,z,dx,dz,count,houses})
}
const matches=(o,[x,z,t,s])=>o.type===t&&o.side===s&&Math.abs(o.x-x)<.005&&Math.abs(o.z-z)<.005

// Apply as one unit after all allocations, including the last tree filter.
// The old coordinates remain the source of every address-based decision.
export function fitEdgeHomes(i,j,lots){
  const site=byPage.get(i*256+j)
  if(!site)return lots
  const {x,z,dx,dz,count,houses}=site
  const plan=count?[...houses,[x-6,z+22,12,0],[x+6,z+22,12,0]]:houses
  const members=plan.map(spec=>lots.find(o=>o.group===(count?'court':'infill')&&!o.axis&&matches(o,spec)))
  if(members.some(o=>!o||o.edgeOrigin))return lots
  if(count){
    const yard=members[houses.length].yard
    if(yard?.length!==count||yard[0].kind!=='portal'||!yard.some(o=>o.kind==='path'))return lots
    members.push(...yard)
  }
  for(const o of members){
    const {x,z,w,d,side}=o
    o.edgeOrigin={x,z,w,d,side,key:addressKey(x,z)}
    o.x+=dx
    o.z+=dz
  }
  return lots
}

// Reconcile both generations of the centimetre pack before distance culling.
export function edgeSkyline(i,j,rows){
  const site=byPage.get(i*256+j)
  if(!site)return
  const {dx,dz,houses}=site
  for(const [x,z,t,s] of houses){
    const row=rows.find(o=>matches(o,[x,z,t,s])||matches(o,[x+dx,z+dz,t,s]))
    if(!row)continue
    row.edgeOrigin={x,z}
    row.x=x+dx
    row.z=z+dz
  }
}

// Mask only after the final random draw. Keep the original seeded field
// around each new building, with room to turn just outside the door.
export function edgeClearing(x,z){
  if(Math.abs(x)<4970&&z> -5675&&z<4240)return false
  const site=byPage.get(Math.floor(x/144)*256+Math.floor(z/144))
  if(!site)return false
  const u=x-site.x-site.dx,v=z-site.z-site.dz
  if(!site.count)return Math.abs(u)<6.5&&Math.abs(v)<6.5
  if(v< -7||v>26)return false
  if(v>23)return u> -19&&u<2.6
  return u> -16&&u<(site.houses.length===3?16:12)
}

// Isolated height stamps in the existing atlas. Source and destination
// overlap on short moves, so collect before clearing. A refreshed atlas
// has no heights in the trailing strip. Never touch the root channel.
export function edgeShadows(soil,size,west,north,metres){
  const col=x=>Math.floor((x-west)/metres),row=z=>Math.floor((z-north)/metres)
  for(const {x,z,dx,dz,count} of byPage.values()){
    const w=count?15:5,d=count?24:5
    const left=col(x-w),right=col(x+w),top=row(z-(count?6:5)),bottom=row(z+d)
    const a=dx/metres,b=dz/metres,shift=2*(a+size*b),cells=[]
    let old=false
    for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
      const k=2*(i+size*j)+1
      if(!soil[k])continue
      cells.push([k,soil[k]])
      if(i-a<left||i-a>right||j-b<top||j-b>bottom)old=true
    }
    if(!old)continue
    for(const [k] of cells)soil[k]=0
    for(const [k,h] of cells)soil[k+shift]=h
  }
}
