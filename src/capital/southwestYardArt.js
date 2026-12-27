import {rng} from '../craft.js'
import {yards,trays} from './southwestYards.js'
import {limewash,creeper} from './southwestWalls.js'
import {drawShed} from './southwestSheds.js'
import {yardTree,yardShrub} from './southwestTrees.js'

const dark=0x4d3329,wood=0x805239,ash=0x67635b,straw=0xc79453
const signs=[-1,1]

// A raised ridge covers the join between two shallow, opposing pitches.
function cap(m,w,depth,h,drop,fine){
  const a=w/2
  for(const side of [0,2]){
    // The opposite pitch must also follow the rotated host wall.
    const lip=(x,y=0)=>[x,h-drop+y,side?-depth:depth]
    const l=side?a:-a,r=-l
    m.quad('tiles',ash,lip(l),lip(r),[r,h,0],[l,h,0],[0,0,w*.74,depth*.8])
    m.quad('wood',dark,lip(r,-.068),lip(l,-.068),[l,h-.068,0],[r,h-.068,0])
    m.box(0,h-drop-.04,side?-depth:depth,w,.091,.077,0x4b423b)
    for(const x of [-a,a])m.beam(lip(x,-.027),[x,h-.027,0],.085,.112,dark,'wood',true)
    if(!fine)continue
    const n=Math.ceil(w/.215)
    for(let i=0;i<n;i++){
      const x=(i+.5)*w/n-a
      m.beam(lip(x,.008),[x,h+.008,0],.059,.054,0x77756b,'tiles',true)
    }
  }
  m.box(0,h+.024,0,w+.09,.096,.141,0x514f49,'tiles')
}

function boundary(m,part,fine){
  const {w,h}=part
  const top=h-.185
  m.box(0,(top-.14)/2,0,w,top+.14,.292,0xc5ae8b,'lime')
  m.box(0,.138,0,w+.012,.485,.335,0x756962,'stone')
  cap(m,w+.076,.236,h-.065,.102,fine)
  if(!fine)return
  limewash(m,part)
  if(part.vine)creeper(m,part,part.vine)
  const random=rng(Math.round(w*100))
  for(let j=0;j<2;j++){
    let x=-w/2
    while(x<w/2){
      const b=Math.min(w/2,x+.34+random()*.58)
      const height=.165+.027*random()
      m.box((x+b)/2,.089+j*.186,0,b-x-.009,height,.346+.035*random(),
        [0x8a7c6e,0x766e66,0x9b8c7e][Math.floor(random()*3)],'stone')
      x=b
    }
  }
  // Interrupt the plaster with sparse masonry piers, never a repeating
  // window grid. The cap sits continuously on the rendered wall.
  for(const s of signs)m.box(s*(w/2-.095),top/2,0,.19,top,.343,0xaf9778,'lime')
}

function wicket(m,{w},fine){
  const x=w/2-.24
  for(const s of signs){
    m.box(s*x,1.244,0,.196,2.52,.22,dark)
    m.box(s*x,.136,0,.284,.439,.32,0x70685d,'stone')
    m.box(s*x,2.52,0,.15,.142,.83,wood)
    m.beam([s*x,2.047,0],[s*(x-.306),2.416,0],.113,.113,wood)
    if(fine){
      m.box(s*x,.394,0,.235,.093,.25,wood)
      for(let k=0;k<3;k++)m.box(s*x,2.41+.084*k,0,.28+.086*k,.096,.361+.132*k,wood)
    }
  }
  m.box(0,2.45,0,w-.17,.194,.182,dark)
  m.box(0,2.675,0,w-.26,.267,.125,wood)
  cap(m,w,.423,2.97,.25,fine)
  if(!fine)return
  for(let k=-4;k<=4;k++)m.box(k*.206,2.675,0,.049,.24,.149,dark)
  m.box(0,.015,0,w-.39,.109,.879,0x85786b,'stone')
}

