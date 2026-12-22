import {facing} from './bearing.js'

// Imagined silk trade at the east end of the old z=555 road. Coordinates
// are in metres. Full spans here, half extents only in the travel index.
// Each key names one rigid kit, including all its fixtures and door cuts.
export const stoneLaneTypes={}
for(const [use,name,w,d,h,rise,hip,wing,levels=1,bays=3] of [
  ['exchange','绫行验货楼',14,8.6,10.34,3.24,.78,.82,3,5],
  ['home','机户寝楼',12.8,8.4,6.96,2.44,.54,.51,2,5],
  ['measure','尺铺量裁堂',10.2,5.6,4.36,2.13,.63,.51],
  ['dye','靛青沉缸院',10.8,6.2,5.05,2.47,.23,.21],
  ['loom','花机作',9.4,5.8,4.59,2.33,0,0],
  ['reel','缫丝间',7.8,4.6,3.74,1.69,.4,.28],
  ['dry','晒绫长廊',11.6,4,3.96,1.48,.29,.22,1,5],
  ['pack','穿担货棚',6.6,4,3.27,1.32,.75,.33],
  ['chest','绢匹寄库',8.8,5,3.99,1.95,0,0],
  ['cord','绦带肆',7.2,4.2,3.56,1.58,.89,.39]
]){
  const over=levels>1?.94:.7
  stoneLaneTypes[use]={use,name,w,d,h,rise,hip,wing,levels,bays,over,width:w/bays-.32}
}

// Front and back junctions are on existing street margins or on the new
// cross lanes. Null means the doorway opens to an unpaved working court.
// Keep the narrow gaps either side of the old trees at 727, 891 and 1122.
export const stoneLaneLots=[],stoneLanePaths=[],stoneLaneWalls=[]
function line(list,points,width){
  for(let i=1;i<points.length;i++){
    const l=[...points[i-1],...points[i]]
    if(Math.hypot(l[0]-l[2],l[1]-l[3])<.01)continue
    if(width)l.push(width)
    l.id='stone-lane/'+(width?'path':'wall')+'/'+l.slice(0,4).join('/')
    list.push(l)
  }
}
const way=(width,...points)=>line(stoneLanePaths,points,width)
const wall=(...points)=>line(stoneLaneWalls,points)
function row(key,side,front,back,entries){
  for(const [use,x,z] of entries){
    const id='stone-lane/'+key+'/'+x+'-'+z
    const lot={...stoneLaneTypes[use],id,x,z,side}
    stoneLaneLots.push(lot)
    const [c,s]=facing(lot)
    for(const [sign,stop] of [[1,front],[-1,back]]){
      if(stop==null)continue
      const r=sign*(lot.d/2+.27)
      way(Math.min(2.32,lot.width-.34),[x+s*r,z+c*r],s?[stop,z]:[x,stop])
    }
  }
}

// Two rows behind the existing shops west of the north-south carriageway.
way(1.84,[719,560.4],[719,590.5],[733,590.5],[733,584],[831.46,584])
way(1.55,[831.46,584],[831.46,560.4])
row('mulberry',0,584,null,[
  ['reel',740,578.7],['loom',752,578.6],['pack',763.4,577.8],
  ['dye',776,578],['dry',791,577.6],['chest',805,578.2],['cord',826.5,578.2]
])
row('spindle',2,584,null,[
  ['pack',740,590],['dry',753,590],['reel',767,590],['loom',779,590],
  ['cord',791,589.7],['chest',801.5,590]
])
wall([746,577],[746,582])
wall([785,586],[785,593],[786,593])
// Preserve the public access from the lane to the inner south wall stair.
wall([812,586],[817,586])
wall([819.8,586],[821,586],[821,589.6])

// Unloading lane. The bend south of the old tree line leaves the projecting
// foot of the wall stair at x=981 intact. Rejoin the road beside a tea stall.
way(2,[860,560.4],[860,589.5],[966,589.5],[972,587.8],[1011,587.8],[1011,560.4])
row('blue',0,589.5,null,[
  ['dye',869,580],['reel',881.5,580.6],
  ['loom',960.5,580.2]
])
row('shuttle',1,null,null,[['reel',898,581],['cord',917.6,581],['pack',943,582]])
row('blue',0,587.8,null,[['dry',975,579.6],['pack',987,580.3]])
wall([862.8,586],[862.8,575.6],[867,575.6])
wall([871,575.6],[876,575.6])
wall([939,578],[939,587],[947,587])
way(1.86,[1011,574.7],[1057,574.7],[1057,579.6])

// Front houses, then the dye yards, then a transverse cart lane and stores.
// The two public alleys at 1109 and 1168.5 remain open around the clock.
row('bolt',2,560.4,574.7,[['measure',1019,566],['cord',1041,565.6],['home',1057,566.3]])
row('tree',2,560.4,579.6,[['pack',1079,565.8]])
row('guild',2,560.4,579.6,[['exchange',1135,566.4],['cord',1149,566]])
row('east',2,560.4,579.6,[['measure',1193,566.3],['home',1208,566.3],['loom',1224,566]])
way(2.36,[1057,579.6],[1226,579.6])
way(1.92,[1109,560.4],[1109,579.6])
way(1.88,[1168.5,560.4],[1168.5,579.6])
row('yard',0,579.6,null,[['cord',1096.5,575.3],['reel',1183.2,575.6]])
row('store',2,579.6,null,[
  ['chest',1056,587.4],['dye',1070,587],['reel',1083,586.7],['loom',1095,586.1],
  ['home',1110,588],['pack',1131,585.4],['dry',1144,587.7],['chest',1158,587],
  ['dye',1174,587.4],['loom',1198,587.3],['pack',1210,586],['reel',1224,585.8]
])
wall([1050,583],[1050,592.5],[1064,592.5])
wall([1089,582.2],[1089,592.4])
wall([1113,577],[1126,577])
wall([1144,572.7],[1144,577],[1140,577])
wall([1165,582.3],[1165,593],[1174,593])
wall([1204.5,582],[1204.5,593])

