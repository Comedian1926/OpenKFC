// Only throttle presentation. A missed sample accumulates time while the
// simulation continues. Zero Hz requests a sample every tick.
export function sampleDelta(clock,now,dt,hz,offset,continuous,force=false){
  const bucket=Math.floor(now*hz+offset)
  if(hz&&!force&&continuous&&clock.hz===hz&&clock.bucket===bucket)return null
  const elapsed=continuous&&clock.at!==undefined?Math.max(dt,now-clock.at):dt
  clock.at=now
  clock.hz=hz
  clock.bucket=bucket
  return elapsed
}
