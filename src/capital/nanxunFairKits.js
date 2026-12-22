import {courtKit,frameEnd} from '../gpu/courtPatina.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {screen,rafterEnds,corbel,columnBase} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table,teaService,hanging} from '../architecture/shops.js'
import {sack} from './quayRooms.js'
import {nanxunFloor as base,nanxunRise} from './nanxunFairPlan.js'

const oak=0x503022,elm=0x945d38,lacquer=0x893e2b,reed=0xc79c58,slate=0x727170
const indigo=0x395069,linen=0xeadbb3,celadon=0x55766b,lime=0xd9c8a6,iron=0x443931
const signs=[-1,1],upper=base+nanxunRise

// Faces of the split deck meet the first and last risers. The stair is
// entered from the front, so the cart route never crosses its foot.
function gallery(m,n,block,{w,d,stair}){
  const a=w/2,b=d/2,x=stair*(a-1.34),edge=stair*(a-2.68)
  function deck(u,v,width,depth){
    m.box(u,upper-.12,v,width,.24,depth,elm)
    block(u,v,width,depth,upper,upper-.24)
  }
  deck(-stair*1.34,0,w-2.68,d)
  for(const k of signs)deck(x,k*(b+2.97)/2,2.68,b-2.97)
  for(let i=0;i<18;i++){
    const z=(8.5-i)*.33,y=base+.2*(i+1)
    m.box(x,(base+y)/2,z,2.68,y-base,.33,elm)
    n.box(x,y-.041,z+.16,2.65,.082,.055,oak)
    block(x,z,2.68,.33,y,base)
  }
  m.box(edge,upper/2,0,.17,upper,6.35,lime,'lime')
  block(edge,0,.17,6.35,upper)
  // Protect the upper opening and the low end of the flight.
  m.box(edge,upper+.5,0,.13,1,6.35,elm)
  m.box(x,upper+.5,2.98,2.68,1,.13,elm)
  block(edge,0,.14,6.35,upper+1,upper)
  block(x,2.98,2.68,.14,upper+1,upper)
  const z=b-.08
  for(const y of [.16,.95])m.box(0,upper+y,z,w,.12,.16,lacquer)
  for(let i=1;i<w*2.4;i++){
    const u=i/Math.ceil(w*2.4)*w-a
    n.box(u,upper+.56,z,.066,.84,.09,elm)
    if(i%3===0)n.box(u,upper+1.01,z,.105,.16,.12,reed)
  }
  block(0,z,w,.16,upper+1.02,upper)
  m.box(0,upper-.22,b,w+.54,.39,.49,oak)
  n.box(0,upper-.21,b+.26,w+.48,.089,.056,celadon,'beamPaint')
  for(const k of signs)silkLamp(n,k*(a-.25),upper-.18,b+.51,.96)
}

