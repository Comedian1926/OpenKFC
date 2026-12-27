// The clay meets the main roof at t=0. Let the fall ease towards the
// eave and bring up the two corners by different amounts. The narrow
// side of the return (side 1) faces +X, so its eave runs towards -Z.
const clamp=v=>Math.min(1,Math.max(0,v))
const mix=(a,b,t)=>a+(b-a)*t
const clay=0x72746e,soot=0x534337,oak=0x714a33

export function pitchLevel(part,t,u=0){
  const drop=part.peak-part.edge
  const fall=t*(1+.46*(1-t))
  const lift=Math.min(.116,.21*drop)*u**4*(1+.19*u)
  return part.peak-drop*fall+lift*t*(.63+.37*t)
}

// Eight broad panels under the tiles. An even pan count lets their
// joints meet the exact ends of the finer strips above them.
export const pans=p=>2*Math.round(p.w/.48)
export const spans=p=>p.d>3.3?5:4
const flute=[-.016,-.013,0,-.013]
const crown=(p,t,i,n)=>pitchLevel(p,t,2*i/n-1)+flute[i%4]

// Same diagonal as meshWriter.tileStrip, between the front left and
// back right of the cell. A foot can partly overhang any of the edges.
export function lowSurface(part,x,z){
  const dx=x-part.x,dz=z-part.z
  const n=pans(part)*4,k=spans(part)
  const a=clamp(.5+(part.side?-dz:dx)/part.w)*n
  const b=clamp(.5+(part.side?dx:dz)/part.d)*k
  const i=Math.min(n-1,Math.floor(a)),j=Math.min(k-1,Math.floor(b))
  const u=a-i,v=b-j,t=j/k,q=(j+1)/k
  const left=crown(part,q,i,n),right=crown(part,t,i+1,n)
  if(u+v<1)return left*v+right*u+crown(part,t,i,n)*(1-u-v)
  return left*(1-u)+right*(1-v)+crown(part,q,i+1,n)*(u+v-1)
}

// Let the drip project a little more at one end. The weatherboard and
// the underside meet at the same seam, including at both swept verges.
function bed(p,t,u){
  const inset=.103+.043*u
  return [u*p.w/2,pitchLevel(p,t,u)-.144,(t-.5)*p.d-t*inset]
}

function skin(m,p,n,k,fine){
  const courses=Math.round(Math.hypot(p.d,p.peak-p.edge)/.207)
  const channels=pans(p)
  const seam=(t,i)=>{
    const u=2*i/n-1
    const y=fine?crown(p,t,i,n):pitchLevel(p,t,u)-.011
    return {pos:[u*p.w/2,y,(t-.5)*p.d],uv:[i*channels/(8*n),(1-t)*courses/8]}
  }
  // The clay ends just ahead of the timber. Expose a little more of
  // the underside under the crowns than under the drainage channels.
  function lip(i){
    const [x,y,z]=seam(1,i).pos
    const cut=fine?.013*Math.sin(i*.73)+.011*Math.cos(i*Math.PI/2):0
    return [x,y-.052,z-.026-cut]
  }
  let back=Array.from({length:n+1},(_,i)=>seam(0,i))
  const rear=back
  for(let j=1;j<=k;j++){
    const t=j/k,front=back.map((_,i)=>seam(t,i))
    if(fine)m.tileStrip(clay,front,back,0,n,1-.096*t)
    else for(let i=0;i<n;i++){
      // Keep all eight silhouette intervals in the far mesh. The tile
      // writer otherwise decimates an eight-segment barrel a second time.
      const a=front[i],b=front[i+1],c=back[i+1],d=back[i]
      m.quad('tiles',clay,a.pos,b.pos,c.pos,d.pos,[...a.uv,...b.uv,...c.uv,...d.uv],1-.096*t)
    }
    const a=bed(p,t,-1),b=bed(p,t,1),c=bed(p,(j-1)/k,1),d=bed(p,(j-1)/k,-1)
    m.quad('wood',soot,d,a,j===k?lip(0):front[0].pos,back[0].pos,[0,0,p.d/k,.139])
    m.quad('wood',soot,b,c,back[n].pos,j===k?lip(n):front[n].pos,[0,0,p.d/k,.139])
    if(j===k){
      m.quad('wood',soot,back[0].pos,lip(0),front[0].pos,front[0].pos)
      m.quad('wood',soot,back[n].pos,front[n].pos,lip(n),lip(n))
    }
    for(let i=0;i<8;i++){
      const l=i/4-1,r=l+.25
      m.quad('wood',oak,bed(p,t,r),bed(p,t,l),bed(p,(j-1)/k,l),bed(p,(j-1)/k,r),
        [l*p.w*.25,t*p.d,r*p.w*.25,(j-1)*p.d],.81)
    }
    back=front
  }
  // Join each pan to the chord of the board instead of evaluating the
  // curve again between its corners. No cracks at a change of density.
  function chord(t,i){
    const a=i*8/n,j=Math.min(7,Math.floor(a)),u=j/4-1
    const left=bed(p,t,u),right=bed(p,t,u+.25)
    return left.map((v,axis)=>mix(v,right[axis],a-j))
  }
  for(let i=0;i<n;i++){
    const a=back[i].pos,b=back[i+1].pos
    const uv=[i*channels/(8*n),0,(i+1)*channels/(8*n),.081]
    m.quad('wood',soot,chord(0,i+1),chord(0,i),rear[i].pos,rear[i+1].pos,uv)
    m.quad('tiles',0x55564f,lip(i),lip(i+1),b,a,uv)
    m.quad('wood',soot,chord(1,i),chord(1,i+1),lip(i+1),lip(i),uv)
  }
}

function framing(m,p,fine){
  const eave=(u,offset,lower)=>{
    const [x,y,z]=bed(p,1,u)
    return [x,y-lower,z-offset]
  }
  // Sweep one solid bearer. Mitres between independent beams would
  // leave small gaps at the corners and protrude past the side walls.
  let previous
  for(let j=0;j<=8;j++){
    const u=(j/4-1)*(1-.04/p.w)
    const section=[eave(u,.085,.098),eave(u,.085,-.096),eave(u,.225,-.096),eave(u,.225,.098)]
    if(previous)for(const i of [0,2,3]){
      const k=(i+1)%4
      m.quad('wood',soot,previous[i],section[i],section[k],previous[k],[j*p.w/16,0,(j+1)*p.w/16,.18])
    }
    if(!j)m.quad('wood',soot,...section)
    if(j===8)m.quad('wood',soot,...section.reverse())
    previous=section
  }
  if(!fine)return
  const count=pans(p)/2
  for(let i=0;i<count;i++){
    const u=(i+.5)*2/count-1
    const [x,y,z]=eave(u,.016+.023*Math.cos(i*1.7),.023)
    const t=1-.51/p.d
    m.beam([x,y,z],[x,pitchLevel(p,t,u)-.166,z-.51],.092,.091,oak,'wood',true)
  }
}

export function lowPitch(m,part,fine){
  m.face(part.side,part.x,part.z)
  skin(m,part,fine?pans(part)*4:8,fine?spans(part):4,fine)
  framing(m,part,fine)
  m.face(0)
}
