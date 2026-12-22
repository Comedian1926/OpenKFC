import {Fn,If,vec2,vec3,vec4,smoothstep,mix,cos} from 'three/tsl'
import {landingBanks,landingX,landingHalfWidth,landingPile,pileReach,shadeReach} from '../capital/eastLandingWater.js'
import {pileRows,pileSplits} from '../capital/quayWater.js'
import {rainbow} from '../capital/bridgeMarket.js'

// Bound the extra slope for the CPU oblique reflection crop.
export const pileGain=.061
function landingWake({key,x,z,axis:[u,v],pads},p,clock,reach){
  const along=vec2(u,v),across=vec2(-v,u)
  const offset=p.sub(vec2(x,z))
  const q=vec2(offset.dot(along),offset.dot(across))
  const distance=pads.map(([s,t,w,d])=>{
    const edge=q.sub(vec2(s,t)).abs().sub(vec2(w,d)).max(0)
    return edge.dot(edge)
  }).reduce((a,b)=>a.min(b))
  const shade=smoothstep(0,shadeReach,distance.sqrt()).oneMinus()
  const split=(axis,cut,a,b)=>q[axis].lessThan(cut).select(a,b)
  const local=q.sub(landingPile(key,split,vec2))
  const delta=along.mul(local.x).add(across.mul(local.y))
  return pileWake(delta,shade,pileReach,clock,reach)
}

function pileWake(delta,shade,radius,clock,reach){
  const r=delta.length()
  const ebb=smoothstep(.12,radius,r).oneMinus().mul(smoothstep(14,51,reach).oneMinus())
  const rings=cos(r.mul(29).sub(clock.mul(4.6))).mul(ebb).mul(pileGain)
  return vec3(delta.div(r.max(.04)).mul(rings),shade.mul(.48).add(ebb.mul(.19)))
}

export function wharfWake(p,clock,reach){
  return Fn(()=>{
    const result=vec3(0).toVar()
    const d=p.sub(vec2(rainbow.x,rainbow.z)).abs()
    If(d.x.lessThan(150).and(d.y.lessThan(29)),()=>{
      const row=pileSplits.reduceRight((tail,x,i)=>
        p.x.lessThan(x).select(vec4(...pileRows[i]),tail),vec4(...pileRows.at(-1)))
      const q=p.sub(row.xy),last=row.w.abs()
      const ordinal=q.x.div(row.z).add(last).add(.5).floor().clamp(0,last.mul(2)).sub(last)
      const delta=vec2(q.x.sub(ordinal.mul(row.z)),q.y)
      const cover=smoothstep(.18,1.49,q.x.abs().sub(last.mul(row.z))).oneMinus()
      const inland=q.y.mul(row.w.sign())
      const shade=cover.mul(smoothstep(-.93,.67,inland)).mul(smoothstep(5,8,inland).oneMinus())
      result.assign(pileWake(delta,shade,1.42,clock,reach))
    }).ElseIf(p.x.sub(landingX).abs().lessThan(landingHalfWidth),()=>{
      for(const bank of landingBanks){
        If(p.y.greaterThan(bank.minZ).and(p.y.lessThan(bank.maxZ)),()=>{
          result.assign(landingWake(bank,p,clock,reach))
        })
      }
    })
    return result
  })()
}

// Distances are in metres on every waterway. Short waves stir fine
// material at the toe, while the reflected image remains above the silt.
export function shoal(body,margin,grain,daylight,eyeY){
  const dist=margin.x.min(margin.y).add(grain.mul(.32)).max(0)
  const depth=smoothstep(0,4.6,dist).mul(2.2).add(.17)
  const travel=depth.div(eyeY.abs().clamp(.24,1))
  const transmission=vec3(-1.83,-1.27,-1.54).mul(travel).exp()
  const bed=vec3(.171,.14,.072).mul(daylight.mul(.9).add(.1)).mul(grain.mul(.57).add(1))
  return mix(body,bed,transmission)
}
