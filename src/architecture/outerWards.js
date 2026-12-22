import {votiveRow,brownFacing} from './towerBrick.js'
import {towerStair,towerSides,tierRadius} from './towerStair.js'
import {place,rng} from '../craft.js'
import {meshWriter} from './mesh.js'
import {tiledRoof} from './roof.js'

const {sin,cos,PI}=Math
// The far towers need an unbroken silhouette even at grazing angles. Build
// the polygonal hips, soffits and ridge points with three radial profiles.
export function pagoda(materials,levels,enterable=false){
  const m=meshWriter(materials)
  const faces=enterable?towerSides(levels):8,angle=2*PI/faces
  const fan=faces===6,iron=enterable&&!fan
  const edge=iron?0x80583e:0x8b7b5f,lacquer=iron?0x5b3928:0x7a3825
  const clay=iron?0x543c2f:levels===9?0x51676a:0x676d69
  const ring=(a,r,h)=>[r*sin(a),h,r*cos(a)]
  m.lathe(0,-2,0,[[7,0],[7,3],[6.3,3.6],[6.3,3.83],[0,3.83]],0xa18c71,'stone',faces)
  const radius=i=>enterable?tierRadius(levels,i):5.8-i*.348
  let peak
  for(let i=0;i<levels;i++){
    const base=i?1.6+5.6+1.15+(i-1)*4.34:1.6
    const r=radius(i),y=base+(i?3.19:5.6)
    const last=i===levels-1,run=2.24-.057*i
    peak=y+(last?4.22:1.53)
    for(let k=0;k<faces;k++){
      const a=k*angle,b=a+angle
      // Interpolate on a straight polygon chord. Each tier overlaps the
      // one below it, even from the low camera on the river.
      function p(t,radius,h){
        const A=ring(a,radius,h),B=ring(b,radius,h)
        return [A[0]+(B[0]-A[0])*t,h,A[2]+(B[2]-A[2])*t]
      }
      const band=(d,h1,h2,col,mat='wood',l=0,u=1)=>
        m.quad(mat,col,p(l,d,h1),p(u,d,h1),p(u,d,h2),p(l,d,h2))
      const door=enterable&&!i&&(!k||k===faces-1)
      const l=door&&!k?(fan?.236:.289):0,u=door&&k===faces-1?(fan?.764:.711):1
      band(r,base-.41,y+.86,fan?0x988368:0x572c22,enterable?'stone':'wood',l,u)
      if(door)band(r,4.82,y+.86,0x572c22,'wood',k?u:0,k?1:l)
      if(enterable){
        band(r-.044,base-.41,y+.86,fan?0x967d61:0x785138,'stone',u,l)
        if(door)band(r-.044,4.82,y+.86,0x874533,'wood',k?1:l,k?u:0)
        for(const dy of [.49,1.98,2.182])
          band(r-.068,base+dy,base+dy+.085,edge,'wood',u,l)
        if(fan){
          for(const side of [-1,1])votiveRow(m,p,r,base,side,'stone',l,u)
        }else if(!door){
          band(r-.075,base+.58,y-.648,(i+k)%3===1?0x704733:0xcf9654,'paper',.8,.2)
          for(const t of [.2,.35,.5,.65,.8])
            m.beam(p(t,r-.105,base+.56),p(t,r-.105,y-.575),.062,.062,lacquer)
        }
      }
      if(iron&&!i)brownFacing(band,r,base,y,k,l,u)
      else if(!fan){
        band(r+.043,base+.34,y-.5,iron?0x865336:0xb58358,iron?'tiles':'wood',Math.max(l,.067),Math.min(.933,u))
        band(r+.064,base+.5,y-.63,iron?(k%2?0x5e422e:0x674631):(i+k)%3===1?0x483024:0xd59c60,iron?'tiles':'paper',Math.max(l,.18),Math.min(.82,u))
      }
      for(const t of door&&!k?[.5]:[0,.5]){
        m.beam(p(t,r+.11,base-.17),p(t,r+.11,y),.18,.18,lacquer)
        m.beam(p(t,r,y-.85),p(t,r+run*.71,y-.286),.196,.237,edge)
      }
      band(r+.18,y-.48,y-.22,0x824426)
      band(r+.33,base+.07,base+.24,edge,'wood',l,u)
      if(i){
        band(r+.76,base,base+.17,lacquer)
        for(const h of [base,base+.17]){
          const a=h===base?r:r+.76,b=h===base?r+.76:r
          m.quad('wood',edge,p(0,a,h),p(1,a,h),p(1,b,h),p(0,b,h))
        }
        for(const h of [.31,1.01])m.beam(p(0,r+.6,base+h),p(1,r+.6,base+h),.114,.093,lacquer)
        for(const t of [0,.25,.5,.75])m.beam(p(t,r+.6,base+.17),p(t,r+.6,base+1.1),.082,.082,edge)
      }
      const roof=(t,v,dy=0)=>p(t,(r+run)*(1-v)+(last?0:r-.52)*v,
        y+(peak-y)*v*(.56+.44*v)+.89*(2*t-1)**4*(1-v)**2+dy)
      for(let j=0;j<4;j++){
        const u=j/4,v=(j+1)/4
        // Down-facing soffit, outward-facing fascia and upward-facing tile.
        m.quad('wood',0x633421,p(u,r-.05,y-.32),p(v,r-.05,y-.32),roof(v,0,-.22),roof(u,0,-.22))
        m.quad('stone',edge,roof(u,0,-.22),roof(v,0,-.22),roof(v,0),roof(u,0))
        for(let n=0;n<3;n++){
          const t=n/3,h=(n+1)/3
          m.quad('tiles',clay,roof(u,t),roof(v,t),roof(v,h),roof(u,h),[u*2,t*1.6,v*2,h*1.6])
          if(!j)m.beam(roof(0,t,.075),roof(0,h,.075),.213,.164,edge,'stone')
        }
      }
      const [x,h,z]=roof(0,0)
      m.beam(roof(0,.13),p(0,r+run+.32,h+.32),.129,.147,edge,'stone',true)
      m.beam([x,h-.1,z],[x,h-.86,z],.043,.043,0x594636)
      m.lathe(x,h-1.14,z,[[.19,0],[.137,.224],[.061,.33]],0xb89b63,'stone',6)
    }
  }
  const bronze=0xc19749
  m.lathe(0,peak-.14,0,[[.88,0],[.53,.78],[.21,1.12],[.146,3.92],[.264,4.26],[0,5.45]],bronze,'stone',10)
  for(let i=0;i<7;i++){
    const w=.805-.076*i
    m.lathe(0,peak+1.04+i*.361,0,[[.2,0],[w,.06],[w,.17],[.17,.24]],bronze,'stone',12)
  }
  for(let k=0;k<faces;k++){
    const pt=t=>ring(k*angle,t*(radius(levels-1)+2.24-.057*(levels-1)),peak+3.98-7.31*t-.65*sin(PI*t))
    for(let i=0;i<5;i++)m.beam(pt(i/5),pt((i+1)/5),.043,.04,0x6d5b39,'stone')
  }
  if(enterable)towerStair(levels,m)
  return m.finish(enterable?'塔院·回梯':'遠塔')
}

