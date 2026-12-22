import {fileBays} from './prefectureFiles.js'
import {sutraDesk} from './sutra.js'
import {templeFair} from './templeFair.js'
import {prefectureStele} from './prefectureStele.js'
// Original plans for the temple and the prefectural court. Coordinates are
// measured from the building centre. Liturgical and clerical layouts do not
// imply a documented reconstruction of the buildings at these addresses.
import {table,porcelain} from './shops.js'
import {scroll} from '../capital/zhouPaper.js'
import {silkLamp} from './silkLamp.js'
const ink=0x3e241e,red=0x923222,elm=0x925435,gold=0xc79647,bronze=0x806144,paper=0xd7bd8a
const sides=[-1,1]

export function offering(m,x,y,z){
  for(let j=0;j<3;j++){
    const a=j*2*Math.PI/3
    m.beam([x+.193*Math.sin(a),y,z+.193*Math.cos(a)],[x+.118*Math.sin(a),y+.227,z+.118*Math.cos(a)],.069,.086,bronze)
  }
  m.lathe(x,y+.126,z,[[0,0],[.236,.027],[.322,.169],[.296,.319],[.344,.358],[.345,.416],[.292,.423],[.245,.213],[0,.194]],bronze,'wood',24)
  m.lathe(x,y+.527,z,[[.352,0],[.352,.027],[.309,.039]],gold,'wood',24)
  for(const s of sides){
    m.beam([x+s*.264,y+.361,z],[x+s*.43,y+.457,z],.055,.053,bronze)
    m.beam([x+s*.43,y+.457,z],[x+s*.415,y+.708,z],.055,.053,bronze)
    m.beam([x+s*.415,y+.708,z],[x+s*.289,y+.53,z],.046,.049,gold)
  }
  for(const j of [-1,0,1]){
    const a=x+j*.073
    m.beam([a,y+.331,z],[a+.024*j,y+1.074,z],.016,.016,red)
    m.lathe(a+.024*j,y+1.063,z,[[.012,0],[.009,.042],[0,.049]],0xf79b49,'wood',8)
  }
}
export function lotus(m,x,y,z,size){
  const band=(h,r,c)=>m.lathe(x,y+h*size,z,[[r*size,0],[r*size,.06*size],[0,.06*size]],c,'wood',16)
  band(0,.61,red);band(.064,.526,gold)
  for(let j=0;j<14;j++){
    const a=j*Math.PI/7
    const p=(t,r,h)=>[x+size*r*Math.sin(a+t),y+size*h,z+size*r*Math.cos(a+t)]
    const base=p(0,.33,.092),tip=p(0,.59,.471),ridge=p(0,.496,.26)
    for(const s of sides){
      const wing=p(.22*s,.46,.279)
      m.quad('wood',s>0?gold:0xb77b37,base,wing,tip,ridge)
      m.beam(wing,tip,.017,.018,gold)
    }
  }
  m.lathe(x,y+.134*size,z,[[.306,0],[.32,.268],[.229,.297],[.23,.471],[.284,.54],[.21,.691],[.117,.841],[.068,.978],[0,1.176]]
    .map(([r,h])=>[size*r,size*h]),gold,'wood',24)
  for(const h of [.521,.608,.755,.991])band(h,h>.9?.12:.292,bronze)
}

