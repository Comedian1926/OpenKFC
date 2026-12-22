import {BufferAttribute,BufferGeometry,Float16BufferAttribute} from 'three'

// Qingshi trees 38–42 use 648 twig triangles followed by 6912 folded
// four-triangle blades. Keep the twig anchors and the branch mesh. Sample
// one blade in four and double its linear dimensions about its own centre.
export function middleLeaves(g){
  const {position,normal,color,uv}=g.attributes
  const source=g.index?.array,twigs=648*3,blades=6912
  if(source?.length!==twigs+blades*12||!uv.isFloat16BufferAttribute)return g
  const length=twigs+blades,xyz=new Float32Array(length*3)
  const normals=new Float32Array(length*3),colors=new Float32Array(length*3)
  const coords=new Uint16Array(length*2),indices=[]
  let at=0
  function copy(index,pivot=index){
    for(let j=0;j<3;j++){
      xyz[at*3+j]=2*position.array[index*3+j]-position.array[pivot*3+j]
      normals[at*3+j]=normal.array[index*3+j]
      colors[at*3+j]=color.array[index*3+j]
    }
    coords[at*2]=uv.array[index*2]
    coords[at*2+1]=uv.array[index*2+1]
    at++
  }
  for(let i=0;i<twigs;i++){
    indices.push(at)
    copy(source[i])
  }
  for(let i=0;i<blades;i+=4){
    const blade=i+(Math.imul(i/4,0x9e3779b1)>>>30)
    const begin=twigs+blade*12,centre=source[begin+2]
    indices.push(at,at+1,at+2,at,at+2,at+3)
    for(const j of [0,1,4,7])copy(source[begin+j],centre)
  }
  const out=new BufferGeometry()
  out.setAttribute('position',new BufferAttribute(xyz,3))
  out.setAttribute('normal',new BufferAttribute(normals,3))
  out.setAttribute('color',new BufferAttribute(colors,3))
  out.setAttribute('uv',new Float16BufferAttribute(coords,2))
  out.setIndex(indices)
  out.computeBoundingSphere()
  out.boundingSphere.radius+=.18
  return out
}

// The authored bark pack starts with nine roots and five thick trunk
// segments, followed by 208 branches. Reuse the outer rings, omitting
// internal end caps and retaining both UV seam vertices.
export function middleBark(g){
  if(g.index?.count!==5484*3)return g
  const src=g.index.array,indices=[],vertices=[],ids=new Map()
  function vertex(i){
    const id=src[i]
    if(!ids.has(id)){
      ids.set(id,vertices.length)
      vertices.push(id)
    }
    return ids.get(id)
  }
  let start=0
  for(const [count,sides,keep] of [[9,8,4],[5,13,7],[208,7,3]]){
    for(let part=0;part<count;part++){
      for(let i=0;i<keep;i++){
        const first=start+6*Math.round(i*sides/keep)
        const last=start+6*(Math.round((i+1)*sides/keep)-1)
        const a=vertex(first),b=vertex(last+1),c=vertex(last+2),d=vertex(first+5)
        indices.push(a,b,c,a,c,d)
      }
      start+=3*(4*sides-4)
    }
  }
  const out=new BufferGeometry()
  for(const [name,attr] of Object.entries(g.attributes)){
    const size=attr.itemSize,array=new attr.array.constructor(vertices.length*size)
    for(let i=0;i<vertices.length;i++)
      for(let j=0;j<size;j++)array[i*size+j]=attr.array[vertices[i]*size+j]
    out.setAttribute(name,new attr.constructor(array,size,attr.normalized))
  }
  out.setIndex(indices)
  out.computeBoundingSphere()
  return out
}
