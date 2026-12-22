import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {WebGPURenderer,GLSLNodeBuilder,WGSLNodeBuilder} from 'three/webgpu'
import {lights,diffuseColor,materialEmissive,materialRoughness,uniform,vec3} from 'three/tsl'
import * as on from '../src/gpu/streetFinish.js'

async function originalMapping(){
  const location=globalThis.location
  try{
    globalThis.location={search:'?streetFinish=0'}
    return await import('../src/gpu/streetFinish.js?off')
  }finally{
    if(location)globalThis.location=location
    else delete globalThis.location
  }
}
const off=await originalMapping()
const {finishes}=await import('../src/architecture/finishes.js')
const {courtMaterials}=await import('../src/capital/courtMaterials.js')
const {rainbowSouthKit}=await import('../src/capital/rainbowSouthKits.js')
const {rainbowSouthLots}=await import('../src/capital/rainbowSouthPlan.js')
const {westResidenceKit}=await import('../src/capital/westResidencesKits.js')
const {westResidencesLots}=await import('../src/capital/westResidencesPlan.js')
const {fuelWardKit}=await import('../src/capital/fuelWardKits.js')
const {fuelWardLots}=await import('../src/capital/fuelWardPlan.js')
const {workshopFinish}=await import('../src/loading/workshopDelivery.js')
const {workshopURL}=await import('../src/workshops/files.js')
const {masonry}=await import('../src/gpu/surfaces.js')
const {rigidDraws}=await import('../src/gpu/submissions.js')
const {meshWriter}=await import('../src/architecture/mesh.js')
const wired=meshWriter.toString().includes('streetFinish(')
const target=[0,.25390625,1.25,.49609375]

test('only registered sash boxes change, leaving other uses of the same paper alone',async()=>{
  const art=finishes()
  const royal=courtMaterials(art,{road:art.stone}).library.paper
  const external=await workshopFinish('M37-0',readFileSync(workshopURL('M37-0')),()=>({width:512,height:512}))
  const project=(api,source,w=2.48,h=3.05,d=.085)=>{
    const front=[0,0,w*.48,h],side=[0,0,d*.48,h]
    api.streetFinish(source,w,h,d,front,side)
    return [front,side]
  }
  off.streetPaper(art.paper)
  const original=[[0,0,2.48*.48,3.05],[0,0,.085*.48,3.05]]
  assert.deepEqual(project(off,art.paper),original)
  on.streetPaper(art.paper)
  for(const other of [royal,external,art.room,art.paper.clone(),art.mulberry,art.lime,art.wood,art.tiles])
    assert.deepEqual(project(on,other),original)
  assert.deepEqual(project(on,art.paper),[target,original[1]])
  assert.deepEqual(project(on,art.paper,.085,3.05,2.48),[original[1],target])
  for(const dims of [[1.8,1.42,.025],[.71,.29,.48],[.69,.094,.78],[2,.25,.1]])
    assert.deepEqual(project(on,art.paper,...dims),project(off,art.paper,...dims))
})

const cases=[
  [682,rainbowSouthKit,rainbowSouthLots.find(l=>l.use==='look'),2.12],
  [683,rainbowSouthKit,rainbowSouthLots.find(l=>l.use==='scale'),3.69],
  [692,westResidenceKit,westResidencesLots.find(l=>l.use==='weigh'),3.05],
  [713,fuelWardKit,fuelWardLots.find(l=>l.use==='balance'),2.04]
]
function sash(art,make,lot){
  return make(art,lot).body.children.find(o=>o.material===art.paper).geometry
}

