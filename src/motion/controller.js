import {AnimationMixer,LoopOnce,MathUtils} from 'three'
import {nativeClip,nativeClips,motions,standard} from './library.js'
import {upperBody} from './upperBody.js'

// Each skeleton owns its mixer and clocks. Clips and joint samples are
// immutable and shared. Movement, collision and the choice of task stay
// with the player or resident, so there is no second source of root motion.
export function motionController(root,clips,{mixer=new AnimationMixer(root)}={}){
  const actions={},tracks=[]
  for(const key of Object.keys(nativeClips)){
    const clip=nativeClip(clips,key)
    if(!clip)continue
    const action=mixer.clipAction(clip)
    const jump=key==='takeoff'||key==='land'
    if(jump||standard[key]?.loop===false){
      action.setLoop(LoopOnce,1)
      action.clampWhenFinished=true
      if(jump)action.timeScale=1.6
    }
    action.setEffectiveWeight(0)
    actions[key]=action
    tracks.push(action)
  }
  const state=root.userData.motion={base:null,upper:null}
  let overlay
  function start(key,phase=0){
    const action=actions[key]
    if(!action)throw new Error(root.name+' has no '+key+' clip')
    if(state.base)reset()
    action.reset().setEffectiveWeight(1).play()
    action.time=phase*action.getClip().duration
    state.base=key
    return action
  }
  // Blend from the actual weights, including interrupted transitions.
  // The unused fraction goes to the current idle, landing or air action.
  function blend(key,walk=0,run=0,mix=1){
    const base=actions[key]
    if(!base||walk&&!actions.walk||run&&!actions.run)throw new Error(root.name+' cannot blend '+key)
    state.base=key==='idle'&&walk>.5?'walk':key
    for(const a of tracks){
      const target=(a===base?1-walk-run:0)+(a===actions.walk?walk:a===actions.run?run:0)
      const value=MathUtils.lerp(a.weight,target,mix)
      if(target<=0&&value<.0001){
        if(a.isScheduled())a.stop().setEffectiveWeight(0)
      }else{
        if(!a.isScheduled())a.play()
        a.setEffectiveWeight(value)
      }
    }
  }
  function restore(){overlay?.restore()}
  function interrupt(){
    overlay?.clear()
    state.upper=null
  }
  function reset(){
    interrupt()
    for(const a of tracks)a.stop().setEffectiveWeight(0)
    state.base=null
  }
  function upper(key,seconds,weight,dt){
    if(key){
      const clip=motions[key]
      if(clip?.layer!=='upper')throw new Error('Unknown upper motion '+key)
      if(!clip.loop&&seconds>=clip.duration||weight<=0)key=null
    }
    if(key&&overlay===undefined)overlay=upperBody(root)
    if(!overlay||!key&&!state.upper)return
    if(!overlay.apply(key,seconds,weight,dt))state.upper=null
    else if(key)state.upper=key
  }
  function advance(dt){
    restore()
    mixer.update(dt)
  }
  return {actions,mixer,start,blend,advance,restore,interrupt,reset,upper}
}
