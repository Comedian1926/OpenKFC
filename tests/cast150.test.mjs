import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Scene,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readRig} from '../scripts/character-glb.mjs'
import {allStreetCasts,streetResidents,faceResidents,streetModel} from '../src/cast150/streetResidents.js'
import {createTravel} from '../src/travel.js'
import {readdir} from 'node:fs/promises'

test('all 149 non-player characters load, animate and release across the city',async t=>{
  t.mock.method(GLTFLoader.prototype,'loadAsync',url=>readRig(new URL(url)))
  const travel=createTravel([]),camera=new PerspectiveCamera(54,16/9,.06,2400)
  const scene=new Scene(),seen=new Set(['主角.glb'])
  for(const cast of allStreetCasts){
    const group=streetResidents(scene,travel.worldHeight,cast)
    faceResidents(travel,camera,cast)
    const p=travel.state.p
    await group.ready()
    assert.ok(group.count>0,cast)
    const roots=scene.children[0].children.filter(o=>o.name)
    assert.equal(roots.length,group.count)
    const start=roots.map(o=>o.position.clone())
    const peak=roots.map(()=>0)
    // The flag bearer stands guard for 14 seconds before moving.
    for(let frame=0;frame<(['guards','market','brocade'].includes(cast)?400:200);frame++){
      group.update(p,1/20)
      roots.forEach((root,i)=>{peak[i]=Math.max(peak[i],root.position.distanceTo(start[i]))})
    }
    scene.updateMatrixWorld(true)
    for(const [i,root] of roots.entries()){
      const file=root.name+'.glb'
      assert.ok(!seen.has(file),file)
      assert.ok(decodeURI(streetModel(root.name).url.pathname).endsWith('/'+file),file)
      seen.add(file)
      assert.ok(root.getObjectByName('Head').matrixWorld.elements.every(Number.isFinite),file)
      assert.ok(peak[i]>.01,file)
    }
    group.update(new Vector3(4000,0,4000),.05)
    assert.equal(scene.children.length,0)
    assert.equal(group.count,0)
  }
  assert.equal(seen.size,150)
  assert.deepEqual(seen,new Set(await readdir(new URL('../src/market/library/',import.meta.url))))
})
