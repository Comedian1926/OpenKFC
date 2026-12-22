import {facing} from './bearing.js'
import {lanternWards,lanternWardWalk} from './lanternWardPlan.js'

const titles={
  estate:'穿厅访厢登寝楼',
  weavers:'穿堂访两厢',
  tenants:'访双租间与共灶',
  court:'绕影壁访后堂'
}

function circuit(court){
  const {id,name,kind,route,visits}=court,[c,s]=facing(court)
  // Blind courts already retrace the stairs or rear room. Through courts
  // turn back at the far alley. Keep the surveyed bends in both directions.
  const closed=route[0].every((v,i)=>v===route.at(-1)[i])
  const end=closed?(route.length-1)/2:route.length-1
  const outward=route.slice(0,end+1),homeward=outward.slice()
  // Insert from the far end so each junction keeps its original segment.
  // A spur belongs to one bank, even where the shared lane changes sides.
  for(const {index,junction,room,look,use} of [...visits].sort((a,b)=>b.index-a.index||b.at-a.at)){
    const side=c*(room[0]-junction[0])-s*(room[1]-junction[1])
    const leg=side>0?outward:homeward
    // Ease towards the cot to clear the metre inset from the party wall
    // too. The rental doors themselves are only .95 m off the centre line.
    const stop=use==='pair'?room.map((v,i)=>v+(look[i]-v)*.16):room
    leg.splice(index,0,junction,[...stop,look],junction)
  }
  // The curated guide sets the upstairs window view and stair pitch at
  // the midpoint. Mirror each bank separately, then join at that window
  // (or the rear room or alley), even with unequal room counts.
  function mirror(leg){
    const route=leg.concat(leg.slice(0,-1).reverse())
    return lanternWardWalk({...court,route}).path
  }
  const a=mirror(outward),b=mirror(homeward)
  const path=a.slice(0,(a.length-1)/2).concat(b.slice((b.length-1)/2))
  return {id:id+'/visit',name:name+'·'+titles[kind],path,courtId:id}
}

export const lanternVisits=lanternWards.map(circuit)
