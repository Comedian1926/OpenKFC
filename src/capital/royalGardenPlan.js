import {courtOffset} from './scale.js'

// Game plans, in the existing palace frame. Ponds are centred in intact
// 20 m terrain cells so both terrain LODs can retain their sealed outline.
export const imperialPools=[-230,-170,-30,30,70].map(x=>({x,z:-2050}))
export const poolBridges=imperialPools.filter(p=>Math.abs(p.x)===30)
export const royalLots=[
  ['north-library','后苑藏书堂',0,-777,30.6,13.2,7,'library'],
  ['west-scriptorium','西苑写经堂',-200,-774,24.5,12,7,'library'],
  ['east-study','东苑书斋',70,-774,19.5,9,5,'register'],
  ['west-study','后苑西斋',-230,-774,17,8,5,'register'],
  ['garden-muster','后苑讲读堂',-170,-774,20,9,5,'muster'],
  ['book-watch','藏书东楼',47,-777,18,13,5,'watch'],
  ['garden-watch','后苑观花楼',-52,-775,18,13,5,'watch'],
  ['west-water','西临池榭',-30,-732,14.4,8.4,5,'waterside'],
  ['east-water','东临池榭',30,-732,14.4,8.4,5,'waterside'],
  ['plum-water','梅坞小榭',70,-731,11.4,8.4,3,'waterside'],
  ['chess-water','棋亭西榭',-230,-735,12,8,3,'waterside'],
  ['west-drums','大庆西鼓亭',-35,-280,8,8,3,'drum'],
  ['east-drums','大庆东鼓亭',35,-280,8,8,3,'drum'],
  ['east-ritual','明堂北斋',104,-282,21,9,5,'register'],
  ['west-ritual','明堂西讲堂',81,-282,18,9,5,'muster'],
  ['west-schools','文德西书房',-126,-235,14.4,8,5,'register'],
  ['east-schools','文德东书房',-61,-234,12,8,3,'register']
].map(([id,name,x,z,w,d,bays,use])=>({id:'royal/'+id,name,x,z,w,d,bays,use,side:0}))
// The two northern waterside terraces have flights on both banks of
// each pavilion. End each walk before the first stone or timber riser.
export const gardenPaths=[
  [0,-733,4.8,70],[0,-743,143,4],[-1,-766,113,3.6],
  [58,-754.5,3.5,23],[63,-766,15,3.6],[70,-717,3.2,13],[70,-737,3.2,10],
  [-200,-765,68,3.8],[-200,-752,3.6,23],[-230,-724,3.3,11],[-216,-719,28,3.3],
  [92,-273,2.9,16],[91,-271,29,3.3],
  [-94,-227,67,3.5],[35,-270,3.3,12],[-35,-270,3.3,12]
]
for(const x of [-30,30]){
  gardenPaths.push([x,-714,3.6,23],[x,-741.8,3.6,7.2])
}
export const gardenGalleries=[
  [-743,[-21,-17.4,-13.8,-10.2,-6.5,-3.1,3.1,6.5,10.2,13.8,17.4,21]],
  [-765,[-222,-218,-214,-210,-206,-203,-197,-194,-190,-186,-182,-178]]
]
export const gardenReserve=[
  ...royalLots.map(({x,z,w,d})=>[x,z,w,d,2.5]),
  ...imperialPools.map(({x,z})=>[x,z-courtOffset,20,20,1]),
  ...gardenGalleries.map(([z,line])=>[(line[0]+line.at(-1))/2,z,line.at(-1)-line[0],6.2,1])
]
export const gardenTour=[
  [0,-696,0,-744,.15],[0,-717,30,-732,.1],[0,-743,0,-774,.22],
  [0,-758,0,-774,.26],[0,-766,0,-774,.26],[0,-777,-12,-777,.02,0,1],
  [0,-765.9,-30,-756,.06],[-30,-765.9,-30,-732,.1],[-30,-756,-36,-756,-.16,0,.73],
  [-30,-743,-30,-732,.21],[-30,-732,-30,-762,.04,0,.64],
  [-30,-723,0,-737,.08],[0,-723,30,-732,.11],[30,-723,30,-750,.15],
  [30,-732,30,-758,.07],[30,-743,47,-777,.16],[30,-756,37,-754,-.19,0,.75],
  [30,-766,47,-777,.31],[47,-766,47,-777,.31,0,1]
].map(([x,z,a,b,...rest])=>[x,z+courtOffset,a,b+courtOffset,...rest])

// The principal stair is visible from both bridges. Leave the island
// approaches unplanted and let small groups enclose each side view.
export const gardenGrove=[
  [-252,-757,'ginkgo',1.17],[-245,-760,'scholar',.94],[-242,-752,'maple',.86],
  [-239,-747,'willow',.82],[-235,-762,'willow',.67],[-221,-758,'willow',1.03],
  [-217,-752,'scholar',.82],[-225,-747,'maple',.77],[-188,-757,'ginkgo',1.12],
  [-183,-751,'scholar',.91],[-178,-760,'willow',.84],[-162,-753,'willow',.81],
  [-160,-758,'maple',.86],[-155,-750,'scholar',1.07],[-157,-771,'ginkgo',.92],
  [-66,-759,'scholar',1.02],[-61,-754,'maple',1.1],[-55,-750,'scholar',.77],
  [-49,-757,'ginkgo',1.17],[-45,-752,'maple',.96],[-38,-759,'willow',.85],
  [-35,-749,'willow',.73],[-21,-752,'willow',.95],[-17,-759,'maple',.71],
  [-11,-757,'scholar',.87],[-8,-750,'ginkgo',.73],[8,-759,'ginkgo',.78],
  [14,-752,'maple',.79],[21,-758,'willow',.84],[37,-750,'willow',.91],
  [42,-759,'ginkgo',1.02],[48,-753,'maple',.84],[53,-758,'scholar',.86],
  [62,-759,'willow',.81],[75,-749,'willow',1.04],[79,-755,'maple',.71],
  [85,-759,'scholar',.95],[82,-734,'maple',1.13],[78,-723,'ginkgo',.87],
  [59,-731,'scholar',1.03],[52,-736,'ginkgo',.91],[48,-728,'maple',.88],
  [44,-720,'scholar',.91],[37,-716,'maple',.75],[20,-717,'scholar',.84],
  [17,-734,'ginkgo',1.03],[13,-728,'maple',.8],[9,-712,'scholar',1.12],
  [-10,-716,'maple',.81],[-15,-712,'ginkgo',1.03],[-18,-730,'scholar',.85],
  [-13,-736,'maple',.9],[-38,-718,'ginkgo',1.11],[-43,-715,'scholar',.91],
  [-43,-733,'maple',1.06],[-48,-728,'scholar',.92]
]
for(const [x,z] of gardenGrove)gardenReserve.push([x,z,2,2,1])
export const gardenFlowers=[
  [-6,-733,0,4],[6,-733,0,4],[-5.7,-755,0,3],[5.7,-755,0,3],
  [-36,-739,1,3],[36,-739,1,3],[-16,-747.9,1,4],[16,-747.9,1,4],
  [-210,-749,0,3],[-190,-749,0,3],[53,-727,0,4],[-45,-724,1,2]
]
