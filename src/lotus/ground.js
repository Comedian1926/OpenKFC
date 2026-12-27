// Keep cultivation out of the working aprons, not the whole floodplain.
// Only the worn strips and turns in the cart route are occupied. Coordinates
// are metres in the actual map. Radius includes overhanging leaves.
const aprons=[
  [4305.2,433.65,4351.4,433.24,4.24],[4307.29,417,4306.03,435,3.21],
  [4329.05,417.04,4329,426.61,2.05],[4338.01,417.06,4338.09,435,2.61],
  [4307.31,415.63,4351.11,415.98,4.85],[4354.51,415.97,4355.37,434.18,3.47],
  [4351.46,433.72,4388.29,433.54,4.63],[4355.29,415.1,4398.31,415.67,4.77],
  [4377.11,415.97,4376.91,426.81,2.69],[4389,415.31,4389.47,435,3.91],
  [4389.26,435.12,4414.73,435.13,3.96],[4405,429,4424,424.08,3.24],
  [4418.37,424.56,4478.16,423.46,4.69],[4431,410.09,4431.07,416.38,2.95],
  [4439.14,416.18,4440.11,424.32,3.195],[4476.82,410.1,4476.93,423.37,3.37],
  [4469,410.2,4477,410.31,3.085],[4477,424,4490.04,435.07,3.2]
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

export function lotusClearing(x,z){
  if(z<404||z>441||x<4300||x>4495)return false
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
export function lotusSoil(x,z,half,mark){
  if(x+half<4292||x-half>4503||z+half<396||z-half>449)return
  for(const [a,b,c,d,width] of aprons){
    const dx=c-a,dz=d-b,n=Math.hypot(dx,dz)
    const mx=a+dx/2,mz=b+dz/2
    if(Math.abs(mx-x)>half+Math.abs(dx)/2+8||Math.abs(mz-z)>half+Math.abs(dz)/2+8)continue
    const axis=[dx/n,dz/n]
    mark(mx,mz,n*.491,width*.75,0,2.42,.94,axis)
    mark(mx,mz,n*.478,width*.31,2,1.27,.82,axis)
  }
  for(const [a,b,w,d] of [[4311.97,431.83,1.74,.75],[4332.35,432.36,1.33,.772],
    [4360.02,413.51,1.76,.76],[4439.99,420.15,1.18,.675],[4471.33,421.19,1.133,.63]]){
    mark(a,b,w,d,3,1.31,.94)
  }
}