export function volumes(m,x,y,z,n,tone){
  for(let j=0;j<n;j++){
    const a=x+.037*Math.sin(7*j),h=y+j*.091
    m.box(a,h+.044,z,.622,.074,.433,paper)
    for(const s of sides)m.box(a,h+.044+s*.04,z,.634,.008,.452,tone)
    m.box(a-.253,h+.044,z+.221,.054,.091,.022,gold)
  }
}
export const rackSide=i=>[1,-1,0][i%3]
export function fitSanctuary(name,i,levels,m,block){
  if(name==='大相国寺'&&i===0)templeFair(m,block)
  const {floor:y,w,d}=levels[i],tower=!name||name==='相国寺',court=name==='开封府'
  const put=(x,z,width,depth,h,draw)=>block?block(x,z,width,depth,y+h,y):draw()
  function rack(x,z,n){
    put(x,z,n*.78+.17,.659,2.61,()=>{
      // Both towers are approached from the stair landing at local z=0.
      // Rotate about the cabinet centre, keeping the existing footprint.
      if(tower)m.face(2,2*x,2*z)
      m.box(x,y+1.33,z-.285,n*.78,2.51,.07,ink)
      for(const s of sides)m.box(x+s*n*.39,y+1.312,z,.115,2.573,.638,red)
      for(let j=0;j<5;j++){
        const h=y+.138+.61*j
        m.box(x,h,z,n*.78,.071,.649,elm)
        if(j===4)break
        for(let k=0;k<n;k++){
          const a=x+.78*(k-(n-1)/2),q=k+2*j+i
          if(q%4)volumes(m,a,h+.036,z,2+q%4,court?0x354647:0x89422a)
          else for(const t of [-1,0,1])m.lathe(a+.187*t,h+.036,z,[[.079,0],[.079,.404],[0,.404]],t?paper:gold,'wood',8)
        }
      }
      if(tower)m.face(0)
    })
  }
  function cushion(x,z){
    put(x,z,.801,.801,.196,()=>{
      m.lathe(x,y,z,[[.331,0],[.393,.054],[.399,.134],[.336,.184],[0,.188]],0xad793d,'wood',20)
      for(let j=0;j<4;j++){
        const r=.079+.079*j
        m.lathe(x,y+.183,z,[[r,0],[r+.009,.009],[r+.018,0]],j%2?gold:elm,'wood',20)
      }
    })
  }
  function reading(x,z){
    put(x,z,2.72,1.12,1.37,()=>{
      const top=table(m,x,y,z,2.72,1.12)
      if(name==='大相国寺'&&i)return sutraDesk(m,x,top,z)
      volumes(m,x-.918,top,z,4,court?0x354647:red)
      m.box(x+.112,top+.017,z,1.116,.034,.747,paper,'fibrePaper')
      for(let j=0;j<7;j++)for(let t=0;t<4+(j%3);t++)
        m.box(x-.241+.118*j,top+.036,z-.285+.09*t,.052,.006,.044,ink)
      m.box(x+.967,top+.039,z+.197,.404,.078,.311,0x322c2a,'stone')
      porcelain(m,x+.957,top,z-.229,.117,.223,0x658276)
      for(let j=-1;j<=1;j++)m.beam([x+.954,top+.106,z-.228],[x+.957+j*.071,top+.496,z-.193],.019,.02,ink)
    })
    put(x,z-.947,1.17,.422,.472,()=>{
      m.box(x,y+.432,z-.947,1.17,.08,.422,elm)
      for(const s of sides)m.box(x+s*.418,y+.196,z-.947,.119,.392,.311,ink)
    })
  }
  if(tower){
    // Keep a continuous aisle across the middle. Different landings hold
    // scripture cases, censers and gilded reliquaries.
    const a=w*.286,b=d*.253
    for(const s of sides){
      if(s===rackSide(i))rack(s*a,b,2)
      else put(s*a,b,1.51,1.12,2.11,()=>{
        const h=table(m,s*a,y,b,1.51,1.12,true)
        if(i%2===0||s>0)lotus(m,s*a,h,b,.913)
        else offering(m,s*a,h,b)
      })
    }
    if(m){
      for(const s of sides){
        const x=(w/2-.486)*s
        m.face(s<0?1:3,x,0)
        scroll(m,0,0,y+1.677,.944,1.913,i%3)
      }
      m.face(0)
    }
    return
  }
  for(const s of sides){
    for(const z of [-d*.19,d*.247]){
      const x=s*w*.27
      put(x,z,.604,.604,3.43,()=>{
        m.lathe(x,y,z,[[.297,0],[.302,.124],[.25,.204],[.208,.246],[.162,3.07],[.256,3.16],[.278,3.24]],red,'wood',20)
        for(const h of [.24,.376,2.88,3.014])m.lathe(x,y+h,z,[[.221,0],[.219,.041]],gold,'wood',16)
        for(const t of sides)m.beam([x,y+2.41,z],[x+t*.829,y+3.163,z],.135,.139,elm)
      })
    }
    if(m){
      m.box(s*w*.27,y+3.128,0,.271,.262,d,red)
      for(const a of [-1,0,1])scroll(m,s*(7.38+a*1.37),-d/2+.341,y+1.678,1.051,2.075,court?2:1)
    }
    if(i){
      rack(s*7.98,-d*.31,4)
      rack(s*7.98,.39,4)
      reading(s*4.271,2.17)
    }else if(court){
      reading(s*5.23,1.334)
      rack(s*9.297,-3.71,4)
      reading(s*9.348,2.72)
    }else{
      for(let j=0;j<3;j++)for(const a of [2.37,4.41])cushion(s*a,1.38+j*1.42)
      put(s*9.24,-1.16,2.68,1.34,2.39,()=>{
        const h=table(m,s*9.24,y,-1.16,2.68,1.34,true)
        lotus(m,s*9.24,h,-1.16,1.14)
      })
    }
  }
  if(court&&i)fileBays(m,block,y)
  if(i)return
  put(0,-2.25,5.35,.244,2.98,()=>{
    m.box(0,y+1.495,-2.25,5.35,2.98,.193,red)
    if(court)m.panel('scroll',0,y+1.536,-2.144,5.002,2.39,0xf3dfbf,[.003,.671,.997,.996])
    else for(let j=-2;j<=2;j++)scroll(m,j*1.032,-2.122,y+1.52,.925,2.65,(j+2)%3)
    for(const h of [.117,2.83])m.box(0,y+h,-2.124,5.36,.051,.049,gold)
  })
  if(court){
    put(3.44,-2.12,1.276,.612,2.34,()=>prefectureStele(m,3.44,y,-2.12))
    reading(0,-.316)
    for(const s of sides)put(s*2.11,-.447,1.018,.884,1.34,()=>{
      const h=table(m,s*2.11,y,-.447,1.018,.884)
      volumes(m,s*2.11,h,-.447,5,0x334347)
    })
  }else put(0,-.797,4.84,1.441,2.516,()=>{
    const h=table(m,0,y,-.797,4.84,1.441,true)
    lotus(m,0,h,-.991,1.256)
    for(const s of sides)offering(m,s*1.64,h,-.642)
  })
  if(m)for(const s of sides)silkLamp(m,s*3.935,y+3.051,-1.263,1.085)
}
