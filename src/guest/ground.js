// Keep cultivation out of the working aprons, not the whole floodplain.
// Only the worn strips and turns in the cart route are occupied. Coordinates
// are metres in the actual map. Radius includes overhanging leaves.
const aprons=[
  // Guest houses and the bathhouse on opposite sides of the yard.
  [4405,435,4405,391,3.62],[4405,410,4470,409.52,4.96],
  [4406,391,4443,390.91,4.476],[4442.91,390.8,4443.04,407,2.35],
  [4405,391,4405,374.92,3.59],[4410,406.54,4429.51,406.54,3.333],
  // North court, enclosed west walk and the drying ground.
  [4337.31,374.69,4374.29,374.96,4.502],[4338.39,374.67,4338.17,356.28,3.944],
  [4338,356,4362,356.11,5.65],[4357,359,4358.24,373.89,2.552],
  // Music, late tea and the lane behind the lantern shop.
  [4372,375,4437.38,374.92,3.844],[4389,369.66,4436.4,369.71,4.36],
  [4390,355.11,4438.12,355,3.78],[4394.01,350.69,4436.29,350.67,3.84],
  [4387,355.11,4387.16,375.37,3.45],[4438,354.75,4438.29,374.05,3.19],
  // High pavilion forecourt, tea ovens and the bridge approach.
  [4490,434.91,4541.49,435,4.625],[4492.41,429.22,4538,429.87,4.037],
  [4490,411.83,4536,411.73,4.304],[4490,409,4490,450.19,4.38],
  [4513.14,411.71,4513.05,429.93,3.311],[4538.06,411.98,4538,435.21,3.42]
]
const bands=new Map()
for(const [x,z,a,b,width] of aprons){
  const u=a-x,v=b-z,length=Math.hypot(u,v)
  const row={x,z,u:u/length,v:v/length,length,width}
  for(let i=Math.floor((Math.min(x,a)-width)/16);i<=Math.floor((Math.max(x,a)+width)/16);i++){
    if(!bands.has(i))bands.set(i,[])
    bands.get(i).push(row)
  }
}

export function guestClearing(x,z){
  if(z<345||z>456||x<4332||x>4547)return false
  const local=bands.get(Math.floor(x/16))
  if(!local)return false
  for(const r of local){
    const a=x-r.x,b=z-r.z,d=Math.max(0,Math.min(a*r.u+b*r.v,r.length))
    if((a-d*r.u)**2+(b-d*r.v)**2<=r.width*r.width)return true
  }
  return false
}

// Stamp wear into the existing half-metre ground field. Its clip rectangle
// follows the player. A moved origin repaints only newly uncovered ground.
export function guestSoil(x,z,half,mark){
  if(x+half<4324||x-half>4555||z+half<337||z-half>464)return
  for(const [a,b,c,d,width] of aprons){
    const dx=c-a,dz=d-b,n=Math.hypot(dx,dz)
    const mx=a+dx/2,mz=b+dz/2
    if(Math.abs(mx-x)>half+Math.abs(dx)/2+8||Math.abs(mz-z)>half+Math.abs(dz)/2+8)continue
    const axis=[dx/n,dz/n]
    mark(mx,mz,n*.491,width*.75,0,2.42,.94,axis)
    mark(mx,mz,n*.478,width*.31,2,1.27,.82,axis)
  }
  for(const [a,b,w,d] of [[4446.18,407.24,3.24,.85],[4443.77,407.32,1.36,.74],
    [4353.63,358.84,2.54,.68],[4410.06,368.28,1.06,.77],[4517.43,409.15,1.54,.54]]){
    mark(a,b,w,d,3,1.31,.94)
  }
}
