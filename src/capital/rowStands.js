import {basket,greens,mandarins,winnow} from './rowHarvest.js'
import {rng} from '../craft.js'

const pole=0xc69956,twine=0xeac682,oak=0x8c5830,ink=0x563827
const tau=2*Math.PI
const turn=(i,a,c)=>c

// Two forked uprights support a pole above a household screen. The
// persimmons hang in pairs along the string. At the other end the garlic
// bulbs are caught in a plait which narrows as the old leaves run out.
export function dryingRack(m,fine){
  const rand=rng(1442)
  const rail=x=>[x,2.124-.051*x,-.039-.037*x]
  for(const s of [-1,1]){
    const [x,y,z]=rail(s*.952)
    for(const b of [-1,1]){
      m.beam([x+.073*s,0,z+.209*b],[x-.041*s,y+.089,z-.052*b],.062,.051,pole,'wood',true)
      m.box(x+.069*s,.058,z+.197*b,.113,.129,.124,ink)
    }
    if(fine)for(const h of [-.07,-.042,-.017,.012])m.box(x-.029*s,y+h,z,.136,.019,.169,twine)
  }
  m.beam(rail(-1.123),rail(1.12),.077,.06,pole,'wood',true)
  for(const [x,n,initial] of [[-.743,5,.137],[-.517,6,.093],[-.304,4,.179],[-.112,5,.107],
    [.137,3,.149],[.617,-5,.124],[.826,-4,.173]]){
    const [a,h,z]=rail(x),b=x+.123*(rand()-.5)
    if(fine)m.box(x,h,z,.041,.086,.09,0xd2a45f)
    const garlic=n<0,ties=[]
    let y=h-initial
    for(let i=0;i<Math.abs(n);i++){
      const t=(i+.5)/Math.abs(n)
      const u=a*(1-t)+b*t+(i%2?-.026:.021),v=z+.044*t+.071*(rand()-.5)
      const r=garlic?.057+rand()*.017:.054+.023*rand(),len=garlic?r*1.84:r*(1.046+.48*rand())
      const base=y-.53*len,bract=base+len
      const color=garlic?0xf2e3c3:[0xc2581e,0xd25c21,0xe78134,0xbc4b25][Math.floor(rand()*4)]
      const ring=garlic?[[r*.261,0],[r,len*.376,.089],[r*.818,len*.68,.101],[r*.211,len]]:
        [[r*.498,0],[r*.91,len*.216],[r,len*.646,.056],[r*.77,len*.952],[0,len]]
      m.lathe(u,base,v,ring,color,'stone',fine?7:5,turn)
      ties.push([u,bract-.015,v])
      y=base-(garlic?.053:.063)-.057*rand()
      if(fine&&!garlic){
        for(let k=0;k<3;k++){
          const t=k*2.094+i
          m.quad('lime',0x807138,[u,bract-.009,v],[u+.048*Math.cos(t),bract-.003,v+.043*Math.sin(t)],
            [u+.022*Math.sin(t),bract+.009,v-.021*Math.cos(t)],[u,bract+.003,v])
        }
      }
      if(fine&&garlic)for(let k=0;k<3;k++){
        const q=2.08*k+.7*i
        m.beam([u,base+.032,v],[u+r*.73*Math.cos(q),base-.042,v+r*.689*Math.sin(q)],.009,.012,pole)
      }
    }
    // A taut line carries the weight. Each offset stem is caught separately
    // with the lower end of its tie buried inside the neck, even at low LOD.
    const start=h+.026,end=ties.at(-1)[1]-.017
    const line=y=>{
      const t=(start-y)/(start-end)
      return [a+(b-a)*t,y,z+.044*t]
    }
    m.beam(line(start),line(end),garlic?.024:.016,garlic?.022:.016,garlic?pole:twine)
    for(const tip of ties)m.beam(line(tip[1]+.032),tip,.016,.015,garlic?twine:0xb68e50)
  }
  // A small bench holds the basket waiting to be strung.
  for(const x of [-.733,-.084])for(const z of [-.163,.211])
    m.beam([x,.477,z*.706],[x+.04,.003,z*1.124],.061,.062,oak,'wood',true)
  m.box(-.378,.471,.022,.948,.076,.431,oak)
  basket(m,-.417,.51,.014,.293,.215,fine)
  mandarins(m,-.417,.58,.013,.274,fine)
  winnow(m,.557,.358,.014,.352,fine)
  basket(m,.224,0,.144,.162,.211,false)
}

