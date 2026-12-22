import {meshWriter} from '../architecture/mesh.js'
import {screen,rafterEnds,corbel} from '../architecture/joinery.js'
import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table,teaService,hanging} from '../architecture/shops.js'
import {fairFloor as base,fairUpper as upper} from './gateFairPlan.js'

const oak=0x543326,elm=0x936442,reed=0xc29255,lime=0xd7c4a2,ash=0x948678
const signs=[-1,1]

// A parked two-shaft cart, with a low removable bed. Face the shafts
// towards the outer court, leaving the entire next bay for moving traffic.
function cart(m,n,hit){
  const x=-4.83,z=-1.32,y=base+.84
  m.box(x,y,z,2.62,.2,.21,oak)
  m.box(x,y+.17,z,1.83,.17,2.73,elm)
  for(const s of signs){
    m.box(x+s*.86,y+.51,z,.12,.54,2.63,oak)
    for(const v of [-1,0,1])n.box(x+s*.93,y+.6,z+v,.08,.74,.1,reed)
    m.beam([x+s*.72,y-.03,z+.1],[x+s*.62,y-.53,3.21],.14,.16,elm,'wood',true)
    m.box(x+s*.63,base+.17,3,.12,.34,.14,oak)
    const rim=i=>[x+s*1.14,y+.79*Math.sin(i*Math.PI/8),z+.79*Math.cos(i*Math.PI/8)]
    for(let i=0;i<16;i++){
      m.beam(rim(i),rim(i+1),.14,.12,oak)
      if(i%2===0)m.beam([x+s*1.14,y,z],rim(i),.054,.06,elm)
    }
  }
  m.box(x,y+.5,z-1.3,1.65,.51,.1,elm)
  hit(x,z,2.65,2.74,y+.85,base)
  hit(x,1.62,1.57,3.3,y+.04,base)
}

// Separate the weighing pan from the counterweight so the measured load,
// beam and balance are legible through the front opening.
function scales(m,n,hit,h){
  m.box(0,h-.32,0,11.4,.35,.26,oak)
  m.box(-3.73,(h+3)/2,0,.13,h-3,.13,oak)
  m.beam([-5,3.27,0],[-2.52,2.95,0],.13,.14,elm,'wood',true)
  for(const s of signs)for(const t of signs)
    n.beam([-4.55,3.21,0],[-4.55+s*.67,.84,t*.63],.042,.04,reed)
  m.box(-4.55,.78,0,1.43,.14,1.36,oak)
  m.box(-4.55,1.08,0,.92,.49,.79,0xb79a6a,'loom')
  m.box(-2.64,2.53,0,.06,.89,.06,oak)
  m.lathe(-2.64,1.74,0,[[0,0],[.24,0],[.19,.28],[.11,.42],[0,.42]],0x534d43,'stone')
  hit(-4.55,0,1.45,1.39,3.3,base)
  hit(-2.64,0,.47,.47,3.1,1.74)
}

