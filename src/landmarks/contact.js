// Local Blender coordinates are expressed as x, z, full width/depth,
// bottom, top, and a turn around +Y. Travel stores half extents.
export function validateBoxes(boxes){
  if(!Array.isArray(boxes)||!boxes.every(row=>Array.isArray(row)&&row.length===7&&
    row.every(Number.isFinite)&&row[2]>0&&row[3]>0&&row[5]>row[4]))
    throw Error('Invalid landmark contact')
  return boxes
}

export function placeBoxes(boxes,x,y,z,obstacle){
  for(const [u,v,w,d,lo,hi,yaw] of validateBoxes(boxes))
    obstacle(x+u,z+v,w,d,hi+y,lo+y,null,yaw?[Math.cos(yaw),-Math.sin(yaw)]:undefined)
}

export function validateRoofs(roofs){
  if(!Array.isArray(roofs)||!roofs.every(q=>q&&
    [q.x,q.z,q.hw,q.hd,q.eave,q.rise,q.hip,q.min,q.wing??0,q.cap??0,q.sweep??0].every(Number.isFinite)&&
    q.hw>0&&q.hd>0&&q.rise>0&&q.hip>=0&&q.min<q.eave+q.rise&&
    (q.skirt==null||Number.isFinite(q.skirt)&&q.skirt>0&&q.skirt<=1)&&
    (q.collar==null||Array.isArray(q.collar)&&q.collar.length===2&&
      q.collar.every(Number.isFinite)&&q.collar[0]>0&&q.collar[0]<q.hw&&
      q.collar[1]>0&&q.collar[1]<q.hd&&Number.isFinite(q.wing))))
    throw Error('Invalid landmark roof')
  return roofs
}

export function placeRoofs(roofs,x,y,z,obstacle){
  for(const q of validateRoofs(roofs)){
    const {x:u,z:v,min,...roof}=q
    roof.eave+=y
    const {side,hw,hd}=q
    obstacle(x+u,z+v,2*(side?hd:hw),2*(side?hw:hd),roof.eave+roof.rise,y+min,roof)
  }
}
