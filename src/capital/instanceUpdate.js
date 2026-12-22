import {addressKey} from './trades.js'
import {flushInstances,reserveInstances} from './instanceRoom.js'

// streamWards owns these arrays and writes each slot at most once, in order.
// Until a slot is overwritten it is its own previous-publication snapshot.
// Other publishers may edit slots arbitrarily and still need publishWard.
const packing=Symbol('ward packing')

// Match publishWard's numeric equality while preserving the exact stored
// sign of zero. The GPU version never advanced for a sign-only change.
function changed(array,i,value){
  const next=Math.fround(value),old=array[i]
  if(old!==next)return true
  if(!Object.is(old,next))array[i]=next
  return false
}

function differs(array,offset,values){
  for(let k=0;k<16;k++){
    if(changed(array,offset+k,values[k]))return true
  }
  return false
}

export function appendWard(mesh,matrix,color){
  reserveInstances(mesh)
  const i=mesh.count
  const state=mesh[packing]??={
    count:0,matrices:null,colors:null,matrixData:null,colorData:null,moved:false,painted:false
  }
  const attr=mesh.instanceMatrix
  if(state.moved||attr!==state.matrices||i>=state.count||differs(attr.array,i*16,matrix.elements)){
    mesh.setMatrixAt(i,matrix)
    state.moved=true
  }
  if(color){
    const tint=mesh.instanceColor,a=tint?.array,k=i*3
    if(state.painted||!a||tint!==state.colors||i>=state.count||
       changed(a,k,color.r)||changed(a,k+1,color.g)||changed(a,k+2,color.b)){
      mesh.setColorAt(i,color)
      state.painted=true
    }
  }
  mesh.count++
}

export function publishAppended(mesh){
  const state=mesh[packing]
  const {instanceMatrix:matrices,instanceColor:colors}=mesh
  const moved=state.moved||state.count!==mesh.count||state.matrices!==matrices||state.matrixData!==matrices.array
  if(!moved&&!state.painted&&state.colors===colors&&state.colorData===colors?.array)return false
  flushInstances(mesh)
  if(moved)mesh.computeBoundingSphere()
  state.count=mesh.count
  state.matrices=matrices
  state.colors=colors
  state.matrixData=matrices.array
  state.colorData=colors?.array
  state.moved=state.painted=false
  return true
}

// The surveyed ground is static across LOD and season changes. Bound storage
// to 40/80 KiB per stream, independent of travel distance. A hash collision
// replaces the slot only after checking the original (unrounded) coordinates.
export function contactPlanes(low,datum){
  const slots=low?1024:2048
  const data=new Float64Array(5*slots).fill(NaN)
  const plane={y:0,dx:0,dz:0}
  // Callers take the three numbers immediately, never retain this scratch object.
  return (x,z)=>{
    const k=5*(addressKey(x,z)&(slots-1))
    if(data[k]!==x||data[k+1]!==z){
      data[k]=x
      data[k+1]=z
      data[k+2]=datum(x,z)
      data[k+3]=(datum(x+2,z)-datum(x-2,z))*.25
      data[k+4]=(datum(x,z+2)-datum(x,z-2))*.25
    }
    plane.y=data[k+2]
    plane.dx=data[k+3]
    plane.dz=data[k+4]
    return plane
  }
}
