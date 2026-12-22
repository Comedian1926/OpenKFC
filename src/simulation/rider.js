// Snapshot once per tick. Listeners choose their own warning distance and
// height tolerance without reading the mutable mount controller.
export function riderSignal(ride){
  if(ride?.mode!=='riding'||!(ride.speed>2.5))return null
  const {heading,speed}=ride
  return {mode:'riding',heading,speed,sin:Math.sin(heading),cos:Math.cos(heading)}
}

// Signed distance to the rider's right, or null outside the predicted path.
// The caller supplies the vertical difference in a single coordinate system.
export function riderOffset(ride,dx,dy,dz,{seconds,width,height,behind=0}){
  if(ride?.mode!=='riding'||!(ride.speed>2.5)||Math.abs(dy)>=height)return null
  // Standalone visitor simulations may pass the original controller state.
  const c=ride.cos??Math.cos(ride.heading),s=ride.sin??Math.sin(ride.heading)
  const ahead=dx*s-dz*c,side=dx*c+dz*s
  return ahead > -behind&&ahead<ride.speed*seconds&&Math.abs(side)<width?side:null
}
