import {hollows} from './hollows.js'
import {datum} from './relief.js'

// Neither the western survey nor the southern reserve contains a reach
// of irrigationPlan. Draw from the existing shallow pan. The mesh and
// its bed both sit 32 mm below their gameplay datums (see shallowPools).
export const pan=hollows.find(h=>h.x===-1560&&h.z===3480)
export const station={x:pan.x-3,z:pan.z+13.3,y:pan.level-.032}
export const point=(x,z)=>[station.x+x,station.z+z]
export const soil=(x,z)=>datum(...point(x,z))-pan.level
export const deck=1.28,walkZ=-1.85,landing=.29
export const outlets=[
  {z:3.18,end:[-35.1,2.1]},
  {z:4.22,end:[-15.3,9.05]}
]
export const lever={arm:5.2,pivot:2.86,low:.28,high:.81,bail:.145,period:9.6}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
// The bail pin hangs at a fixed distance from the end of the sweep.
// Turn the shallow scoop on its trunnions at each end of the stroke.
export function stroke(t){
  const {period,arm,pivot,low,high,bail}=lever
  const u=(t/period%1+1)%1
  const lift=smooth((u-.14)/.315)-smooth((u-.65)/.32)
  const angle=low+(high-low)*lift
  const tip=1.77*(1-smooth(u/.135)+smooth((u-.97)/.03))+
    1.82*(smooth((u-.455)/.093)-smooth((u-.568)/.082))
  return {angle,tip,x:arm*Math.cos(angle),y:bail+arm*(Math.sin(angle)-Math.sin(low)),
    pole:pivot+arm*Math.sin(low)-bail,
    pour:smooth((u-.49)/.038)-smooth((u-.564)/.042)}
}

function tour(id,name,points){
  const path=points.map(([x,z,a,b,pitch=-.12,wait=0])=>[...point(x,z),...point(a,b),pitch,0,wait])
  return {id:'sluice-fields/'+id,name,path}
}
const turn=[7.5,walkZ,4.9,0,-.39,.8],wash=[15,walkZ,16.3,-3.2,-.52,1.25]
export const sluiceFieldsWalks=[
  tour('flume','沿田笕上桔槔渡',[
    [-34,-5,-35,2,-.15],[-33,.36,-35,2,-.33,1],[-21,.48,-14,2.7],[-14,.55,0,0,.04],
    [-13,walkZ,-6,walkZ],[-9,walkZ,0,0,.03],[-4,walkZ,3,0,.01],
    [1.3,walkZ,4,0,-.16,2],turn
  ]),
  tour('gates','看浅斗翻水和双扇分流',[
    turn,[7.5,1.6,4.8,0,-.33],[7.5,4,3,3,-.24],[5,4,2.8,3.7,-.38,1.3],
    [5,3.02,3.86,0,-.16,10],[7.5,3.02,9,-2],[7.5,walkZ,14,walkZ,-.23],
    [10.2,walkZ,15,walkZ,-.34],[13.4,walkZ,16,-3,-.22],wash
  ]),
  tour('wash','从浣具水阶回望长笕',[
    wash,[15.8,-1.12,14.4,-.3,-.51,.8],[14,walkZ,10,walkZ,.08],
    [10,walkZ,0,0,.02],[5.4,walkZ,3.6,0,-.17,1.1],[-3,walkZ,-13,0,-.17],
    [-9.5,walkZ,-15,0,-.27],[-13,walkZ,-16,.5,-.11],[-17,.48,-4,3.3,-.04,1]
  ])
]

// World-space camera and aim points, ready for a PerspectiveCamera.
export const sluiceFieldsViews=[
  ['笕尾入畦',-32,.1,null,-35,2.1,.53],
  ['挑杆与石砣',-4.8,walkZ,deck+1.62,1.2,0,2.66],
  ['翻斗入槽',5,3.02,deck+1.62,3.65,0,2.21],
  ['双闸',5,4,deck+1.62,2.6,3.7,1.86],
  ['浣具水阶',13.4,walkZ,landing+1.62,16.1,-3.1,.59],
  ['陂田全景',-7,36,40,-9,1.2,.8]
].map(([name,x,z,h,a,b,k])=>({
  name,
  // Do not build an elevation grid when just enumerating walk names.
  get eye(){
    return [station.x+x,h===null?datum(...point(x,z))+1.62:station.y+h,station.z+z]
  },
  target:[station.x+a,station.y+k,station.z+b]
}))
