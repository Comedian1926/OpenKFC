import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {volumes} from '../architecture/sanctuary.js'
import {split} from '../architecture/storeyLining.js'

const red=0x963421,ox=0x6a2b20,ink=0x42271f,elm=0x895137
const pine=0x30574e,blue=0x41596b,gold=0xc59954,paper=0xe3c89f
const sides=[-1,1]

function roof(m,block,profile,style){
  const {hw,hd,eave,rise,collar}=profile
  tiledRoof(m,hw*2,hd*2,rise,style,eave,0,collar?.map(r=>r*2),false,0,0,false,0,profile)
  block(0,0,hw*2,hd*2,eave+rise,eave-.46,profile)
}

// A silk mounting with a wooden roller at each end. The backboard also
// carries the hanging when seen from the rear of the open gallery.
function hanging(m,n,x,z,y,w,h,painting){
  m.box(x,y,z,w,h,.104,painting?pine:ox)
  n.panel(painting?'landscape':'courtSilk',x,y,z+.059,w-.16,h-.29,painting?0xfff4d7:0xdfb477)
  for(const s of sides){
    m.box(x,y+s*h/2,z,w+.23,.102,.134,ink)
    for(const t of sides)n.box(x+t*(w/2+.11),y+s*h/2,z,.071,.124,.157,gold,'gilt')
  }
}

function writingTable(m,n,block,x,z,y,binding){
  const top=y+.91
  m.box(x,top-.065,z,3.36,.13,1.19,elm)
  for(const s of sides){
    m.box(x+s*1.42,y+.4,z,.14,.8,1.02,ink)
    m.box(x,y+.72,z+s*.48,2.86,.18,.1,ox)
  }
  block(x,z,3.36,1.19,top+.37,y)
  if(binding){
    n.box(x,top+.019,z,2.47,.038,.93,paper,'mulberry')
    const p=(u,v)=>[x+u,top+.044,z+v]
    n.quad('landscape',0xfff3d3,p(-1,.39),p(1,.39),p(1,-.39),p(-1,-.39))
    for(const s of sides){
      const a=x+s*1.21
      n.beam([a,top+.081,z-.56],[a,top+.081,z+.56],.066,.066,ink)
      n.beam([a,top+.081,z-.47],[a,top+.081,z+.47],.148,.148,paper,'mulberry')
    }
  }else{
    for(const s of sides)volumes(n,x+s*1.09,top,z,3+s,s<0?pine:blue)
    n.box(x,top+.018,z,1.18,.036,.81,paper,'mulberry')
    for(let i=-4;i<=4;i++)n.box(x+.106*i,top+.042,z,.018,.01,.53+.04*(i%3),ink)
    n.box(x+.64,top+.073,z+.21,.13,.146,.13,red)
  }
}

function workshop(m,n,block,{use,w,d,h},eave){
  const binding=use==='binding',back=-d/2+.29,front=d/2-1.18
  const wall=(x,z,a,b)=>{
    m.box(x,(h+eave)/2,z,a,eave-h,b,0xd4c2a1,'lime')
    m.box(x,h+.33,z,a+.046,.66,b+.046,ox)
    block(x,z,a,b,eave,h)
  }
  wall(0,back,w,.24)
  m.box(0,eave-.39,front,w,.68,.33,pine)
  for(const s of sides)m.box(s*w/6,(h+eave)/2,front,.19,eave-h,.31,red)
  for(const s of sides){
    wall(s*(w/2-.29),(front+back)/2,.24,front-back)
    const u=s*w/3
    wall(u,front,w/3,.21)
    m.box(u,h+2.09,front+.123,3.22,1.99,.062,paper,'paper')
    for(let j=-4;j<=4;j++)n.box(u+j*.37,h+2.09,front+.186,.061,2.07,.08,ink)
    for(const y of [1.08,1.49,2.69,3.1])m.box(u,h+y,front+.157,3.33,.083,.104,ox)
    silkLamp(n,s*1.8,eave-.68,d/2+.4,.94)
    hanging(m,n,s*3.22,back+.175,h+2.08,1.91,2.68,binding)
  }
  writingTable(m,n,block,0,-1.61,h,binding)
}

