import {meshWriter} from '../architecture/mesh.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {tiledRoof} from '../architecture/roof.js'
import {screen,corbel,rafterEnds} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table,teaService} from '../architecture/shops.js'
import {wheel} from '../architecture/landmarks.js'
import {sack} from './quayRooms.js'

const oak=0x522d20,elm=0x935731,red=0x8d3826,iron=0x493f39,reed=0xc09151
const celadon=0x3c6663,lime=0xd8c7aa,ash=0x968c7c,linen=0xe4cfa1
const sides=[-1,1],floor=.14,rise=3.2

// Iron axle, strakes, lifted shafts and a folding prop under the yoke.
// The grain still waiting for collection goes on the opposite side.
function cart(m,n,block){
  const x=-3.64,z=-1.1,y=floor+.76
  m.box(x,y,z,2.48,.17,.17,iron)
  m.box(x,y+.21,z,1.77,.16,2.5,elm)
  for(const s of sides){
    const u=x+s*.8
    wheel(m,[x+s*1.03,y,z],.695,.13,true,12)
    n.box(x+s*1.13,y,z,.33,.27,.27,oak)
    for(const v of [-2.24,-1.08,.04]){
      m.box(u,y+.62,v,.094,.82,.09,oak)
      n.box(u,y+.83,v,.109,.08,.12,iron)
    }
    for(const h of [.43,.68,.96])m.box(u,y+h,z,.074,.15,2.44,elm)
    m.beam([u,y+.11,-.68],[x+s*.58,y+.36,2.62],.118,.12,oak)
    n.box(x+s*.6,floor+.51,2.32,.09,1.02,.09,elm)
    block(x+s*.69,1.39,.36,2.52,y+.45,floor)
  }
  m.box(x,y+.58,-2.28,1.61,.62,.083,elm)
  block(x,z,2.56,2.5,y+1.04,floor)
}

function scale(m,n,block,h){
  // Short arm carries the pan. The sliding poise hangs from the long arm.
  const x=-2.68,y=2.84
  m.box(x,h-.34,0,.19,.29,4.94,oak)
  for(const s of sides)n.beam([x,h-.39,s*.76],[x,y,0],.046,.046,reed)
  m.box(x,y,-.48,.11,.105,3.12,elm)
  for(let j=0;j<19;j++)n.box(x,y+.055,-.19-j*.093,.11,.013,j%5?.016:.038,iron)
  n.box(x,y-.35,-1.43,.03,.7,.03,reed)
  m.lathe(x,y-.98,-1.43,[[.17,0],[.13,.29],[.04,.38],[0,.38]],iron,'stone',8)
  for(let j=0;j<3;j++){
    const t=j*Math.PI*2/3
    m.beam([x,y,.74],[x+.59*Math.cos(t),1.06,.74+.59*Math.sin(t)],.034,.035,reed)
  }
  m.lathe(x,.9,.74,[[0,0],[.55,.04],[.62,.16],[.55,.16],[0,.09]],iron,'wood',12)
  sack(n,x,.99,.74,true)
  block(x,.74,1.26,1.26,2.96,.88)
  block(x,-1.43,.36,.36,2.94,1.83)
}

function rack(m,n,block,x){
  for(const s of sides){
    m.box(x+s*.77,1.33,-.55,.112,2.38,.13,oak)
    m.box(x+s*.77,.23,-.55,.18,.18,1.4,elm)
  }
  m.box(x,2.38,-.55,1.92,.11,.15,elm)
  for(const k of [-1,0,1]){
    const u=x+.51*k
    n.box(u,2.43,-.47,.065,.066,.48,oak)
    for(let j=0;j<12;j++){
      const point=i=>[u+.201*Math.cos(i*Math.PI/6),1.78+.68*Math.sin(i*Math.PI/6),-.29]
      m.beam(point(j),point(j+1),.069,.075,k?oak:reed)
    }
    n.box(u,1.11,-.29,.16,.134,.106,iron)
    for(const s of sides)n.beam([u,1.1,-.29],[u+s*.12,.41,-.14],.045,.035,elm)
  }
  block(x,-.55,1.92,1.4,2.51,floor)
}

