import {northElevations,northPorch} from './northRooms.js'

// The porch side is +Z. The reveal spans the full distance from the inner
// door to the street wall. Window tuples are [left,right,sill,head,infill].
// A working aperture has a solid sill, but no paper or plaster in its light.
export const elevations={
  人字门厦:{
    door:-2,half:.82,head:2.45,recess:0,
    posts:[.34,3.77],pier:0,wash:0xc6ad8f,
    windows:[[.64,2.43,1.04,2.63,'flower'],[2.69,3.43,1.45,2.63,'slats']],
    station:'study',lamps:[[1.82,2.54,2.12,0]]
  },
  通檐廊:{
    door:2.08,half:.93,head:2.55,recess:.44,
    posts:[-3.77,-.49],pier:.16,wash:0xd3c3a3,
    windows:[[-3.42,-2.56,.93,2.43,'boards'],[-2.46,-.31,.93,2.43,'counter']],
    station:'table',lamps:[[-2.01,2.39,2.145,0]],
    // Tray and stoppered bottle, relative to the serving table.
    loads:[[.356,-.097,.902,.596,1.041],[-.516,.108,.414,.414,1.494]]
  },
  竹帘半廊:{
    door:-2.17,half:.75,head:2.32,recess:1.04,
    posts:[.93,3.77],pier:.64,wash:0xb8a27c,
    windows:[[1.31,3.39,1.41,2.39,'slats']],
    station:'bed',lamps:[[2.486,2.396,2.2,0]]
  },
  山面窗厦:{
    door:-1.58,half:.81,head:2.4,recess:0,
    posts:[.32,3.77],pier:-.17,wash:0xcabb9e,
    windows:[[.58,3.42,.95,2.73,'open']],
    station:'cane',lamps:[[1.723,2.56,2.131,0]]
  },
  ...northElevations
}

// Both homeContacts and the two rendering levels use these exact spans.
// Keep the floor and ceiling at the original 8 × 6 m boundary. A recess
// takes space out of the room, never from the lane or the neighbouring lot.
export function fittedShell(plan,eave,floor,box){
  const {door,half,head,recess,wash,windows}=plan.elevation
  const wall=3-recess,l=door-half,r=door+half
  const timber=0x503224
  box(0,0,8,6,floor,-.286,0x908575,'stone')
  box(0,3.498,7.9,.996,.091,-.114,0x665e53,'stone')
  box(0,0,8,6,eave,eave-.116,timber)
  box(0,-2.922,8,.156,eave,floor,wash,'lime',2)
  for(const s of [-1,1]){
    box(s*3.923,.078,.154,5.844,eave,floor,wash,'lime',s>0?1:3)
    // Leaves folded back against the inner jambs.
    box(door+s*(half+.028),wall-.155-half/2,.085,half,head-.023,floor,0x69412c)
  }
  function fill(a,b,z,lo=floor,hi=eave){
    if(b>a)box((a+b)/2,z-.0775,b-a,.155,hi,lo,wash,'lime',z===3?0:undefined)
  }
  const left=recess?l-.34:l,right=recess?r+.34:r
  if(recess){
    // Both cheek ends are still on the street plane even though the
    // doorway itself is inset. Keep their outer strips on the same sheet.
    for(const x of [left+.0775,right-.0775])
      box(x,3-recess/2,.155,recess,eave,floor,wash,'lime',0)
    fill(left,l,wall)
    fill(r,right,wall)
    fill(left,right,3,2.87)
  }
  fill(l,r,wall,head)
  // A doorway can sit between two windows. The front wall and its
  // contacts must fill only the gaps, including beside a recessed jamb.
  let cursor=-3.846
  const cuts=[[left,right],...windows].sort((a,b)=>a[0]-b[0])
  for(const [a,b,sill,lintel,style] of cuts){
    fill(cursor,a,3)
    if(style){
      fill(a,b,3,floor,sill)
      fill(a,b,3,lintel)
      if(style==='open'||style==='counter'){
        const depth=style==='counter'?.61:.43
        box((a+b)/2,3.01,b-a+.12,depth,sill+.057,sill-.042,0x86522f)
      }
    }
    cursor=b
  }
  fill(cursor,3.846,3)
}

