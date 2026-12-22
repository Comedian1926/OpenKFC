// Three starts its RAF in renderer.init(), long before the synchronous city
// draw. Multiple callbacks can still be dated before that draw finished.
// Don't put stale idle frames ahead of the first controller response.
export function firstPresentation(renderer,frame,travel,busy,log){
  const submitted=performance.now()
  const {yaw,pitch,zoom}=travel.state
  const stats=log?(log.presentation={submitted,skipped:[]}):null
  let previous=-Infinity
  renderer.setAnimationLoop(now=>{
    const input=!!(travel.keys.size||travel.pad.x||travel.pad.y||busy()||
      yaw!==travel.state.yaw||pitch!==travel.state.pitch||zoom!==travel.state.zoom)
    const stale=Number.isFinite(now)&&now<=submitted
    // A frozen/coarse timestamp must not hold the loop indefinitely.
    if(stale&&!input&&now>previous){
      previous=now
      stats?.skipped.push(now)
      return
    }
    // From the first fresh callback or live input onwards run the normal
    // animation loop. No fence, timeout or change to steady frame pacing.
    renderer.setAnimationLoop(frame)
    if(stats)Object.assign(stats,{callback:performance.now(),raf:now,input})
    // An old timestamp can predate the previous simulation step, yielding
    // zero dt despite a held key. Use the callback clock with the usual cap.
    frame(stale?performance.now():now)
  })
}
