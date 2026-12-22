// Node tools consume exactly the same deterministic recipe as the player.
export function buildNow(recipe){
  for(;;){
    const step=recipe.next()
    if(step.done)return step.value
  }
}

export async function buildOverFrames(recipe,progress,budget=12,checkpoint){
  let resume=performance.now(),previous
  for(;;){
    const {value,done}=recipe.next()
    if(done)return value
    if(value&&value!==previous){
      previous=value
      await progress(value)
    }
    const ready=checkpoint?.()
    if(ready){
      await ready
      resume=performance.now()
      continue
    }
    if(performance.now()-resume<budget)continue
    if(globalThis.scheduler?.yield)await globalThis.scheduler.yield()
    else await new Promise(resolve=>setTimeout(resolve,0))
    resume=performance.now()
  }
}
