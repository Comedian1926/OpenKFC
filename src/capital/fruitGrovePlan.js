import {rng} from '../craft.js'
import {groundXZ,fieldUV,parcel} from './tilth.js'
import {addressKey} from './trades.js'
import {datum} from './relief.js'
import {distance} from './survey.js'
import {fruitHamletPaths,fruitHamletLots,fruitHamletWalls} from './fruitHamletPlan.js'

// Row 11 runs to the *outside* of the eastern moat. The patrol track is
// on the opposite bank. End at the farm shed, not at a fictitious crossing.
const west=[3870.257132532075,1472.7861561369616],east=[4230.447747464525,1545.1065916984342]
const fork=[3976.7279306785204,1481]
export const fruitGrovePaths=[]
function track(key,width,points){
  for(let i=1;i<points.length;i++){
    const l=[...points[i-1],...points[i],width]
    l.id='fruit-grove/'+key+'/'+i
    fruitGrovePaths.push(l)
  }
  return points
}

const approach=track('barrow',2.16,[
  [3691.68,1404],[3691.68,1400],[3705,1399],[3721,1402],[3738,1406],
  [3754,1411],[3771,1417],[3787,1420],[3800,1428],[3806,1438],
  [3813,1446],[3824,1449],[3837,1450],[3847,1456],[3852,1465]])
// Narrow footpath on the existing untilled verge under the return wall.
// No paving under either of the old gateways.
const verge=track('verge',1.28,[approach.at(-1),[3854,1469],[3858.9,1472.4],
  [3863,1472.65],west])
const mill=track('mill',1.68,[west,[3876,1474.4],[3885,1477.9],[3893,1478.5],
  [3898.78,1477.9],[3898.78,1470]])
const mouth=track('basket',1.8,[[3950,1470],[3955,1467],[3961,1470],[3964,1476],
  [3970,1477],[fork[0],1477]])
const fruit=track('harvest',2.07,[[4055,1505],[4049,1508],[4036,1509],[4024,1515],
  [4019,1525],[4030,1531],[4038,1540],[4042,1553],[4055,1557],[4064,1548],
  [4079,1542],[4087,1538],[4090,1532]])
// The orchard road joins the existing ridge here, without laying a second path.
export const groveReturn=[[4142,1482],[4156,1489],[4159,1502],[4146,1510],
  [4142,1519],[4142,1532],[4140,1536]]
const ridge=track('ridge',1.92,[[4090,1506],[4100,1509],[4112,1505],[4123,1496],
  [4130,1485],...groveReturn])
const end=track('end',1.68,[[4160,1544],[4160.6,1532.7],[4163.5,1530],[4174,1530],
  [4185,1532],[4193,1532.57],[4205,1532.57],[4211,1532.57],[4212,1541],
  [4215,1545.6],[4220,1546.3],[4228,1546.1],east])

// Index short strips for the per-root terrain query and the larger crown
// tests. Six metres covers both the widest half-lane and the largest tree.
export function groveStrips(lines){
  const grid=new Map()
  for(const line of lines){
    const [x,z,a,b]=line
    for(let i=Math.floor((Math.min(x,a)-6)/16);i<=Math.floor((Math.max(x,a)+6)/16);i++)
      for(let j=Math.floor((Math.min(z,b)-6)/16);j<=Math.floor((Math.max(z,b)+6)/16);j++){
        const key=i*1024+j
        if(!grid.has(key))grid.set(key,[])
        grid.get(key).push(line)
      }
  }
  return (x,z,pad)=>{
    const bucket=grid.get(Math.floor(x/16)*1024+Math.floor(z/16))
    if(bucket)for(const l of bucket)if(distance(x,z,l)<(l[4]??.32)/2+pad)return true
    return false
  }
}
const nearTrack=groveStrips(fruitGrovePaths)
export function fruitGroveClearing(x,z){
  if(x<3689||x>4233||z<1396||z>1560)return false
  return nearTrack(x,z,.26)
}

