import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {WebGPURenderer,GLSLNodeBuilder,WGSLNodeBuilder} from 'three/webgpu'
import {float,lights,materialEmissive,materialRoughness,uniform,vec4} from 'three/tsl'
import {bake,box,place,slab,surface} from '../src/craft.js'
import {packBlocks} from '../src/capital/blockBatches.js'
import {waters,nearWater} from '../src/capital/survey.js'
import {moorings} from '../src/capital/moorings.js'
import {freightLanding} from '../src/freightLanding.js'
import {finishes} from '../src/architecture/finishes.js'
import {bakedLayers,bakedSurfaces} from '../src/architecture/baked.js'
import {meshWriter} from '../src/architecture/mesh.js'
import {rainMask} from '../src/paving.js'
import {masonry} from '../src/gpu/surfaces.js'
import * as off from '../src/gpu/quayFinish.js?off'

async function enabled(){
  const old=globalThis.location
  try{
    globalThis.location={search:'?quayFinish=1'}
    return await import('../src/gpu/quayFinish.js')
  }finally{
    if(old)globalThis.location=old
    else delete globalThis.location
  }
}
const on=await enabled()
const {finishBankWall}=await import('../src/capital/bankFinish.js')
const {eastLandings}=await import('../src/capital/eastLandings.js')
const {landingKits}=await import('../src/capital/landingKits.js')
const noise=rainMask()
const river=name=>waters.find(w=>w.name===name)
const bian=river('汴河'),cai=river('蔡河')
const straight=bian.path.findIndex(([x,z])=>x===-140&&z===0)

function wall(root,brick,edge,x=0,sign=1){
  const group=place(root,new T.Group(),x,0,0)
  const mesh=edge?slab(group,brick,0,-.945,0,12,1.823,.3,3):
    slab(group,brick,0,-1.22,sign*14.4,12,2.34,.8,5)
  finishBankWall(mesh,edge)
  // The unconnected tree can still exercise the public pre-merge hook.
  if(mesh.geometry.attributes.color.itemSize===3)
    on.quayWall(mesh,edge,!edge?-sign:edge===bian.polygon[straight]?1:undefined)
  return mesh
}

test('opaque mixed bank cells preserve RGB, PBR maps, side selection and batching',t=>{
  t.mock.method(T.TextureLoader.prototype,'load',()=>new T.Texture())
  assert.equal(off.quayEnabled,false)
  assert.equal(on.quayEnabled,true)
  const brick=surface('brick')
  const edges=[[bian.polygon[straight],.5],[undefined,.5],[cai.polygon[1],0],
    [cai.polygon.at(-2),0],[cai.polygon[cai.sections.length-1],1],[cai.polygon.at(-1),1],
    [[...cai.polygon[1]],1],[river('金水河').polygon[0],1],[river('五丈河').polygon[0],1]]
  for(const multi of [false,true]){
    const root=new T.Group()
    let vertices=0,marked=0
    for(let i=0;i<8;i++)for(const [edge,tag] of edges){
      const sign=i%2?-1:1
      const mesh=wall(root,brick,edge,12+89*i,sign)
      for(const k of ['map','normalMap','aoMap','roughnessMap'])assert.equal(mesh.material[k],brick[k])
      const {color,normal}=mesh.geometry.attributes
      vertices+=color.count
      for(let j=0;j<color.count;j++){
        const front=normal.getZ(j)===(edge?1:-sign)
        assert.equal(color.getW(j),front?tag:1)
        if(front&&tag<1)marked++
        if(tag!==.5)assert.deepEqual([color.getX(j),color.getY(j),color.getZ(j)],[1,1,1])
      }
    }
    // Both backing faces occupy different Z cells.
    const group=bake(root,89)
    const before=group.children.length
    packBlocks(group.children.map(mesh=>({mesh})),multi)
    let count=0,wet=0
    for(const mesh of group.children){
      const color=mesh.geometry.attributes.color
      count+=color.count
      for(let i=0;i<color.count;i++)if(color.getW(i)<.7)wet++
    }
    assert.equal(count,vertices)
    assert.equal(wet,marked)
    assert.equal(group.children.length,multi?1:before)
    t.diagnostic(JSON.stringify({multi,before,after:group.children.length,vertices,marked}))
  }
  assert.equal(brick.vertexColors,false)
})

