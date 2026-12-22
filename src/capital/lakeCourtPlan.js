import {facing} from './bearing.js'

// These are independent, dry-land additions. Local +Z is the principal
// opening. Dimensions stop at column centres, before the swept eaves.
// A court may have more than one way back to the old lake circuit.
export function courtPoint(lot,u,v){
  const [c,s]=facing(lot)
  return [lot.x+c*u+s*v,lot.z-s*u+c*v]
}

function garden(key,name,rows,runs,returns=[]){
  const id='lake-court/'+key
  const lots=rows.map(([unit,name,use,x,z,side,w,d,h,bays,rise,hip,wing])=>{
    const through=['pass','horse','tea'].includes(use)
    const levels=use==='loft'||use==='stand'?2:1
    const lot={id:id+'/'+unit,site:id,name,use,x,z,side,w,d,h,bays,rise,hip,wing,through,levels,
      over:levels===2?1.04:bays===1?.67:.8,width:w/bays-.38}
    lot.entry=courtPoint(lot,0,d/2+.62)
    return lot
  })
  const paths=[],walls=[]
  for(const [width,...points] of runs){
    const stops=points.map(p=>typeof p==='string'?lots.find(l=>l.id===id+'/'+p).entry:p)
    for(let j=1;j<stops.length;j++)paths.push([...stops[j-1],...stops[j],width])
  }
  for(const run of returns)for(let i=1;i<run.length;i++)walls.push([...run[i-1],...run[i]])
  return {id,name,lots,paths,walls}
}