function belfry(materials){
  const m=meshWriter(materials)
  for(let j=0;j<3;j++){
    m.face(0)
    const w=17-3.3*j,d=12-2.07*j,h=8.6+j*5.7
    m.box(0,h-4,0,w,8,d,j?0x91482a:0xbba586,j?'wood':'stone')
    for(let s=0;s<4;s++){
      m.face(s)
      const len=s%2?d:w,z=(s%2?w:d)/2
      for(let k=-2;k<=2;k++){
        const x=len*k*.18
        m.panel('paper',x,h-1.87,z+.044,len*.11,1.84,(k+j+s)%3?0xe0b477:0x735642)
        m.box(x,h-1.87,z+.085,.091,1.88,.117,0x4f2c21)
        m.box(x,h-2.45,z+.141,len*.127,.076,.098,0x572b19)
        m.box(x-.088*len,h-1.56,z+.313,.177,3.12,.184,0x763526)
      }
      m.box(0,h-.428,z+.321,len+.56,.269,.536,0x5a3730)
      m.box(0,h-2.512,z+.476,len+.38,.124,.103,0xa75029)
      m.box(0,h-3.2,z,len+.7,.35,.92,0x502916)
      if(!j){
        // The ground floor is framed by the city gates from the approach.
        // Recess the shutters behind a projecting red arcade.
        m.box(0,4.38,z+.59,len+.43,.37,1.56,0x4d2c24)
        m.box(0,4.69,z+.66,len+.49,.241,1.82,0x57554c,'stone')
        for(let n=-2;n<=2;n++){
          const x=len*.18*n
          m.box(x,2.07,z+.058,len*.165,4.14,.163,0x54281e)
          m.panel(n?'paper':'wood',x,2.42,z+.149,len*.135,2.16,n?0xb9854e:0x8d3d25)
          for(const a of [-1,1]){
            m.box(x+a*len*.041,2.46,z+.166,.112,2.24,.114,0x43251c)
            m.box(x+a*len*.079,2.12,z+1.052,.236,4.26,.247,0x9a4127)
            m.box(x+a*len*.079,.281,z+1.052,.39,.562,.387,0x8d8477,'stone')
          }
          m.box(x,2.473,z+.16,len*.14,.124,.116,0x43251b)
          if(n%2){
            m.hanging(4.15,-1,x,z+1.279)
            m.lathe(x,3.284,z+1.279,[[.16,0],[.291,.16],[.291,.67],[.153,.81]],0xffac6a,'lantern',8)
            m.hanging()
          }
        }
      }
    }
    tiledRoof(m,w+5,d+5,3.7,'house',h)
  }
  return m.finish('外郭鼓樓')
}

