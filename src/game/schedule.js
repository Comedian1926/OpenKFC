// The measured academy street and south entrance of the watch room.
// Both directions use the same arc length, including the two stone steps.
const path=[[-163.1,56.55],[-163.1,50.7],[-195,50.7],[-204.3,51],[-204.3,43.27]]
const segments=path.slice(1).map(([x,z],i)=>{
  const [a,b]=path[i]
  return {a,b,dx:x-a,dz:z-b,length:Math.hypot(x-a,z-b)}
})
const distance=segments.reduce((sum,s)=>sum+s.length,0)
export const shiftDuration=540
export function duty(hour,key){
  return hour<5||hour>=19||key==='rain'||key==='snow'?'fire-watch':'academy-well'
}

export function watchPosition({hour,forecast,seconds}){
  const {key,from,index}=forecast
  const place=duty(hour,key),tower=place==='fire-watch'
  const previous=duty((hour+23)%24,from)
  const progress=place===previous?1:Math.min(1,(seconds-index*3600)/shiftDuration)
  const moving=progress<1
  let remaining=(tower?progress:1-progress)*distance
  for(const s of segments){
    if(remaining>s.length&&s!==segments.at(-1)){remaining-=s.length;continue}
    const u=Math.min(1,remaining/s.length)
    const x=s.a+u*s.dx,z=s.b+u*s.dz
    const y=x> -204||z>47.88?0:z>47.44?.62/3:z>47?1.24/3:.62
    const yaw=moving?Math.atan2(-s.dz,s.dx)+(tower?0:Math.PI):tower?-Math.PI/2:1.78
    const work=moving?(tower?'正往望火楼':'正往太学公井'):(tower?'楼内值守':'井边当值')
    return {place,moving,progress,x,y,z,yaw,work}
  }
}