export const lakeCourtGardens=[
  // Turn behind the old pear yard. Keep the bend around the lone tree at
  // (-4122.48,33.86) and the gap between its crown and the west gallery.
  garden('pear','梨阴曲院',[
    ['gate','折扇门廊','pass',-4110,34,2,7.8,4.6,4.05,3,1.45,.37,.36],
    ['tea','听鼓茶廊','tea',-4135.5,34.3,0,12.4,4.4,3.76,3,1.37,.6,.4],
    ['couch','歇脚小堂','rest',-4139.3,45.4,1,10.4,4.8,3.83,3,1.49,.31,.42],
    ['ink','题扇轩','study',-4121,46.3,3,9.6,5.2,4.14,3,1.91,.61,.39],
    ['terrace','梨花叠阁','loft',-4132.5,58.6,2,16.4,8.6,8.18,5,3.62,.81,.83]
  ],[
    [2.55,[-4107,10],[-4107,16],[-4110,23],[-4108.6,27],[-4110,29.6],'gate'],
    [2.5,[-4110,36.92],[-4110,38.55],[-4114,38.7],[-4125,38.7],[-4132,41],[-4132,45.4],[-4129.4,49.2],[-4132.5,52.3],'terrace'],
    [2.4,[-4132,41],'tea'],[2.65,[-4132,45.4],'couch'],
    [2.45,[-4132,45.4],[-4126.7,46.3],'ink']
  ],[
    [[-4143.35,38.6],[-4143.35,52.5],[-4137,52.5]],
    [[-4142.8,54.2],[-4142.8,65.5],[-4122.1,65.5]],
    [[-4116.5,41],[-4116.5,53],[-4122.2,53]]
  ]),
  garden('finish','夺标外苑',[
    ['watch','望标楼','stand',-4082.2,32.1,2,9.8,7.6,7.29,3,2.74,.45,.54],
    ['tack','歇鞍亭','pass',-4095.3,29.6,2,3.94,6.7,3.95,1,1.86,.51,.49]
  ],[
    [3,[-4087,10],[-4087,19],[-4085,24],[-4082.2,25.7],'watch'],
    [2.8,[-4095.3,19],'tack']
  ],[[[-4088,37.7],[-4077,37.7]]]),
  // The west bank faces the finish line across the willows. The raised
  // long side runs perpendicular to the shore, beside the old infill house.
  garden('reeds','西夹桥芦湾',[
    ['race','侧看竞渡阁','loft',-4059.05,-3,3,12.6,5.5,7.46,3,2.71,.54,.61],
    ['pot','煎水亭','brew',-4069.2,-3.35,0,5.7,3.1,3.62,1,1.42,.85,.42],
    ['flute','横笛榭','study',-4052,-11.4,0,3.7,6.5,4.12,1,2.31,.52,.55],
    ['tea','归舟茶席','tea',-4045,2.6,0,6,5.4,3.78,3,1.57,.52,.37],
    ['shade','曲栏廊','pass',-4036.9,-7.4,1,9.6,3.9,3.65,3,1.33,.43,.29]
  ],[
    [2.75,[-4069.2,10],[-4069.2,3.1],[-4069.2,.09],'pot'],
    [2.4,[-4069.2,.09],[-4064.45,.09],[-4063.88,-3],'race'],
    [2.3,[-4054.49,10],[-4054.49,4],[-4054.49,-3.9],'flute'],
    [2.4,[-4045,9.833333],'tea'],[2.3,[-4031,-7.4],'shade']
  ]),
  garden('cross','东夹桥双亭',[
    ['south','隔水风亭','seat',-3974.2,-6.4,1,5.8,3.9,3.94,1,2.36,.91,.57],
    ['north','柳外棋亭','game',-3973.45,-53,1,8.6,3.35,3.59,3,1.29,.71,.42],
    ['hall','临流歇廊','rest',-3962.3,-52,3,10.8,4,4.34,3,1.78,.43,.39]
  ],[
    [2.55,[-3968,-6.4],'south'],[2.5,[-3968,-53],'north'],[2.5,[-3968,-52],'hall']
  ]),
  // Stay south of the old walk along the water's edge, including the
  // diagonal approach to the lotus beds from the third boathouse.
  garden('lotus','荷风小筑',[
    ['wait','候舟亭','seat',-3842.45,-.23,0,3.8,5.8,4.25,1,2.18,.51,.56],
    ['tea','分荷茶廊','tea',-3825.6,2,0,9,5.9,3.83,3,1.74,.32,.43]
  ],[
    [2.5,[-3842.45,9],'wait'],[2.7,[-3825.6,9],'tea']
  ]),
  garden('saddle','东堤系马院',[
    ['water','饮马廊','horse',-3784,30,2,10.2,6.8,4.62,3,2.13,.34,.41],
    ['porch','迎客夹廊','pass',-3770.7,27.8,2,9.8,4.1,3.67,3,1.36,.52,.36],
    ['rest','倚堤休憩堂','rest',-3804,29.5,2,10.2,6.1,4.82,3,2.51,.55,.52],
    ['upper','回望楼','stand',-3762.6,37.79,2,13.2,6.45,7.64,5,2.94,.72,.68],
    ['game','马前弈舍','game',-3757.4,28,3,6.2,5.8,3.84,1,2.47,.92,.64]
  ],[
    [3.8,[-3784,19],'water'],[3,[-3804,19],'rest'],
    [2.95,[-3770.7,19],'porch'],[2.4,[-3770.7,30.47],[-3770.7,32.25],[-3766,32.25],[-3762.6,32.25],'upper'],
    [2.4,[-3762.6,32.25],[-3762.6,28],'game'],
    [3,[-3784,34.02],[-3784,35.5],[-3777,35.5],[-3774.5,32.25],[-3770.7,32.25]]
  ],[
    [[-3772,35.4],[-3772,41.2],[-3771,41.2]],
    [[-3753,24.9],[-3753,41.6]]
  ])
]
export const lakeCourtLots=lakeCourtGardens.flatMap(g=>g.lots)
export const lakeCourtPaths=lakeCourtGardens.flatMap(g=>g.paths)
export const lakeCourtWalls=lakeCourtGardens.flatMap(g=>g.walls)
export function lakeCourtDaylight(field){
  for(const l of lakeCourtLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...courtPoint(l,0,t*l.d/2),c*t,s*t,l.width,-l.w/2,l.w/2)
  }
}

// A root filter only. In particular, do not reserve a whole rectangle
// between the old road and a hall or consume any additional crop seeds.
const strips=[...lakeCourtPaths,...lakeCourtWalls]
export function lakeCourtClearing(x,z){
  if(x< -4146||x> -3750||z< -61||z>68)return false
  for(const l of lakeCourtLots){
    const r=l.side%2
    if(Math.abs(l.x-x)<(r?l.d:l.w)/2+l.over+.24&&Math.abs(l.z-z)<(r?l.w:l.d)/2+l.over+.24)return true
  }
  for(const [a,b,u,v,w=.46] of strips){
    const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
    if((x-a-t*dx)**2+(z-b-t*dz)**2<(w/2+.32)**2)return true
  }
  return false
}