function stock(m,n,hit,l){
  const {use,w,d}=l,a=w/2,b=d/2
  function bench(x,z,width,y=base){
    m.box(x,y+.42,z,width,.11,.39,elm)
    for(const k of signs)m.box(x+k*(width/2-.17),y+.19,z,.1,.39,.31,oak)
    hit(x,z,width,.39,y+.48,y)
  }
  function bundle(x,z,y,width,depth){
    m.box(x,y+.38,z,width,.76,depth,reed,'loom')
    for(const s of signs)n.box(x+s*width*.29,y+.38,z,.061,.79,depth+.03,oak)
    n.box(x,y+.38,z,width+.03,.78,.056,oak)
    hit(x,z,width,depth,y+.78,y)
  }
  function record(x,z,y){
    const h=table(m,x,y,z,2.08,1.08)
    for(let i=0;i<5;i++){
      n.box(x-.51,h+.056+i*.112,z,.66,.11,.74,i%2?linen:indigo,'paper')
      n.box(x-.51,h+.057+i*.112,z,.056,.114,.75,reed)
    }
    n.box(x+.38,h+.019,z,.91,.038,.73,linen,'paper')
    for(let i=0;i<5;i++)n.box(x+.1+i*.12,h+.041,z,.018,.01,.48,iron)
    n.box(x+.85,h+.1,z+.33,.15,.2,.14,lacquer)
    hit(x,z,2.08,1.08,h+.57,y)
  }
  if(use==='inn'){
    record(4.43,1,base)
    for(const x of [2.63,5.74])for(const z of [-2.12,1.86]){
      m.box(x,upper+.23,z,1.89,.46,3.11,elm)
      m.box(x,upper+.53,z,1.81,.14,3.02,indigo,'loom')
      n.box(x,upper+.76,z-.99,1.22,.32,.51,linen,'loom')
      n.box(x,upper+.71,z+.86,1.76,.22,.94,celadon,'loom')
      hit(x,z,1.89,3.11,upper+.94,upper)
    }
    bench(-2.7,-2.44,2.7)
    const h=table(m,-2.7,base,-1.46,2.52,1)
    teaService(n,-2.7,h,-1.46)
    hit(-2.7,-1.46,2.52,1,h+.31,base)
  }else if(use==='bond'){
    for(let i=0;i<3;i++)bundle(-4.15,i*1.9-1.9,base,2.27,1.61)
    record(-3.91,0,upper)
    bench(-3.91,-1.04,1.72,upper)
    for(const k of signs)bench(-3.91,k*2.73,2.11,upper)
  }else if(use==='derrick'){
    // Two sling lines run over a braced lifting beam to a hand wheel.
    // Both platforms are off centre, the full middle bay is clear.
    for(const k of signs){
      const x=k*4.61
      m.box(x,.41,0,3.66,.54,4.6,elm)
      hit(x,0,3.66,4.6,.68,base)
      m.box(x,4.55,0,.29,.41,d,oak)
      for(const t of signs){
        m.beam([x,3.57,t*b],[x,4.47,t*(b-1.18)],.19,.19,elm)
        m.box(x,2.34,t*b,.24,4.67,.24,elm)
        hit(x,t*b,.24,.24,4.67)
        n.box(x,3.19,t*.55,.046,2.5,.046,reed)
        n.beam([x,2,t*.55],[x+t*1.02,1.5,0],.047,.047,reed)
      }
      bundle(x,0,.68,2.2,1.39)
      for(let i=0;i<10;i++){
        const p=j=>[x+.69*Math.cos(j*Math.PI/5),1.8+.69*Math.sin(j*Math.PI/5),b-.24]
        n.beam(p(i),p(i+1),.1,.1,iron)
        if(i%2===0)n.beam([x,1.8,b-.24],p(i),.071,.071,elm)
      }
      m.box(x,1.8,b-.3,.18,.18,.8,oak)
      hit(x,b-.24,1.47,.17,2.54,1.06)
    }
  }else if(use==='porters'){
    for(const k of signs){
      bench(k*2.84,-.84,2)
      m.box(k*2.8,2.52,1.32,2.79,.135,.16,oak)
      for(const x of [1.4,4.2])m.beam([k*x,2.52,1.32],[k*x,2.81,b],.11,.13,elm)
      for(let i=0;i<4;i++)m.beam([k*(2.32+.22*i),base,.6],[k*(2.65+.22*i),2.78,1.25],.07,.07,reed)
      hit(k*2.8,.92,1.13,.73,2.8)
    }
  }else if(use==='rest'){
    for(const k of signs)bench(k*2.83,-.55,3.97)
  }else if(use==='bale'){
    for(const k of signs)for(let j=0;j<3;j++){
      const z=j*1.94-1.94
      for(let i=0;i<1+(j===1?0:1);i++)bundle(k*4,z,base+i*.79,2.99,1.72)
    }
  }else if(use==='mat'){
    for(const k of signs){
      const x=k*3.88
      for(const s of signs)m.box(x+1.35*s,1.56,0,.15,2.84,1.62,oak)
      for(let j=0;j<3;j++){
        const y=.32+j*.81
        m.box(x,y,0,2.75,.12,1.51,elm)
        for(const s of signs){
          m.box(x+s*.63,y+.37,0,1.12,.61,1.34,j%2?reed:linen,'loom')
          n.box(x+s*.63,y+.37,0,1.13,.63,.12,indigo)
        }
      }
      hit(x,0,2.85,1.62,2.99)
    }
  }else if(use==='shade'){
    for(const k of signs){
      const x=k*2.81
      m.box(x,.42,0,.58,.56,.6,slate,'stone')
      m.box(x,1.45,0,.076,2.7,.076,elm)
      const at=i=>[x+1.27*Math.cos(i*Math.PI/6),2.03,1.27*Math.sin(i*Math.PI/6)]
      const tip=[x,2.61,0]
      for(let i=0;i<12;i++){
        m.quad('loom',i%3===0?linen:k>0?lacquer:celadon,at(i+1),at(i),tip,tip)
        n.beam([x,2.54,0],at(i),.042,.042,reed)
      }
      hit(x,0,.6,.6,2.81)
      hit(x,0,2.54,2.54,2.61,2.03)
    }
  }else if(use==='basket'){
    for(const k of signs)for(const u of [-.43,.43]){
      const x=k*1.94+u
      m.lathe(x,base,0,[[.28,0],[.4,.72],[.34,.72],[.26,.13],[0,.13]],reed,'wood',10)
      for(const y of [.31,.67])n.lathe(x,y,0,[[.32+(y-.31)*.17,0],[.34+(y-.31)*.17,.055]],oak,'wood',10)
      hit(x,0,.8,.8,.86)
    }
  }else if(use==='rope'){
    for(const k of signs){
      const x=k*2.35
      for(const s of signs)m.box(x+s*.81,1.3,0,.12,2.45,.31,elm)
      m.box(x,2.25,0,1.83,.17,.16,oak)
      for(let j=0;j<3;j++)for(let i=0;i<12;i++){
        const point=t=>[x+(.48+j*.075)*Math.cos(t*Math.PI/6),1.55+.79*Math.sin(t*Math.PI/6),.11+j*.08]
        n.beam(point(i),point(i+1),.094,.089,j===2?linen:reed)
      }
      hit(x,.09,1.75,.52,2.54)
    }
  }else if(use==='water'){
    for(const k of signs){
      const x=k*3.12,y=table(m,x,base,-.5,2.26,1.12)
      teaService(n,x,y,-.5)
      hit(x,-.5,2.26,1.12,y+.3)
      for(const s of signs)bench(x,-.5+s*1.16,1.83)
    }
  }else if(use==='deed'){
    record(-2.57,0,base)
    bench(-2.57,-1.02,1.98)
    for(const k of signs)m.box(2.77+k*.91,1.46,0,.13,2.68,.81,elm)
    for(let i=0;i<4;i++){
      m.box(2.77,.28+.69*i,0,1.87,.083,.78,oak)
      for(let j=0;j<6;j++)n.box(2.09+j*.269,.57+.69*i,0,.245,.5,.71,(i+j)%3?linen:indigo,'paper')
    }
    hit(2.77,0,1.98,.81,2.81)
  }else if(use==='meal'){
    const x=a-1.29
    m.lathe(-x,base,-.43,[[.84,0],[.83,.91],[.74,1.29],[.51,1.57],[.26,1.71],[.21,1.71],[.17,1.59],[0,1.59]],0x935b3f,'stone',12)
    n.box(-x,.61,.41,.66,.48,.049,iron,'stone')
    hit(-x,-.43,1.68,1.77,1.85)
    const y=table(m,x,base,-.33,1.66,1)
    for(let i=-1;i<=1;i++)n.lathe(x+i*.42,y,-.33,[[.17,0],[.2,.04],[.18,.09],[0,.11]],reed,'wood',9)
    hit(x,-.33,1.66,1,y+.11)
    sack(n,x,base,-1.44,true)
    hit(x,-1.44,.73,.73,.95)
  }
}

