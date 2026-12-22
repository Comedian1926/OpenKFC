import {Vector4} from 'three'

// The river collision plane sits 3 cm above the rendered mean waterline.
export const waterAnchor=-1.06
export const lifetime=1.35

export function swimWake(){
  const marks=Array.from({length:8},()=>new Vector4(0,0,-10,0))
  let x,z,wet=false,cycle=0,index=0,last=-10
  function update(state,t,dt){
    const p=state.p,dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz)
    x=p.x;z=p.z
    const contact=state.swimming
    if(!(d<=Math.max(.5,dt*16))){
      for(const mark of marks)mark.w=0
      last=-10;cycle=state.stroke;wet=contact
      return 0
    }
    const landing=contact&&!wet
    wet=contact
    if(!wet)return 0
    if(!landing&&Math.floor(state.stroke)===Math.floor(cycle))return 0
    cycle=state.stroke
    const power=landing?1.55:.24+.64*state.swimSpeed
    const reach=landing?0:.37
    for(const side of landing?[0]:[-1,1]){
      const offset=side*reach
      const angle=d>.001?Math.atan2(dx,-dz):state.yaw
      const cos=Math.cos(angle),sin=Math.sin(angle)
      marks[index].set(x+offset*cos+reach*sin,z+offset*sin-reach*cos,t,power)
      index=(index+1)%marks.length
    }
    last=t
    return landing||state.swimSpeed>.08?power:0
  }
  return {marks,update,active:t=>t-last<lifetime}
}
