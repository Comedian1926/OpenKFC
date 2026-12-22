import {datum} from './capital/relief.js'

// Seconds, X, optical centre Y above the Zhou quay datum, Z, unwrapped
// yaw, pitch, lens multiplier and roll in radians. The moving sampan is
// at z=2. Stay in the clear channel north of it, south of the moorings.
export const frames=[
  [ 0,-107,59, 23, 1.14,-.628,1.00,0],
  [ 5, -88,43, 13, 1.21,-.566,1.06,.008],
  [ 9, -75,30,6.7, 1.32,-.517,1.10,.012],
  [14, -62,17,1.6, 1.44,-.408,1.10,.006],
  [19, -51,7.3,-1.5,1.55,-.251,1.06,0],
  [23, -42,2.7,-2, 1.63,-.111,1.02,.007],
  [27, -34,.20,-2.3,1.59,.012,1.00,0],
  [30, -28,-.35,-2.7,1.49,.057,.96,-.008],
  [34, -20,-.30,-2.9,1.46,.104,.98,0],
  [37, -14,1.56,-3,1.37,.162,1.01,.008],
  [40, -8,6.94,-3.5,1.08,-.016,1.00,.029],
  [42, -4.5,9.46,-4.7,.784,-.299,.96,.036],
  [44, -1.3,9.72,-8,.326,-.344,.96,.025],
  [46,  .2,7.94,-13,.038,-.246,1.02,.006],
  [48,  .6,5.38,-20,-.062,-.106,1.06,-.007],
  [51, -.6,3.4,-32,-.107,.018,1.14,-.004],
  [54,-1.1,2.52,-44,.069,.116,1.19,.008],
  [57, -.5,2.38,-54,.083,.124,1.12,.005],
  [59, -.1,1.94,-60,.026,.059,1.06,0],
  [60,  0,1.67,-62,0,.086,1.05,0]
]
export const duration=frames.at(-1)[0]
// Nonuniform, monotone cubic Hermite interpolation. Zero velocity at each
// extremum prevents overshoot under the water or into the bridge rail.
const tangents=frames.map((b,i)=>b.map((value,k)=>{
  const a=frames[i-1],c=frames[i+1]
  if(!a||!c)return 0
  const l=b[0]-a[0],r=c[0]-b[0]
  const before=(value-a[k])/l,after=(c[k]-value)/r
  if(before*after<=0)return 0
  return 3*(l+r)/((2*r+l)/before+(2*l+r)/after)
}))
export function riverPose(t){
  t=Math.max(0,Math.min(t,duration))
  let i=0
  while(frames[i+1][0]<t)i++
  const a=frames[i],b=frames[i+1],dt=b[0]-a[0],u=(t-a[0])/dt
  const rise=u*u*(3-2*u),slopes=u*(1-u)*dt
  const at=k=>a[k]+(b[k]-a[k])*rise+slopes*((1-u)*tangents[i][k]-u*tangents[i+1][k])
  return {x:at(1),y:at(2),z:at(3),yaw:at(4),pitch:at(5),zoom:at(6),roll:at(7)}
}

export function riverFlight(travel,onChange){
  const {state}=travel
  let elapsed=0,saved=null,pose=riverPose,length=duration
  function locate(){
    const {x,y,z,yaw,pitch,zoom,roll}=pose(elapsed)
    // Keep the player anchor above the water while lowering just the lens.
    const feet=Math.max(y-1.67-datum(x,z),-1.06)
    state.p.set(x,feet,z)
    Object.assign(state,{yaw,pitch,zoom,flight:true,air:true,thirdPerson:false})
    state.lensHeight=y
    state.bankAngle=roll
  }
  function start(sample=riverPose,seconds=duration){
    pose=sample
    length=seconds
    saved={thirdPerson:state.thirdPerson,zoom:state.zoom}
    travel.go(8)
    elapsed=0
    locate()
    onChange?.(true)
  }
  function stop(){
    if(!saved)return
    delete state.lensHeight
    delete state.bankAngle
    const {p}=state
    const floor=travel.height(p.x,p.z,p.y)
    p.y=Math.max(floor,p.y)
    const flight=p.y>floor+.01
    Object.assign(state,saved,{flight,air:flight,glide:false,falling:false})
    saved=null
    travel.reset()
    onChange?.(false)
  }
  function tick(dt){
    if(!saved)return
    elapsed=Math.min(elapsed+dt,length)
    locate()
    if(elapsed>=length-1e-7){stop();return 'done'}
  }
  return {start,tick,stop,get active(){return !!saved}}
}
