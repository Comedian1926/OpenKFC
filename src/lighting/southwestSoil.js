import {rowSoil} from './rowSoil.js'
import {facing} from '../capital/bearing.js'
import {northPaths} from '../capital/northYards.js'
import {homeCourt} from '../capital/homeCourts.js'
import {forms} from '../capital/compounds.js'

// Worn paths follow the short cuts to the woodpile and the granary, then
// stop at the doors. Keep the drying floor clear of the through route.
// In house coordinates, each point carries the local half width in metres.
const paths={
  ...northPaths,
  人字门厦:[
    [[-5.05,6.7,.61],[-5.3,3.7,.23],[-5.54,.34,.41],[-5.12,-3.44,.29],[-3.82,-4.61,.63]]
  ],
  通檐廊:[
    [[-10.74,6.51,.84],[-10.38,3.46,.5],[-9.54,-.28,.35],[-9.29,-4.61,.58]],
    [[-9.6,-.38,.28],[-7.06,1.35,.46]],
    [[-10.1,-2.31,.25],[-7.09,-2.98,.43],[-4.13,-4.14,.19]]
  ],
  竹帘半廊:[
    [[8.93,1.25,.58],[7.11,1.45,.39]]
  ],
  山面窗厦:[
    [[-8.58,6.06,.72],[-8.89,3.03,.45],[-9.6,-.98,.26],[-9.48,-3.59,.44],[-8.03,-5.38,.53]],
    [[-9.46,-3.92,.29],[-5.35,-3.73,.54],[-4.69,-5.72,.22],[-4.4,-7.99,.37]],
    [[-8.93,1.17,.35],[-6.08,2.25,.29]]
  ]
}

// Use the existing clipped half-metre atlas. Its channels are compacted
// earth, vegetation, foot traffic and contact darkening, respectively.
export function southwestSoil(lot,mark){
  const plan=homeCourt(lot,forms[lot.type])
  if(!plan?.elevation)return
  const {front,elevation:{door,recess}}=plan
  const [c,s]=facing(lot)
  function patch(u,v,w,d,ch,spread,strength){
    mark(lot.x+c*u+s*v,lot.z-s*u+c*v,w,d,ch,spread,strength,[c,-s])
  }
  for(const path of [[[door,3-recess,.62],[door,4.7,.44],[door*.87,6.55,.79]],...paths[front]]){
    for(let i=1;i<path.length;i++){
      const [x,z,r]=path[i-1],[a,b,e]=path[i]
      const steps=Math.ceil(Math.hypot(x-a,z-b)/.48)
      for(let k=0;k<=steps;k++){
        const t=k/steps,u=x+(a-x)*t,v=z+(b-z)*t,half=r+(e-r)*t
        patch(u,v,half,half,0,1.06,.88)
        patch(u,v,half*.69,half*.69,2,.85,.96)
      }
    }
  }
  if(front==='山面窗厦')patch(-7.13,-1.51,1.69,1.56,0,1.53,.95)
  for(const part of lot.annexes){
    if(part.min>0)continue
    const {x,z,w,d,axis,shed}=part
    // Eaves project beyond the actual footings. The deepest band belongs
    // beneath the timber, not under the drip line.
    const inset=shed?.22:0
    mark(x,z,w-inset,d-inset,3,shed?1.21:.77,shed?.96:.82,axis)
    if(part.h<2.2&&w<.4)continue
    const tree=part.h>4
    mark(x,z,w,d,1,tree?2.09:1.16,tree?.97:.74,axis)
    if(tree){
      mark(x,z,.32,.32,3,1.42,.58,axis)
      mark(x+.51,z-.26,.31,.47,1,1.46,.81,axis)
    }
  }
}

// The standard paving pass turns high traffic into tile courses. Inside
// these yards blend in the road material's aggregate instead. Paint the
// shoulder and tread separately, with no axle tracks or gutter channels.
// Max composition keeps a rolled, already-painted texel idempotent.
export function yardGravel(lot,data,start,stride,n,cx,cz){
  const paths=lot.annexes?southwestSoil:rowSoil
  paths(lot,(x,z,w,d,ch,spread,weight,[a,b])=>{
    if(ch!==0&&ch!==2)return
    const rx=Math.abs(a)*w+Math.abs(b)*d+spread
    const rz=Math.abs(b)*w+Math.abs(a)*d+spread
    const u=x-cx+n/4,v=z-cz+n/4
    const x0=Math.max(0,Math.floor((u-rx)*2)),x1=Math.min(n,Math.ceil((u+rx)*2))
    const z0=Math.max(0,Math.floor((v-rz)*2)),z1=Math.min(n,Math.ceil((v+rz)*2))
    for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++){
      const dx=.5*i+.25-u,dz=.5*j+.25-v
      const p=Math.max(0,Math.abs(dx*a+dz*b)-w),q=Math.max(0,Math.abs(dz*a-dx*b)-d)
      const fade=Math.max(0,1-(p*p+q*q)/(spread*spread))
      const k=start+j*stride+4*i
      data[k]=Math.max(data[k],Math.round(255*fade))
      data[k+1]=Math.max(data[k+1],Math.round((ch===2?178:117)*fade*weight))
    }
  })
}
