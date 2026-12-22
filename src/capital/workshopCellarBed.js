import {cellarPlan} from './workshopCellar.js'

// This single dry 20 m cell ends exactly at the canal edge (z = -160).
// Emit the T-shaped bed before shoreline triangulation or ordinary terrain
// can cover it. The nonstandard index range is retained by horizon() too.
export function workshopCellarBed(x,z,pitch,pos,norm,ids){
  if(x!==2180||z!==-180||pitch!==20)return false
  const p=cellarPlan
  // Bury the vertical returns 4 cm into the stone lining. The terrain
  // group's own -32 mm offset keeps the bed clear of the finished floor.
  const rear=p.x-p.back-.04,toe=p.x-p.toe+.04,lip=p.x-p.lip
  const north=p.z-p.halfRoom-.04,south=p.z+p.halfRoom+.04
  const left=p.z-p.halfRamp-.04,right=p.z+p.halfRamp+.04
  const bottom=-p.drop
  function face(points,nx,ny,nz){
    const first=pos.length/3,length=Math.hypot(nx,ny,nz)
    for(const pt of points){
      pos.push(...pt)
      norm.push(nx/length,ny/length,nz/length)
    }
    for(let k=2;k<points.length;k++)ids.push(first,first+k-1,first+k)
  }
  function strip(a,b,u,v,h=0,y=h){
    face([[a,h,u],[a,h,v],[b,y,v],[b,y,u]],h-y,b-a,0)
  }
  strip(x,rear,z,z+pitch)
  strip(rear,toe,z,north)
  strip(rear,toe,north,south,bottom)
  strip(rear,toe,south,z+pitch)
  strip(toe,lip,z,left)
  strip(toe,lip,left,right,bottom,0)
  strip(toe,lip,right,z+pitch)
  strip(lip,x+pitch,z,z+pitch)

  // Close each exposed edge, including the triangular ramp cheeks.
  const rim=[[rear,north],[rear,south],[toe,south],[toe,right],
    [lip,right],[lip,left],[toe,left],[toe,north]]
  for(let i=0;i<rim.length;i++){
    const [a,u]=rim[i],[b,v]=rim[(i+1)%rim.length]
    if(a===lip&&b===lip)continue
    const wall=[[a,0,u],[b,0,v]]
    if(b!==lip)wall.push([b,bottom,v])
    if(a!==lip)wall.push([a,bottom,u])
    face(wall,v-u,0,a-b)
  }
  return true
}
