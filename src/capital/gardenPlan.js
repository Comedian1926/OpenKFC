// Productive open ground. The survey fixes the boundary; rows and structures
// use the same basis in the street plan, shadow atlas and walkable world.
import {gardenKey,gardenSites,gardenPlot} from './gardenSites.js'
import {localPlan} from './alleys.js'
import {facing} from './bearing.js'
import {addressKey} from './trades.js'
import {rng} from '../craft.js'
import {datum} from './relief.js'
import {poolDepth} from './hollows.js'

const cache=new Map(),empty=[]
export function gardenPages(i,j){
  const k=gardenKey(i,j),sites=gardenSites(i,j)
  if(!sites.length)return empty
  if(!cache.has(k)){
    if(cache.size>=160)cache.delete(cache.keys().next().value)
    cache.set(k,sites.map(layout))
  }
  return cache.get(k)
}
export const gardensAt=(x,z)=>gardenPages(Math.floor(x/144),Math.floor(z/144))

function layout(site){
  const [i,j,kind,x,z,w,d,side]=site
  const {frame}=localPlan(i,j)
  const plot=gardenPlot(frame,site)
  const [c,s]=facing({side,axis:frame.axis}),yaw=Math.atan2(s,c),axis=[c,-s]
  const seed=addressKey(x,z),r=rng(seed),hand=seed&1?1:-1
  const parts=[],trees=[],solids=[],marks=[]
  const point=(u,v)=>({x:x+c*u+s*v,z:z-s*u+c*v})
  const g={i,j,x,z,w,d,axis,kind,plot,trees,parts,solids,marks,point,yaw,hand,
    throat:point(0,d+.65)}
  function mark(u,v,w,d,ch,strength=1,spread=1){
    marks.push({...point(u,v),w,d,ch,strength,spread,axis})
  }
  function part(model,u,v,l=1,height=1,depth=1,angle=0,shift=0){
    const t=yaw+angle
    const o={...point(u,v),model,l,height,depth,yaw:t,shift,tone:.82+r()*.26,
      axis:angle?[Math.cos(t),-Math.sin(t)]:axis}
    parts.push(o)
    return o
  }
  function block(o,w,d,h,min=0,extra={}){
    const {x,z,axis,shift,model}=o
    solids.push({x,z,w,d,h,min,axis,shift,model,...extra})
  }
  function tree(u,v){
    const p=point(u,v)
    trees.push(frame.local(p.x,p.z))
    mark(u,v,1,1,1,.96,2.1)
  }
  function fence(u,v,len,angle=0){
    const n=Math.ceil(len/5.25),t=len/n
    for(let j=0;j<n;j++){
      const offset=(j-(n-1)/2)*t
      const h=.83+.22*r()
      const o=part('fence',u+Math.cos(angle)*offset,v-Math.sin(angle)*offset,t/4,h,1,angle)
      block(o,t/2,.085,1.1*h)
    }
  }
  const U=w-1.1,V=d-1.1
  if(kind!==2){
    fence(0,-V,U*2)
    for(const f of [-1,1]){
      fence(f*U,-1.7,V*2-3.4,Math.PI/2)
      if(r()<.77)fence(f*(U+2.2)/2,V,U-2.2)
      mark(f*U,0,.25,V,1,.92,1.85)
    }
    mark(0,-V,U,.34,1,.95,1.66)
  }
  if(kind<2){
    // Two growing strips divided by a worn access path. A cross track
    // separates the sun-loving rows from the shady work yard.
    mark(0,1,.58,V-.55,2,.96,1.1)
    mark(0,-V+4.7,U-2,.54,2,.86,1.22)
    mark(0,V-1.7,U-2,.42,2,.76,1.19)
    const first=-V+6.25,last=V-3.18
    for(const f of [-1,1]){
      tree(f*(U-1.81),-V+1.96)
      tree(f*(U-1.58),V-1.57)
      if(V>11)tree(f*(U-1.65),r()*4-2)
      if(U>14)tree(f*(U-6.8),-V+1.76)
      const length=last-first,rows=Math.max(1,Math.round(length/5.25)),pitch=length/rows
      const beds=Math.max(2,Math.floor((U-4.3)/2.12))
      for(let k=0;k<beds;k++){
        const u=f*(2.24+k*(U-6.32)/(beds-1))+.27*(r()-.5)
        const model=kind===1?(r()>.48?'gold':'pink'):(k===beds-1||k&&r()<.14?'beans':r()>.62?'leek':'greens')
        for(let j=0;j<rows;j++){
          if((k||j)&&r()<.083)continue
          const v=first+(j+.5)*pitch
          const h=.73+.38*r(),depth=pitch-.7
          const o=part(model,u,v,.86+r()*.16,h,depth/4.2,(r()-.5)*.08)
          if(model==='beans')block(o,.26,depth*.47,1.68*h)
          mark(u,v,.84,depth*.5,0,1,.63)
          mark(u,v,.48,depth*.49,1,.9,.46)
        }
      }
    }
    const y=-V+2.57
    block(part('well',-hand*2.8,y),.98,.92,1.97)
    block(part(kind?'pots':'baskets',hand*3.4,y),1.42,.52,1.11)
    mark(0,y,5.3,1.47,0,.85,1.22)
    const p=point(hand*3.24,y+1.02)
    g.worker={id:seed,point:{...p,yaw:yaw+Math.PI},work:{id:2,h:1.04,seed,sign:1}}
  }else if(kind===2){
    // Surviving lengths of an L-shaped house footing and an old garden.
    const u=hand*(U-4),v=-V+3.7
    for(const [a,b,t] of [[u,v,0],[u-hand*4.08,v,0],[u,v+2.55,hand*Math.PI/2],[u,v+6.65,hand*Math.PI/2]]){
      const h=.66+r()*.51
      const wall=part('remnant',a,b,1,h,1,t)
      for(let k=0;k<5;k++){
        const dx=(k-2)*.8
        block(wall,.4,.36,[.48,.96,1.51,1.18,.68][k]*h,0,point(a+dx*Math.cos(t),b-dx*Math.sin(t)))
      }
    }
    mark(u-hand*4,v+3.4,4.32,3.89,3,.86,1.26)
    mark(0,V*.58,.4,V*.5,2,.83,1.28)
    for(let k=0;k<7;k++){
      const a=-hand*(2+r()*(U-4)),b=(r()*2-1)*(V-1.7)
      tree(a,b)
    }
    tree(u,V-1.61)
    for(let k=0;k<16;k++){
      const a=(r()*2-1)*(U-1.2),b=(r()*2-1)*(V-1.3)
      if(Math.abs(a)<1.32&&b>0)continue
      part(k%3?'brush':'rubble',a,b,.86+r()*.35,.83+r()*.39,.95,6*r())
      mark(a,b,1.14,.99,1,.96,1.44)
    }
  }else{
    const v=Math.min(-12.08,-V+3.85)
    const roof={hip:1,hw:3.12,hd:3.12,rise:1.95,eave:3.22,wing:.37}
    const hall=part('bower',0,v)
    block(hall,2.55,2.55,.31)
    block(hall,roof.hw,roof.hd,5.36,2.94,{roof})
    for(const h of [-1,1])for(const k of [-1,1])
      block(hall,.16,.16,3.09,0,point(h*2.08,v+k*2.08))
    mark(0,v,2.87,2.9,3,1,.84)
    for(const h of [-1,1]){
      mark(10.41*h,.4,.75,10.56,2,.93,1.23)
      mark(5.24*h,10.72,5.3,.66,2,.93,1.28)
      mark(5.24*h,v+.5,5.3,.67,2,.93,1.08)
      for(let a=-V+2.1;a<V;a+=4.6+2.83*r())tree(h*(U-1.43-r()*1.25),a)
      tree(h*5.72,v-.6)
      if(h===hand)tree(h*6.54,V-1.9)
    }
    mark(0,(10.7+d)/2,.86,(d-10.7)/2,2,.9,1.1)
    mark(0,0,7,7,1,.9,2.89)
    poolPlanting(x,r,point,part)
  }
  return g
}

// The group supplies its own local basis, seed and placement policy.
export function poolPlanting(x,r,point,part){
  for(let k=0;k<48;k++){
    const t=2*Math.PI*(k+r())/48
    const a=Math.cos(t),b=Math.sin(t)
    let f=3
    for(;f<10;f+=.12){
      const p=point(a*f,b*f)
      if(poolDepth(p.x,p.z)<.022)break
    }
    const h=.6+.69*r()
    if(r()<.58+.35*Math.sin(t*5+x)){
      const rad=f+.63*r()
      part('rush',a*rad,b*rad,h,h,h,t)
    }
    if(r()<.22+.25*Math.cos(t*4+x)){
      const rad=f-1.5-r()*1.85,p=point(a*rad,b*rad)
      const shift=poolDepth(p.x,p.z,datum(p.x,p.z))-.032
      if(shift>.05)part('lily',a*rad,b*rad,h,h,h,6*r(),shift)
    }
  }
}
