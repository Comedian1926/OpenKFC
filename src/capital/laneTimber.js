// The three sockets below are specific to the 6.8 m row house. Dimensions
// are in metres in the active facade frame. The source is kept in mm.
import {mountTimber} from './mountTimber.js'
import {bracket,shutter,vent} from './laneWoodData.js'

const dark=0x472d20,oak=0x70472f,cut=0x915e3c,red=0x753b2b

function distant(m,kit,x,y,z,sx,sy,sz){
  // Keep the angle, dark opening and outer silhouette. At the far
  // switch a single blade is a pixel high and the stays are hidden.
  const at=(u,v,d)=>[x+u*sx,y+v*sy,z+d*sz]
  if(kit===bracket){
    const face=d=>[at(.018,.009,d),at(.093,-.398,d),at(.254,-.194,d),
      at(.55,-.074,d),at(.55,.009,d)]
    const depth=sx<0?-.051:.051,a=face(depth),b=face(-depth)
    m.quad('wood',oak,a[0],a[1],a[2],a[2])
    m.quad('wood',oak,a[0],a[2],a[3],a[4])
    m.quad('wood',oak,b[2],b[1],b[0],b[0])
    m.quad('wood',oak,b[4],b[3],b[2],b[0])
    for(let i=0;i<4;i++)m.quad('wood',dark,a[i],b[i],b[i+1],a[i+1])
    return
  }
  if(kit===vent){
    m.panel('wood',x,y+.27*sy,z+.029*sz,1.59*sx,.49*sy,0x35251d)
    // Simplification removes the two side cheeks. Return the blades into the
    // wall and the dark backing, keeping the original front edge at 238 mm.
    for(const h of [.076,.26,.468])
      m.beam(at(-.839,h,.114),at(.839,h,.114),.248*sz,.078*sy,h>.4?dark:oak,'wood',true)
  }else{
    m.panel('wood',x,y+.368*sy,z+.029*sz,.927*sx,.684*sy,0x35251d)
    const a=at(-.402,.356,.344),b=at(.402,.356,.344)
    const c=at(.402,.678,.115),d=at(-.402,.678,.115)
    m.quad('wood',0x805338,a,b,c,d)
    m.quad('wood',dark,d,c,b,a)
    m.beam(a,b,.051,.069,oak,'wood',true)
    m.beam(at(-.495,.674,.048),at(.495,.674,.048),.174,.086,dark,'wood',true)
  }
}

// Emit into the house's existing wood layer before near/far consolidation.
function fit(m,kit,fine,x,y,z,sx=1,sy=1,sz=1){
  if(!fine)return distant(m,kit,x,y,z,sx,sy,sz)
  mountTimber(m,kit,x,y,z,sx,sy,sz)
}

// Origin at the post centre and bottom of the lintel. Both the wider
// gallery shoulders and the shorter gate shoulders stay inside rowPorch.
export function porchKnee(m,fine,x,z,span,top){
  fit(m,bracket,fine,x,top-.017,z,span/.578)
}

function rail(m,l,r,y,z,d,h,color){
  m.beam([l,y,z],[r,y,z],d,h,color,'wood',true)
}

// Both openings are shaded joinery against a sealed wall. No extra light
// is placed behind them. The main window, door and interior keep their cuts.
function hearth(m,p,fine,eave){
  const repaired=p.windows.length===2
  const [l,r,,hi]=p.windows[repaired?1:0]
  const x=(l+r)/2,w=repaired?1.583:1.99
  const top=eave-.206,lo=Math.max(hi+.147,top-.663)
  const z=p.depth/2
  fit(m,vent,fine,x,lo,z,w/1.748,(top-lo)/.568,p.mass===1?.79:1)
  // A repaired span has a common head plate over the pair of lights.
  if(repaired){
    rail(m,-.068,2.862,lo+.021,z+.053,.139,.086,dark)
    if(fine)for(const u of [.019,1.214,2.671])
      m.beam([u,hi+.014,z+.036],[u,lo+.021,z+.036],.102,.094,oak,'wood',true)
  }else{
    for(const s of [-1,1]){
      const u=x+s*.852
      m.beam([u,lo-.104,z+.014],[u,lo+.026,z+.162],.079,.091,oak,'wood',true)
    }
  }
}

