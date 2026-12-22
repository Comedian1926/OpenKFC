import {BufferAttribute,BufferGeometry,Matrix3} from 'three'

// Allocate just the destination streams. Three's general-purpose merge also
// supports interleaved, animated and mixed layouts. Keep that path for those.
export function mergeRigid(objects,tiles=false){
  const first=objects[0].geometry
  const layout=Object.entries(first.attributes)
  if(!first.index||first.attributes.windBind||first.attributes.tangent||
     first.attributes.kilnOffset||first.attributes.position.itemSize!==3||
     (first.attributes.normal&&first.attributes.normal.itemSize!==3)||
     layout.some(([,a])=>a.isInterleavedBufferAttribute||a.normalized||
       !(a.array instanceof Float32Array)||a.isInstancedBufferAttribute))return
  let count=0,elements=0
  for(const {geometry:g} of objects){
    if(!g.index||Object.keys(g.morphAttributes).length||
      layout.some(([key,a])=>{
        const b=g.attributes[key]
        return !b||b.count!==g.attributes.position.count||b.itemSize!==a.itemSize||
          b.isInterleavedBufferAttribute||b.normalized||!(b.array instanceof Float32Array)||b.isInstancedBufferAttribute
      }))return
    count+=g.attributes.position.count
    elements+=g.index.count
  }
  const target=new BufferGeometry()
  for(const [key,a] of layout)
    target.setAttribute(key,new BufferAttribute(new Float32Array(count*a.itemSize),a.itemSize))
  const offsets=tiles?new Float32Array(2*count):null
  if(tiles)target.setAttribute('kilnOffset',new BufferAttribute(offsets,2))
  const indices=count>65535?new Uint32Array(elements):new Uint16Array(elements)
  target.setIndex(new BufferAttribute(indices,1))
  // A merged block keeps a second, shared-vertex index for its distant
  // silhouette. Parts without an authored LOD stay present in both levels.
  if(objects.some(o=>o.geometry.userData.farIndex)){
    const parts=objects.map(({geometry:g})=>g.userData.farIndex?.array??g.userData.farIndex??g.index.array)
    const far=new indices.constructor(parts.reduce((n,part)=>n+part.length,0))
    let v=0,k=0
    for(let i=0;i<parts.length;i++){
      for(const index of parts[i])far[k++]=v+index
      v+=objects[i].geometry.attributes.position.count
    }
    target.userData.farIndex=new BufferAttribute(far,1)
  }
  const normalMatrix=new Matrix3()
  let base=0,start=0
  for(const {geometry:g,matrixWorld:matrix} of objects){
    const e=matrix.elements
    const src=g.attributes.position.array,dst=target.attributes.position.array
    for(let i=0,j=base*3;i<src.length;i+=3,j+=3){
      const x=src[i],y=src[i+1],z=src[i+2]
      dst[j]=e[0]*x+e[4]*y+e[8]*z+e[12]
      dst[j+1]=e[1]*x+e[5]*y+e[9]*z+e[13]
      dst[j+2]=e[2]*x+e[6]*y+e[10]*z+e[14]
    }
    if(offsets)for(let j=base*2,end=j+g.attributes.position.count*2;j<end;j+=2){
      offsets[j]=e[12]
      offsets[j+1]=e[14]
    }
    for(const [key,a] of layout){
      if(key==='position')continue
      const input=g.attributes[key].array,output=target.attributes[key].array
      if(key!=='normal'){output.set(input,base*a.itemSize);continue}
      const n=normalMatrix.getNormalMatrix(matrix).elements
      for(let i=0,j=base*3;i<input.length;i+=3,j+=3){
        const x=input[i],y=input[i+1],z=input[i+2]
        const u=n[0]*x+n[3]*y+n[6]*z,v=n[1]*x+n[4]*y+n[7]*z,w=n[2]*x+n[5]*y+n[8]*z
        const scale=1/(Math.sqrt(u*u+v*v+w*w)||1)
        output[j]=u*scale
        output[j+1]=v*scale
        output[j+2]=w*scale
      }
    }
    for(let i=0;i<g.index.count;i++)indices[start++]=g.index.array[i]+base
    base+=g.attributes.position.count
  }
  return target
}
