import {tiledRoof} from '../architecture/roof.js'
import {rafterEnds} from '../architecture/joinery.js'

const oak=0x553225,elm=0x8c5436,reed=0xc8a567,red=0x923626,celadon=0x477064
const both=[-1,1]

// Pattern woven in the face of the silk. Keep the repeat in cloth space
// and shorten the two outside drops so the lower hem steps up to the ties.
function silks({m,n,far},x,y,z,w){
  for(let j=-1;j<=1;j++){
    const u=x+j*w*.32,h=j===0?1.37:1.03+.11*j,b=w*.28,ink=[celadon,red,0x475265][j+1]
    for(const out of [m,far])out.box(u,y-h/2,z,b,h,.046,ink,'loom')
    m.box(u,y-.12,z-.058,b,.28,.044,ink,'loom')
    m.box(u,y+.02,z-.03,b,.05,.13,ink,'loom')
    for(const t of both){
      const v=z+t*.026
      n.box(u,y-h+.09,v,b,.046,.009,reed,'loom')
      for(const s of both){
        const a=[u,y-.23,v],b1=[u+s*b*.37,y-h*.51,v],c=[u,y-h+.2,v]
        n.beam(a,b1,.025,.012,reed,'loom')
        n.beam(b1,c,.025,.012,reed,'loom')
      }
    }
  }
}

function gate({m,n,far,block},l){
  const z=l.d/2+.94,a=l.pitch/2+.19,h=3.09
  const roof={hw:a+.53,hd:.94,eave:h,rise:.56,hip:.55,wing:.18,tint:0x586566}
  for(const out of [m,far]){
    tiledRoof(out,2*roof.hw,2*roof.hd,roof.rise,'house',h,0,null,false,z,0,false,0,roof)
    out.face(0)
    out.box(0,h-.23,z+.58,2*a+.41,.27,.27,celadon)
    for(const t of both){
      out.box(t*a,1.49,z+.58,.23,3.02,.24,red)
      out.box(t*a,.17,z+.58,.47,.58,.48,0x8e8376,'stone')
      out.box(t*a,h-.24,z,.24,.24,1.53,oak)
    }
  }
  for(const t of both){
    block(t*a,z+.58,.47,.48,h)
    n.beam([t*a,2.31,z+.58],[t*(a-.62),2.79,z+.58],.1,.14,elm)
    for(let j=0;j<3;j++)n.box(t*a,2.64+j*.08,z+.58,.31+.11*j,.08,.31,reed)
  }
  block(0,z,2*roof.hw,2*roof.hd,h+roof.rise,h-.39,roof)
  rafterEnds(n,2*a,z+.58,h,.36,.18,true)
}

function terrace(kit,l){
  const {m,n,far,block}=kit,b=l.d/2,w=l.w-.38,z=-b-1.25
  const x=(l.use==='dawn'?-1:1)*(w/2-1.72)
  for(const out of [m,far]){
    out.box(0,-.04,z,w,.32,2,elm)
    for(const t of both){
      out.box(t*(w/2-.11),.59,z,.14,.95,1.08,oak)
      out.box(x+t*1.35,1.19,z,.109,2.18,.11,elm)
    }
    out.box(x,2.21,z,2.98,.097,.11,reed)
  }
  block(0,z,w,2,.12)
  for(const s of both){
    block(s*(w/2-.11),z,.14,1.08,1.07,.12)
    for(const t of both)n.beam([x+s*1.35,.14,z+t*.61],[x+s*1.35,.95,z],.087,.094,oak)
  }
  for(let j=-3;j<=3;j++)m.box(0,.132,z+j*.25,w-.34,.026,.236,j%2?0x976342:0xa0714b)
  block(x,z,2.81,1.32,2.27,.12)
  silks(kit,x,2.22,z+.051,2.6)
}

export function exterior(kit,l){
  const {m,n,far}=kit
  if(l.work==='gate')gate(kit,l)
  if(l.work==='terrace')terrace(kit,l)
  if(l.work==='cloth'||l.work==='rolls'){
    const x=-l.hand*l.pitch*(l.front.length>>1),z=l.d/2+.46,y=(l.deck[1]??l.h)-.56
    for(const out of [m,far]){
      out.box(x,y,z,l.pitch+.08,.09,.09,elm)
      for(const s of both)out.box(x+s*l.pitch/2,y+.09,z-.23,.089,.29,.58,oak)
    }
    silks(kit,x,y,z+.052,l.pitch-.25)
  }
  if(l.levels===3)for(const t of both){
    const y=l.deck[2]+.53,z=t*(l.d/2+.092)
    for(let i=0;i<l.front.length;i++){
      const x=(i-(l.front.length-1)/2)*l.pitch
      for(const s of both)for(const j of both)
        n.beam([x,y+s*.38,z],[x+j*.39*l.pitch,y,z],.058,.052,reed)
    }
  }
}
