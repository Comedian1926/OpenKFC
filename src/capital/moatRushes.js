import {rng} from '../craft.js'
import {moatRuns,onGateBridge} from './moatPlan.js'
import {addressKey} from './trades.js'
import {datum} from './relief.js'

// Space clumps by chainage and assign each clump to one streamed page.
// Do not stamp garden soil or collision proxies into the water.
const rows=new Map(),key=(i,j)=>i*1024+j
for(const {loop:[a,b,c,d],length} of moatRuns){
  const n=Math.floor(length/19)
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t
    const r=rng(addressKey(x,z))
    if(r()<.39)continue
    const side=r()<.54
    const [p,q,u,v]=side?[a,b,d,c]:[d,c,a,b]
    const y=p[0]+(q[0]-p[0])*t,w=p[1]+(q[1]-p[1])*t
    const id=key(Math.floor(y/144),Math.floor(w/144))
    if(!rows.has(id))rows.set(id,[])
    rows.get(id).push({x:y,z:w,p,q,u,v,t,length})
  }
}

export function moatRushes(i,j){
  const row=rows.get(key(i,j))
  if(!row)return null
  for(const o of row){
    if(o.parts)continue
    const {x,z,t,length,p,q,u,v}=o
    const r=rng(addressKey(x,z)),n=3+Math.floor(9*r())
    o.parts=[]
    for(let k=0;k<n;k++){
      const f=t+(k-(n-1)/2)*.89/length
      const lily=r()<.19,spread=lily?.14+r()*.12:.029+r()*.069
      const a=p[0]+(q[0]-p[0])*f,b=p[1]+(q[1]-p[1])*f
      const x=a+(u[0]+(v[0]-u[0])*f-a)*spread,z=b+(u[1]+(v[1]-u[1])*f-b)*spread
      if(onGateBridge(x,z,1.33))continue
      const size=.73+r()*.52
      o.parts.push({x,z,l:size,height:.68+r()*.51,depth:size,yaw:r()*6.28,tone:.76+.32*r(),
        model:lily?'lily':'rush',shift:datum(x,z)-(lily?.366:.442)})
    }
  }
  return row
}