function goods(m,n,hit,{use,h}){
  function bench(x,z,w,y=base){
    m.box(x,y+.44,z,w,.12,.47,elm)
    for(const s of signs)m.box(x+s*(w/2-.18),y+.2,z,.16,.4,.42,oak)
    hit(x,z,w,.47,y+.5,y)
  }
  function counter(x,z,w,d){
    const top=table(m,x,base,z,w,d)
    hit(x,z,w,d,top+.22,base)
    return top
  }
  function parcel(x,y,z,w){
    m.box(x,y+.29,z,w,.58,.82,0xad8354,'loom')
    for(const s of signs)n.box(x+s*w*.26,y+.29,z,.083,.603,.85,oak)
    n.box(x,y+.31,z+.42,.22,.29,.022,0xf4e3ba,'paper')
    n.box(x,y+.39,z+.436,.1,.1,.015,0x9f3f2a)
  }
  if(use==='change'||use==='beam'||use==='tally'){
    if(use==='change')cart(m,n,hit)
    if(use==='beam')scales(m,n,hit,h)
    const x=use==='change'?5.26:use==='tally'?3.71:3.93
    const z=use==='tally'?-2.4:-1.46
    const stacks=use==='tally'?3:2
    for(let i=0;i<stacks;i++){
      for(let j=0;j<2;j++)parcel(x+(j-.5)*1.19,base+.72*i+.1,z,1.09)
      m.box(x,base+.05+i*.72,z,2.62,.1,1.04,oak)
    }
    for(const s of signs)m.box(x+s*1.27,base+.36*stacks,z,.11,.72*stacks,.88,elm)
    hit(x,z,2.68,1.04,base+.72*stacks,base)
    const y=counter(x,.89,2.56,.97)
    for(let j=0;j<4;j++)n.box(x-.53,y+.029+j*.057,.92,.63,.056,.56,j%2?0xdcbc89:0x675e50,'paper')
    n.lathe(x+.39,y,.89,[[.18,0],[.17,.062],[0,.07]],0x362924,'stone')
    if(use==='tally'){
      m.box(-4.42,1.29,-.55,1.42,2.3,3.49,oak)
      for(let i=0;i<4;i++)for(let j=0;j<5;j++){
        n.box(-3.69,.49+i*.54,-1.9+j*.67,.12,.46,.58,elm)
        n.box(-3.6,.5+i*.54,-1.9+j*.67,.08,.08,.18,reed)
      }
      hit(-4.42,-.55,1.74,3.49,2.44,base)
    }
  }else if(use==='letter'){
    // A porter can hand bundles through the open front while the
    // writing desk and pigeon holes face each other across the lane.
    const y=counter(3.45,.37,2.26,1.16)
    bench(3.45,-.82,1.96)
    for(let i=0;i<5;i++)n.box(3.23,y+.017+.034*i,.36,.82,.033,.68,0xe6d3a7,'paper')
    n.lathe(4.2,y,.28,[[.13,0],[.14,.32],[0,.32]],elm,'wood')
    for(const s of signs)n.beam([4.2,y+.29,.28],[4.2+.12*s,y+.66,.28],.034,.04,oak)
    for(let i=0;i<=4;i++)m.box(-4.38,base+.08+i*.54,0,1.24,.13,3.76,elm)
    for(let i=0;i<=5;i++)m.box(-4.38,base+1.16,(i-2.5)*.74,1.24,2.31,.08,oak)
    for(let i=0;i<4;i++)for(let j=-2;j<=2;j++){
      if((i+2*j)%3===0)continue
      n.box(-4.24,base+.29+i*.54,j*.74,.91,.3,.52,i%2?0xab854f:0xe0c196,'paper')
      n.box(-3.76,base+.29+i*.54,j*.74,.08,.31,.08,0x9c3e2f)
    }
    hit(-4.38,0,1.28,3.8,base+2.33,base)
  }else if(use==='wait'){
    for(const x of [-4,0,4]){
      bench(x,-1.44,3.57)
      m.box(x,1.07,-1.76,3.57,.26,.1,elm)
      for(const s of signs)m.box(x+s*1.54,.74,-1.76,.095,.95,.13,oak)
    }
    for(const s of signs){
      m.box(s*5.8,.65,.12,.82,1.02,.87,oak)
      parcel(s*5.8,1.16,.12,.78)
      hit(s*5.8,.12,.84,.87,1.74,base)
    }
  }else if(use==='pickle'){
    for(let i=0;i<4;i++){
      const z=i<2?.72:-.74,x=i%2?-2.31:-.86
      m.lathe(x,base,z,[[.35,0],[.57,.37],[.6,.94],[.46,1.12],[.49,1.19],[0,1.19]],i%3?0x826046:0x536f67,'stone',10)
      n.lathe(x,1.33,z,[[.53,0],[.49,.08],[.11,.21],[0,.21]],reed,'reed',10)
      hit(x,z,1.18,1.18,1.54,base)
    }
  }else if(use==='broth'||use==='steam'){
    const steam=use==='steam',x=steam?-2.42:-3.21,centre=steam?-.61:-.36
    m.box(x,.65,centre,1.65,1.02,2.92,ash,'stone')
    for(const z of [centre-.71,centre+.7]){
      m.box(x+.84,.54,z,.06,.53,.71,0x342720)
      if(steam){
        for(let j=0;j<(z<0?2:4);j++)
          m.lathe(x,1.16+j*.23,z,[[.51,0],[.55,.04],[.55,.21],[.5,.23],[0,.23]],j%2?reed:0xb3834a,'wood',10)
      }else{
        m.lathe(x,1.16,z,[[.38,0],[.65,.21],[.59,.21],[.5,.12],[0,.12]],0x413b34,'stone',12)
        for(let j=-1;j<=1;j++)n.box(x+.28*j,1.31,z,.2,.08,.31,0xe6c597)
      }
    }
    hit(x,centre,1.77,2.92,steam?2.08:1.38,base)
    const y=counter(-x,0,steam?1.85:2.26,.96)
    teaService(n,-x,y,0)
    if(!steam)for(const s of signs)bench(-x,s*.98,2.17)
  }else{
    const y=counter(4.73,.65,2.63,1.12)
    teaService(n,4.73,y,.65)
    bench(4.73,1.86,2.35)
    bench(-4.92,1.24,2.84,upper)
  }
}

