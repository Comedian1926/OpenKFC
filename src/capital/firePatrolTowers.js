import {tiledRoof} from '../architecture/roof.js'
import {corbel} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table} from '../architecture/shops.js'
import {volumes} from '../architecture/sanctuary.js'
import {spareLine} from './waterGear.js'
import {run} from './firePatrolPlan.js'

const sides=[-1,1],red=0x8b3925,oak=0x815231,ink=0x492b21,brick=0x9a9387,ash=0xb2a38d,green=0x3c5953

// Leave just the incoming stairwell open. The bridge stairs stack over
// that void. In the turning tower the next stair starts on the other side.
function gallery({m,n,block},stair,a,b,stack){
  const {x,sign,steps}=stair,y=stair.y+steps*.2
  function board(l,r,start,end){
    const u=(l+r)/2,v=(start+end)/2
    m.box(u,y-.12,v,r-l,.24,end-start,oak)
    block(u,v,r-l,end-start,y,y-.24)
  }
  board(-a,a,-b,-run)
  board(-a,a,run,b)
  board(-a,x-.9,-run,run)
  board(x+.9,a,-run,run)
  for(const s of sides){
    const u=x+s*.9
    m.box(0,y-.29,s*(run+.09),2*a,.26,.18,ink)
    m.box(u,y-.27,0,.16,.29,2*run,ink)
    m.box(u,y+.91,0,.12,.13,2*run,red)
    block(u,0,.14,2*run,y+.98,y-.41)
    for(let j=0;j<=10;j++)n.box(u,y+.47,run*(j/5-1),.069,.94,.081,ink)
  }
  if(!stack){
    m.box(x,y+.91,sign*run,1.82,.13,.12,red)
    for(let i=-2;i<=2;i++)n.box(x+i*.31,y+.47,sign*run,.08,.94,.08,ink)
    block(x,sign*run,1.82,.12,y+.98,y)
  }
}

function flight({m,n,block},{x,y,steps,sign}){
  const dz=2*run/steps,top=y+steps*.2
  for(let i=0;i<steps;i++){
    const z=sign*(run-(i+.5)*dz),h=y+(i+1)*.2
    m.box(x,h-.1,z,1.8,.2,dz,oak)
    block(x,z,1.8,dz,h,h-.2)
    n.box(x,h-.026,z+sign*(dz/2-.015),1.78,.052,.043,0xc89c61)
    for(const s of sides){
      const u=x+s*.9
      n.box(u,h+.38,z,.073,1.01,.073,red)
      block(u,z,.13,dz,h+.9,h-.37)
    }
  }
  for(const s of sides){
    const u=x+s*.9
    for(const h of [-.1,.95])m.beam([u,y+h,sign*run],[u,top+h,-sign*run],.13,.15,ink,'wood',true)
  }
}

// The first two masonry levels at the bridge have deep barred lights.
// Keep the doorway and window reveals open through the entire wall.
function masonry({m,n,far,block},lot,y,height,entry){
  const a=lot.w/2,b=lot.d/2,h=height-.24
  for(let i=0;i<4;i++){
    const door=entry&&i===0,r=i%2?b-.4:a,v=(i%2?a:b)-.2,gap=door?1.36:.91
    m.face(i)
    n.face(i)
    const hit=(x,w,lo,hi)=>i%2?block(i===1?v:-v,-x,.4,w,hi,lo):block(x,i===0?v:-v,w,.4,hi,lo)
    for(const s of sides){
      const x=s*(r+gap)/2
      m.box(x,y+h/2,v,r-gap,h,.4,brick,'brick')
      m.box(x,y+.24,v,r-gap,.48,.48,ash,'stone')
      n.box(s*gap,y+h/2,v,.16,h,.51,ink)
      hit(x-s*.04,r-gap+.08,y,y+h)
    }
    const lintel=door?2.67:2.46
    m.box(0,y+(h+lintel)/2,v,2*gap,h-lintel,.45,ash,'stone')
    m.box(0,y+lintel,v,2*gap+.39,.17,.52,ink)
    if(door)hit(0,gap*2,y+lintel-.085,y+h)
    else{
      m.box(0,y+.55,v,2*gap,1.1,.4,brick,'brick')
      m.box(0,y+1.1,v,2*gap+.15,.12,.5,ash,'stone')
      for(let j=-3;j<=3;j++)m.box(j*.22,y+1.78,v,.058,1.36,.073,oak)
      hit(0,gap*2,y,y+h)
    }
    m.box(0,y+h+.1,v,2*r+.06,.24,.54,ash,'stone')
  }
  m.face(0)
  n.face(0)
  far.box(0,y+h/2,0,lot.w,h,lot.d,brick,'brick')
}

