import {skylineRange} from './skyline.js'

// Only these static street builders use the audited row contract below.
// Batch publishers, institutions and new registrations keep their own cull.
const districts=new Set(['dye-street','fuel','registry','south-passage','stone-courts','cai-quarters'])

// Split widely separated clusters. Each address contributes its entire
// radius, including wall spans crossing a cell boundary. Dropping height
// can only enlarge the candidate set for hypot(dx, dz, dy) - r <= range.
function envelopes(rows){
  const cells=new Map()
  for(const {x,y,z,r} of rows){
    if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)||!Number.isFinite(r)||r<0)return
    const key=Math.floor(x/96)+'/'+Math.floor(z/96)
    let box=cells.get(key)
    if(!box)cells.set(key,box={left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity})
    box.left=Math.min(box.left,x-r)
    box.right=Math.max(box.right,x+r)
    box.top=Math.min(box.top,z-r)
    box.bottom=Math.max(box.bottom,z+r)
  }
  const boxes=[...cells.values()]
  return {boxes,left:Math.min(...boxes.map(b=>b.left)),right:Math.max(...boxes.map(b=>b.right)),
    top:Math.min(...boxes.map(b=>b.top)),bottom:Math.max(...boxes.map(b=>b.bottom))}
}

function inRange({boxes,left,right,top,bottom},{x,z},range){
  if(x<left-range||x>right+range||z<top-range||z>bottom+range)return false
  for(const box of boxes){
    const dx=Math.max(0,box.left-x,x-box.right)
    const dz=Math.max(0,box.top-z,z-box.bottom)
    if(dx*dx+dz*dz<=range*range)return true
  }
  return false
}

const pending=row=>row.tier!==3

function entry(court){
  const {rows}=court
  if(!rows?.length||court.batches||typeof rows[0].id!=='string'||!districts.has(rows[0].id.split('/')[0]))return {court}
  const bounds=envelopes(rows)
  return {court,bounds,dirty:bounds&&rows.find(pending)}
}

export function courtVisibility(courts,low){
  const entries=courts.map(entry)
  return function cull(p,zoom,camera){
    // Pad the inclusive distance boundary against floating point roundoff.
    const range=skylineRange(low,p.y)+.001
    const valid=Number.isFinite(range)&&Number.isFinite(p.x)&&Number.isFinite(p.z)
    for(const item of entries){
      const {court,bounds}=item
      if(!bounds){
        court.cull(p,zoom,camera)
        continue
      }
      const visible=court.root.visible
      if(valid&&!visible&&!item.dirty&&!inRange(bounds,p,range))continue
      court.cull(p,zoom,camera)
      // A teleport may hide just the root, retaining tiers and hysteresis.
      // Track one outstanding row until the builder really clears its list.
      // While hidden the next inner update always forces wardView.sync.
      if(!court.root.visible&&(visible||item.dirty?.tier===3))item.dirty=court.rows.find(pending)
    }
  }
}
