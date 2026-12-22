import {homeEntry,threshold,rise,stationTops} from './familyRooms.js'
import {cornerForm,cornerX} from './westCornerHome.js'

const [width,depth]=cornerForm,a=width/2,b=depth/2
const door=homeEntry(15,width),upper=threshold+rise
export const cornerLamps=[[-.64,2.67,.49,0],[-.64,6.47,.49,1]]
export const cornerStations=[['study',1.91,threshold,.95],['bed',1.91,upper,.95],
  ['chest',-2.12,upper,.95]]

// Local +X runs south along the lane. The 19 risers climb south behind
// the screen. At each end the landing turns into the narrow front aisle.
export function cornerStructure(eave,part){
  const cut=-.49,edge=2.35,step=2*edge/19
  part('plinth',0,0,width,depth,-.26,threshold)
  part('ceiling',0,0,width,depth,eave-.15,eave)
  part('back',0,-b+.08,width,.16,threshold,eave-.15)
  for(const s of [-1,1]){
    part('end',s*(a-.08),0,.16,depth-.32,threshold,eave-.15)
    const span=a-s*door-.86
    part('front',door+s*(.86+span/2),b-.08,span,.16,threshold,eave-.15)
    part('leaf',door+s*.815,b-.41,.09,.65,threshold,2.44)
    part('landing',s*(a-.16+edge)/2,(cut-b+.16)/2,a-.16-edge,b+cut-.16,upper-.18,upper)
  }
  part('lintel',door,b-.08,1.72,.16,2.44,eave-.15)
  part('floor',0,(cut+b-.16)/2,width-.32,b-.16-cut,upper-.18,upper)
  for(let i=0;i<19;i++){
    part('step',-edge+(i+.5)*step,-1.07,step,1.06,threshold,threshold+(i+1)*rise/19)
  }
  part('screen',0,cut,edge*2,.1,threshold,upper+.94)
  part('hood',door,b+.32,2.42,.64,2.63,3.09)
  for(const [x,y,z,j] of cornerLamps)part('lamp',x,z,.34,.34,y-.3,j?eave-.15:upper-.18)
}

export function cornerContacts(lot){
  const lower=[],overhead=[],eave=lot.roof.eave
  function add(kind,x,z,w,d,min,h){
    const row=min<=threshold?lower:overhead
    row.push({x:cornerX-z,z:lot.z+x,w:d/2,d:w/2,min,h})
  }
  cornerStructure(eave,add)
  for(const [kind,x,y,z] of cornerStations)add(kind,x,z,2.34,1.19,y,y+stationTops[kind])
  return {lower,overhead,eave,home:true,corner:true}
}

const at=(u,v)=>[cornerX-v,48+u]
const path=[
  [door,4.9,door,0,.22],[door,.13,1.91,.95,-.11],[.21,.05,1.91,.95,-.24,.82],
  [-2.98,.13,-3,-1.07,0],[-2.98,-1.07,2.98,-1.07,.49],
  [2.98,-1.07,3,.12,.02],[2.98,.01,1.91,.95,-.44,.86],
  [.05,-.03,-2.12,.95,-.32,.81],[2.98,.01,2.98,-1.07,-.11],
  [2.98,-1.07,-2.98,-1.07,-.53],[-2.98,-1.07,-3,.13,-.09],
  [-2.98,.13,door,1.8,0],[door,.13,door,4.9,0],[door,4.9,door,6,.04]
]
export const westCornerWalk={id:'westApproach/-29600/4800',name:'西街偏梯书案与卧房',district:'西街',
  path:path.map(([u,v,x,z,pitch,wait=0])=>[...at(u,v),...at(x,z),pitch,0,wait])}
