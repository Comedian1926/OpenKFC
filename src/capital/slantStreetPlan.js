import {facing,within,yawOf} from './bearing.js'

// Fictional trades. Full timber spans in metres. All buildings have a
// central delivery passage. 'stall' opens a second bay to the street,
// 'shed' opens both flanks, and the towers cut a stairwell into each deck.
export const slantStreetTypes={}
for(const [use,name,w,d,h,rise,hip,wing,front,levels=1] of [
  ['qin','琴行试音堂',8,6,4.18,2.26,.42,.45,'stall'],
  ['plane','斫琴作',7.6,6,4.71,2.12,0,0,'hall'],
  ['sound','藏琴听弦楼',11.2,8.2,10.18,2.91,.84,.71,'hall',3],
  ['drum','鼓肆',8.4,5,4.45,2,.91,.54,'stall'],
  ['hide','绷鼓场',9.2,5.8,4.02,1.62,.28,.18,'shed'],
  ['pipe','竹笛铺',6.2,4,3.59,1.47,0,0,'stall'],
  ['split','破竹棚',6,4.4,3.37,1.17,.76,.26,'shed'],
  ['shade','油伞铺',7.6,4.8,3.84,1.86,.63,.42,'stall'],
  ['rib','穿伞骨廊',10.8,4,3.57,1.34,0,0,'shed'],
  ['paper','裱伞楼',8.6,8.2,6.8,2.37,.34,.28,'hall',2],
  ['paint','丹青行楼',10.4,8.2,7.22,2.68,0,0,'stall',2],
  ['grind','研色院',7.8,5.6,4.34,1.87,.79,.4,'shed'],
  ['lacquer','漆器行',9.4,5.6,4.05,1.59,.16,.2,'hall'],
  ['cure','荫干房',6.4,5,4.81,2.4,0,0,'hall'],
  ['tea','茶汤歇脚楼',9,8.2,6.96,2.43,.95,.62,'stall',2]
]){
  const over=levels>1?.88:.68,bays=w>=10?5:3
  slantStreetTypes[use]={use,name,w,d,h,rise,hip,wing,front,levels,over,bays,width:w/bays-.28}
}

export const slantStreetLots=[],slantStreetPaths=[],slantStreetWalls=[]
// u is distance from the start of the finite road leg, v is depth
// beyond the nominal kerb. Keep the original R36/1 tangent across yards.
// Atlas: translate(x,z), rotate(-yaw), draw w by d about (0,0). Equivalently
// rotate(bearing) then draw the old side%2 rectangle. Lines are world XZ.
function street(key,road,x,z,c,s,half,sign){
  const point=(u,v)=>[x+u*c-sign*(half+v)*s,z+u*s+sign*(half+v)*c]
  const angle=Math.atan2(s,c),quarter=Math.round(-angle*2/Math.PI)
  const side=(quarter+(sign>0?2:0)+4)%4,bearing=angle+quarter*Math.PI/2
  const axis=[Math.cos(bearing),Math.sin(bearing)]
  const id='slant-street/'+key
  function line(list,a,b,width){
    const l=[...point(...a),...point(...b)]
    if(width)l.push(width)
    l.id=id+'/'+(width?'path':'wall')+'/'+[...a,...b].map(n=>+n.toFixed(3)).join('/')
    list.push(l)
  }
  function way(a,b,width=1.58){line(slantStreetPaths,a,b,width)}
  function wall(a,b){line(slantStreetWalls,a,b)}
  function row(depth,entries,from=1.12){
    for(const [use,u,v=depth] of entries){
      const [x,z]=point(u,v),lot={...slantStreetTypes[use],x,z,u,v,road,side,bearing,axis,id:id+'/'+use+'/'+u+'/'+v}
      lot.yaw=yawOf(lot)
      slantStreetLots.push(lot)
      way([u,from],[u,v-lot.d/2-.26],Math.min(1.82,lot.width-.64))
    }
  }
  return {row,way,wall,point,key}
}

const slant=street('strings','R36/1',-400,-652,.08142782500150524,-.9966792409373861,5,-1)
const mouth=street('bamboo','R36/0',-400,-584,0,-1,5,-1)
const north=street('ink','R51/3',-900,-584,1,0,4,-1)
const south=street('silk','R51/3',-900,-584,1,0,4,1)
const branch=street('rain','R47/0',-525,-584,0,1,3.5,-1)

