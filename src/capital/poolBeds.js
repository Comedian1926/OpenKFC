import {imperialPools} from './royalGardenPlan.js'
// A garden pond occupies the interior of a single dry 20 m triangle pair.
// Coordinates on the perimeter stay on the original two terrain triangles.
// Keep the one metre bed grid for ground rays, feet and water clipping.
import sites from './garden-sites.json' with {type:'json'}
const step=20,row=step+1
const key=(x,z)=>Math.floor(x/step)*1024+Math.floor(z/step)
export const ponds=new Map()
for(const [,,kind,x,z] of sites)if(kind===3)ponds.set(key(x,z),{x,z})
// Keep the older lowland gardens and their animal addresses independent.
const gardenWater=new Map(imperialPools.map(p=>[key(p.x,p.z),p]))
export const pondAt=(x,z)=>z<0?(z>=-2060&&z< -2040?gardenWater.get(key(x,z)):undefined):ponds.get(key(x,z))
export function dig(pond,surface){
  if(pond.heights)return pond
  const {x,z}=pond,heights=new Float32Array(row*row)
  const angle=Math.sin(.07*x+.051*z)*1.32,c=Math.cos(angle),s=Math.sin(angle)
  const level=Math.min(surface(x-10,z-10),surface(x+10,z-10),surface(x-10,z+10),surface(x+10,z+10))-.035
  const small=5.68+Math.sin(.11*z)*.83,deep=.207+.038*Math.cos(x*.15)
  for(let j=0;j<row;j++)for(let i=0;i<row;i++){
    const u=i-10,v=j-10,p=x+u,q=z+v
    const a=(c*u+s*v)/7.68,b=(c*v-s*u)/small
    const t=Math.atan2(b,a)
    const edge=1+.086*Math.sin(t*3+x)+.073*Math.cos(t*2+z)+.046*Math.sin(t*6+x)
    const shore=edge-Math.hypot(a,b)
    const k=!i||!j||i===step||j===step?0:Math.min(1,Math.max(0,.51+shore*2.8))
    const natural=surface(p,q),shelf=level-.056-.014*Math.cos(q*2.4)
    heights[j*row+i]=natural+(shelf-natural)*k*k*(3-2*k)-deep*Math.max(0,Math.min(1,shore*1.64))
  }
  return Object.assign(pond,{heights,level})
}

export function bedHeight({x,z,heights},px,pz){
  const u=px-x+10,v=pz-z+10,i=Math.min(19,Math.floor(u)),j=Math.min(19,Math.floor(v))
  const a=u-i,b=v-j,k=j*row+i
  return a+b<=1?heights[k]*(1-a-b)+heights[k+1]*a+heights[k+row]*b:
    heights[k+row+1]*(a+b-1)+heights[k+1]*(1-b)+heights[k+row]*(1-a)
}
export function makeBed({x,z,heights:h},pos,norm,index){
  const start=pos.length/3
  for(let j=0;j<row;j++)for(let i=0;i<row;i++){
    const k=j*row+i,n=start+k
    pos.push(x+i-10,h[k],z+j-10)
    const a=(h[i?k-1:k]-h[i<20?k+1:k])*.5
    const b=(h[j?k-row:k]-h[j<20?k+row:k])*.5
    const len=Math.hypot(a,1,b)
    norm.push(a/len,1/len,b/len)
    if(i<step&&j<step)index.push(n,n+row,n+1,n+1,n+row,n+row+1)
  }
}

// At most one small pond receives a live reflection per frame.
export function nearestPond(x,z,range){
  if(z<0?Math.abs(z+2050)>range:z<540||z>3200)return
  let hit
  for(const p of z<0?imperialPools:ponds.values()){
    const d=(x-p.x)**2+(z-p.z)**2
    if(d<range*range){range=Math.sqrt(d);hit=p}
  }
  return hit
}

// At the horizon a 2 m cell can share the near grid. Only simplify
// coplanar triangles. Preserve the actual bottoms as well as the shore.
// Keep all seams with detailed neighbours and between terrain tiles.
export function distantBed({heights:h},first,ids){
  const n=step/2,cut=new Uint8Array(n*n)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const a=2*(j*row+i)
    const linear=(u,v)=>Math.abs(h[u]+h[v]-2*h[(u+v)/2])<.000002
    if(!linear(a,a+2)||!linear(a,a+2*row)||!linear(a+2,a+2*row)||
      !linear(a+2,a+2+2*row)||!linear(a+2*row,a+2+2*row))cut[j*n+i]=1
  }
  const half=(x,y,z,xy,zx)=>{
    const p=(x+y)/2,q=(z+x)/2
    if(xy&&zx)ids.push(x,p,q,p,y,z,p,z,q)
    else if(xy)ids.push(x,p,z,p,y,z)
    else if(zx)ids.push(x,y,q,q,y,z)
    else ids.push(x,y,z)
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=j*n+i,a=first+2*(j*row+i),b=a+2,c=a+2*row,d=c+2
    if(cut[k]){
      for(let y=a;y<=a+row;y+=row)for(let x=y;x<=y+1;x++)
        ids.push(x,x+row,x+1,x+1,x+row,x+row+1)
      continue
    }
    const l=!i||cut[k-1],r=i===n-1||cut[k+1],u=!j||cut[k-n],v=j===n-1||cut[k+n]
    half(a,c,b,l,u)
    half(d,b,c,r,v)
  }
}
