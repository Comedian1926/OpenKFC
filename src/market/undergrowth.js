import {marsh} from './marsh.js'
import {place,rng} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'

const {sin,cos,PI}=Math

// Leaf pairs share the stem's coordinates. V is also the amount of motion
// in the vine shader, so the tips flutter while each petiole stays fixed.
function leaf(m,base,angle,len,rise,col){
  const p=(u,v,h)=>[base[0]+len*(u*cos(angle)-v*sin(angle)),
    base[1]+len*(u*rise+h+v*.68*cos(2*angle)),base[2]+len*(u*sin(angle)+v*cos(angle))]
  const root=p(0,0,0),mid=p(.42,0,.175),tip=p(1,0,.031)
  for(const s of [-1,1]){
    const l=p(.22,.29*s,.16),r=p(.68,.203*s,.103)
    m.quad('vine',col,root,l,r,mid,[.5,0,0,.25,.08,.72,.5,.47],s<0?.81:1)
    m.quad('vine',col,mid,r,tip,tip,[.5,.47,.08,.72,.5,1,.5,1])
  }
}

function cover(m,rand,width){
  for(let i=0;i<23;i++){
    const x=(rand()-.5)*width,z=(rand()-.5)*.593
    const r=.098+.188*rand(),h=.026+rand()*.081
    m.lathe(x,.004,z,[[r,0],[r*.76,h*.73],[r*.431,h],[0,h*1.07]],
      i%4?0x696745:0x827259,'detail:stone',6)
    for(let j=0;j<6;j++){
      const a=rand()*6.28,l=.107+rand()*.162
      leaf(m,[x,.036,z],a,l,rand()*.94,i%3?0x667333:0x9a943e)
    }
  }
}

function trailing(m,rand){
  for(let j=0;j<11;j++){
    const x=(j-5)*.181,h=1+rand()*1.74
    const point=t=>[x+.11*sin(8*t+j),3.36-h*t,.223+.413*(1-t)**5+.07*sin(j+t*9)]
    for(let i=0;i<12;i++){
      const p=point(i/12)
      m.beam(p,point((i+1)/12),.016,.018,0x625332,'detail:wood')
      leaf(m,p,PI*(i%2)+rand()-.5,.104+rand()*.146,-.93+rand()*.76,rand()<.67?0x70813d:0xb59235)
    }
  }
}

export function undergrowth({town,materials,shade}){
  const rand=rng(18521)
  for(const s of [-1,1])for(const z of [40,66,93]){
    const m=meshWriter(materials)
    cover(m,rand,2.34)
    for(let i=0;i<7;i++){
      const a=i*.89,r=.55+.38*rand()
      const point=(t,h)=>[cos(a)*r*t,h,sin(a)*r*t*.75]
      m.beam(point(.072,.374),point(.454,.11),.117,.149,0x69503b)
      m.beam(point(.454,.11),point(1,.022),.083,.072,0x755239)
    }
    place(town,m.finish('槐下'),s*7.41,0,z,PI/2)
    shade(s*7.41,z,2.11,3.49)
  }
  for(const [x,z,angle] of [[-24.93,34.5,0],[-31.13,34.5,0],[-39.34,24.5,PI],[-24.64,24.5,PI]]){
    const m=meshWriter(materials)
    trailing(m,rand)
    m.face(0,0,.454)
    cover(m,rand,1.722)
    place(town,m.finish('蔓牆'),x,0,z,angle)
    shade(x,z+.399*cos(angle),2.68,1.32)
  }
  marsh({town,materials})
}
