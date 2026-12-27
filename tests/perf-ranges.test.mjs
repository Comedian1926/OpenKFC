import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {boundPasses,viewSelections,cachedRuns} from '../src/capital/passBounds.js'
import {fineBounds} from '../src/capital/runBounds.js'

// Each vertical panel has its own 48-triangle range. The last can be
// incomplete to exercise the end of the actual source buffer.
function panels(xs,tail=48,name='街铺·灰泥'){
  const g=new T.BufferGeometry(),coords=[],indices=[]
  for(const [i,x] of xs.entries()){
    coords.push(x-.2,-.4,-5,x+.2,-.4,-5,x,.4,-5)
    for(let j=0;j<(i===xs.length-1?tail:48);j++)indices.push(i*3,i*3+1,i*3+2)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  g.setIndex(indices)
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({name}))
  mesh.castShadow=true
  boundPasses(mesh)
  return mesh
}

function draw(mesh,camera,renderer=null){
  const g=mesh.geometry,index=g.index
  camera.updateMatrixWorld()
  mesh.onBeforeRender(renderer,null,camera,g,mesh.material)
  const range={...g.drawRange}
  mesh.onAfterRender(renderer,null,camera,g)
  assert.equal(g.index,index)
  assert.deepEqual(g.drawRange,{start:0,count:Infinity})
  return range
}

test('small architectural draws clip only their ends and track each turn without changing depth hooks',()=>{
  const mesh=panels([-8,-7,-1,7,1,8],17),g=mesh.geometry
  const camera=new T.PerspectiveCamera(60,1,.1,100)
  assert.equal(mesh.onBeforeShadow,T.Object3D.prototype.onBeforeShadow)
  assert.deepEqual(draw(mesh,camera),{start:288,count:432})
  camera.position.x=8
  assert.deepEqual(draw(mesh,camera),{start:432,count:339})
  camera.rotation.y=Math.PI
  assert.equal(draw(mesh,camera).count,0)
  camera.rotation.y=0
  camera.position.x=0
  assert.deepEqual(draw(mesh,camera),{start:288,count:432})
  // Alter the vertex buffer, then the topology without replacing the arrays.
  const p=g.attributes.position
  for(let j=0;j<3;j++)p.setX(j,j*.1)
  p.needsUpdate=true
  assert.equal(draw(mesh,camera).start,0)
  g.index.array.fill(3,0,144)
  g.index.needsUpdate=true
  assert.equal(draw(mesh,camera).start,288)
})

test('fine fallback reuses the coarse pass data and retains a partial tail',()=>{
  const mesh=panels([...Array(18).fill(8),0],17),g=mesh.geometry
  const camera=new T.PerspectiveCamera(60,1,.1,100)
  const renderer={cityOptions:{noViewIndex:true}}
  assert.deepEqual(draw(mesh,camera,renderer),{start:18*144,count:51})
  assert.equal(cachedRuns(g).fine,fineBounds(g.index,g.attributes.position))
  const sun=new T.OrthographicCamera(-3,3,3,-3,.1,100)
  mesh.onBeforeShadow(null,mesh,camera,sun,g,{})
  assert.deepEqual(g.drawRange,{start:16*144,count:339})
  mesh.onAfterShadow(null,mesh,camera,sun,g)
  assert.equal(g.drawRange.count,Infinity)
})

test('unrelated and moving panels stay on their original paths',()=>{
  const camera=new T.PerspectiveCamera(60,1,.1,100)
  assert.equal(viewSelections.has(panels([8,9],48,'枝叶·冠层')),false)
  assert.equal(viewSelections.has(panels([8,9],47)),false)
  const mesh=panels([8,9])
  mesh.material.positionNode={}
  assert.equal(draw(mesh,camera).count,Infinity)
})

test('sweep the baked core wood at 15 degree steps and verify each discarded triangle',async t=>{
  const {readFile}=await import('node:fs/promises')
  const {gunzipSync}=await import('node:zlib')
  const {MeshoptDecoder}=await import('meshoptimizer/decoder')
  const {decodeStream}=await import('../src/loading/buildingStreams.js')
  await MeshoptDecoder.ready
  const data=gunzipSync(await readFile(new URL('../src/architecture/core-shells.bin',import.meta.url)))
  const offset=8+data.readUInt32LE(4)
  const entries=JSON.parse(data.subarray(8,offset))
  const camera=new T.PerspectiveCamera(60,16/9,.1,1000)
  const vp=new T.Matrix4(),planes=new T.Frustum(),v=new T.Vector3()
  const material=new T.MeshStandardMaterial({name:'木作·榆木'})
  let panels=0,views=0,before=0,after=0
  for(const [, [,items]] of entries)for(const {attrs,indices,slot} of items){
    if(slot!=='wood'||indices.index[1]<288||indices.index[1]>=2304||attrs.windBind||attrs.drop)continue
    const g=new T.BufferGeometry(),p=new T.BufferAttribute(decodeStream(data,offset,attrs.position),3)
    g.setAttribute('position',p)
    g.setIndex(new T.BufferAttribute(decodeStream(data,offset,indices.index),1))
    g.computeBoundingSphere()
    g.computeBoundingBox()
    const {center,radius}=g.boundingSphere
    const mesh=new T.Mesh(g,material)
    boundPasses(mesh)
    panels++
    for(let angle=0;angle<360;angle+=15){
      camera.position.set(center.x,center.y,center.z+radius*1.25)
      camera.rotation.y=angle*Math.PI/180
      camera.updateMatrixWorld()
      planes.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      if(!planes.intersectsSphere(g.boundingSphere)||!planes.intersectsBox(g.boundingBox))continue
      const {start,count}=draw(mesh,camera)
      views++
      before+=g.index.count/3
      after+=count/3
      for(let i=0;i<g.index.count;i+=3){
        if(i>=start&&i<start+count)continue
        assert.ok(planes.planes.some(plane=>[i,i+1,i+2].every(j=>
          plane.distanceToPoint(v.fromBufferAttribute(p,g.index.getX(j)))<0)))
      }
    }
  }
  assert.ok(after>0&&after<before)
  t.diagnostic(JSON.stringify({panels,views,before,after}))
})
