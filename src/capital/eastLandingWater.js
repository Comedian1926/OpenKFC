import {eastLandingSites} from './eastLandingPlan.js'

export const shadeReach=.9,pileReach=.96

// Keep the two bank frames separate. In each, t increases into the river.
// The final two stone treads are submerged at the mean water level.
const margin=Math.max(shadeReach,pileReach)
export const landingBanks=eastLandingSites.map(({key,x,z,axis,parts,point})=>{
  const corners=parts.flatMap(({s,t,w,d})=>[-1,1].flatMap(i=>
    [-1,1].map(j=>point(s+i*w/2,t+j*d/2))))
  const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
  const pads=parts.map(({s,t,w,d,id})=>{
    const wet=id.endsWith('/steps')?2*d/8:0
    return [s,t-wet/2,w/2,(d-wet)/2]
  })
  return {key,x,z,axis,pads,
    minX:Math.floor(Math.min(...xs)-margin),maxX:Math.ceil(Math.max(...xs)+margin),
    minZ:Math.floor(Math.min(...zs)-margin),maxZ:Math.ceil(Math.max(...zs)+margin)}
})

// The two patches fit in one narrow X interval. Leave space for both
// falloffs beyond the outermost corner before rejecting a fragment.
const left=Math.min(...landingBanks.map(b=>b.minX)),right=Math.max(...landingBanks.map(b=>b.maxX))
export const landingX=(left+right)/2,landingHalfWidth=(right-left)/2

// Round mooring piles in eastLandings.js, in bank metres. Only select one
// centre per fragment. Each cut is in still water, at least pileReach
// from either row, so the radial direction can change there without a seam.
// split and pair build the same decision tree for GLSL and TSL.
export function landingPile(key,split,pair){
  const along=(a,b)=>split('x',(a+b)/2,a,b)
  const across=(a,b)=>split('y',(a+b)/2,a,b)
  if(key==='passenger')return pair(along(-3.81,-1.19),across(2.71,4.92))
  const steps=pair(along(-14.54,-11.46),across(.66,2.98))
  const quay=pair(split('x',0,along(-8.72,-5.2),along(2.45,8.72)),2.49)
  const stage=pair(split('x',0,along(-3.98,-1.95),along(1.95,3.98)),7.46)
  return split('x',-10,steps,split('y',5,quay,stage))
}
