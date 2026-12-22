import {Vector3} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {rng} from '../craft.js'

const {sin,cos,PI}=Math
const bark=0x69432c,heart=0xb58b59,cord=0xc3a468

// Cross sleepers under two courses of rails, through stakes outside.
// Leave the joints and the pitched upper faces of the ballast exposed.
function crib(m,fine){
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      const x=s*1.04,z=k*.583
      m.box(x,.405,z,.128,.99,.132,bark)
      if(fine){
        m.box(x,.9,z,.116,.012,.12,heart)
        for(const y of [.52,.56,.6])m.box(x,y,z,.152,.031,.153,cord)
        m.beam([x,.52,z+k*.078],[x-s*.28,.688,z-k*.19],.036,.034,cord)
      }
    }
    for(const y of fine?[.156,.565]:[.41]){
      m.box(0,y,s*.458,2.66,fine?.17:.53,.13,0x805635)
      m.box(s*1.168,y+.103,0,.137,fine?.145:.48,1.33,0x936743)
    }
    if(fine)m.box(s*.72,.008,0,.245,.152,1.23,bark)
  }
  m.box(0,.245,0,2.218,.596,.806,0x70624d,'stone')
  const r=rng(132),n=fine?6:3
  for(let i=0;i<n;i++)for(let j=0;j<(fine?3:1);j++){
    const w=1.08/n,d=fine?.13:.392,x=(2*i+1-n)*w,z=fine?(j-1)*.26:0
    const y=.63+.18*r(),c=[0xb0a287,0x887c68,0x978978,0x827970][(i+j*3)%4]
    const ring=[[-1,-.72],[-1,.55],[-.57,1],[.8,1],[1,.4],[.89,-1],[-.45,-1]]
    const lower=ring.map(([a,b])=>[x+w*a,.47,z+d*b])
    const upper=ring.map(([a,b])=>[x+w*a*(.66+.29*r()),y-.08*r(),z+d*b*.88])
    const peak=[x+.15*w,y+.045,z-.12*d]
    for(let t=0;t<ring.length;t++){
      const k=(t+1)%ring.length
      m.quad('stone',c,lower[t],lower[k],upper[k],upper[t],undefined,.78)
      m.quad('stone',c,upper[t],upper[k],peak,peak)
    }
  }
}

// A bundle rests in paired skids. Unequal cut ends open out beyond the
// three rope turns. Keep the same profile in the long view.
function bundle(m,fine){
  for(const x of [-.85,.85]){
    m.box(x,.033,0,.19,.204,1.12,bark)
    for(const s of [-1,1])m.beam([x,-.05,.26*s],[x,.51,.48*s],.105,.12,0x85613d,'wood',true)
  }
  const n=fine?16:8,r=rng(805)
  const ring=(i,x,radius)=>[x,.427+.303*radius*cos(2*PI*i/n),.382*radius*sin(2*PI*i/n)]
  for(let i=0;i<n;i++){
    const a=-1.23,b=1.23
    const tint=[0x674631,0xa97b46,0x89603b,0x7c592b][i%4]
    m.quad('wood',tint,ring(i,a,.94),ring(i+1,a,.94),ring(i+1,b,.94),ring(i,b,.94))
    for(const x of [a,b]){
      const p=ring(i,x,.94),q=ring(i+1,x,.94),k=ring(i,x,0)
      m.quad('wood',bark,...(x<0?[q,p]:[p,q]),k,k)
    }
    if(fine)m.beam(ring(i,a-.23*r(),.94),ring(i,b+.23*r(),.94),.066,.066,tint,'wood',true)
    for(const x of [-.85,0,.85]){
      const a=x-.046,b=x+.046
      m.quad('wood',cord,ring(i,a,1.083),ring(i+1,a,1.083),ring(i+1,b,1.083),ring(i,b,1.083))
    }
  }
}

// V drives the existing wind shader. The oat-like panicles bend east
// over the last node while the lower sedges form broad, folded fans.
function marsh(m,plume,fine){
  const r=rng(plume?863:57)
  function blade(c,a,b,d,e,light){
    const v=p=>Math.max(0,p[1])*.81
    m.quad('vine',c,a,b,d,e,[0,v(a),1,v(b),1,v(d),0,v(e)],light)
  }
  for(let i=0;i<(fine?16:7);i++){
    const a=i*2.4+r()*.55,c=cos(a),s=sin(a),l=.19+.35*r(),h=.93-.99*l+.18*r()
    const at=(t,k)=>{
      const w=k*(fine?.041:.083)*sin(PI*(.14+.86*t)),u=.08+t*l
      return [u*c-s*w,h*t-.092+.69*l*sin(PI*t)+w*.52,u*s+c*w]
    }
    const tint=[0x839344,0x9d9b54,0x617d41,0x77833d][i%4]
    const n=fine?3:1
    for(let j=0;j<n;j++){
      const p=j/n,q=(j+1)/n,tip=at(q,0)
      blade(tint,at(p,-1),at(p,1),j===n-1?tip:at(q,1),j===n-1?tip:at(q,-1),.62+.43*q)
    }
  }
  if(!plume)return
  for(let i=0;i<(fine?4:2);i++){
    const h=1.42-.12*i,dx=cos(i*2.4)*.18,dz=sin(i*2.4)*.26
    const at=(t,w)=>[dx*t+.23*t*t+w,h*t-.06,dz*t+w*.62]
    blade(0xa19349,at(0,-.014),at(0,.014),at(.8,.011),at(.8,-.011),.88)
    for(let j=0;j<(fine?6:1);j++){
      const t=.8+j*.032,u=fine?.056:.094,p=at(fine?t+.095:1.05,j%2?-.03:.04)
      blade(j%2?0xc5ac67:0xdbc18a,at(t,-u),at(t,u),p,p,1.06)
    }
  }
}

