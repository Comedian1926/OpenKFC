import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {place} from '../craft.js'
import {rearOpening} from './shopBacks.js'
import {vermilionRoom} from './vermilionRooms.js'

const wood=0x7c472d,ink=0x462d25,patina=0x445752
// Wall-borne awnings span the full loading face without a line of posts
// across the narrow lanes. The existing stair/ceiling sets the height.
export function loadingEaves(town,art,structures,obstacle){
  for(const {frontage:p} of structures){
    const key=vermilionRoom(p)
    if(!key)continue
    const [lo,hi]=rearOpening(key)
    const m=meshWriter(art),s=Math.sign(p.x),tea=key.endsWith('Tea')
    const span=p.w/2-.06,depth=tea?2.66:p.f===3?2.41:2.18
    const shade=tea?0x6d7471:key==='orchard'?0x786b5f:0x736f67
    const h=t=>3.86-.83*t+.218*t*t
    const point=(x,t,dy)=>[x,h(t)+dy,-depth*t]
    const count=32,pitch=span*2/count
    for(let j=0;j<count;j++){
      const a=-span+j*pitch,b=a+pitch
      for(let k=0;k<4;k++){
        const u=k/4,v=(k+1)/4
        m.quad('tiles',shade,point(a,u,0),point(b,u,0),point(b,v,0),point(a,v,0),
          [a/1.92,-u*depth/1.92,b/1.92,-v*depth/1.92])
        m.quad('wood',wood,point(a,u,-.134),point(a,v,-.134),point(b,v,-.134),point(b,u,-.134),undefined,.71)
        m.beam(point(a,u,-.14),point(a,v,-.14),.068,.093,ink,'wood',true)
      }
      m.box((a+b)/2,h(1)-.068,-depth,pitch-.007,.138,.059,shade,'drip')
    }
    for(const t of [0,.49,.91])
      m.box(0,h(t)-.22,-depth*t,span*2+.11,.152,.171,tea?patina:ink)
    for(const x of [-6.62,-3.36,0,3.36,6.62]){
      if(x>lo-.24&&x<hi+.24)continue
      m.box(x,3.159,-.175,.196,1.28,.193,ink)
      m.beam([x,3.59,-.146],[x,3.067,-depth*.96],.149,.183,wood,'wood',true)
      m.beam([x,2.62,-.146],[x,3.247,-depth*.59],.119,.126,ink,'wood',true)
    }
    for(const x of [-span,span])for(let i=0;i<4;i++)
      m.beam(point(x,i/4,-.05),point(x,(i+1)/4,-.05),.144,.22,ink,'wood',true)
    for(const x of [lo-.43,hi+.43])silkLamp(m,x,3.03,-.79,tea?.82:.68)
    const x=s*21,z=p.z
    place(town,m.finish('南御街·卸货檐'),x,0,z,p.yaw)
    // Crosswise courses keep the sloped roof traversable. The lowest
    // timber remains above a mounted rider along the alley centreline.
    for(let i=0;i<5;i++){
      const t=(i+.5)/5
      obstacle(x+s*depth*t,z,depth/5,span*2,h(t),h(t)-.33)
    }
  }
}
