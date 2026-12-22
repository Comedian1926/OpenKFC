import {meshWriter} from '../architecture/mesh.js'

// Centre in survey metres, indexed by the original frontage address. Keep
// the shop drawing and roof with the address when its setback changes.
export const sites=new Map([
  // Clear the yamen hall and leave two passages either side of the pagoda.
  [709345416,[-85.8,-62]],[43406484,[-40.2,-61]],
  [3218078793,[28.2,-56.5]],[334768681,[67,-53.6]],
  // Recess the two-storey shops at Jingyun Gate and its cross street.
  [4064821046,[-13.15,-89]],[137534336,[-14.1,-76.2]],
  [1129935842,[-15.8,-60.9]],[2893718866,[-26.6,-60]],
  [1340695536,[13.75,-88]],[772332853,[15.65,-75.5]],
  [150688119,[12.35,-60.6]],[2658390332,[12.25,-47.1]],
  // North towpath and the opening opposite the yamen.
  [2605860456,[-71,-30.8]],[779923162,[-55,-31.7]],
  [2735890414,[14.1,-33]],[1614727439,[94,-31.8]],[2195650415,[122,-32.1]],
  // Keep the dye yard visible and open a passage east of the wine shop.
  [28032621,[14.1,30.65]],[1146956245,[26.7,30.8]],[2407583516,[43,32.9]],
  [3552990909,[94,32.3]],[1409282491,[122,32.6]],
  // Open the mouths of the well court and the fruit merchants' back lane.
  [2945121086,[26,46.2]],[203074250,[41.6,46.6]],
  [191676077,[-75.8,47.25]],[948285602,[-65.35,46.7]],
  [4063417631,[-51.6,47.6]],[2913204824,[-37.4,46.3]]
])

// The west side street stops at the yamen wall and Taiping hall.
export const bankStreets=[
  [0,-118,0,-14,13],[0,14,0,118,13],
  [-132,-19,132,-19,9],[-132,19,132,19,9],
  [82,-105,82,105,6.55],[-82,-105,-82,-68,5],
  [-82,-38,-82,51,5],[-82,69,-82,105,5]
]

export const quarterLanes=[
  {name:'景云坊西街',width:3.1,path:[[-5,-68.6],[-20,-68.6],[-29,-69.5]]},
  {name:'景云坊东街',width:3.1,path:[[5,-68.4],[22,-68.4],[36,-69.4],[47,-69.4]]},
  {name:'寺市横街',width:2.6,path:[[5,-38.05],[7.6,-38.55],[11,-39.7],[21,-40],[31,-41.6],[38.7,-42],[38.7,-47.5],[47,-47.5]]},
  {name:'寺西巷',width:1.75,path:[[38.7,-47.5],[38.7,-62.5],[36,-69.4]]},
  {name:'府前街',width:3.2,path:[[-63,-19.5],[-63,-49]]},
  {name:'酒肆巷',width:2.1,path:[[34,19.5],[34,25],[35.7,38],[35.7,40.2],[34,46],[34,52.4]]},
  {name:'市后街',width:2.6,path:[[20.25,39.6],[31,40.2],[44,40.2],[54,38.6]]},
  {name:'井市西巷',width:1.8,path:[[20.25,39.6],[20.4,42.5],[20,46],[21,52.4]]},
  {name:'井台巷',width:1.9,path:[[21,52.4],[34,52.4],[46,52.4]]},
  {name:'果行巷',width:2.1,path:[[-62.5,19.5],[-62.5,39.8],[-60.2,43.7],[-60.2,51.8]]},
  {name:'纸画后街',width:2.45,path:[[-78,40.5],[-62.5,39.8],[-44,39.4]]}
]

// Split boundary walls, leaving an entrance on the walking line.
export const walls=[
  [24,30,41.9],[37.7,45.9,42],
  [-76,-64,42.1],[-58.2,-48,42.2]
]

export function buildQuarter({town,materials,obstacle}){
  const m=meshWriter(materials)
  const slate=[0x79746a,0x777065,0x827c72,0x78746c,0x726e67]
  // Mitred turns keep the edge courses continuous. Slightly different bed
  // heights prevent intersecting lanes fighting at the junctions.
  for(const [index,{path,width}] of quarterLanes.entries()){
    const y=.005+index*.00045
    const normals=path.slice(1).map(([x,z],i)=>{
      const dx=x-path[i][0],dz=z-path[i][1],len=Math.hypot(dx,dz)
      return [-dz/len,dx/len]
    })
    const joints=path.map(([x,z],i)=>{
      const a=normals[i-1]??normals[i],b=normals[i]??a
      const scale=1/(1+a[0]*b[0]+a[1]*b[1])
      return t=>[x+t*(a[0]+b[0])*scale,y,z+t*(a[1]+b[1])*scale]
    })
    const r=width/2
    for(let i=1;i<path.length;i++){
      const a=joints[i-1],b=joints[i]
      const length=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
      const point=(u,t)=>{
        const p=a(u),q=b(u)
        return [p[0]+t*(q[0]-p[0]),y,p[2]+t*(q[2]-p[2])]
      }
      // Open joints expose the original dark road bed. Keep each stone
      // to one face, including the two half stones on alternate courses.
      const rows=Math.max(1,Math.round(length/.56)),edge=r-.15
      const span=2*edge/Math.round(2*edge/1.08)
      for(let row=0;row<rows;row++){
        const t=row/rows,v=(row+.97)/rows
        const slab=(l,h,tint)=>m.quad('stone',tint,point(l,t),point(h,t),point(h,v),point(l,v),
          [0,0,h-l,length/rows])
        for(let j=0,l=-edge-row%2*span/2;l<edge-.01;l+=span,j++){
          slab(Math.max(l,-edge)+.009,Math.min(l+span,edge)-.009,slate[(index+i+row*3+j)%slate.length])
        }
        slab(-r,-edge,0x5f5a52)
        slab(edge,r,0x5f5a52)
      }
    }
  }
  for(const [a,b,z] of walls){
    const x=(a+b)/2,w=b-a
    m.box(x,.2,z,w,.4,.39,0x76685b,'stone')
    m.box(x,.95,z,w,1.1,.28,0xd9c39e,'lime')
    m.box(x,1.53,z,w,.1,.39,0x69452c)
    m.box(x,1.64,z,w,.14,.56,0x504d45,'stone')
    for(const end of [a,b]){
      m.box(end,.9,z,.45,1.8,.45,0x897a68,'stone')
      m.box(end,1.86,z,.58,.12,.58,0x514e46,'stone')
    }
    obstacle(x,z,w+.45,.45,1.71)
  }
  town.add(m.finish('州桥街巷'))
}
