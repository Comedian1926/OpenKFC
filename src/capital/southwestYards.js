import {facing} from './bearing.js'
import {northYards} from './northYards.js'

// Dimensions in the host house frame, looking out along +Z. The two
// western homes share a side passage. Opposite, the open yard has a
// second exit between the granary and the back of the house.
const wall=(x,z,w,h,turn=0)=>({kind:'wall',x,z,w,d:.32,h,turn})
const gate=(x,z,w)=>({kind:'gate',x,z,w,d:.86,h:3.04,turn:0})
const tree=(x,z,size,seed)=>({kind:'tree',x,z,w:.44,d:.44,h:5.2,size,seed,turn:0})
const shrub=(x,z,size,seed)=>({kind:'shrub',x,z,size,seed})
const shed=(kind,x,z,w,d,turn)=>({kind,x,z,w,d,turn})
// Local to the tripod. Leave the west side and the granary approach bare.
// Centre, outer radius, rim height, contents (zero denotes an empty sieve).
export const trays=[
  [.23,-1.04,.645,.128,0xe2ac53],
  [1.81,.94,.419,.164,0x9b522d],
  [.296,1.069,.447,.091,0]
]
export const yards={
  ...northYards,
  人字门厦:[
    gate(-5.3,3.7,2.42),
    wall(-6.55,-7.12,12.1,1.86),wall(-.58,-5.13,4.23,1.86,1),
    tree(4.87,4.74,6.52,834),tree(-2.02,-5.28,7.9,151),
    shrub(-4.48,3.29,.68,54),shrub(4.39,3.88,.84,25)
  ],
  通檐廊:[
    shed('tile',-5.93,1.41,4.72,2.66,3),
    shed('wood',-9.83,-5.49,4.42,2.45,0),
    {...wall(-8.17,3.42,1.88,1.67),vine:1},wall(-13.37,3.42,3.28,1.67),
    wall(-14.94,-.14,7.24,1.5,1),
    tree(-12.96,1.81,8.72,631),shrub(-7.69,3.88,.65,12),
    shrub(-14.28,2.7,.94,483),shrub(-4.73,-1.49,.89,87)
  ],
  竹帘半廊:[
    shed('wood',5.96,1.97,4.12,2.47,1),
    tree(7.84,4.22,8.24,791),shrub(7.86,3.47,.63,47),
    wall(7.81,3.09,1.45,1.28),{...wall(5.8,-5.67,3.47,1.73),vine:-1},
    wall(4.19,-4.36,2.72,1.73,3),
    tree(5.81,-3.65,6.25,189)
  ],
  山面窗厦:[
    shed('tile',-8.07,-6.42,5.32,2.82,0),
    wall(-5.69,3.53,3.54,1.83),wall(-4.17,1.64,3.87,1.83,3),
    tree(-4.97,4.62,6.42,309),
    shrub(-7.23,3.98,.82,749),shrub(-4.4,4.06,.75,341),
    shrub(-5.12,-5.37,.92,526),
    {kind:'rack',x:-5.92,z:2.76,w:3.14,d:.85,h:1.86,turn:2},
    {kind:'grain',x:-8.02,z:-1.55,w:.53,d:.53,h:2.04,turn:0}
  ]
}

// Attach only plain data to the parcel for transfer from the planning
// worker. Rotations use half extents in the part's own horizontal axes.
export function yardContacts(lot,front){
  const [c,s]=facing(lot),parts=[]
  for(const item of yards[front]){
    const {kind,x,z,w,d,h,turn}=item
    if(kind==='shrub')continue
    const [a,b]=facing(lot,turn),axis=[a,-b]
    const X=lot.x+c*x+s*z,Z=lot.z-s*x+c*z
    if(kind==='gate'){
      for(const sign of [-1,1]){
        const offset=sign*(w/2-.24)
        parts.push({x:X+a*offset,z:Z-b*offset,w:.14,d:.16,axis,h:2.56,min:0})
      }
      parts.push({x:X,z:Z,w:w/2,d:d/2,axis,h,min:2.35,pitch:'wicket'})
    }else{
      const part={x:X,z:Z,w:w/2,d:d/2,axis,h,min:0}
      if(kind==='wood'||kind==='tile')part.shed=item
      parts.push(part)
    }
  }
  return parts
}
