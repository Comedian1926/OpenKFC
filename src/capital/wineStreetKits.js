import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {screen,corbel} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table,hanging} from '../architecture/shops.js'
import {crock} from './zhouFood.js'
import {wineFloor as floor,wineDeck as deck} from './wineStreetPlan.js'

const dark=0x492e22,elm=0x935738,red=0x883624,gold=0xc49551,pine=0x35594f
const stone=0xa1937d,lime=0xd8c8aa,paper=0xe7cf9f,reed=0xd6a962
const both=[-1,1]

// The feet are hollow; a thin dark ring separates the glaze and the broth.
function cups(n,x,y,z,count,food=false){
  const r=food?.18:.096
  for(let i=0;i<count;i++){
    const u=x+(i-(count-1)/2)*r*3.4
    n.lathe(u,y,z,[[.42,0],[.42,.18],[.78,.53],[1,.93],[.94,.97],[.83,.76],[0,.76]]
      .map(([a,b])=>[a*r,b*r]),0xc3d5ba,'glaze',12)
    n.lathe(u,y+r*.78,z,[[.84*r,0],[0,0]],food?0xa65a28:0xaa7625,'glaze',12)
    if(food)for(const s of both)n.box(u+s*.032,y+r,z,.017,.021,.44,dark)
  }
}

function feast(m,n,block,x,y,z){
  const top=table(m,x,y,z,2.74,1.17,true)
  crock(n,x,top+.006,z,.213,false)
  for(const s of both){
    cups(n,x+s*.81,top,z,2,true)
    const b=z+s*.97
    m.box(x,y+.423,b,2.25,.087,.34,elm)
    for(const t of both)m.box(x+t*.83,y+.2,b,.14,.4,.27,dark)
    block(x,b,2.25,.34,y+.4665,y)
  }
  block(x,z,2.74,1.17,top+.57,y)
}

// A long cantilever at the front of the upper hall. The floor beams
// run out over the lower posts; inclined struts pick up their outer ends.
// Leave room behind the stair for a turn back into the dining room.
function gallery(m,n,far,block,{w,d,projection,bays,eave}){
  const a=w/2,b=d/2,lip=b+projection,run=2.79
  const slab=(l,r,p,q)=>{
    const x=(l+r)/2,z=(p+q)/2
    m.box(x,deck-.12,z,r-l,.24,q-p,elm)
    block(x,z,r-l,q-p,deck,deck-.24)
  }
  slab(-a,a,-b,-run)
  slab(-a,a,run,lip)
  slab(-a,4.85,-run,run)
  slab(7.15,a,-run,run)
  function rail(x,z,w,d){
    for(const y of [.19,.98])m.box(x,deck+y,z,w+.13,.11,d+.13,red)
    const posts=Math.ceil((w+d)/1.55)
    for(let i=0;i<=posts;i++){
      const t=i/posts-.5
      m.box(x+w*t,deck+.49,z+d*t,.105,1.08,.105,dark)
    }
    const count=Math.ceil((w+d)/.46)
    for(let i=0;i<=count;i++){
      const t=i/count-.5
      n.box(x+w*t,deck+.51,z+d*t,.073,.98,.073,elm)
    }
    block(x,z,w+.13,d+.13,deck+1.035,deck)
  }
  for(const z of [lip,-b]){
    rail(0,z,w,0)
    far.box(0,deck+.64,z,w,.7,.18,red)
  }
  for(const s of both)rail(s*a,projection/2,0,d+projection)
  far.box(0,deck-.18,projection/2,w,.36,d+projection,elm)
  for(let i=0;i<=bays;i++){
    const x=i*w/bays-a
    m.box(x,deck-.33,b,.21,.24,2*projection+.5,pine)
    m.beam([x,deck-1.44,b],[x,deck-.43,lip-.27],.18,.21,red)
    n.box(x,deck-.32,lip+.25,.23,.2,.058,gold)
    m.box(x,(deck+eave)/2,lip,.19,eave-deck,.19,red)
    if(i===0||i===bays)far.box(x,(deck+eave)/2,lip,.28,eave-deck,.28,red)
    if(i>0&&i<bays)silkLamp(n,x,eave-.45,lip+.42,.94)
    if(i===0||i===bays-1)hanging(n,x+w/bays/2,eave-.56,lip+.09,w/bays-.27,1.14,2)
  }
  m.box(0,deck-.24,lip,w+.5,.38,.36,red)
  m.box(0,eave-.35,lip,w+.5,.52,.36,pine)
  far.box(0,eave-.35,lip,w+.5,.52,.36,pine)
  // Carry the long edges of the stairwell on trimmers between landings.
  for(const x of [4.85,7.15]){
    m.box(x,deck-.24,0,.16,.34,2*run+.52,dark)
    rail(x,0,0,2*run)
    m.beam([x,floor+.99,run],[x,deck+.99,-run],.1,.12,elm)
    for(let i=0;i<9;i++)m.box(x,floor+.69+i*.4,run-(i+.5)*.62,.1,1.02,.1,dark)
    block(x,0,.13,2*run,deck,floor)
  }
  for(let j=0;j<18;j++){
    const z=run-(j+.5)*.31,h=floor+(deck-floor)*(j+1)/18
    m.box(6,(h+floor)/2,z,2.3,h-floor,.31,elm)
    n.box(6,h-.025,z+.13,2.3,.05,.052,dark)
    block(6,z,2.3,.31,h,floor)
  }
  // A low wine counter faces the front door, with jars at the rear.
  const y=table(m,-3.94,floor,2.32,4.24,.97)
  block(-3.94,2.32,4.24,.97,y+.71,floor)
  for(const s of both){
    cups(n,-3.94+s*1.34,y,2.32,4)
    crock(n,-3.94+s*.37,y,2.32,.27,true)
    feast(m,n,block,-4.75,deck,s*1.91)
  }
  feast(m,n,block,2.02,deck,0)
  feast(m,n,block,-4.73,floor,-1.3)
  for(let i=0;i<3;i++){
    const z=-2.26+1.4*i
    crock(m,3,floor,z,.58,true)
    block(3,z,1.16,1.16,floor+1.24,floor)
  }
}

