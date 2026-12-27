// Keep cultivation out of the working aprons, not the whole floodplain.
// Only the worn strips and turns in the cart route are occupied. Coordinates
// are metres in the actual map. Radius includes overhanging leaves.
const aprons=[
  // Road from the river and the unloading court.
  [4356.44,505.4,4356.3,485.9,3.52],
  [4354,485.92,4348.1,481.83,4.86],
  [4349.4,484.92,4311.4,484.72,5.57],
  [4308.67,482.8,4307.74,466.1,3.72],
  [4329.9,480.13,4332.09,469.82,3.11],
  [4311,469.57,4348.33,469.04,5.14],
  [4330.63,463.9,4313.58,463.13,2.46],
  // The cut from the weighing house to the north street.
  [4356.34,485.9,4356.48,434.76,3.67],
  [4356,487,4386.34,487.31,3.48],
  [4387,485.8,4387.3,436.84,3.42],
  // Two faces of the live fish court and the drying of baskets.
  [4401.2,435.88,4357.4,435.26,5.08],
  [4357.5,451.55,4399.71,451.21,4.54],
  [4370.6,445.02,4379.51,448.94,3.29],
  [4380.21,440,4388.03,443.09,3.47],
  [4390.618,445.602,4384.257,448.228,3.338],
  [4381.39,446.912,4374.157,447.682,2.966],
  [4355.17,437.78,4354.14,447.89,3.577],
  // Sawyers, cutlers, willow shade. Retain the pocket of field at the bend.
  [4356.73,434.25,4312.04,434.95,4.69],
  [4307,435.71,4306.4,469.1,3.07],
  [4310.34,451.23,4356.67,450.68,3.06],
  [4306.8,475.37,4276.6,474.28,4.13],
  [4291.55,444.57,4300.37,455.77,2.21],
  [4287.73,454.53,4294.5,454.62,2.63],
  [4299.2,467.85,4300.08,472.74,3.994],
  [4290.24,464.71,4300.85,463.52,4.77],
  [4281.61,462.18,4288.51,463.38,3.39],
  [4300.06,458.28,4301.55,475.47,2.991],
  [4277.34,458.15,4307.33,458.34,3.13],
  [4277.22,457.27,4276.81,407.92,3.18],
  // Barrels, flue and salted fish court, then the narrow drying gallery.
  [4275.3,436.27,4210.13,435.46,5.87],
  [4255.2,439.11,4255.04,451.28,2.78],
  [4213.93,451.81,4255.49,451.19,4.9],
  [4214.67,408.48,4273.6,408.45,3.97],
  [4208,409.82,4208,434.7,2.65],
  [4209.638,437.14,4211.25,444.21,3.389],
  [4215.77,449.13,4208.83,444.23,3.198]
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

export function fishClearing(x,z){
  if(z<401||z>510||x<4204||x>4407)return false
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
export function fishSoil(x,z,half,mark){
  if(x+half<4196||x-half>4414||z+half<395||z-half>514)return
  for(const [a,b,c,d,width] of aprons){
    const dx=c-a,dz=d-b,n=Math.hypot(dx,dz)
    const mx=a+dx/2,mz=b+dz/2
    if(Math.abs(mx-x)>half+Math.abs(dx)/2+8||Math.abs(mz-z)>half+Math.abs(dz)/2+8)continue
    const axis=[dx/n,dz/n]
    mark(mx,mz,n*.491,width*.75,0,2.42,.94,axis)
    mark(mx,mz,n*.478,width*.31,2,1.27,.82,axis)
  }
  for(const [a,b,w,d] of [[4328.22,482.97,2.07,.76],[4363.44,437.04,1.9,.56],
    [4369.84,453.48,1.37,.52],[4392.31,438.02,1.14,.54],[4293.47,473.22,1.88,.37],
    [4296.582,463.804,1.947,1.49],[4298.832,467.721,.978,1.21],
    [4285.05,472.99,2.02,.47],[4330.36,437.25,1.54,.63],[4234.57,439.36,.97,.62],
    [4215.33,439.95,1.24,.47],[4221.74,406.56,3.17,.414],[4244.54,441.12,1.68,.49]]){
    mark(a,b,w,d,3,1.31,.94)
  }
}
