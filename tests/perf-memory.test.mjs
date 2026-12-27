import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferGeometry,Float32BufferAttribute,Group,Mesh,DynamicDrawUsage} from 'three'
import {fixedLayout} from '../src/capital/fixedLayout.js'
import {finishCityStreams} from '../src/capital/staticStreams.js'

function block(n=256){
  const g=new BufferGeometry()
  const points=new Float32Array(n*3),uv=new Float32Array(n*2).fill(.12345)
  for(let i=0;i<n;i++)points[3*i]=i%2?1:-1
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setAttribute('normal',new Float32BufferAttribute(points,3))
  g.setAttribute('color',new Float32BufferAttribute(points.fill(.6),3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  return new Mesh(g)
}
function fixed(...meshes){
  const group=new Group()
  group.add(...meshes)
  fixedLayout(group)
  return group
}

test('fixed blocks share identical backing arrays but retain independent attributes and transforms',()=>{
  const first=block(),second=block(),a=first.geometry.attributes,b=second.geometry.attributes
  const scene=new Group().add(fixed(first),fixed(second))
  finishCityStreams(scene)
  for(const key of ['uv','color','normal']){
    assert.notEqual(a[key],b[key])
    assert.equal(a[key].array,b[key].array)
  }
  assert.notEqual(a.position.array,b.position.array)
  const third=block()
  finishCityStreams(fixed(third))
  assert.notEqual(third.geometry.attributes.uv.array,a.uv.array)
})

test('signed zero, dynamic UVs, instance layers and moving cloth do not alias',()=>{
  const [a,b,c,d,e]=Array.from({length:5},()=>block())
  for(const mesh of [a,b,c,d,e])mesh.geometry.attributes.uv.array[7]=0
  b.geometry.attributes.uv.array[7]=-0
  c.geometry.attributes.uv.setUsage(DynamicDrawUsage)
  d.geometry.setAttribute('windBind',new Float32BufferAttribute(new Float32Array(1024),4))
  const layer=new Group().add(e)
  fixedLayout(layer,true)
  finishCityStreams(new Group().add(fixed(a,b,c,d),layer))
  assert.equal(new Set([a,b,c,d,e].map(m=>m.geometry.attributes.uv.array)).size,5)
})

test('only large fixed blocks with exact axis normals use the byte layout',()=>{
  const a=block(12001),b=block(12001),c=block(12000)
  b.geometry.attributes.normal.array[35999]=.5
  finishCityStreams(fixed(a,b,c))
  const n=a.geometry.attributes.normal
  assert.ok(n.array instanceof Int8Array)
  for(let i=0;i<n.count;i++){
    assert.equal(n.getX(i),i%2?1:-1)
    assert.equal(n.getY(i),0)
    assert.equal(n.getZ(i),0)
  }
  assert.ok(b.geometry.attributes.normal.array instanceof Int16Array)
  assert.ok(c.geometry.attributes.normal.array instanceof Int16Array)
})