// Keep the causeways and the river channel free. Reserve whole lots for
// landmarks before growing the two staggered rows of subsidiary eaves.
export function outerWards(parent,architecture,plants){
  const rand=rng(47651)
  const landmarks=[
    [-159,39,7,1.09],[-148,-48,0,1.21],[-162,-101,5,.76],
    [151,-62,5,.86],[160,62,7,.83],[147,96,0,.86],
    [-78,142,5,.99],[51,145,9,.96],[73,129,0,1.14],[-35,129,0,.86],
    [98,-138,5,1],[-55,-141,7,1.07],[47,-127,0,1.12]]
  const templates=new Map()
  for(const [x,z,n,scale] of landmarks){
    if(!templates.has(n))templates.set(n,n?pagoda(architecture.materials,n):belfry(architecture.materials))
    place(parent,templates.get(n).clone(),x,0,z,rand()*.48-.24).scale.setScalar(scale)
  }
  // Keep the original scatter stream unchanged. The last stretch of road
  // and its offset terraces are visible through the two gate openings.
  for(const s of [-1,1]){
    const floor=meshWriter(architecture.materials)
    floor.box(0,-.272,0,27,.53,34,0x837765,'stone')
    place(parent,floor.finish('城外驛道'),0,0,s*135)
    const tower=templates.get(0).clone()
    place(parent,tower,s*1.72,-.16,s*147,s>0?PI+.098:-.052).scale.setScalar(s>0?1.13:.85)
    for(const a of [-1,1]){
      for(let j=0;j<2;j++){
        const house=architecture.building({kind:'house',w:10,d:7,floors:1+(a===s?j:1-j),seed:2+j+a,residential:true})
        place(parent,house,a*(8.34-j*.811),-.05,s*(118.8+j*11.89+.68*a),-a*PI/2+j*.051)
      }
      place(parent,plants.tree('far',127+s+a),a*4.94,-.12,s*(120.1+2*a)).scale.setScalar(a===s?1.23:.852)
    }
  }
  for(const s of [-1,1])for(const cross of [false,true])for(let row=0;row<2;row++){
    const edge=cross?111:130
    for(let u=-edge+row*7;u<=edge;u+=15.5){
      const at=u+rand()*1.3,offset=s*((cross?145:124)+row*19+rand()*3.6)
      const [x,z]=cross?[offset,at]:[at,offset]
      if(Math.abs(at)<(cross?21:15)||landmarks.some(([a,b])=>Math.abs(a-x)<18&&Math.abs(b-z)<17))continue
      const floors=1+Math.floor(rand()*2.64)+row
      const group=architecture.building({kind:'house',w:11,d:9,floors,seed:Math.floor(rand()*3)})
      place(parent,group,x,-.72,z,(cross?PI/2:0)+.152*(rand()-.5)).scale.set(1,.82+.49*rand(),.82+rand()*.38)
      if(rand()<.81)place(parent,plants.tree('far',Math.floor(rand()*479)),x+6,-.6,z-5).scale.multiplyScalar(1.22+rand()*.7)
    }
  }
}
