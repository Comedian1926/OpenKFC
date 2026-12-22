// Coordinates are local to the original 16 x 10 m building. Keep the open
// doorway, exterior and roof. The capture supplies the gallery and its stairs.
export function tingyuShell(group){
  for(const mesh of group.children){
    const g=mesh.geometry.clone(),p=g.attributes.position,idx=g.index.array,keep=[]
    for(let i=0;i<idx.length;i+=3){
      const a=idx[i],b=idx[i+1],c=idx[i+2]
      const x=(p.getX(a)+p.getX(b)+p.getX(c))/3
      const y=(p.getY(a)+p.getY(b)+p.getY(c))/3
      const z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3
      if(y<.245||(y<.26&&z>3.45)||y>7.48||z>(y<3.48?3.52:4.18)||z< -4.86||Math.abs(x)>(y<3.48?7.6:6.84))keep.push(a,b,c)
    }
    g.setIndex(keep)
    g.userData={}
    mesh.geometry=g
  }
}

export function tingyuContacts(x,z,roof,add){
  add(x,z,16,10,roof.eave+roof.rise,7.53,roof)
  add(x,z,16.515,10.515,.258)
  add(x,z-5.542,5.25,.52,.11)
  add(x,z-4.96,3.12,.32,3.98,2.65)
  for(const s of [-1,1]){
    add(x+s*4.775,z-4.86,6.45,.4,3.98)
    add(x+s*1.51,z-4.29,.19,1.22,2.59)
    add(x+s*6,z,1,10,7.5)
    add(x+s*3.3,z-.45,3.45,4.45,1.26,.258)
    add(x+s*3.9,z-1.8,.52,.52,6,.258)
  }
  // Counter, back shelves and the foot of the captured staircase.
  add(x-1.2,z+2.85,3.5,1.42,1.65,.258)
  add(x,z+4.08,12,1.72,7.5)
  add(x-4.3,z+2.3,2.9,2.5,4.2)
}