function dryingRack(m,{w},fine){
  for(const s of signs){
    for(const t of signs)m.box(s*(w/2-.075),.887,t*.298,.083,1.89,.091,dark)
    m.beam([s*(w/2-.075),.33,-.3],[s*(w/2-.075),1.602,.3],.072,.072,wood)
  }
  for(const y of [.44,1.12,1.8]){
    m.box(0,y,0,w,.078,.767,wood)
    if(fine)for(let k=-2;k<=2;k++)m.box(0,y+.04,k*.148,w,.022,.132,k%2?dark:wood)
  }
  // Stoppered crocks share the lower shelf. Leave half the upper shelf
  // free to set down a sieve; bundle the split bamboo against one end.
  for(const [x,z,r,h,tint] of [[-1.09,.04,.266,.49,0x81452c],[-.53,-.07,.226,.41,0x625446],
    [.78,.025,.313,.54,0x545c4b],[-.83,.04,.173,.283,0x925737]]){
    const y=(h<.3?1.12:.44)+(fine?.051:.039)
    m.lathe(x,y,z,[[r*.69,0],[r,.61*h],[r*.93,.79*h],[r*.61,.9*h],[r*.68,h],[r*.48,h],[0,h*.85]],
      tint,'wood',fine?12:7)
    if(fine&&h>.3)m.lathe(x,y+h,z,[[r*.76,0],[r*.76,.025],[r*.23,.055],[0,.055]],straw,'wood',12)
  }
  if(!fine)return
  // A partly unrolled supply of binding strips sits inside the posts.
  for(let j=0;j<13;j++){
    const y=1.197+Math.floor(j/5)*.052,z=(j%5-2)*.057
    m.beam([.086-.008*j,y,z],[1.232+.056*Math.sin(8*j),y,z+.022],.048,.051,
      j%3?0xb4814b:straw,'wood',true)
  }
  for(const x of [.27,1.026])m.box(x,1.256,.009,.046,.173,.311,dark)
}

const tau=Math.PI*2
// The empty sieve rests on a batten, with its front edge in the dust.
// The weave and the rim share the same inclined frame.
function bamboo(m,x,z,r,h,empty,fine){
  const tilt=empty?.269:0,c=Math.cos(tilt),s=Math.sin(tilt)
  const base=empty?.047:-.06
  const point=(u,y,v)=>[x+u,base+y*c-v*s,z+v*c+y*s]
  const ring=(a,k,y)=>point(k*r*Math.sin(a),y,k*r*Math.cos(a))
  const n=fine?24:10
  for(let j=0;j<n;j++){
    const a=j*tau/n,b=(j+1)*tau/n
    const band=(l,y,t,v,col)=>m.quad('wood',col,ring(a,l,y),ring(b,l,y),ring(b,t,v),ring(a,t,v),
      [j/n*2,y*2,(j+1)/n*2,v*2])
    band(.86,0,1,h-.019,j%3?0xaf7e46:0x986231)
    band(1,h-.019,1,h,0x704229)
    band(1,h,.933,h,0xdca969)
    band(.933,h,.836,.026,0x936239)
    if(fine&&j%3===0){
      const strap=(u,k,y)=>ring(a+u,k,y)
      m.quad('wood',0xdfb478,strap(0,.868,.004),strap(.052,.868,.004),
        strap(.052,1.009,h),strap(0,1.009,h))
    }
    if(!empty)continue
    const hub=point(0,.026,0)
    m.quad('wood',0xb78247,ring(a,.836,.026),ring(b,.836,.026),hub,hub)
    const back=point(0,0,0)
    m.quad('wood',0x835331,ring(b,.86,0),ring(a,.86,0),back,back)
  }
  if(!empty)return
  m.box(x,.017,z-.215,.547,.158,.081,wood)
  if(!fine)return
  for(let i=-9;i<=9;i++){
    const u=i*.036,v=Math.sqrt((r*.817)**2-(Math.abs(u)+.012)**2)
    m.quad('wood',0xd5a563,point(u-.012,.028,v),point(u+.012,.028,v),
      point(u+.012,.028,-v),point(u-.012,.028,-v))
    m.quad('wood',0x916139,point(-v,.029,u+.009),point(v,.029,u+.009),
      point(v,.029,u-.009),point(-v,.029,u-.009))
  }
}

