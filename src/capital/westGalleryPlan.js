import {courtOffset} from './scale.js'

// Original staging. Only the drafting coordinates below use the palace datum.
// Public extents include eaves and are axis aligned, even for side entrances.
const Z=z=>z+courtOffset
export const westGalleryMap=[],westGalleryPaths=[],westGalleryCourts=[]
function court(key,name){
  const items=[],paths=[]
  westGalleryCourts.push({key,name,items,paths})
  function add(kind,x,z,span,depth,side=0,extra={}){
    const item={id:'westGallery/'+key+'/'+kind+'/'+x+'/'+z,name,kind,x,z:Z(z),
      w:side%2?depth:span,d:side%2?span:depth,side,span,depth,...extra}
    items.push(item)
    westGalleryMap.push(item)
  }
  function pave(l,r,t,b){
    const p=[(l+r)/2,Z((t+b)/2),r-l,b-t]
    paths.push(p)
    westGalleryPaths.push(p)
  }
  function wall(...line){
    for(let i=2;i<line.length;i+=2){
      const [x,z,a,b]=line.slice(i-2,i+2)
      add('wall',(x+a)/2,(z+b)/2,Math.abs(x-a)+Math.abs(z-b),.86,Number(x===a))
    }
  }
  // The masonry stops at the outer cheeks, 3.6 m from the gate axis.
  function gate(x,z,side=0){add('gate',x,z,8.4,4.4,side)}
  function turn(x,z){add('turn',x,z,6,6)}
  function gallery(x,z,a,b,bays){
    add('gallery',(x+a)/2,(z+b)/2,Math.abs(x-a)+Math.abs(z-b),3.8,Number(x===a),{bays})
  }
  function hall(use,x,z,span,depth,side,bays=3){add('hall',x,z,span,depth,side,{use,bays})}
  return {pave,wall,gate,turn,gallery,hall,add}
}

// Two doors to the right-hand processional drive. The deeper north range
// receives the standards, leaving the entire south elbow open for assembly.
{
  const {wall,gate,turn,gallery,hall,pave,add}=court('standards','右掖列仗院')
  wall(-150.5,-265.6,-150.5,-282,-168.5,-282,-168.5,-240,-150.5,-240,-150.5,-242.4)
  wall(-150.5,-249.6,-150.5,-258.4)
  gate(-150.5,-262,1)
  gate(-150.5,-246,1)
  hall('fans',-159,-276,15.4,8.4,0)
  for(const x of [-161.8,-156.2])for(const z of [-258,-254,-250])add('rank',x,z,.86,.72)
  turn(-164.5,-246)
  gallery(-164.5,-271.8,-164.5,-248.5,6)
  gallery(-162,-246,-152.7,-246,2)
  pave(-166,-148,-247,-245)
  pave(-165.5,-163.5,-270,-247)
  pave(-163.5,-148,-263.45,-260.55)
  pave(-160.6,-157.4,-276,-263.45)
  pave(-160.3,-157.7,-260.55,-247)
}

// The old trees stand either side of the dogleg from the cross street.
// The drum bays flank a through passage. Exit looking towards Wende.
{
  const {wall,gate,turn,gallery,hall,pave}=court('drums','西序节鼓院')
  wall(-159,-381,-170.5,-381,-170.5,-332,-150.5,-332,-150.5,-337.4)
  wall(-150.5,-344.6,-150.5,-381,-151.8,-381)
  gate(-155.4,-381)
  gate(-150.5,-341,1)
  hall('drums',-155.4,-366,10.2,7.8,0)
  turn(-166,-341)
  gallery(-166,-365,-166,-343.5,4)
  gallery(-163.5,-341,-152.7,-341,3)
  pave(-156.4,-154.4,-384.5,-359.9)
  pave(-165,-156.4,-361.9,-359.9)
  pave(-167,-165,-365,-342)
  pave(-167,-148,-342,-340)
}

// Banquet service behind Jiying. The doors deliberately straddle the tree
// instead of putting a gate in front of the old hall's rear wall.
{
  const {wall,gate,turn,gallery,hall,pave}=court('banquet','集英供器院')
  wall(-229.9,-514,-239,-514,-239,-489,-194,-489,-194,-514,-196.4,-514)
  wall(-222.7,-514,-203.6,-514)
  gate(-226.3,-514)
  gate(-200,-514)
  hall('vessels',-233,-502,17.6,8,1,5)
  turn(-200,-493.5)
  gallery(-229,-493.5,-202.5,-493.5,7)
  pave(-227.3,-225.3,-517,-494.5)
  pave(-233,-227.3,-503,-501)
  pave(-227.3,-199,-494.5,-492.5)
  pave(-201,-199,-517,-494.5)
}

