import {tiledRoof} from '../architecture/roof.js'
import {columnBase,corbel,screen} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {fanStands,knotBins} from './washeShops.js'

const oak=0x522e20,cedar=0x925339,pine=0x30554e,stone=0x938574,gold=0xc7964d
const sides=[-1,1]

// The cross ridges run east-west. Turn the four pitches and the contact
// footprint together. Match the small crest step used by travel.top.
function roof(m,n,far,block,lot,r){
  const {x,z,hw,hd,cross,eave:h,rise,hip}=r
  const dx=cross?hd:hw,dz=cross?hw:hd
  const point=hw-hd*hip<.01,cap=point?.19:.179
  block(x,z,2*dx,2*dz,h+rise,h-.46,{...r,side:!cross,cap})
  for(const out of [m,far]){
    const writer={...out,
      face:i=>out.face((i+(cross?0:3))%4,lot.x-z,lot.z+x),
      box(u,y,v,w,height,d,color,layer){
        // Only the bedding at the ridge is boxed by a simple house roof.
        out.box(u,y,v,2*(hw-.976*hd*hip),height,.048*hd,color,layer)
      }
    }
    const profile=out===m&&rise>1.5?{...r,local:true}:r
    tiledRoof(writer,2*hw,2*hd,rise,'house',h,0,null,false,0,0,false,0,profile)
    if(point)out.lathe(0,h+rise-.12,0,[[.185,0],[.098,.11],[.084,.31],[0,.31]],0x917247,'stone',8)
    out.face(lot.side,lot.x,lot.z)
  }

  // A king post over a tie carries the ridge or the apex of the fan
  // pavilion. The bent rafters follow the two rows of the tiled surface.
  const pos=(u,y,v)=>cross?[x+v,y,z+u]:[x+u,y,z+v]
  m.box(x,h-.28,z,cross?2*hd-.39:.18,.25,cross?.18:2*hd-.39,oak)
  m.box(x,h+rise/2-.24,z,.16,rise,.16,cedar)
  if(!point){
    const len=2*(hw-hd*hip)-.1
    m.box(x,h+rise-.27,z,cross?.16:len,.16,cross?len:.16,oak)
  }
  for(const s of sides){
    const p=t=>pos(0,h+rise*t*(.53+.47*t)-.25,s*hd*(1-t))
    n.beam(p(.04),p(.5),.1,.15,cedar)
    n.beam(p(.5),p(1),.1,.15,cedar)
    if(point)for(const t of sides){
      const q=f=>[x+s*hw*(1-f),h+rise*f*(.53+.47*f)+r.wing*(1-f)**2-.23,z+t*hd*(1-f)]
      m.beam(q(.04),q(.5),.14,.17,cedar)
      m.beam(q(.5),q(1),.14,.17,cedar)
    }
  }
}

