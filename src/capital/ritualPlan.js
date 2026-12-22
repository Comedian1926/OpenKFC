import {courtOffset} from './scale.js'

// Game staging, not a claim about the historical position of court music.
// World X/Z dimensions are used by the map. The upper stage faces the road.
export const ritualLots=[-1,1].map(s=>({
  id:s<0?'ritual/bells':'ritual/drums',name:s<0?'西悬钟楼':'东建鼓楼',
  x:27*s,z:-238,w:16.4,d:20.4,s
}))
export const ritualPaths=ritualLots.flatMap(({s})=>[
  [25.6*s,-218.6,37.2,3.8],[22.3*s,-226.94,3.15,12.88],
  [25.6*s,-255.4,37.2,3.8],[31*s,-236.98,3.8,33.04]
])

// Cross an upper hall and the public undercroft on the same visit.
export function ritualWalk(s){
  const path=[
    [0,-204,31,-206,.24],[0,-218.6,27,-238,.27],[15,-218.6,27,-238,.31],
    [22.3,-218.6,22.3,-235,.18],[22.3,-227.55,22.3,-238,.27],
    [22.3,-244.29,22.3,-249,.04],[24.4,-244.29,27,-238,.14],
    [24.4,-241.62,27,-238,.06,0,.83],[24.4,-244.29,20,-255,.18],
    [19.58,-244.29,0,-316,.18,0,1.1],[19.58,-240,0,-238,.06,0,.74],
    [19.58,-244.29,22.3,-233,-.2],[22.3,-244.29,22.3,-227.55,-.39],
    [22.3,-227.55,22.3,-224,.04],[31,-227.55,31,-248,.17],
    [31,-242,31,-254,.12],[31,-255.4,0,-316,.19],
    [0,-255.4,0,-316,.18],[0,-269,0,-316,.26,0,.82]
  ]
  return path.map(([x,z,a,b,...pose])=>[s*x,z+courtOffset,s*a,b+courtOffset,...pose])
}
