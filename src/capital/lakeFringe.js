import {lakeRows,lakeLots,lakeBridges} from './jinmingPlan.js'
import {rng} from '../craft.js'
import {addressKey} from './trades.js'
import {lotusBeds} from './lotusBeds.js'

// Leave the central steps, drum platforms and the competitors' turning
// circles clear. Hang rushes along the edge and float leaves farther out.
export const lakeWillows=[
  [-4307,-9],[-4300,-4],[-4297,-.7],[-4269,-1],[-4264,-3],[-4246,.4],
  [-4202,-.8],[-4199,2.8],[-4147,1.4],[-4143,-.6],[-4139,2.7],[-4102,.6],
  [-4291,-31.7],[-4275,-33.6],[-4251,-38.7],[-4244,-40.6],[-4233,-42.7],
  [-4200,-49.9],[-4186,-51.9],[-4163,-55.3],[-4158,-54.8],[-4151,-55.3],
  [-4132,-56.6],[-4100,-56.7],[-4072,-55.8],[-4043,-48.6],[-4023,-54.5],
  [-3979,-53],[-3956,-49.5],[-3931,-55.7],[-3923,-57],[-3917,-55.5],
  [-3904,-56],[-3875,-54.4],[-3871,-53.7],[-3864,-55.6],[-3831,-57],
  [-3809,-56.8],[-3796,-55.8],[-3788,-54.2],[-3768,-45],[-3766,-19],
  [-3777,-10],[-3804,-.3],[-3811,-2],[-3817,1],[-3834,-1],[-3866,.7]
]
const groups=new Map(),key=(i,j)=>i*1024+j
for(let j=1;j<lakeRows.length;j++){
  const [a,b,c]=lakeRows[j-1],[u,v,w]=lakeRows[j]
  const n=Math.ceil((u-a)/8)
  for(const s of [-1,1])for(let i=0;i<n;i++){
    const t=(i+.5)/n,x=a+t*(u-a),z=s>0?b+t*(v-b):c+t*(w-c)
    if(Math.abs(x+4000)<22||lakeBridges.some(q=>Math.abs(q.x-x)<8))continue
    const r=rng(addressKey(x,z)),parts=[]
    if(r()<.24)continue
    const count=4+Math.floor(8*r())
    for(let k=0;k<count;k++){
      const f=(i+(k+.3+r()*.4)/count)/n,p=a+f*(u-a)
      const lily=r()<.35,offset=lily?1.6+r()*1.83:.32+r()*.86
      const q=(s>0?b+f*(v-b):c+f*(w-c))+s*offset
      if(c+f*(w-c)-b-f*(v-b)<offset*2+1)continue
      if(p> -4190&&p< -4084&&q< -12&&q> -48)continue
      if(lakeLots.some(l=>Math.abs(l.x-p)<l.w/2+1.4&&Math.abs(l.z-q)<l.d/2+5.9))continue
      const size=.78+r()*.5
      parts.push({x:p,z:q,l:size,depth:size,height:size*(lily?.86:1.25),
        yaw:r()*6.28,tone:.72+r()*.37,model:lily?'lily':'rush',shift:lily?-1.093:-1.26})
    }
    if(!parts.length)continue
    const id=key(Math.floor(x/144),Math.floor(z/144))
    if(!groups.has(id))groups.set(id,[])
    groups.get(id).push({x,z,parts})
  }
}
// Leave the legacy fringe and willow seed streams intact. Only construct
// the twelve local beds when the streamer first visits the lake.
let planted=false
export function lakeFringe(i,j){
  if(!planted&&j===-1&&i>=-30&&i<=-27){
    for(const bed of lotusBeds()){
      const id=key(Math.floor(bed.x/144),-1)
      if(!groups.has(id))groups.set(id,[])
      groups.get(id).push(bed)
    }
    planted=true
  }
  return groups.get(key(i,j))
}