// Both landings are on the deck. The middle of the rear bay belongs
// exclusively to the stair until the last riser.
export function lakeCourtClimb(lot){
  const u=lot.use==='loft'?3.56:-3.56,v=1.02-lot.d/2
  return [[0,0],[-u,0],[-u,v],[u,v],[u,0],[0,0],[0,lot.d/2-.83]].map(([a,b])=>courtPoint(lot,a,b))
}

function ascent(key,look,pitch=-.065){
  const lot=lakeCourtLots.find(l=>l.id==='lake-court/'+key)
  const up=lakeCourtClimb(lot),out=up.slice(0,-1).reverse()
  return [...up,...out].map(([x,z],i,list)=>{
    if(i===up.length-1)return [x,z,...look,pitch,0,1.7]
    return [x,z,...(list[i+1]??lot.entry),i===2?.4:i===9?-.42:.04]
  })
}
// Enter through each opening and return to the same paved path. Turn
// across the bay to frame the furnishing instead of staring into a wall.
function visit(key,side=1){
  const lot=lakeCourtLots.find(l=>l.id==='lake-court/'+key)
  const [a,b]=lot.entry,[u,v]=courtPoint(lot,side*2,-.42)
  return [[a,b,lot.x,lot.z,.035],[lot.x,lot.z,u,v,-.2,0,1.1],[a,b,...courtPoint(lot,0,lot.d+2),.04]]
}

export const lakeCourtWalks=[
  {name:'绕梨阴登阁看水殿',path:[
    [-4107,10,-4110,34,.13],[-4107,16,-4110,34,.1],[-4110,23,-4110,34,.17],
    [-4108.6,27,-4110,34,.14],[-4110,31,-4110,38,.1],[-4110,36.92,-4122,34,.1],
    [-4114,38.7,-4136,34,.13],[-4125,38.7,-4133,59,.17],
    [-4132,41,-4139,45,.16],[-4132,45.4,-4121,46,.09,0,.56],
    ...visit('pear/couch'),[-4132,45.4,-4121,46,.06],[-4126.7,46.3,-4121,46.3,.13],
    ...visit('pear/ink',-1),[-4126.7,46.3,-4132,45.4,.06],[-4132,45.4,-4132,59,.23],
    [-4129.4,49.2,-4132.5,58,.29],[-4132.5,53.68,-4132.5,58,.02],
    ...ascent('pear/terrace',[-4170,1],.09),
    [-4132.5,53.68,-4135,34,.04],[-4129.4,49.2,-4132,42,.08],
    [-4132,41,-4135.5,34,.06],[-4135.5,37.12,-4135.5,34,.1],[-4135.5,34.3,-4139,34,-.19,0,.81],
    [-4135.5,37.12,-4132,41,.04],[-4132,41,-4110,34,.12]
  ]},
  {name:'歇鞍亭转望标楼',path:[
    [-4095.3,19,-4095.3,30,.14],[-4095.3,25,-4095.3,30,.12],
    [-4095.3,29.6,-4097,29.6,-.23,0,.76],[-4095.3,19,-4082,32,.21],
    [-4087,19,-4082,32,.21],[-4085,24,-4082,32,.14],[-4082.2,25.7,-4082,32,.09],
    [-4082.2,27.68,-4082.2,32,.03],...ascent('finish/watch',[-4092,-53],-.04),
    [-4082.2,27.68,-4087,10,.04],[-4082.2,25.7,-4087,10,.04],[-4085,24,-4087,10,.05],
    [-4087,19,-4092,-53,.06],[-4087,10,-4100,-28,.03,0,.96]
  ]},
  {name:'芦湾茶火与竞渡',path:[
    [-4069.2,10,-4069,-3,.13],[-4069.2,3.1,-4059,-3,.27],
    [-4069.2,.09,-4071,-3,.02],[-4069.2,-3.35,-4071,-3,-.2,0,.64],
    [-4069.2,.09,-4059,-3,.25],[-4064.45,.09,-4059,-3,.13],[-4063.88,-3,-4059,-3,.1],[-4062.42,-3,-4059,-3,.06],
    ...ascent('reeds/race',[-4135,-29]),
    [-4064.1,-3,-4069,-3,.1],[-4064.45,.09,-4069,3,.02],
    [-4069.2,.09,-4069,9,.02],[-4069.2,10,-4031,-30,.1]
  ]},
  {name:'穿饮马廊回望东堤',path:[
    [-3794,9,-3784,30,.11],[-3794,19,-3784,30,.18],[-3784,19,-3784,30,.17],
    [-3784,26,-3784,33,.04],[-3784,30,-3787,31,-.21,0,.75],[-3784,34.02,-3763,38,.19],
    [-3784,35.5,-3763,38,.19],[-3777,35.5,-3763,38,.21],[-3774.5,32.25,-3763,38,.2],
    [-3766,32.25,-3763,38,.19],[-3762.6,33.945,-3762.6,38,.04],
    ...ascent('saddle/upper',[-3777,-30],-.093),
    [-3762.6,33.945,-3771,28,.1],[-3766,32.25,-3771,28,.11],
    [-3770.7,30.47,-3771,19,.02],[-3770.7,27.8,-3780,-8,.03],[-3770.7,19,-3794,9,.06]
  ]}
]