// North of the road a narrow court threads four successive cross roofs.
// Its far end meets the old diagonal at (1152,489). Keep both road beds.
row('north',0,549.6,null,[['home',1048,544],['pack',1060.6,545.5],['exchange',1094,544],['cord',1117,545.5],['measure',1175,545]])
row('north-back',0,536,null,[['loom',1034.5,530.4],['chest',1095,529]])
way(1.76,[1048,539.5],[1048,536],[1034.5,536])
way(1.76,[1094,539.4],[1094,536],[1095,536])
row('turn',0,549.6,537.6,[['measure',1152,544.5]])
row('turn',0,537.6,526,[['chest',1152,531.8]])
row('turn',0,526,513,[['loom',1152,519]])
row('turn',2,495,513,[['dry',1152,503.5]])
wall([1145.7,512],[1145.7,519])
wall([1159,525],[1159,534])
wall([1146,540],[1146,548])
row('north-pier',2,491.8,509,[['home',1116.5,502]])
row('north-pier',0,522,509,[['measure',1113,515.8]])
way(1.85,[1113,509],[1116.5,509])

export function stoneLaneDaylight(field){
  for(const lot of stoneLaneLots){
    const {x,z,w,d,width,use}=lot,[c,s]=facing(lot)
    for(const t of [1,-1]){
      field.opening(x+t*s*d/2,z+t*c*d/2,t*c,t*s,width,-w/2,w/2)
      if(use==='dry'||use==='pack')field.opening(x+t*c*w/2,z-t*s*w/2,-t*s,t*c,d-1.8,-d/2,d/2)
    }
  }
}

const clearings=[]
for(const {x,z,w,d,side} of stoneLaneLots)
  clearings.push([x,z,(side%2?d:w)/2+1,(side%2?w:d)/2+1])
for(const [x,z,a,b,w=.52] of [...stoneLanePaths,...stoneLaneWalls])
  clearings.push([(x+a)/2,(z+b)/2,Math.abs(x-a)/2+w/2+.56,Math.abs(z-b)/2+w/2+.56])
export function stoneLaneClearing(x,z){
  if(x<716||x>1232||z<489||z>596)return false
  return clearings.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}

// Start each flight on the full-width landing and return down the same
// stair. The upper storey in the exchange reverses both hand and slope.
export function stoneLaneVisit(lot){
  const {x,z,d,levels}=lot,[c,s]=facing(lot)
  const r=d/2+1.06
  const points=[[0,r],[0,0]]
  if(levels>1){
    const up=[[0,3.28],[5.1,3.28],[5.1,-3.28],[0,-3.28]]
    if(levels===3)up.push([-5.1,-3.28],[-5.1,3.28],[0,3.28])
    points.push(...up,[0,0],...up.reverse())
  }
  points.push([0,-r])
  return points.map(([u,v])=>[x+c*u+s*v,z-s*u+c*v])
}

function tour(key,name,points){
  const path=[]
  for(const [i,[x,z]] of points.entries()){
    const [a,b]=points[i+1]??points[i-1],len=Math.hypot(a-x,b-z)
    const parts=i===points.length-1?1:Math.ceil(len/21)
    const at=stoneLaneLots.find(l=>Math.hypot(x-l.x,z-l.z)<.05)
    for(let j=0;j<parts;j++){
      const u=x+(a-x)*j/parts,v=z+(b-z)*j/parts
      path.push([u,v,a,b,at?-.13:.1,0,at ? .48 : 0])
    }
  }
  return {id:'stone-lane/walk/'+key,name,path}
}

const rise=stoneLaneVisit(stoneLaneLots.find(l=>l.x===1135))
const home=stoneLaneVisit(stoneLaneLots.find(l=>l.x===1057))
export const stoneLaneWalks=[
  tour('exchange','青石东街登验绫楼穿后巷到北街',[
    [1120,555],[1135,555],...rise,[1135,579.6],[1168.5,579.6],[1168.5,555],
    [1152,555],[1152,544.5],[1152,531.8],[1152,519],[1152,503.5],[1152,489.1]
  ]),
  tour('loom','入量裁堂过机户寝楼访靛缸',[
    [1008,555],[1019,555],[1019,566],[1019,574.7],[1057,574.7],...home.slice().reverse(),
    [1057,555],[1079,555],[1079,565.8],[1079,579.6],[1070,579.6],[1070,587],
    [1070,579.6],[1109,579.6],[1109,555]
  ]),
  tour('silk','沿城脚过晒绫廊看缫丝',[
    [719,555],[719,590.5],[733,590.5],[733,584],[740,584],[740,578.7],[740,584],
    [753,584],[753,590],[753,584],[776,584],[776,578],[776,584],[831.46,584],[831.46,555]
  ]),
  tour('blue','沿靛巷看染缸与花机',[
    [860,555],[860,589.5],[869,589.5],[869,580],[869,589.5],[960.5,589.5],
    [960.5,580.2],[960.5,589.5],[966,589.5],[972,587.8],[1011,587.8],[1011,555]
  ]),
  tour('porters','东巷穿担入绢库出绦带肆',[
    [1193,555],[1193,566.3],[1193,579.6],[1210,579.6],[1210,586],[1210,579.6],
    [1158,579.6],[1158,587],[1158,579.6],[1149,579.6],[1149,566],[1149,555]
  ])
]
