// loom.webp contains four independent vertical bolts, while paintSilk puts
// shop flags in the right half. Reserve a margin on both sides of each cut.
const bolts={
  crane:['loom',.01,.24],peony:['loom',.26,.49],bamboo:['loom',.51,.74],
  diamond:['loom',.76,.99],plain:['damask',.016,.48]
}
export function fabric(m,bolt,tint,a,b,c,d,u=0,v=0,endU=1,endV=1){
  const [layer,lo,hi]=bolts[bolt]
  m.quad(layer,tint,a,b,c,d,[lo+(hi-lo)*u,.018+.964*v,lo+(hi-lo)*endU,.018+.964*endV])
}

// Match the band on all six faces. The narrow edges take only the
// corresponding strip so the entire pattern is not squeezed into a seam.
export function wrapped(m,bolt,x,y,z,w,h,d,tint){
  const l=x-w/2,r=x+w/2,t=y+h/2,b=y-h/2,f=z+d/2,k=z-d/2
  const width=Math.max(w,d),height=Math.max(h,d)
  function face(a,b,c,d,u,v){fabric(m,bolt,tint,a,b,c,d,0,0,u/width,v/height)}
  face([l,b,f],[r,b,f],[r,t,f],[l,t,f],w,h)
  face([r,b,k],[l,b,k],[l,t,k],[r,t,k],w,h)
  face([r,b,f],[r,b,k],[r,t,k],[r,t,f],d,h)
  face([l,b,k],[l,b,f],[l,t,f],[l,t,k],d,h)
  face([l,t,f],[r,t,f],[r,t,k],[l,t,k],w,d)
  face([l,b,k],[r,b,k],[r,b,f],[l,b,f],w,d)
}

// A padded quilt with a folded head and a pair of narrow bound edges.
// Keep the raised roll inside the bed's 0.91 m collision height.
export function panQuilt(m,base){
  const front=-.335,back=-2.405
  const section=[[2.675,.752],[2.675,.845],[2.693,.878],[2.73,.898],[2.91,.905],
    [2.946,.896],[2.977,.866],[3.32,.872],[3.72,.861],[4.32,.865],[4.38,.847],[4.405,.811],[4.405,.752]]
  const point=([x,h],z)=>[x,h+base,z]
  // Arc length preserves the weave even on the two vertical returns.
  const distances=[0]
  for(let i=1;i<section.length;i++){
    const [x,y]=section[i], [u,v]=section[i-1]
    distances.push(distances[i-1]+Math.hypot(x-u,y-v))
  }
  for(let i=1;i<section.length;i++){
    const a=section[i-1],b=section[i]
    const tint=i<=6?0xc5975e:0x7d9b90
    const start=i<=6?0:distances[6],end=i<=6?distances[6]:distances.at(-1)
    const u=j=>(distances[j]-start)/(end-start)
    fabric(m,'plain',tint,point(a,front),point(b,front),point(b,back),point(a,back),u(i-1),0,u(i),1)
    if(i===1||i===section.length-1)continue
    for(const z of [front,back]){
      const side=[point([a[0],.752],z),point([b[0],.752],z),point(b,z),point(a,z)]
      if(z===back)side.reverse()
      fabric(m,'plain',tint,...side,u(i-1),.1,u(i),.24)
    }
  }
  for(const x of [2.78,2.864])wrapped(m,'plain',x,base+.905,-1.37,.021,.01,2.069,0x7d392b)
}

// A sewn bolster, compressed at the bottom and gathered under two end bands.
// u follows the long axis. Rotate the entire section for a north-facing bed.
export function bolster(m,x,floor,z,length,width,height,cloth,band,rotate=false){
  const shape=t=>Math.sign(t)*Math.abs(t)**.7
  const point=(u,h,v)=>rotate?[x-v,floor+h,z+u]:[x+u,floor+h,z+v]
  const profile=[[-1,.63],[-.952,.9],[-.86,.97],[-.816,.92],[-.75,.92],[-.703,1],
    [-.38,.99],[0,.94],[.38,.99],[.703,1],[.75,.92],[.816,.92],[.86,.97],[.952,.9],[1,.63]]
  const n=12
  function ring(i,j){
    const [s,r]=profile[i],a=(j%n)*2*Math.PI/n
    const h=(.5+.5*r*shape(Math.cos(a)))*height
    return point(s*length/2,Math.max(0,h-.018*height),width*.5*r*shape(Math.sin(a)))
  }
  for(let j=0;j<n;j++){
    for(let i=1;i<profile.length;i++){
      const tint=i===4||i===11?band:cloth
      fabric(m,'plain',tint,ring(i-1,j),ring(i-1,j+1),ring(i,j+1),ring(i,j),
        j/n,(profile[i-1][0]+1)/2,(j+1)/n,(profile[i][0]+1)/2)
    }
    for(const i of [0,profile.length-1]){
      const a=ring(i,j),b=ring(i,j+1),c=point((i?1:-1)*length*.487,height*.48,0)
      fabric(m,'plain',j%3?cloth:band,i?a:b,i?b:a,c,c,j/n,.12,(j+1)/n,.29)
    }
  }
}