export function produceTrays(m,fine){
  const elm=0xbd8849
  // Two trestles with a low return. The spare end is a step lower than
  // the display so the carrier can slide one full flat onto the boards.
  for(const x of [-1.008,.317]){
    for(const s of [-1,1])
      m.beam([x,.006,s*.289],[x,.521,-s*.26],.054,.073,oak,'wood',true)
    m.box(x,.512,0,.074,.064,.626,oak)
  }
  m.box(-.33,.238,0,1.533,.078,.074,ink)
  for(let i=-1;i<=1;i++)m.box(-.33,.556,i*.205,1.657,.05,.199,i===1?elm:oak)
  basket(m,-.787,.581,.008,.298,.192,fine)
  greens(m,-.836,.637,-.127,.144,fine)
  greens(m,-.61,.623,.009,.129,fine)
  greens(m,-.877,.649,.129,.129,fine)
  greens(m,-.772,.764,.05,.146,fine)
  basket(m,.084,.581,-.024,.291,.229,fine)
  mandarins(m,.084,.671,-.024,.281,fine)
  basket(m,.758,0,.002,.32,.487,fine)
  basket(m,.803,.261,-.017,.281,.345,fine)
  for(const s of [-1,1]){
    const at=t=>[.803+.25*Math.cos(t),.598+.267*Math.sin(t),-.017+.12*s*Math.sin(t)]
    for(let i=0;i<8;i++)m.beam(at(i*Math.PI/8),at((i+1)*Math.PI/8),.026,.022,twine)
  }
  if(fine)for(const sign of [-1,1]){
    const x=-.228+sign*.19
    m.beam([x,.578,.29],[x+.025,.249,.308],.018,.017,twine)
    m.beam([x+.025,.249,.308],[x+.034,.179,.217],.019,.019,twine,'wood',true)
  }
  // Slip of checked cloth caught under the trays, with a torn free edge.
  const at=(i,t)=>{
    const a=i*.641+1.32*t
    return [-.63+i*.043+.032*t,.583-t*(.315+.017*Math.cos(a)+.061*Math.sin(i*.281)),
      .322+.006*t+.009*Math.sin(a)]
  }
  for(let i=0;i<16;i++){
    const color=i%4===0?0xc3b286:i>11?0x59757c:0x355960
    m.quad('lime',color,[...at(i,0).slice(0,2),.14],at(i,0),at(i+1,0),[...at(i+1,0).slice(0,2),.14])
    for(const [a,b,c] of [[0,.77,color],[.77,.831,0xc7b793],[.831,.95,0x496974],[.95,1,color]]){
      const p=at(i,b),q=at(i+1,b),r=at(i+1,a),s=at(i,a)
      m.quad('lime',c,p,q,r,s)
      m.quad('lime',c,s,r,q,p)
    }
  }
}

export function spareRim(m,fine){
  const n=fine?21:12
  // Only the first few spokes are pegged into the nave.
  const point=(t,r,h=0)=>[-.096+r*Math.cos(t),.401+r*Math.sin(t),.029-.284*r*Math.sin(t)+h]
  for(let k=0;k<n;k++){
    const a=tau*k/n,b=tau*(k+1)/n
    m.beam(point(a,.382),point(b,.382),.068,.059,k%4?pole:oak,'wood',true)
    if(fine)m.beam(point(a,.355,.031),point(b,.355,.031),.016,.017,ink)
  }
  for(const t of [.26,1.23,1.84,2.43,3.24,4.71])m.beam(point(t,.014),point(t,.377),.036,.037,oak)
  m.box(-.096,.401,.029,.145,.147,.177,oak)
  for(let k=0;k<5;k++){
    const x=.244+.051*k
    m.beam([x,0,-.064],[x+.037,.703+.216*Math.cos(k*5.47),-.132],.039,.04,k%3?pole:oak,'wood',true)
  }
  for(let i=0;i<3;i++)m.box(.366,.334+.023*i,-.094,.273,.016,.089,twine)
}
