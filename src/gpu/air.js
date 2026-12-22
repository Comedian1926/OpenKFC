import {Data3DTexture,RedFormat,LinearFilter,RepeatWrapping} from 'three/webgpu'
import {skyTransition} from './skyTransition.js'
import {texture3D,vec3,float,mix,smoothstep} from 'three/tsl'
import {marketWest,marketEast,marketZ} from '../capital/stoneMarketPlan.js'

// Tileable density volume. Wrap the lattice before interpolation so that
// moving between wards never changes the phase of the cloud banks.
export function densityVolume(){
  const size=48,values=new Float32Array(size**3)
  let seed=2351
  for(const n of [4,8,16,24]){
    const cells=Float32Array.from({length:n**3},()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
    const axis=Array.from({length:size},(_,i)=>{
      const x=i*n/size,k=Math.floor(x),t=x-k
      return [k,(k+1)%n,t*t*(3-2*t)]
    })
    const blend=(a,b,t)=>a+t*(b-a)
    let i=0
    for(const [z,w,f] of axis)for(const [y,v,e] of axis)for(const [x,u,d] of axis){
      const row=j=>blend(cells[j+x],cells[j+u],d)
      const sheet=k=>blend(row((k*n+y)*n),row((k*n+v)*n),e)
      values[i++]+=blend(sheet(z),sheet(w),f)*(4/n)
    }
  }
  const tex=new Data3DTexture(Uint8Array.from(values,v=>Math.round(v*255/(1+.5+.25+1/6))),size,size,size)
  tex.format=RedFormat
  tex.minFilter=tex.magFilter=LinearFilter
  tex.wrapS=tex.wrapT=tex.wrapR=RepeatWrapping
  tex.needsUpdate=true
  return tex
}

export function atmosphere(low,clock,climate,air,eye){
  const volume=densityVolume()
  const wind=vec3(clock.mul(.0027),0,clock.mul(.0011))
  const sample=st=>texture3D(volume,st.add(wind)).r
  return {
    clouds(dir,sky,sun,night,cloud,sunDir){
      const steps=low?4:8
      let trans=float(1),light=float(0)
      for(let i=0;i<steps;i++){
        const h=(i+.5)/steps
        const at=eye.add(dir.mul(eye.y.negate().add(430+h*135).max(1).div(dir.y.max(.085))))
        const noise=sample(at.mul(vec3(.00079,.0021,.00079)))
        const coverage=noise.add(climate.w.mul(.14)).sub(Math.abs(h-.5)*.18)
        const alpha=smoothstep(.43,.73,coverage).mul(2.3/steps)
        light=light.add(trans.mul(alpha).mul(.68+h*.46))
        trans=trans.mul(alpha.oneMinus())
      }
      const forward=sun.pow(14),beam=sun.pow(440).mul(2.4)
      let lit=air.mul(forward.mul(.49).add(.93)).mul(light)
      if(sunDir){
        const shaded=skyTransition({dir,sunDir,night,climate,cloud,sky,beam,forward,trans,light,lit})
        sky=shaded.sky
        lit=shaded.lit
      }else sky=sky.add(cloud.mul(beam))
      return mix(sky,sky.mul(trans).add(lit),smoothstep(.08,.3,dir.y).mul(night.mul(-.74).add(1)))
    },
    mist(color,ray,sun){
      const steps=low?5:9
      const distance=ray.length().min(135)
      const segment=ray.normalize().mul(distance)
      let depth=float(0)
      for(let i=0;i<steps;i++){
        const at=eye.add(segment.mul((i+.5)/steps))
        const bank=sample(at.mul(vec3(.008,.041,.008)))
        const local=smoothstep(.23,.73,bank).mul(smoothstep(1.7,23,at.y).oneMinus())
        depth=depth.add(local)
      }
      // Keep shadowed shop fronts crisp. Build up the blue veil across
      // successive roof lines rather than lifting nearby blacks.
      const daylight=smoothstep(.36,.62,sun.y)
      const haze=mix(.0026,mix(.0011,.0044,smoothstep(14,116,distance)),daylight)
      const density=climate.z.mul(.025).add(climate.x.mul(.004)).add(haze)
      const extinction=depth.mul(distance).mul(density).div(-steps).exp()
      const dir=ray.normalize(),forward=dir.dot(sun).clamp().pow(9)
      // Sunlit opening beyond the shaded market fronts. Ease out when
      // turning down a side street, climbing above the roofs or leaving town.
      const ends=eye.x.sub(marketWest).min(float(marketEast).sub(eye.x))
      const street=smoothstep(-12,6,ends).mul(smoothstep(6,18,eye.z.sub(marketZ).abs()).oneMinus())
        .mul(smoothstep(8,22,eye.y).oneMinus()).mul(daylight).mul(climate.w.oneMinus())
      const opening=street.mul(smoothstep(.72,.98,dir.x.abs())).mul(smoothstep(40,132,distance))
      const scattered=air.mul(vec3(1,.86,.64).mul(forward.mul(.57)).add(1))
      const near=mix(scattered,color,extinction).add(vec3(.114,.108,.096).mul(opening))
      if(low)return near
      // The local mist stops at 135 m. Continue above the rooftops with
      // a broad, world-anchored bank that also crosses the ridge silhouette.
      const bank=sample(eye.add(dir.mul(720)).mul(vec3(.0011,.0065,.0011)))
      const altitude=dir.y.add(eye.y.div(3600)).add(bank.sub(.5).mul(.062))
      const veil=smoothstep(-.19,.005,altitude).mul(smoothstep(.005,.095,altitude).oneMinus())
      const amount=smoothstep(170,630,ray.length()).mul(veil).mul(bank.mul(.65).add(.24))
      const sunset=smoothstep(.15,.35,sun.y).oneMinus().mul(climate.w.oneMinus())
      const scatter=air.mul(vec3(1.18,1.13,1.08)).add(vec3(.15,.055,.013).mul(forward).mul(sunset))
      return mix(near,scatter,amount)
    }
  }
}