// The first two qin rooms are exactly the surveyed R36 @119 pair.
// A shared packing lane passes the drum shop and continues between
// the drying rooms to the three-storey listening house.
slant.row(6,[['pipe',35.9,4.9],['qin',51],['drum',62.7]])
slant.row(16,[['split',42.4],['plane',51],['hide',63]],11)
slant.row(27,[['rib',45.6],['shade',63]],21.5)
slant.row(37,[['paper',47.5],['grind',63]],31.4)
slant.row(48.5,[['lacquer',49],['cure',63]],43)
slant.row(59,[['paint',50.3,58.6],['pipe',63]],53)
slant.row(69.6,[['sound',60.6]],64)
slant.way([57,1.12],[57,64],1.86)
for(const [v,a,b] of [[11,42.4,63],[21.5,42.4,63],[31.4,45.6,63],[43,47.5,63],[53,49,63],[64,50.3,63]])
  slant.way([a,v],[b,v],v===64?1.1:1.58)
slant.way([35.9,8.45],[42.4,8.45])
slant.way([42.4,8.45],[42.4,11])
slant.wall([38.8,20.6],[38.8,30])
slant.wall([40,32],[40,38])
slant.wall([68.4,34],[68.4,42])
slant.wall([67.8,44],[67.8,53])
slant.wall([67.8,55],[67.8,61])
slant.wall([53,65],[53,73])

mouth.row(6,[['shade',10.4],['tea',24,6.6]])
mouth.row(16,[['rib',12.7],['split',25]],12.2)
mouth.row(25,[['paper',17.5],['cure',27.5]],19.55)
mouth.way([16.8,1.12],[16.8,12.2])
mouth.way([10.4,12.2],[25,12.2])
mouth.way([12.7,19.55],[27.5,19.55])
mouth.wall([5.4,6],[5.4,16])
mouth.wall([30.1,7],[30.1,18])

// R51 north edge, in three stretches separated by old shop doors.
north.row(5.7,[['pipe',185.5],['lacquer',196.5],['shade',207]])
north.row(6,[['shade',293],['drum',303.5],['paint',316.5,7.1],['qin',330],['lacquer',342],['pipe',353]])
north.row(17.4,[['grind',308.5],['plane',319.5]],12.4)
north.row(26.4,[['cure',318]],22)
north.way([309.6,1.12],[309.6,12.4],1.38)
north.way([293,12.4],[349,12.4])
north.way([308.5,22],[319.5,22])
north.wall([326.6,14],[326.6,19])
north.wall([311,23.6],[311,29])
north.row(5.3,[['drum',529],['pipe',538.5],['shade',549.5],['split',559.6]])
north.row(5.8,[['lacquer',596],['pipe',607.5]])
north.row(15.7,[['split',608]],10.5)
north.way([603,1.12],[603,10.5],1.3)
north.way([596,10.5],[608,10.5])

// Offset the heavy upper rooms from their neighbours across the street.
south.row(6,[['qin',322.5],['tea',335,6.9],['pipe',345.4],['drum',355],['shade',366]])
south.row(17,[['plane',322.5],['lacquer',335],['hide',348]],12.5)
south.row(27,[['grind',322.5],['cure',333],['paper',345,27.6],['split',354.8]],22)
south.way([328.5,1.12],[328.5,12.5])
south.way([322.5,12.5],[348,12.5])
south.way([322.5,22],[354.8,22])
south.wall([317.25,12],[317.25,21])
south.wall([341.5,13.6],[341.5,20.4])
south.wall([339,24],[339,31])
south.row(5.8,[['shade',554],['pipe',564],['drum',574],['lacquer',585.4],
  ['paint',598,7],['qin',612],['tea',624.5,6.9],['shade',636],['pipe',646],
  ['drum',656.5],['lacquer',668]])
south.row(17.4,[['grind',586],['cure',598],['plane',612],['rib',624]],12.5)
south.row(26.5,[['split',599,25.4],['paper',609,27.4],['hide',622.5]],21.6)
south.way([605,1.12],[605,21.6],1.86)
south.way([581,12.5],[639,12.5])
south.way([599,21.6],[624,21.6])
south.wall([603,13.7],[603,20.3])
south.wall([615.7,23],[615.7,31])
south.wall([631.2,14],[631.2,19])

branch.row(5.5,[['pipe',26],['shade',36],['drum',46.6],['tea',59,6.7]])
branch.row(16,[['split',60]],12.2)
branch.way([52.5,1.12],[52.5,12.2])
branch.way([52.5,12.2],[60,12.2])

