import {rng} from '../craft.js'
import {lakeLots,lakeRows} from './jinmingPlan.js'

// See docs/rebuild/lake-sources.md and water-pavilion.md for the open
// lake and temporary hangings. The marks, colours, craft and their stations
// interpret the game's two 59 s lanes, not a surveyed historical layout.
export const festivalWater=-1.09
export const marks=[
  {name:'发舟·青绡鼓船',x:-4207,z:-23,w:6.4,d:2.48,finish:false},
  {name:'夺标·朱缨标船',x:-4075,z:-36.5,w:6.4,d:2.48,finish:true}
]

// The long sight line from the west side bridge follows z ~ -30.
// Low triples sit off that axis, never strung across the course.
export const floats=[
  [-4227,-20],[-4212,-33],[-4194,-25],[-4194,-37],
  [-4166,-33.6],[-4139,-33.6],[-4112,-33.6],
  [-4158,-12.3],[-4135,-12.3],[-4119,-12.3],
  [-4085,-39],[-4083,-23],[-4062,-35]
].map(([x,z],i)=>({x,z,w:2.06,d:.71,red:i>=7}))

// The two guides for each slip flank its mouth, leaving a straight
// approach wider than the existing space between the inner rails.
export const guards=lakeLots.filter(l=>l.use==='slip').flatMap(l=>[-1,1].map(s=>({
  x:l.x+s*(l.w/2-1.5),z:l.z-l.d/2-(l.name==='收桨坞'?7.6:4.1),w:.65,d:1.67
})))

export const stands=[
  {x:-4255,z:-3.05,w:4.54,d:1.76,bays:3,s:-1},
  {x:-4141.6,z:-55.25,w:4.98,d:1.76,bays:3,s:1},
  {x:-4126,z:-56.38,w:2.59,d:1.76,bays:2,s:1}
]

// The same fold defines each bamboo rib and the sloping overhead contacts.
export function spans(o){
  const a=o.w-.27,pitch=2*a/o.bays
  return Array.from({length:o.bays},(_,i)=>({
    x:-a+pitch*i,w:pitch,rise:i===1&&o.bays===3?1.33:.85
  }))
}
export const crown=(t,rise)=>3.57+rise*(1-Math.abs(2*t-1))**1.6

function shore(x,s){
  const i=lakeRows.findIndex(r=>r[0]>=x),a=lakeRows[i-1],b=lakeRows[i],k=s>0?1:2
  return a[k]+(b[k]-a[k])*(x-a[0])/(b[0]-a[0])
}

// Extend the inner edge of the old fringe in short, broken crescents.
// Keep the two narrows, the slip axes and the east-bank lotus walk open.
const pockets=[
  [-4291,-1,6.5,5],[-4262,1,6.8,7],[-4236,-1,6.3,3],
  [-4199,-1,6.25,5],[-4143,-1,6,3],[-4103,-1,6.6,4],
  [-4075,-1,7.1,6],[-4052,1,6.7,4],[-3947,1,6.5,6],
  [-3906,-1,6.5,3],[-3872,-1,7,5],[-3854,1,6.8,4],
  [-3818,1,6.8,4],[-3782,1,6.5,4]
]
export function festivalLotus(){
  const plants=[]
  for(const [cx,s,inset,n] of pockets){
    const rand=rng(cx*739+s)
    for(let i=-n;i<=n;i++){
      const x=cx+1.29*i+.14*rand()
      const depth=inset+.61*Math.sin(i*.84)+.26*rand()
      const count=Math.abs(i)<n-1&&rand()<.71?2:1
      for(let j=0;j<count;j++){
        const offset=depth+1.39*j,rank=rand(),size=.77+.2*rand()
        const deep=offset>7.65,petals=rand()<.57?'lotusRose':'lotusIvory'
        const model=deep?'lotusRaft':rank<.23?petals:rank<.46?'lotusPod':'lotusRise'
        plants.push({x,z:shore(x,s)+s*offset,w:.88,d:.88,cx,model,deep,rank,petals,
          size,yaw:rand()*Math.PI*2,tone:.8+rand()*.26})
      }
    }
  }
  return plants
}
