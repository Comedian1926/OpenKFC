// Independent additions in map axes, in metres from each wing centre.
// B03 stays the unaltered two-bay control. The B07 door is on the B56
// side, so use the opposite flank between the gable and the -118 kerb.
// Each roof strip runs along world X. Its section is [local Z, tile Y].
const scales={
  id:'workshop-wing/B07',name:'制秤铺·悬衡廊',x:1810,z:-119.25,
  strips:[
    {a:-4.9,b:-.48,profile:[[-1.07,5.37],[0,6.12],[1.07,5.37]]},
    {a:-.48,b:5.05,profile:[[-1.07,3.64],[1.07,3.08]]}
  ],
  // Cross frames, from one post line to the other, with bearing levels.
  frames:[
    {xs:[-4.52,-.85],rows:[[-.83,5.19],[.83,5.19]]},
    {xs:[-.2,2.21,4.7],rows:[[-.83,3.23],[.83,2.81]]}
  ]
}
const wax={
  id:'workshop-wing/B08',name:'制烛坊·回折晾棚',x:1790.55,z:-96.5,
  // One continuous pitch over the elbow. Leave the drying court sky open.
  strips:[
    {a:-4.15,b:-1.04,rightStart:.14,profile:[[-2.36,3.15],[2.36,4.33]]},
    {a:-1.04,b:4.15,sharedLeft:true,profile:[[-2.36,3.15],[.14,3.775]]}
  ],
  frames:[
    {xs:[-3.82,-1.4,1.23,3.82],rows:[[-2.04,2.88],[-.18,3.345]]},
    {xs:[-3.82,-1.4],rows:[[-.18,3.345],[2.04,3.9]]}
  ]
}
export const workshopWingSites=[scales,wax]
export const workshopWingsMap=workshopWingSites.flatMap(site=>site.strips.map(({a,b,profile},i)=>{
  const p=profile[0][0],q=profile.at(-1)[0]
  return {id:site.id+'/'+i,name:site.name,side:0,x:site.x+(a+b)/2,z:site.z+(p+q)/2,w:b-a,d:q-p}
}))

// Only the new spurs. End at the existing carriageway edges.
export const workshopWingsPaths=[
  [1804.5,-119.49,1816,-119.49,1.04],[1816,-119.49,1816,-118,1.04],
  [1795.5,-97.69,1788.15,-97.69,1.18],[1788.15,-97.69,1788.15,-95.45,1.18],
  [1788.15,-95.45,1795.5,-95.45,1.18]
]

// Aim along the aisle, then turn towards the load. Both tours enter the
// delivered shop on its true door pin before peeling off to the wing.
function tour(site,pins){
  const path=pins.map(([x,z,u,v,pitch,wait],i)=>{
    const [a,b]=pins[i+1]??pins[0]
    return [x,z,u??a,v??b,pitch??.04,0,wait??0]
  })
  return {id:site.id+'/walk',name:site.name,district:'百工作坊',path}
}
export const workshopWingsWalks=[
  tour(scales,[
    [1800,-121],[1794.28,-121],[1791,-121,1791,-123.8,-.22,1.2],
    [1794.28,-121],[1800,-121],[1800,-125],[1807.12,-125],[1810.65,-125,1810,-122,-.19,1.4],
    [1807.12,-125],[1804.85,-125],[1804.85,-119.49,1814,-119.49,.08,1],
    [1807.6,-119.49,1806.39,-118.73,-.405,1.6],[1812,-119.49],
    [1816,-119.49],[1816,-114,1807,-119.25,.23,1],[1807.07,-114,1807.07,-118.26,.514,1.7],
    [1800,-114,1807,-119.25,.24,1.3],
    [1800,-104,1793.3,-104,.16,1.1]
  ]),
  tour(wax,[
    [1800,-104],[1794.28,-104],[1790.55,-104,1791,-106.5,-.22,1.3],
    [1794.28,-104],[1795.15,-104],[1795.15,-97.69],
    [1792.2,-97.69,1793.01,-97.082,-.36,1.65],[1788.15,-97.69],
    [1788.15,-95.45,1787.16,-95.45,-.56,1.5],[1791,-95.45,1792,-96.9,.03,1],
    [1800,-95.45,1791,-99,.18,1.3]
  ])
]

// Roof heights are already collected from the four walkable strips in
// fixtures.collect(solid,scene). Admit daylight between the actual posts.
export function workshopWingsDaylight(field){
  for(const site of workshopWingSites){
    const {x,z,frames}=site
    for(const [j,{xs,rows:[[p],[q]]}] of frames.entries()){
      for(const s of [-1,1]){
        const span=q-p
        // No sky at the step between the tall and low scale frames,
        // or between the arms of the continuous drying shed.
        if(site!==scales||s===(j?1:-1)){
          field.opening(x+(s<0?xs[0]:xs.at(-1)),z+(p+q)/2,0,s,span-.2,-span/2,span/2,1.65)
        }
        for(let i=1;i<xs.length;i++){
          if(site===wax&&i===1&&s===(j?-1:1))continue
          const w=xs[i]-xs[i-1]
          field.opening(x+(xs[i]+xs[i-1])/2,z+(s<0?p:q),s,0,w-.2,-w/2,w/2,span*.75)
        }
      }
    }
  }
}
