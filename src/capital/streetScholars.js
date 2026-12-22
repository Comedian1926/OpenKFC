// Trunks stay on the surveyed points. Spread the main branches along
// the cross streets and lean the higher foliage away from the eaves.
const scholars=new Map([
  [285,{crown:1,width:.51,height:.97,depth:.9,lean:.18}],
  [322,{crown:2,width:.70,height:.97,depth:.9,lean:-.18}],
  [366.6,{crown:0,width:.78,height:.97,depth:.9,lean:.18}],
  [-366,{crown:0,width:.61,height:.97,depth:.89,lean:.14}],
  [-318.2,{crown:2,width:.38,height:.89,depth:.75,lean:.19}],
  [-366.5,{crown:1,width:.47,height:.92,depth:.84,lean:-.15}]
])
const gateTrees=new Map([
  [-4826,{crown:0,width:.98,height:1.02,depth:.94,lean:-.09}],
  [-4804.8,{crown:2,width:.82,height:.96,depth:.58,lean:0,leanX:.26}],
  [-4796,{crown:1,width:.53,height:.88,depth:.72,lean:.12}]
])
// Roadside pockets between Chen Bridge Gate and the outer crossroads.
// World x, z, crown, three scales and the two horizontal trunk shears.
export const northShade=[
  [1109,-4706,1,0.6,0.904,0.74,-0.18,-0.14],
  [1083.5,-4614,0,0.96,0.972,1,0,0],
  [1070,-4532,2,0.96,1.006,1,-0.18,0.14],
  [1045,-4468,2,0.96,0.938,1,0,0],
  [1077,-4364,1,0.6,1.006,0.74,0,0.14],
  [1088.5,-4180,2,0.96,0.938,1,-0.18,0],
  [1071.5,-4172,1,0.96,1.006,1,0.18,0],
  [1092,-4134,0,0.76,0.972,0.9,-0.18,-0.14],
  [1072,-4104,1,0.6,0.87,0.74,0,0.14],
  [1085.5,-4048,1,0.96,0.938,1,0.18,-0.14],
  [1107,-4036,2,0.96,0.938,1,0,0],
  [1119.5,-3932,1,0.76,1.006,0.9,0.18,0.14],
  [1122.5,-3898,2,0.96,1.04,1,0,0],
  [1140.5,-3894,0,0.96,0.972,1,0,0],
  [1141.5,-3882,0,0.96,0.972,1,-0.18,-0.14],
  [1143,-3848,1,0.6,1.006,0.74,0,0],
  [1128,-3630,1,0.6,0.972,0.74,0,0.14],
  [1111,-3544,0,0.6,0.938,0.74,0,-0.14],
  [1138,-3460,2,0.96,0.938,1,-0.18,0],
  [1146,-3322,2,0.96,1.04,1,0,0.14],
  [1140.5,-3316,2,0.96,0.938,1,0,0],
  [1137,-3250,2,0.96,1.04,1,0,0]
]
const northTrees=new Map(northShade.map(([,z,crown,width,height,depth,leanX,lean])=>
  [z,{crown,width,height,depth,leanX,lean}]))
const southTrees=new Map([
  [1506,{crown:1,width:.63,height:.99,depth:.78,lean:-.11,leanX:.23}],
  [1549,{crown:0,width:.72,height:1.03,depth:.84,lean:.14}],
  [1560,{crown:2,width:.82,height:.96,depth:.95,leanX:.12}],
  [1486,{crown:2,width:.69,height:.93,depth:.9,lean:-.12}],
  [1496,{crown:0,width:.89,height:1.05,depth:.79,leanX:-.15}],
  [1546,{crown:1,width:.76,height:.98,depth:.65,leanX:-.13}],
  [1553,{crown:2,width:.64,height:.93,depth:.69,lean:-.14}]
])
const xunTrees=new Map([
  [2750.5,{crown:1,width:.74,height:.99,depth:.66,leanX:.09}],
  [2753,{crown:2,width:.94,height:1.06,depth:.95,lean:.07}],
  [2738.3,{crown:0,width:.92,height:1.08,depth:.81,leanX:.13,lean:-.21}],
  [2758,{crown:1,width:.84,height:.92,depth:.73,lean:.08}]
])
export function streetScholar(lot){
  if(lot.group==='xun'&&lot.type<0)return lot.z===2768?
    (lot.x<0?{crown:0,width:.82,height:.93,depth:.8,lean:.12}:{crown:2,width:.72,height:1.01,depth:.85,leanX:.12}):
    xunTrees.get(lot.z)
  if(lot.group==='southRow'&&lot.type<0)return southTrees.get(Math.round(lot.z))
  if(lot.group==='northShade')return northTrees.get(Math.round(lot.z))
  if(lot.group==='chenTree')return gateTrees.get(Math.round(lot.z*10)/10)
  if(lot.type<0&&(lot.group==='westApproach'||lot.group==='eastApproach'&&lot.z>-30&&lot.z<0))return scholars.get(lot.x)
}
export function fitScholar(transform,tree,authored){
  transform.rotation.y=0
  transform.scale.set(tree.width,tree.height,tree.depth)
  if(!authored)transform.scale.multiplyScalar(.88)
  transform.updateMatrix()
  if(tree.leanX)transform.matrix.elements[4]=tree.leanX*transform.scale.y
  transform.matrix.elements[6]=(tree.lean??0)*transform.scale.y
}

// These trunks originate in the older capital scatter. Keep its exact
// anchors and seed sequence, but train limbs along the lane, under the eaves.
const bendShade=[
  {x:-262.598590,z:26.010408,crown:1,width:.59,height:.86,depth:.57,lean:-.048,leanX:-.15},
  {x:-259.696237,z:25.295029,crown:2,width:.88,height:.96,depth:.62,lean:-.13,leanX:.12},
  {x:-240.356408,z:13.904020,crown:0,width:.82,height:1.08,depth:.475,lean:.195,leanX:-.105}
]
export function bendScholar(x,z){
  return bendShade.find(t=>Math.abs(t.x-x)<.001&&Math.abs(t.z-z)<.001)
}
