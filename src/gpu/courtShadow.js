import {MathUtils,Vector3,Vector4} from 'three'
import {Fn,If,float,uniform,positionWorld,smoothstep} from 'three/tsl'
import {courtBlend} from '../capital/stoneMarketPlan.js'

// Project the animated joints onto the slate. Only the direct light term
// receives this mask, so an already shaded arcade does not go black twice.
const limbs=[
  ['Head','NeckTwist01',.112],['NeckTwist01','Hip',.188],
  ...['L','R'].flatMap(s=>[
    [s+'_Upperarm',s+'_Forearm',.084],[s+'_Forearm',s+'_Hand',.072],
    ['Hip',s+'_Calf',.127],[s+'_Calf',s+'_Foot',.077],[s+'_Foot',s+'_ToeBase',.066]
  ])
]
export function courtShadow(){
  let actor,joints
  const projected=limbs.map(()=>new Vector4())
  const center=new Vector3()
  const bounds=uniform(center)
  const lines=projected.map(v=>uniform(v))
  const receive=Fn(([shadow])=>{
    const offset=positionWorld.xz.sub(bounds.xy)
    const coverage=float(0).toVar()
    If(bounds.z.greaterThan(0).and(offset.dot(offset).lessThan(12.25)),()=>{
      for(const [i,line]of lines.entries()){
        const ab=line.zw.sub(line.xy),ap=offset.sub(line.xy)
        const t=ap.dot(ab).div(ab.dot(ab).max(.00001)).clamp()
        const delta=ap.sub(ab.mul(t)),r=limbs[i][2]
        const blur=i<2?.06:.034
        const mask=smoothstep((r-blur)**2,(r+blur)**2,delta.dot(delta)).oneMinus()
        coverage.assign(coverage.max(mask))
      }
    })
    return shadow.mul(coverage.mul(bounds.z).oneMinus())
  })
  // Called after the regular scene matrix update. All offsets are relative
  // to the feet, preserving accuracy at the edge of the capital.
  function update(root,sun){
    center.z=0
    if(!root||sun.y<=.245)return
    const {x,z,y}=root.position,weight=courtBlend(root.position)
    if(!weight)return
    if(actor!==root){
      actor=root
      joints=limbs.map(([a,b])=>[actor.getObjectByName(a),actor.getObjectByName(b)])
    }
    if(!joints[1][0]||!joints[1][1])return
    center.set(x,z,weight*MathUtils.smoothstep(sun.y,.245,.54)*.94)
    const k=Math.min(1/sun.y,1.75)
    for(let i=0;i<limbs.length;i++){
      const [a,b]=joints[i],v=projected[i]
      if(!a||!b){v.set(9,9,9,9);continue}
      const p=a.matrixWorld.elements,q=b.matrixWorld.elements
      const h=(p[13]-y)*k,l=(q[13]-y)*k
      v.set(p[12]-x-h*sun.x,p[14]-z-h*sun.z,q[12]-x-l*sun.x,q[14]-z-l*sun.z)
    }
  }
  return {receive,update}
}