// The old rampart buttress cuts into the middle of the west edge. Return
// around its crown. The transfer alley along Tianzhang remains outside.
// A continuous roof shelters the long east walk past both work yards.
{
  const {wall,gate,turn,gallery,hall,pave}=court('books','天章西夹院')
  wall(-251.1,-612,-278,-612,-278,-581,-263.5,-581,-263.5,-573,-278,-573,
    -278,-543,-251.1,-543)
  wall(-243.9,-543,-243.9,-612)
  wall(-263.5,-577,-250,-577)
  gate(-247.5,-612)
  gate(-247.5,-543)
  hall('cases',-272,-557,20,8,1,5)
  hall('register',-266,-587.5,16,8,2)
  turn(-247.5,-549.5)
  gallery(-268,-549.5,-250,-549.5,5)
  gallery(-247,-609.8,-247,-552,14)
  pave(-248.5,-246.5,-614,-609.8)
  pave(-248,-246,-609.8,-550.5)
  pave(-267,-248,-595.5,-593.5)
  pave(-267,-265,-593.5,-587.5)
  pave(-273,-271,-558,-550.5)
  pave(-273,-246,-550.5,-548.5)
  pave(-248.5,-246.5,-548.5,-525)
  pave(-248.5,-233,-525,-523)
}

// Register only in districtCourts, after the orchard lottery. No insertion
// in courtPaths, which also drives the archived palace and its vegetation.
export const westGalleryClear=[
  ...westGalleryPaths.map(p=>[...p,.22]),
  ...westGalleryMap.map(({x,z,w,d})=>[x,z,w,d,.32])
]
const tour=(name,line)=>({name,path:line.map(([x,z,a,b,...pose])=>[x,Z(z),a,Z(b),...pose])})
export const westGalleryWalks=[
  tour('右长庆门北折廊观列仗',[
    [-144,-229,-144,-263,.13],[-144,-246,-164,-246,.18],[-157,-246,-165,-246,.21],
    [-164.5,-246,-164.5,-276,.23],[-164.5,-262,-159,-276,.21],[-159,-262,-159,-276,.34],
    [-159,-275,-164,-277,.16,0,.68],[-159,-276,-154,-277,.09,0,.68],
    [-159,-262,-144,-262,.1],[-144,-262,-94,-316,.23,0,.6]
  ]),
  tour('横街穿鼓院望文德殿',[
    [-155.4,-392,-155.4,-366,.19],[-155.4,-378,-155.4,-366,.22],
    [-155.4,-366,-159,-366,.08,0,.7],[-155.4,-360.9,-166,-361,.17],
    [-166,-360.9,-166,-341,.12],[-166,-341,-151,-341,.16],
    [-156,-341,-144,-341,.2],[-144,-341,-144,-323,.14],[-144,-323,-94,-316,.19,0,.95]
  ]),
  tour('集英殿后过供器院',[
    [-213,-520,-226.3,-514,.13],[-226.3,-520,-226.3,-494,.15],[-226.3,-502,-233,-502,.25],
    [-233,-502,-234,-497,-.08,0,.65],[-226.3,-502,-226.3,-493,.16],
    [-226.3,-493.5,-200,-493.5,.19],[-200,-493.5,-209,-477,.39,0,.82],
    [-200,-506,-200,-514,.19],[-200,-520,-209,-539,.17]
  ]),
  tour('天章西廊递匣入簿',[
    [-234,-520,-247,-525,.12],[-234,-524,-247,-524,.14],[-247.5,-524,-247,-549,.14],
    [-247.5,-549.5,-272,-549.5,.14],[-272,-549.5,-272,-557,.1],[-272,-557,-274,-561,-.08,0,.8],
    [-272,-549.5,-247,-549.5,.09],[-247,-549.5,-247,-595,.17],[-247,-572,-247,-595,.07],
    [-247,-594.5,-266,-594,.12],[-266,-594.5,-266,-587,.23],[-266,-587.5,-260,-586,-.11,0,.65],
    [-266,-594.5,-247,-594,.12],[-247,-594.5,-247,-612,.15],[-247,-608,-247,-615,.18],
    [-247.5,-614,-262,-635,.32,0,.75]
  ])
]