function rails({m,n,block},a,b,y,lookout=false){
  for(let face=0;face<4;face++){
    m.face(face)
    n.face(face)
    const r=face%2?b:a,v=face%2?a:b,sign=face<2?1:-1
    // Lower the transverse parapets just at the lookout. A player at the
    // rail can see the carriageway directly below the projecting gallery.
    const height=lookout&&face%2===0?.75:.93
    for(const h of [.18,height])m.box(0,y+h,v,2*r,.12,.135,red)
    if(face%2)block(sign*v,0,.14,2*r,y+1.06,y)
    else block(0,sign*v,2*r,.14,y+height+.13,y)
    for(let j=0;j<16;j++){
      const x=r*(j/8-1)
      if(j%4===0)m.box(x,y+(height+.13)/2,v,.146,height+.13,.146,ink)
      else n.box(x,y+(height+.18)/2,v,.058,height-.16,.067,oak)
    }
  }
  m.face(0)
  n.face(0)
}

function frame(ctx,lot,y,h){
  const {m,n,far,block}=ctx,a=lot.w/2-.16,b=lot.d/2-.16
  rails(ctx,a,b,y)
  for(const s of sides){
    for(const z of [-b,0,b]){
      m.box(s*a,y+h/2,z,.3,h,.3,red)
      far.box(s*a,y+h/2,z,.33,h,.33,red)
      block(s*a,z,.3,.3,y+h,y)
      for(const t of sides)if(z*t<=0)n.beam([s*a,y+h-1.38,z],[s*a,y+h-.31,z+t*1.36],.16,.16,oak)
    }
    for(const out of [m,far]){
      out.box(s*a,y+h-.35,0,.36,.41,2*b+.36,green)
      out.box(0,y+h-.35,s*b,2*a-.36,.41,.36,green)
    }
    for(const t of sides)m.beam([s*a,y+h-1.57,t*b],[s*(a-1.21),y+h-.35,t*b],.19,.19,red)
  }
}

// Full-height bell in the narrow watch, paired sticks and a studded
// hide drum under the transverse roof of the southern platform.
function alarm({m,n,block},y,bell){
  const x=1.55,z=bell?0:-1.82
  if(bell){
    m.box(x,y+2.85,0,.28,.36,5.72,ink)
    m.lathe(x,y+.96,z,[[.63,.12],[.71,0],[.75,.06],[.61,.33],[.51,1.12],[.29,1.32],[.08,1.37],[.07,1.79]],0x987348,'gilt',20)
    for(const h of [.2,.61,.94]){
      const r=.66-h*.129
      n.lathe(x,y+.96+h,z,[[r,0],[r+.032,.045],[r,.089]],green,'gilt',20)
    }
    for(const v of [.61,1.78])m.box(x,y+2.1,v,.04,1.37,.04,ink)
    m.beam([x,y+1.43,.52],[x,y+1.43,2.02],.18,.18,oak,'wood',true)
    block(x,.64,1.51,2.8,y+2.81,y+.96)
  }else{
    for(const s of sides){
      m.box(x+s*.57,y+.49,z,.14,.98,1.48,ink)
      n.beam([x+s*.32,y+1.91,z],[x+s*.58,y+1.97,z+.72],.055,.055,oak,'wood',true)
    }
    m.lathe(x,y+.96,z,[[.64,0],[.75,.44],[.65,.9]],red,'wood',20)
    m.lathe(x,y+1.86,z,[[.66,0],[.66,.043],[0,.043]],0xd7b581,'loom',20)
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10
      n.box(x+.666*Math.cos(a),y+1.79,z+.666*Math.sin(a),.055,.055,.055,0xd19a54,'gilt')
    }
    block(x,z,1.5,1.5,y+1.98,y)
  }
}