function bins(m,n,block,x){
  for(const s of sides){
    const z=s*1.04
    m.lathe(x,floor,z,[[.72,0],[.85,.95],[.76,.95],[.74,.81]],elm,'wood',12)
    m.lathe(x,floor+.82,z,[[.75,0],[.28,.17],[0,.23]],s>0?0xe5c882:0xc79847,'stone',12)
    for(const h of [.16,.78]){
      const r=.73+h*.137
      n.lathe(x,floor+h,z,[[r,0],[r+.01,.064]],oak,'wood',12)
    }
    n.beam([x-.28,1.11,z],[x+.48,1.61,z+.25],.085,.08,oak)
    n.box(x-.31,1.13,z,.38,.17,.27,reed)
    block(x,z,1.72,1.72,1.31,floor)
  }
}

function refresh(m,n,block,x,y){
  const top=table(m,x,y,0,1.78,.9)
  teaService(n,x,top,0)
  block(x,0,1.78,.9,top+.27,y)
  for(const s of sides){
    m.box(x,y+.41,s*1.04,1.56,.106,.38,elm)
    for(const t of sides)m.box(x+t*.63,y+.19,s*1.04,.12,.38,.28,oak)
    block(x,s*1.04,1.56,.38,y+.46,y)
  }
}

function fittings(m,n,block,{use,h,w}){
  if(use==='scale')scale(m,n,block,h)
  if(use==='shed')cart(m,n,block)
  if(use==='harness')rack(m,n,block,-2.21)
  if(use==='tea'||use==='inn')refresh(m,n,block,use==='inn'?-3.7:-2.54,floor)
  if(use==='tally'||use==='grain')bins(m,n,block,-3.19)
  if(use==='wheel'){
    // A standing truing frame at the open bay and separate unfinished
    // rims behind it. The cross axle is supported at both ends.
    for(const s of sides){
      m.box(-2.72,.23,s*.6,2.38,.18,.21,oak)
      m.box(-2.72,.88,s*.6,.15,1.48,.16,elm)
    }
    m.box(-2.72,1.35,0,.17,.17,1.77,iron)
    wheel(m,[-2.72,1.35,0],1,.131,false,14)
    wheel(m,[2.78,1.05,-1.51],.85,.117,false,0)
    block(-2.72,0,2.38,1.77,2.42,floor)
    block(2.78,-1.51,1.84,.14,1.98,floor)
  }
  for(const s of sides){
    if(use==='water'){
      const x=s*3.47
      m.box(x,.58,0,2.45,.88,.91,ash,'stone')
      for(const t of sides){
        m.box(x,1.09,t*.45,2.45,.23,.1,ash,'stone')
        m.box(x+t*1.19,1.09,0,.11,.23,.92,ash,'stone')
        m.box(x+t*.94,1.51,-.91,.14,2.74,.14,oak)
      }
      m.box(x,2.62,-.91,2.48,.135,.13,elm)
      n.box(x,1.074,0,2.3,.023,.83,celadon,'glaze')
      for(let i=-1;i<=1;i++)n.beam([x+i*.64,2.66,-.91],[x+i*.64,1.48,-.68],.05,.05,reed)
      block(x,-.24,2.5,1.55,2.89,floor)
    }
    if(use==='relay'||(s>0&&['scale','grain','shed'].includes(use))){
      const x=s*(w/2-(use==='relay'?.8:use==='scale'?.83:1.57))
      const cols=w<8?1:2
      m.box(x,.26,0,cols*.88,.24,2.76,oak)
      for(let j=0;j<cols;j++)for(let k=-1;k<=1;k++)
        sack(m,x+(j-(cols-1)/2)*.82,.38,k*.86,k===1&&j===0)
      block(x,0,cols*.88,2.76,1.18,floor)
    }
  }
  if(['harness','tea','wheel'].includes(use)){
    const x=w/3,top=table(m,x,floor,.41,1.81,.84)
    if(use==='tea')teaService(n,x,top,.41)
    else for(let i=0;i<6;i++){
      const z=.16+i*.1
      n.box(x,top+.052,z,1.37,.098,.084,i%2?reed:elm)
      n.box(x+.49,top+.057,z,.12,.11,.092,iron)
    }
    block(x,.41,1.81,.84,top+.27,floor)
  }
}

