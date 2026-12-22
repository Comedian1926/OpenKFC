import {screen} from '../architecture/joinery.js'
import {porcelain} from '../architecture/shops.js'
import {registryStation} from './registryWardPlan.js'

const oak=0x503022,elm=0x915835,reed=0xc9a361,jade=0x547a70,red=0x9e402e,both=[-1,1]

// The winding wheel sits beyond the free end of the thread bench. Eight
// spokes, doubled rims, crank and feet share one low side-bay contact.
function wheel({m,n,block},l){
  const x=l.levels>1?-.99:-1.08,z=l.levels>1?-1.86:-1.05,y=1.01
  for(const t of both){
    const u=x+t*.24
    m.box(u,.25,z,.16,.18,1.56,elm)
    m.box(u,.64,z,.11,.94,.13,oak)
    const point=i=>[x+t*.14,y+.656*Math.cos(i*Math.PI/8),z+.656*Math.sin(i*Math.PI/8)]
    for(let i=0;i<16;i++){
      m.beam(point(i),point(i+1),.064,.076,elm)
      if(!(i%2))n.beam([x+t*.14,y,z],point(i),.041,.042,reed)
      if(t>0&&!(i%4))n.box(x,point(i)[1],point(i)[2],.34,.052,.052,oak)
    }
  }
  m.box(x,y,z,.89,.11,.11,oak)
  n.box(x+.39,y+.13,z,.076,.32,.075,elm)
  n.box(x+.49,y+.27,z,.23,.063,.068,reed)
  block(x,z,.97,1.56,1.72,.16)
}

// Screen the pillow end of the bed, leaving access from the gallery.
function partition({m,n,block},l,i){
  const h=l.deck[i],u=registryStation(l,i).x,s=Math.sign(u)
  const x=u-s*1.24,z=l.levels>1?-1.93:-1.44,span=l.levels>1?2.1:1
  for(const t of both)m.box(x,h+1.02,z+t*span/2,.1,2.04,.11,oak)
  m.box(x,h+1,z,.071,1.97,span,0xdac59f,'paper')
  n.face(-s>0?1:3,x,z)
  screen(n,0,h+1,.041,span,1.93,6,2)
  n.face(0)
  block(x,z,.13,span+.11,h+2.07,h)
}

function samples({m,n,block},l,i){
  const y=l.deck[i],x=-l.hand*(l.w/2-1.62),z=l.d/2-1.13
  for(const s of both)m.box(x+s*1.24,y+.89,z,.13,1.78,.8,oak)
  for(let j=0;j<3;j++){
    const h=y+.13+j*.57
    m.box(x,h,z,2.48,.095,.83,elm)
    for(let k=-2;k<=2;k++){
      const u=x+k*.45,tint=[red,reed,jade,0x354957][(j+k+2)%4]
      m.beam([u,h+.24,z-.42],[u,h+.24,z+.41],.37,.37,tint,'loom')
      n.box(u,h+.24,z-.431,.13,.13,.04,reed)
      n.box(u,h+.24,z,.39,.39,.058,0xd4c19b,'loom')
    }
  }
  block(x,z,2.61,.84,y+1.78,y)
}

function dressing({m,n,block},l){
  const x=l.w/2-1.4,y=l.deck[1],z=2.51
  m.box(x,y+.68,z,1.72,.13,.83,elm)
  for(const t of both){
    m.box(x+t*.71,y+.32,z,.15,.64,.79,oak)
    porcelain(n,x+t*.58,y+.75,z,.116,.24,jade)
    n.beam([x+t*.31,y+.75,z],[x,y+1.26,z+.08],.054,.05,oak)
  }
  for(let j=0;j<16;j++){
    const point=i=>[x+.41*Math.cos(i*Math.PI/8),y+1.4+.41*Math.sin(i*Math.PI/8),z]
    n.beam(point(j),point(j+1),.046,.052,reed)
    for(const s of both){
      const [a,b]=s>0?[j,j+1]:[j+1,j]
      m.quad('glaze',s>0?0x937143:0xb99754,[x,y+1.4,z],point(a),point(b),point(b))
    }
  }
  block(x,z,1.72,.83,y+1.85,y)
}

export function rooms(kit,l){
  if(l.work==='wheel')wheel(kit,l)
  if(l.work==='mirror')dressing(kit,l)
  if(l.work==='rolls'&&l.levels>1)samples(kit,l,0)
  for(const [i,kind] of l.rooms.entries()){
    if(kind==='bed'&&(l.work==='screen'||l.w>9))partition(kit,l,i)
    if(l.front.length===5&&l.levels>1&&kind!=='bed'&&l.work!=='rolls')samples(kit,l,i)
  }
}
