import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {workshopLots} from '../src/workshops/addresses.js'
import {workshopImages} from '../src/workshops/textures.js'
import {workshopURL} from '../src/workshops/files.js'
import {workshopCollisions} from '../src/workshops/contacts.js'
import {workshopFrame} from '../src/loading/workshops.js'
import {readRig} from '../scripts/character-glb.mjs'
import {createMount} from '../src/mount.js'
import {nativeClip} from '../src/motion/library.js'

test('all 64 shops have collision, three levels of geometry and matching texture packs',()=>{
  assert.equal(new Set(workshopLots.map(lot=>lot.id)).size,64)
  const textures=new Set()
  for(const lot of workshopLots){
    assert.ok(workshopFrame(lot,workshopCollisions[lot.id]).contacts.length)
    assert.equal(lot.levels.length,3)
    for(const [i,names] of lot.levels.entries()){
      const bytes=gunzipSync(readFileSync(workshopURL(lot.id+'-'+i)))
      assert.equal(bytes.toString('ascii',0,4),'glTF')
      assert.equal(bytes.readUInt32LE(8),bytes.length)
      const doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
      assert.deepEqual(doc.materials.map(m=>m.name),names)
      for(const name of names)textures.add(name+'-'+i)
    }
  }
  for(const key of textures){
    const bytes=readFileSync(workshopURL(key))
    let size=12
    for(const i of workshopImages[key].keys()){
      const length=bytes.readUInt32LE(i*4)
      assert.ok(length>0,key)
      size+=length
    }
    assert.equal(size,bytes.length,key)
  }
})

test('the playable hero and horse retain the joints and clips used during travel',async()=>{
  const hero=await readRig(new URL('../src/market/library/主角.glb',import.meta.url))
  for(const key of ['idle','walk','run','swim','glide'])assert.ok(nativeClip(hero.animations,key))
  const horse=await readRig(new URL('../src/mount.glb',import.meta.url))
  const mount=createMount(horse.scene,hero.scene)
  for(const speed of [0,2,7,14]){
    const saddle=mount.pose(.04,speed,false,()=>0)
    const seat=mount.back.localToWorld(saddle.seat.clone())
    assert.ok(seat.y>1&&seat.y<2)
  }
})
