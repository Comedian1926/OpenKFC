import standard from './standard.json' with {type:'json'}
import {sources,sampleRate} from './sources.js'
import clips from './clips.json' with {type:'json'}

// Game code asks for a role in the motion, never an exporter-specific name.
// Bind native tracks only to their own skeleton, including named walkers.
export {standard}
export const nativeClips={
  ...Object.fromEntries(Object.entries(standard).map(([key,clip])=>[key,[clip.name]])),
  idle:[standard.idle.name,'Idle','root|Idle01'],walk:[standard.walk.name,'Walk'],
  takeoff:['Jump_Start'],air:['Jump_Loop'],land:['Jump_Land'],glide:['Glide']
}
export function nativeClip(clips,key){
  return clips.find(clip=>nativeClips[key].includes(clip.name))
}

export const strideNames=Object.keys(sources).filter(key=>sources[key].layer==='stride')
export const motions=Object.fromEntries(Object.entries(sources).map(([key,{layer,loop=false}])=>{
  const frames=clips[key]
  return [key,{frames,duration:(frames.length-1)/sampleRate,layer,loop}]
}))

// Cadence scales the length of both the animation and the planted step.
// The lane clock continues to own actual travel and family spacing.
const gaits={
  regular:{stride:1,swing:1},
  elder:{stride:.86,swing:.62,prefer:'formal'},
  broad:{stride:.96,swing:.83},
  tall:{stride:1.04,swing:1.06},
  child:{stride:.90,swing:1.24,prefer:'walk'},
  formal:{stride:.94,swing:.68,prefer:'formal'},
  basket:{stride:1,swing:.84,prefer:'carry'}
}
export function gaitFor(citizen,model,appearance){
  if(model==='han-basket')return gaits.basket
  if(citizen.role==='孩童')return gaits.child
  if(appearance?.age==='elder')return gaits.elder
  if(citizen.court||model==='han-minister'||/医者|书坊/.test(citizen.occupation))return gaits.formal
  if(appearance?.width>1.07)return gaits.broad
  if(appearance?.height>1.77)return gaits.tall
  return gaits.regular
}
