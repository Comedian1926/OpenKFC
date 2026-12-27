import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera,BoxGeometry,MeshLambertNodeMaterial,InstancedMesh,Matrix4,Group,InstancedBufferAttribute} from 'three/webgpu'
import {citySubmissions} from '../src/gpu/submissions.js'

function batch(skyline=true){
  const scene=new Scene(),group=new Group(),camera=new PerspectiveCamera(65,1,.1,250)
  const g=new BoxGeometry(),m=new MeshLambertNodeMaterial(),o=new InstancedMesh(g,m,32)
  if(skyline){
    o.userData.skylineBatch=true
    o.frustumCulled=false
    g.setAttribute('houseType',new InstancedBufferAttribute(Uint8Array.from({length:o.count},(_,i)=>i),1))
  }else group.name='两坊院门'
  scene.add(group)
  group.add(o)
  const place=(i,z)=>o.setMatrixAt(i,new Matrix4().makeTranslation(0,0,z))
  for(let i=0;i<o.count;i++)place(i,i===2?-40:40)
  o.instanceMatrix.needsUpdate=true
  const draws=[]
  const renderer={setRenderObjectFunction(fn){this.dispatch=fn},renderObject(mesh){draws.push(mesh.count)}}
  const stats=citySubmissions(renderer,scene)
  function draw(yaw=0){
    camera.rotation.y=yaw
    camera.updateMatrixWorld()
    renderer.dispatch(o,scene,camera,g,m,null)
    assert.equal(o.count,32)
  }
  return {o,draw,place,draws,stats,renderer,scene}
}

test('skyline trims only the hidden suffix and retests after a turn and repack',()=>{
  const {o,draw,place,draws,stats}=batch()
  const ids=o.geometry.attributes.houseType.array.slice()
  const matrices=o.instanceMatrix.array.slice()
  draw()
  draw()
  draw(Math.PI)
  assert.deepEqual(draws,[3,3,32])
  assert.deepEqual(o.geometry.attributes.houseType.array,ids)
  assert.deepEqual(o.instanceMatrix.array,matrices)
  place(2,40)
  o.instanceMatrix.needsUpdate=true
  draw()
  assert.equal(stats.skipped,1)
  assert.equal(stats.trimmed,90)
  place(29,-80)
  o.instanceMatrix.needsUpdate=true
  draw()
  assert.deepEqual(draws,[3,3,32,30])
})

test('native gate trim restores count after failure and leaves animated or shadow passes untouched',()=>{
  const {o,draw,draws,renderer,scene}=batch(false)
  draw()
  o.material.positionNode={}
  draw()
  o.material.positionNode=null
  scene.overrideMaterial={}
  draw()
  scene.overrideMaterial=null
  assert.deepEqual(draws,[3,32,32])
  renderer.renderObject=mesh=>{assert.equal(mesh.count,3);throw Error('test abort')}
  assert.throws(draw,/test abort/)
  assert.equal(o.count,32)
})

test('other native batches and a gate with culling disabled retain the complete list',()=>{
  const {o,draw,draws}=batch(false)
  o.frustumCulled=false
  draw()
  o.frustumCulled=true
  o.parent.name='other'
  draw()
  assert.deepEqual(draws,[32,32])
})
