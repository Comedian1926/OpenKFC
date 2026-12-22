import {coverMarket} from './marketRoofs.js'
import {table,hanging} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'

const ink=0x4e3024,wood=0x805032,post=0x673822,red=0x863e29,stone=0x867763,lime=0xcbb694
const sides=[-1,1],fabric=[0x4b6466,0x94563c,0xab8553,0x435264]

// Five-bay road inn. Pack animals pass below the guest rooms. The flight
// runs up the west return, from the rear stable to the front balcony.
function hostel({m,n,far,block,a,b,w,d,h,pitch,tone}){
  const floor=3.82,run=.32,start=-3.04,end=start+19*run,edge=-a+2.47
  function slab(x1,x2,z1,z2){
    m.box((x1+x2)/2,floor-.135,(z1+z2)/2,x2-x1,.27,z2-z1,wood)
    block((x1+x2)/2,(z1+z2)/2,x2-x1,z2-z1,floor,floor-.27)
  }
  slab(edge,a,-b,b+.66)
  slab(-a,edge,-b,start)
  slab(-a,edge,end,b+.66)
  for(let j=0;j<19;j++){
    const v=start+run*(j+.5),y=.02+(j+1)*.2
    m.box(-a+1.26,y/2,v,2.3,y,run,wood)
    n.box(-a+1.26,y-.033,v-run/2,2.34,.066,.07,ink)
    block(-a+1.26,v,2.3,run,y)
  }
  m.beam([edge,1.04,start],[edge,floor+1,end],.14,.11,red)
  for(let j=0;j<=9;j++)m.box(edge,.71+.4*j,start+2*j*run,.094,.95,.11,wood)
  m.box(edge,floor+.51,0,.16,1.02,end-start,wood)
  block(edge,0,.16,end-start,floor+1.02,floor)
  for(const s of sides){
    const x=s*a
    m.box(x,h*.5,0,.2,h,d,lime,'lime')
    block(x,0,.2,d,h)
    m.box(x*.5,1.64,-b,a-1.97,3.24,.2,lime,'lime')
    block(x*.5,-b,a-1.97,.2,3.26)
    for(const t of sides){
      const u=s*pitch*(t<0?1:2)
      m.box(u,1.52,b,pitch-.2,2.99,.16,wood)
      block(u,b,pitch-.2,.16,3.03)
      for(const y of [.43,2.58])m.box(u,y,b+.09,pitch,.12,.12,ink)
    }
    for(const out of [m,far]){
      if(s>0)out.box(0,floor-.16,b+.61,w+.41,.32,.23,red)
      if(s>0)out.box(0,floor+.96,b+.61,w,.132,.16,red)
      if(s>0)out.box((a+pitch/2)/2,1.78,0,a-pitch/2,3.5,.2,ink)
      if(out===far){
        out.box(x,h*.5,0,.2,h,d,lime,'lime')
        for(const t of sides)out.box(s*(a+pitch/2)/2,1.56,t*b,a-pitch/2,3.1,.22,post)
      }
    }
    const sx=s*(a+pitch/2)/2
    // Openings to the two stable bays are on the central passage.
    if(s>0)block(sx,0,a-pitch/2,.2,3.53)
    const top=h-.32,span=top-floor
    {
      const u=s*pitch*.5
      m.box(u,(floor+top)/2,-1.57,.16,span,6.84,lime,'lime')
      block(u,-1.57,.16,6.84,top,floor)
    }
    const u=s*pitch
    m.box(u,floor+.35,-3.94,2.54,.7,2.84,wood)
    m.box(u,floor+.79,-3.94,2.49,.18,2.79,fabric[tone],'loom')
    block(u,-3.94,2.54,2.84,floor+.88,floor)
    m.box(u,floor+1.48,2.1,pitch-.14,2.96,.14,post)
    m.box(u,floor+1.88,2.19,pitch-.48,1.51,.053,0xddbc89,'paper')
    for(let j=-3;j<=3;j++)n.box(u+j*pitch/9,floor+1.88,2.25,.067,1.55,.06,ink)
    block(u,2.1,pitch-.14,.2,floor+2.96,floor)
    silkLamp(n,s*pitch*.54,floor-.29,b+.46,1.3)
    hanging(n,s*pitch*2,h-.61,b+.49,1.26,2.1,(tone+(s>0?2:0))%4,.04,true)
  }
  for(const out of [m,far]){
    out.box(0,floor+1.79,-b,w,3.58,.2,lime,'lime')
    out.box(0,h-.57,2.1,w,.56,.34,post)
  }
  block(0,-b,w,.2,h,floor)
  for(let i=0;i<=24;i++)n.box(w*(i/24-.5),floor+.46,b+.61,.073,.96,.078,wood)
  block(0,b+.61,w,.18,floor+1.03,floor)
  for(let j=0;j<2;j++){
    const z=j?3.63:-3.63
    m.box(a-1.13,.52,z,1.78,.97,2.28,wood)
    m.box(a-1.13,1.04,z,1.57,.16,2.12,0xb09458,'loom')
    block(a-1.13,z,1.78,2.28,1.12)
  }
  table(m,0,floor,-3.97,2.24,.83)
  block(0,-3.97,2.24,.83,floor+.94,floor)
}