// Crosswise flight behind the low hall. Full-sized under-stair partition,
// independent upper landing on either side and a guarded viewing gallery.
function loft(m,n,hit){
  function slab(x,z,w,d){
    m.box(x,upper-.11,z,w,.22,d,elm)
    hit(x,z,w,d,upper,upper-.22)
  }
  slab(0,1.27,14,6.06)
  slab(-5.03,-3.03,3.94,2.54)
  slab(5.03,-3.03,3.94,2.54)
  for(let i=0;i<17;i++){
    const x=(i-8)*.36,y=base+(i+1)*.2
    m.box(x,(base+y)/2,-3.03,.36,y-base,2.54,elm)
    n.box(x,y-.037,-3.03,.381,.074,2.54,oak)
    hit(x,-3.03,.36,2.54,y,base)
  }
  m.box(-3.06,upper+.46,-3.03,.14,.95,2.54,oak)
  hit(-3.06,-3.03,.14,2.54,upper+.94,upper)
  m.box(0,1.77,-1.78,7.88,3.26,.15,lime,'lime')
  hit(0,-1.78,7.88,.15,upper,base)
  for(const [z,w] of [[-1.74,7.98],[4.21,14]]){
    m.box(0,upper+.94,z,w,.14,.17,oak)
    m.box(0,upper+.21,z,w,.14,.14,elm)
    const count=Math.round(w/.41)
    for(let i=0;i<=count;i++)n.box(w*(i/count-.5),upper+.51,z,.082,1,.085,elm)
    hit(0,z,w,.17,upper+1.01,upper)
  }
  m.box(0,upper-.25,4.3,14.5,.46,.44,oak)
  for(const s of signs)silkLamp(n,s*4.2,upper-.17,4.65,.79)
}

