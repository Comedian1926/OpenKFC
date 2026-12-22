import {place} from '../craft.js'
import {hanging} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'

// Leave the avenue itself and both sides of the new through passages open.
// Each tuple fixes the pitch and the quarter turn of the stall or cart.
export const streetPitches=[
  [-9,-225,1,1],[-9,-221,1,3],[8.3,-224,3,2],[8.3,-220.3,3,4],
  [-49,-224,1,0],[-29,-224,3,4],[38.8,-223,3,1],
  [8,-186,3,4],[8,-182,3,0],[8,-117,3,3],[-8,-115,1,2],
  [-8.6,204,1,1],[-8.6,208,1,4],[-8.6,222,1,0],[-8.6,226,1,2],
  [7.6,223,3,3],[7.6,227,3,4],[-9,245,1,3],[-9,241,1,1],
  [9.5,243,3,0],[9.5,239,3,4],
  [-35,212,0,1],[-39,212,0,4],[-45,218,2,3],[-64,218,2,1],
  [-124,212,0,2],[-113,212,0,3],[-109,212,0,0],
  [-50,239,2,1],[-54,239,2,3],[-23,239,2,4],[-19,239,2,0],
  [28,238.7,2,3],[32,238.7,2,2],[75,238.7,2,1],[80,238.7,2,0],
  [-272,198.8,2,2],[-265,198.8,2,4],[-257,192.6,0,1],[-248,192.6,0,2],
  [-223,192.6,0,3],[-211,192.6,0,1],[-188,199,2,3],[-172,199,2,0],
  [-269,212,0,3],[-263,212,0,1],[-256,218.1,2,4],[-247,218,2,1],
  [-240,212,0,0],[-227,212,0,3],[-220,218,2,2],[-207,218,2,1],
  [-191,212,0,0],[-182,218,2,1],[-172,218,2,2],[-151,218,2,3],
  [-260,232.3,0,1],[-243,238.6,2,4],[-220,232.3,0,0],[-207,232.3,0,3],[-185,238.6,2,2],
  [114,-368,0,1],[119,-361.6,2,2],[131,-361.6,2,3],[137,-368,0,1],
  [158,-361.6,2,0],[172,-361.6,2,4],[178,-368,0,1],[193,-368,0,2],[211,-361.6,2,3],
  [115,-347.3,0,4],[120,-340.9,2,1],[135,-340.9,2,3],[159,-340.9,2,2],[176,-341,2,4],
  [187,-347,0,0],[192,-347,0,1],[212,-347,0,3]
]
export const deliveryCarts=[
  [-49,-220,0],[-27.6,-220,0],[28,-221,0],[56,-224,0],
  [-102,211,1],[-123,232,1],[-52,232,3],[-25,232,3],
  [46,232,3],[49,232,3],[68,240,0],
  [-276,192,1],[-242,198.3,3],[-205,199,3],[-168,192.9,1],[-271,218,1],[-223.65,217.5,1],
  [-201,212,3],[-168,218,1],[-204,239,3],[105,-368,1],[151.5,-367.6,3],[191,-361.5,1],
  [114,-341,3],[144,-340.8,3],[174,-347.3,1],[212,-341.2,3]
]
export function marketEdges({detail,market,obstacle,shade}){
  for(const [x,z,side,type] of streetPitches){
    const seed=Math.abs(Math.round(x*13+z*7)),turn=side%2
    place(detail,market.stall(type,seed),x,0,z,side*Math.PI/2)
    obstacle(x,z,turn?2.26:3.3,turn?3.3:2.26,3)
    shade(x,z,turn?3.7:5.7,turn?5.7:3.7,detail)
  }
  for(const [x,z,side] of deliveryCarts){
    place(detail,market.cart(Math.abs(x)),x,0,z,side*Math.PI/2)
    const yaw=side*Math.PI/2
    obstacle(x+.34*Math.sin(yaw),z+.34*Math.cos(yaw),side%2?2.5:1.5,side%2?1.5:2.5,1.42)
    shade(x,z,3.8,3.8,detail)
  }
}

