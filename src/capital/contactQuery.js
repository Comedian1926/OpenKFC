// A 12 m cell can contain an entire pagoda, including every stair and
// baluster on every floor. Refine only busy cells, in original insertion
// order. The cell owns static footprints, never the live clearance or top.
// At most 64 lists of 2,048 existing references per controller. Hash
// collisions evict old lists. No streamed parcels or moving bodies enter.
const slots=64,maxCell=2048
export function contactQuery(){
  const cache=new Array(slots)
  return (cell,x,z,radius)=>{
    if(cell.length<32||cell.length>maxCell||!(radius<=2))return cell
    // Round up foot, mount and wider probes on the half-metre grid.
    const i=Math.floor(x*2),j=Math.floor(z*2)
    const pad=radius<=.25 ? .25 : radius<=.5 ? .5 : 2
    const slot=(i+11*j+pad*20)&(slots-1)
    const entry=cache[slot]
    if(entry&&entry.cell===cell&&entry.i===i&&entry.j===j&&entry.pad===pad)return entry.list

    // Compare against the nearest tile edges with the same subtraction
    // as the exact test. Keep pitched and oriented shapes unconditionally:
    // their top and ceiling can use different footprints.
    const list=[],left=i/2,right=left+.5,near=j/2,far=near+.5
    for(const o of cell){
      if(!o.axis&&!o.roof&&(left-o.x>o.w+pad||o.x-right>o.w+pad||
        near-o.z>o.d+pad||o.z-far>o.d+pad))continue
      list.push(o)
    }
    cache[slot]={cell,i,j,pad,list}
    return list
  }
}
