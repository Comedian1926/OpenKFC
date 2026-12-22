import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {screen,corbel,rafterEnds} from '../architecture/joinery.js'
import {table,teaService} from '../architecture/shops.js'
import {rainbowSouthKit} from './rainbowSouthKits.js'
import {waterGateWardKit} from './waterGateWardKits.js'
import {waterGateGoods} from './waterGateWardGoods.js'
import {flights} from './towExchangeVisits.js'

const oak=0x563021,elm=0x986645,stone=0x918579,red=0x913d2c,pine=0x335554
const lime=0xd7c6a7,paper=0xe8d4ad,brass=0xcba059,both=[-1,1]

function galleries({m,n,far,block},l,i){
  const y=l.deck[i],base=l.deck[i-1],a=l.w/2,b=l.d/2
  const r=2.79,s=1.12
  function floor(x0,x1,z0,z1){
    const x=(x0+x1)/2,z=(z0+z1)/2
    m.box(x,y-.11,z,x1-x0,.22,z1-z0,elm)
    block(x,z,x1-x0,z1-z0,y,y-.22)
  }
  function rail(x,z,w,d){
    for(const h of [.21,1])m.box(x,y+h,z,w+.14,.12,d+.14,red)
    const k=Math.ceil((w+d)/.48)
    for(let j=0;j<=k;j++){
      const u=x+w*(j/k-.5),v=z+d*(j/k-.5)
      n.box(u,y+.57,v,.079,.88,.079,oak)
      if(j%3===0)n.box(u,y+1.08,v,.15,.095,.15,brass)
    }
    block(x,z,w+.14,d+.14,y+1.09,y)
  }
  const lower=i===1
  const half=lower?r:s
  for(const t of both){
    floor(-a,a,t>0?half:-b,t>0?b:-half)
    rail(0,t*b,l.w,0)
    rail(t*a,0,0,l.d)
    for(const out of [m,far]){
      out.box(0,y-.24,t*b,l.w+.58,.41,.44,pine)
      out.box(t*a,y-.24,0,.44,.41,l.d+.38,red)
      out.box(0,y-.35,t*(b+.25),l.w+.58,.095,.14,brass)
    }
    far.box(0,y+.5,t*b,l.w,1,.17,red)
    far.box(t*a,y+.5,0,.17,1,l.d,red)
    const edge=lower?flights[0].x+s:r
    floor(t>0?edge:-a,t>0?a:-edge,-half,half)
  }
  if(lower)floor(flights[1].x+s,flights[0].x-s,-r,r)
  // Local u runs up the flight, v is transverse. Keep both head
  // landings open while closing the drop above the first tread.
  for(const {x,z,dx,dz} of lower?flights.slice(0,2):flights.slice(2)){
    const at=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
    rail(...at(-r,0),dx?0:2*s,dx?2*s:0)
    for(const t of both){
      const v=t*s
      rail(...at(0,v),dx?2*r:0,dx?0:2*r)
      const [p,q]=at(-r,v),[e,f]=at(r,v)
      for(const h of [.04,.94])m.beam([p,base+h,q],[e,y+h,f],.13,.16,h<.5?oak:red)
      for(let j=0;j<=9;j++){
        const [u,w]=at(r*(2*j/9-1),v)
        n.box(u,base+.52+j*.4,w,.077,.9,.077,elm)
      }
      block(...at(0,v),dx?2*r:.14,dx?.14:2*r,y,base)
    }
    const step=2*r/18
    for(let j=1;j<=18;j++){
      const h=base+j*.2,u=-r+step*(j-.5),[p,q]=at(u,0)
      m.box(p,(base+h)/2,q,dx?step:2*s,h-base,dx?2*s:step,elm)
      block(p,q,dx?step:2*s,dx?2*s:step,h,base)
      const [e,f]=at(u-step/2+.028,0)
      n.box(e,h-.028,f,dx?.056:2*s,.056,dx?2*s:.056,oak)
    }
  }
}

