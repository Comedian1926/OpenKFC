// The existing exact containment test requires every corner to be behind
// one wall. In particular the minimum corner must lie on the correct side
// of the eye on each axis. Index only necessary signs, never infer coverage.
export function wallOctants(){
  const lists=Array.from({length:8},()=>[])
  function rebuild(planes){
    for(const list of lists)list.length=0
    for(const f of planes){
      // Rotated faces have no fixed world-space horizontal signs.
      let positive=0,negative=0
      if(!f.rotated){
        const axis=f.side?1:4,lateral=f.side?4:1
        if(f.dir<0)positive|=axis
        else negative|=axis
        if(f.left>=0)positive|=lateral
        if(f.right<=0)negative|=lateral
      }
      if(f.low>=0)positive|=2
      if(f.high<=0)negative|=2
      for(let i=0;i<8;i++)if((i&positive)===positive&&!(i&negative))lists[i].push(f)
    }
  }
  function candidates(min,eye){
    return lists[(min.x>eye.x?1:0)|(min.y>eye.y?2:0)|(min.z>eye.z?4:0)]
  }
  return {rebuild,candidates}
}
