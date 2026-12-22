import {table,teaService} from '../architecture/shops.js'

const oak=0x4a261c,elm=0x95552c,reed=0xd4a256,ivory=0xf1d8aa,iron=0x413e36
const pigments=[0xb43e24,0x355c62,0xdf9c3a,0x56374c,0x899d76]
const both=[-1,1],turn=Math.PI*2

// Crown, oiled paper, split ribs and sliding runner. A frame on the
// assembly bench has the same mortises as the open sample in the shop.
function parasol(m,n,x,y,z,skin){
  m.box(x,y+.83,z,.045,1.66,.045,reed)
  m.lathe(x,y+.79,z,[[.07,0],[.07,.13],[.026,.13]],oak)
  const pt=(i,r)=>[x+.82*r*Math.cos(turn*i/12),y+1.51-.12*r-.23*r*r,z+.82*r*Math.sin(turn*i/12)]
  for(let i=0;i<12;i++){
    const a=pt(i,.55)
    n.beam([x,y+.88,z],a,.019,.021,reed)
    m.beam(pt(i,0),a,.026,.028,reed)
    m.beam(a,pt(i,1),.024,.024,elm)
    if(skin)for(const [r,t] of [[0,.55],[.55,.89],[.89,1]]){
      const p=pt(i,r),q=pt(i+1,r),u=pt(i+1,t),v=pt(i,t)
      const color=t===1?ivory:skin
      m.quad('paper',color,p,q,u,v)
      m.quad('paper',color,v,u,q,p)
    }
  }
}

// Shoulder and waist step in independently. Thirteen inlaid markers
// follow the bridge side of the soundboard and seven strings clear it.
function qin(m,n,x,y,z,blank){
  const slices=[[-.88,.19],[-.73,.19],[-.66,.145],[-.55,.183],[.28,.154],[.37,.11],[.49,.128],[.84,.12]]
  const col=blank?reed:0x361b18
  for(let j=1;j<slices.length;j++){
    const [a,b]=slices[j-1],[c,d]=slices[j]
    m.box(x+(a+c)/2,y+.066,z,c-a,.132,b+d,col)
  }
  if(blank){
    n.box(x,y+.165,z,.37,.072,.104,elm)
    n.beam([x-.1,y+.156,z],[x-.18,y+.33,z],.074,.038,iron,'stone',true)
    return
  }
  for(const t of [-.74,.76])m.box(x+t,y+.146,z,.038,.035,.31,elm)
  for(let i=-3;i<=3;i++)n.box(x+.01,y+.164,z+.029*i,1.5,.008,.008,ivory)
  for(let j=1;j<14;j++)n.box(x+.74*Math.sin((j-7)*.21),y+.135,z-.113,.018,.007,.018,ivory)
}

function drum(m,n,x,y,z,bare){
  m.lathe(x,y,z,[[.56,0],[.68,.29],[.69,.66],[.56,.99]],bare?elm:pigments[0],'wood',16)
  for(const h of [0,.91])m.lathe(x,y+h,z,[[.58,0],[.58,.08],[0,.08]],ivory,'wood',16)
  for(let i=0;i<16;i++){
    const p=(t,r,h)=>[x+r*Math.cos(t*turn/16),y+h,z+r*Math.sin(t*turn/16)]
    if(bare){
      n.beam(p(i,.58,.94),p(i+.5,.72,.48),.03,.035,reed)
      n.beam(p(i+.5,.72,.48),p(i+1,.58,.04),.03,.035,reed)
    }else for(const h of [.041,.95])n.box(...p(i,.583,h),.037,.038,.037,iron)
  }
}

function pigment(m,n,x,y,z){
  for(let i=-2;i<=2;i++){
    const u=x+i*.34
    m.lathe(u,y,z,[[.1,0],[.148,.11],[.156,.17],[.14,.17],[.123,.12]],ivory,'stone')
    n.lathe(u,y+.123,z,[[.13,0],[.04,.086],[0,.091]],pigments[i+2],'stone')
    n.beam([u,y+.11,z],[u+.12,y+.52,z-.15],.039,.04,reed,'wood',true)
  }
}

function trays(m,n,x,y,z){
  for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){
    const h=y+.092*j
    m.lathe(x+i*.58,h,z,[[.19,0],[.274,.078],[.274,.096],[.246,.096],[.181,.028],[0,.028]],(i+j)%2?oak:pigments[0],'wood',10)
    n.lathe(x+i*.58,h+.084,z,[[.276,0],[.276,.01]],reed,'wood',10)
  }
}

function bench(m,n,block,x,y,z,use){
  const t=table(m,x,y,z,1.94,.86)
  let head=.32
  switch(use){
    case 'sound':case 'qin':case 'plane':qin(m,n,x,t,z,use==='plane');break
    case 'tea':teaService(n,x,t,z);break
    case 'lacquer':case 'cure':trays(m,n,x,t,z);break
    case 'paint':case 'grind':pigment(m,n,x,t,z);head=.56;break
    case 'paper':
      for(let j=0;j<6;j++)n.box(x-.28,t+.026+j*.052,z,1.12,.051,.74,j%2?ivory:pigments[2],'paper')
      m.lathe(x+.61,t,z,[[.2,0],[.22,.21],[.18,.21],[.17,.13],[0,.13]],elm)
      break
    default:
      for(let j=-2;j<=2;j++){
        const l=1.43+.091*j,u=x-.8,v=z+.14*j
        m.beam([u,t+.052,v],[u+l,t+.052,v],.088,.09,reed,'wood',true)
        for(const i of [0,1,2,3,4,5])n.box(u+.42+.108*i,t+.098,v,.034,.012,.033,oak)
        for(const a of [.1,l-.1])n.box(u+a,t+.05,v,.05,.106,.11,pigments[0])
      }
  }
  block(x,z,1.94,.86,t+head,y)
}