function elevation({m,n,far,block},l,side){
  const end=side%2,t=side>1?-1:1,b=(end?l.w:l.d)/2,length=end?l.d:l.w
  const row=end?'BWWB':t>0?l.front:l.rear,pitch=length/row.length
  const solid=(x,z,w,d,h,min)=>end?block(t*z,-t*x,d,w,h,min):block(t*x,t*z,w,d,h,min)
  for(const out of [m,n,far])out.face(side)
  for(const out of [m,far]){
    out.box(0,l.h-.27,b,length+.43,.49,.36,red)
    out.box(0,l.h-.29,b+.21,length+.59,.18,.13,pine)
  }
  solid(0,b,length+.43,.39,l.h,l.h-.52)
  rafterEnds(n,length,b,l.h,l.over,l.roof.wing,true)
  for(let j=0;j<=row.length;j++){
    const x=-length/2+j*pitch
    if(!end||j&&j<row.length){
      m.lathe(x,.16,b,[[.245,0],[.245,.1],[.18,.27],[.18,.34]],stone,'stone',10)
      m.lathe(x,.5,b,[[.172,0],[.146,l.h-.98]],red,'wood',10)
      solid(x,b,.42,.42,l.h,0)
      far.box(x,l.h/2,b,.32,l.h,.32,red)
      corbel(n,x,l.h-.25,b-.32,true,false)
    }
    if(j===row.length)break
    const u=x+pitch/2,w=pitch-.26,k=row[j]
    if(k==='D'){
      m.box(u,3.04,b,w,.27,.39,pine)
      solid(u,b,w,.39,3.18,2.9)
      for(const s of both)silkLamp(n,u+s*pitch/2,3.13,b+.44,.74)
    }else if(k!=='O'){
      for(const out of [m,far]){
        out.box(u,.72,b,w,1.12,.21,lime,'lime')
        out.box(u,1.29,b,w,.13,.28,oak)
        out.box(u,2.34,b,w,2,.13,k==='W'?paper:lime,k==='W'?'paper':'lime')
      }
      solid(u,b,w,.24,3.34,.16)
      if(k==='W')screen(n,u,2.34,b+.073,w,2,8,2)
    }
    // Enclose the tea rooms on the rear and gables. The top gallery
    // opens across the full width facing the river and around both ends.
    for(const i of [1,2]){
      if(!side||end&&i===2)continue
      const lo=l.deck[i]+1.05,hi=(l.deck[i+1]??l.h)-.45
      for(const out of [m,far])out.box(u,(lo+hi)/2,b,w,hi-lo,.12,paper,'paper')
      screen(n,u,(lo+hi)/2,b+.068,w,hi-lo,8,2)
      solid(u,b,w,.14,hi,lo)
    }
  }
  for(const out of [m,n,far])out.face(0)
}

// Two inner bents frame the through aisle. The lower cross beams
// support the ends of both long wells. Above them, two headers pick up
// the short sides of the transverse well without crossing the stairs.
function bents({m,n,block},l){
  for(const t of both){
    const z=t*3
    for(const j of [-1.5,-.5,.5,1.5]){
      const x=j*l.pitch
      m.lathe(x,.16,z,[[.25,0],[.25,.12],[.18,.24],[.18,.29]],stone,'stone',10)
      m.lathe(x,.45,z,[[.164,0],[.135,l.h-.67]],red,'wood',10)
      block(x,z,.43,.43,l.h,0)
      for(const cap of [...l.deck.slice(1),l.h]){
        m.box(x,cap-.58,z,.58,.2,.48,oak)
        n.box(x,cap-.68,z,.44,.08,.41,brass)
        n.box(x,cap-.73,z,.36,.07,.34,pine)
      }
    }
    for(const cap of [...l.deck.slice(1),l.h]){
      m.box(0,cap-.36,z,l.w,.29,.29,oak)
      n.box(0,cap-.41,z+t*.15,l.w,.045,.025,brass)
    }
    m.box(0,l.deck[2]-.35,t*1.3,l.w,.26,.22,oak)
    m.box(t*3,l.deck[2]-.35,0,.25,.26,2.6,oak)
    for(const x of [-5.4,5.4]){
      m.box(x,l.deck[1]-.35,t*1.5,.25,.26,3,oak)
      m.box(x,l.deck[2]-.35,t*1.5,.25,.26,3,oak)
    }
  }
}

function teaRooms({m,n,block},l){
  waterGateGoods(m,n,block,{...l,w:9.84,rooms:[l.rooms[0]]})
  for(const t of both)for(const i of [1,2]){
    const x=t*(i===1?4.2:6.7),z=i===1?4:2.7,y=l.deck[i]
    const h=table(m,x,y,z,1.95,1.02,true)
    teaService(n,x,h,z)
    block(x,z,1.95,1.02,h+.3,y)
    for(const s of both){
      const u=x+s*1.47
      m.box(u,y+.43,z,.49,.12,1.39,elm)
      for(const v of both)m.box(u,y+.19,z+v*.46,.31,.38,.15,oak)
      block(u,z,.49,1.39,y+.49,y)
    }
  }
}

export function towExchangeKit(art,l){
  if(l.use!=='cross')return l.gate?waterGateWardKit(art,l):rainbowSouthKit(art,l)
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...p)=>contacts.push(p),frame={m,n,far,block}
  const {roof:r,name,h,w,d}=l
  for(const out of [m,far]){
    tiledRoof(out,2*r.hw,2*r.hd,r.rise,out===m?'slate':'house',h,0,null,false,0,0,false,0,
      r,l.over)
    out.box(0,-.11,0,w+.5,.54,d+.5,stone,'stone')
  }
  block(0,0,w+.5,d+.5,.16)
  block(0,0,2*r.hw,2*r.hd,h+r.rise,h-.28,r)
  for(let i=0;i<4;i++)elevation(frame,l,i)
  for(const i of [1,2])galleries(frame,l,i)
  bents(frame,l)
  for(let j=0;j<=5;j++)m.box(j*l.pitch-w/2,h-.27,0,.28,.39,d+.24,oak)
  teaRooms(frame,l)
  return {body:m.finish(name),detail:n.finish(name+'·细作'),shell:far.finish(name+'·远景'),contacts}
}
