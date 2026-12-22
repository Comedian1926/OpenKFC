import {MathUtils} from 'three'

const {smoothstep}=MathUtils

// The cart is east of the receiving stack. Turn on the spot at each end:
// a normal oval walking lane would take the load through the cart shafts.
export function deliveryPoint({pick,drop,z,stackZ,side:bank=1},time,position){
  const t=(time+(bank<0?1.72:0))%10
  const out=smoothstep(t,2.1,4.7),back=smoothstep(t,7,9.3)
  const progress=out-back
  const x=pick+(drop-pick)*progress
  const lane=z+(stackZ-z)*progress
  const angle=Math.atan2(stackZ-z,pick-drop)
  const yaw=(angle-Math.PI)*smoothstep(t,1.16,2.1)-angle*smoothstep(t,4.7,5.1)
    +Math.PI*smoothstep(t,6.1,7)+angle*(smoothstep(t,6.85,7.3)-smoothstep(t,9.3,9.8))
  // Sidestep towards the inn only in the clear space between the two loads.
  const yieldTo=1-smoothstep(Math.hypot(position.x-x,position.z-lane,position.y),.55,1.8)
  const side=yieldTo*progress*(1-progress)*1.48
  const lift=smoothstep(t,.54,1.14)-smoothstep(t,5.1,5.64)
  const grip=smoothstep(t,.05,.54)-smoothstep(t,5.64,6.05)
  const moving=(out>0&&out<1)||(back>0&&back<1)
  return {x,z:lane+bank*side,yaw,turning:!moving,grip,lift,loaded:t>=.54&&t<5.64,
    activity:side>.12?'yield':t<1.16?'pickup':t<5.1?'carry':t<6.1?'unload':'return'}
}