// Use offset peaks and continuous planar UVs. Interpolate the flecks on
// the actual sloping facets so they cannot float over a grain pile.
function mound(m,random,x,z,w,d,base,rise,tint,loose,fine){
  const top=[x+w*.179,base+rise,z-d*.11],n=fine?24:10
  const edge=[]
  for(let j=0;j<n;j++){
    const a=tau*j/n,k=loose?.887+.07*Math.sin(3*a)+.044*Math.cos(7*a):1
    edge.push([x+w*k*Math.sin(a),base,z+d*k*Math.cos(a)])
  }
  for(let j=0;j<n;j++){
    const a=edge[j],b=edge[(j+1)%n]
    m.quad('stone',tint,a,b,top,top,[a[0],a[2],b[0],b[2],top[0],top[2],0,0])
    if(!fine)continue
    for(let i=0;i<4;i++){
      const t=.11+.86*Math.sqrt(random()),q=random(),l=.009+random()*.012
      const u=top[0]*(1-t)+t*(a[0]+q*(b[0]-a[0]))
      const v=top[2]*(1-t)+t*(a[2]+q*(b[2]-a[2]))
      const y=base+rise*(1-t)+.006
      m.quad('stone',i%3?tint:0xf2ce89,[u-l,y,v],[u,y,v+.009],[u+l,y,v],[u,y,v-.009])
    }
  }
}

function harvest(m,fine){
  for(let i=0;i<3;i++){
    const a=i*2.094+.37
    m.beam([.235*Math.sin(a),-.071,.235*Math.cos(a)],[-.035*Math.sin(a),2.04,-.035*Math.cos(a)],.056,.06,wood,'wood',true)
  }
  // A suspended measure fits between the legs, clear of the ground.
  m.beam([0,1.8,0],[0,.946,0],.018,.019,straw)
  for(const s of signs)m.beam([0,.952,0],[s*.074,.737,0],.015,.016,straw)
  m.lathe(0,.548,0,[[.049,0],[.076,.132],[.083,.194],[.067,.194],[.053,.137],[0,.128]],0xa77742,'wood',fine?12:7)
  if(fine)for(const y of [1.74,1.79,1.84,.716,.594]){
    m.lathe(0,y,0,[[.085,0],[.085,.024],[.062,.025]],straw,'wood',10)
  }
  const random=rng(317)
  for(const [x,z,r,h,crop] of trays){
    bamboo(m,x,z,r,h,!crop,fine)
    if(crop)mound(m,random,x,z,r*.923,r*.923,h-.078,r*.242,crop,false,fine)
  }
  // Split mat skewed across the open side, east of the stepping stones.
  const mat=(u,v,y=-.041)=>[1.746+u+.157*v,y,-.592+v-.157*u]
  const n=fine?26:5
  for(let j=0;j<n;j++){
    const a=(j/n-.5)*1.39,b=a+1.39/n
    const d=.817+.025*Math.sin(j*6.91)
    m.quad('wood',j%3?0xb58954:0x9e703e,mat(a,d),mat(b,d),mat(b,-d),mat(a,-d),[0,0,.063,1])
  }
  if(fine)for(const v of [-.74,-.654,.654,.74])
    m.beam(mat(-.694,v,-.036),mat(.694,v,-.036),.018,.014,0x6b482b)
  mound(m,random,1.781,-.65,.675,.78,-.04,.307,0xd09a45,true,fine)
  if(!fine)return
  for(let j=0;j<77;j++){
    const a=random()*tau,r=.68+.196*random()
    const x=1.78+r*.875*Math.cos(a),z=-.65+r*Math.sin(a)
    m.quad('stone',j%3?straw:0xf0c773,[x-.014,-.034,z],[x,-.034,z+.008],[x+.014,-.034,z],[x,-.034,z-.008])
  }
}

export function dressYard(m,front,fine){
  for(const part of yards[front]){
    const {kind,x,z,turn,size,seed}=part
    if(kind==='tree')yardTree(m,x,z,size,seed,fine)
    else if(kind==='shrub'){
      if(fine)yardShrub(m,x,z,size,seed,true)
    }else if(kind==='tile'||kind==='wood')drawShed(m,part,fine)
    else{
      m.face(turn,x,z)
      if(kind==='wall')boundary(m,part,fine)
      if(kind==='gate')wicket(m,part,fine)
      if(kind==='rack')dryingRack(m,part,fine)
      if(kind==='grain')harvest(m,fine)
      m.face(0)
    }
  }
}
