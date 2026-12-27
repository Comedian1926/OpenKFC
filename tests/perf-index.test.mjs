import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {boundPasses} from '../src/capital/passBounds.js'
import {viewStats} from '../src/capital/viewIndex.js'

test('clipped index lists grow for a wider view, recover after a turn and respect the pool cap',()=>{
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,-8,.5,0,-8,0,1,-8,8,0,-8,9,0,-8,8,1,-8],3))
  g.setIndex(Array.from({length:6*1440},(_,i)=>i%3+(i<1440?0:3)))
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial()),original=g.index
  boundPasses(mesh)
  const camera=new T.PerspectiveCamera(48,1,.1,100)
  const renderer={info:{frame:0}}
  function draw(fov,expected){
    renderer.info.frame++
    camera.fov=fov
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    mesh.onBeforeRender(renderer,null,camera,g,mesh.material)
    assert.equal(g.drawRange.count,expected)
    const {start,count}=g.drawRange
    assert.deepEqual(g.index.array.slice(start,start+count),original.array.slice(0,expected))
    assert.ok(g.index.count>=start+count)
    mesh.onAfterRender(renderer,null,camera,g)
    assert.equal(g.index,original)
  }
  draw(48,1440)
  assert.ok(viewStats(renderer).bytes<=8192*2)
  draw(120,8640)
  draw(48,1440)
  const stats=viewStats(renderer)
  assert.equal(stats.fallbacks,0)
  assert.ok(stats.bytes<=stats.limit)
})
