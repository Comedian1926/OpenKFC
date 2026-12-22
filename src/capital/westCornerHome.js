// The packed address is the original plot centre. Hold the west street
// wall at -298.9 and pull in only the rear bays. The kitchen's west drip
// edge is at -294.68, beyond the new gable and its end tiles.
export const cornerForm=[7.5,3.6,2]
export const cornerX=-298.9+cornerForm[1]/2
export const cornerSite=(x,z,type,side)=>type===15&&x===-296&&z===48&&side===3
export const westCornerAt=o=>o.group==='westApproach'&&cornerSite(o.x,o.z,o.type,o.side)&&
  !!o.roof&&!o.guard&&!o.trade&&!o.house&&!o.bearing&&!o.axis

// Never mutate a worker page or seed a new roof from the shifted ridge.
// The site is in the level core. Both the old and new footing have datum 0.
const bodies=new WeakMap()
export function westCornerBody(lot){
  if(!westCornerAt(lot))return
  if(!bodies.has(lot)){
    const w=cornerForm[1]/2,roof={...lot.roof,hd:lot.roof.hd*w/lot.w}
    bodies.set(lot,{...lot,x:cornerX,w,roof})
  }
  return bodies.get(lot)
}
