import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {MeshoptSimplifier as simplify} from 'meshoptimizer/simplifier'

const stations=new WeakMap(),samples=16,tau=2*Math.PI
const vector=(...xyz)=>new T.Vector3(...xyz)
const position=o=>o.getWorldPosition(vector())
const rotation=o=>o.getWorldQuaternion(new T.Quaternion())

// Keep the scene serialisable and immediately usable for collision and
// offline probes. Only the oar owns the pending seats and their last beat.
export function crewStation(oar,{hip,side=0,pose,count=1,spacing=0,delay=0}){
  const station={oar,hip,side,pose,count,spacing,delay,time:0}
  if(!stations.has(oar))stations.set(oar,[])
  stations.get(oar).push(station)
  return t=>{
    station.time=t
    station.animate?.(t)
  }
}

// Retain the library's UVs, skin weights, normals and hat colours. Compact
// only the selected vertices before sampling, never mutate the source GLB.
function compact(source,limit){
  const {position:p,uv,normal:n}=source.attributes
  const attrs=new Float32Array(p.count*5)
  for(let i=0;i<p.count;i++){
    const j=i*5
    if(uv){attrs[j]=uv.getX(i);attrs[j+1]=uv.getY(i)}
    attrs[j+2]=n.getX(i);attrs[j+3]=n.getY(i);attrs[j+4]=n.getZ(i)
  }
  const [indices]=simplify.simplifyWithAttributes(Uint32Array.from(source.index.array),p.array,3,
    attrs,5,[.03,.03,.004,.004,.004],null,limit*3,1,['Permissive','Prune'])
  const [remap,size]=simplify.compactMesh(indices)
  const geometry=new T.BufferGeometry()
  geometry.setIndex(new T.Uint16BufferAttribute(indices,1))
  for(const [name,a] of Object.entries(source.attributes)){
    const b=new T.BufferAttribute(new a.array.constructor(size*a.itemSize),a.itemSize,a.normalized)
    for(let i=0;i<remap.length;i++)if(remap[i]<size)b.copyAt(remap[i],a,i)
    geometry.setAttribute(name,b)
  }
  return geometry
}

// Solve in metres in a detached clone, with the hip at the origin. The
// hand joint is at the wrist, so extend the second link to the palm.
function solve(upper,lower,end,target,pole,palm=0){
  const a=position(upper),b=position(lower),c=position(end)
  const axis=target.clone().sub(a),distance=axis.length()
  axis.normalize()
  const u=a.distanceTo(b),v=b.distanceTo(c)+palm
  const stretch=Math.max(1,distance/(u+v))
  const along=(distance**2+(u*u-v*v)*stretch**2)/(2*distance)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const bend=a.clone().addScaledVector(axis,along)
    .addScaledVector(pole,Math.sqrt(Math.max(0,(u*stretch)**2-along**2)))
  function aim(joint,child,from,to){
    const q=rotation(joint.parent).invert()
    const before=child.position.clone().normalize().applyQuaternion(joint.quaternion)
    const after=to.clone().sub(from).normalize().applyQuaternion(q)
    joint.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(before,after))
  }
  aim(upper,lower,a,bend)
  lower.position.multiplyScalar(stretch)
  aim(lower,end,bend,target)
  end.position.multiplyScalar((v*stretch-palm)/(v-palm))
}

function poseRig(root,side,{grip,low,lean,sway=0}){
  const joint=name=>root.getObjectByName(name)
  root.scale.setScalar(1.72)
  root.rotation.y=side?0:-Math.PI/2
  root.position.sub(position(joint('Hip')))
  const waist=joint('Waist')
  const turn=new T.Quaternion().setFromEuler(side?new T.Euler(0,0,lean):new T.Euler(lean,.112*sway,-.115*sway))
  waist.quaternion.copy(rotation(waist.parent).invert().multiply(turn).multiply(rotation(waist)))
  for(const sign of [-1,1]){
    const limb=name=>joint((sign===1?'R_':'L_')+name)
    const foot=limb('Foot'),flat=rotation(foot)
    const ankle=side?vector(.53,-.514,sign*.137):vector(-sign*.268,-.682,-.009)
    solve(limb('Thigh'),limb('Calf'),foot,ankle,side?vector(1,1,0):vector(-sign*.8,0,.66))
    foot.quaternion.copy(rotation(foot.parent).invert().multiply(flat))
    const pole=side?vector(-.71,-.73,sign*.59):vector(-sign*.51,-1,-.22)
    solve(limb('Upperarm'),limb('Forearm'),limb('Hand'),sign===(side||-1)?low:grip,pole,.069)
  }
  root.updateMatrixWorld(true)
}

