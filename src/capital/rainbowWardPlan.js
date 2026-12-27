import {dwellingTypes} from './householdPlan.js'
import {wardCourtTypes,wardScreens} from './wardCourtPlan.js'
import {facing} from './bearing.js'
import {rainbow,ferryStalls} from './bridgeMarket.js'

// Game addresses on the old eastern reach of the Bian. A frontage looks
// along local +Z. Widths exclude the plinth, thresholds and projecting eaves.
export const rainbowWardTypes={
  ...dwellingTypes,...wardCourtTypes,
  porcelain:{name:'临街瓷样楼',w:17,d:10.8,h:7.94,bays:5,half:1.7},
  seed:{name:'留种穿堂',w:11.8,d:6.6,h:4.65,bays:3,half:1.81},
  timber:{name:'长材挑棚',w:12.8,d:7.2,h:3.68,bays:3,half:2.23}
}
function court(key,name,sites,walls){
  const id='rainbow-ward/'+key
  const lots=sites.map(([unit,use,x,z,side])=>{
    const type=rainbowWardTypes[use],screen=wardScreens[use]
    const setback=screen?.setback??(use==='loft'?1.41:use==='range'||type.half?0:.79)
    const width=type.half?2*type.half-.26:screen?2*screen.half-.23:use==='range'?type.w-.25:type.w/type.bays-.23
    const through=!!type.half||use==='teaHall'
    const levels=use==='loft'||use==='porcelain'?2:1
    return {...type,id:id+'/'+unit,site:id,use,x,z,side,through,width,setback,levels}
  })
  return {id,name,lots,walls}
}

// The three cart gates are at (4424,475), (4536,479) and (4442,581.5).
// Break the back fences at the through halls and keep the western orchard
// and the two mature trees inside the southern chain of yards.
export const rainbowWardCourts=[
  court('kiln','北埠瓷样院',[
    ['west','loom',4408.5,463,0],['samples','porcelain',4424,462,0],
    ['east','teaHall',4440,463,0],['family','loft',4413.7,445,0],
    ['home','hall',4431,446,0],['room','chamber',4443,447,0]
  ],[
    [4402,468,4402,439],[4402,439,4447.5,439],[4447.5,439,4447.5,451.5],
    [4447.5,455.5,4447.5,468]
  ]),
  court('granary','北埠留种巷',[
    ['grain','seed',4455.4,462.5,0],['hearth','range',4468,464,2],
    ['lodge','chamber',4483,462,0],['tutor','school',4455.4,445,0],
    ['sleep','loft',4470,445,0],['kitchen','range',4483.7,446,0]
  ],[
    [4447.5,439,4485.5,439],[4485.5,439,4485.5,441],[4489,455.5,4489,467],
    [4463.2,459,4463.2,468]
  ]),
  court('stock','东货院材市',[
    ['home','hall',4507.5,462,2],['poles','timber',4523,462,0],
    ['grain','seed',4538,463,0],['loom','loom',4552,463,0],
    ['sleep','loft',4510,445,0],['tea','teaHall',4528,445,0],
    ['east','hall',4553,447,0]
  ],[
    [4499,468,4499,455.5],[4499,451.5,4499,438.5],[4499,438.5,4526,438.5],
    [4530,438.5,4551,438.5],[4562,442,4562,451.5],[4562,455.5,4562,468],
    [4536,438.5,4536,450]
  ]),
  court('mulberry','南埠桑木里',[
    ['beams','timber',4415,595,2],['grain','seed',4442.6,595.5,2],
    ['room','chamber',4454,595,2],['home','hall',4415,613,2],
    ['family','loft',4433,614,2],['tea','teaHall',4449,613,2]
  ],[
    [4405.6,588,4405.6,600],[4405,607,4405,620],[4405,620,4447.5,620],
    [4451,620,4459,620],[4459,620,4459,606],[4459,602,4459,588],
    [4425,594,4425,601]
  ]),
  court('glaze','南埠彩釉巷',[
    ['tea','teaHall',4467,595,2],['samples','porcelain',4486,596,2],
    ['study','school',4504,596,2],['side','chamber',4513,606,3],
    ['loom','loom',4466,615,2],['home','hall',4489,617,2],
    ['hearth','range',4504,616,2]
  ],[
    [4459,620,4473,620],[4473,620,4473,623],[4473,623,4517,623],
    [4517,623,4517,601],[4517,601,4510,601],[4510,601,4510,590],
    [4474,600,4474,589]
  ])
]
export const rainbowWardLots=rainbowWardCourts.flatMap(c=>c.lots)
export const rainbowWardWalls=rainbowWardCourts.flatMap(c=>c.walls)

// Dirt roads terminate at the foot of each threshold. Floor area inside
// the double entrances and the old cart tracks are excluded from length.
export const rainbowWardPaths=[
  [4408.5,471,4552,471,3.8],[4424,492.34,4424,471,2.55],
  [4454,495.2,4454,491.6,2.55],[4454,482.4,4454,471,2.55],
  [4536,497.1,4536,471,2.55],
  [4413.7,453.5,4553,453.5,3.2],[4528,441.47,4528,436,2.6],
  [4415,585.5,4506,585.5,3.6],[4442,564.6,4442,585.5,2.55],
  [4420.8,564.5,4420.8,585.5,2.1],[4462,566.6,4462,585.5,2.4],
  [4415,604,4470,604,3],[4470,604,4483,604,2.6],
  [4483,604,4486,606,2.6],[4486,606,4509.87,606,3],
  [4449,616.53,4449,623,2.5]
]
export const rainbowWardOpenings=[]
for(const lot of rainbowWardLots){
  const {x,z,w,d,width,setback,through,side}=lot,[c,s]=facing(lot)
  for(const sign of through?[1,-1]:[1]){
    const v=sign*(d/2-setback)
    rainbowWardOpenings.push([x+s*v,z+c*v,c*sign,s*sign,width,-w/2,w/2])
    if(side%2)continue
    const entry=z+sign*c*(d/2+.83)
    const lane=z<450?453.5:z<480?(sign*c>0?471:453.5):
      z<600&&sign*c<0?585.5:x<4483?604:606
    if((lane-z)*sign*c>0)rainbowWardPaths.push([x,entry,x,lane,Math.min(width,2.85)])
  }
}
export function rainbowWardDaylight(field){
  for(const opening of rainbowWardOpenings)field.opening(...opening)
}