export function slantTrades(m,n,block,{w,use,levels}){
  const x=-(w/2-1.34),y=.14
  if(use==='shade'||use==='rib'){
    for(const k of both){
      const a=k*(w/2-1.36)
      m.lathe(a,y,0,[[.36,0],[.29,.27],[.12,.32],[.09,.53],[0,.53]],oak)
      parasol(m,n,a,y+.48,0,use==='shade'?pigments[k+1]:null)
      block(a,0,1.68,1.68,y+2.14,y)
    }
  }else if(use==='drum'||use==='hide'){
    for(const a of [x,-x]){
      for(const k of both){
        m.box(a+k*.45,y+.32,0,.14,.64,1.21,oak)
        n.box(a,y+.25,k*.47,1.07,.09,.12,elm)
      }
      drum(m,n,a,y+.64,0,use==='hide')
      for(const k of both)n.beam([a-.36,y+1.66,k*.14],[a+.43,y+1.66,k*.04],.046,.049,reed,'wood',true)
      block(a,0,1.48,1.48,y+1.7,y)
    }
  }else if(use==='grind'){
    m.lathe(x,y,0,[[.5,0],[.42,.64],[.9,.69],[.9,.93],[.79,.93],[.79,.84],[0,.84]],0x75695c,'stone',16)
    m.lathe(x,y+.84,0,[[.61,0],[.61,.36],[0,.36]],0xaea591,'stone',16)
    m.box(x+.43,y+1.24,0,1.7,.12,.12,oak)
    m.box(x+1.2,y+1.47,0,.082,.41,.082,reed)
    block(x+.19,0,2.26,1.83,y+1.69,y)
    bench(m,n,block,-x,y,0,use)
  }else if(use==='split'){
    for(const a of [x,-x]){
      for(const k of both){
        m.box(a,y+.42,k*1.21,1.05,.84,.17,oak)
        for(const s of both)m.box(a+s*.52,y+.63,k*1.21,.09,1.26,.1,elm)
      }
      for(let i=-3;i<=3;i++){
        m.box(a+i*.138,y+.91,0,.113,.128,3.4,reed)
        for(let j=-2;j<=2;j++)n.box(a+i*.138,y+.91,j*.64+i*.031,.128,.14,.052,elm)
      }
      block(a,0,1.15,3.4,y+1.3,y)
    }
  }else{
    bench(m,n,block,x,y,0,use)
    if(use==='paper'||use==='paint'){
      // A braced stretching frame behind the counter. Paper hangs flat
      // against the rails, while pigment samples follow the mixed bowls.
      for(const i of both){
        const u=x+i*.94
        m.box(u,1.43,-1.67,.093,2.58,.12,elm)
        m.box(u,.21,-1.67,.17,.14,1.04,oak)
        m.beam([u,.29,-2.14],[u,1.25,-1.67],.08,.085,elm)
      }
      for(const h of [.64,2.56])m.box(x,h,-1.67,2.07,.09,.094,oak)
      m.box(x,1.6,-1.65,1.71,1.86,.046,ivory,'paper')
      if(use==='paint')for(let i=0;i<5;i++)n.box(x+(i-2)*.3,1.55,-1.62,.22,1.14+i*.093,.019,pigments[i],'paper')
      block(x,-1.67,2.07,1.04,2.72,y)
    }
    if(use==='tea')for(const k of both){
      m.lathe(x,y,k*1.12,[[.27,0],[.21,.17],[.24,.4],[.31,.42],[.31,.48],[0,.48]],elm)
      block(x,k*1.12,.62,.62,y+.48,y)
    }
    if(levels===1){
      const u=-x
      for(const k of both)m.box(u+k*.94,1.22,0,.12,2.16,.66,oak)
      for(let j=0;j<3;j++){
        const h=.37+j*.72
        m.box(u,h,0,1.93,.084,.68,elm)
        if(use==='lacquer'||use==='cure')trays(m,n,u,h+.042,0)
        else if(use==='pipe')for(let i=-3;i<=3;i++)m.box(u,h+.098+.08*(i+3),0,1.58,.071,.093,reed)
        else qin(m,n,u,h+.042,0,use==='plane')
      }
      block(u,0,2,.7,2.35,y)
    }
  }
  for(let j=1;j<levels;j++){
    const a=j===1?levels===3?-1.58:x:-x,h=y+j*3.2
    bench(m,n,block,a,h,0,use)
    for(const k of both){
      m.box(a,h+.41,k*.99,1.64,.12,.34,elm)
      for(const t of both)m.box(a+t*.61,h+.18,k*.99,.12,.36,.28,oak)
      block(a,k*.99,1.64,.34,h+.47,h)
    }
  }
}