export function slantStreetDaylight(field){
  for(const lot of slantStreetLots){
    const {x,z,w,d,width,front}=lot,[c,s]=facing(lot)
    for(const k of [-1,1]){
      field.opening(x+k*s*d/2,z+k*c*d/2,k*c,k*s,width,-w/2,w/2)
      if(front==='shed')field.opening(x+k*c*w/2,z-k*s*w/2,-k*s,k*c,d-.28,-d/2,d/2)
    }
  }
}

const clear=slantStreetLots.map(({x,z,w,d,over,yaw})=>({x,z,w:w/2+over+.3,d:d/2+over+.3,axis:[Math.cos(yaw),-Math.sin(yaw)]}))
for(const [x,z,a,b,width=.54] of [...slantStreetPaths,...slantStreetWalls]){
  const len=Math.hypot(a-x,b-z)
  clear.push({x:(x+a)/2,z:(z+b)/2,w:len/2+.38,d:width/2+.38,axis:[(a-x)/len,(b-z)/len]})
}
export function slantStreetClearing(x,z){
  if(x< -750||x> -220||z< -760||z> -500)return false
  return clear.some(o=>Math.abs(o.x-x)<o.w+o.d&&Math.abs(o.z-z)<o.w+o.d&&within(o,x,z,o.w,o.d))
}

// A through visit goes up and back down inside the room. The centreline
// stays clear even when approaching the stairs from the rear courtyard.
export function slantStreetVisit(lot){
  const {x,z,w,d,levels}=lot,[c,s]=facing(lot),r=d/2+.88
  const points=[[0,r],[0,0]]
  if(levels>1){
    const a=w/2-1.29
    const up=[[0,3.24],[a,3.24],[a,-3.24],[0,-3.24]]
    if(levels===3)up.push([-a,-3.24],[-a,3.24],[0,3.24])
    points.push(...up,[0,0],...up.reverse())
  }
  points.push([0,-r])
  return points.map(([u,v])=>[x+c*u+s*v,z-s*u+c*v])
}

// Stop at a storefront, inspect the workbench and come back out to
// the same street. At a yard junction a through visit can instead link
// two successive lanes, in either direction.
function calls(...stations){
  return stations.flatMap(u=>[[u,-4],[u,null,'return'],[u,-4]])
}
function tour(key,name,street,steps){
  const points=[],rooms=[]
  for(const [u,v,action] of steps){
    if(!action){points.push(street.point(u,v));continue}
    const lot=slantStreetLots.find(l=>l.id.startsWith('slant-street/'+street.key+'/')&&l.u===u&&(v===null?l.v<10:l.v===v))
    const visit=slantStreetVisit(lot)
    rooms.push(lot.id)
    points.push(...action==='out'?visit.reverse():visit)
    if(action==='return')points.push(visit[1],visit[0])
  }
  const path=[],seen=new Set()
  for(const [i,[x,z]] of points.entries()){
    const [a,b]=points[i+1]??points[i-1]
    const n=i===points.length-1?1:Math.ceil(Math.hypot(a-x,b-z)/19)
    const lot=slantStreetLots.find(l=>l.x===x&&l.z===z)
    if(lot){
      const [c,s]=facing(lot)
      const focus=lot.use==='sound'&&seen.has(lot.id)?2.6:-2.6
      path.push([x,z,x+focus*c,z-focus*s,-.17,0,.86])
      seen.add(lot.id)
    }
    for(let j=lot?1:0;j<n;j++)path.push([x+(a-x)*j/n,z+(b-z)*j/n,a,b,.07])
  }
  return {id:'slant-street/walk/'+key,name,rooms,path}
}