// Exclude grass and crops only, after their seeded draws. Never feed this
// back into pageLots, tree planning, or the existing ferry reservations.
export function rainbowWardClearing(x,z){
  if(Math.abs(x-rainbow.x)<14&&Math.abs(z-rainbow.z)<36){
    const u=x-rainbow.x,v=z-rainbow.z
    // No grain between the two silk/tea stands, inside the shade or on
    // the way to the adjoining houses. Leave the outer tilth undisturbed.
    if(u<0&&v>21&&v<34.9&&u> -13.35)return true
    if(u>0&&v>21.1&&v<31.6&&u<9.74)return true
    if(u>0&&u<10.67&&v< -20.15&&v> -30.38)return true
    if(u<0&&u> -9.72&&v< -23.6&&v> -30.84)return true
    if(ferryStalls.some(([a,b])=>Math.abs(u-a)<3.64&&Math.abs(v-b)<3.69))return true
  }
  if(x<4401||x>4565||!(z>433&&z<500||z>562&&z<626))return false
  if(z>=438&&z<=470&&x<=4563||z>=587&&z<=624&&x>=4404&&x<=4518)return true
  return rainbowWardPaths.some(([a,b,u,v,w])=>{
    const dx=u-a,dz=v-b
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
    return (x-a-t*dx)**2+(z-b-t*dz)**2<(w/2+.78)**2
  })
}

// Positions and gaze targets are in world metres. The two stair types
// turn on different axes. Visit the outer gallery before descending.
function visitUpper(address){
  const {x,z,side,use}=rainbowWardLots.find(l=>l.id==='rainbow-ward/'+address)
  const dir=side===0?1:-1
  const steps=use==='loft'?[
    [0,0,-6,0,.04],[-6,0,-6,-3,.04],[-6,-2.46,2,-2.46,.42],
    [1.64,-2.46,1.64,3,.05],[1.64,2,0,10,-.16,0,.7]
  ]:[
    [0,3.8,6.2,3.8,.03],[6.2,3.8,6.2,-3,.44],[6.2,-4.6,0,-4.6,.01],
    [0,-4.6,0,4,.08],[0,0,-5,0,-.15,0,.6],[0,4.65,0,14,-.24,0,.8]
  ]
  return [...steps,...steps.slice(0,-1).reverse().map(([u,v],i)=>{
    const [a,b]=steps[steps.length-3-i]??[0,use==='loft'?9:-9]
    return [u,v,a,b,-.13]
  })].map(([u,v,a,b,...pose])=>[x+dir*u,z+dir*v,x+dir*a,z+dir*b,...pose])
}
export const rainbowWardWalks=[
  {name:'穿西货院登瓷楼',path:[
    [4424,492.34,4424,475,.09],[4424,471,4424,462,.35],
    ...visitUpper('kiln/samples'),
    [4424,453.5,4413.7,445,.17],[4413.7,453.5,4413.7,445,.26],
    ...visitUpper('kiln/family'),
    [4413.7,453.5,4431,446,.08],[4440,453.5,4440,463,.07],
    [4440,463,4443,463,-.18,0,.5],[4440,471,4454,487,.08],
    [4454,471,4454,487,.09],[4454,495.2,4454,506,.04]
  ]},
  {name:'北街访塾过材市',path:[
    [4454,495.2,4454,471,.13],[4454,471,4455.4,463,.16],
    [4455.4,471,4455.4,463,.08],[4455.4,462.5,4451,461,-.17,0,.5],
    [4455.4,453.5,4455.4,445,.22],[4455.4,445,4455.4,442,-.23,0,.4],
    [4455.4,453.5,4470,445,.24],[4470,453.5,4470,445,.21],
    ...visitUpper('granary/sleep'),
    [4470,453.5,4494,453.5,.05],[4494,453.5,4510,445,.23],
    [4510,453.5,4510,445,.22],...visitUpper('stock/sleep'),
    [4510,453.5,4523,462,.12],[4523,453.5,4523,462,.11],
    [4523,462,4527,462,-.14,0,.55],[4523,471,4538,463,.07],
    [4536,471,4536,486,.04],[4536,497.1,4536,512,.08]
  ]},
  {name:'南埠桑木里看釉',path:[
    [4442,564.6,4442,582,.08],[4442,585.5,4442.6,595.5,.17],
    [4442.6,595.5,4446,596,-.14,0,.5],[4442,604,4433,614,.24],
    [4433,604,4433,614,.26],...visitUpper('mulberry/family'),
    [4433,604,4449,613,.09],[4467,604,4467,595,.11],
    [4467,585.5,4486,596,.22],[4486,585.5,4486,596,.34],
    ...visitUpper('glaze/samples'),
    [4486,606,4489,617,.11],[4504,606,4513,606,.04],
    [4513,606,4513,609,-.22,0,.5],[4499,606,4486,596,.19],
    [4486,606,4486,596,.12],[4486,585.5,4504,596,.15],[4506,585,4493,576,.03]
  ]}
]
