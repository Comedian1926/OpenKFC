// The two-storey courtyard has a continuous masonry shell. Only the
// gallery, shallow skirts and high projecting window sit in front of it.
import {mountTimber} from './mountTimber.js'
import {barge,cantilever,oriel} from './upperBayData.js'

const ink=0x4e3225,oak=0x73462d,cut=0x94603c,russet=0x7e402c
const slate=0x676864,edge=0x4c514f

// One slope, from the exposed edge to its high bearing. The grey clay
// uses the same mineral swatch as the existing plinth in this house.
// Ridge lines, the return at each end and the soffit survive simplification.
function pan(m,fine,at,n,turned){
  const spans=turned?[0,.125,.875,1]:[0,1]
  const steps=fine?n:spans.length-1
  for(let j=0;j<steps;j++){
    const a=fine?j/n:spans[j],b=fine?(j+1)/n:spans[j+1]
    const section=fine?[[a,0],[a+.42/n,.002],[a+.64/n,.036],[b,0]]:[[a,.014],[b,.014]]
    for(let k=1;k<section.length;k++){
      const [u,h]=section[k-1],[v,g]=section[k]
      const p=at(u,0,h),q=at(v,0,g)
      m.quad('stone',k===2?0x797b74:slate,p,q,at(v,1,g),at(u,1,h))
      m.quad('stone',edge,at(u,0,-.087),at(v,0,-.087),q,p)
      // The outside pans of a full-length skirt overrun the wall end.
      if(turned&&(j===0||j===steps-1))
        m.quad('wood',ink,at(v,1,-.087),at(u,1,-.087),at(u,1,h),at(v,1,g))
    }
  }
  for(let i=1;i<spans.length;i++){
    const a=spans[i-1],b=spans[i]
    m.quad('wood',oak,at(b,0,-.087),at(a,0,-.087),at(a,1,-.087),at(b,1,-.087),
      [b*n*.107,0,a*n*.107,.72])
  }
  for(const u of [0,1]){
    const a=1-u,h=fine?0:.014
    m.quad('wood',ink,at(u,a,-.087),at(u,u,-.087),at(u,u,h),at(u,a,h))
  }
}

function skirt(m,fine,x,w,d,lo,hi,n){
  // Slight lift in the outside eighth. The inner line dies into plaster.
  const at=(u,t,h)=>[x+(u-.5)*w,lo+t*(hi-lo)+h+
    .078*(1-t)*Math.max(0,8*Math.abs(u-.5)-3),d-t*(d+.025)]
  pan(m,fine,at,n,true)
  if(fine)for(let i=1;i<n;i+=3){
    const u=i/n
    m.beam(at(u,.037,-.115),at(u,.993,-.115),.088,.086,oak,'wood',true)
  }
}

function arm(m,fine,x,y,scale){
  if(fine)mountTimber(m,cantilever,x,y,0,1,1,scale)
  else{
    m.beam([x,y-.066,-.02],[x,y-.066,.632*scale],.167,.139,oak)
    m.panel('wood',x,y-.066,.632*scale,.167,.139,oak)
    m.beam([x,y-.47,.011],[x,y-.079,.459*scale],.137,.142,ink)
  }
}

function tie(m,x,y,z,w,h,d,color){
  m.beam([x-w/2,y,z],[x+w/2,y,z],d,h,color,'wood',true)
}

// Two high lights over a broad limewashed wall. Keep the centre clear,
// with a single swept eave at floor level resting on both masonry returns.
function waist(m,fine){
  skirt(m,fine,0,7.672,.719,4.003,4.423,24)
  m.box(0,3.888,.499,7.539,.259,.194,ink)
  for(const s of [-1,1]){
    m.beam([s*3.487,3.854,-.022],[s*3.487,3.854,.623],.289,.223,oak,'wood',true)
    arm(m,fine,s*.963,3.799,1)
    if(fine){
      tie(m,s*3.487,3.965,.495,.361,.121,.245,cut)
      tie(m,s*2.146,6.71,.037,1.791,.128,.19,oak)
      for(const u of [-.61,.61])
        m.beam([s*2.146+u,6.709,.033],[s*2.146+u,7.493,.033],.127,.114,ink)
    }
  }
}

function column(m,x,z,top,tint){
  // The lower end seats into the outer rail, never inside the balcony.
  m.beam([x,4.802,z],[x,top,z],.155,.15,tint)
}

