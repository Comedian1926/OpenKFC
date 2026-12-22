// Stable addresses, independent of the trades on the public map.
export const washeGalleryPrototypes=Object.freeze({
  'washe/scores':'washe/arcade',
  'washe/fans':'washe/fanPavilion',
  'washe/cords':'washe/knotHouse'
})

// Local X runs north to south, +Z faces west. The high posts carry the
// adjoining low ties too. Stop the low tiles short of those through posts.
export function washeGalleryPlan(lot){
  const prototype=washeGalleryPrototypes[lot.id]
  if(!prototype||prototype==='washe/arcade')return
  const {w,d,eave,rise}=lot,a=w/2-.2,b=d/2-.2
  if(prototype==='washe/fanPavilion'){
    const joint=-.12,door=1.78,back=-1.46
    const pavilion={x:-3.06,z:0,hw:3.48,hd:3.08,eave,rise,
      hip:3.48/3.08,wing:.31,tint:0x687775}
    const shed={x:3.29,z:.32,hw:3.23,hd:2.39,eave:3.61,rise:.87,
      hip:.46,wing:.16,tint:0x877c69}
    return {prototype,b,axes:[-a,joint,a],door,back,roofs:[pavilion,shed]}
  }
  const left=-1.1,right=2.7
  const high={x:(left+right)/2,z:0,hw:3.08,hd:2.59,eave,rise,
    cross:true,hip:.21,wing:.23,tint:0x576d71}
  const north={x:-3.82,z:0,hw:2.56,hd:2.85,eave:3.66,rise:1.09,
    hip:.34,wing:.23,tint:0x767c75}
  const south={x:4.62,z:-.24,hw:2.52,hd:1.76,eave:3.52,rise:.83,
    cross:true,hip:.52,wing:.18,tint:0x767c75}
  return {prototype,b,axes:[-a,-3.4,left,right,a],roofs:[high,north,south]}
}

// Call once per washe lot before the general porch fallback. A low display
// rail admits light, but the first shuttered bay of the knot house does not.
export function washeGalleryDaylight(field,lot){
  const plan=washeGalleryPlan(lot)
  if(!plan)return false
  const {x,z,w}=lot,{axes,b,door}=plan
  function gap(l,r,depth=b,dir=1){
    const u=(l+r)/2
    field.opening(x-depth,z+u,0,-dir,r-l-.26,-w/2-dir*u,w/2-dir*u)
  }
  for(let i=door?0:1;i<axes.length-1;i++)gap(axes[i],axes[i+1])
  if(door)gap(axes[1],door,plan.back,-1)
  return true
}