// Continue across both abutments without replacing the original circuit.
export const lakeCourtRounds=[
  {id:'lake-court/walk/flute',name:'过归舟茶席访横笛榭与曲栏廊',path:[
    [-4054.49,10,-4054.49,-3,.14],[-4054.49,4,-4052,-11,.1],[-4054.49,-3.9,-4052,-11,.14],
    ...visit('reeds/flute',-1),[-4054.49,-3.9,-4054,10,.05],[-4054.49,4,-4054,10,.05],
    [-4054.49,10,-4045,2,.14],[-4045,9.833333,-4045,2,.1],...visit('reeds/tea'),
    [-4045,9.833333,-4031,10,.09],[-4031,9,-4031,-16,.15],[-4031,-7.4,-4036,-7.4,.1],
    ...visit('reeds/shade'),[-4031,-7.4,-4031,-31,.08],[-4031,-15,-4031,-31,.17]
  ]},
  {id:'lake-court/walk/willow',name:'临流听棋过东夹桥到风亭',path:[
    [-3968,-62,-3968,-53,.12],[-3968,-53,-3973.45,-53,.14],...visit('cross/north'),
    [-3968,-53,-3962,-52,.08],[-3968,-52,-3962,-52,.06],...visit('cross/hall'),
    [-3968,-52,-3968,-29.5,.16],[-3968,-46,-3968,-29.5,.19],
    [-3968,-29.5,-3890,-12,-.008,0,1.32],[-3968,-13,-3974,-6,.1],
    [-3968,-6.4,-3974,-6.4,.11],...visit('cross/south'),[-3968,-6.4,-3968,9,.06],
    [-3968,9,-4000,-28,.13]
  ]},
  {id:'lake-court/walk/lotus',name:'从候舟亭沿荷岸到分荷茶廊',path:[
    [-3853,9,-3842,-1,.1],[-3842.45,9,-3842,-1,.18],...visit('lotus/wait'),
    [-3842.45,9,-3826,2,.11],[-3825.6,9,-3825.6,2,.21],...visit('lotus/tea',-1),
    [-3825.6,9,-3853,-13,.04,0,.96]
  ]},
  {id:'lake-court/walk/game',name:'东堤憩足穿夹廊观弈',path:[
    [-3804,19,-3804,29.5,.14],...visit('saddle/rest'),[-3804,19,-3771,19,.08],
    [-3784,19,-3770,27,.12],[-3770.7,19,-3770.7,27.8,.1],[-3770.7,27.8,-3772,27.8,-.08],
    [-3770.7,32.25,-3766,32.25,.08],[-3766,32.25,-3762.6,28,.08],
    [-3762.6,32.25,-3762.6,28,.1],[-3762.6,28,-3757.4,28,.12],...visit('saddle/game'),
    [-3762.6,28,-3762.6,32.25,.07],[-3762.6,32.25,-3770.7,32.25,.12]
  ]}
]
