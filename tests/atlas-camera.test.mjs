import test from 'node:test'
import assert from 'node:assert/strict'
import {atlasCamera} from '../src/game/atlasCamera.js'
import {atlasCategories,categoryOf,toggleCategory} from '../src/game/atlasCategories.js'
import {destinations} from '../src/layout.js'

test('every destination belongs to one category and each category has its own color',()=>{
  const places=atlasCategories.flatMap(group=>group.places).sort((a,b)=>a-b)
  assert.deepEqual(places,[...destinations.keys()])
  assert.equal(new Set(atlasCategories.map(group=>group.color)).size,atlasCategories.length)
  for(const group of atlasCategories){
    for(const id of group.places) assert.equal(categoryOf.get(id),group)
  }
})

test('category switches combine independently and can clear or restore the whole map',()=>{
  const full=new Set(atlasCategories)
  const [,shops,,water]=atlasCategories
  const withoutShops=toggleCategory(full,shops)
  assert.equal(withoutShops.has(shops),false)
  assert.equal(withoutShops.size,full.size-1)
  assert.deepEqual(toggleCategory(withoutShops,shops),full)
  const empty=toggleCategory(full,null)
  assert.equal(empty.size,0)
  const pair=toggleCategory(toggleCategory(empty,shops),water)
  assert.deepEqual(pair,new Set([shops,water]))
  assert.deepEqual(toggleCategory(pair,shops),new Set([water]))
  assert.deepEqual(toggleCategory(pair,null),full)
  assert.deepEqual(toggleCategory(empty,null),full)
})

function create(){
  const camera=atlasCamera({left:-5200,right:5200,top:-5900,bottom:4500})
  camera.resize(1280,720)
  camera.locate({x:-190,z:86})
  return camera
}
function check(actual,want){
  actual.forEach((n,i)=>assert.ok(Math.abs(n-want[i])<1e-6,n+' vs '+want[i]))
}
test('wheel zoom preserves any point under the cursor, including at the zoom limit',()=>{
  const camera=create(),anchor=camera.project(-20,-17.5)
  for(const factor of [1.5,1.15,40,.35,.72]){
    camera.move(factor,...anchor)
    check(camera.project(-20,-17.5),anchor)
  }
})
test('pinching about a moving midpoint can pan and zoom simultaneously',()=>{
  const camera=create(),start=camera.scale
  camera.move(2,450,400,470,420)
  check(camera.project(-190,86),[850,340])
  camera.move(.5,470,420,450,400)
  assert.equal(camera.scale,start)
  check(camera.project(-190,86),[640,360])
})
test('panning is bounded, and both overview and home work after resize',()=>{
  const camera=create()
  camera.move(1,0,0,1e6,-1e6)
  assert.deepEqual(camera.center,{x:-5200,z:4500})
  camera.resize(390,844)
  camera.overview()
  check(camera.project(0,-700),[195,422])
  assert.ok(camera.project(-5000,-5700).every(n=>n>0))
  camera.locate({x:3315.7,z:-18})
  check(camera.project(3315.7,-18),[195,422])
})