function gateScreens(m,n,block,{w,bays,h,d},eave){
  const pitch=w/bays
  m.box(0,eave-.36,0,w+.32,.64,.36,pine)
  m.box(0,eave-.69,0,w+.38,.08,.38,gold,'gilt')
  for(const s of sides){
    for(const j of [.5,1.5,2.5]){
      const x=s*pitch*j
      m.box(x,(h+eave)/2,0,.27,eave-h,.31,ox)
      block(x,0,.27,.31,eave,h)
    }
    // Two folded door leaves at the jambs and a pair of open lattice bays.
    const u=s*pitch/2
    m.box(u,(h+eave-.6)/2,0,.19,eave-h-.6,d-.48,red)
    block(u,0,.21,d-.48,eave,h)
    for(let i=0;i<5;i++)n.box(u,h+.45+.86*i,0,.26,.12,d-.49,ox)
    for(const t of [1,2]){
      const x=s*pitch*t
      m.box(x,h+.48,0,pitch,.96,.23,ox)
      m.box(x,eave-.88,0,pitch,.47,.27,pine)
      for(let j=-5;j<=5;j++)m.box(x+j*pitch/11,(h+eave)/2,0,.097,eave-h-.56,.104,red)
      block(x,0,pitch,.25,eave,h)
      silkLamp(n,x,eave-.6,d/2+.42,1.22)
    }
  }
}

// Each half of the deck owns one stairwell. Both lower and upper beam
// grids run down its sides, never across the flight.
function stair(m,n,block,s,base,y,halfWidth,depth){
  const x=s*6.4,f={x:x-s*halfWidth/2,z:4.2,dx:0,dz:-1,run:.28,steps:30,half:1.14}
  split(halfWidth,depth,f,(a,b,w,d)=>{
    const u=a+s*halfWidth/2
    m.box(u,y-.19,b,w,.38,d,elm)
    block(u,b,w,d,y,y-.38)
  })
  const rise=(y-base)/f.steps
  for(let j=0;j<f.steps;j++){
    const v=f.z-(j+.5)*f.run,top=base+(j+1)*rise
    m.box(x,(top+base)/2,v,2*f.half,top-base,f.run,elm)
    n.box(x,top-.047,v+.14,2*f.half,.078,.054,ox)
    block(x,v,2*f.half,f.run,top,base)
  }
  for(const t of sides){
    const u=x+t*f.half
    m.beam([u,base+1.03,f.z],[u,y+1.03,-f.z],.14,.14,red)
    m.box(u,y+.99,0,.15,.14,2*f.z,red)
    m.box(u,y+.14,0,.14,.15,2*f.z,ox)
    for(let j=0;j<=f.steps;j++){
      const v=f.z-j*f.run
      n.box(u,base+j*rise+.55,v,.082,1.06,.082,ox)
      if(j<f.steps)n.box(u,y+.55,v,.078,.93,.078,pine)
    }
    block(u,0,.16,2*f.z,y+1.06,base)
  }
  m.box(x,y+.52,f.z,2*f.half,1.04,.14,red)
  block(x,f.z,2*f.half,.14,y+1.04,y)
}

// A fixed octagonal book press. Shelves project past the four banks of
// bound volumes, with posts occupying the diagonal corners between them.
function bookPress(m,n,block,y){
  m.lathe(0,y,0,[[1.93,0],[1.93,.23],[1.71,.34],[.91,.34],[.91,3.81]],ox)
  for(const s of sides)for(const t of sides){
    m.box(s*1.13,y+2,t*1.13,.15,3.4,.15,red)
  }
  for(let i=0;i<5;i++){
    const h=y+.41+.66*i
    m.lathe(0,h,0,[[.88,0],[1.84,0],[1.84,.102],[.88,.102]],elm)
    for(let j=0;j<4;j++){
      n.face(j)
      volumes(n,0,h+.102,1.25,3+(j+i)%3,[blue,pine,red][(i+j)%3])
    }
  }
  n.face(0)
  m.lathe(0,y+3.7,0,[[.87,0],[2.09,0],[2.09,.11],[1.62,.35],[.27,.69],[0,.69]],pine)
  m.lathe(0,y+4.38,0,[[.33,0],[.32,.12],[.12,.21],[0,.46]],gold,'gilt',12)
  block(0,0,3.86,3.86,y+4.84,y)
}

