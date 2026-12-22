import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {WebGPURenderer,WGSLNodeBuilder,GLSLNodeBuilder} from 'three/webgpu'
import {float,lights,materialRoughness,positionWorld,uniform,vec3} from 'three/tsl'
import {laneSurface} from '../src/gpu/laneSurface.js'
import {roadside,sectionSize} from '../src/capital/verges.js'
import {trackField} from '../src/capital/districtTracks.js'
import {districtPaths} from '../src/capital/districtCourts.js'
import {alleys} from '../src/capital/alleys.js'
import {yardGround} from '../src/lighting/yardGround.js'
import {plotField} from '../src/lighting/plotField.js'

const on=new URLSearchParams('laneSurface=1')
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')

// 直接求生产节点的标量值，避免另写一套近似公式。
function scalar(n){
  if(n.isConstNode||n.isUniformNode)return n.value
  if(n.isVarNode)return scalar(n.node)
  const a=scalar(n.aNode),b=n.bNode&&scalar(n.bNode)
  switch(n.op??n.method){
    case '+':return a+b
    case '-':return a-b
    case '*':return a*b
    case 'oneMinus':return 1-a
    case 'smoothstep':return T.MathUtils.smoothstep(scalar(n.cNode),a,b)
    default:assert.fail(n.op??n.method)
  }
}
const inputs=Array.from({length:7},()=>uniform(0))
const [g,b,a,foot,dust,wear,eye]=inputs
const ratio=laneSurface(float(1),{g,b,a},foot,dust,wear,eye,on)
function gain(width,track,ditch,path=0,soil=.5,polish=.5,distance=6){
  const values=[width,track,ditch,path,soil,polish,distance]
  inputs.forEach((node,i)=>node.value=values[i])
  return scalar(ratio)
}

test('默认原节点，窄巷保留脚道，大路压暗旧辙，路口不接横沟',()=>{
  const bed=vec3(.22,.16,.09)
  for(const query of ['','laneSurface=0','laneSurface=true','streetFinish=1'])
    assert.equal(laneSurface(bed,null,null,null,null,null,new URLSearchParams(query)),bed)
  assert.equal(gain(0,1,1,1),1)
  assert.equal(gain(1,0,1,1),1)
  assert.equal(gain(1,.8,1),gain(1,.8,0))
  assert.ok(gain(.75,0,0,1)>gain(.75,0,0,0))
  assert.ok(gain(1,.6,0)<gain(.75,.6,0))
  assert.ok(gain(.1,0,.6)<.9&&gain(.47,0,.5)>1.1)
  assert.ok(gain(1,1,0)<gain(1,1,0,0,.5,.5,23))
  assert.equal(gain(1,1,0,0,.5,.5,32),1)
  for(let i=0;i<=100;i++)for(const track of [0,.25,1])for(const level of [0,1])
    for(const soil of [0,.5,1]){
      const v=gain(i/100,track,1,level,soil,1)
      assert.ok(v>=.69-1e-6&&v<=1.31+1e-6)
    }
})

test('七处存档机位前方的半米路幅与巷道脚印，固定土斑和磨损比较线性底色',t=>{
  const views=JSON.parse(read('../scripts/rainbow-views.json'))
  const districts=trackField(districtPaths)
  const center=new T.Vector2(),yard=yardGround(center,256),soil=plotField(yard.map)
  const {data,width}=soil.map.image
  for(const id of [769,770,771,772,773,744,764]){
    const {feet:[x,,z],yaw}=views[id-1],s=Math.sin(yaw),c=Math.cos(yaw)
    const u=Math.round(x/8)*8,v=Math.round(z/8)*8
    center.set(u,v)
    yard.clear()
    for(let i=Math.floor((u-74)/144);i<=Math.floor((u+74)/144);i++)
      for(let j=Math.floor((v-74)/144);j<=Math.floor((v+74)/144);j++)
        for(const lane of alleys(i,j))yard.alley(lane)
    yard.map.needsUpdate=true
    // 半径为零只取街线，不放置石块、建筑和草木。按街渠模块的顺序追加坊内小路。
    const {paths}=roadside(u,v,{get:()=>[]},0)
    districts(u,v,paths)
    soil.verges(u,v,paths)
    soil.flush()
    let count=0,outside=0,dark=0,light=0,min=1,max=1
    for(let j=0;j<sectionSize;j++)for(let i=0;i<sectionSize;i++){
      const dx=u-x+(i+.5-sectionSize/2)*.5,dz=v-z+(j+.5-sectionSize/2)*.5
      const forward=s*dx-c*dz
      if(forward<2||forward>12||Math.abs(c*dx+s*dz)>.65*forward)continue
      const k=4*((soil.offset+j)*width+256+i)
      const pad=(256-sectionSize)/2
      const trail=data[4*((soil.offset+j+pad)*width+pad+i)+2]/255
      const factor=gain(data[k+1]/255,data[k+2]/255,data[k+3]/255,trail)
      const d=(factor-1)*data[k]/255
      if(!data[k+1]){
        assert.equal(factor,1)
        outside++
      }
      if(d<-.03)dark++
      if(d>.03)light++
      min=Math.min(min,1+d)
      max=Math.max(max,1+d)
      count++
    }
    t.diagnostic(JSON.stringify({id,count,outside,dark,light,min:+min.toFixed(4),max:+max.toFixed(4)}))
    assert.ok(count>300)
    if(id===769||id===770||id===772||id===764||id===744)assert.ok(dark>0&&light>0)
    if(id===771||id===773)assert.ok(outside>count*.85)
  }
})