// A beam press with a pegged fulcrum, slatted basket and suspended stones.
// The mash drains via a spout into a small pot at the foot of the press.
function press(m,n,block){
  for(const z of [-.39,.39]){
    m.box(-4.59,1.69,z,.28,3.08,.22,dark)
    m.box(-3.43,.3,z,3.23,.28,.26,elm)
    m.beam([-4.59,2.18,z],[-3.67,.39,z],.14,.14,elm)
  }
  m.box(-4.59,2.82,0,.37,.18,1.24,elm)
  m.beam([-4.87,2.62,0],[-1.89,2.19,0],.39,.29,dark)
  m.box(-3.32,1.99,0,.27,.86,.28,elm)
  m.box(-3.34,.61,0,1.64,.36,1.62,stone,'stone')
  m.lathe(-3.34,.79,0,[[.67,0],[.69,.82],[0,.82]],elm,'wood',16)
  for(const h of [.89,1.46])m.lathe(-3.34,h,0,[[.708,0],[.708,.094]],dark,'wood',16)
  for(let i=0;i<16;i++){
    const angle=i*Math.PI/8
    n.box(-3.34+Math.sin(angle)*.68,1.205,Math.cos(angle)*.68,.043,.81,.043,reed)
  }
  m.box(-3.34,.77,1.07,.18,.091,.63,elm)
  crock(m,-3.34,floor,1.47,.27,false)
  for(const s of both)m.box(-2.09,1.77,.168*s,.041,1.18,.041,reed)
  for(let j=0;j<3;j++)m.box(-2.09,1.16+j*.143,0,.65,.137,.57,stone,'stone')
  block(-3.4,0,3.33,1.68,3.25,floor)
  block(-3.34,1.31,.62,1.02,.83,floor)
  // Stagger the settling vats on the opposite side of the aisle.
  for(const s of both){
    const x=3.36+s*.4,z=1.29*s
    crock(m,x,floor,z,.81,s<0)
    block(x,z,1.62,1.62,floor+(s<0?1.74:2.39),floor)
  }
}

// The cart passes between the two raised loading benches. A separate
// windlass over the west bench carries a jar in a four-strand rope sling.
function unloading(m,n,block){
  for(const s of both){
    const x=s*2.9
    for(const t of both)m.box(x+t*.81,.38,0,.22,.46,4.08,dark)
    for(let i=-5;i<=5;i++)m.box(x,.68,i*.37,2.14,.16,.36,elm)
    block(x,0,2.14,4.08,.76,floor)
    for(const z of s<0?[-1.24]:[-1.22,0,1.22]){
      crock(m,x,.76,z,.5,true)
      block(x,z,1,1,1.83,.76)
    }
  }
  for(const x of [-4.35,-1.45])m.box(x,4.65,0,.25,.2,5.6,elm)
  m.box(-2.9,4.42,.49,3.15,.29,.34,dark)
  for(const s of both){
    const x=-2.9+s*.59
    m.box(x,4.03,.49,.15,.8,.19,elm)
    m.beam([x,3.73,.49],[x,3.73,1.09],.067,.067,elm)
    for(const t of both)n.beam([x,3.73,.49],[-2.9+s*.39,1.58,.49+t*.39],.043,.043,reed)
  }
  m.box(-2.9,3.73,.49,1.72,.28,.3,elm)
  for(let i=0;i<9;i++)n.box(-2.9+(i-4)*.092,3.73,.49,.061,.31,.34,reed)
  m.box(-2.9,1.51,.49,.96,.14,.96,dark)
  crock(m,-2.9,1.58,.49,.47,true)
  block(-2.9,.49,1.22,1.14,4.56,1.44)
}

