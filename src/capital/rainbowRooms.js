import {table,hanging,porcelain} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'

const sides=[-1,1],oak=0x543123,cedar=0x915131,red=0x88382a,lime=0xdac5a0

// A raised sill, paper panels and an open central bay. Both the bedroom
// and the front workroom have a door, offset so the bed is out of sight.
export function dwelling(m,n,block,a,b,h,pitch){
  for(const s of sides){
    const x=s*pitch
    m.box(x,.52,b,pitch-.18,1,.15,cedar)
    m.box(x,h/2+.34,b,pitch-.18,h-1.28,.075,0xc5ad88,'lime')
    block(x,b,pitch-.18,.15,h)
    for(let i=-3;i<=3;i++)n.box(x+i*pitch/8,h/2+.38,b+.062,.048,h-1.24,.06,oak)
    for(const y of [1,1.45,h-1.1,h-.34])m.box(x,y,b+.07,pitch,.09,.11,oak)
  }
  const edge=-a+2.45
  m.box((edge+a)/2,1.42,-.45,a-edge,2.8,.14,lime,'lime')
  block((edge+a)/2,-.45,a-edge,.14,2.82)
  for(const x of [edge,.5,a])m.box(x,h/2,-.45,.16,h,.2,oak)
  m.box(0,2.75,-.45,2*a,.24,.24,oak)
  block(0,-.45,2*a,.24,2.87,2.63)
  const x=a-1.56
  m.box(x,.32,-b+1.03,2.7,.6,1.62,cedar)
  m.box(x,.69,-b+1.03,2.62,.15,1.58,0x69776a,'loom')
  block(x,-b+1.03,2.7,1.62,.77)
  table(m,x,.02,1.14,2.04,.81)
  block(x,1.14,2.04,.81,.78)
  hanging(n,-pitch,2.66,b+.39,1.47,1.18,2,.074,true)
}

// The side flight rises away from the river. Split the floor around the
// stairwell so the head test and the visible hole share the same limits.
export function wineLoft(m,n,far,block,a,b,pitch){
  const floor=3.62,left=-a+.24,right=left+2.08,start=2.45,end=-2.45
  function slab(x1,x2,z1,z2){
    const x=(x1+x2)/2,z=(z1+z2)/2
    m.box(x,floor-.115,z,x2-x1,.23,z2-z1,cedar)
    block(x,z,x2-x1,z2-z1,floor,floor-.23)
  }
  slab(right,a,-b,b+.83)
  slab(-a,right,-b,end)
  slab(-a,right,start,b+.83)
  const count=18,run=(start-end)/count
  for(let i=0;i<count;i++){
    const z=start-run*(i+.5),y=floor*(i+1)/count
    m.box((left+right)/2,y/2,z,right-left,y,run,cedar)
    n.box((left+right)/2,y-.035,z,right-left+.04,.07,run+.04,oak)
    block((left+right)/2,z,right-left,run,y)
  }
  for(const x of [left,right]){
    m.beam([x,.99,start],[x,floor+.93,end],.105,.115,red)
    for(let i=0;i<=6;i++)m.box(x,.55+floor*i/6,start-3*run*i,.09,1.04,.09,oak)
  }
  m.box(right+.07,floor+.45,0,.14,.9,start-end,oak)
  block(right+.07,0,.14,start-end,floor+.9,floor)
  for(const out of [m,far]){
    out.box(0,floor-.19,b+.74,2*a+.55,.31,.26,red)
    for(const y of [.22,.89])out.box(0,floor+y,b+.72,2*a+.32,.1,.12,red)
  }
  block(0,b+.72,2*a,.14,floor+.95,floor)
  for(const s of sides){
    m.box(s*a,floor+.42,b+.35,.14,.94,1,red)
    block(s*a,b+.35,.14,1,floor+.92,floor)
    for(const y of [.02,floor]){
      const x=s*pitch*1.33
      const top=table(m,x,y,.54,2.25,1.02,true)
      block(x,.54,2.25,1.02,top,y)
      for(const k of sides){
        m.box(x,y+.23,.54+k*.96,1.78,.44,.32,cedar)
        block(x,.54+k*.96,1.78,.32,y+.45,y)
      }
      porcelain(n,x,top,.54,.165,.44,0x644730)
    }
    for(const k of [.5,1.5,2.5]){
      const x=s*k*pitch
      m.box(x,floor+.48,b+.72,.14,1.12,.14,red)
      m.beam([x,floor-.3,b+.78],[x,floor-1.15,b],.15,.17,cedar)
      if(k===1.5)silkLamp(n,x,floor-.26,b+.84,1.34)
    }
    hanging(n,s*2*pitch,6.81,b+.16,pitch-.3,1.68,0,.058,true)
  }
  for(let i=0;i<25;i++)n.box(a*(i/12-1),floor+.55,b+.72,.046,.66,.059,cedar)
  for(const v of [-b+.24,b-.21])m.box(0,floor-.23,v,2*a,.29,.26,oak)
  m.box(0,floor-.28,b+.89,3.09,.73,.15,oak)
  for(const x of [-1,0,1])n.box(x,floor-.28,b+.98,.68,.48,.047,0xab7946,'loom')
}