// Soft water willow in three growth habits. A short cluster, vertical
// rods and a bowed crown have distinct branch paths even after leaf fall.
function willow(m,kind,fine){
  const [count,spread,height,bow]={
    shoot:[4,.24,.91,.03],rod:[6,.54,2.23,.12],arch:[8,1.04,2.54,.81]
  }[kind]
  const r=rng(count*973)
  for(let i=0;i<count;i++){
    const a=2.4*i+r()*.43,c=cos(a),s=sin(a),span=spread*(.53+.47*i/count)
    const h=height*(1.07-.34*i/count+.15*r())
    const node=(t,w=0)=>{
      const u=(.09+t*t*.91)*span
      return [c*u-s*w,h*t+bow*sin(PI*t)-.085,s*u+c*w]
    }
    const n=fine?4:2
    for(let j=0;j<n;j++){
      const p=j/n,q=(j+1)/n,w=(.012+.0028*count)*(1-.76*p)
      const ring=(t,k)=>{
        const [x,y,z]=node(t),angle=2*PI*k/3-a
        const radius=(.012+.0028*count)*(1-.76*t)
        return [x+radius*cos(angle),y,z+radius*sin(angle)]
      }
      if(fine){
        for(let k=0;k<3;k++)m.quad('vine',k?0x745032:0x94633a,
          ring(p,k),ring(q,k),ring(q,k+1),ring(p,k+1),[0,0,1,0])
      }else m.quad('vine',0x80532f,node(p,-w),node(p,w),node(q,w*.74),node(q,-w*.74),[0,0,1,0])
    }
    const small=kind==='shoot',scale=small?.52:1
    for(let j=0;j<(fine?small?4:6:2);j++){
      const t=[1,.5,.75,.25,.875,.625][j],b=a+j*2.4
      const lo=Math.floor(t*n)/n,hi=Math.min(1,lo+1/n)
      const [x,y,z]=node(lo).map((p,k)=>p+(node(hi)[k]-p)*(t-lo)*n)
      const hang=kind==='arch'&&j!==3
      const u=.002+.25*((i+j)%2+(hang?2:0)),dx=cos(b),dz=sin(b)
      const leaf=(f,k)=>{
        const w=k*scale*(fine?.21:.3)*(.58+.42*f),d=scale*f*(hang?.32:.43)
        return [x+d*dx-dz*w,y+scale*((hang?-.94:.42)*f+.16*sin(PI*f)),z+d*dz+dx*w]
      }
      const tint=[0x6c863e,0x88a851,0x577842,0x96a655][(i+j)%4]
      const parts=fine?2:1
      for(let k=0;k<parts;k++){
        const p=k/parts,q=(k+1)/parts,v=.503+.493*p,e=.503+.493*q
        m.quad('leaves',tint,leaf(p,-1),leaf(p,1),leaf(q,1),leaf(q,-1),[u,v,u+.246,v,u+.246,e,u,e],.69+.35*t)
      }
    }
  }
}

export function northMoatKits(art,leaves){
  const kits={}
  for(const kind of ['crib','bundle','rush','plume','shoot','rod','arch']){
    kits[kind]=[true,false].map(fine=>{
      const m=meshWriter({...art,leaves})
      if(kind==='crib')crib(m,fine)
      else if(kind==='bundle')bundle(m,fine)
      else if(kind==='rush'||kind==='plume')marsh(m,kind==='plume',fine)
      else willow(m,kind,fine)
      const parts=m.finish('北濠·'+kind).children
      // Blend the folded card normals into the crown on both LODs.
      for(const part of parts)if(part.material===leaves){
        const {position,normal}=part.geometry.attributes
        const v=new Vector3(),n=new Vector3()
        for(let i=0;i<position.count;i++){
          v.fromBufferAttribute(position,i)
          v.y=.25+.16*v.y
          v.normalize()
          n.fromBufferAttribute(normal,i)
          if(n.dot(v)<0)n.negate()
          n.lerp(v,.68).normalize()
          normal.setXYZ(i,n.x,n.y,n.z)
        }
      }
      return parts
    })
  }
  return kits
}
