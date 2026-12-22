import {Vector3} from 'three'
import {datum} from '../capital/relief.js'
import {riderSignal} from './rider.js'

// One clock per running street or replay. Inputs are valid for this tick.
// Travel stores height relative to terrain. Perception uses world height.
export function streetFrames(){
  let last=0,previous=null
  const inferred=new Vector3()
  return function frame({now,position,zoom=1,quiet=false,camera,time=quiet?3:1,
      wet=0,ride=null,start,heroFall=null}){
    const dt=Math.max(0,now-last)
    last=now
    const {x,y,z}=position
    // Explicit null disables contacts in camera tours. Standalone replays
    // can omit start, or supply just a mounted speed and heading.
    if(start===undefined){
      start=previous&&inferred.copy(previous)
      if(ride?.mode==='riding'&&ride.speed>0&&(!start||Math.abs(y-start.y)>.55)){
        start=inferred.set(x-Math.sin(ride.heading)*ride.speed*dt,y,
          z+Math.cos(ride.heading)*ride.speed*dt)
      }
    }
    previous??=new Vector3()
    // Physics may correct the live controller later in this tick. Keep
    // the same proposed position for every observer until the next tick.
    previous.copy(position)
    const viewer={x,y:y+datum(x,z),z}
    const events={rider:riderSignal(ride),heroFall}
    return {now,dt,position:previous,viewer,start,zoom,camera,time,wet,quiet,ride,events}
  }
}