// Drying loft open along one return. A sunken vat station and a raised
// bolt rack face one another across the working aisle.
function dyeHouse({m,n,far,block,a,b,h,w,d,tone}){
  for(const out of [m,far]){
    out.box(0,h/2,-b,w,h,.24,lime,'lime')
    out.box(-a,h/2,0,.24,h,d,lime,'lime')
    out.box(a,h/2,-b*.6,.21,h,b*.8,wood)
    out.box(0,3.44,-b*.66,w,.26,2.46,wood)
  }
  block(0,-b,w,.24,h)
  block(-a,0,.24,d,h)
  block(a,-b*.6,.21,b*.8,h)
  block(0,-b*.66,w,2.46,3.57,3.31)
  const x=-a+1.86
  for(const v of [-2.65,0,2.65]){
    m.lathe(x,.02,v,[[1.04,0],[1.19,.94],[1.01,1.07],[.9,1.04],[.89,.82]],stone,'stone',16)
    m.lathe(x,.88,v,[[.96,0],[0,.012]],fabric[(tone+Math.round(v+4))%4],'loom',16)
    block(x,v,2.34,2.34,1.1)
    n.beam([x-.84,.99,v+.42],[x+.93,1.69,v-.37],.077,.082,wood)
  }
  for(let j=0;j<3;j++){
    const u=a-1.72,v=-2.83+2.61*j
    m.box(u,.76,v,1.71,1.45,1.95,wood)
    for(let k=0;k<4;k++)n.box(u,1.56+k*.14,v,1.54,.14,1.86,fabric[(tone+j+k)%4],'loom')
    block(u,v,1.71,1.95,2.05)
  }
  for(const v of [-2.1,1.3,b+.21]){
    m.box(0,4.54,v,w+.41,.145,.16,ink)
    for(const s of sides)hanging(n,s*a*.56,4.47,v,2.26,2.54,s>0?tone:(tone+1)%4,.094,true)
  }
  m.box(0,2.76,-b+.24,w,.15,.3,red)
  for(let i=-3;i<=3;i++)m.box(i*(w-2)/7,2.04,-b+.27,.104,1.41,.23,post)
}

// The aisle extends through both gables and through the short sides.
// Two pairs of open booths leave a crossing in the middle of the roof.
function exchange({m,n,far,block,a,b,h,pitch,tone}){
  for(const s of sides){
    const u=s*1.48*pitch
    for(const t of sides){
      const v=t*b*.59
      for(const out of [m,far]){
        out.box(u,.47,v,1.59*pitch,.9,1.24,wood)
        out.box(u,3.14,v,1.78*pitch,.14,2.35,0x65695e,'tiles')
      }
      block(u,v,1.59*pitch,1.24,1.02)
      block(u,v,1.78*pitch,2.35,3.22,3.06)
      for(const k of sides){
        const x=u+k*pitch*.74
        m.box(x,1.69,v-t*.39,.147,3.33,.16,post)
        block(x,v-t*.39,.16,.16,3.32)
        for(let j=0;j<3;j++)n.box(u+k*.61,1+j*.19,v,1.06,.178,.87,fabric[(tone+j+(k>0?2:0))%4],'loom')
      }
      silkLamp(n,u,3.04,v+t*.85,.73)
      m.beam([u,3.28,v],[u,h-.33,0],.165,.143,ink)
    }
  }
}

export function guildHall(m,n,far,block,lot){
  const {x,z,w,d,eave:h,rise,use,dir}=lot,a=w/2-.15,b=d/2-.15
  const hostelLot=use==='hostel',dye=use==='dye',bays=dye?3:5,pitch=2*a/bays
  const profile={hw:w/2+1,hd:d/2+1,eave:h,rise,hip:dye?0:hostelLot?.71:.98,
    wing:dye?0:hostelLot?.68:.94,gable:dye?'brick':null,tint:dye?0x74736e:hostelLot?0x636f74:0x787d73}
  coverMarket(m,far,block,lot,profile)
  n.face(dir>0?0:2,x,z)
  m.box(0,-.065,0,w+.46,.17,d+.46,stone,'stone')
  block(0,0,w+.46,d+.46,.02)
  for(const s of sides){
    for(const out of [m,far])out.box(0,h-.28,s*b,w+.4,.42,.37,post)
    for(let j=0;j<=bays;j++){
      const u=j*pitch-a
      for(const out of [m,far])out.box(u,h/2,s*b,.24,h,.24,post)
      block(u,s*b,.25,.25,h)
      m.box(u,h-.46,s*b,.49,.32,.76,wood)
      n.beam([u,h-1.12,s*b],[u,h-.35,s*(b-.89)],.138,.17,ink)
      n.box(u,.22,s*b,.37,.44,.36,stone,'stone')
      if(s>0)m.box(u,h-.24,0,.22,.35,d+1.31,wood)
    }
  }
  const build=hostelLot?hostel:dye?dyeHouse:exchange
  build({m,n,far,block,a,b,w,d,h,pitch,tone:Math.abs(x*13+z*7)%4})
  for(const out of [m,n,far])out.face(0)
}
