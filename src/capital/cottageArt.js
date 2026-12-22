import {meshWriter} from '../architecture/mesh.js'
import {rng} from '../craft.js'
import {cottagePlots} from './cottagePlots.js'
import {leaf} from './gardenKits.js'

const dark=0x553825,wood=0x936239,bamboo=0xb7965e,earth=0x6b4934
const signs=[-1,1],green=[0x637f36,0x41622d,0x64783b,0x8e9547,0x6a842c]

function trellis(m,shape,r){
  for(const s of signs){
    const z=shape.bed*s
    m.box(0,2.947,z,3.27,.143,.13,dark)
    m.box(s*1.29,3.067,0,.137,.148,4.48,wood)
    for(const t of signs){
      const x=1.29*t
      m.box(x,1.63,z,.163,2.89,.168,wood)
      if(m.fine){
        m.beam([x,2.17,z],[x-.64*t,2.93,z],.077,.08,bamboo)
        m.beam([x,2.26,z],[x,3.04,z-.73*s],.074,.08,wood)
        for(let j=0;j<9;j++){
          const y=.4+.291*j
          m.beam([x+Math.sin(j*1.5)*.13,y,z+Math.cos(j*1.5)*.13],
            [x+Math.sin((j+1)*1.5)*.13,y+.291,z+Math.cos((j+1)*1.5)*.13],.033,.038,dark)
          leaf(m,x,y,z,j*2.1+s,.24,.155,.126,green[j%5],.29)
        }
      }
    }
  }
  const bars=m.fine?7:4
  for(let i=-bars;i<=bars;i++)m.box(0,3.154,i*2.17/bars,3.24,.064,.072,bamboo)
  if(m.fine)for(let i=-4;i<=4;i++)m.box(i*.35,3.203,0,.045,.044,4.49,wood)
  for(let i=0;i<(m.fine?98:49);i++){
    const x=r()*2.55-1.275,z=r()*3.99-1.995
    if(Math.hypot(x+.3,z+.54)<.71)continue
    for(let a=0;a<(m.fine?3:2);a++){
      const width=m.fine?.183:.274
      leaf(m,x,3.23+.08*r(),z,r()*6.28,.23+.16*r(),-.15+r()*.41,width,green[i%5],.37)
    }
    if(m.fine&&i%8===3&&Math.abs(z)>1.18){
      m.beam([x,2.83,z],[x,3.23,z],.021,.024,0x62662d,'vine')
      m.lathe(x,2.44,z,[[.01,0],[.123,.043],[.127,.16],[.063,.236],[.091,.33],[.042,.41],[0,.42]],0x95a246,'vine',8)
    }
  }
}

function mulberries(m,shape,r){
  for(const s of signs)for(const t of signs){
    const x=.83*t,z=shape.bed*s,k=.89+.25*r()
    m.beam([x,.29,z],[x+.045*t,1.68*k,z],.181,.159,dark)
    for(let i=0;i<7;i++){
      const a=2.4*i,b=.39*Math.sin(a),c=.31*Math.cos(a)
      const end=[x+b,(1.78+i*.139)*k,z+c]
      m.beam([x,1.05+i*.08,z],end,.067,.074,wood)
      for(let j=0;j<(m.fine?4:1);j++){
        const u=x+b+r()*.24-.12,v=z+c+r()*.25-.125,y=end[1]+r()*.25
        if(m.fine)m.beam(end,[u,y,v],.029,.027,dark)
        for(let q=0;q<(m.fine?5:4);q++)
          leaf(m,u,y,v,q*2.4+i,m.fine?.281:.44,.39*r()-.16,m.fine?.113:.195,green[(i+j+q)%5],.61)
      }
    }
    if(m.fine)for(let j=0;j<19;j++)
      leaf(m,x+.36*Math.sin(j*4.5),.45,z+.42*Math.cos(j*4.5),j*2.19,.21,.07+.24*r(),.064,green[j%5],.44)
  }
}

function grain(m,z,r){
  const y=z<0?1.09:.66
  for(const s of signs){
    for(const t of signs)m.box(1.22*s,y*.48,z+.35*t,.105,y+.14,.119,wood)
    m.box(0,y,z+.407*s,2.8,.13,.084,bamboo)
    m.box(s*1.34,y,z,.088,.124,.87,wood)
    if(m.fine){
      m.beam([-1.25,.13,z+s*.32],[1.25,y-.14,z+s*.32],.064,.059,dark)
      for(let j=-4;j<=4;j++)m.box(.29*j,y-.124,z,.054,.092,.89,wood)
    }
  }
  m.box(0,y-.042,z,2.67,.093,.79,0xb48e51)
  for(let j=0;j<(m.fine?22:5);j++){
    const w=m.fine?.111:.49
    m.box(-1.235+(j+.5)*w,y+.018,z+(r()-.5)*.08,w*.91,.031+r()*.041,.54+.125*r(),
      j%3?0xd3ac62:0xb58547)
  }
  if(z>0)for(const x of [-1.16,1.16]){
    m.lathe(x,.68,z+.02,[[.123,0],[.176,.051],[.15,.14],[.088,.27],[.042,.385]],0xb88848,'wood',8)
    if(m.fine)for(let i=0;i<25;i++){
      const a=i*2.4
      m.beam([x+.028*Math.sin(a),.97,z],[x+.147*Math.sin(a),1.048+r()*.12,z+.15*Math.cos(a)],.028,.024,bamboo)
    }
  }
}

export function cottageKit(art,k,fine){
  const shape=cottagePlots[k],m=meshWriter(art),r=rng(9028+k)
  m.fine=fine
  for(const s of signs){
    const z=s*shape.bed,d=shape.radius,w=shape.w-.14
    if(k===2){grain(m,z,r);continue}
    m.box(0,.164,z,2*w,.517,2*d,earth,'stone')
    for(const t of signs){
      m.box(0,.281,z+t*(d-.035),2*w,.369,.076,wood)
      m.box(t*(w-.024),.282,z,.082,.365,2*d,dark)
      if(fine)for(let j=-3;j<=3;j++)m.box(j*.43,.202,z+t*d,.087,.61,.099,bamboo)
    }
  }
  if(k===0)trellis(m,shape,r)
  if(k===1)mulberries(m,shape,r)
  return m.finish('家院·'+shape.name)
}