function sample(mesh){
  const {position:p,normal:n}=mesh.geometry.attributes
  const positions=p.clone(),normals=n.clone(),v=vector(),dir=new T.Vector4()
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i)
    dir.set(n.getX(i),n.getY(i),n.getZ(i),0)
    if(mesh.isSkinnedMesh){
      mesh.applyBoneTransform(i,v)
      mesh.applyBoneTransform(i,dir)
    }
    v.applyMatrix4(mesh.matrixWorld)
    positions.setXYZ(i,v.x,v.y,v.z)
    v.set(dir.x,dir.y,dir.z).transformDirection(mesh.matrixWorld)
    normals.setXYZ(i,v.x,v.y,v.z)
  }
  return {position:positions,normal:normals}
}

// Three shared cycles (standing, port and starboard), independent of the
// number of boats. Relative targets also work with WebGPU instance weights.
function cycle(source,parts,{side,pose}){
  const root=clone(source),rest=[]
  root.traverse(o=>{
    if(o.isBone)rest.push([o,o.position.clone(),o.quaternion.clone()])
  })
  const geometries=parts.map(({name,geometry})=>{
    root.getObjectByName(name).geometry=geometry
    const g=new T.BufferGeometry()
    g.boundingBox=new T.Box3()
    g.setIndex(geometry.index)
    for(const key of ['uv','color'])if(geometry.attributes[key])g.setAttribute(key,geometry.attributes[key])
    g.morphTargetsRelative=true
    g.morphAttributes={position:[],normal:[]}
    return g
  })
  for(let i=0;i<samples;i++){
    root.position.setScalar(0)
    for(const [bone,p,q] of rest){
      bone.position.copy(p)
      bone.quaternion.copy(q)
    }
    poseRig(root,side,pose(tau*i/samples))
    parts.forEach(({name},j)=>{
      const mesh=root.getObjectByName(name),g=geometries[j]
      const frame=sample(mesh)
      g.boundingBox.union(new T.Box3().setFromBufferAttribute(frame.position))
      for(const key of ['position','normal']){
        const a=frame[key]
        if(!i)g.setAttribute(key,a.clone())
        const base=g.attributes[key].array
        for(let k=0;k<base.length;k++)a.array[k]-=base[k]
        g.morphAttributes[key].push(a)
      }
    })
  }
  for(const g of geometries)g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
  return geometries
}

function attach(station,parts,geometries){
  const {oar,hip,count,spacing,delay}=station
  const meshes=parts.map(({material},i)=>{
    const g=geometries[i]
    const mesh=count===1?new T.Mesh(g,material):new T.InstancedMesh(g,material,count)
    mesh.name=(count===1?'汴河·艄公':'竞渡·桨手')+(i?'·头饰':'')
    mesh.userData.library='船夫'
    mesh.receiveShadow=true
    mesh.castShadow=oar.castShadow
    mesh.position.copy(hip)
    if(count>1){
      const m=new T.Matrix4()
      for(let j=0;j<count;j++)mesh.setMatrixAt(j,m.makeTranslation((j-(count-1)/2)*spacing,0,0))
    }
    oar.parent.add(mesh)
    return mesh
  })
  const weights=new Float32Array(samples),pose={morphTargetInfluences:weights}
  station.animate=t=>{
    for(let j=0;j<count;j++){
      const phase=((t+j*delay)%tau+tau)%tau*samples/tau
      const index=Math.floor(phase),fraction=phase-index
      weights.fill(0)
      weights[index]=1-fraction
      weights[(index+1)%samples]=fraction
      for(const mesh of meshes){
        if(count>1)mesh.setMorphAt(j,pose)
        else mesh.morphTargetInfluences=weights
      }
    }
    if(count>1)for(const mesh of meshes)mesh.morphTexture.needsUpdate=true
  }
  station.animate(station.time)
}

// Await after city construction, before lamplight and cityPass walk the scene.
export async function bindBoatCrew(scene,library){
  const source=library?.get('船夫')?.scene
  if(source?.userData.library!=='船夫')return 0
  await simplify.ready
  const seats=[]
  scene.traverse(o=>{
    for(const s of stations.get(o)??[])if(!s.animate)seats.push(s)
  })
  if(!seats.length)return 0
  const body=source.getObjectByProperty('isSkinnedMesh',true),hat=source.getObjectByName('船夫·头饰')
  if(body?.material.name!=='船夫'||!hat)return 0
  // The four Cai hulls leave fewer than 940 triangles per operator
  // (including the library headpiece) under the low-tier 11k limit.
  const parts=[body,hat].map(({name,geometry,material},i)=>({
    name,material,geometry:compact(geometry,i?116:816)
  }))
  const cycles=new Map()
  let count=0
  for(const seat of seats){
    if(!cycles.has(seat.side))cycles.set(seat.side,cycle(source,parts,seat))
    attach(seat,parts,cycles.get(seat.side))
    count+=seat.count
  }
  return count
}