export function westCourt(m,n,block,lot,platform,colonnade,railing){
  const {w,d,bays,h,use}=lot,gate=use==='gate',archive=use==='archive'
  const eave=archive?6.02:gate?5.14:4.67
  platform(m,n,block,w,d,h,archive?5.8:gate?3.4:3,gate)
  colonnade(m,n,block,w,d,h,eave,bays)
  if(!archive){
    if(gate)gateScreens(m,n,block,lot,eave)
    else workshop(m,n,block,lot,eave)
    roof(m,block,{hw:w/2+1.29,hd:d/2+1.26,eave,rise:gate?3.02:2.52,
      hip:gate?.78:.46,wing:gate?.89:.54,sweep:.25,tint:gate?0x55776e:0x6b7873},gate?'jade':'slate')
    return
  }

  const floor=h+6,a=12.5,b=6.9
  roof(m,block,{hw:w/2+2.14,hd:d/2+1.91,eave,rise:floor-eave,collar:[a,b],
    wing:1.11,tint:0x537670},'jade')
  for(const s of sides){
    stair(m,n,block,s,h,floor,a,2*b)
    m.box(0,floor-.32,s*b,2*a,.42,.29,pine)
    m.box(s*a,floor-.32,0,.29,.42,2*b,pine)
    // Carry the gallery on inner posts directly under the upper colonnade.
    for(const t of sides)for(const u of [1.6,4.8,8,11.2]){
      const x=s*u,z=5.7*t
      m.lathe(x,h,z,[[.34,0],[.34,.23],[.21,.34],[.18,5.61]],red,'wood',10)
      block(x,z,.49,.49,floor,h)
      m.box(x,floor-.67,z,1.09,.58,.56,ox)
      if(t>0)m.box(x,floor-.53,0,.29,.31,11.8,pine)
    }
    for(const x of [1.6,8,11.2])silkLamp(n,s*x,eave-.67,d/2+.47,1.47)
    for(const x of [9.6,12.8]){
      hanging(m,n,s*x,d/2,eave-2.39,2.79,3.42,false)
      block(s*x,d/2,2.79,.13,eave-.68,eave-4.11)
    }
    writingTable(m,n,block,s*10.64,1.55,h,s<0)
  }
  m.box(0,h+2.18,-7.63,w-.36,4.36,.23,0xc9b798,'lime')
  block(0,-7.63,w-.36,.23,eave,h)
  for(let j=-2;j<=2;j++)hanging(m,n,j*3.2,-7.46,h+2.31,2.44,3.58,j===0)
  writingTable(m,n,block,0,-3.28,h,true)
  railing(m,n,block,2*a-.24,2*b-.24,floor)
  colonnade(m,n,block,22.4,11.4,floor,13.18,7)
  bookPress(m,n,block,floor)
  for(const s of sides){
    // High, narrow end screens frame the view out over the courtyard.
    const x=s*9.6
    m.box(x,floor+1.02,5.7,3.2,2.04,.21,red)
    m.box(x,floor+3.32,5.7,3.2,2.58,.11,paper,'paper')
    for(let j=-4;j<=4;j++)n.box(x+j*.33,floor+3.3,5.78,.064,2.64,.082,ink)
    for(const y of [2.03,2.44,4.18,4.61])m.box(x,floor+y,5.7,3.2,.1,.31,ox)
    block(x,5.7,3.2,.26,floor+4.66,floor)
    for(const u of [1.6,8])silkLamp(n,s*u,12.56,6.13,1.46)
    for(const v of [-2.62,2.62])writingTable(m,n,block,s*9.39,v,floor,v>0)
  }
  roof(m,block,{hw:13.43,hd:7.58,eave:13.18,rise:5.52,hip:.86,wing:1.41,
    sweep:.63,tint:0x50786b,crown:true,bell:true},'jade')
}