// Evaluate the scalar TSL graph itself, as in tile-weather.test.mjs.
function scalar(n){
  if(n.isConstNode)return n.value
  if(n.isVarNode)return scalar(n.node)
  const a=scalar(n.aNode),b=n.bNode&&scalar(n.bNode),c=n.cNode&&scalar(n.cNode)
  switch(n.op??n.method){
    case '+':return a+b
    case '-':return a-b
    case '*':return a*b
    case 'oneMinus':return 1-a
    case 'smoothstep':return T.MathUtils.smoothstep(c,a,b)
    default:assert.fail(n.op??n.method)
  }
}
test('capillary front, salt breakup, dry limits and existing wet vertex stain',t=>{
  function sample(wood,h,tag=.5,g=.5,k=.5,r=4){
    return on.quayResponse(wood,...[h,r*r,tag,g,k].map(x=>float(x))).map(scalar)
  }
  const old=sample(false,0),fresh=sample(false,0,0),post=sample(true,0)
  assert.ok(old[0]<.08&&fresh[0]>.35&&post[0]>.24)
  assert.ok(fresh[1]>.2&&post[1]>fresh[1])
  for(const wood of [false,true])for(const tag of [0,.5]){
    for(const h of [-.3,.65,1])assert.deepEqual(sample(wood,h,tag),[0,0,0])
    assert.deepEqual(sample(wood,0,tag,.5,.5,30),[0,0,0])
    assert.deepEqual(sample(wood,0,1),[0,0,0])
    for(const g of [0,.5,1])for(const k of [0,1])for(const h of [0,.1,.24,.34,.43,.61]){
      const [dark,film,salt]=sample(wood,h,tag,g,k)
      assert.ok(dark>=0&&dark<=.39&&film>=0&&film<=.32&&salt>=0&&salt<=1)
      if(wood||h===0)assert.equal(salt,0)
    }
  }
  assert.ok(sample(false,.37,0,.8)[2]>.9)
  assert.equal(sample(false,.37,0,.2)[2],0)
  t.diagnostic(JSON.stringify({old,fresh,post}))
})

function palette(t){
  t.mock.method(T.TextureLoader.prototype,'load',url=>Object.assign(new T.Texture(),{name:String(url)}))
  const art=finishes()
  globalThis.document={}
  globalThis.__BLADE_NODE_SURFACES__=true
  try{bakedSurfaces(art)}finally{delete globalThis.document;delete globalThis.__BLADE_NODE_SURFACES__}
  for(const m of [art.wood,art.stone]){
    m.map=m.bumpMap=Object.assign(new T.Texture(),{colorSpace:T.SRGBColorSpace})
  }
  return art
}

function berths(art){
  const root=new T.Group(),kits=[]
  eastLandings(root,art,false,[])
  landingKits(art,g=>{kits.push(g);return g})
  const east=root.children.flatMap(o=>o.children)
  const changed=o=>o.geometry.attributes.color?.itemSize===4
  if(east.some(changed)){
    const wood=east.filter(o=>changed(o)&&o.material.name===art.wood.name)
    const stone=east.filter(o=>changed(o)&&o.material.name===art.stone.name)
    assert.equal(wood.length,2)
    assert.equal(stone.length,4)
    assert.equal(new Set(wood.map(o=>o.material)).size,1)
    assert.equal(new Set(stone.map(o=>o.material)).size,1)
    assert.equal(kits.flatMap(o=>o.children).filter(changed).length,1)
    const jetty=kits[1].children.find(changed)
    const {color,position}=jetty.geometry.attributes
    let tags=0
    for(let i=0;i<color.count;i++)if(color.getW(i)<1){
      assert.ok(position.getZ(i)>1&&Math.abs(position.getX(i))>1.8)
      tags++
    }
    assert.ok(tags>0)
    return [wood[0],stone[0],jetty]
  }
  // Standalone module before integration. Use the same writer boundaries.
  const local=jetty=>{
    const m=meshWriter(art)
    m.box(0,-.3,0,2,.1,.1,0xffffff)
    const start=m.indexCount('wood')
    m.lathe(1.96,-1.34,1.21,[[.146,0],[.118,1.91],[0,1.96]],0x4e3023,'wood',9)
    on.quayPile(m,start)
    if(!jetty)m.box(0,-.88,0,1,1.33,.56,0x5d605a,'stone')
    const group=m.finish('局部试件')
    on.quayLanding(group,art,m,jetty)
    return group.children
  }
  return [...local(false),...local(true)]
}