test('gate-courts sash heights cross multiple atlas rows on the original metre UVs',t=>{
  const art=finishes()
  on.streetPaper(art.paper)
  for(const [id,make,lot,height] of cases){
    const baseline=sash({...art,paper:art.paper.clone()},make,lot)
    const {position:p,uv}=baseline.attributes
    const result=wired?sash(art,make,lot):null
    if(result){
      assert.deepEqual(result.index.array,baseline.index.array)
      for(const key of ['position','normal','color'])assert.deepEqual(result.attributes[key].array,baseline.attributes[key].array)
    }
    // meshWriter.box emits front, back, sides, caps in groups of 24.
    let hits=0
    for(let i=0;i+23<p.count;i+=24){
      const h=p.getY(i+2)-p.getY(i)
      if(Math.abs(h-height)>.001)continue
      const w=Math.abs(p.getX(i+1)-p.getX(i)),d=Math.abs(p.getZ(i+4)-p.getZ(i))
      assert.ok(Math.abs(uv.getY(i+2)-h)<.001)
      const front=[uv.getX(i),uv.getY(i),uv.getX(i+2),uv.getY(i+2)]
      on.streetFinish(art.paper,w,h,d,front,[])
      assert.ok(front[2]>0&&Number.isInteger(front[2]*4))
      assert.equal(front[1],target[1])
      assert.equal(front[3],target[3])
      if(result){
        const out=result.attributes.uv
        for(const k of [i,i+4])assert.deepEqual([out.getX(k),out.getY(k),out.getX(k+2),out.getY(k+2)],front)
      }
      hits++
    }
    assert.ok(hits>0,lot.name)
    t.diagnostic(id+' '+lot.name+' panels '+hits+' V '+height+' ('+(height*4).toFixed(2)+' atlas rows) -> one row')
  }
})

function build(Builder,source,geometry,proxy){
  const renderer=new WebGPURenderer({canvas:{width:1,height:1},forceWebGL:Builder===GLSLNodeBuilder})
  renderer.hasFeature=renderer.hasCompatibility=()=>false
  const m=renderer.library.fromMaterial(source)
  const wet=uniform(.3),power=uniform(.6)
  m.emissiveNode=materialEmissive.mul(power.mul(1.6).add(.16)).add(diffuseColor.rgb.mul(vec3(.12)))
  m.roughnessNode=materialRoughness.mul(wet.mul(-.56).add(1)).max(.09)
  masonry(source,m,wet)
  const mesh=new T.InstancedMesh(geometry,m,1)
  mesh.matrixAutoUpdate=false
  const object=proxy?rigidDraws(renderer.library,renderer)(mesh):mesh
  const builder=new Builder(object,renderer)
  builder.getUniformBufferLimit=()=>65536
  builder.scene=new T.Scene()
  builder.camera=new T.PerspectiveCamera()
  builder.lightsNode=lights([new T.DirectionalLight(),new T.HemisphereLight()])
  builder.build()
  return builder
}

test('same paper albedo and emission shader inputs on both backends and rigid proxies',t=>{
  const art=finishes(),source=art.paper
  // Node omits the generated canvas. Restore its size, map alias and colour space.
  source.map=source.emissiveMap=new T.CanvasTexture({width:512,height:2048})
  source.map.colorSpace=T.SRGBColorSpace
  source.map.wrapS=source.map.wrapT=T.RepeatWrapping
  const original=sash({...art,paper:source.clone()},westResidenceKit,cases[2][2])
  const changed=wired?sash(art,westResidenceKit,cases[2][2]):original.clone()
  on.streetPaper(source)
  t.diagnostic(wired?'assembled by meshWriter':'standalone UV projection before wiring')
  const uv=changed.attributes.uv
  if(!wired)for(let i=0;i<uv.count;i+=24){
    const front=[0,0,uv.getX(i+2),uv.getY(i+2)]
    on.streetFinish(source,front[2]/.48,front[3],.085,front,[])
    for(let j=0;j<8;j++)uv.setXY(i+j,front[j%4===1||j%4===2?2:0],front[j%4<2?1:3])
  }
  assert.notDeepEqual(uv.array,original.attributes.uv.array)
  const reads=s=>s.match(/\btexture(?:Sample\w*|Lod|Grad)?\s*\(/g)?.length??0
  for(const Builder of [WGSLNodeBuilder,GLSLNodeBuilder])for(const proxy of [false,true]){
    const before=build(Builder,source,original,proxy),after=build(Builder,source,changed,proxy)
    assert.doesNotMatch(after.fragmentShader,/NaN|Infinity|undefined|\bdiscard\b/)
    assert.equal(reads(after.vertexShader),0)
    const count=reads(after.fragmentShader)
    assert.ok(count>=2)
    assert.equal(count,reads(before.fragmentShader))
    assert.equal(after.varyings.length,before.varyings.length)
    assert.equal(after.attributes.length,before.attributes.length)
    t.diagnostic(Builder.name+' '+(proxy?'proxy':'native')+' reads '+count+' varyings '+after.varyings.length)
  }
})
