import {gateCarving} from './gateCarving.js'
import {meshWriter} from '../architecture/mesh.js'

// Stone piers leave the central processional way and four side passages
// clear. Dimensions are shared with the movement and shadow geometry.
export const imperialPiers=[-8.1,-3.42,3.42,8.1]
export const pierWidth=1.44

// 《东京梦华录》卷一·大内 records five gates, not their widths.
// On the existing 24 m frontage each open leaf covers half its own bay.
export function imperialOpenings(width){
  const edges=[-width/2,...imperialPiers,width/2]
  return edges.slice(1).map((edge,i)=>[
    edges[i]+(i?pierWidth/2:0),
    edge-(i<imperialPiers.length?pierWidth/2:0)
  ])
}

export function imperialFront(materials,w,d,h,clearance){
  const m=meshWriter(materials)
  const stone=0xc4bcb1,cap=0xd9cfc0,red=0x8b3930,green=0x345c58
  const edge=d/2,half=w/2
  for(const face of [0,2]){
    m.face(face)
    // Alternating ashlar courses, joints staggered on the faces of the piers.
    const course=clearance/14
    for(const x of [...imperialPiers,-half-.75,half+.75]){
      for(let row=0;row<14;row++){
        if(Math.abs(x)<half&&row>=3&&row<7){
          if(row===3)gateCarving(m,x,5*course,edge,4*course)
          continue
        }
        const y=(row+.5)*course
        const n=1+(row%2)
        for(let j=0;j<n;j++){
          const b=pierWidth/n
          m.box(x+(j-(n-1)/2)*b,y,edge+.091,b-.012,course-.013,.25,
            (row+j)%3===0?0xaaa295:stone,'stone')
        }
      }
      for(const y of [.18,clearance-.18])m.box(x,y,edge+.12,1.62,.36,.38,cap,'stone')
    }
    const posts=[-half,...imperialPiers,half]
    for(let i=0;i<posts.length-1;i++){
      const x=(posts[i]+posts[i+1])/2,span=posts[i+1]-posts[i]
      m.box(x,clearance+.21,edge+.13,span-.1,.42,.48,stone,'stone')
      m.box(x,clearance+.52,edge+.17,span-.02,.16,.53,cap,'stone')
      // Red soffits and transverse joists are visible from the passage.
      for(const z of [.38,1.38])m.box(x,clearance-.105,z,span,.21,.24,0x592e25)
    }
    for(const [dy,width,depth,col] of [[-1.19,.24,.42,stone],[-.96,.13,.56,cap],[-.22,.36,.78,stone]]){
      m.box(0,h+dy,edge+.17,w+3.8,width,depth,col,'stone')
    }
    m.box(0,h-.13,edge+.93,w+3.8,.26,1.92,stone,'stone')
    const bays=12,span=(w+3.3)/bays
    for(let i=0;i<=bays;i++){
      const x=(i-bays/2)*span
      for(let j=0;j<3;j++){
        m.box(x,h-1.01+j*.21,edge+.36+j*.1,.34+j*.28,.18,.36+j*.16,j===1?green:red)
      }
      m.box(x,h+.39,edge+1.65,.155,.86,.155,red)
      m.lathe(x,h+.82,edge+1.65,[[.104,0],[.117,.07],[.092,.13],[0,.22]],0xc19958,'wood',8)
      if(i===bays)continue
      const centre=x+span/2
      m.panel('beamPaint',centre,h-.665,edge+.1,span-.62,.38,0xc9c0a0,[0,0,2,1])
      for(const y of [.21,.66])m.box(centre,h+y,edge+1.65,span,.095,.12,red)
      for(let j=-2;j<=2;j++)m.box(centre+j*span/6,h+.43,edge+1.65,.065,.44,.074,green)
    }
  }
  return m.finish('宣德门·五门石座与朱栏')
}