test('registered piles exclude gangway boards, shared palettes, hulls and lookalike materials',t=>{
  const art=palette(t),[pile,step,jetty]=berths(art)
  for(const [mesh,source] of [[pile,art.wood],[step,art.stone],[jetty,art.wood]]){
    assert.notEqual(mesh.material,source)
    assert.equal(mesh.material.map,source.map)
    assert.equal(bakedLayers.get(mesh.material),bakedLayers.get(source))
    const a=mesh.geometry.attributes.color
    assert.ok(Array.from({length:a.count},(_,i)=>a.getW(i)).includes(1))
  }
  const old=art.elm.clone()
  old.name='系船桩'
  old.vertexColors=false
  on.quayTimber(old)
  for(const source of [old.clone(),art.wood,art.stone,art.elm,art.reed,art.timber,pile.material.clone()]){
    const m={}
    on.quayFinish(source,m,noise)
    assert.deepEqual(m,{})
  }
  const disabled={}
  off.quayFinish(old,disabled,noise)
  on.quayFinish(old,disabled,null)
  assert.deepEqual(disabled,{})
  const root=new T.Group()
  freightLanding(root,art.wood,old,art.iron)
  for(const o of root.children)if(o.material===old){
    const b=new T.Box3().setFromObject(o)
    assert.ok(b.min.y> -1.09+.65||b.min.z> -11.14+.17||b.max.z< -11.14-.17)
  }
  const sites=[]
  for(const i of [-1,0])for(const j of [2,3,4])for(const o of moorings(i,j).items){
    if(!['skiff','jetty'].includes(o.kind)||Math.abs(o.z-517)>108)continue
    assert.ok(Math.min(Math.abs(o.x+85),Math.abs(o.x-62))<6)
    for(const u of [-1.96,1.96]){
      const c=Math.cos(o.angle),s=-Math.sin(o.angle)
      assert.ok(nearWater(o.x+u*c-1.21*s,o.z+u*s+1.21*c))
    }
    sites.push([o.x,o.z])
  }
  assert.ok(sites.length>0)
  t.diagnostic(JSON.stringify({sites}))
})

function graph(Builder,mesh,api,instanced){
  const renderer=new WebGPURenderer({canvas:{width:1,height:1},forceWebGL:Builder===GLSLNodeBuilder})
  renderer.hasFeature=renderer.hasCompatibility=()=>false
  const source=mesh.material,m=renderer.library.fromMaterial(source),rain=uniform(.3)
  m.roughnessNode=materialRoughness.mul(rain.mul(-.56).add(1)).max(.09)
  m.emissiveNode=materialEmissive
  masonry(source,m,rain,vec4(.3,0,0,0),{night:float(0)})
  api.quayFinish(source,m,noise)
  const object=instanced?new T.InstancedMesh(mesh.geometry,m,1):new T.Mesh(mesh.geometry,m)
  const builder=new Builder(object,renderer)
  builder.getUniformBufferLimit=()=>65536
  builder.scene=new T.Scene()
  builder.camera=new T.PerspectiveCamera()
  builder.lightsNode=lights([new T.DirectionalLight(),new T.HemisphereLight()])
  builder.build()
  return builder
}
test('WGSL and GLSL share a single guarded noise tap across colour and roughness',t=>{
  const art=palette(t),old=art.elm.clone()
  old.vertexColors=false
  old.name='系船桩'
  old.map=new T.Texture()
  old.normalMap=new T.Texture()
  on.quayTimber(old)
  const row=box(new T.Group(),old,30,-.78,-11.14,.24,2.25,.24)
  const panel=wall(new T.Group(),surface('brick'),cai.polygon[1])
  const [pile,stone,jetty]=berths(art)
  const taps=s=>s.match(/\btexture(?:Sample\w*|Grad|Lod)?\s*\(/g)?.length??0
  for(const Builder of [WGSLNodeBuilder,GLSLNodeBuilder])for(const mesh of [panel,row,pile,stone,jetty]){
    const build=api=>graph(Builder,mesh,api,mesh===row||mesh===jetty)
    const a=build(off),b=build(on),s=b.fragmentShader
    assert.doesNotMatch(s,/NaN|Infinity|undefined|\bdiscard\b/)
    assert.equal(taps(b.vertexShader),taps(a.vertexShader))
    assert.equal(taps(s),taps(a.fragmentShader)+1)
    assert.equal(b.attributes.length,a.attributes.length)
    assert.equal(s.match(/texture(?:Sample)?Grad\s*\(/g)?.length,1)
    assert.match(s,/1\.09/)
    assert.match(s,/900\.0/)
    assert.ok(s.indexOf('900.0')<s.search(/texture(?:Sample)?Grad\s*\(/))
    assert.ok(s.search(/dpdx|dFdx/)<s.indexOf('900.0'))
    t.diagnostic([Builder.name,mesh.material.name,taps(a.fragmentShader),taps(s),s.length-a.fragmentShader.length].join(' '))
  }
})