export function nanxunFairKit(art,l){
  const {name,w,d,h,bays,span,form,use,stair,through,recess,over,rise,hip,wing}=l
  const a=w/2,b=d/2,pitch=w/bays,open=form==='open'
  const m=meshWriter(art),n=meshWriter(art),f=meshWriter(art),contacts=[]
  const block=(x,z,width,depth,top,min=0,roof)=>contacts.push([x,z,width,depth,top,min,roof])
  const roof={hw:a+over,hd:b+over,eave:h,hip,rise,wing,tint:stair?0x596e77:open?0x8c7b69:0x777675}
  if(!hip)Object.assign(roof,{gable:'brick',local:true,lined:true})
  if(stair)roof.sweep=.24
  m.box(0,-.083,0,w+.44,.446,d+.44,slate,'stone')
  block(0,0,w+.44,d+.44,base,-.306)
  function panel(x,z,width,depth,y,top){
    m.box(x,(top+y)/2,z,width,top-y,depth,lime,'lime')
    f.box(x,(top+y)/2,z,width,top-y,depth,lime,'lime')
    block(x,z,width,depth,top,y)
  }
  for(const s of signs){
    if(!open)panel(s*a,0,.2,d,base,h)
    else m.beam([s*a,h-1.12,-b],[s*a,h-.29,-b+1.24],.151,.151,elm)
    if(s<0&&!through)panel(0,-b,w,.2,base,h)
    const z=s*b,lintel=stair?upper-.54:h-.62
    m.box(0,h-.3,z,w+.35,.33,.32,oak)
    f.box(0,h-.29,z,w+.33,.36,.32,oak)
    n.face(s>0?0:2)
    rafterEnds(n,w,b,h,over,wing,!!stair)
    for(let j=0;j<=bays;j++){
      const x=pitch*j-a
      m.box(x,h/2,z,.23,h,.23,stair?lacquer:elm)
      if(s>0||through||open)f.box(x,h/2,z,.23,h,.23,oak)
      block(x,z,.24,.24,h)
      n.box(x,.23,b,.38,.21,.38,slate,'stone')
      if(stair)columnBase(n,x,.05,b,true)
      if(j&&j<bays)corbel(n,x,h-.15,b-.14,!!stair,false)
      if(s>0)m.box(x,h-.35,0,.21,.27,d+.68,elm)
    }
    n.face(0)
    if(s<0&&!through)continue
    m.box(0,.002,s*(b+.35),span,.156,.26,slate,'stone')
    block(0,s*(b+.35),span,.26,.08,-.076)
    if(stair&&s<0)panel(0,-b,w,.18,upper,h)
    if(open)continue
    const v=s*(b-recess)
    m.box(0,lintel+.19,v,w,.38,.24,oak)
    f.box(0,lintel+.19,v,w,.38,.24,oak)
    block(0,v,w,.24,lintel+.38,lintel)
    for(let j=0;j<bays;j++){
      if(j===(bays-1)/2)continue
      const x=(j+.5)*pitch-a,sill=through?.94:1.14,solid=form==='store'||use==='rope'
      const top=through?sill:lintel
      f.box(x,top/2,v,pitch,top,.18,through?elm:lime)
      m.box(x,(base+sill)/2,v,pitch,sill-base,.19,elm)
      m.box(x,sill,v,pitch,.11,.28,oak)
      if(!through){
        m.box(x,(sill+lintel)/2,v,pitch,lintel-sill,.116,solid?lime:linen,solid?'lime':'paper')
        if(!solid)screen(n,x,(sill+lintel)/2,v+.07,pitch-.21,lintel-sill,6,stair?2:0)
        else for(const k of signs)m.box(x+k*pitch*.33,(sill+lintel)/2,v,.13,lintel-sill,.19,oak)
      }else for(const k of signs)m.beam([x+k*pitch*.47,lintel,v],[x+k*pitch*.24,lintel-.71,v],.138,.138,elm)
      block(x,v,pitch,.28,top+.055,base)
    }
    if(recess)for(const k of signs){
      m.box(k*(span/2+.09),lintel/2,v,.18,lintel,.28,lacquer)
      block(k*(span/2+.09),v,.18,.28,lintel)
    }
    if(s>0&&!stair&&!through){
      if(recess)hanging(n,0,h-.43,b+.16,span-.1,.64,use==='meal'?1:2)
      else silkLamp(n,-pitch/2,h-.27,b+.41,.81)
    }
  }
  if(stair){
    gallery(m,n,block,l)
    f.box(0,upper+.24,b,w,1.04,.27,lacquer)
    // Privacy screens above the inn's outer rails leave a central
    // viewing bay. The exchange has an open watch gallery instead.
    if(use==='inn')for(const s of signs){
      const y=upper+1.02,height=h-.41-y
      for(const j of [1,2]){
        const x=s*j*pitch
        m.box(x,y+height/2,b-.08,pitch,height,.09,linen,'paper')
        screen(n,x,y+height/2,b-.03,pitch-.23,height,6,1)
      }
      block(s*1.5*pitch,b-.08,pitch*2,.1,y+height,y)
      f.box(s*1.5*pitch,y+height/2,b-.08,pitch*2,height,.1,linen)
    }
  }
  const limits=frameEnd(m),shell=frameEnd(f)
  stock(m,n,block,l)
  tiledRoof(m,2*roof.hw,2*roof.hd,rise,stair||use==='shade'?'slate':'house',h,0,null,false,0,0,false,0,roof,over)
  tiledRoof(f,2*roof.hw,2*roof.hd,rise,'house',h,0,null,false,0,0,false,0,{...roof,gable:null,hip:hip||.08})
  block(0,0,2*roof.hw,2*roof.hd,h+rise,h-.5,roof)
  return courtKit({body:m.finish(name),detail:n.finish(name+'·细作'),shell:f.finish(name+'·远景'),contacts},h,limits,shell)
}
