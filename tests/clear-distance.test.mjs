import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three/webgpu'
import {densityFogFactor,float,fog,reference,renderGroup,uniform} from 'three/tsl'
import {clearDistanceWeight,clearFogFactor,installClearDistance} from '../src/gpu/clearDistance.js'
import {times} from '../src/horizon.js'
import {weatherState} from '../src/weather.js'

const views=JSON.parse(readFileSync(new URL('../scripts/rainbow-views.json',import.meta.url)))
const clear=new T.Vector4(0,0,0,0)
const enabled=new URLSearchParams('skyTransition=1&clearDistance=1')

test('only an explicit opt-in adds a node, leaving live fog and other options alone',()=>{
  const scene=new T.Scene()
  const original=scene.fog=new T.FogExp2(times[1].fog,times[1].density)
  const prior=scene.fogNode
  for(const query of ['', 'skyTransition=1','clearDistance=0','clearDistance=true']){
    assert.equal(installClearDistance(scene,new URLSearchParams(query)),null)
    assert.equal(scene.fogNode,prior)
  }
  const update=installClearDistance(scene,enabled)
  const node=scene.fogNode
  assert.ok(node.isNode)
  update(1,64,clear)
  update(0,64,clear)
  assert.equal(installClearDistance(scene,enabled),null)
  assert.equal(scene.fogNode,node)
  assert.equal(scene.fog,original)
  assert.equal(original.density,times[1].density)
  assert.equal(original.color.getHex(),times[1].fog)
  assert.equal(enabled.get('skyTransition'),'1')
})

// Evaluate the production scalar TSL expression without rendering a scene.
function value(n){
  if(n.isVarNode)return value(n.node)
  if(n.isUniformNode||n.isConstNode)return n.value
  const a=value(n.aNode)
  switch(n.op??n.method){
    case '-':return a-value(n.bNode)
    case '*':return a*value(n.bNode)
    case 'oneMinus':return 1-a
    case 'clamp':return T.MathUtils.clamp(a,value(n.bNode),value(n.cNode))
    default:assert.fail(n.op??n.method)
  }
}

test('monotone fog, matched slopes at both joins, at most five points of transmission',()=>{
  const f=uniform(0),curve=clearFogFactor(f,float(clearDistanceWeight(1,48,clear)))
  let previous=-1
  for(let i=0;i<=10000;i++){
    f.value=i/10000
    const adjusted=value(curve)
    assert.ok(adjusted>previous&&adjusted<=f.value&&f.value-adjusted<=.05000001)
    if(f.value<=.06||f.value>=.98)assert.equal(adjusted,f.value)
    if(i===601||i===9800)assert.ok(Math.abs((adjusted-previous)*10000-1)<.0001)
    previous=adjusted
  }
})

test('existing panorama and street shots retain near and far limits',()=>{
  for(const [id,mid] of [[720,.52529],[724,.33875],[680,.40575],[685,.32826],
    [696,.32177],[701,.50886],[721,.28781],[722,.28781]]){
    const {phase,feet:[,h],weather}=views[id-1]
    assert.equal(weather,'clear')
    const weight=clearDistanceWeight(phase,h,clear)
    const density=times[phase].density*(1-.62*T.MathUtils.smoothstep(h,23,123))
    for(const z of [40,240,600]){
      const base=1-Math.exp(-((z*density)**2))
      const adjusted=value(clearFogFactor(float(base),float(weight)))
      if(z===240)assert.ok(Math.abs(1-adjusted-mid)<.000005,'shot '+id)
      if(z!==240||h===0)assert.equal(adjusted,base)
    }
  }
})

test('street, high flight, other hours and settled weather retain authored fog',()=>{
  for(const phase of [0,2,3])assert.equal(clearDistanceWeight(phase,48,clear),0)
  for(const h of [-1,0,2,8,123,160])assert.equal(clearDistanceWeight(1,h,clear),0)
  for(const edge of [8,36,72,123]){
    const at=h=>clearDistanceWeight(1,h,clear)
    assert.ok(Math.abs(at(edge-.01)-at(edge+.01))<.000001)
  }
  const weather=weatherState(),sample=()=>clearDistanceWeight(1,48,weather.climate.value)
  for(const key of ['drizzle','rain','fog','snow']){
    weather.set('clear',true)
    weather.set(key)
    for(let i=0;i<120;i++){
      const last=sample()
      weather.advance(1/60,i/60)
      assert.ok(sample()<=last&&last-sample()<.05)
    }
    assert.equal(sample(),0)
  }
  weather.set('clear')
  weather.advance(1.5,2)
  const mid=sample()
  assert.ok(mid>0&&mid<.8)
  weather.set('rain')
  weather.advance(0,2)
  assert.equal(sample(),mid)
})

// Only generate shader text. No device, canvas context or render loop.
function graph(Builder,active,receive=true){
  const renderer=new T.WebGPURenderer({canvas:{width:1,height:1},forceWebGL:Builder===T.GLSLNodeBuilder})
  renderer.hasFeature=renderer.hasCompatibility=()=>false
  const scene=new T.Scene()
  scene.fog=new T.FogExp2(times[1].fog,times[1].density)
  if(active)installClearDistance(scene,enabled)(1,64,clear)
  else scene.fogNode=fog(reference('color','color',scene.fog).setGroup(renderGroup),
    densityFogFactor(reference('density','float',scene.fog).setGroup(renderGroup)))
  const mesh=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicNodeMaterial({fog:receive}))
  const builder=new Builder(mesh,renderer)
  builder.camera=new T.PerspectiveCamera()
  builder.scene=scene
  builder.fogNode=scene.fogNode
  builder.build()
  return builder.fragmentShader
}
for(const Builder of [T.WGSLNodeBuilder,T.GLSLNodeBuilder])test(Builder.name+' reuses one extinction and skips the sky and ridges',t=>{
  const before=graph(Builder,false),after=graph(Builder,true)
  const count=(s,re)=>s.match(re)?.length??0
  assert.doesNotMatch(after,/NaN|Infinity|undefined|\bdiscard\b|\btexture\w*\s*\(/)
  assert.equal(count(before,/\bexp\s*\(/g),1)
  assert.equal(count(after,/\bexp\s*\(/g),1)
  assert.equal(count(after,/\bclamp\s*\(/g)-count(before,/\bclamp\s*\(/g),1)
  assert.doesNotMatch(graph(Builder,true,false),/\bexp\s*\(/)
  t.diagnostic(JSON.stringify({fragmentBytes:[before.length,after.length]}))
})
