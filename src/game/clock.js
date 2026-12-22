import {defaultSeed,forecastAt} from './forecast.js'
import {watchPosition} from './schedule.js'

export const rate=12
const branches='子丑寅卯辰巳午未申酉戌亥'
const pad=n=>String(n).padStart(2,'0')

// World seconds since noon on day one. No device time or renderer state enters
// the schedule. A fixed versioned seed and this timestamp reconstruct the fade.
export function worldAt(seconds,seed=defaultSeed){
  const absolute=43200+seconds
  const day=1+Math.floor(absolute/86400)
  const hour=Math.floor(absolute/3600)%24,minute=Math.floor(absolute/60)%60
  const phase=hour<5||hour>=19?3:hour<8?0:hour<17?1:2
  const branch=branches[Math.floor((hour+1)/2)%12]+'时'
  const forecast=forecastAt(seed,seconds,rate)
  const watch=watchPosition({seconds,hour,forecast})
  return {seconds,seed,day,hour,minute,phase,branch,label:pad(hour)+':'+pad(minute),forecast,watch}
}

export function createClock(seconds=0,seed=defaultSeed){
  let now=worldAt(seconds,seed),remainder=0
  // Carry fractional microseconds instead of losing one fraction per frame.
  function advance(dt){
    if(!Number.isFinite(dt)||dt<=0)return
    const total=dt*rate*1e6+remainder
    const ticks=Math.round(total)
    remainder=total-ticks
    if(ticks)now=worldAt((Math.round(now.seconds*1e6)+ticks)/1e6,seed)
  }
  function wait(target){
    if(!Number.isFinite(target)||target<=now.seconds||target>now.seconds+86400)return false
    now=worldAt(target,seed)
    remainder=0
    return true
  }
  return {get now(){return now},advance,wait}
}