// The inn turns back across the rear landing to a second flight. Leave
// both landings clear all the way to the middle of the gallery.
function gallery(m,n,block,{w,d,levels,use}){
  const a=w/2,b=d/2
  for(let i=1;i<levels;i++){
    const y=floor+i*rise,hand=i===1?1:-1,x=hand*4.55
    if(i===2){
      // The sleeping floor sits above a second ring of roof tiles. Keep
      // the collar open over the stair, including in the travel model.
      const eave=y-.48,lip={hw:a+.91,hd:b+.91,collar:[a,b],rise:.51,eave,wing:.16,tint:0x657477}
      tiledRoof(m,w+1.82,d+1.82,.51,'house',eave,0,[w,d],false,0,0,false,0,lip)
      block(0,0,w+1.82,d+1.82,y+.03,eave-.27,lip)
      for(const s of sides){
        const span=a-1.6,u=(a+1.6)/2
        m.box(u,y+1.86,s*b,span,1.86,.081,linen,'paper')
        n.face(s===1?0:2)
        screen(n,s*u,y+1.86,b+.071,span,1.86,13,2)
        n.face(0)
        block(u,s*b,span,.16,y+2.79,y+.92)
      }
    }
    function slab(l,r,p,q){
      const u=(l+r)/2,v=(p+q)/2
      m.box(u,y-.1,v,r-l,.2,q-p,elm)
      block(u,v,r-l,q-p,y,y-.2)
    }
    slab(-a,a,-b,-2.4)
    slab(-a,a,2.4,b)
    slab(-a,x-1,-2.4,2.4)
    slab(x+1,a,-2.4,2.4)
    for(const s of sides){
      const u=x+s
      m.box(u,y-rise/2,0,.13,rise,4.8,lime,'lime')
      m.box(u,y+.94,0,.14,.13,4.8,oak)
      for(let j=0;j<=10;j++)n.box(u,y+.47,j*.48-2.4,.086,.94,.086,elm)
      block(u,0,.14,4.8,y+1.01,y-rise)
      m.box(0,y-.15,s*b,w+.46,.31,.46,red)
      m.box(0,y+.91,s*b,w,.127,.16,oak)
      for(let j=0;j<32;j++)n.box(w*((j+.5)/32-.5),y+.44,s*b,.081,.92,.081,elm)
      block(0,s*b,w,.24,y+.98,y-.31)
    }
    m.box(x,y+.94,hand*2.4,2,.13,.14,oak)
    for(let j=1;j<5;j++)n.box(x+j*.4-1,y+.47,hand*2.4,.086,.94,.086,elm)
    block(x,hand*2.4,2,.14,y+1.01,y)
    for(let j=0;j<16;j++){
      const z=hand*(2.25-j*.3),height=.2*(j+1)
      m.box(x,y-rise+height/2,z,2,height,.3,elm)
      n.box(x,y-rise+height-.026,z+hand*.12,2,.052,.06,oak)
      block(x,z,2,.3,y-rise+height,y-rise)
    }
    if(use==='tally'){
      const top=table(m,-2.8,y,0,2.48,1.08)
      for(let j=0;j<6;j++){
        n.box(-3.48,top+.053+j*.106,0,.84,.103,.72,j%2?linen:celadon,'paper')
        n.box(-2.19+j*.07,top+.035,0,.05,.067,.59,reed)
      }
      block(-2.8,0,2.48,1.08,top+.64,y)
      m.box(-4.83,y+1.12,0,.62,2.24,3.59,oak)
      for(let j=0;j<4;j++)for(let k=-2;k<=2;k++)
        n.box(-4.5,y+.29+j*.55,k*.69,.093,.46,.64,elm)
      block(-4.83,0,.77,3.59,y+2.24,y)
    }else if(i===1)refresh(m,n,block,1.94,y)
    else for(const u of [2.11,4.5]){
      m.box(u,y+.26,0,1.8,.52,3.56,oak)
      m.box(u,y+.58,0,1.72,.12,3.45,reed,'loom')
      n.box(u,y+.75,-1.24,1.16,.22,.4,linen,'loom')
      n.box(u,y+.77,1.12,1.68,.26,.84,celadon,'loom')
      block(u,0,1.8,3.56,y+.91,y)
      for(const s of sides)m.box(u+.88,y+1.28,s*1.73,.093,2.56,.093,elm)
      m.box(u+.88,y+1.74,0,.05,1.62,3.44,linen,'loom')
      block(u+.88,0,.1,3.56,y+2.56,y)
    }
  }
}

// These prototypes already separate near-only work from the main frame.
// Fold joinery's detail:wood etc. into the corresponding rigid slot. The
// far facade keeps its vertex colours and shares one matte finish under
// the tiles. Never combine a suspended lamp with a rigid mesh.
function finish(writer,name){
  const group=writer.finish(name),slots=new Map()
  for(const mesh of group.children){
    const {windBind,drop}=mesh.geometry.attributes
    if(windBind||drop)continue
    if(!slots.has(mesh.material))slots.set(mesh.material,[])
    slots.get(mesh.material).push(mesh)
  }
  for(const [first,...rest] of slots.values()){
    if(!rest.length)continue
    first.geometry=mergeGeometries([first,...rest].map(m=>m.geometry))
    group.remove(...rest)
  }
  return group
}

