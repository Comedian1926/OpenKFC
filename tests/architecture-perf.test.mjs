import test from 'node:test'
import assert from 'node:assert/strict'
import {gzipSync,gunzipSync} from 'node:zlib'
import {BufferGeometry,Float32BufferAttribute,Mesh,MeshStandardNodeMaterial,PerspectiveCamera} from 'three/webgpu'
import {packDistricts} from '../scripts/pack-districts.mjs'
import {expand} from '../src/loading/archive.js'
import {readBuildings} from '../src/architecture/buildingArchive.js'
import {palaceData} from '../src/architecture/palaceArchive.js'
import {boundTimber,viewSelections} from '../src/capital/passBounds.js'
import {finishCityStreams} from '../src/capital/staticStreams.js'

function archive(magic,layout,body){
  const header=Buffer.alloc(8),json=Buffer.from(JSON.stringify(layout))
  header.write(magic)
  header.writeUInt32LE(json.length,4)
  return gzipSync(Buffer.concat([header,json,Buffer.from(body)]))
}

test('palace loads shared pages once and only the requested detail supplement',async t=>{
  const page=i=>({parts:[{attrs:{position:[[3,3,i,1]]},index:[-2,3,i+1,1]}]})
  const file=archive('KFP1',{low:{pages:[page(0),page(2)]},high:{pages:[page(2),page(4)]}},'aabbcc')
  const packs=packDistricts(file,true)
  const paths={common:'common',low:'low',high:'high'}
  const requests=[]
  t.mock.method(globalThis,'fetch',async url=>{
    requests.push(url)
    return new Response(packs[url]??file)
  })
  for(const low of [true,false]){
    const input=await palaceData(paths,low)
    assert.deepEqual(requests.splice(0),['common',low?'low':'high'])
    assert.deepEqual([...input.pages.keys()],[2,low?0:4])
    for(const [i,p] of input.pages)assert.equal(gunzipSync(p.bytes).toString(),'aabbcc'.slice(i,i+2))
    assert.equal(Buffer.from(input.raw).toString('ascii',0,4),'KFP1')
  }
  assert.deepEqual(Buffer.from(await palaceData('dev',true)),file)
  await assert.rejects(palaceData({...paths,low:'common'},true),/Invalid palace/)
})

test('core pages preserve offsets and reject inconsistent shell spans',async()=>{
  const items=[{attrs:{position:[3,3,0,4]},indices:{index:[-2,3,4,2]}}]
  const input=archive('KFB2',[['test',['a',items,[]]]],'abcdef')
  const packed=await expand(new Response(packDistricts(input)))
  assert.equal(gunzipSync(packed.pages.get(0).bytes).toString(),'abcdef')
  assert.equal((await readBuildings(packed)).size,1)
  packed.pages.get(0).length++
  await assert.rejects(readBuildings(packed),/Invalid shell page/)
})

function timber(){
  const g=new BufferGeometry(),m=new MeshStandardNodeMaterial()
  m.name='木作·榆木'
  g.setAttribute('position',new Float32BufferAttribute([-1,0,-5,1,0,-5,0,1,-5,100,0,-5,101,0,-5,100,1,-5],3))
  g.setAttribute('windBind',new Float32BufferAttribute(new Float32Array(24),4))
  g.setIndex(Array.from({length:6*192*3},(_,i)=>i%3+(i<576||i>=5*576?3:0)))
  const mesh=new Mesh(g,m)
  mesh.castShadow=true
  return mesh
}

test('rigid node timber trims only off-camera ends, preserving order and shadow state',()=>{
  const mesh=timber(),g=mesh.geometry,index=g.index,camera=new PerspectiveCamera(70,1,.1,100)
  const shadow=mesh.onBeforeShadow
  boundTimber(mesh)
  assert.ok(viewSelections.has(mesh))
  assert.equal(mesh.onBeforeShadow,shadow)
  mesh.onBeforeRender(null,null,camera,g,mesh.material)
  assert.deepEqual(g.drawRange,{start:576,count:2304})
  mesh.onAfterRender(null,null,camera,g)
  assert.equal(g.index,index)
  assert.deepEqual(g.drawRange,{start:0,count:Infinity})
  for(const flag of ['positionNode','vertexNode','geometryNode','displacementMap','transparent']){
    const cloth=timber()
    cloth.material[flag]=true
    boundTimber(cloth)
    assert.equal(viewSelections.has(cloth),false)
  }
})

test('legacy edge data survives authoring and is dropped only for node surfaces',t=>{
  const mesh=timber(),g=mesh.geometry
  g.setAttribute('position',new Float32BufferAttribute(new Float32Array(192),3))
  g.setAttribute('cut',new Float32BufferAttribute(new Float32Array(256),4))
  finishCityStreams(mesh)
  assert.ok(g.attributes.cut)
  globalThis.__BLADE_NODE_SURFACES__=true
  t.after(()=>delete globalThis.__BLADE_NODE_SURFACES__)
  finishCityStreams(mesh)
  assert.ok(!g.attributes.cut)
  assert.ok(g.attributes.windBind)
})

test('a rapid camera reversal rechecks both ends of the timber and restores the full range',()=>{
  const mesh=timber(),g=mesh.geometry,camera=new PerspectiveCamera(60,1,.1,200)
  boundTimber(mesh)
  for(const [angle,count] of [[0,2304],[Math.PI,0],[-Math.PI/2,3456],[0,2304]]){
    camera.rotation.y=angle
    camera.updateMatrixWorld()
    mesh.onBeforeRender(null,null,camera,g,mesh.material)
    assert.equal(g.drawRange.count,count)
    mesh.onAfterRender(null,null,camera,g)
    assert.equal(g.drawRange.count,Infinity)
  }
})