// A lower tiled skirt turns the corner under the wine loft. Spandrels,
// bracket arms and projecting side signs give the floor edge a shadow.
export function loftSkirt(m,n,far,block,a,b){
  const rim=3.48
  for(const s of [-1,1]){
    const start=s*(a-.04),tip=s*(a+1.41)
    for(const out of [m,far]){
      out.beam([start,rim+.52,0],[tip,rim,0],2*b+1.63,.17,0x666566,'tiles',true)
      out.box(tip,rim-.11,0,.16,.21,2*b+1.67,0x813e28)
      out.box(start,5.68,0,.24,.18,2*b,0x673623)
      for(const v of [-b*.61,b*.61])out.box(start,3.53,v,.24,7.06,.24,0x6b3823)
    }
    block(s*(a+.68),0,1.53,2*b+1.64,4.07,3.24)
    for(let j=-2;j<=2;j++){
      const v=b*j*.46
      n.beam([start,2.73,v],[tip-s*.17,3.37,v],.14,.15,0x7f432c)
      n.beam([start,3.79,v],[tip,3.34,v],.15,.15,0x75432a)
    }
    silkLamp(n,s*(a+1.14),3.36,b+.47,1.2)
    m.box(s*(a-.23),5.98,b+.82,.14,.16,1.98,0x714026)
    hanging(n,s*(a-.23),5.87,b+1.69,1.34,1.97,s<0?1:3,.081,true)
  }
}

// Carry the post grid around the blank plaster returns. The short walls
// of the open tea porch end before the front columns. Warehouses have
// high vents above stacked goods, homes a single screened sleeping bay.
export function marketReturns(m,n,lot,a,b,h,pitch,post){
  const {use}=lot
  const inn=use==='inn',store=use==='store',tea=use==='tea'
  const sill=store?2.83:1.11,head=store?h-.93:inn?2.79:h-.95
  function screen(x,z,y,span,height,side){
    const wide=side?0:span,deep=side?span:0
    m.box(x,y,z,wide+.067,height,deep+.067,store?0x41352d:0xb69d78,store?'wood':'paper')
    const strips=store?4:7
    for(let i=0;i<=strips;i++){
      const t=i/strips-.5
      n.box(x+t*wide,y,z+t*deep,side?.119:.056,height,side?.056:.119,post)
    }
    for(const t of [-.5,.5])m.box(x,y+t*height,z,wide+.16,.107,deep+.16,post)
  }
  for(const s of [-1,1]){
    const end=tea?b-2.33:b-.28
    const x=s*(a+.108)
    m.box(x,.77,(end-b)/2,.09,.117,b+end,post)
    m.box(x,h-.7,(end-b)/2,.153,.22,b+end,post)
    m.box(x,h/2,end,.16,h,.195,post)
    const span=Math.min(b*.72,2.34)
    if(use!=='cook')screen(x,-b*.51,(head+sill)/2,span,head-sill,true)
    if(inn||store||use==='cloth')screen(x,b*.49,(head+sill)/2,span,head-sill,true)
    if(inn){
      for(const t of [-1,1])screen(x,t*b*.31,5.52,2.04,1.69,true)
    }
  }
  if(use==='cook')return
  m.box(0,.36,-b-.07,2*a,.67,.16,0x786d5f,'stone')
  m.box(0,h-.68,-b-.076,2*a,.2,.16,post)
  const bays=Math.round(2*a/pitch)
  for(let i=0;i<=bays;i++){
    const x=-a+i*pitch
    m.box(x,h/2,-b-.09,.21,h,.198,post)
    if(i===bays||lot.gallery)continue
    const u=x+pitch/2
    if(inn)screen(u,-b-.11,5.52,pitch*.71,1.82,false)
    if(store||i%2===0)screen(u,-b-.11,(head+sill)/2,pitch*.64,head-sill,false)
  }
}