// Look across the rows at the next landmark before changing direction.
function tour(key,name,points,looks){
  const path=points.map(([x,z],i)=>{
    const look=looks[i]
    if(look)return [x,z,...look,0,.85]
    const [a,b]=points[i+1]??points[i-1]
    return [x,z,a,b,.055]
  })
  return {id:'fruit-grove/walk/'+key,name,budget:180,path}
}
export const fruitGroveWalks=[
  tour('west','从田棚穿桃垄到西老院',[...approach,...verge.slice(1),[west[0],1465]],{
    1:[3712,1394,.16],5:[3764,1421,.11],9:[3819,1435.6,.25],12:[3859,1462,.12],19:[west[0],1449,.14]}),
  tour('mouth','绕磨房过穿堂访果户',[[west[0],1465],...mill,[3909,1470],[3925,1470],
    ...mouth,fork,[fork[0],1473.07],[fork[0],1466]],{
    3:[3893,1470,.21],7:[3910,1461,.16],8:[3910,1478,.13],10:[3963,1474,.12],15:[3991,1481,.16],17:[fork[0],1449,.13]}),
  tour('south','过车场下南坡入李园',[[fork[0],1466],[fork[0],1473.07],fork,[3991,1481],[4006,1481],[4013,1481],[4018,1483],
    [4032,1483],[4044,1484],[4055,1492],...fruit],{
    4:[4017,1486,.12],8:[4063,1497,.13],12:[4023,1494,.28],15:[4042,1526,.08],
    18:[4069,1561,.31],20:[4080,1523,.29],22:[4110,1532,.08]}),
  tour('north','沿北坡柿林回双槐磨坊',[[4090,1532],[4090,1523],...ridge,[4131,1536]],{
    1:[4080,1523,.26],3:[4118,1499,.08],6:[4140,1470,.22],8:[4150,1503,.11],
    11:[4131,1527,.23],14:[4135,1545,.04]}),
  tour('east','穿蔓廊循篱到东老院',[[4131,1536],[4140,1536],[4146,1544],[4153,1544],
    ...end,[east[0],1538]],{
    2:[4169,1546,.15],6:[4169,1515,.32],9:[4184,1538,.16],12:[4200,1546,.24],17:[east[0],1522,.19]})
]

// Static survey of the neighbouring page roofs, including the inner yards,
// and crown envelopes from the 1/32 m copse atlas. Keep the planting plan
// independent of which pages happen to be resident on first approach.
const roofs=[
  [3691.68,1410.23,6,5],[3870.26,1458.4,16,15],[3976.73,1458.5,16,15],
  [4230.45,1530.56,16,15],[4192,1456,17,15],
  ...fruitHamletLots.map(({x,z,w,d,side})=>[x,z,(side%2?d:w)/2+1.18,(side%2?w:d)/2+1.18])
]
const crowns=[
  [3676.84,1421.97],[3716.59,1428.5],[3737.25,1427.59],[3776.69,1403.5],
  [3782.66,1458.69],[3819.72,1435.59],[3848.69,1437.28],[3883,1470.22,2],
  [4002.97,1465.09],[4010,1467.28],[4005.03,1504.41],[4044.03,1497.84],
  [4068.78,1560.5],[4100.81,1520.125],[4107.53,1563.38],[4113.69,1542.88],
  [4121.59,1458.72],[4136.78,1468.44],[4152.47,1527.31],[4169.16,1515.28],
  [4210.31,1561.56],[4222.59,1552.41,8.33]
]
const nearCourt=groveStrips([...fruitHamletPaths,...fruitHamletWalls])
function clear(x,z,r){
  if(roofs.some(([a,b,w,d])=>Math.abs(x-a)<w+r&&Math.abs(z-b)<d+r))return false
  if(crowns.some(([a,b,w=8.75])=>(x-a)**2+(z-b)**2<(w+.08+r)**2))return false
  if(nearTrack(x,z,r+.27)||nearCourt(x,z,r+.27))return false
  // The two large side plots cross several parcel seams. Check the
  // whole skirt, including beside the cultivated wedges between rows.
  for(let j=0;j<=12;j++){
    const a=j*Math.PI/6,d=j?r:0
    if(parcel(...fieldUV(x+d*Math.cos(a),z+d*Math.sin(a))).crop>=4)return false
  }
  return true
}

