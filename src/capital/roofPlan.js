import {fittedProfile} from './fittedProfiles.js'
import {streetVolume} from './rowVolumes.js'
import {rowAddress} from './rowAddresses.js'
import {courtHouse} from './marketStudy.js'
import {marketTier} from './stoneMarketPlan.js'

// Canonical bay dimensions. Keeping the wall plate at (±6, ±4) lets
// differently sized addresses share one instanced mesh per roof family.
export const halfWidth=6.55,halfDepth=4.57,height=2.5
// ridge fraction, end pitch termination, lift at corners and along ridge.
// A termination between zero and one leaves a framed gable above the skirt.
export const families=[
  ['格窗悬山',1,0,0,0,0x857867,'loft'],
  ['圆窗悬山',1,0,0,0,0x686f71,'round'],
  ['长脊四坡',.78,1,.32,.13,0x908674],
  ['短脊四坡',.39,1,.69,.31,0x647377],
  ['素木歇山',.74,.34,.46,.12,0x777771],
  ['青瓦歇山',.67,.46,.82,.29,0x526c73]
].map(([name,ratio,skirt,wing,sweep,tint,gable],id)=>({
  name,id,ratio,skirt,wing,sweep,tint,gable,hw:halfWidth,hd:halfDepth,rise:height,
  hip:(1-ratio)*halfWidth/halfDepth,local:true
}))

// The same two suspended gables, with a small lift at the verge of
// residential rows. Both the old halls and the fitted courts retain
// their own roof curves. Full-size values are scaled with the rise.
export const streetGables=[
  {...families[0],rowGable:true,wing:.351,sweep:.197},
  {...families[1],rowGable:true,wing:.278,sweep:.243}
]
export function roofProfile(r){
  return r.rowGable?streetGables[r.family]:families[r.family]
}

// Derive from the centimetre address also available to the baked skyline.
// This must consume no draws from the parcel generator.
const sets=[
  [0,2,2,3,4,0], [1,0,4,2,0,4], [1,4,3,2,1,4], [0,2,3,4,2,3],
  [4,5,3,5,4,5], [5,3,5,4,5,3]
]
// A stepped upper storey is reserved for the larger halls and street houses.
// Selection, including the district, must survive centimetre quantization.
const frequency=[10,27,0,31,24,0,41,0,32,8,23,15,0,0,0,0,0,11,0,13,12,0,8,0]
export const inset=.65,upper=.76,ledge=.86
export const loftHeight=2.6
// Fractions of the original wall plate on each local axis. The inner
// rectangle closes the skirt, the slightly larger one is the upper eave.
export const loftForms=[
  {name:'格窗楼',ix:inset,iz:inset,ux:upper,uz:upper},
  {name:'回廊高阁',ix:.48,iz:.51,ux:.593,uz:.68},
  {name:'横脊长轩',ix:.735,iz:.424,ux:.856,uz:.559}
]
function loftStyle(type,key){
  const draw=(key>>>4)%10
  if(type===6||type===10||type===22)return draw<8?1:0
  if(type===3||type===11)return draw<8?2:0
  if(type===0||type===4)return draw<6?2:0
  return draw<4?1:draw<7?2:0
}
export function skirtHeight(l,a,b){
  const {ix,iz}=loftForms[l.style]
  const x=Math.min(1,a/l.hw),z=Math.min(1,b/l.hd)
  const t=Math.min(1,(1-x)/(1-ix),(1-z)/(1-iz))
  const u=Math.min(x/(1-t*(1-ix)),z/(1-t*(1-iz)))
  // The four hip caps rise above the tiles. Measure perpendicular distance
  // on the unscaled roof, then intersect the same piecewise-linear crest.
  const dx=halfWidth*(1-ix),dz=halfDepth*(1-iz)
  const ax=(1-x)*halfWidth,az=(1-z)*halfDepth
  const scale=l.lift/loftHeight
  let level=lowerPitch(t,u)*scale+.025
  if(Math.abs(ax*dz-az*dx)<=.07*Math.hypot(dx,dz)){
    const along=Math.min(1,(ax*dx+az*dz)/(dx*dx+dz*dz))
    const start=Math.min(.75,Math.floor(along*4)/4)
    const h=lowerPitch(start,1),dh=lowerPitch(start+.25,1)-h
    const crest=h+dh*(along-start)*4+.029+.055*Math.hypot(1,4*dh/Math.hypot(dx,dz))
    level=Math.max(level,crest*scale)
  }
  return l.eave+level
}
export function lowerPitch(t,u){
  return ledge*t*(.78+.22*t)+.245*(1-t)**2*u**4
}
function address(x,z){
  const a=Math.round(x*100),b=Math.round(z*100)
  let k=Math.imul(a,73856093)^Math.imul(b,19349663)
  k=Math.imul(k^(k>>>16),0x7feb352d)
  const key=(k^(k>>>15))>>>0
  return key
}
export function roofChoice(type,x,z){
  const a=Math.round(x*100),b=Math.round(z*100),key=address(x,z)
  const region=type===6?5:type===10||type===8||type===22?4:Math.abs(b)<16000?0:b< -170000?1:a>0?2:3
  return [sets[region][key%6],.89+.24*((key>>>12)&255)/255]
}
export function roofAt(base,type,x,z){
  const house=courtHouse(type,x,z)
  // The broad bakehouse keeps its original plot, but drops to one storey.
  if(house==='oven')base={...base,eave:4.16,rise:2.18}
  const profile=fittedProfile(type,x,z)
  const row=profile||house?undefined:rowAddress(type,x,z)
  const fixed=profile??row
  const [family,variation]=fixed?[fixed.family,1]:house==='oven'?[1,1]:house==='tea'?[4,.93]:roofChoice(type,x,z)
  const f=row&&streetGables[family]||families[family]
  const key=address(x,z)
  let tier=null,hw=base.hw,hd=base.hd
  const planned=row?.loft?{style:2,lift:1.8}:house==='inn'?{style:2,lift:3.68}:house==='tea'?{style:0,lift:2.97}:marketTier(type,x,z)
  if(planned===undefined?(key>>>24)*100<256*(frequency[type]??0):planned!==null){
    const style=planned?.style??loftStyle(type,key),form=loftForms[style],v=((key>>>8)&15)/15
    const lift=planned?.lift??(style===1?3.52+.68*v:style===2?1.62+.32*v:type===6?3.05:2.12+.82*v)
    tier={hw,hd,eave:base.eave,lift,style}
    hw*=form.ux
    hd*=form.uz
  }
  const scale=tier?[.87,.96,.59][tier.style]:1
  // Lower, longer ridges on the residential ranges. Keep civic halls
  // and corner inns prominent above the mass of grey tiles.
  const pitch=type===6||type===10||type===22?1:type===14||type===18?.91:.94
  const rise=fixed?.rise??base.rise*pitch*scale*variation*[.91,1.04,.85,1,1.12,1.08][family]
  const roof={...base,...(profile&&{front:profile.front}),tier,
    ...plate(f,hw,hd,base.eave+(tier?.lift??0),rise)}
  if(row){
    roof.rowStyle=row.style
    roof.mass=row.mass
    roof.setback=row.setback
    if(row.passage)roof.passage=row.passage
    const volume=streetVolume(type,row.style,row.mass,base.hw*6/halfWidth,base.hd*4/halfDepth,base.eave)
    if(volume){
      const {main,wing,lean}=volume
      roof.plates=[{...main,...plate(f,main.hw,main.hd,base.eave,rise)}]
      if(wing)roof.plates.push({...wing,...plate(streetGables[family===1?1:0],wing.hw,wing.hd,volume.ceiling,
        Math.min(rise*.81,wing.hd*.58))})
      if(lean)roof.lean=lean
    }
  }
  return roof
}
function plate(f,hw,hd,eave,rise){
  return {hw,hd,eave,family:f.id,...(f.rowGable&&{rowGable:true}),rise,skirt:f.skirt,hip:(1-f.ratio)*hw/hd,
    wing:f.wing*rise/height,sweep:f.sweep*rise/height,tint:f.tint,
    gable:f.gable,cap:.218*rise/height}
}