function kitchen(m,n,block,{use,w,d,key}){
  const x=w/3,b=d/2,broth=use==='broth'
  const z=broth?-1.21:key==='west'?.62:-.38
  // Masonry firebox, inset fire mouths, separate pot seats or stacked
  // split-bamboo trays. A screen divides the soup kitchen from its seats.
  m.box(-x,.58,z,2.21,.84,1.17,0x886454,'stone')
  m.box(-x,1.03,z,2.34,.11,1.26,0x4d4540,'stone')
  for(const s of both){
    const a=-x+s*.55
    m.box(a,.54,z+.59,.49,.45,.035,0x2a201e)
    for(const t of both)n.beam([a+t*.17,.31,z+.94],[a+t*.11,.38,z+.57],.09,.09,elm)
    if(broth){
      m.lathe(a,1.085,z,[[.29,0],[.41,.26],[.42,.41],[.36,.39],[0,.31]],dark,'glaze',16)
      n.lathe(a,1.43,z,[[.369,0],[0,0]],0xa87145,'glaze',16)
      n.beam([a,1.4,z],[a+.27,1.92,z-.15],.041,.041,reed)
    }else{
      const count=s<0?4:2
      for(let j=0;j<count;j++){
        m.lathe(a,1.085+j*.194,z,[[.44,0],[.44,.17],[.454,.17],[.454,.194],[0,.194]],reed,'wood',16)
        n.lathe(a,1.122+j*.194,z,[[.445,0],[.445,.026]],elm,'wood',16)
      }
      n.box(a,1.12+count*.194,z,.24,.071,.061,elm)
    }
  }
  block(-x,z+.16,2.34,1.58,1.96,floor)
  if(broth){
    feast(m,n,block,x,floor,0)
    m.box(-x,1.51,.36,2.89,2.7,.13,pine)
    block(-x,.36,2.89,.13,2.86,floor)
    const y=table(m,-x,floor,b-.87,2.68,.94)
    cups(n,-x,y,b-.87,4,true)
    block(-x,b-.87,2.68,.94,y+.19,floor)
  }else{
    const y=table(m,x,floor,-z,2.25,1.08,true)
    block(x,-z,2.25,1.08,y+.45,floor)
    for(const s of both){
      n.lathe(x+s*.61,y,-z,[[.37,0],[.41,.1],[.38,.14],[.36,.07],[0,.07]],elm,'wood',14)
      for(let i=-1;i<=1;i++)n.lathe(x+s*.61+i*.206,y+.072,-z,[[.09,0],[.1,.067],[.068,.126],[0,.137]],paper,'wood',10)
    }
  }
}

function cellar(m,n,block,{w,d}){
  const z=-d/2+.69
  m.box(0,.33,z,w-.36,.34,1.09,stone,'stone')
  for(let i=-4;i<=4;i++)crock(m,i*.92,.5,z,.393,true)
  block(0,z,w-.36,1.09,1.35,floor)
  for(const s of both){
    const x=s*w/3,y=table(m,x,floor,1,2.37,.94)
    block(x,1,2.37,.94,2.18,floor)
    for(let i=-1;i<=1;i++)crock(n,x+i*.68,y,1,.22,i!==0)
    // Wooden tally rail above the seal bench.
    m.box(x,2.13,.65,2.32,.09,.1,dark)
    for(const k of both)m.box(x+k*1.09,1.52,.65,.07,1.21,.09,dark)
    for(let i=-2;i<=2;i++){
      n.box(x+i*.38,1.93,.65,.132,.39,.044,reed)
      n.box(x+i*.38,1.84,.677,.079,.08,.012,red)
    }
  }
}

function tasting(m,n,block,{w,d}){
  for(const s of both)for(const t of both){
    const x=s*w/3,z=t*(d/2-.62),y=table(m,x,floor,z,2.4,.75)
    block(x,z,2.4,.75,y+.62,floor)
    cups(n,x-s*.46,y,z,3)
    crock(n,x+s*.64,y,z,.205,false)
  }
}

function windowBay(m,n,block,x,z,pitch,top){
  const low=1.03,height=top-low
  m.box(x,(low+floor)/2,z,pitch,low-floor,.2,lime,'lime')
  m.box(x,low+height/2,z,pitch,height,.048,paper,'paper')
  for(const h of [low,top])m.box(x,h,z,pitch,.11,.24,dark)
  const s=Math.sign(z)
  n.face(s>0?0:2)
  screen(n,s*x,low+height/2,s*z+.052,pitch-.22,height,7,1)
  n.face(0)
  block(x,z,pitch,.22,top+.05,floor)
}