export function cartStreetKit(art,lot){
  const {use,name,w,d,width,h,over,open,levels,hip,wing}=lot
  const m=meshWriter(art),n=meshWriter(art),contacts=[]
  const far=meshWriter({...art,wood:art.stone,lime:art.stone,drip:art.stone})
  const block=(...part)=>contacts.push(part)
  const a=w/2,b=d/2,high=levels>1,post=width/2+.14,lintel=high?2.98:h-.55
  const roof={hw:a+over,hd:b+over,eave:h,rise:lot.rise,hip,wing,tint:high?0x536969:open?0x837765:0x717776}
  if(!hip)Object.assign(roof,{gable:use==='grain'?'loft':'round',lined:true,local:true})
  if(high)roof.sweep=levels===3?.32:.17
  tiledRoof(m,2*roof.hw,2*roof.hd,lot.rise,high?'slate':'house',h,0,null,false,0,0,false,0,roof,over)
  tiledRoof(far,2*roof.hw,2*roof.hd,lot.rise,'house',h,0,null,false,0,0,false,0,
    {...roof,gable:null,hip:hip||.06,sweep:0})
  block(0,0,2*roof.hw,2*roof.hd,h+lot.rise,h-.49,roof)
  m.box(0,-.04,0,w+.48,.36,d+.48,ash,'stone')
  block(0,0,w+.48,d+.48,floor)
  const posts=[-a,-post,post,a]
  if(high)posts.push(-(post+a)/2,(post+a)/2)
  for(const u of posts)m.box(u,h-.26,0,.2,.32,d+.93,oak)
  for(const s of sides){
    const z=s*b
    if(!open){
      for(const out of [m,far])out.box(s*a,h/2,0,.19,h,d,lime,'lime')
      m.box(s*a,.43,0,.25,.57,d,ash,'stone')
      block(s*a,0,.24,d,h)
    }
    m.box(0,h-.31,z,w+.46,.4,.36,high?celadon:oak)
    block(0,z,w,.36,high?3.24:h,lintel)
    far.box(0,h-.32,z,w+.28,.47,.38,oak)
    for(let j=1;j<levels;j++)far.box(0,floor+rise*j,z,w+.36,.58,.44,red)
    n.face(s>0?0:2)
    rafterEnds(n,w,b,h,over,wing,high)
    for(const u of posts){
      m.box(u,h/2,z,.28,h,.28,high?red:elm)
      n.box(s*u,.26,b,.37,.24,.37,ash,'stone')
      block(u,z,.28,.28,h)
      if(high||use==='scale')corbel(n,s*u,h-.19,b-.18,high,false)
      if(open||high)far.box(u,h/2,z,.24,h,.24,elm)
    }
    if(!open)for(const k of sides){
      const span=a-post,u=k*(a+post)/2
      // The truing frame faces an open work bay. A knee-high removable
      // board keeps the spare spokes inside without concealing the hub.
      if(use==='wheel'&&k===-1&&s===1){
        for(const out of [m,far])out.box(u,.38,z,span,.48,.13,elm)
        block(u,z,span,.14,.62,floor)
        continue
      }
      const sill=use==='grain'?1.5:1.01
      m.box(u,(floor+sill)/2,z,span,sill-floor,.17,lime,'lime')
      m.box(u,sill,z,span,.13,.245,oak)
      m.box(u,(sill+lintel)/2,z,span,lintel-sill,.078,linen,'paper')
      screen(n,s*u,(sill+lintel)/2,b+.077,span-.23,lintel-sill,high?10:6,high?2:1)
      block(u,z,span,.22,lintel,floor)
      far.box(u,lintel/2,z,span,lintel,.19,lime,'lime')
    }
    if(s===1&&(high||use==='tea'||use==='grain'))silkLamp(n,-post,lintel+.26,b+.36,.79)
    n.face(0)
    m.box(0,.01,s*(b+.49),width,.12,.5,ash,'stone')
    block(0,s*(b+.49),width,.5,.07,-.05)
  }
  fittings(m,n,block,lot)
  gallery(m,n,block,lot)
  return {body:finish(m,name),detail:finish(n,name+'·细部'),shell:finish(far,name+'·远檐'),contacts}
}
