// The lamp canvas covers 256 m at four texels per metre. Use its spare green
// channel for contact with ground-level footprints. Raised bridges, eaves
// and lintels must leave the ground underneath them clear.
export function foundations(data,size,solid){
  const px=size/256,mid=size/2
  for(let i=1;i<data.length;i+=4)data[i]=0
  for(const {x,z,w,d,min,h} of solid){
    if(min>.05||h<.32)continue
    const reach=h>2?1.37:.72
    const right=Math.min(size,Math.ceil(mid+(x+w+reach)*px))
    const bottom=Math.min(size,Math.ceil(mid+(z+d+reach)*px))
    const left=Math.max(0,Math.floor(mid+(x-w-reach)*px))
    for(let j=Math.max(0,Math.floor(mid+(z-d-reach)*px));j<bottom;j++){
      const dz=Math.max(0,Math.abs((j+.5-mid)/px-z)-d)
      for(let i=left;i<right;i++){
        const dx=Math.max(0,Math.abs((i+.5-mid)/px-x)-w)
        const t=Math.max(0,1-Math.sqrt(dx*dx+dz*dz)/reach)
        const k=4*(j*size+i)+1
        data[k]=Math.max(data[k],Math.round(t*t*255))
      }
    }
  }
}
