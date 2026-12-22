// The paired-house and service-wing searches repeatedly test a lane against
// the same mixture of walls, houses, stoops and stalls. Their initial bounds
// are immutable for one search. Keep the numbers as doubles, in page space,
// and apply the clearance after adding the two half-extents as before.
export function laneOverlap(lots,yards){
  const fixedLots=lots.length,fixedYards=yards.length
  const boxes=new Float64Array(4*(fixedLots+fixedYards))
  let cursor=0
  for(const list of [lots,yards])for(const o of list){
    boxes[cursor++]=o.x
    boxes[cursor++]=o.z
    boxes[cursor++]=o.w
    boxes[cursor++]=o.d
  }
  return ({x,z,w,d},pad=0,continuation=false)=>{
    for(let k=0;k<boxes.length;k+=4){
      if(Math.abs(boxes[k]-x)<boxes[k+2]+w+pad&&Math.abs(boxes[k+1]-z)<boxes[k+3]+d+pad)return true
    }
    // Read the short, growing tails live. A failed pair rolls back lots.length.
    // A continued row always follows a freshly appended, unique passage.
    for(let i=fixedLots;i<lots.length;i++){
      const o=lots[i]
      if(Math.abs(o.x-x)<o.w+w+pad&&Math.abs(o.z-z)<o.d+d+pad)return true
    }
    const end=yards.length-(continuation?1:0)
    for(let i=fixedYards;i<end;i++){
      const o=yards[i]
      if(Math.abs(o.x-x)<o.w+w+pad&&Math.abs(o.z-z)<o.d+d+pad)return true
    }
    return false
  }
}
