import {silkOriel,teaWindows,dryingBay} from './riverside.js'
import {silkLamp} from './silkLamp.js'

const red=0x994830, dark=0x523427, honey=0xb07b48, brass=0xe1b66c, teal=0x426c60
// Each quarter of the Cycles atlas is one complete carving. Inset the
// edges so the neighbouring ground colour doesn't bleed into the frame.
export function carving(m,row,x,y,z,w,h){
  m.box(x,y,z,w+.1,h+.08,.096,dark)
  m.panel('frieze',x,y,z+.05,w,h,0xfff6df,[.006,.756-row*.25,.994,.994-row*.25])
  for(const s of [-1,1])m.box(x,y+s*(h*.5+.014),z+.057,w+.06,.028,.042,honey,'detail:wood')
}

function musicGallery(m){
  for(const s of [-1,1]){
    const cx=s*3.04
    for(let i=-1;i<=1;i++){
      const x=cx+i*1.04
      m.beam([x,3.94,-.36],[x,4.12,1.26],.16,.17,dark,'wood',true)
      m.beam([x,3.31,.17],[x,4.04,1.1],.104,.13,red)
      for(let j=0;j<3;j++)m.box(x,3.68+j*.142,.55+j*.165,.26+j*.14,.134,.51,j===1?teal:red)
      m.lathe(x,4.15,1.13,[[.104,0],[.094,.16],[.057,.22],[.057,.77],[.093,.82],[.076,.905],[0,.99]],red)
      m.lathe(x,4.95,1.13,[[.092,0],[.102,.044],[.084,.068]],brass,'detail:stone')
      if(i===0)continue
      m.box(x,4.91,.65,.084,.092,1.06,red)
      for(let k=0;k<4;k++)m.box(x,4.55,.32+k*.196,.045,.71,.052,honey)
    }
    m.box(cx,4.17,.66,2.29,.15,1.14,red)
    m.box(cx,4.91,1.13,2.31,.089,.117,red)
    for(const i of [-1,1]){
      const x=cx+i*.52
      carving(m,0,x,4.404,1.13,.87,.245)
      for(let k=-1;k<=1;k++){
        const a=x+k*.276
        for(const t of [-1,1]){
          m.beam([a,4.56,1.13],[a+t*.114,4.71,1.13],.026,.036,brass,'detail:wood')
          m.beam([a+t*.114,4.71,1.13],[a,4.87,1.13],.026,.036,brass,'detail:wood')
        }
      }
    }
    silkLamp(m,cx+s*.92,4.04,1.48,.74)
  }
}

function kitchen(m){
  // A rolled bamboo shade over the cold-food hatch. Unequal lengths
  // leave an open slot between the blind and the serving counter.
  const cx=3.18
  m.box(cx,2.84,.75,2.96,.12,.127,dark)
  for(const s of [-1,1]){
    const x=cx+1.27*s
    m.beam([x,2.26,0],[x,2.81,.82],.086,.094,honey,'wood',true)
    m.beam([x,2.85,-.1],[x,2.85,.95],.1,.09,dark,'wood',true)
  }
  carving(m,1,cx,2.948,.79,2.49,.413)
  for(let i=0;i<3;i++){
    const x=cx+(i-1)*.85,y=[2.34,2.21,2.295][i]
    m.panel('twill',x,(2.74+y)/2,.79,.812,2.74-y,0xeac68e)
    for(let k=0;k<3;k++)m.box(x,y-.036*k,.8,.822,.035,.067,k===1?honey:dark)
    for(const s of [-1,1])m.box(x+s*.28,(2.68+y)/2,.845,.018,2.82-y,.019,0x79472e)
  }
  for(let j=0;j<5;j++){
    const x=2.12+j*.224,y=2.62-(j%3)*.087
    m.box(x,y+.031,.91,.014,.44,.016,0xb29455)
    for(let k=0;k<7;k++){
      const u=x+.045*Math.cos(k*2.4),v=y-.074*k
      m.lathe(u,v,.928+.039*Math.sin(k*2.4),[[.008,-.1],[.045,-.069],[.056,-.027],[.012,.038]],
        j<2?0xe9cb9d:0x9b4c22,'detail:stone',6)
    }
  }
}

function waterside(m){
  for(const s of [-1,1]){
    const cx=4.63*s
    m.box(cx,.102,1.17,4.52,.218,2.25,0x807564,'stone')
    for(const j of [-1,1]){
      const x=cx+j*2.04
      m.lathe(x,.212,2,[[.27,0],[.27,.067],[.196,.137],[.222,.206],[.147,.274]],0x998b75,'stone',10)
      m.lathe(x,.47,2,[[.158,0],[.124,.125],[.112,2.43],[.171,2.55]],red,'wood',12)
      m.beam([x,2.28,2],[x-j*.716,2.966,2],.117,.12,teal)
      m.beam([x,2.33,2],[x,3.17,.98],.119,.128,dark)
      for(let k=0;k<3;k++)m.box(x,2.755+k*.124,2,.374+.22*k,.118,.342+.076*k,k===1?honey:teal)
    }
    m.box(cx,3.038,2,4.93,.238,.27,red)
    for(const y of [.307,1.032])m.box(cx,y,2,4.07,.093,.125,red)
    for(let j=-1;j<=1;j++){
      const x=cx+j*1.316
      carving(m,2,x,.556,2,1.199,.328)
      for(let k=-2;k<=2;k++)m.box(x+.259*k,.875,2,.047,.292,.065,teal)
      for(const t of [-1,1])m.box(x+t*.653,.66,2,.071,.719,.094,red)
    }
    const p=(u,v)=>[cx+u*2.49,3.739-.743*v+.219*v*v+.305*u**6*v,.06+v*2.568]
    for(let i=0;i<=26;i++){
      const u=i/13-1
      for(let j=0;j<5;j++){
        const v=j/5,b=(j+1)/5
        if(i<26)m.quad('tiles',0x596369,p(u,b),p(u+1/13,b),p(u+1/13,v),p(u,v),[i/8,1-b,(i+1)/8,1-v])
        m.beam(p(u,v),p(u,b),.063,.092,0x666763,'stone',j===4)
        if(i%2===1)m.beam(p(u,v).map((n,k)=>k===1?n-.097:n),p(u,b).map((n,k)=>k===1?n-.097:n),.108,.114,dark,'wood',j===4)
      }
    }
    for(const i of [-1,1])silkLamp(m,cx+i*1.39,3.021,2.394,.79)
  }
}

export function guildFront(m,sign,d,floors){
  m.face(0,0,d/2)
  if(sign==='三元楼'&&floors>1)musicGallery(m)
  if(sign==='五味斋')kitchen(m)
  if(sign==='听雨楼'){waterside(m);teaWindows(m)}
  if(sign==='张记绸庄'&&floors>1)silkOriel(m)
  if(sign==='同春堂')dryingBay(m)
  m.face(0)
}
