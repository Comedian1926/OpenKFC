import {tieDyers} from './rowLightPlan.js'
import {facing,overlaps,within} from './bearing.js'
import {addressKey} from './trades.js'
import {datum} from './relief.js'

// Half-width and half-depth of a group, then its highest solid point.
// +X runs along the kerb. The two ends of a carrying pole share a pad.
export const goods={
  cart:[1.34,.435,1.39], rack:[1.152,.347,2.283], trays:[1.185,.341,1.049],
  rim:[.533,.188,1.021], water:[.872,.217,.891], fuel:[.685,.163,1.306],
  sieve:[.655,.162,1.14], citrus:[.484,.282,.626], seedling:[.507,.234,.882],
  cane:[.526,.241,1.552], cloth:[.542,.242,.969], crock:[.479,.221,.762]
}
// A flower seller's support sits between the pots, behind the display.
// The paper clears a rider at its lowest rib. Keep the same round footprint
// in the rain atlas, the ceiling trace and the jump / landing trace.
export const parasolRadius=1.316
export const parasolHeight=r=>r<.075?3.448:3.328-.517*Math.min(1,r/parasolRadius)**1.49
export const parasolPeg=[-.394,.019]

export const cartUnloading=q=>q.kind==='cart'&&!!(addressKey(q.x,q.z)&2)

const supply=[
  ['cloth','water'],['crock','citrus'],['seedling','water'],['cane','sieve'],
  ['sieve','water','fuel'],['water','fuel','sieve']
]

// Workspaces keep their original apron, approach and hand positions.
// Test in the lane frame *after* the buildings and bays have been turned.
// Leave a continuous road all the way to the ends of the block.
export function fitStreetProps(lots,frame,paths,site){
  const homes=lots.filter(o=>o.stoops&&o.roof?.rowStyle!==undefined&&!o.annexes)
  if(!homes.length)return
  tieDyers(lots,homes)
  let cart=false
  const used=[]
  const occupied=lots.flatMap(o=>[o,...o.stoops??[],...o.annexes??[],...o.stand?.parts??[],
    ...o.yard??[],o.service,o.passage,o.plot].filter(Boolean))
  function fit(o,item,kind,key){
    const [a,b,h]=goods[kind],[c,s]=facing(item)
    const width=item.scale*1.5,depth=item.side%2?item.w:item.d
    const dx=item.x-o.x,dz=item.z-o.z
    const sign=Math.sign(dx*c-dz*s)||1
    const screen=item.id>=4
    // The craftsman's hands and elbow room occupy the middle of the
    // table. Put supplies on the far end, or turn them around the corner.
    const end=screen?((key>>>8)%9-4)*Math.min(.18,(width-a-.032)/4):sign*(width-a-.061)
    const turn=sign>0?1:3
    function place(u,v,t){
      const side=(item.side+t)%4,x=item.x+c*u+s*v,z=item.z-s*u+c*v
      const w=side%2?b:a,d=side%2?a:b
      const [lx,lz]=frame.local(x,z)
      if(paths.some(l=>within(l,lx,lz,w+l.w+l.width/2+.054,d+l.d+l.width/2+.054))||
        !site(lx,lz,w,d,.087))return
      const {axis,bearing}=item
      const pad={x,z,w:w+.042,d:d+.042,axis}
      if(occupied.some(p=>overlaps(pad,p)))return
      const prop={x,z,w,d,h,side,axis,bearing,kind}
      used.push(prop)
      occupied.push(prop)
      o.curb=prop
      return true
    }
    if(width<a+.029||!screen&&width-a*2<.623)return
    if(place(end,depth+b+.049,0))return true
    if(screen||a>depth+.025||Math.abs(dx*c-dz*s)<1)return
    return place(sign*(width+b+.071),-.014,turn)
  }
  for(const o of homes){
    const key=addressKey(o.x,o.z)
    const first=o.stoops[0]
    if(first.id===2&&o.type===5&&!o.roof.mass&&o.roof.rowStyle!==3&&first.finish%3!==2){
      const [c,s]=facing(first),u=parasolPeg[0]*first.scale,v=parasolPeg[1]
      const x=first.x+c*u+s*v,z=first.z-s*u+c*v
      const [a,b]=frame.local(x,z),r=parasolRadius
      if(site(a,b,r,r,.046))first.parasol={x,z,w:r,d:r,h:parasolHeight(0),min:2.738,pitch:'paper'}
    }
    // A produce load belongs where there is space to unshaft the cart.
    // Let only one such delivery dominate the block.
    if(!cart){
      const screen=o.stoops.find(t=>t.id===4||t.id===5)
      if(screen&&fit(o,screen,'cart',key)){cart=true;continue}
    }
    const item=first,id=item.id
    if(id>5||key%7===3&&!o.roof.passage)continue
    if(id===3&&item.finish%3===2){
      fit(o,item,'rim',key)
      continue
    }
    const list=supply[id]
    const offset=id>=4?(item.finish+2)%list.length:+(item.finish%4===0)
    for(let i=0;i<list.length;i++){
      const kind=list[(i+offset)%list.length]
      if(used.some(p=>p.kind===kind&&Math.hypot(p.x-item.x,p.z-item.z)<21))continue
      if(fit(o,item,kind,key))break
    }
  }

  // Treat a street as a pair of facing fronts. Only use the low screen
  // of a neighbour on the same lane. Nothing about its house or existing
  // workplace changes. Look across the carriageway in the bay's frame.
  for(const o of lots){
    if(o.group!=='terrace'||!o.stoops||o.roof?.rowStyle!==undefined||o.annexes||o.stand||o.trade)continue
    const screen=o.stoops.find(t=>t.id===4||t.id===5)
    if(!screen)continue
    const [c,s]=facing(screen)
    const across=homes.some(q=>{
      if((q.side+2)%4!==o.side)return false
      const t=q.stoops[0],x=t.x-screen.x,z=t.z-screen.z
      const along=Math.abs(x*c-z*s),depth=x*s+z*c
      return along<12&&depth>3.75&&depth<9.1
    })
    if(!across||used.some(p=>(p.kind==='cart'||p.kind==='rack'||p.kind==='trays')&&
       Math.hypot(p.x-screen.x,p.z-screen.z)<13.5))continue
    const key=addressKey(o.x,o.z)
    const kind=o.stoops[0].id===1||o.stoops[0].id===2?'rack':'trays'
    if(!used.some(p=>p.kind===kind&&Math.hypot(p.x-screen.x,p.z-screen.z)<30))
      fit(o,screen,kind,key)
  }
}