function canopy(ctx,y,bell){
  const {m,n,far,block}=ctx
  const a=bell?2.98:3.91,b=bell?2.84:1.96,z=bell?0:-1.81,h=y+3.46
  const roof={hw:a+1.09,hd:b+1.09,eave:h,rise:bell?3.14:1.86,hip:bell?.88:.34,
    wing:bell?.67:.44,tint:bell?0x596e72:0x797a73}
  for(const s of sides){
    for(const t of sides){
      const x=s*a,v=z+t*b
      for(const out of [m,far])out.box(x,y+1.66,v,.284,3.32,.284,red)
      block(x,v,.31,.31,h,y)
      n.face(t>0?0:2,0,z)
      corbel(n,t*x,h-.14,b,true,false)
      n.face(0)
      m.beam([x,y+2.03,v],[x-s*.93,h-.36,v],.17,.18,oak)
    }
    m.box(0,h-.34,z+s*b,2*a+.58,.43,.36,green)
    m.box(s*a,h-.32,z,.31,.41,2*b+1.46,ink)
  }
  // The two short transverse ties carry the ridge posts. The southern
  // roof spans a long drum bay, the bridge roof closes on a short ridge.
  const ridge=roof.hw-roof.hip*roof.hd
  m.box(0,h+roof.rise-.31,z,2*ridge,.24,.24,ink)
  for(const s of sides){
    const x=s*ridge*.79
    m.box(x,h-.19,z,.21,.29,2*b+.46,oak)
    m.box(x,h+roof.rise/2-.17,z,.18,roof.rise-.15,.18,red)
    for(const t of sides){
      const mid=[x,h+roof.rise*.382-.32,z+t*roof.hd*.5]
      n.beam([x,h+roof.rise-.31,z],mid,.14,.16,oak)
      n.beam(mid,[x,h-.28,z+t*roof.hd],.14,.16,oak,'wood',true)
    }
  }
  for(const out of [m,far]){
    tiledRoof(out,2*roof.hw,2*roof.hd,roof.rise,out===far?'house':'slate',h,0,null,false,z,0,false,0,roof)
    out.face(0)
  }
  block(0,z,2*roof.hw,2*roof.hd,h+roof.rise+.22,h-.55,roof)
  alarm(ctx,y,bell)
}

export function fireTower(ctx,lot){
  const {m,n,far,block}=ctx,{w,d,stairs}=lot,bell=lot.use==='bell'
  for(const [i,stair] of stairs.entries()){
    const {y,steps}=stair,h=steps*.2,deck=y+h,last=i===stairs.length-1
    if(i<(bell?2:1))masonry(ctx,lot,y,h,!i)
    else frame(ctx,lot,y,h)
    const a=w/2+(last&&!bell?.67:0),b=d/2+(last&&!bell?.66:0)
    gallery(ctx,stair,a,b,bell&&!last)
    flight(ctx,stair)
    far.box(0,deck-.16,0,2*a,.32,2*b,oak)
    if(last){
      rails(ctx,a-.08,b-.08,deck,true)
      canopy(ctx,deck,bell)
    }
    if(i===(bell?1:2)){
      const roof={hw:w/2+1.12,hd:d/2+1.12,eave:deck-.94,rise:.75,collar:[w/2,d/2],wing:.37,tint:0x697371}
      for(const out of [m,far])tiledRoof(out,2*roof.hw,2*roof.hd,roof.rise,
        out===m?'slate':'house',roof.eave,0,[w,d],false,0,0,false,0,roof)
      block(0,0,2*roof.hw,2*roof.hd,deck-.14,roof.eave-.24,roof)
      for(const s of sides)for(const t of sides){
        m.beam([s*3.95,deck-1.71,t*4.44],[s*4.96,deck-.9,t*4.44],.19,.21,ink)
        m.beam([s*3.95,deck-1.71,t*4.44],[s*3.95,deck-.9,t*5.43],.19,.21,ink)
      }
    }
    // Stock stays against the wall opposite the return aisle.
    const x=bell?2.55:3.31
    if(bell&&i%2){
      const top=table(m,x,y,0,1.85,.91)
      volumes(n,x+.46,top,0,3,green)
      n.box(x-.42,top+.011,0,.69,.022,.55,0xe3c79e,'fibrePaper')
      block(x,0,1.85,.91,top+.28,y)
    }else if(!bell&&i===1){
      // Signal poles rest in individual sockets, facing the open gallery.
      for(const h of [.15,1.36])m.box(x,y+h,0,.45,.12,2.24,ink)
      for(const s of sides)m.box(x,y+.72,s*1.03,.16,1.44,.15,oak)
      for(let j=-1;j<=1;j++){
        const v=j*.67
        m.box(x,y+1.41,v,.065,2.57,.065,oak)
        n.box(x,y+2.19,v+.19,.043,.73,.38,[red,0xd4ad62,green][j+1],'loom')
        n.box(x,y+2.59,v+.19,.073,.067,.49,ink)
      }
      block(x,0,.45,2.24,y+2.7,y)
    }else{
      m.box(x,y+.23,0,.63,.46,2.47,ink)
      for(const v of [-.77,0,.77])spareLine(n,x,y+.46,v,3+i,v)
      block(x,0,.63,2.47,y+.83,y)
    }
    silkLamp(n,1.38,deck-.38,run+.33,.75)
  }
}
