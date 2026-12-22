import {meshWriter} from '../architecture/mesh.js'
import {courtTrades} from './shopWorkyards.js'

const wood=0x875433,dark=0x4d3021,reed=0xb28d56,brick=0x786854
const sides=[-1,1]
function base(m){
  m.box(0,-.045,0,2.86,.246,1.48,brick,'stone')
}

// The two short sheds have a high rear plate, a deep drip over the
// bench and no front wall. The sloped plane keeps the work in shadow.
function leanTo(m,near,h,cloth){
  const c=cloth?0xe1cc98:0x605d56
  for(const s of sides){
    m.box(s*1.317,h/2,-.564,.134,h-.164,.149,dark)
    m.box(s*1.317,(h-.434)/2,.571,.124,h-.434,.14,wood)
    m.beam([s*1.317,h-.148,-.676],[s*1.317,h-.571,.68],.132,.142,dark)
    if(near)m.beam([s*1.317,h-.99,.566],[s*.913,h-.556,.563],.103,.112,wood)
  }
  m.box(0,h-.153,-.576,2.9,.166,.163,dark)
  m.box(0,h-.582,.571,2.9,.152,.151,dark)
  const at=(x,t)=>[x,h-.025-.45*t-.069*Math.sin(Math.PI*t),1.48*t-.746]
  const n=near?6:1
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n
    const p=at(-1.45,a),q=at(-1.45,b),u=at(1.45,b),v=at(1.45,a)
    const mat=near?(cloth?'loom':'tiles'):'wood'
    const left=cloth?.757:0,right=cloth?.993:1.48
    m.quad(mat,c,p,q,u,v,[left,.08+a*.8,left,.08+b*.8,right,.08+b*.8,right,.08+a*.8])
    m.quad('wood',dark,v,u,q,p)
    if(near)for(let j=0;j<=14;j++){
      const x=(j-7)*.202
      m.beam(at(x,a),at(x,b),cloth?.027:.066,.042,cloth?reed:brick)
    }
  }
}

function bolts(m,near){
  for(const s of sides){
    for(const t of sides)m.beam([s*1.316,0,t*.609],[s*1.316,2.893,t*.054],.095,.105,dark)
    m.box(s*1.316,.111,0,.223,.147,1.38,wood)
    m.box(s*1.316,1.122,0,.122,.114,.875,wood)
    m.box(s*1.316,2.798,0,.118,.122,.554,reed)
  }
  m.box(0,2.887,0,2.897,.132,.119,wood)
  const tones=[0x445674,0xbf9b68,0x863d30]
  for(let i=0;i<3;i++){
    const x=(i-1)*.819,h=[2.01,2.39,1.78][i]
    if(!near){m.box(x,2.88-h/2,0,.772,h,.103,tones[i]);continue}
    m.hanging(([,y])=>Math.max(0,(2.92-y)/h)**2,.14)
    // Atlas panels are quarter-width. Keep the crane, bamboo and peony
    // upright over every fold, with the woven border at the lower hem.
    const start=[.006,.506,.256][i]
    const uv=(u,t)=>[start+u*.238,.99-t*.98]
    for(const s of sides){
      const at=(u,t)=>[x+(u-.5)*.777,2.947-h*t+.055*t*Math.cos(u*6.28),s*(.071+.145*t+.026*Math.cos((u*2.3+t*.48)*6.28))]
      for(let a=0;a<10;a++)for(let b=0;b<6;b++){
        const p=a/10,q=(a+1)/10,l=b/6,r=(b+1)/6
        m.quad('loom',0xfff3df,at(p,l),at(p,r),at(q,r),at(q,l),
          [...uv(p,l),...uv(p,r),...uv(q,r),...uv(q,l)],1.1)
      }
    }
    m.hanging()
    m.box(x,2.936,0,.778,.041,.205,tones[i])
  }
}

