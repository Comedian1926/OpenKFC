import {Vector3} from 'three'
import {rng} from '../craft.js'

const up=new Vector3(0,1,0),turn=2.399963
const radial=(a,r,y=0)=>new Vector3(r*Math.cos(a),y,r*Math.sin(a))
const foliage=[0x64804a,0x769456,0x537450,0x91a85d,0x719048]
const undergrowth=[0x607d3e,0x799448,0x516b3e,0x8a9a51]

// Sweep the bark around the centreline. Transport the previous ring's
// seam through every elbow so the grain always follows the fork.
function limb(m,path,radii,n){
  let right=new Vector3(1,0,0),last,v=0
  for(const [i,p] of path.entries()){
    const axis=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]).normalize()
    if(Math.abs(axis.dot(right))>.98)right.set(0,0,1)
    const back=axis.clone().cross(right).normalize()
    right=back.clone().cross(axis)
    const ring=[],next=i?v+p.distanceTo(path[i-1])*.79:0
    for(let j=0;j<n;j++){
      const a=j*Math.PI*2/n,r=radii[i]*(1+.055*Math.cos(5*a+next))
      ring.push(p.clone().addScaledVector(right,r*Math.cos(a)).addScaledVector(back,r*Math.sin(a)).toArray())
    }
    if(i)for(let j=0;j<n;j++){
      const k=(j+1)%n
      m.quad('yardBark',0xdad3c9,last[j],last[k],ring[k],ring[j],
        [j/n,v,(j+1)/n,next],.54+.46*Math.min(1,Math.max(0,p.y)))
    }
    last=ring
    v=next
  }
}

// The first two cells of the shared crown atlas contain broadleaf shoots.
// V grows from petiole to tip in both the colour and wind depth passes.
function spray(m,node,angle,slope,length,roll,tone,light,column,fine,fit){
  const dir=radial(angle,1,slope).normalize()
  const side=dir.clone().cross(up).normalize().applyAxisAngle(dir,roll)
  const u=(column+.006)*.25
  const pair=t=>{
    const mid=node.clone().addScaledVector(dir,t*length)
    mid.y+=.13*length*Math.sin(Math.PI*t)
    const edge=side.clone().applyAxisAngle(dir,.35*t).multiplyScalar((.39+.085*t)*length)
    return [fit(mid.clone().sub(edge)),fit(mid.add(edge))]
  }
  let [left,right]=pair(0),v=.003
  for(let t=fine?.5:1;t<=1;t+=.5){
    const [l,r]=pair(t),next=.003+.494*t
    m.quad('yardCrown',tone,left,right,r,l,[u,v,u+.247,next],light*(.51+.57*t))
    left=l;right=r;v=next
  }
}

// Preserve each fork's direction, including its opening towards the sky.
// Retain every other shoot at distance and centre it on the same footprint.
function tuft(m,base,tip,a,length,palette,seed,count,fine,fit=p=>p.toArray()){
  const random=rng(seed)
  for(let j=0;j<count;j++){
    const theta=a+j*turn+(random()-.5)*.91
    const slope=random()*1.92-.66,roll=(random()-.5)*2.65
    const size=length*(.74+.44*random()),tile=random()<.5?0:1
    const tone=palette[Math.floor(random()*palette.length)]
    const t=.22+.78*j/(count-1)
    if(!fine&&j%2)continue
    const node=base.clone().lerp(tip,t)
    if(!fine)node.addScaledVector(radial(theta,1,slope).normalize(),-.19*size)
    spray(m,node,theta,slope,size*(fine?1:1.4),roll,tone,.65+.5*t,tile,fine,fit)
  }
}

export function yardShrub(m,x,z,size,seed,fine,fit){
  const random=rng(seed),phase=random()*6.283
  for(let i=0;i<6;i++){
    const a=phase+turn*i+random()*.48
    const foot=radial(a,.08*size,-.034).add(new Vector3(x,0,z))
    const elbow=foot.clone().add(radial(a-.17,size*.16,size*.29))
    const tip=elbow.clone().add(radial(a+.43,size*(.08+.22*random()),size*(.09+.35*random())))
    if(fine)limb(m,[foot,elbow,tip],[size*.023,size*.014,.003],3)
    else limb(m,[foot,tip],[size*.022,.005],3)
    tuft(m,fine?elbow:foot.clone().lerp(tip,.48),tip,a,.47*size,undergrowth,seed+283*i,8,fine,fit)
  }
}

