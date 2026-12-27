import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,Group,MeshStandardMaterial,MeshStandardNodeMaterial,Float32BufferAttribute,BufferGeometry} from 'three/webgpu'
import {streetCloth,retireRigidWind,fabricSurfaces} from '../src/windCloth.js'

function mesh(length){
  const geometry=new BufferGeometry()
  geometry.setAttribute('windBind',new Float32BufferAttribute([0,0,0,0,.75,length,0,0],4))
  return new Mesh(geometry,new MeshStandardMaterial())
}
function nodes(t){
  globalThis.__BLADE_NODE_SURFACES__=true
  t.after(()=>delete globalThis.__BLADE_NODE_SURFACES__)
}

test('node path skips pendulum conversion while retaining weighted fabric and shared users',t=>{
  nodes(t)
  const a=mesh(-2),b=new Mesh(a.geometry,a.material),c=mesh(1)
  c.material=a.material
  const root=new Group().add(a,b,c),original=a.geometry.attributes.windBind
  streetCloth(root)
  assert.equal(a.geometry.attributes.windBind,original)
  assert.equal(a.material,b.material)
  assert.ok(fabricSurfaces.has(c.material))
  assert.ok(c.geometry.attributes.windBind.isFloat16BufferAttribute)
  let count=0
  retireRigidWind(root,o=>{
    if(!o.isMesh)return
    assert.ok(o.geometry.attributes.windBind)
    count++
    o.material=new MeshStandardNodeMaterial()
  })
  assert.equal(count,3)
  assert.equal(a.geometry.attributes.windBind,undefined)
  assert.equal(c.geometry.attributes.windBind.getX(1),.75)
})

test('a custom vertex consumer protects the whole shared dictionary',t=>{
  nodes(t)
  const a=mesh(-2),b=mesh(-2)
  b.geometry.attributes=a.geometry.attributes
  const root=new Group().add(a,b)
  streetCloth(root)
  retireRigidWind(root,o=>{
    if(!o.isMesh)return
    o.material=new MeshStandardNodeMaterial()
    if(o===b)o.material.positionNode={}
  })
  assert.ok(a.geometry.attributes.windBind)
})

test('authoring keeps the legacy pendulum data',()=>{
  const a=mesh(-2)
  streetCloth(a)
  retireRigidWind(a,()=>{})
  assert.ok(a.geometry.attributes.windBind.isFloat16BufferAttribute)
  assert.equal(a.geometry.attributes.windBind.getY(1),-2)
})
