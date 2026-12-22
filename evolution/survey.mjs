// Fast, deterministic exploration in the real gameplay modules. The browser
// checks the corresponding player-facing controls separately.
import {worldAt} from '../src/game/clock.js'
import {windReading} from '../src/game/windCompass.js'
import {hourLabel} from '../src/game/almanac.js'
import {errand} from '../src/game/errand.js'
import {scenarios} from './catalog.mjs'

export function survey(){
  const results=Object.fromEntries(scenarios.map(({id})=>[id,{samples:0,failures:0}]))
  function check(id,pass,example){
    const r=results[id]
    r.samples++
    if(!pass){
      r.failures++
      r.example??=example
    }
  }
  const inventory={item:{ownerId:'player'}}
  for(let h=0;h<48;h++){
    const now=worldAt(h*3600+600)
    for(let n=0;n<6;n++){
      const next=worldAt(now.forecast.next+n*3600)
      const label=hourLabel(now,next)
      check('forecast',label.includes(next.label)&&label.includes('明日')===(next.day>now.day),
        {seconds:now.seconds,time:now.label,index:n,label,nextDay:next.day>now.day})
    }
    for(const seconds of [h*3600+120,now.seconds]){
      const {watch}=worldAt(seconds)
      if(watch.moving||watch.place!=='fire-watch')continue
      for(const y of [.62,3.83,7.05])for(const dz of [0,1.04,2,20]){
        const p={x:watch.x,y,z:watch.z+dz}
        const upstairs=y>watch.y&&dz<=3
        for(const [id,detail] of [
          ['watchtower',errand(inventory,watch,p).detail],
          ['compass',windReading(p,{...watch,quest:true})]
        ]){
          const floor=/一楼|一层|底层/.test(detail)
          check(id,upstairs?floor&&!/已在此处|面向巡卒/.test(detail):!floor,{seconds,p,detail,upstairs})
        }
      }
    }
  }
  return results
}