export const slantStreetWalks=[
  tour('strings','斜街穿琴行，过斫琴作登听弦楼',slant,[
    [43,-5],[51,-5],[51,6,'in'],[51,16,'in'],[51,21.5],[57,21.5],[57,64],[60.6,64],
    [60.6,69.6,'in'],[60.6,64],[57,64],[57,11],[62.7,11],[62.7,6,'out'],[62.7,-5],[68,-5]
  ]),
  tour('paper','从鼓场穿研色院，回裱伞楼看伞骨',slant,[
    [62.7,-5],[57,-5],[57,11],[63,11],[63,16,'in'],[63,27,'in'],[63,37,'in'],
    [63,43],[47.5,43],[47.5,37,'out'],[47.5,31.4],[45.6,31.4],[45.6,27,'out'],
    [45.6,21.5],[42.4,21.5],[42.4,16,'out'],[42.4,8.45],[35.9,8.45],[35.9,4.9,'out'],[35.9,-5]
  ]),
  tour('bamboo','南口访竹棚，上茶楼回望横街',mouth,[
    [7,-5],[10.4,-5],[10.4,6,'in'],[10.4,12.2],[12.7,12.2],[12.7,16,'in'],
    [12.7,19.55],[17.5,19.55],[17.5,25,'return'],[17.5,19.55],[27.5,19.55],
    [27.5,25,'return'],[27.5,19.55],[25,19.55],[25,16,'out'],[25,12.2],[24,12.2],[24,6.6,'out'],[24,-5]
  ]),
  tour('ink','北铺登丹青行，循后巷访琴坊',north,[
    [294,-4],[316.5,-4],[316.5,7.1,'in'],[316.5,12.4],[319.5,12.4],[319.5,17.4,'in'],
    [319.5,22],[318,22],[318,26.4,'return'],[318,22],[308.5,22],[308.5,17.4,'out'],[308.5,12.4],[309.6,12.4],[309.6,-4],[345,-4]
  ]),
  tour('lacquer','南铺看漆器入荫干房，绕出茶楼',south,[
    [320,-4],[335,-4],[335,6.9,'in'],[335,17,'in'],[335,22],[333,22],[333,27,'in'],
    [333,22],[322.5,22],[322.5,27,'return'],[322.5,22],[322.5,17,'out'],[322.5,6,'out'],[322.5,-4],[366,-4]
  ]),
  tour('silk','横街东段过漆行，沿作坊登裱伞楼',south,[
    [553,-4],[585.4,-4],[585.4,5.8,'in'],[585.4,12.5],[586,12.5],[586,17.4,'in'],
    [586,21.6],[609,21.6],[609,27.4,'in'],[609,21.6],[605,21.6],[605,-4],[620,-4]
  ]),
  tour('tower','从送货巷入漆行，穿丹青楼访笛铺',slant,[
    [51,-5],[57,-5],[57,43],[49,43],[49,48.5,'in'],[49,53],[50.3,53],[50.3,58.6,'in'],
    [50.3,64],[63,64],[63,59,'out'],[63,48.5,'out'],[63,43],[57,43],[57,-5]
  ]),
  tour('west','横街西头看笛、漆盏和油伞',north,[
    [177,-4],...calls(185.5,196.5,207),[216,-4]
  ]),
  tour('shop','从油伞铺看鼓肆与琴行',north,[
    [286,-4],...calls(293,303.5,330,342,353),[361,-4]
  ]),
  tour('flute','北街从鼓肆到破竹棚',north,[
    [524,-4],...calls(529,538.5,549.5,559.6,596),[607.5,-4],[607.5,5.8,'in'],
    [607.5,10.5],[608,10.5],[608,15.7,'return'],[608,10.5],[603,10.5],[603,-4]
  ]),
  tour('frames','南街看绷鼓与裱伞',south,[
    [337,-4],...calls(345.4),[355,-4],[355,6,'in'],[355,11.5],[348,11.5],[348,17,'in'],
    [348,22],[345,22],[345,27.6,'return'],[345,22],[354.8,22],[354.8,27,'return'],
    [354.8,22],[348,22],[348,17,'out'],[348,11.5],[355,11.5],[355,-4],...calls(366)
  ]),
  tour('colors','看丹青楼调色，穿漆房望琴堂',south,[
    [546,-4],...calls(554,564,574),[598,-4],[598,7,'in'],[598,17.4,'in'],[598,21.6],
    [599,21.6],[599,25.4,'return'],[599,21.6],[612,21.6],[612,17.4,'out'],[612,5.8,'out'],[612,-4]
  ]),
  tour('east','东段上茶楼，出鼓场看沿街各肆',south,[
    [617,-4],[624.5,-4],[624.5,6.9,'in'],[624.5,12.5],[624,12.5],[624,17.4,'in'],
    [624,21.6],[622.5,21.6],[622.5,26.5,'return'],[622.5,21.6],[624,21.6],[624,12.5],
    [624.5,12.5],[624.5,-4],...calls(636,646,656.5,668)
  ]),
  tour('rain','支街过竹笛伞铺，出后棚下茶楼',branch,[
    [20,-3.5],[26,-3.5],[26,5.5,'return'],[26,-3.5],[36,-3.5],[36,5.5,'return'],
    [36,-3.5],[46.6,-3.5],[46.6,5.5,'return'],[46.6,-3.5],[52.5,-3.5],[52.5,12.2],
    [60,12.2],[60,16,'return'],[60,12.2],[59,12.2],[59,6.7,'out'],[59,-3.5]
  ])
]