export function fittedPorch(plan,emit){
  if(plan.ward==='north')return northPorch(plan,emit)
  const {front,posts:[l,r],elevation:{door,half,recess}}=plan
  const full=front==='通檐廊',shade=front==='竹帘半廊'
  const beam=full?3.24:shade?3.13:3.06
  for(const x of [l,r])emit('post',x,3.89,.22,.22,beam,.084)
  const edge=full?beam:2.87
  for(const s of [-1,1]){
    const x=door+s*(half+.192)
    emit(shade?'reveal':'jamb',x,3.165,.27,.33,edge,.088)
    if(recess)emit('reveal',door+s*(half+.081),3-recess+.041,.151,.166,2.87,.093)
  }
  const roof=(kind,a,b,h)=>emit(kind,(a+b)/2,3.49,b-a,.98,kind==='gable'?3.53:3.5,h-.22)
  if(full){
    roof('pent',-4.02,4.02,beam)
    emit('transom',(l+r)/2,3.89,r-l-.16,.096,beam-.21,beam-.77)
  }else if(shade){
    emit('beam',(l+r)/2,3.89,r-l+.31,.17,beam,beam-.19)
    emit('blind',1.57,3.89,1.08,.09,beam-.18,1.39)
    emit('blind',2.91,3.89,1.46,.09,beam-.18,2.13)
    emit('post',2.13,3.89,.15,.15,beam,.084)
    emit('rail',(l+2.13)/2,3.89,2.13-l-.16,.148,.81,.12)
  }else{
    const flower=front==='人字门厦'
    roof(flower?'gable':'pent',door-1.63,door+(flower?1.63:1.54),edge)
    roof(flower?'pent':'gable',l-.21,r+.21,beam)
  }
}

// A single conservative outer opening contains both the door and any
// unglazed work window. The rear and garden lights have fixed paper.
for(const [front,p] of Object.entries(elevations)){
  const half=p.half+(p.recess?.34:0)
  let left=p.door-half,right=p.door+half
  const garden=p.garden??(front==='通檐廊'||front==='山面窗厦'?1:3)
  const lights=[[],[],[{id:6,x:1.77,y:1.92,w:1.73,h:1.204,row:1}],[]]
  lights[garden].push({id:garden*3,x:garden===1?1.02:-1.15,y:2.13,w:1.24,h:.74,row:2})
  for(const [a,b,sill,lintel,style] of p.windows){
    if(style==='boards')continue
    const x=(a+b)/2,w=b-a
    if(style==='counter'||style==='open'){
      left=Math.min(left,a)
      right=Math.max(right,b)
      p.hatch={x,half:w/2,sill,lintel}
    }
    lights[0].push({id:lights[0].length,x,y:(sill+lintel)/2,w,h:lintel-sill,row:0})
  }
  p.lights=lights
  const offset=(left+right)/2
  p.sight={offset,half:(right-left)/2+.1}
  if(p.hatch){
    const {x,half:span,sill,lintel}=p.hatch
    p.sight.openings=[
      [p.door-offset-half,p.door-offset+half,.1,p.recess?2.87:p.head],
      [x-offset-span,x-offset+span,sill,lintel]
    ]
    if(p.recess)p.sight.reveal={
      depth:p.recess,lo:p.door-offset-p.half,hi:p.door-offset+p.half,top:p.head
    }
  }
}

export function daylight(p,x,depth){
  const dist=Math.max(0,depth-p.recess)
  const entry=Math.max(0,1-dist/4.5)*Math.max(0,1-Math.abs(x-p.door)/(p.half+.43+.37*dist))
  if(!p.hatch)return entry
  const work=.72*Math.max(0,1-depth/3.6)*Math.max(0,1-Math.abs(x-p.hatch.x)/(p.hatch.half+.27*depth))
  return Math.max(entry,work)
}
