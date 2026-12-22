import {households,householdLanes} from './householdPlan.js'

// Address overrides for the original six-lane plan. Other users of the
// three-bay hall (villages, post roads, new wards) retain their own kit.
export const householdRangePrototypes=Object.freeze({
  'li/-303/-251/main':'li/twinChambers',
  'li/-303/-220/main':'li/herbPorch',
  'li/-303/-190/main':'li/paperWing',
  'li/-342/-335/main':'li/paperWing',
  'li/-342/-151/main':'li/twinChambers',
  'li/-342/172/main':'li/herbPorch'
})

// X follows the frontage, +Z faces the yard. Each row of screens uses
// the post axes. A missing screen is a full-height opening. The walk is
// the interior leg from the old flagstones to a second way into the yard.
export function householdRangePlan(lot){
  const prototype=householdRangePrototypes[lot.id]
  if(!prototype)return
  const a=lot.w/2-.15,b=lot.d/2-.15
  if(prototype==='li/twinChambers'){
    const axes=[-a,-4.34,-1.86,1.86,4.34,a]
    const hall={x:0,z:0,hw:7.4,hd:4.34,eave:4.24,rise:2.23,hip:.58,wing:.31,tint:0x687575}
    return {prototype,name:'双寝合堂',axes,b,roofs:[hall],front:2.55,open:[0,2,4],
      walk:[[0,1.17,0,-2.53],[0,-.56,0,-2.53,-.31,.8],[0,1.17,-5,1.17],[-5.38,1.17,-4.32,-2.19,-.24,.92],[-5.38,4.8,0,4.8]]}
  }
  if(prototype==='li/herbPorch'){
    const axes=[-a,-2.3,2.3,a]
    // The tall rear range and the shallow drying porch share a row of
    // posts. Both contact footprints end exactly at the valley board.
    const hall={x:0,z:-1.875,hw:7.38,hd:2.5,eave:4.63,rise:1.59,hip:.33,wing:.19,tint:0x6f7776}
    const porch={x:0,z:2.46875,hw:7.13,hd:1.84375,eave:3.56,rise:.83,hip:.61,wing:.16,tint:0x83796a}
    return {prototype,name:'药圃晒廊',axes,b,roofs:[hall,porch],front:.625,open:[1,2],
      walk:[[0,-.98,5.26,-1.37],[3.34,-.98,5.26,-1.37,-.17,.87],[3.34,4.8,-4.37,2.06,-.04,.72]]}
  }
  // The paper maker's short, high ridge points into the court. The low
  // sleeping range stops at the shared post line. hw always follows a ridge.
  const axes=[-a,-3.66,-1.56,2.0625,a]
  const hall={x:-2.6875,z:0,hw:4.75,hd:4.34,eave:3.83,rise:1.67,hip:.39,wing:.2,tint:0x857d71}
  const wing={x:4.75,z:0,hw:4.34,hd:2.6875,eave:4.91,rise:1.82,hip:.33,wing:.21,tint:0x5f6e71,cross:true}
  return {prototype,name:'抄纸偏厦',axes,b,roofs:[hall,wing],front:2.21,open:[2,3],
    walk:[[0,.88,5.6,0],[3.46,.88,3.74,-2.39,-.14,.81],[3.46,4.8,5.6,0,.08,.78]]}
}

export function householdRangeDaylight(field,lot){
  const plan=householdRangePlan(lot)
  if(!plan)return false
  const {axes,front,b,open}=plan,s=lot.side===1?1:-1
  for(const i of open){
    const u=(axes[i]+axes[i+1])/2
    const v=plan.roofs[1]?.cross&&i===3?b:front
    field.opening(lot.x+s*v,lot.z-s*u,0,s,axes[i+1]-axes[i]-.26,axes[0]-u,axes.at(-1)-u)
  }
  return true
}

// Optional loop for a guide or a capture. Begin and end on the existing
// lane, following the stone flags to the original central threshold.
export function householdRangeVisit(lot){
  const plan=householdRangePlan(lot)
  if(!plan)return
  const {gx,gz}=households.find(p=>p.id+'/main'===lot.id)
  const [lane]=householdLanes.find(([,,x,z])=>x===gx&&z===gz)
  const s=lot.side===1?1:-1,point=(u,v)=>[lot.x+s*v,lot.z-s*u]
  const turn=([u,v,a,b,pitch=0,wait=0])=>[...point(u,v),...point(a,b),pitch,0,wait]
  return {id:lot.id+'/visit',name:plan.name+(s===1?'东向院':'西向院'),path:[
    [lane,gz,gx,gz,.07],[gx,gz,lot.x,lot.z,.18,0,.62],
    turn([0,4.8,0,0,.11]),...plan.walk.map(turn),
    [...point(0,4.8),gx,gz,.07],[gx,gz,lane,gz,.07],[lane,gz,lane,gz+8,.08]
  ]}
}
