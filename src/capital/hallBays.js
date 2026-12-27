// Timber additions for the 9 × 7 m, three-bay house. The street opening
// occupies the right bay. Each side assembly turns into a blind wall.
import {mountTimber} from './mountTimber.js'
import {hallStore} from './lanePorchFrames.js'
import {bearing,drip,jetty,spring} from './hallBayData.js'

const dark=0x4d3022,oak=0x70442b,aged=0x805338,edge=0x976441
const beam=(m,a,b,w,h,color)=>m.beam(a,b,w,h,color,'wood',true)
function rail(m,l,r,y,z,d,h,c){
  beam(m,[l,y,z],[r,y,z],d,h,c)
}
function stud(m,x,lo,hi,z,w,c){
  beam(m,[x,lo,z],[x,hi,z],.098,w,c)
}

// At a distance keep the tapered belly and both closed ends. There is no
// light cut behind this narrow projecting store, even in a repaired bay.
function store(m,x,y,z,sx,sz,fine){
  if(fine)return mountTimber(m,jetty,x,y,z,sx,1,sz)
  const a=Math.abs(sx)*1.289,l=x-a,r=x+a
  const back=z-.012,front=z+.368*sz
  const L=[l,y,back],R=[r,y,back],A=[l,y+.183,front],B=[r,y+.183,front]
  const C=[l,y+.601,front],D=[r,y+.601,front]
  const U=[l,y+.654,back],V=[r,y+.654,back]
  m.quad('wood',oak,L,R,B,A)
  const seam=x-.188*sx,P=[seam,A[1],front],Q=[seam,C[1],front]
  m.quad('wood',sx>0?dark:aged,A,P,Q,C)
  m.quad('wood',sx>0?aged:dark,P,B,D,Q)
  m.quad('wood',oak,C,D,V,U)
  m.quad('wood',dark,L,A,C,U)
  m.quad('wood',dark,B,R,V,D)
  rail(m,l,r,y+.211,z+.369*sz,.095,.091,aged)
  rail(m,l,r,y+.569,z+.37*sz,.128,.077,dark)
}

// The masonry piers stop below the eave. The deep saddle on each pier
// supports a short lintel above the door and a longer tie over both rooms.
function stoneHall(m,z,fine){
  for(const x of [-4.327,1.469,4.319]){
    // Cut back the shoulders at the two end piers to clear the alley.
    const scale=Math.abs(x)>4?.845:1
    if(fine)mountTimber(m,bearing,x,3.104,z,scale)
    else m.box(x,3.19,z+.175,.572*scale,.194,.371,oak)
  }
  rail(m,-4.484,1.516,3.282,z+.183,.19,.13,dark)
  rail(m,1.413,4.459,3.233,z+.241,.264,.21,oak)
  // A closed, recessed door head deliberately leaves the plaster above
  // the other two lights intact.
  rail(m,1.535,4.236,2.589,z+.096,.221,.155,dark)
  for(const x of [1.68,4.108])stud(m,x,2.58,3.188,z+.128,.144,oak)
  if(fine){
    for(const s of [-1,1])
      beam(m,[2.91+s*.209,3.168,z+.13],[2.91+s*.773,2.628,z+.13],.111,.106,aged)
  }
}

// The four existing outer columns carry the long pent roof. The return
// timbers sit on the post axes rather than running across a window head.
function colonnade(m,z,fine){
  for(const x of [-4.259,-1.601,1.637,4.234]){
    m.face(1,x,z+.761)
    if(fine)mountTimber(m,spring,0,2.746,0)
    else{
      beam(m,[0,2.382,0],[.667,2.864,0],.112,.124,aged)
      beam(m,[-.078,2.816,0],[.784,2.902,0],.138,.109,dark)
    }
  }
  m.face(0)
  // The two outer jambs link the cross beams back to the wall.
  for(const x of [-4.259,4.234])stud(m,x,.328,2.928,z+.031,.151,oak)
}

// The dividing pier shifts in the repaired house. Follow the first two
// windows together, leaving the third head lower against the white wall.
function insetHall(m,p,z,fine){
  const l=p.windows[0][0]-.169,r=p.windows[1][1]+.164
  store(m,(l+r)/2,2.584,z,(r-l)/2.578,1,fine)
  for(const x of [l+.029,r-.029])stud(m,x,.655,2.743,z+.026,.126,oak)
  rail(m,1.304,4.412,3.128,z+.248,.219,.105,oak)
  for(const x of [1.477,4.224])
    beam(m,[x,3.208,z-.011],[x,3.142,z+.424],.176,.124,dark)
  if(fine)rail(m,l-.093,r+.055,2.613,z+.064,.175,.093,dark)
}

function latticeHall(m,p,z,fine){
  // A weatherboard shields the broad diagonal lattice. In the refit it
  // moves to the second opening, leaving the little boarded light bare.
  const [l,r]=p.windows.find(w=>w[4]==='lozenge')
  const x=(l+r)/2,sx=(r-l+.214)/2.2
  if(fine)mountTimber(m,drip,x,2.855,z,sx)
  else{
    beam(m,[x,3.174,z-.012],[x,2.964,z+.45],2.784*sx,.088,aged)
    rail(m,x-1.416*sx,x+1.416*sx,2.956,z+.436,.062,.069,dark)
  }
  for(const u of [l-.11,r+.11])stud(m,u,.658,2.99,z+.034,.112,oak)
  const a=r+.122,b=1.347
  rail(m,a,b,2.883,z+.057,.164,.123,dark)
  stud(m,b,2.242,3.269,z+.033,.148,dark)
  if(fine)beam(m,[b,2.33,z+.041],[b-.495,2.866,z+.041],.092,.119,aged)
}

function flank(m,p,fine){
  const right=!p.lightFaces[1].length
  m.face(right?1:3)
  const z=p.width/2,s=right?-1:1
  if(p.style===3){
    store(m,hallStore.centre,hallStore.bottom,z,-1.172,.833,fine)
    for(const x of [.184,2.916])stud(m,x,2.231,2.71,z+.018,.132,oak)
  }else{
    const x=s*3.243
    stud(m,x,p.style===0?.768:2.127,3.311,z+.016,.163,dark)
    beam(m,[x,2.42,z+.043],[x-s*.932,3.217,z+.043],.096,.15,oak)
    if(fine){
      rail(m,Math.min(x,x-s*1.383),Math.max(x,x-s*1.383),3.121,z+.042,.112,.136,dark)
      m.box(x,2.439,z+.017,.232,.098,.162,edge)
    }
  }
  m.face(0)
}

export function hallBays(m,p,fine){
  const z=p.depth/2
  m.face(0)
  if(p.style===0)stoneHall(m,z,fine)
  else if(p.style===1)colonnade(m,z,fine)
  else if(p.style===2)insetHall(m,p,z,fine)
  else latticeHall(m,p,z,fine)
  flank(m,p,fine)
}
