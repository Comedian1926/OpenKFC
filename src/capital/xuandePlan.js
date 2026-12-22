import {axis} from './scale.js'

// A fictional ceremonial approach outside the old five openings. Leave
// both 144 m side gate approaches open and retain the original wall frame.
export const xuandeZ=axis.宣德门+13.3
export const gateTowers=[-1,1].flatMap(s=>[
  {name:(s<0?'西':'东')+'承仪阙',x:s*35,z:xuandeZ,w:20.4,d:14,bays:7,use:'que'},
  {name:(s<0?'西':'东')+'外仪楼',x:s*77,z:xuandeZ,w:18,d:13,bays:5,use:'watch'}
])
export const gateGalleries=[-1,1].flatMap(s=>[
  [xuandeZ,[48.5,52,55.4,59.16,62.53,65.07].map(x=>s*x)],
  [axis.宣德门+8.3,[90.5,94,97.5,101.6,105.6,109.1,112.74,116.13,120.56,124.93,129,132].map(x=>s*x)]
])
// Old gate pavilions project 6.624 m past their centres. The crossing
// runs south of both flights, between the steps and the first shop row.
const crossing=xuandeZ+2.7
export const gatePaths=[[-131,xuandeZ-5,-89,xuandeZ-5,4.1],[89,xuandeZ-5,131,xuandeZ-5,4.1],
  [-89,xuandeZ+12.2,-22,xuandeZ+12.2,3.6],[22,xuandeZ+12.2,89,xuandeZ+12.2,3.6]]
for(const s of [-1,1]){
  gatePaths.push([s*89,xuandeZ-5,s*89,xuandeZ+12.2,3.3],
    [s*22,xuandeZ+12.2,s*22,crossing,3.4],[s*22,crossing,0,crossing,3.4],
    [s*56,xuandeZ+12.2,s*56,xuandeZ,3.2],[s*48.5,xuandeZ,s*65,xuandeZ,3.9])
}

export function ascendQue(s){
  const x=35*s,z=xuandeZ
  return [
    [0,z+32,x,z,.28],[0,crossing,x,z,.27],[22*s,crossing,x,z,.28],
    [22*s,z+12.2,x,z,.33],[x,z+12.2,x,z,.41],[x,z,x-7,z,.06],
    [x-7,z,x-7,z-3.25,.03],[x-7,z-3.25,x+6,z-3.25,.43],
    [x+6,z-3.25,x+6,z+3,.05],[x+6,z+3,0,z,.11],
    [x,z+3,0,z-13.3,.17,0,1.06],[x+6,z+3,x+6,z-3.25,.09],
    [x+6,z-3.25,x-6,z-3.25,-.41],[x-7,z-3.25,x-7,z,.09],[x-7,z,x,z,.01],
    [x,z,x,z+11,-.09],[x,z+12.2,56*s,z,.06],[56*s,z+12.2,56*s,z,.13],
    [56*s,z,77*s,z,.17],[64*s,z,77*s,z,.16],[64*s,z+12.2,77*s,z,.19],
    [77*s,z+12.2,77*s,z,.26],[77*s,z,0,z,.12,0,.61],[77*s,z+12.2,x,z,.19,0,.71]
  ]
}
