import {elevations,fittedPorch} from './southwestRooms.js'
import {fittedProfile,fittedProfiles} from './fittedProfiles.js'
import {edgeBays} from './homeCourtEdges.js'
import {facing} from './bearing.js'
import {homeRange} from './homeRanges.js'
import {bounds} from './scale.js'
import {addressKey} from './trades.js'

// The original open plans. A different width, roof or station does not
// distinguish the three two-bay cottages from one another.
export const courtFamilies={5:5,14:5,18:5,2:2,15:15,20:20}
const groups=new Set(['terrace','mews','infill','workyard','service'])
export function courtCandidate(o){
  return courtFamilies[o.type]!==undefined&&groups.has(o.group)&&o.roof&&
    !o.trade&&!o.guard&&!o.house&&!o.supply&&!o.service&&!o.yard&&!o.stand&&!homeRange(o)&&
    o.x>=bounds.west&&o.x<=bounds.east&&o.z>=bounds.north&&o.z<=bounds.south
}

// Test the frontage planes, not centre-to-centre distance. Page rotations
// are shared. Positive distances are along a row, negative across an alley.
// Only compare a short block on this page. Never request its neighbours.
export function courtNeighbour(a,b,forms){
  if(courtFamilies[a.type]!==courtFamilies[b.type]||a.side%2!==b.side%2)return 0
  const [c,s]=facing(a),dx=b.x-a.x,dz=b.z-a.z
  const along=Math.abs(dx*c-dz*s),cross=dx*s+dz*c
  const [w,d]=forms[a.type],[u,v]=forms[b.type]
  if(a.side===b.side){
    if(along<(w+u)/2||along>34||Math.abs(cross+(v-d)/2)>2.6)return 0
    return along
  }
  const gap=cross-(d+v)/2
  return along<(w+u)/2&&gap>=3&&gap<=11?-Math.hypot(gap,along):0
}

// Guard a surveyed exception against a different shell, entrance or local
// assignment at this address. A newly isolated lot has no local bay.
export function courtEdgeKey(o){
  return [Math.round(o.x*100),Math.round(o.z*100),o.type,o.side,Math.round((o.bearing??0)*1e6),o.courtBay].join('/')
}

// Stable centimetre order, even for pages produced by a worker. Prefer
// different plans at the nearest neighbours first. Keep the page array in
// its original order and transfer just a small integer, never a mesh/plan.
export function fitHomeCourts(lots,forms,edges=edgeBays){
  const row=lots.filter(courtCandidate)
  row.sort((a,b)=>Math.round(a.x*100)-Math.round(b.x*100)||a.z-b.z)
  for(let j=0;j<row.length;j++){
    const a=row[j]
    let repeat=false
    const distances=[Infinity,Infinity,Infinity,Infinity]
    for(let k=0;k<row.length;k++){
      const b=row[k]
      if(k===j||Math.abs(a.x-b.x)>35||Math.abs(a.z-b.z)>35)continue
      const gap=courtNeighbour(a,b,forms)
      if(!gap)continue
      repeat=true
      if(k<j)distances[b.courtBay]=Math.min(distances[b.courtBay],Math.abs(gap))
    }
    if(!repeat){
      if(a.courtBay!==undefined)delete a.courtBay
      continue
    }
    const count=forms[a.type][2]===1?4:3
    let choice=addressKey(Math.round(a.x*100)/100,Math.round(a.z*100)/100)%count
    for(let i=0;i<count;i++)if(distances[i]>distances[choice])choice=i
    a.courtBay=choice
  }
  // Apply only after the whole local pass. An override must never feed
  // back into the greedy choices of later houses on the same page.
  if(edges)for(const o of row){
    const bay=edges[courtEdgeKey(o)]
    if(bay!==undefined)o.courtBay=bay
  }
}

