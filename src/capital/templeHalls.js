// The tea and silk businesses are from the existing market survey. These
// one-storey plans are original. +Z faces the street, y=0 is the paving.
import {teaService,porcelain,hanging,branch} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {earthenPot} from '../architecture/fireside.js'
import {screen} from '../architecture/joinery.js'

export function templeHall(p){
  if(!p?.shop||p.ward!=='相国寺市')return
  if(p.id===3218078793&&p.trade==='素茶')return 'tea'
  if(p.id===334768681&&p.trade==='花絹')return 'silk'
}

const dark=0x482a21,elm=0x93613b,brass=0xc69956,jade=0x597c70
const floor=.258,top=1.066
const sides=[-1,1]
function cloth(m,x,y,z,w,d,i){
  const u=(i%4)*.25+.003
  m.box(x,y+.052,z,w,.102,d,0x684031)
  m.panel('loom',x,y+.052,z+d/2+.002,w,.098,0xffefdd,[u,.45,u+.243,.6])
  const l=x-w/2,r=x+w/2,a=z+d/2,b=z-d/2,h=y+.105
  m.quad('loom',0xffefdd,[l,h,a],[r,h,a],[r,h,b],[l,h,b],[u,.08,u+.243,.92])
  m.box(x-w*.27,y+.054,z,.039,.11,d+.009,brass)
}
function silkTable(m,x,z){
  // The open bolt turns over the near edge, held by a ruler and a spindle.
  const l=x-1.42,r=x+.55,y=top+.007,a=z+.675,b=z-.54
  m.quad('loom',0xffffff,[l,y,a],[r,y,a],[r,y,b],[l,y,b],[.508,.24,.744,.99])
  m.panel('loom',(l+r)/2,y-.175,a,r-l,.352,0xfff1ce,[.508,.02,.744,.24])
  m.box((l+r)/2,y-.346,a+.005,r-l,.022,.014,brass)
  m.beam([l,y+.107,b-.103],[l,y+.107,a+.036],.055,.055,dark,'wood',true)
  m.beam([l,y+.107,b],[l,y+.107,a],.214,.214,0x933d37,'loom',true)
  m.box(x-.28,y+.026,z-.23,1.54,.048,.074,brass)
  for(let i=0;i<=20;i++)m.box(x-1.01+i*.073,y+.052,z-.23,.009,.006,i%5?.034:.069,dark,'detail:wood')
  for(let i=0;i<3;i++)cloth(m,x+1.15,top+.111*i,z-.1,.84,.64,i)
}
function teaHearth(m,x,z){
  m.box(x,.608,z,2.66,.7,1.07,0x655145,'stone')
  m.box(x,.986,z,2.78,.092,1.15,0x95806a,'stone')
  for(const s of sides){
    const u=x+s*.65
    m.box(u,.609,z+.541,.72,.408,.04,0x251e1b)
    for(let i=-1;i<=1;i++)m.beam([u+i*.157,.498,z+.28],[u+i*.16,.472,z+.623],.114,.114,elm,'wood',true)
    m.lathe(u,1.032,z,[[.39,0],[.35,.115],[.29,.115],[.28,.058],[0,.058]],0x43362c,'stone',16)
    earthenPot(m,u,1.09,z,.326)
  }
}
function teaStool(m,x,z){
  m.box(x,.702,z,.51,.085,.45,elm)
  for(const s of sides){
    m.box(x+s*.175,.463,z,.081,.409,.352,dark)
    m.box(x,.412,z+s*.118,.43,.063,.061,elm)
  }
}
function shelf(m,x,z,silk){
  for(const u of [-1.83,0,1.83])m.box(x+u,1.514,z,.094,2.52,.68,dark)
  for(let j=0;j<4;j++){
    const y=.46+j*.666
    m.box(x,y-.04,z,3.84,.08,.74,elm)
    for(let k=0;k<4;k++){
      const a=x+(k-1.5)*.89
      if(silk){
        for(let i=0;i<2+(k+j)%3;i++)cloth(m,a,y+.111*i,z,.754,.55,k+j+i)
      }else{
        const tall=(j+k)%3===0
        porcelain(m,a,y,z,.205,tall?.514:.336,[jade,0x9f5f3c,0xddd5b2][(j+k)%3])
      }
    }
  }
}
function dressing(m,silk){
  // Back wall bays share the post spacing of the hanging samples.
  for(const x of [-8.55,-4.46,-2.2,2.2,4.46,8.55])m.box(x,1.65,-7.514,.149,2.94,.172,dark)
  for(const s of sides){
    silkLamp(m,s*3.36,3.17,-2.96,.87)
    silkLamp(m,s*6.55,3.17,-4.88,.68)
    if(s===(silk?-1:1))continue
    m.box(s*3.33,1.855,-7.51,1.94,1.958,.083,dark)
    m.panel('paper',s*3.33,1.855,-7.463,1.8,1.82,0xe7ce9b,[0,.26,1,.49])
    screen(m,s*3.33,1.855,-7.45,1.81,1.83,5,2)
  }
  if(silk){
    m.box(0,2.926,-7.293,4.67,.106,.126,dark)
    for(const s of sides)m.box(s*2.19,2.926,-7.44,.116,.139,.44,elm)
    for(let j=0;j<4;j++)hanging(m,(j-1.5)*1.038,2.87,-7.29,.99,1.79-.198*(j%3),j)
  }else{
    m.box(0,1.932,-7.528,4.02,1.74,.11,dark)
    m.panel('scroll',0,1.932,-7.464,3.86,1.57,0xf5e0bb,[.003,.67,.997,.994])
    for(const s of sides)m.box(0,1.932+s*.793,-7.44,3.97,.046,.056,brass)
  }
}