export function washeGallery(m,n,far,block,lot,plan){
  const {w,d,side,x,z}=lot,{axes,b,roofs}=plan
  n.face(side,x,z)
  for(const r of roofs)roof(m,n,far,block,lot,r)
  function mass(...args){
    m.box(...args)
    far.box(...args)
  }
  mass(0,-.07,0,w+.36,.22,d+.36,stone,'stone')
  block(0,0,w+.36,d+.36,.04)
  function bent(u,h,back=-b){
    for(const v of [back,b]){
      mass(u,h/2-.07,v,.24,h-.22,.24,oak)
      m.box(u,.18,v,.4,.28,.4,stone,'stone')
      block(u,v,.4,.4,.32)
      block(u,v,.24,.24,h-.18,.32)
      columnBase(n,u,.04,v,false)
      m.box(u,h-.48,v,.46,.21,.49,pine)
      if(v===b&&h>4)corbel(n,u,h-.2,v,false,false)
    }
    m.box(u,h-.3,(back+b)/2,.26,.29,b-back+.65,cedar)
  }
  function span(l,r,h,back=-b){
    for(const v of [b,back]){
      mass((l+r)/2,h-.32,v,r-l+.33,.3,.28,oak)
      block((l+r)/2,v,r-l+.33,.28,h,h-.47)
      for(const u of [l,r])n.beam([u,h-.96,v],[u+(u===l?.64:-.64),h-.39,v],.12,.14,cedar)
    }
    n.box((l+r)/2,h-.46,b+.13,r-l,.048,.064,gold)
  }
  const [high,low,south]=roofs
  if(!south){
    const [l,j,r]=axes,{door,back}=plan
    bent(l,high.eave)
    bent(j,high.eave)
    bent(r,low.eave,back)
    span(l,j,high.eave)
    span(j,r,low.eave,back)
    m.box(j,low.eave-.31,0,.22,.28,2*b+.21,cedar)
    // Pick up the existing second rain cover beyond the recessed rear post.
    m.box(r,3.04,(back-b)/2,.21,.19,b+back+.23,oak)
    n.beam([r,2.54,back],[r,3,-b],.12,.14,cedar)
    // A low balustrade on the theatre side draws visitors to the broad
    // southern opening. The opposite break leads out beside the workbench.
    const mid=(j+l)/2
    mass(mid,.51,b,j-l,.96,.17,pine)
    block(mid,b,j-l,.25,1.06)
    m.box(mid,1,b,j-l,.12,.25,cedar)
    for(let i=1;i<8;i++)n.box(l+i*(j-l)/8,.54,b+.093,.054,.82,.062,cedar)
    mass(mid,.57,-b,j-l,1.09,.16,cedar)
    block(mid,-b,j-l,.16,1.115)
    mass(door,1.7,back,.18,3.35,.18,oak)
    block(door,back,.18,.18,3.38)
    mass((door+r)/2,.47,back,r-door,.89,.15,pine)
    block((door+r)/2,back,r-door,.15,.915)
    // A seat below the fan samples faces the stage across the gallery.
    m.box(mid,.49,-.64,2.38,.11,.48,cedar)
    for(const s of sides)m.box(mid+s*.99,.25,-.64,.14,.43,.42,oak)
    block(mid,-.64,2.38,.48,.55)
    fanStands(m,n,block,mid,door,r,back)
    return
  }

  const [l,shutter,left,right,r]=axes
  for(const u of [l,shutter])bent(u,low.eave)
  for(const u of [left,right])bent(u,high.eave)
  bent(r,south.eave)
  span(l,left,low.eave)
  span(left,right,high.eave)
  span(right,r,south.eave)

  // Carry the low roofs on the inner posts at the height of each wing.
  for(const [u,h] of [[left,low.eave],[right,south.eave]])
    m.box(u,h-.3,0,.26,.29,2*b+.22,cedar)
  m.box(right+.28,south.eave-.32,south.z,.78,.25,.21,oak)

  // Enclosed stock bay, pickup hatch, tall entrance and a measuring sill.
  // The transverse upper frame carries skeins above the rear display.
  for(const [a,c,h] of [[l,left,low.eave],[left,right,3.77],[right,r,south.eave]]){
    mass((a+c)/2,h/2-.14,-b,c-a,h-.28,.16,cedar)
    block((a+c)/2,-b,c-a,.16,h-.28)
  }
  const blind=(l+shutter)/2
  mass(blind,1.69,b,shutter-l,3.32,.16,cedar)
  block(blind,b,shutter-l,.19,3.35)
  for(const y of [.34,1.15,2.99])m.box(blind,y,b+.09,shutter-l,.102,.098,oak)
  for(let i=1;i<=6;i++)n.box(l+i*(shutter-l)/7,2.07,b+.095,.047,1.81,.048,oak)
  for(const [a,c,h] of [[shutter,left,1.13],[right,r,.87]]){
    const u=(a+c)/2
    mass(u,h/2,b,c-a,h,.21,pine)
    m.box(u,h,b,c-a,.12,.56,cedar)
    block(u,b,c-a,.56,h+.06)
    for(const s of sides)n.box(u+s*.61,h+.08,b,.052,.04,.46,gold)
  }
  const mid=high.x
  for(const s of sides){
    const v=s*b
    mass(mid,3.49,v,right-left,.24,.26,pine)
    block(mid,v,right-left,.26,3.61,3.37)
    m.box(mid,4.25,v,right-left,1.4,.085,0xe1bc86,'paper')
    // Two faces retain the lit transom without a separate far material.
    for(const t of sides){
      const face=(a,y)=>[mid+t*a,y,v+t*.043]
      far.quad('wood',0xe1bc86,face(-1.9,3.55),face(1.9,3.55),face(1.9,4.95),face(-1.9,4.95))
    }
    block(mid,v,right-left,.16,4.95,3.55)
    screen(n,mid,4.25,v+s*.054,right-left,1.36,14,1)
    for(const t of [-1,0,1])m.box(mid+t*.94,4.24,v,.095,1.42,.16,oak)
  }
  for(const u of [left,right]){
    block(u,0,.23,2*b,high.eave,3.05)
    for(let j=-4;j<=4;j++)m.box(u,4.24,j*.44,.074,1.45,.15,cedar)
  }
  // Drying poles and looped hanks hang above the recessed rear display.
  for(const u of [left+.57,right-.57])m.box(u,3.59,-1.28,.14,.17,1.78,oak)
  m.box(mid,3.74,-.58,3.13,.14,.15,cedar)
  block(mid,-1.28,3.13,1.78,3.81,3.07)
  for(let i=-3;i<=3;i++){
    const u=mid+i*.42,col=[0x96433a,0xbd8343,0x416f68][(i+3)%3]
    const p=k=>[u,3.47+.39*Math.cos(k*Math.PI/6),-.58+.14*Math.sin(k*Math.PI/6)]
    for(let k=0;k<12;k++)m.beam(p(k),p(k+1),.115,.069,col,'loom')
    n.box(u,3.32,-.58,.133,.068,.34,gold)
  }
  silkLamp(n,mid,3.79,b+.28,.93)
  knotBins(m,n,block)
}
