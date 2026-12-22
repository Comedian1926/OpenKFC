import {StorageTexture,RepeatWrapping} from 'three/webgpu'
import {Fn,instanceIndex,uvec2,vec2,vec4,fract,sin,smoothstep,texture,textureStore} from 'three/tsl'

// A periodic 8 m patch. Confine every impulse to its cell, including
// the random centre offset, so the repeating texture has no cut rings.
export function rainField(renderer,low,clock,climate){
  const size=low?256:512
  const impulse=Fn(([st])=>{
    const grid=fract(st).mul(16)
    const seed=fract(sin(grid.floor().dot(vec2(27.19,13.73))).mul(437.37))
    // A different cadence per cell avoids a synchronised reset. Relocate
    // between impacts only while the envelope is zero.
    const cycle=clock.mul(seed.mul(.63).add(1.04)).add(fract(seed.mul(11)))
    const life=fract(cycle).mul(1.39).min(1)
    const drop=fract(seed.mul(17).add(cycle.floor().mul(.618034)))
    const radius=drop.mul(.14).add(.16)
    const offset=fract(vec2(drop.mul(13),drop.mul(31))).sub(.5).mul(radius.mul(-2).add(.85))
    const delta=fract(grid).sub(.5).sub(offset)
    const r=delta.length()
    const x=r.sub(life.mul(radius))
    const wave=sin(x.mul(65)).mul(smoothstep(.01,.07,x.abs()).oneMinus())
      .mul(sin(life.mul(Math.PI)).max(0)).mul(drop.mul(.67).add(.33)).mul(smoothstep(.31,.38,r).oneMinus())
    return vec4(delta.div(r.max(.001)).mul(wave).mul(.5).add(.5),wave.abs(),1)
  })
  let map,job
  if(renderer.backend.isWebGPUBackend){
    map=new StorageTexture(size,size)
    map.wrapS=map.wrapT=RepeatWrapping
    job=Fn(()=>{
      const cell=uvec2(instanceIndex.mod(size),instanceIndex.div(size))
      textureStore(map,cell,impulse(vec2(cell).add(.5).div(size))).toWriteOnly()
    })().compute(size*size)
  }
  return {
    update(){if(job&&climate.value.x>0)renderer.compute(job)},
    sample(point,distance){
      const st=point.div(8)
      const v=map?texture(map,st):impulse(st)
      return v.xyz.sub(vec4(.5,.5,0,0).xyz).mul(climate.x)
        .mul(smoothstep(4,19,distance).oneMinus())
    }
  }
}
