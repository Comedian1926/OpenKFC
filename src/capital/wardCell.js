// A controller following the grid can alternate across a seam by a few
// nanometres. Snap cache addresses only, leaving contact geometry untouched.
export function wardCell(value,span){
  const cell=Math.floor(value/span)
  return (cell+1)*span-value<=1e-6?cell+1:cell
}

// A fixed six-metre grid could invalidate a just-built list after a few
// centimetres. Measure from the last publication instead. Five metres is
// tighter than the old diagonal. A real page boundary always wins.
export function wardSelection(view,span){
  let x,z,cell,last
  return (p,zoom,camera,opening)=>{
    const next=[wardCell(p.x,span),wardCell(p.z,span),Math.floor(p.y/15),Math.round(zoom*5)].join('/')
    const moved=cell!==next||(p.x-x)**2+(p.z-z)**2>=25
    const key=view.sync(camera,opening,next,moved)
    if(!moved&&last===key)return false
    x=p.x;z=p.z;cell=next;last=key
    return true
  }
}