// Plant to the shear of the old furrows. Each run has its own headland,
// missing stools and offset. The narrower poplar runs break at the lanes.
// [plot, species, first U, last U, V of each run, spacing]
const plots=[
  ['shed','plum',3904,3945,[298,303,315,321],5.1],
  ['wind','poplar',3949,3980,[297,300.6],3.97],
  ['bend','peach',3948,4003,[305,315,321],5.56],
  ['west','persimmon',3999,4041,[298,304,315,321],5.8],
  ['barrow','peach',4045,4100,[298,303.5,309,315,321],5.4],
  ['mill','plum',4126,4212,[297,302,309,316,322],4.6],
  ['basket','persimmon',4196,4256,[297,302,307,315,321],5.2],
  ['shade','plum',4259,4323,[297,302,308,315,321],4.87],
  ['terrace','peach',4264,4312,[327,333,339,345],5.46],
  ['lower','plum',4295,4351,[351,356,362,368],5.19],
  ['south','persimmon',4316,4359,[325,331,337,343],5.49],
  ['shelter','poplar',4294,4328,[373,376.8],4.2],
  ['turn','plum',4328,4403,[297,303,309,315,321],4.98],
  ['north','persimmon',4346,4396,[267,273,279,285,291],5.55],
  ['upper','peach',4359,4414,[244,250,256,262],5.61],
  ['crest','poplar',4373,4410,[237,241],4.18],
  ['east','peach',4400,4440,[279,285,291,297],5.22],
  ['tail','plum',4409,4470,[302,307,314,321],4.87]
]
// The narrow pockets beside the five courts need hand-set trees. Dwarf
// grafts stay low and spreading, with tighter stock whips in the returns.
// The radius column is the available crown space after eaves and paths.
const pockets=[
  ['west-yard','plum',2.22,[[3894,1458],[3955,1460],[3958,1464]]],
  ['west-yard','plum',1.72,[[3894,1453],[3895,1482],[3901,1458],[3919,1479],[3922,1460],[3927,1479],[3928,1461]]],
  ['rack','plum',1.35,[[3903,1466],[3917,1466],[3931,1463],[3936,1467],[3946,1467],[3955,1482]]],
  ['cart','persimmon',2.21,[[3976,1485],[3979,1490],[3981,1476],[3984,1490],[3989,1491],[3994,1491],[3998,1475]]],
  ['bower','peach',2.2,[[3998,1487],[4003,1487],[4005,1492],[4008,1487],[4010,1492]]],
  ['rack-back','plum',2.2,[[4016,1477],[4021,1472],[4027,1504],[4034,1479],[4036,1488]]],
  ['rack-back','plum',1.7,[[4016,1486],[4027,1487],[4057,1489]]],
  ['grinding','persimmon',2.2,[[4050,1519],[4054,1522],[4056,1509],[4056,1514],[4059,1522],[4075,1496],[4086,1502]]],
  ['stock','plum',1.35,[[4064,1491],[4079,1497],[4085,1509],[4093,1527]]],
  ['crook','plum',2.2,[[4081,1537],[4085,1534],[4092,1536],[4144,1551],[4149,1550]]],
  ['hall','peach',2.2,[[4156,1538],[4158,1555],[4160,1550],[4163,1556],[4164,1526],[4172,1526],[4177,1525],[4188,1528],[4212,1548]]],
  ['east-yard','plum',1.76,[[4165,1537],[4169,1537],[4172,1558],[4196,1537],[4200,1537],[4204,1537]]]
]
const habit={
  peach:[3.12,.17,2.46],persimmon:[3.2,.225,3.83],poplar:[2.43,.25,9.24]
}
const plum=[[1.86,.082,1.83],[2.48,.158,2.24],[2.87,.238,2.07]]
export function fruitGrovePlanting(){
  const trees=[],cover=[]
  function plant(id,plot,kind,model,age,x,z,width,height,r){
    const y=datum(x,z),slope=Math.hypot(datum(x+1,z)-y,datum(x,z+1)-y)
    const [reach,trunk,stem]=kind==='plum'?plum[age]:habit[kind]
    const radius=reach*width,w=trunk*width
    if(slope>.047||!clear(x,z,radius)||trees.some(t=>(t.x-x)**2+(t.z-z)**2<Math.max(2.85,.86*(t.radius+radius))**2))return
    const contact={id,x,z,w,d:w,h:stem*height,min:0}
    trees.push({id,plot,x,y,z,kind,model:kind+model,age,width,height,radius,
      yaw:r()*6.283,tone:.81+.34*r(),contact})
  }
  for(const [plot,kind,start,stop,rows,pitch] of plots)for(const [row,v] of rows.entries()){
    const seed=addressKey(start,v),belt=kind==='poplar'
    const first=start+(row%2)*pitch*.48+seed%4
    for(let i=0;first+i*pitch<=stop;i++){
      const r=rng(addressKey(first+i*pitch,v)),id='fruit-grove/'+plot+'/'+row+'/'+i
      if(r()<(belt?.14:.085))continue
      const u=first+i*pitch+(r()-.5)*pitch*.31
      const [x,z]=groundXZ(u,v+.53*Math.sin(u*.15+row)+(r()-.5)*(belt?1.53:1.08))
      const young=r()<(row===0?.27:.13),age=young?0:r()<.36?2:1
      const model=kind==='plum'?age:(i+row)%2
      const scale=kind==='plum'?1:young?.58:age===2?1.01:.86
      const width=scale*(.84+.18*r()),height=scale*(.94+.21*r())
      plant(id,plot,kind,model,age,x,z,width,height,r)
    }
  }
  for(const [plot,kind,room,points] of pockets)for(const [x,z] of points){
    const r=rng(addressKey(x,z)),age=room<2?0:1,model=kind==='plum'?age:+(r()<.5)
    const width=room*(.91+.09*r())/(kind==='plum'?plum[age]:habit[kind])[0]
    plant('fruit-grove/'+plot+'/'+x+'/'+z,plot,kind,model,age,x,z,width,.8+.2*r(),r)
  }

  // A crescent of tufted grass below the crown drip line. Woody stools
  // cluster by woven fences and at the foot of the windbreaks.
  function clump(id,x,z,brush,r){
    const width=(brush?.73:.53)*(.78+.48*r()),radius=width*.86
    if(!clear(x,z,radius)||trees.some(t=>(t.x-x)**2+(t.z-z)**2<(t.contact.w+radius)**2))return
    cover.push({id,x,y:datum(x,z),z,model:brush?'brush':'grass',width,
      height:width*(.68+.74*r()),yaw:r()*6.283,tone:.7+.45*r()})
  }
  for(const t of trees){
    const r=rng(addressKey(t.x,t.z)),n=2+Math.floor(r()*5),a=r()*6.283
    for(let i=0;i<n;i++){
      const angle=a+i*.56+.2*r(),d=.82+.42*t.radius*r()
      clump(t.id+'/skirt/'+i,t.x+d*Math.cos(angle),t.z+d*Math.sin(angle),t.kind==='poplar'&&i%2===0,r)
    }
  }
  for(const l of fruitHamletWalls){
    const [x,z,a,b]=l,len=Math.hypot(a-x,b-z),r=rng(addressKey(x,z))
    for(const s of [-1,1])for(let i=1+r()*1.7;i<len-1;i+=1.08+.72*r()){
      const d=s*(1.28+.41*r())
      clump(l.id+'/'+s+'/'+i.toFixed(2),x+((a-x)*i-(b-z)*d)/len,z+((b-z)*i+(a-x)*d)/len,r()<.68,r)
    }
  }
  return {trees,cover}
}
