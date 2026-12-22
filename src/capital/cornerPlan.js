import {patrols,lane} from './patrolPlan.js'

// Reserve the second uninterrupted wall section after each mitre. The
// first already carries the old two-storey corner lodge and a patrol post.
// Dimensions are in the outgoing wall's frame, +Z towards the city.
export const watchTypes=[
  {type:'watch-gallery',title:'候箭廊',w:12,d:6.2,bays:3,deckWidth:16,rise:2.1},
  {type:'watch-bell',title:'警钟亭',w:6.2,d:6.2,bays:1,deckWidth:12,rise:2.66}
]
export const watchStairs={run:.32,half:.96,wall:1.55,inner:6.12,outer:8.32,head:1.4,steps:34,short:22}
const station=61.5
export const cornerWatches=patrols.flat().map(({point:at,ring,edge,yaw,u,v})=>{
  const {type,title,...dimensions}=watchTypes[ring]
  const point=(a,b)=>at(station+a,b),[x,z]=point(0,0)
  const id='corner/'+(ring?'inner':'outer')+'/'+['nw','ne','se','sw'][edge]
  const name=(ring?'内城':'外城')+['西北','东北','东南','西南'][edge]+title
  return {id,name,type,...dimensions,ring,edge,station,point,x,z,angle:yaw,axis:[u,v],
    deckDepth:9.6,floor:13.4,eave:17.54}
})

// Only the approach sits on bare earth. The two stair flights are drawn
// above it on the paper map, never as a road through the city wall.
export const cornerAprons=cornerWatches.map(({point})=>[
  ...point(-4,watchStairs.outer),...point(watchStairs.head,watchStairs.outer),2.08
])

// Ground stair, lookout, far stair, undercroft and both halves of the
// existing corner walk. Keep below the controller's 15-second leg limit.
export function cornerWalk(id){
  const {ring,edge,point,deckWidth}=cornerWatches.find(p=>p.id===id)
  const {run,wall,inner,outer,head,steps,short}=watchStairs
  const turn=head+steps*run+1.1,r=deckWidth/2,foot=r+short*run+1.22
  const path=[
    [-4,outer,8,inner,.33],[head-.6,outer,turn,outer,.41],
    [turn,outer,turn,inner,.02],[turn,inner,0,inner,.39],
    [0,inner,0,-4,.09],[0,1.1,-2,-1.8,ring?.13:-.12,0,.7],
    [0,-3.77,0,-31,-.19,0,1],[0,wall,r,wall,.04],
    [r-.54,wall,foot,wall,-.39],[foot,wall,foot,-2,-.18],
    [foot,lane,-15,lane,.1],[0,lane,-20,lane,.07],[-14,lane,-35,lane,.08]
  ].map(([a,b,c,d,...pose])=>[...point(a,b),...point(c,d),...pose])
  const side=patrols[ring][edge],prev=patrols[ring][(edge+3)%4]
  const add=(wall,a,b,c,d,pitch=.05,wait=0)=>path.push([...wall.point(a,b),...wall.point(c,d),pitch,0,wait])
  const {left,right,outer:b}=side.decks[0]
  const end=prev.decks.at(-1)
  add(side,...side.path[3],right,lane,.16)
  add(side,right,lane,right,b)
  add(side,right,b,0,b)
  add(side,10,b,0,0,.24)
  add(side,left,b,0,0,.22,.85)
  add(prev,end.left,end.outer,end.left,lane)
  add(prev,end.left,lane,end.left-19,lane,-.15)
  add(prev,...prev.path.at(-4),end.left-24,lane)
  return path
}
