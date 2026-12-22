// Survey order, south to north in the lane and east to west on R39.
// Local +Z faces the street. Partitions run between two points on a floor.
// The existing front station, window lamps, stair flight and roof stay put.
export const homeRanges=[
  // The bed is reached from the back of the table room.
  {id:'榻间回廊',x:-171764,z:-408228,type:5,
    walls:[[0,.48,-.45,.48,2.85]],
    furniture:[['table',-2.08,-1.94,0],['chest',2.38,-2.02,0]],
    posts:[.12,3.83],canopy:[-.17,4.08,.97,3.05],bench:[.12,3.83]},
  // The stove has a lime firebreak. The crock room opens on the left.
  {id:'灶下瓮房',x:-171954,z:-409340,type:5,
    walls:[[0,.84,-.22,3.85,-.22,'lime'],[0,.84,1.48,.84,2.85,'lime']],
    furniture:[['jars',2.12,-1.91,0],['table',-1.94,-1.91,0]],
    posts:[-3.79,-.23],canopy:[-4.06,.02,.99,3.2]},
  // Two short screens frame the long work aisle between loom and cutting table.
  {id:'穿堂机房',x:-172048,z:-410407,type:5,
    walls:[[0,.65,1.1,.65,2.85],[0,.65,-2.85,.65,-1.03]],
    furniture:[['table',2.15,-1.95,0],['chest',-2.07,-1.94,0]],
    posts:[-3.8,-.13,3.82],canopy:[-4.12,4.12,1.02,3.14]},
  // Cross the writing room first, then double back behind the transverse wall.
  {id:'曲屏书斋',x:-172216,z:-411446,type:5,
    walls:[[0,-3.85,-.55,1.04,-.55],[0,-.52,1.29,-.52,2.85]],
    furniture:[['bed',-2.12,-1.97,0],['chest',2.19,-1.97,0]],
    posts:[.26,3.72],canopy:[.06,3.96,.94,2.96],gable:true,bench:[.26,3.72],lattice:true},
  // A dogleg encloses the rear sleeping alcove. Thread chests face the loom.
  {id:'后寝织户',x:-172320,z:-412573,type:5,
    walls:[[0,.72,-2.85,.72,-.54],[0,2.15,-.54,3.85,-.54]],
    furniture:[['bed',2.24,-1.96,0],['chest',-2.11,-1.96,0]],
    posts:[-.18,3.79],bench:[-.18,3.79],lattice:true},
  // At the three taller addresses stay clear of the rear stair and both turns.
  {id:'双灶夹厅',x:-248440,z:6694,type:20,
    walls:[[0,-1.59,.47,-1.59,3,'lime'],[1,1.4,.64,1.4,3]],
    furniture:[['oven',-.08,2.03,0],['study',3.03,2.03,1]],
    posts:[-1.58,1.55],bench:[-1.58,1.55]},
  {id:'横厅藏书楼',x:-252348,z:7113,type:20,
    walls:[[0,-.69,.38,1.65,.38],[1,-1.49,.7,-1.49,3],[1,1.51,.7,1.51,3]],
    furniture:[['table',.04,2.03,0],['study',0,2.03,1],['chest',3.04,2.03,1]],
    posts:[-3.97,-1.61],bench:[-3.97,-1.61],lattice:true},
  {id:'转角绢楼',x:-256125,z:7525,type:20,
    walls:[[0,1.59,.33,1.59,3],[0,-4.55,.46,-2.21,.46,'lime'],[1,-1.14,.31,.87,.31]],
    furniture:[['loom',0,2.03,0],['chest',0,2.03,1],['table',3.06,2.03,1]],
    posts:[-1.56,1.56],lattice:true}
]

const byX=new Map(homeRanges.map(plan=>[plan.x,plan]))
export function homeRange(lot){
  if(lot.type!==5&&lot.type!==20||lot.group!=='terrace')return
  const plan=byX.get(Math.round(lot.x*100))
  if(plan?.type!==lot.type||plan.z!==Math.round(lot.z*100))return
  if(lot.roof&&!lot.trade&&!lot.house&&!lot.guard)return plan
}

// The same dimensions drive the contacts and the joiner's kit.
// The veranda bears on the original stone apron, ahead of the open shutters
// and behind the nearest stoop (1.09 m from the front wall).
export function rangeStructure(plan,form,eave,threshold,rise,emit){
  const [,d,floors]=form
  for(const [level,x,z,u,v,finish] of plan.walls){
    const base=threshold+level*rise,top=level===floors-1?eave-.116:base+rise-.205
    emit('wall',(x+u)/2,(z+v)/2,u-x||.16,v-z||.16,top,base,finish)
  }
  const b=d/2,front=b+.84
  const top=plan.canopy?.[3]??(floors===1?3.31:3.77)
  for(const x of plan.posts)emit('post',x,front,.25,.25,top,.08)
  if(plan.lattice){
    const [l,r]=plan.posts
    emit('lattice',(l+r)/2,front,r-l,.096,top-.17,top-.64)
  }
  if(plan.bench){
    const [l,r]=plan.bench
    emit('bench',(l+r)/2,front-.11,r-l-.17,.42,.59,.084)
  }
  if(plan.canopy){
    const [l,r,depth,y]=plan.canopy
    emit('canopy',(l+r)/2,b+depth/2,r-l,depth,3.46,y-.22)
  }else{
    const l=plan.posts[0],r=plan.posts.at(-1)
    emit('tie',(l+r)/2,front,r-l+.24,.2,top,top-.22)
  }
}