// 仅在内存中装配补丁前后的模块。绝对地址让相对依赖与原模块共享同一份 Three。
function load(path,source){
  const base=new URL(path,import.meta.url)
  const code=source.replace(/from '([^']+)'/g,(_,id)=>
    "from '"+(id.startsWith('.')?new URL(id,base).href:import.meta.resolve(id))+"'")
  return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
}
const ground='../src/gpu/ground.js',terrain='../src/capital/terrain.js'
const oldLine='  const base=mix(mix(street,courses,underfoot),bed,nearRoad)'
const newLine='  const worn=laneSurface(bed,section,close.b,dust,wear,eye)\n'+oldLine.replace(',bed,',',worn,')
const hook="import {laneSurface} from './laneSurface.js'\n"
const current=read(ground)
const original=current.replace(hook,'').replace(newLine,oldLine)
assert.ok(original.includes(oldLine))
const wired=hook+original.replace(oldLine,newLine)
assert.ok(current===original||current===wired)
const before=await load(ground,original),after=await load(ground,wired)

// 调用 plains 的原始材质构造段，截在网格生成之前。Node 下 paint 不画全城画布。
const plain=read(terrain)
const end=plain.indexOf('  scene.add(groundMesh(surface))')
assert.ok(end>plain.indexOf('surface.userData.landPlan=')&&end>0)
const {plains}=await load(terrain,plain.slice(0,end).replace('  scene.add(channelLining())','')+'  return surface\n}')
const map=new T.Texture()
map.colorSpace=T.SRGBColorSpace
const source=plains(null,null,{road:{map}},[],{map:new T.Texture()})
const soil=plotField(yardGround(new T.Vector2(),256).map)

function build(Builder,api,search){
  const renderer=new WebGPURenderer({canvas:{width:1,height:1},forceWebGL:Builder===GLSLNodeBuilder})
  renderer.hasFeature=renderer.hasCompatibility=()=>false
  if(Builder===GLSLNodeBuilder)renderer.backend.extensions=new Set()
  const m=renderer.library.fromMaterial(source)
  assert.ok(m.isMeshStandardNodeMaterial)
  const wet=uniform(.3),delta=positionWorld.xz.sub(uniform(new T.Vector2()))
  const location=globalThis.location
  try{
    globalThis.location={search}
    m.colorNode=api.wardGround(source,soil,delta,vec3(.2,.8,.3),float(.1),m,wet)
  }finally{
    if(location===undefined)delete globalThis.location
    else globalThis.location=location
  }
  m.roughnessNode=materialRoughness.mul(wet.mul(-.56).add(1)).max(.09)
  const builder=new Builder(new T.Mesh(new T.PlaneGeometry(),m),renderer)
  builder.camera=new T.PerspectiveCamera()
  builder.scene=new T.Scene()
  builder.lightsNode=lights([new T.DirectionalLight(),new T.HemisphereLight()])
  builder.build()
  return builder
}
for(const Builder of [WGSLNodeBuilder,GLSLNodeBuilder])test(Builder.name+' 真实郊原与坊巷材质，开关不增采样和插值',t=>{
  assert.equal(source.name,'郊原与坊巷')
  assert.equal(source.map,map)
  const ref=build(Builder,before,''),off=build(Builder,after,''),active=build(Builder,after,'?laneSurface=1')
  assert.equal(ref.fragmentShader,off.fragmentShader)
  assert.equal(ref.vertexShader,off.vertexShader)
  // 两阶段共用临时编号。只允许唯一的顶点投影临时量改号。
  const vertex=src=>{
    const names=new Set(src.match(/\bVERTEX_nodeVar\d+\b/g))
    assert.equal(names.size,1)
    return src.replaceAll([...names][0],'VERTEX_nodeVar')
  }
  assert.equal(vertex(ref.vertexShader),vertex(active.vertexShader))
  assert.equal(ref.varyings.length,active.varyings.length)
  const a=ref.fragmentShader,b=active.fragmentShader
  const count=(src,re)=>src.match(re)?.length??0
  const taps=/\btexture\w*\s*\(/g,steps=/\bsmoothstep\s*\(/g,slots=/@binding\(|\buniform\b/g
  assert.doesNotMatch(b,/NaN|Infinity|undefined|\bdiscard\b/)
  assert.match(b,/1\.742/)
  assert.ok(count(a,taps)>=14)
  for(const re of [taps,/\b(?:dpdx|dpdy|dFdx|dFdy|fwidth|if|sin|cos)\s*\(/g,slots])
    assert.deepEqual(a.match(re),b.match(re))
  assert.equal(count(b,steps)-count(a,steps),6)
  t.diagnostic(JSON.stringify({fragmentBytes:[Buffer.byteLength(a),Buffer.byteLength(b)],
    samples:count(b,taps),bindings:count(b,slots),smoothsteps:[count(a,steps),count(b,steps)],varyings:active.varyings.length}))
})
