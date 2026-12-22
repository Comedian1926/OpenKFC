import test from 'node:test'
import assert from 'node:assert/strict'
import {cityModels} from './city-models.mjs'
import {Scene,Vector3,TextureLoader,Texture} from 'three'
import {addresses,postLook} from '../src/market/cityLibrary.js'
import {residents} from '../src/market/residents.js'
import {citizenFactory} from '../src/market/residentPool.js'

test('quest, street, visitors and grain crews use independent library rigs',async t=>{
  t.mock.method(TextureLoader.prototype,'load',()=>new Texture())
  const quest=await cityModels(false)
  assert.deepEqual([...quest.keys()].sort(),['巡城刀手','药铺伙计'].sort())
  const library=await cityModels()
  const {scene,animations}=library.get('药铺伙计')
  const factory=citizenFactory(scene,animations,library)
  for(const id of ['clerk','watchman']){
    const {root}=factory.make('摊主',0,'man',0,0,postLook(id))
    assert.equal(root.userData.library,postLook(id))
  }
  for(const role of ['接粮脚夫','推车脚夫','交割脚夫','验斛人']){
    const {root}=factory.make(role,0,'man',0)
    assert.ok(library.has(root.userData.library))
  }
  for(const low of [true,false]){
    const update=residents(new Scene(),scene,animations,library,low,null,addresses)
    assert.equal(update.roots.length,low?84:96)
    assert.ok(update.roots.every(root=>root.userData.kind!=='child'&&!root.userData.companion))
    const hips=new Set()
    for(const root of update.roots){
      if('requestedLibrary' in root.userData&&!root.userData.requestedLibrary){
        assert.equal(root.visible,false)
        assert.equal(root.userData.library,undefined)
        assert.equal(root.children.length,0)
        continue
      }
      const hip=root.getObjectByName('Hip')
      assert.ok(hip&&!hips.has(hip),root.name)
      hips.add(hip)
      const asset=library.get(root.userData.library)
      assert.ok(asset,root.name)
      assert.equal(root.getObjectByProperty('isSkinnedMesh',true).material,asset.scene.getObjectByProperty('isSkinnedMesh',true).material)
    }
    let time=0
    for(const [x,z] of [[10,19],[-20,-22],[28,21],[43,-34],[4,37],[-59,-48],[-31,17]]){
      const viewer=new Vector3(x,0,z)
      for(let i=0;i<20;i++)update(time+=1/30,viewer)
      for(const root of update.roots)if(root.visible){
        root.updateMatrixWorld(true)
        assert.ok(root.getObjectByName('Head').matrixWorld.elements.every(Number.isFinite))
      }
    }
  }
})
