import {Mesh,MeshBasicNodeMaterial,InstancedBufferGeometry,InstancedBufferAttribute,PlaneGeometry,DoubleSide,Vector3} from 'three/webgpu'
import {Fn,uniform,vec3,vec4,float,mix,fract,sin,hash,instanceIndex,instancedArray,attribute,positionGeometry,
  cameraWorldMatrix,uv,smoothstep,varying} from 'three/tsl'

import {bridges} from '../capital/survey.js'

const zhou=bridges.find(b=>b.name==='州桥')

// Mirror Three r185's PCG hash for the dry weather visibility test. Keep
// source IDs in order so trajectories and transparent compositing are stable.
// The GPU still applies the exact threshold, including on the rounding edge.
function dustSeeds(count){
  const ids=new Uint32Array(count)
  let active=0
  for(let i=0;i<count;i++){
    const state=(Math.imul(i+45912,747796405)+2891336453)>>>0
    const word=Math.imul((state>>>((state>>>28)+4))^state,277803737)
    const sample=((word>>>22)^word)>>>0
    if(sample/2**32<=.035001)ids[active++]=i
  }
  return {ids,active}
}

// Reconstruct each trajectory from a stable seed and world clock. Replaying
// the same TSL function in the vertex stage needs no storage buffer on GL.
export function weatherParticles(renderer,scene,low,clock,climate){
  const count=low?4096:12288
  const eye=uniform(new Vector3())
  const rain=climate.x,snow=climate.y
  const wet=rain.add(snow).clamp()
  // Integrate precipitation speed. Multiplying elapsed time by the current
  // rain strength would make the drops rise when a shower subsides.
  const rainTravel=uniform(0),snowTravel=uniform(0)
  let last=0
  const trajectory=Fn(([id])=>{
    const x=hash(id),y=hash(id.add(13547)),z=hash(id.add(28449)),s=hash(id.add(45912))
    const speed=float(.24).add(s.mul(.25))
    const box=vec3(34,19,34)
    const drift=vec3(clock.mul(.6).add(rainTravel.mul(1.7)),
      clock.mul(speed).add(rainTravel.mul(11)).add(snowTravel.mul(.84)),clock.mul(.34))
    const delta=fract(vec3(x,y,z).sub(drift.add(eye).div(box)).add(.5)).sub(.5).mul(box)
    const p=eye.add(delta).add(vec3(sin(clock.add(z.mul(30))).mul(rain.oneMinus()).mul(.44),0,0))
    const fade=smoothstep(1,3,delta.length()).mul(smoothstep(10,16,delta.length()).oneMinus())
    // Match the arch used by deckY. Keep rain beyond the opening visible.
    const lateral=p.z.sub(zhou.z).div(zhou.run)
    const deck=float(1).sub(lateral.mul(lateral)).mul(zhou.rise)
    const sheltered=p.x.sub(zhou.x).abs().lessThan(zhou.width/2)
      .and(lateral.abs().lessThan(1)).and(p.y.lessThan(deck))
    return vec4(p,fade.mul(sheltered.select(float(0),float(1))).mul(s.lessThan(wet.mul(.96).add(.035)).select(float(1),float(0))))
  })
  const dust=dustSeeds(count)
  const storage=renderer.backend.isWebGPUBackend?instancedArray(count,'vec4'):null
  const seed=storage?instancedArray(dust.ids,'uint').toReadOnly().element(instanceIndex):attribute('dustSeed','uint')
  const id=wet.equal(0).select(seed,instanceIndex)
  const kernel=storage?Fn(()=>{storage.element(instanceIndex).assign(trajectory(id))})().compute(count):null
  const state=storage?storage.element(instanceIndex):trajectory(id)
  const m=new MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:DoubleSide,forceSinglePass:true})
  const width=float(.039).add(snow.mul(.033)).sub(rain.mul(.024))
  const height=width.add(rain.mul(.29))
  const corner=vec3(positionGeometry.x.mul(width).add(positionGeometry.y.mul(rain).mul(.04)),positionGeometry.y.mul(height),0)
  m.positionNode=state.xyz.add(cameraWorldMatrix.mul(vec4(corner,0)).xyz)
  m.colorNode=mix(vec3(1,.55,.14),vec3(.83,.9,1),wet)
  m.opacityNode=varying(state.w).mul(smoothstep(.13,.5,uv().sub(.5).length()).oneMinus()).mul(float(.78).sub(rain.mul(.52)))
  const g=new InstancedBufferGeometry().copy(new PlaneGeometry())
  if(!storage)g.setAttribute('dustSeed',new InstancedBufferAttribute(dust.ids,1))
  g.instanceCount=count
  const cloud=new Mesh(g,m)
  cloud.name='汴京·雨雪与浮尘'
  cloud.frustumCulled=false
  scene.add(cloud)
  return {count,mode:kernel?'compute':'vertex',update(camera){
    const dt=clock.value-last
    last=clock.value
    rainTravel.value+=dt*climate.value.x
    snowTravel.value+=dt*climate.value.y
    eye.value.copy(camera.position)
    g.instanceCount=climate.value.x===0&&climate.value.y===0?dust.active:count
    if(kernel){
      kernel.count=g.instanceCount
      renderer.compute(kernel)
    }
  }}
}
