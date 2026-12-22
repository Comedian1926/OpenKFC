// Local XZ in the same order as each cast. Each person has a meeting point
// and a short errand or stretch of watch. An optional yaw faces the road
// instead of a companion (+X forward). Never move an address or its LOD centre.
const west=[
  [-3.24,-2.96,-2.7,-4.24],[-2.04,-1.7,-3.5,-1.21],
  [2.28,-.4,3.63,-2.79],[3.41,.89,2.64,3.51],
  [-2.1,1.23,-3.6,1.05],[-3.09,2.72,-2.4,4.16]
]
const east=[
  [2.18,1.21,3.47,.95],[3.33,2.45,2.39,4.16],
  [3.22,-3,2.4,-4.3],[2.12,-1.73,3.56,-1.06],
  [-3.47,-1.7,-2.39,-3.97],[-2.25,-.26,-3.35,2.74]
]
// On the east-west streets, leave the length of the quay or shopfront open.
const across=west.map(([x,z,a,b])=>[z,x,b,a])
const posts={
  emperor:[[2.65,-1.3,3.17,2.42,-2.14]],
  singer:[[-2.92,1.48,-3.76,-1.31,.42]],
  // Keep the lion beside the drummer, the storyteller opposite the dancer.
  troupe:[
    [-2.43,-1.2,-3.76,-1.09],[-2.1,.65,-3.64,.96],[-3.25,2.19,-2.49,4],
    [-3.47,-2.91,-2.62,-4.27],[3.62,1.2,2.65,3.92],[2.31,-.15,3.5,-2.46]
  ],
  artisans:east,
  neighbors:[west[0],west[2],west[4],west[1],west[3],west[5]],
  court:[
    [2.23,-2.26,3.47,-4.01,-2.69],[-2.15,-1.33,-3.45,-3.71],[-3.29,.14,-2.28,2.69],
    [3.8,-1.05,2.38,-.52,2.45],[2.24,1.4,3.78,1.22],[3.41,2.95,2.45,4.3]
  ],
  // The rails begin at z=-67.1. Keep the sentries north of their ends
  // and outside the through walkers at x=±1.58.
  guards:[
    [3.12,-3.22,4.06,-4.34,2.14],[-3.8,-1.67,-2.96,-2.36,-.85],
    [3.91,-1.46,2.94,-1.79,-2.93],[-3.1,.32,-4.1,.9,.48],
    [-3.17,-3.47,-4.11,-4.27,1.02],[3.06,.21,4.04,.92,-2.01]
  ],
  // The three original acquaintances share the east shoulder (cx=1.65).
  brocade:[[1.61,-.84,2.25,-3.27],[3.23,.08,4.04,-1.16],[1.62,1.19,2.85,3.74]],
  market:[
    [-3.81,-2.74,-2.94,-3.35],[-3.02,-1.32,-4.02,-.9],
    [-3.18,1.21,-4.1,.85],[-3.9,2.87,-3.02,4.25],
    [3.08,1.43,3.1,-1.29],[4.04,3.08,3.19,4.31]
  ],
  // Leave the dock dog at (-42,19.8) and the walking circuit between pairs.
  quay:[
    [-2.53,-2.16,-4.11,-3.61],[-1.24,-3.54,-.53,-2.31],
    [1.42,-2.02,.88,-3.71],[3.25,-2.49,4.18,-2.04],
    [-1.86,2.79,-3.91,3.06],[-.19,3.67,1.33,4.18]
  ],
  // Both streets continue through this junction. Keep the crossing free.
  shops:[
    [-2.22,-2.8,-2.63,-4.17],[-3.88,-3.43,-3.75,-2.12],
    [2.77,-3.76,4.04,-3.97],[3.43,-2.14,2.09,-2.2],
    [2.29,2.8,2.64,4.16],[3.97,3.33,3.67,2.16]
  ],
  // The dog, seller and shopper already use the NE corner of the south road.
  cast01:[
    [-3.42,-3.78,-2.96,-4.49],[-2.85,-2.17,-3.13,-.86],
    [-3.79,1.22,-2.93,.71],[-3.08,2.87,-4.04,4.26],
    [3.14,1.86,4.07,1.81],[3.8,3.46,2.93,4.45]
  ],
  cast02:east,cast03:west,cast04:east,cast05:east,cast06:west,
  // The entire north-bank bend is swept by the drawbar. Trade on the
  // river side, with the two ends of each exchange at different depths.
  cast07:[
    [-4.03,3.2,-4.15,4.46],[-2.35,4.12,-2.39,3.13],
    [-.77,4.47,-.96,3.29],[.55,3.19,.76,4.32],
    [2.32,3.34,2.31,4.6],[4.13,4.34,4.03,3.44]
  ],
  cast08:across,cast09:east,
  // Stay inside the colonnade. The gate guard watches the approach, while
  // the two court pairs wait in the opposite bays.
  cast10:[
    [2,-1.61,3.24,-3.82],[3.09,-.25,2.13,2.12],
    [-3.04,-2.85,-2.12,-4.11],[-2.01,-1.4,-3.29,-.92],
    [-2.28,1.31,-3.38,1.03],[-3.15,2.85,-2.23,4.26]
  ],
  cast11:[
    [-2.18,-1.5,-3.25,-.85,.9],[-3.19,-2.94,-2.2,-4.27,-.51],
    [2.07,1.28,3.28,1,-2.58],[3.14,2.71,2.3,4.25,2.11],
    [3.18,-2.95,2.06,-4.15,-2.99],[2.07,-1.61,3.26,-1.12,-1.92]
  ],
  cast12:[
    [-3.23,-2.73,-2.38,-4.26],[-2.03,-1.37,-3.3,-.95],
    [-2.21,1.24,-3.28,.87],[-3.1,2.76,-2.2,4.25],
    [2.98,.73,2.33,3.68,-2.21],[2.06,-1.07,3.18,-3.54]
  ],
  cast13:east,
  cast14:[
    [-2.81,-2.48,-4.18,-3.42],[-1.3,-3.42,-.81,-2.24],
    [1.56,-2.4,1.05,-3.82],[3.13,-3.29,4.15,-2.08],
    [.12,2.32,-.6,4.05],[1.69,3.23,3.75,2.29]
  ],
  cast15:west,cast16:east
}

export function streetFormation(cast,{routes}){
  const places=posts[cast]
  const yaw=places.map(([x,z,,,watch],i)=>{
    if(watch!==undefined)return watch
    const partner=routes[i].find(step=>step[4]!==undefined)?.[4]
    const [a,b]=places[partner]
    return Math.atan2(z-b,a-x)
  })
  // Keep the original gesture, listener, duration and stagger. Consecutive
  // opening gestures stay together. Return for the closing exchange.
  const walks=routes.map((route,i)=>{
    const [x,z,a,b]=places[i]
    return route.map(([u,v,...line],j)=>{
      const home=u===route[0][0]&&v===route[0][1]||j===route.length-1
      return home?[x,z,...line]:[a,b,...line]
    })
  })
  return {routes:walks,yaw}
}