// Side elevation of the fired-clay ridge ends, relative to the peak.
// Each course specifies its endpoints, depth, thickness and finish.
const plainEnd=[
  [-.43,.15,.13,.31,.262,.216,0x686862],
  [.09,.26,.23,.59,.212,.212,0x686862],
  [.22,.55,.095,.72,.186,.136,0x928769],
  [-.32,.173,.12,.48,.195,.119,0x777365]
]
const raisedEnd=[...plainEnd,
  [.115,.69,-.21,.817,.153,.121,0x7b876f],
  [-.218,.82,-.26,.686,.112,.102,0xa28c5a]
]
export const ridgeEnd=id=>id===5?raisedEnd:plainEnd

// Two timbers on each sloping edge of a half-hip. Dimensions are in
// the unscaled roof frame. The narrower outer piece sits a little lower.
export const bargeDrop=.04
export const bargeBoards=[
  {offset:.035,width:.174,depth:.21,lift:-bargeDrop},
  {offset:.082,width:.103,depth:.096,lift:-bargeDrop}
]
export const hipCap={width:.197,depth:.172,lift:.054}

// Intersect a vertical line with the end tiles in their local elevation.
// In particular, the top of a half-hip is cantilevered over a much lower
// roof. Falling straight through that lip feels like missing a landing.
export function endLanding(r,a,b,ridge){
  if(!r.skirt)return -Infinity
  const z=b*halfDepth/r.hd,x=(a-ridge)*halfWidth/r.hw
  if(z>.16||x<-.56||x>.37)return -Infinity
  let hit=x<=.105?.218:-Infinity
  for(const [x0,y0,x1,y1,depth,thickness] of ridgeEnd(r.family)){
    if(z>depth*.5)continue
    const dx=x1-x0,dy=y1-y0,length=Math.hypot(dx,dy)
    const u=(x-x0)*dx/dy,v=(x-x0)*dy/dx
    const extent=thickness*.5*length/Math.abs(dx)
    const end=length*length/dy-u
    const y=Math.min(Math.max(-u,end),v+extent)
    if(y>=Math.max(Math.min(-u,end),v-extent))hit=Math.max(hit,y0+y)
  }
  return r.eave+r.rise+.68*r.sweep+hit*r.rise/height
}
