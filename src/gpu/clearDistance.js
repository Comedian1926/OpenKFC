import {MathUtils} from 'three'
import {densityFogFactor,fog,reference,renderGroup,uniform} from 'three/tsl'

// Match horizon.update's ground-relative height. A reflected camera must
// see the same air, regardless of its virtual height below the river.
export function clearDistanceWeight(phase,height,{x,y,z,w}){
  if(phase!==1)return 0
  const rise=MathUtils.smoothstep(height,8,36)
  const high=MathUtils.smoothstep(height,72,123)
  // Drizzle has the smallest peak climate channel of the non-clear presets.
  const weather=MathUtils.smoothstep(Math.max(x,y,z,w),0,.37)
  return .8*rise*(1-high)*(1-weather)
}

// Shape the existing FogExp2 fraction. Both value and first derivative
// rejoin the original curve at the near and far edges of the interval.
export function clearFogFactor(factor,weight){
  const t=factor.sub(.06).mul(1/.92).clamp()
  const shoulder=t.mul(t.oneMinus())
  return factor.sub(shoulder.mul(shoulder).mul(weight))
}

export function installClearDistance(scene,params){
  if(params.get('clearDistance')!=='1'||!scene.fog?.isFogExp2||scene.fogNode)return null
  // Use the same live references as Three's NodeManager.updateFog.
  const color=reference('color','color',scene.fog).setGroup(renderGroup)
  const density=reference('density','float',scene.fog).setGroup(renderGroup)
  const weight=uniform(0).setGroup(renderGroup)
  scene.fogNode=fog(color,clearFogFactor(densityFogFactor(density),weight))
  return (phase,height,climate)=>{
    weight.value=clearDistanceWeight(phase,height,climate)
  }
}
