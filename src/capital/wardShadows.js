import {BufferGeometry,DoubleSide,Float32BufferAttribute,Mesh,MeshBasicMaterial} from 'three'
import {shells} from './p8-assets/shells.js'

// The sun sees this layer before the first network response. Both the eye
// and the reflection keep their usual masks. Only retain nearby pages.
export const wardShadowLayer=7
function decode(code){
  const bytes=Uint8Array.from(atob(code),s=>s.charCodeAt(0))
  const data=new DataView(bytes.buffer)
  const n=data.getUint16(0,true)*3
  const xyz=new Float32Array(n),indices=[]
  for(let k=0;k<n;k++)xyz[k]=data.getInt16(2+2*k,true)/32
  for(let k=2+n*2;k<bytes.length;k+=2)indices.push(data.getUint16(k,true))
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(xyz,3))
  geometry.setIndex(indices)
  return geometry
}

export function wardShadows(root){
  const active=new Map(),material=new MeshBasicMaterial({side:DoubleSide})
  return p=>{
    for(const page of shells){
      const [i,j,code]=page,mesh=active.get(page)
      const dx=Math.max(0,Math.abs(p.x-i*144-72)-72)
      const dz=Math.max(0,Math.abs(p.z-j*144-72)-72)
      if(dx*dx+dz*dz>112**2){
        if(mesh){
          root.remove(mesh)
          mesh.geometry.dispose()
          active.delete(page)
        }
      }else if(!mesh){
        const caster=new Mesh(decode(code),material)
        caster.position.set(i*144,0,j*144)
        caster.layers.set(wardShadowLayer)
        caster.castShadow=true
        caster.name='坊巷·檐影'
        root.add(caster)
        active.set(page,caster)
      }
    }
  }
}