// Covered work strip behind the shop. The extended plate rests on the
// outer posts. Keep the middle opening clear for hand carts.
export function rearGallery(m,n,far,block,a,b,store){
  const run=store?1.88:1.48,top=store?3.65:3.19
  const corner=a-.18,tip=-b-run
  for(const out of [m,far]){
    out.box(0,top-.13,tip,2*a+.28,.25,.22,oak)
    for(const s of sides)out.box(s*corner,top/2,tip,.2,top,.2,oak)
    for(let i=0;i<2;i++){
      const y=top+.06-i*.12
      out.beam([-a-.23,y,tip-.22],[a+.23,y,tip-.22],.14,.13,oak)
      const l=[-a-.3,y,tip-.27],r=[a+.3,y,tip-.27]
      const c=[a+.3,y+.6,-b],d=[-a-.3,y+.6,-b]
      if(i)out.quad('wood',cedar,l,r,c,d)
      else out.quad('tiles',0x6f7471,r,l,d,c,[a,0,0,1])
    }
  }
  block(0,tip+run/2,2*a+.6,run+.54,top+.72,top-.31)
  for(const s of sides){
    block(s*corner,tip,.22,.22,top)
    n.beam([s*corner,top-.83,tip],[s*(corner-.81),top-.19,tip],.12,.14,cedar)
    const u=s*a*.61
    if(store){
      m.box(u,.49,tip+.83,2.7,.96,1.28,cedar)
      block(u,tip+.83,2.7,1.28,.97)
      for(const t of sides)n.box(u+t*.96,.49,tip+.83,.07,.99,1.32,oak)
    }else{
      hanging(n,u,top-.29,tip+.25,1.89,1.56,s<0?1:3,.074,true)
      m.box(u,top-.25,tip+.25,2.17,.1,.11,oak)
    }
  }
  for(let k=0;k<=12;k++){
    const x=(k/6-1)*(a+.21)
    n.beam([x,top-.15,tip-.27],[x,top+.44,-b],.072,.1,cedar)
  }
}

// Pair the sheds with the dispatch yard behind them. Split the long rear
// walls at a cart gate and return both ends along the property boundary.
export function yardWalls(m,n,far,block,{x,z,w,d,gate}){
  const side=Math.sign(z),back=z+side*d/2,front=z-side*d/2
  const ends=[x-w/2,x+w/2]
  function wall(u,v,width,depth){
    const along=width>depth
    for(const out of [m,far]){
      out.box(u,.92,v,width,1.84,depth,lime,'lime')
      out.box(u,1.9,v,width+.34,.17,depth+.34,0x565451,'stone')
    }
    m.box(u,.26,v,width+.1,.52,depth+.1,0x817465,'stone')
    m.box(u,1.76,v,width+.05,.1,depth+.05,oak)
    for(const k of sides){
      const y=2.05
      if(along)n.beam([u-width/2,y,v+k*.16],[u+width/2,y,v+k*.16],.34,.12,0x6c6d68,'tiles')
      else n.beam([u+k*.16,y,v-depth/2],[u+k*.16,y,v+depth/2],.34,.12,0x6c6d68,'tiles')
    }
    block(u,v,width+.1,depth+.1,2.12)
  }
  for(const [i,u] of ends.entries()){
    const edge=gate+(i?1.72:-1.72)
    wall(u,z,.32,d)
    wall((edge+u)/2,back,Math.abs(u-edge),.32)
    m.box(edge,1.65,back,.26,3.3,.26,oak)
    block(edge,back,.26,.26,3.3)
    n.beam([edge,2.47,back],[gate+(i?.93:-.93),2.99,back],.12,.14,cedar)
    m.box(u,1.14,front,.47,2.28,.47,0x726958,'stone')
  }
  for(const out of [m,far]){
    out.box(gate,3.03,back,4.77,.28,.33,cedar)
    for(const k of sides)out.beam([gate,3.18,back+k*.96],[gate,3.63,back],5.09,.15,0x606361,'tiles',true)
  }
  block(gate,back,5.1,1.94,3.72,2.87)
}
