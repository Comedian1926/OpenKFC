import {streets} from '../capital/course.js'
import {extensionAxes,nearWater,contains,palace,circuit,walls,distance} from '../capital/plan.js'
import {addressKey} from '../capital/trades.js'

// Walk the same survey stations after routing the street around a hollow.
// Anchor pairs of pedestrian loops in world space, not to the moving camera.
const edges=walls.map(w=>[w.x,w.z,...w.point(w.len)])
// The normal of a mitred join jumps at a corner. Blend the tangent over
// the last two strides on either side so companions stay on the same side.
function guide({base,legs}){
  if(legs.length===1)return null
  const vertical=base[0]===base[2],origin=vertical?base[0]:base[1]
  const pieces=legs.map(([x,z,u,v])=>{
    const [a,b,c,d]=vertical?[z,v,x,u]:[x,u,z,v]
    return {a,b,c,slope:(d-c)/(b-a)}
  })
  function at(t){
    const p=pieces.find(o=>(t-o.a)*(t-o.b)<=0)
    return p?p.c+(t-p.a)*p.slope:origin
  }
  return {project(along,across,yaw=0){
    const slope=(at(along+2.3)-at(along-2.3))/4.6
    const r=(across-origin)/Math.hypot(1,slope)
    const k=along-slope*r,u=at(along)+r
    return vertical?{x:u,z:k,yaw:yaw+Math.atan(slope)}:{x:k,z:u,yaw:yaw-Math.atan(slope)}
  }}
}
const links=streets.slice(-extensionAxes.length).filter(({base})=>base[4]>=8)
  .map(street=>({line:street.base,frame:guide(street)}))
function segment(line,index,side,frame){
  const [x,z,a,b,width]=line,vertical=x===a
  const along=48*index
  const lo=Math.max(along-22,Math.min(vertical?z:x,vertical?b:a)+2)
  const hi=Math.min(along+22,Math.max(vertical?z:x,vertical?b:a)-2)
  if(hi-lo<23)return null
  const center=(vertical?x:z)+side*(width*.5-1.37)
  const id=addressKey(vertical?center:along,vertical?along:center)
  const point=(t,u)=>frame?frame.project(t,u):vertical?{x:u,z:t}:{x:t,z:u}
  const {x:cx,z:cz}=point((hi+lo)/2,center)
  if((Math.abs(cx)<415&&cz> -440&&cz<330)||!contains(circuit,cx,cz)||contains(palace,cx,cz))return null
  if(edges.some(e=>distance(cx,cz,e)<(hi-lo)/2+12))return null
  for(let p=lo-1;p<=hi+1;p+=.9)for(const n of [-1,0,1]){
    const {x,z}=point(p,center+n)
    if(nearWater(x,z))return null
  }
  const route=[vertical?'z':'x',lo,hi,center,.54,1,.91+(id%17)*.019]
  if(frame)route.push(frame)
  return {id,cx,cz,route}
}
export function avenueRoutes(){
  const cache=new Map()
  return (eye,quiet,low)=>{
    const rows=[],range=low?38:59
    for(const [n,{line,frame}] of links.entries()){
      if(distance(eye.x,eye.z,line)>range+(frame?42:0))continue
      const k=Math.round((line[0]===line[2]?eye.z:eye.x)/48)
      for(let i=k-1;i<=k+1;i++)for(const sign of [-1,1]){
        const key=n+'/'+i+'/'+sign
        if(!cache.has(key))cache.set(key,segment(line,i,sign,frame))
        const row=cache.get(key)
        if(!row||quiet&&row.id%3)continue
        const r=Math.hypot(row.cx-eye.x,row.cz-eye.z)
        if(r<range)rows.push({...row,r})
      }
    }
    rows.sort((a,b)=>a.r-b.r)
    return rows.slice(0,quiet?1:low?3:7)
  }
}

// Break long residential runs into short out-and-back walks. Turns are
// inset from every junction and leave room for the player's sidestep.
export function alleyWalks(p,quiet,low,lines){
  const rows=[]
  for(const line of lines){
    const {x,z,w,d,width,axis}=line
    const length=2*(w+d)
    if(length<13)continue
    const n=Math.ceil(length/33),step=length/n
    for(let k=0;k<n;k++){
      const mid=(w?x-w:z-d)+step*(k+.5)
      const off=mid-(w?x:z)
      const cx=axis?x+off*(w?axis[0]:-axis[1]):w?mid:x
      const cz=axis?z+off*(w?axis[1]:axis[0]):w?z:mid
      const id=addressKey(cx,cz),r=Math.hypot(cx-p.x,cz-p.z)
      if(r>(low?43:62)||quiet&&id%3)continue
      const reach=step*.5-1.7
      const route=[w?'x':'z',mid-reach,mid+reach,w?z:x,width>3?.65:.48,1,.84+(id%17)*.021]
      if(axis)route.push(line)
      rows.push({id,r,route})
    }
  }
  rows.sort((a,b)=>a.r-b.r)
  return rows.slice(0,quiet?2:low?4:8)
}
