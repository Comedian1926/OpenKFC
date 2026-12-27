// Origin at the raised end of the pitch. X points out of the house.
// Use the same proportions at both ends, including the narrower lip.
import {halfWidth,height,ridgeEnd} from './roofPlan.js'
import {mountTimber} from './mountTimber.js'
import {fold,hollow,roll} from './finialData.js'

// At the overhanging lip, even half a millimetre of rounding can move a
// foot from the crown to the much lower neck. Restore just the boundary
// coordinates shared by the three plain ridge profiles and endLanding.
const ends=new Map(),widths=new Map()
for(const [a,h,b,k,d,t] of ridgeEnd(2)){
  const tip=t*.5*Math.abs(k-h)/Math.hypot(b-a,k-h)
  for(const x of [Math.min(a,b)-tip,Math.max(a,b)+tip])ends.set(Math.round(x*1000),x*1000)
  widths.set(Math.round(d*500),d*500)
}
function seat(kit){
  return kit.map(([tint,xyz,uv])=>[tint,xyz.map((v,i)=>{
    if(i%3===0)return ends.get(v)??v
    if(i%3===2&&widths.has(Math.abs(v)))return Math.sign(v)*widths.get(Math.abs(v))
    return v
  }),uv])
}
const short=seat(roll),folded=seat(fold),saddle=seat(hollow)

export function streetFinials(m,f,course){
  m.face(0)
  const kit=f.id===3?short:course==='folded'?folded:saddle
  const end=halfWidth*f.ratio,crest=height+.68*f.sweep
  for(const sign of [-1,1])mountTimber(m,kit,sign*end,crest,0,sign,1,1,'stone')
}
