// Inspect the bytes actually shipped by Rollup. Exercise both palace quality
// settings and the worker and synchronous core paths, even on a CPU host.
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {join} from 'node:path'
import {gunzipSync} from 'node:zlib'
import {expand} from '../../src/loading/archive.js'
import {readPalace} from '../../src/architecture/palaceArchive.js'
import {readBuildings} from '../../src/architecture/buildingArchive.js'
import {buildingPages} from '../../src/loading/buildingQueue.js'
import {decodePage} from '../../src/loading/buildingStreams.js'

const dir=join(process.argv[2],'assets')
const files=await readdir(dir)
async function load(name){
  const match=files.filter(f=>f.startsWith(name+'-')&&f.endsWith('.bin'))
  assert.equal(match.length,1,name)
  const data=await readFile(join(dir,match[0]))
  return {...await expand(new Response(data)),size:data.length}
}
const raw=async name=>gunzipSync(await readFile(new URL('../../src/architecture/'+name+'.bin',import.meta.url)))
function check(input,original){
  assert.ok(original.subarray(0,input.raw.length).equals(input.raw))
  let offset=input.raw.length
  for(const [first,page] of [...input.pages].sort(([a],[b])=>a-b)){
    assert.equal(8+original.readUInt32LE(4)+first,offset)
    assert.ok(original.subarray(offset,offset+page.length).equals(gunzipSync(page.bytes)))
    offset+=page.length
  }
  assert.equal(offset,original.length)
}
const core=await load('core-shells'),source=await raw('core-shells')
check(core,source)
const entries=JSON.parse(new TextDecoder().decode(core.raw.subarray(8)))
const {pages,lookup}=buildingPages(entries,source.length-core.raw.length)
const sync=await readBuildings(core)
assert.equal(sync.size,entries.length)
const original=await readBuildings({raw:source})
for(const {id,first,streams,bytes} of pages){
  const [key,[,items,labels]]=entries.find(([key])=>lookup.get(key)===id)
  const materials=Object.fromEntries(items.map(({slot})=>[slot,{name:slot}]))
  function get(pack){
    let i=0
    return pack.get(key,{...materials,label:()=>labels[i++][1]}).children
  }
  const expected=get(original),actual=get(sync)
  assert.equal(actual.length,expected.length)
  for(const [i,{geometry:g}] of actual.entries()){
    const other=expected[i].geometry
    for(const k of Object.keys(other.attributes))assert.deepEqual(g.attributes[k].array,other.attributes[k].array)
    assert.deepEqual(g.index.array,other.index.array)
    assert.deepEqual(g.userData.farIndex?.array,other.userData.farIndex?.array)
    assert.deepEqual(g.userData.shadowIndex,other.userData.shadowIndex)
  }
  const chunk=core.pages.get(first)
  const args={first,streams,bytes}
  const a=await decodePage({...args,source:chunk.bytes,rawSize:chunk.length})
  const b=await decodePage({...args,source:source.subarray(core.raw.length+first,core.raw.length+first+chunk.length)})
  assert.ok(Buffer.from(a.buffer).equals(Buffer.from(b.buffer)))
}
const palace=await load('palace-common')
const all=new Map(palace.pages)
const sizes={}
for(const tier of ['low','high']){
  const detail=await load('palace-'+tier)
  for(const [k,v] of detail.pages){
    assert.ok(!all.has(k))
    all.set(k,v)
  }
  const input={raw:palace.raw,pages:new Map([...palace.pages,...detail.pages])}
  const {cells}=await readPalace(input,tier==='low',null)
  // A fitted section may be referenced by several cells.
  const header=new DataView(palace.raw.buffer,palace.raw.byteOffset)
  const layout=JSON.parse(new TextDecoder().decode(palace.raw.subarray(8,8+header.getUint32(4,true))))[tier]
  assert.equal(cells.stats.total,layout.pages.length)
  assert.deepEqual(new Set(input.pages.keys()),new Set(layout.pages.map(p=>Object.values(p.parts[0].attrs)[0][0][2])))
  await readPalace(input,tier==='low',null,true)
  sizes[tier]={cells:cells.stats.total,pages:input.pages.size,size:palace.size+detail.size}
}
check({raw:palace.raw,pages:all},await raw('palace'))
console.log(JSON.stringify({core:{pages:pages.length,before:source.length,after:core.size+core.raw.length,
  boot:core.raw.length,maxInflatedPage:Math.max(...pages.map(p=>p.end-p.first))},palace:sizes},null,2))