export function gateFairKit(art,lot){
  const {use,name,h,w,d,door,bays,recess,open,through,span,rise,wing,hip}=lot
  const m=meshWriter(art),n=meshWriter(art),f=meshWriter(art),contacts=[]
  const hit=(...args)=>contacts.push(args)
  const high=lot.levels===2,a=w/2,b=d/2,pitch=w/bays
  const over=high?.94:open?.68:.78
  const roof={hw:a+over,hd:b+over,eave:h,hip,wing,rise,tint:high?0x637379:open?0x867d70:0x747779}
  if(!hip)Object.assign(roof,{gable:'brick',local:true,lined:true})
  m.box(0,-.06,0,w+.44,through?.4:.38,d+.44,ash,'stone')
  hit(0,0,w+.44,d+.44,base,-.26)
  if(!through)m.box(0,base-.024,0,w,.048,d,elm)
  function wall(x,z,width,depth){
    m.box(x,(base+h)/2,z,width,h-base,depth,lime,'lime')
    m.box(x,.36,z,width+.04,.46,depth+.04,ash,'stone')
    f.box(x,h/2,z,width,h,depth,lime)
    hit(x,z,width,depth,h,base)
  }
  for(const s of signs)wall(s*a,0,.2,d)
  if(!through)wall(0,-b,w,.2)
  for(let j=0;j<=bays;j++){
    const x=j*pitch-a
    m.box(x,h-.29,0,.22,.31,d+.88,oak)
    for(const s of signs){
      const z=s*b
      m.box(x,h/2,z,.25,h,.25,high?0x82402b:elm)
      n.box(x,.28,z,.33,.32,.33,ash,'stone')
      n.box(x,h-.44,z,.58,.17,.48,oak)
      hit(x,z,.28,.28,h)
      if(s===1||through)f.box(x,h/2,z,.26,h,.26,oak)
    }
  }
  for(const s of signs){
    const z=s*(b-recess),lintel=high?upper-.52:h-.58
    m.box(0,h-.32,s*b,w+.44,.37,.34,oak)
    n.face(s===1?0:2)
    rafterEnds(n,w,b,h,over,wing,high)
    for(let i=1;i<bays;i++)corbel(n,i*pitch-a,h-.16,b-.1,high,false)
    n.face(0)
    if(s<0&&!through)continue
    f.box(0,h-.28,s*b,w+.34,.49,.36,oak)
    if(open)continue
    m.box(0,lintel+.16,z,w,.32,.24,oak)
    hit(0,z,w,.24,lintel+.32,lintel)
    for(let j=0;j<bays;j++){
      const x=(j+.5)*pitch-a
      if(Math.abs(door-x)<.01)continue
      const shutter=use==='letter'&&(s<0||x<0)
      const sill=through?1.14:.99
      m.box(x,(sill+base)/2,z,pitch,sill-base,.16,elm)
      const top=through&&!shutter?sill+.065:lintel
      f.box(x,top/2,z,pitch,top,.18,through?elm:lime)
      if(shutter){
        m.box(x,(sill+lintel)/2,z,pitch,lintel-sill,.13,lime,'lime')
        for(const t of signs)n.box(x+t*pitch*.31,(sill+lintel)/2,z,.11,lintel-sill,.21,elm)
      }else if(through){
        for(const t of signs)m.beam([x+t*pitch*.48,lintel,z],[x+t*pitch*.27,lintel-.87,z],.15,.15,elm)
      }else{
        m.box(x,(sill+lintel)/2,z,pitch,lintel-sill,.13,0xdfcb9f,'paper')
        screen(n,x,(sill+lintel)/2,z+.077,pitch-.16,lintel-sill,6,high?2:0)
      }
      m.box(x,sill,z,pitch,.13,.25,oak)
      hit(x,z,pitch,.25,top,base)
    }
    for(const t of signs){
      const x=door+t*(span/2+.05)
      m.box(x,(base+lintel)/2,z,.1,lintel-base,.26,oak)
      hit(x,z,.1,.26,lintel,base)
    }
    if(!through){
      m.box(door,.005,b+.47,span,.13,.5,ash,'stone')
      hit(door,b+.47,span,.5,.07,-.06)
    }
  }
  if(high){
    loft(m,n,hit)
    f.box(0,upper+.26,b,w,.98,.26,elm)
  }
  // Short curtains only above the customer bay. No cloth in the cart lane.
  if(use==='broth'||use==='steam'||use==='pickle'){
    const y=h-.37
    hanging(n,door,y,b+.15,span-.12,.54,use==='steam'?1:use==='broth'?2:3)
  }
  if(!high&&!open)silkLamp(n,door-span/2-.23,h-.26,b+.42,.77)
  goods(m,n,hit,lot)
  tiledRoof(m,2*roof.hw,2*roof.hd,rise,open||!hip?'house':'slate',h,0,null,false,0,0,false,0,roof,over)
  tiledRoof(f,2*roof.hw,2*roof.hd,rise,'house',h,0,null,false,0,0,false,0,{...roof,gable:null,hip:hip||.12})
  hit(0,0,2*roof.hw,2*roof.hd,h+rise,h-.51,roof)
  return {body:m.finish(name),detail:n.finish(name+'·细部'),shell:f.finish(name+'·远景'),contacts}
}
