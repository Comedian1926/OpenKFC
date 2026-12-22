// Both the offline baker and the runtime use these slots. Keep this
// manifest independent of the baked file so a clean checkout can rebuild it.
export const sampleRate=30
export const sources={
  chest:{file:'Hit_to_the_chest',layer:'recovery'},
  head:{file:'Hit_to_the_head',layer:'recovery'},
  back:{file:'Hit_knockback',layer:'recovery'},
  rise:{file:'Move_get_up_from_the_ground',layer:'recovery'},
  walk:{file:'Walk_forwards',layer:'stride',loop:true},
  formal:{file:'Walk_formal',layer:'stride',loop:true},
  carry:{file:'Walk_carrying',layer:'stride',loop:true},
  jog:{file:'Run_jog_forwards',layer:'stride',loop:true},
  relaxed:{file:'Idle_relaxed',layer:'upper',loop:true},
  wait:{file:'Idle_arms_folded_waiting',layer:'upper',loop:true},
  talk:{file:'Idle_talking',layer:'upper',loop:true},
  present:{file:'Action_interact',layer:'upper'},
  reach:{file:'Action_pick_up_from_a_table',layer:'upper'}
}