// The deep gallery carries a second line of columns over the rail. Its
// middle post is opposite the solid pier between the two banks of windows.
function longGallery(m,fine){
  const z=.909
  skirt(m,fine,0,7.692,1.008,7.207,7.555,32)
  m.box(0,7.079,z,7.401,.225,.173,ink)
  for(const x of [-3.55,.008,3.55]){
    column(m,x,z,7.031,oak)
    if(fine){
      tie(m,x,6.96,z,.277,.153,.199,cut)
      m.beam([x,7.111,-.017],[x,7.025,z],.138,.144,oak)
      for(const s of [-1,1])if(Math.abs(x+s*.316)<3.54)
        m.beam([x,6.863,z],[x+s*.316,7.088,z],.101,.092,oak)
    }
  }
}

// The back is wider than the nose. A rectangular sill would leave two
// triangular holes alongside the oblique cheeks, visible from the lane.
function sill(m,x,y,h,d){
  const loop=v=>[[-1.062,d],[1.062,d],[1.34,-.026],[-1.34,-.026]]
    .map(([u,z])=>[x+u,v,z])
  const a=loop(y-h/2),b=loop(y+h/2)
  m.quad('wood',ink,...b,[0,0,1.281,d])
  m.quad('wood',ink,...a.toReversed(),[0,0,1.281,d])
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    m.quad('wood',ink,a[i],a[j],b[j],b[i],[0,0,i%2?.332:1.083,h])
  }
}

// Project only the upper right workshop. Its back remains open to the
// pre-existing high window. The left-hand gallery and blind stay exposed.
function windowBay(m,p,fine){
  const [l,r]=p.upper[1],x=(l+r)/2,y=4.45
  skirt(m,fine,x,2.898,.687,6.921,7.317,16)
  for(const s of [-1,1]){
    arm(m,fine,x+s*.844,y,.93)
    if(fine)mountTimber(m,oriel,x,y,0,s)
    else{
      const a=x+s*1.248,b=x+s*.905
      m.beam([a,5.629,.013],[b,5.629,.471],.094,2.246,oak,'wood',true)
      m.beam([b,4.497,.461],[b,6.772,.461],.153,.15,ink)
    }
  }
  sill(m,x,4.48,.16,.598)
  tie(m,x,5.094,.431,1.717,1.089,.117,oak)
  sill(m,x,5.676,.161,.601)
  sill(m,x,6.796,.251,.578)
  if(fine){
    for(const offset of [-.526,0,.526]){
      m.box(x+offset,5.086,.495,.454,.787,.036,0x815333)
      tie(m,x+offset,5.534,.502,.462,.062,.042,cut)
    }
    m.box(x,4.616,.5,1.694,.094,.051,ink)
    tie(m,x,5.736,.573,2.199,.073,.114,cut)
  }
}

// The half-width gallery carries its own short gable. Turning the fall
// across the street face keeps the blank shuttered room visually separate.
function gable(m,fine){
  const centre=1.7985,span=1.925,base=6.964,z=.845
  for(const s of [-1,1]){
    const at=(u,t,h)=>[centre+s*span*(1-t),base+.186+t*.423+h,.489+s*(.515-u*1.03)]
    pan(m,fine,at,5,false)
    const x=centre+s*1.677
    column(m,x,z,7.108,russet)
    m.beam([x,7.071,-.046],[x,7.071,.896],.164,.164,ink,'wood',true)
    if(fine){
      m.box(x,6.936,z,.275,.104,.226,oak)
      m.beam([x,6.818,z],[x-s*.267,7.048,z],.088,.083,oak)
    }
  }
  m.box(centre,base+.602,.489,.135,.111,1.041,edge,'stone')
  if(fine)mountTimber(m,barge,centre,base,z)
  else{
    m.box(centre,base+.055,z,3.747,.119,.175,ink)
    for(const s of [-1,1])
      m.beam([centre,base+.488,z],[centre+s*1.855,base+.074,z],.145,.1,oak)
    m.box(centre,base+.255,z,.138,.486,.166,oak)
  }
}

export function upperBays(m,p,fine){
  m.face(0,0,p.depth/2)
  if(p.style===0)waist(m,fine)
  if(p.style===1)longGallery(m,fine)
  if(p.style===2)windowBay(m,p,fine)
  if(p.style===3)gable(m,fine)
  m.face(0)
}