export function yardTree(m,x,z,size,seed,fine){
  const random=rng(seed),phase=random()*Math.PI*2
  const root=new Vector3(x,0,z),radius=.027*size,clear=2.91
  const crown=size-clear
  // Higher, open-grown limbs seek the light. Below riding height the
  // stem stays inside the original trunk footprint.
  const lean=radial(phase+1.71,.34+.38*Math.abs(Math.sin(seed)))
  // Turn outer leaves back into the allotted light well. A soft limit on
  // both tiers keeps enlarged distant sprays off the roofs and riding lane.
  function fit(p){
    const dx=p.x-x,dz=p.z-z,r=Math.hypot(dx,dz)
    const over=r/size-.266
    const k=over>0?(.266+.074*Math.tanh(over/.074))*size/r:1
    const y=p.y>size*.88?size*(.88+.12*Math.tanh((p.y/size-.88)/.12)):
      p.y<3.26?3.26+.44*Math.tanh((p.y-3.26)/.44):p.y
    return [x+dx*k,y,z+dz*k]
  }
  const trunk=[new Vector3(x,-.16,z),root.clone(),
    root.clone().add(radial(phase,.043,.48)),root.clone().add(radial(phase-.59,.082,1.76))]
  const radii=[radius*1.24,radius,radius*.78,radius*.7]
  // Eight unevenly spaced forks; the last continues the leader. Keep the
  // lower stem inside the foot contact and all scaffolds above the rider.
  for(let i=0;i<8;i++){
    const h=i===0?0:(i-.35+random()*.56)/7
    const leader=root.clone().add(radial(phase+.55*Math.sin(i*1.38),.079+size*.038*h,clear+crown*.59*h))
    trunk.push(leader.addScaledVector(lean,h*.92+.08))
    radii.push(radius*(.62-.5*h))
  }
  limb(m,trunk,radii,fine?10:5)
  if(fine)for(let i=0;i<5;i++){
    const a=phase+i*turn
    limb(m,[root.clone().setY(.31),root.clone().add(radial(a,radius*1.28,.042)),
      root.clone().add(radial(a+.24,radius*2.63,-.128))],[radius*.44,radius*.31,.016],5)
  }
  for(let i=0;i<8;i++){
    const t=i/7,a=phase+i*turn+(random()-.5)*.85
    const reach=size*(.153+.054*random())*(1-.77*t*t)*(1+.26*Math.cos(a-phase-.71))
    const rise=crown*(.28+random()*.17-.16*t)
    const start=trunk[i+4],path=[start]
    for(let j=1;j<=4;j++){
      const u=j/4
      const p=start.clone().add(radial(a+.39*(random()-.5),reach*u,rise*(.66*u+.34*u*u)))
      p.y+=.1*Math.sin(j*1.7+i)
      path.push(p)
    }
    const r=radius*(.34-.21*t)
    limb(m,path,[r,r*.84,r*.67,r*.43,r*.15],fine?5:3)
    for(let j=0;j<5;j++){
      const theta=a+(j===4?0:(j%2?1:-1)*(.66+random()*.96))
      const base=path[Math.min(4,j+1)]
      const extension=size*(.041+.036*random())
      const high=Math.min(size*.96-base.y,crown*(.05+.105*random()))
      const mid=base.clone().add(radial(theta-.22,extension*.56,high*.32))
      const end=base.clone().add(radial(theta,extension,high))
      if(fine)limb(m,[base,mid,end],[r*.38,r*.21,.004],4)
      else limb(m,[base,end],[r*.33,.006],3)
      tuft(m,base,end,theta,size*.126,foliage,seed+863*i+127*j,10,fine,fit)
    }
  }
  const offset=radial(phase+2.13,.38)
  yardShrub(m,x+offset.x,z+offset.z,.71,seed^0x13fd,fine)
}