// A fixture has one footprint for both the builder and the travel controller.
export function fitTempleHall(kind,m,table,block){
  const silk=kind==='silk'
  const place=(x,z,w,d,h,draw)=>{
    if(block)block(x,z,w,d,h)
    else draw(x,z)
  }
  const bench=(x,z,w,d,h,draw)=>place(x,z,w,d,h,()=>{
    table(m,x,z,w,d)
    draw(x,z)
  })
  if(m)dressing(m,silk)
  for(const s of sides){
    place(s*6.5,-7.05,3.84,.74,2.78,(x,z)=>shelf(m,x,z,silk))
    place(s*6.58,-3.16,.36,.36,3.24,(x,z)=>{
      m.box(x,1.77,z,.256,3.02,.256,dark)
      m.box(x,.366,z,.36,.216,.36,0x837461,'stone')
      for(const side of sides)m.beam([x,2.45,z],[x+side*.72,3.07,z],.123,.144,elm)
    })
  }
  if(silk){
    bench(-3.47,-4.1,3.59,1.33,1.41,(x,z)=>silkTable(m,x,z))
    place(3.69,-4.84,4.26,.74,2.85,(x,z)=>{
      for(const s of sides){
        m.box(x+s*2.02,1.557,z,.115,2.6,.127,dark)
        m.box(x+s*2.02,.341,z,.19,.166,.74,elm)
      }
      m.box(x,2.775,z,4.26,.1,.115,elm)
      m.box(x,.493,z,4.08,.086,.093,dark)
      for(let j=0;j<4;j++)hanging(m,x+(j-1.5)*.967,2.719,z+.041,.914,1.96-(j%3)*.237,3-j)
    })
    bench(3.78,-2.91,3.3,.86,1.51,(x,z)=>{
      for(let j=-1;j<=1;j++)for(let i=0;i<3+j;i++)cloth(m,x+j,top+i*.111,z,.862,.613,i+j+2)
    })
  }else{
    for(const [x,z] of [[3.43,-4.03],[-1.52,-3.83],[7.47,-5.19]]){
      bench(x,z,1.66,.91,1.36,(x,z)=>{
        teaService(m,x-.17,top,z)
        porcelain(m,x+.53,top,z-.12,.108,.22,jade)
      })
      for(const s of sides)place(x,z+s*.807,.51,.45,.745,(a,b)=>teaStool(m,a,b))
    }
    place(-6.48,-5.22,2.78,1.26,1.6,(x,z)=>teaHearth(m,x,z))
    bench(-4.65,-2.958,2.55,.962,1.73,(x,z)=>{
      teaService(m,x+.52,top,z)
      for(let i=0;i<3;i++)porcelain(m,x-.96+i*.421,top,z-.097,.178,.29+i*.031,jade)
    })
    bench(0,-7,3.37,.78,2.28,(x,z)=>{
      porcelain(m,x-.97,top,z,.176,.49,jade)
      branch(m,x-.97,top+.475,z,.54,319)
      teaService(m,x+.61,top,z)
    })
  }
}