export function wineStreetKit(art,lot){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const {name,w,d,bays,projection,roof,over,eave:h,open,through,width,use}=lot
  const a=w/2,b=d/2,pitch=w/bays,high=!!projection,cap=high?deck:h
  const timber=high?red:use==='tasting'?pine:elm
  for(const out of [m,far]){
    const profile=out===m?roof:{...roof,gable:null,local:false,hip:roof.hip||.04,crown:false}
    tiledRoof(out,2*roof.hw,2*roof.hd,roof.rise,out===far?'house':high?'jade':'slate',
      h,0,null,false,projection/2,0,false,0,profile,over)
    out.face(0)
  }
  block(0,projection/2,2*roof.hw,2*roof.hd,h+roof.rise,h-.47,roof)
  m.box(0,.05,0,w+.5,.22,d+.5,stone,'stone')
  block(0,0,w+.5,d+.5,floor)
  for(const s of both){
    if(open){
      for(const t of both)far.box(s*a,h/2,t*b,.29,h,.29,timber)
    }else{
      m.box(s*a,(cap+floor)/2,0,.2,cap-floor,d,lime,'lime')
      m.box(s*a,.44,0,.23,.56,d,stone,'stone')
      block(s*a,0,.22,d,cap,floor)
      far.box(s*(w+width)/4,cap/2,0,(w-width)/2,cap,d,lime,'lime')
    }
    if(s<0&&!through){
      m.box(0,h/2,-b,w,h,.2,lime,'lime')
      block(0,-b,w,.2,h)
      far.box(0,h/2,-b,w,h,.2,lime,'lime')
    }
    const face=s>0?0:2,z=s*b
    m.box(0,cap-.3,z,w+.39,.51,.34,high?pine:dark)
    far.box(0,cap-.3,z,w+.39,.51,.34,dark)
    block(0,z,w+.39,.34,cap,cap-.555)
    if(high)m.box(0,h-.32,z,w+.35,.46,.33,pine)
    if(use==='press'){
      // Expose the long arm through a raised shutter; the far bay retains
      // its paper screen above the settling vats.
      m.box(-pitch,.55,z,pitch,.78,.18,lime,'lime')
      m.box(-pitch,.96,z,pitch,.12,.27,dark)
      m.box(-pitch,3.68,z,pitch,1.56,.17,elm)
      block(-pitch,z,pitch,.27,1.02,floor)
      block(-pitch,z,pitch,.17,4.46,2.9)
      for(const t of both){
        const u=-pitch+t*1.42
        n.beam([u,3.46,z],[u,3.15,z+s*.62],.09,.09,dark)
      }
      m.box(-pitch,3.22,z+s*.32,pitch-.32,.13,.68,elm)
    }
    for(let i=0;i<=bays;i++){
      const x=i*pitch-a
      m.lathe(x,floor,z,[[.215,0],[.215,.11],[.165,.22],[0,.22]],stone,'stone',8)
      m.lathe(x,floor+.21,z,[[.15,0],[.13,h-floor-.39]],timber,'wood',10)
      block(x,z,.34,.34,h,floor)
      if(s>0)m.box(x,h-.23,projection/2,.19,.24,d+projection+1.07,dark)
      if(i===0||i===bays){
        m.beam([x,h-1.31,z],[x-Math.sign(x)*.82,h-.49,z],.14,.17,timber)
        if(high)far.box(x,h/2,z,.31,h,.31,timber)
      }
      n.face(face)
      corbel(n,s*x,h-.16,b+(s>0?projection:0),high,false)
      n.face(0)
      if(open||i===bays||i===(bays-1)/2||s<0&&!through||use==='press'&&i===0)continue
      const center=x+pitch/2
      if(s>0&&(use==='steam'||use==='broth')){
        // Low serving hatches face the pavement. The simmering pot and
        // bamboo trays remain visible from outside.
        m.box(center,.53,z,pitch,.74,.18,elm)
        m.box(center,.91,z,pitch,.09,.49,dark)
        block(center,z,pitch,.49,.955,floor)
        hanging(n,center,h-.53,b+.21,pitch-.37,.62,use==='steam'?1:2)
      }else windowBay(m,n,block,center,z,pitch,cap-.54)
    }
    if(!open||use==='tasting')silkLamp(n,s*pitch*.5,cap-.29,b+.43,.79)
  }
  if(high)gallery(m,n,far,block,lot)
  else if(use==='hoist')unloading(m,n,block)
  else if(use==='press')press(m,n,block)
  else if(use==='cellar')cellar(m,n,block,lot)
  else if(use==='tasting')tasting(m,n,block,lot)
  else kitchen(m,n,block,lot)
  return {body:m.finish(name),detail:n.finish(name+'·近景'),shell:far.finish(name+'·远景'),contacts}
}