// All coordinates are local metres, +Z toward the street. The first station
// belongs to the old family workshop. The new rear and upper rooms share
// the station meshes. Screens are [floor,x1,z1,x2,z2] in ascending order.
const plans=new Map()
export function courtPlans(type,[w,d,f]){
  if(plans.has(type))return plans.get(type)
  const a=w/2,b=d/2,l=-a+.155,r=a-.155,back=-b+.156,front=b-.155
  const rear=-b+.96,bed=a-1.59,upper=b-1.15
  // Leave standing room on both sides of the screen in the shallow kitchen.
  const divide=type===18?-.05:.24
  const single=[
    // Two transverse leaves open into a shared sleeping and storage room.
    ['夹门后堂',[[0,l,divide,-.76,divide],[0,.76,divide,r,divide]],
      [['bed',-bed,rear,0],['chest',bed,rear,0]]],
    // Both ends of a freestanding screen remain open to the weaving room.
    ['双绕纱屏',[[0,-.42,-.84,-.42,.98]],
      [['loom',bed,rear,0]]],
    // Turn past a short cheek to face the work bay from the dining room.
    ['折扇食间',[[0,-.39,.48,-.39,front],[0,-.31,.48,.67,.48]],
      [['table',-bed,rear,0],['bed',bed,rear,0]]],
    // A T-shaped spine gives the two rear cells separate side entrances.
    ['分进双寝',[[0,0,back,0,-.41],[0,-1.2,-.33,1.2,-.33]],
      [['bed',-bed,rear,0],['bed',bed,rear,0]]]
  ]
  // All partitions end ahead of the return aisle. Keep the two landings,
  // guard and all 19 original treads free on both storeys.
  const double=[
    ['连窗书阁',[[0,-.44,.51,-.44,front],[0,-.36,.51,.76,.51],[1,-1.16,.64,1.21,.64]],
      [['study',type===15?-bed:bed,upper,1]]],
    ['双口套楼',[[0,-.73,.32,-.73,1.31],[1,l,.33,-.79,.33],[1,.79,.33,r,.33]],
      [['chest',type===15?-bed:bed,upper,1]]],
    ['侧厅分寝',[[0,-1.24,.29,.86,.29],[1,0,.36,0,front],[1,-1.06,.28,1.06,.28]],
      [['bed',type===15?-bed:bed,upper,1]]]
  ]
  const result=(f===1?single:double).map(([name,walls,furniture],index)=>{
    // Only the non-door bay carries the porch. On the wider three-bay
    // houses it can extend across the middle window as well.
    const right=type===2||type===20
    const end=a-(f===1?.23:.72)
    const start=right?(type===2?1.09:1.26):-.34
    const posts=right?[-end,start]:[-start,end]
    if(index===2)posts.splice(1,0,posts[0]+(posts[1]-posts[0])*.41)
    return {id:name+'·'+type,type,index,walls,furniture,posts}
  })
  plans.set(type,result)
  return result
}

// The fitted frontages keep the original room dividers and rear furniture.
// A changed bearing, plan or doorway must fall back to the ordinary kit.
let samples
export function fittedCourts(form){
  if(samples)return samples
  const plans=courtPlans(5,form)
  samples=new Map(fittedProfiles.map(({x,z,side,bearing,bay,front,ward})=>[
    [x,z,5,side,bearing,bay].join('/'),{...plans[bay],front,ward,elevation:elevations[front],posts:elevations[front].posts}
  ]))
  return samples
}

export function homeCourt(lot,form){
  if(lot.courtBay===undefined||!courtCandidate(lot))return
  if(lot.group==='terrace'&&fittedProfile(lot.type,lot.x,lot.z)){
    const fitted=fittedCourts(form).get(courtEdgeKey(lot))
    if(fitted)return fitted
  }
  return courtPlans(lot.type,form)[lot.courtBay]
}

// Emit one solid for each connected collision span. The joinery follows
// the same extents, including the beam soffit and the projecting sill.
export function courtStructure(plan,[,d,f],eave,threshold,rise,emit,street=false){
  // The entrance beside the elbow needs room for the widest folded
  // leaf. Keep the short return joined to the transverse screen.
  const shift=street&&plan.type!==2&&(plan.type===15?plan.index===0:plan.index===2)?.35:0
  for(const [level,x,z,u,v] of plan.walls){
    const y=threshold+level*rise,top=level===f-1?eave-.116:y+rise-.205
    const start=x+(level?0:shift),end=u+(level||x!==u?0:shift)
    emit('screen',(start+end)/2,(z+v)/2,end-start||.16,v-z||.16,top,y)
  }
  if(street)return
  if(plan.elevation)return fittedPorch(plan,emit)
  const {index,posts}=plan,b=d/2,z=b+.89,l=posts[0],r=posts.at(-1)
  const top=f>1?3.61:[3.06,3.24,3.14,3.33][index]
  for(const x of posts)emit('post',x,z,.22,.22,top,.084)
  emit('beam',(l+r)/2,z,r-l+.31,.17,top,top-.19)
  if(f===1&&(index===0||index===2))emit('hood',(l+r)/2,b+.514,r-l+.42,1.028,3.46,top-.04)
  if(index===1||index===2){
    const end=posts[1]
    emit('rail',(l+end)/2,z,end-l-.16,.148,index===1?.95:1.28,.12)
  }
  if(index===3)emit('settle',(l+r)/2,z-.113,r-l-.18,.43,.58,.088)
}