function paper(m,near){
  for(const s of sides){
    const x=s*.682
    m.box(x,1.22,-.204,1.285,2.283,.126,wood)
    m.box(x,1.242,-.132,1.154,2.103,.031,0xe0c895,near?'fibrePaper':'wood')
    if(near){
      for(let j=0;j<8;j++)m.box(x,2.064-j*.237,-.11,1.15,.018,.027,reed)
      for(const a of sides)m.beam([x+a*.501,.1,-.661],[x+a*.501,1.61,-.221],.078,.086,dark)
      for(let j=0;j<10;j++)m.box(x,.481,.319+(j-4.5)*.057,1.139,.03,.047,reed)
    }
    for(const a of sides)m.box(x+a*.494,.226,.358,.093,.436,.575,dark)
    m.box(x,.423,.352,1.26,.084,.655,wood)
  }
}

function grain(m,near){
  for(const s of sides){
    const x=s*.644
    for(const t of sides)m.box(x+t*.438,.32,0,.157,.517,1.083,dark)
    m.box(x,.571,0,1.224,.164,1.287,wood)
    m.lathe(x,.638,0,[[.47,0],[.564,.174],[.584,1.376],[.632,1.431],[.361,1.823],[0,2.032]],reed,near?'reed':'wood',near?22:7)
    if(near){
      for(const h of [.82,1.146,1.8,2.016])m.lathe(x,h,0,[[.579,0],[.603,.059]],dark,'wood',18)
      for(let i=0;i<17;i++){
        const p=i*6.283/17,a=Math.sin(p),b=Math.cos(p)
        m.beam([x+a*.604,2.059,b*.604],[x,2.651,0],.028,.029,0xc19b65)
      }
    }
  }
}

function vats(m,near){
  leanTo(m,near,2.84,true)
  for(const s of sides){
    const x=s*.58
    m.lathe(x,.056,0,[[.333,0],[.501,.41],[.551,.858],[.466,1.079],[.347,1.18],[.361,1.249],[0,1.251]],s<0?0x584536:0x705132,near?'glaze':'wood',near?19:7)
    m.box(x,1.349,0,.761,.077,.716,wood)
    if(near){
      for(const h of [.604,.706,.809])m.lathe(x,h,0,[[.548,0],[.565,.043]],reed,'reed',18)
      for(const a of sides)m.box(x+a*.261,1.421,0,.069,.077,.728,dark)
    }
  }
}
function screens(m,near){
  for(const a of sides)for(const b of sides)m.box(a*1.269,1.046,b*.549,.096,2.02,.102,wood)
  for(let j=0;j<4;j++){
    const h=j*.482+.423
    m.box(0,h,0,2.69,.066,1.188,reed,near?'reed':'wood')
    for(const s of sides)m.box(0,h+.036,s*.621,2.733,.139,.077,dark)
    if(near)for(let i=0;i<27;i++){
      const u=(i%9-4)*.292,v=(Math.floor(i/9)-1)*.346+.044*Math.sin(i)
      m.lathe(u,h+.033,v,[[.125,0],[.104,.074],[0,.118]],(i+j)%3?0x77804b:0xb38541,'wood',6)
    }
  }
}

function oven(m,near){
  leanTo(m,near,2.91,false)
  m.box(0,.446,0,2.39,.843,1.191,brick,'stone')
  for(const s of sides){
    const x=s*.558
    m.lathe(x,.866,0,[[.488,0],[.393,.274],[.344,.329],[.344,.391],[0,.391]],dark,'wood',near?21:8)
    m.box(x,.429,.603,.588,.429,.064,0x30221e)
    if(near){
      for(const t of sides)m.box(x+t*.314,.436,.628,.102,.534,.176,0x655441,'stone')
      m.box(x,.727,.626,.819,.144,.174,0x978673,'stone')
      for(let j=0;j<3;j++)m.beam([x+j*.122-.14,.273,.717],[x,.304,.474],.075,.083,wood)
    }
  }
  if(near)for(let j=0;j<4;j++)m.lathe(-.558,1.262+.124*j,0,[[.371,0],[.377,.113],[0,.12]],reed,'reed',23)
}

const builders=[bolts,paper,grain,vats,screens,oven]
export function serviceKit(art,k,near){
  const m=meshWriter(art)
  base(m)
  builders[k](m,near)
  return m.finish('作院·'+courtTrades[k][0])
}