// Over the turned half-roof the high strip is above the recessed entry.
// On a full-width front it runs over the work window and has a taller leaf.
function attic(m,p,fine,eave){
  const recessed=p.mass===2
  const l=recessed?-3.164:.096,r=recessed?p.cut-.181:3.059
  const z=p.depth/2-(recessed?p.inset:0)
  const h=recessed?3.978:eave-.205
  const lo=recessed?3.482:p.mass===3?2.967:3.018
  const mid=recessed?l+1.023:r-1.079
  const a=recessed?mid:l,b=recessed?r:mid
  const y=(lo+h)*.5
  const width=recessed?mid-l:r-mid
  fit(m,shutter,fine,mid+(recessed?-1:1)*width/2,lo,z,
    width/1.01,(h-lo)/.726,recessed?.72:.944)
  m.box((a+b)/2,y,z+.014,b-a,h-lo-.026,.053,0x36231b)
  const n=fine?7:5
  for(let j=1;j<n;j++){
    const u=a+j*(b-a)/n
    if(fine)m.box(u,y,z+.068,.056,h-lo-.095,.076,oak)
    else m.panel('wood',u,y,z+.103,.056,h-lo-.095,oak)
  }
  m.box(recessed?b:a,y,z+.042,.103,h-lo,.114,dark)
  rail(m,a-.073,b+.058,h-.042,z+.062,.168,.114,dark)
  rail(m,l-.13,r+.126,lo+.011,z+.094,.226,.102,oak)
  if(fine){
    rail(m,a,b,lo+(h-lo)*.59,z+.071,.091,.045,cut)
    for(const x of [l+.105,mid,r-.117]){
      m.beam([x,lo-.125,z+.018],[x,lo,z+.168],.091,.084,dark,'wood',true)
      m.box(x,lo-.041,z+.104,.126,.061,.246,cut)
    }
  }
}

function gateBay(m,fine,eave){
  // Carry the right return of the gabled porch to the outside post,
  // leaving the plaster above the fan light exposed between the braces.
  const y=eave-.182,z=2.739
  for(const [x,s] of [[.657,1],[3.217,-1]]){
    m.box(x,y-.518,z,.116,1.105,.107,red)
    m.beam([x,y-.764,z+.033],[x+s*.705,y-.051,z+.033],.103,.146,oak,'wood',fine)
    if(fine)m.box(x,y-.943,z+.062,.191,.097,.146,dark)
  }
  rail(m,.55,3.328,y-1.028,z,.161,.112,dark)
}

function lintel(m,p,fine){
  // The upper face over the masonry portal, or over the recessed shop
  // door, stays on the entry wall even where the right-hand room advances.
  const brick=p.style===4,top=p.eave-.221,z=p.depth/2-p.inset
  const lo=brick?3.414:2.906
  const l=p.door-(brick?1.181:1.113),r=p.door+(brick?1.181:.921)
  if(brick){
    rail(m,l-.037,r+.057,lo,z+.039,.123,.088,dark)
    for(const x of [l,r])m.box(x,(top+lo)/2,z+.045,.106,top-lo,.112,oak)
    for(const s of [-1,1])
      m.beam([p.door,lo+.01,z+.049],[p.door+s*.672,top,z+.049],.092,.113,oak,'wood',true)
  }else{
    const x=(l+r)/2
    fit(m,vent,fine,x,lo+.146,z,1.118,.952,.904)
    rail(m,l-.065,r+.092,lo+.111,z+.027,.149,.101,dark)
    for(const u of [l,r])m.box(u,(lo+top)/2,z+.038,.132,top-lo+.055,.129,oak)
  }
}

// Choose the blank return. No cross-piece runs through an existing side
// light. On the short return, the bearing retreats with the entrance.
function flank(m,p,fine,eave){
  const right=!p.lightFaces[1].length,sign=right?-1:1
  const end=p.depth/2-(right?0:p.inset)-.149
  const z=p.width/2,y=eave-.182
  m.face(right?1:3)
  if(p.style===1||p.style===3){
    const u=-1.207
    fit(m,vent,fine,u,y-.791,z,.946,.965,.384)
    rail(m,-2.272,-.181,y-.798,z+.019,.112,.083,dark)
    for(const x of [-2.121,-.273])m.box(x,y-.42,z+.027,.113,.86,.114,oak)
  }else{
    const x=sign*(end-.175),blind=p.style===0||p.style===4
    const heel=Math.max(2.589,y-(blind?.775:1.013))
    if(blind)m.box(x,(heel+y)/2,z+.016,.149,y-heel+.148,.121,dark)
    m.beam([x,heel,z+.018],[x-sign*(blind?.723:1.029),y,z+.018],.108,.138,oak,'wood',true)
    if(fine)m.box(x,heel+.045,z+.021,.234,.117,.139,oak)
  }
  m.face(0)
}

export function laneTimber(m,p,fine){
  const eave=p.volume?.ceiling??p.eave
  m.face(0)
  if(p.style===0)hearth(m,p,fine,eave)
  if(p.style===2)attic(m,p,fine,eave)
  if(p.style===3)gateBay(m,fine,eave)
  if(p.style===4||p.style===5)lintel(m,p,fine)
  flank(m,p,fine,eave)
}
