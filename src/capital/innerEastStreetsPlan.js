import {facing,yawOf} from './bearing.js'
import {registryWardLots,registryPoint as point,registryStair,registryStation} from './registryWardPlan.js'
import {stoneCourtsLots,stoneDoors} from './stoneCourtsPlan.js'

export const innerEastStreetsLots=[],innerEastStreetsPaths=[],innerEastStreetsWalls=[],innerEastStreetsWalks=[]
const prefix='inner-east-streets/'
// Retain the original prototype keys and fitted interiors. Only copy the
// building, never the source plot, its lane coordinate or its bearing.
const frames=new Map()
for(const {x,z,u,id,side,yaw,...frame} of [...stoneCourtsLots,...registryWardLots]){
  if(!frame.corner)frames.set(frame.prototype,frame)
}
function house(site,x,z,side,key){
  const prototype=key.includes('/')?key:'stone-courts/'+key
  const l={...frames.get(prototype),x,z,side,yaw:yawOf({side}),id:prefix+site+'/'+key}
  innerEastStreetsLots.push(l)
  return l
}
function wall(x,z,a,b){
  const line=[x,z,a,b]
  line.id=prefix+'wall/'+line.join('/')
  line.side=+(x===a)
  innerEastStreetsWalls.push(line)
}

// A route and its threshold paving use the same pins. The first and last
// legs are on old street beds. A shop with no rear exit returns to its
// approach point. The long way round a through hall stays open where
// the lane is wide enough for a second passage.
function lane(site,name,start,pins,end){
  const points=[start],laid=new Set()
  let last
  function join(p){
    if(last){
      const key=[p.join(),last.join()].sort().join('/')
      if(!laid.has(key)&&Math.hypot(last[0]-p[0],last[1]-p[1])>.04){
        const edge=[...last,...p,1.56]
        edge.id=prefix+site+'/lane/'+key
        innerEastStreetsPaths.push(edge)
        laid.add(key)
      }
    }
    points.push(p)
    last=p
  }
  for(const pin of pins){
    // A gap between two existing houses can be walked without
    // cutting a new road surface into either of their setbacks.
    if(pin===null){last=undefined;continue}
    if(pin.length===2){join(pin);continue}
    const l=house(site,...pin),at=(u,v)=>point(l,u,v)
    const front=at(0,l.d/2+.3),turn=last
    join(front)
    const {x,landing}=registryStair(l)
    const flight=[at(0,landing),at(x,landing),at(x,-landing),at(0,-landing)]
    for(let i=0;i<l.levels;i++){
      if(i)points.push(...flight)
      const {x:u,z,height}=registryStation(l,i)
      points.push([l.x,l.z,...at(u,z),Math.atan2(height-1.67,Math.hypot(u,z)),0,1.35])
    }
    for(let i=1;i<l.levels;i++)points.push(...flight.slice().reverse(),at(0,0))
    if(l.through){
      last=at(0,-l.d/2-.3)
      points.push(last)
    }else{
      points.push(front)
      join(turn)
    }
  }
  points.push(end)
  const path=[]
  let metres=0
  for(const [i,p] of points.entries()){
    const [x,z]=p,[a,b]=points[i+1]??points[i-1]
    const length=Math.hypot(a-x,b-z)
    if(length<.01&&p.length===2)continue
    path.push(p.length>2?p:[x,z,a,b,.035])
    if(i===points.length-1)break
    metres+=length
    const n=Math.ceil(length/15)
    for(let j=1;j<n;j++)path.push([x+(a-x)*j/n,z+(b-z)*j/n,a,b,.035])
  }
  innerEastStreetsWalks.push({id:prefix+'walk/'+site,name,district:'内城东街',path,
    budget:Math.ceil(.46*metres+.6*path.length+24)})
}

// North cross street. Its western end bends south of the survey line.
lane('west-cart','由西口转入交担院，穿夹门回北横街',[400,-1294.8],[
  [406,-1294.8],[425,-1294.8],[425,-1301.4,0,'ward'],
  [435.4,-1294.8],[435.4,-1285,2,'porter'],[435.4,-1272.3],
  [427.7,-1272.3,1,'chest'],[434.1,-1265],[434.1,-1254.5]
],[434.1,-1246.66])
wall(431.3,-1278,431.3,-1276.9)
wall(432.4,-1267.3,432.4,-1264)

// Link the old diagonal alley to the north cross street, keeping the
// narrow offset between two existing gables below the last court.
lane('paper','从斜巷进纸坊，经装订院出北横街',[1127.86,-1388.03],[
  [1130.6,-1390.4],[1146.5,-1392.2],[1157,-1392.2],
  [1157,-1400.2,0,'registry/frame'],[1146.5,-1392.2],
  [1146.5,-1381.5,2,'registry/port'],[1146.5,-1373],
  [1146.5,-1366,2,'registry/trade'],[1146.5,-1359.4],[1151.7,-1359.4],[1151.7,-1355.5],
  [1143,-1355.5,1,'registry/mould'],[1151.7,-1348.9],
  [1152,-1333],[1161.5,-1333,3,'registry/bind'],
  [1149,-1327],[1149,-1318,2,'registry/work'],[1149,-1306],
  [1149,-1297],[1144.4,-1297,1,'registry/box'],[1152.1,-1297],
  [1152.1,-1277.8],[1148.4,-1277.8],[1148.4,-1272,2,'registry/post'],
  [1147.85,-1261.6,2,'registry/shade'],[1147.85,-1254.5]
],[1147.85,-1250])
wall(1155,-1339,1155,-1335)
wall(1155,-1331,1155,-1326.5)
wall(1140.4,-1360.6,1144.9,-1360.6)

// East street: linked lodging and refreshment courts run parallel to
// the road. The loading lane rejoins it opposite the old cross street.
lane('inn','由东直街入听弦院，过茶廊至北横街口',[1260,-1394.5],[
  [1265,-1394.5],[1286,-1394.5],[1286,-1402.1,0,'music'],
  [1297.6,-1394.5],[1297.6,-1402.1,0,'feast'],
  [1299.4,-1394.5],[1299.4,-1386,2,'lamp'],[1299.4,-1376.5,2,'baggage'],
  [1299.4,-1367],[1303.5,-1364],[1303.5,-1356],
  [1296.9,-1356,1,'room'],[1303.5,-1350],[1298,-1346],
  [1298,-1338],[1288.7,-1338,1,'inn'],[1298,-1335.5],
  [1305.2,-1335.5,3,'stove'],[1297.4,-1329],[1297.4,-1321.3,2,'tea'],
  [1297.4,-1317],[1300,-1314],[1300,-1295],[1314,-1295],[1324,-1295],
  [1333,-1295],[1333,-1280,2,'rest'],[1324,-1295],[1314,-1295],[1300,-1295],
  [1301.6,-1292],[1301.6,-1285,2,'weigh'],[1301.6,-1280.5],[1298,-1277],[1298,-1268],[1296.5,-1265],
  [1296.5,-1254],[1295,-1250],[1267.5,-1250]
],[1260,-1250])
wall(1291.8,-1406.6,1291.8,-1397.5)
wall(1294.7,-1343.8,1294.7,-1339.9)
wall(1294.7,-1336.1,1294.7,-1330.4)
wall(1327.4,-1288.6,1327.4,-1275.5)

// The two southern cuts return to the old herb frontage and loom lane.
// The gap by the soup kitchen at x432 is between two offset eaves.
lane('needle','由西街穿收线厅，经绢铺到药铺街口',[390.99,-720],[
  [406,-722],[414.7,-722],[416,-719.8],[432.5,-719.8],
  [432.5,-712,2,'cloth'],[432.5,-704],[438.5,-704,3,'registry/bag'],
  [431.5,-697],[431.5,-674],[430.6,-666.7,2,'registry/water'],
  [431.5,-656],[434.8,-646.6],[448.2,-646.6,3,'silk'],
  [434.8,-636],[434.8,-628],null,[432.35,-626.7],null,[432.35,-616],[432.3,-605.5],[433,-589]
],[433,-584])
wall(441.9,-651.6,441.9,-648.2)
wall(441.9,-645,441.9,-641.6)

lane('loom','由客栈对街进缝囊院，过衣楼接青石旧巷',[1265.83,-720.06],[
  [1271.5,-721.4],[1295.5,-718.2],[1306,-718.2],[1329.8,-719],
  [1329.8,-724,0,'registry/cloth'],[1332.84,-719],[1332.84,-709,2,'linen'],
  [1329.8,-719],[1306,-718.2],[1295.5,-718.2],[1295.5,-699],
  [1296.4,-692],[1296.4,-685.9],[1302.2,-684.3],[1304.5,-682.5],
  [1316.85,-682.5,3,'registry/bag'],[1304.5,-678.3],
  [1294.1,-678.3,1,'family'],[1305.5,-673],[1305.5,-665.4,2,'seal'],
  [1305.5,-649.4],[1319.05,-649.4,3,'registry/paste'],
  [1298.3,-652],[1291.6,-652,1,'registry/stitch'],
  [1298.3,-632],[1298.3,-624],[1295.6,-619.6],
  [1295.6,-608],[1297.8,-604],[1297.8,-589,2,'lamp'],
  [1297.8,-584],[1285.8,-584],[1285.8,-578]
],[1286,-576.5])
wall(1300.6,-682.9,1300.6,-680)
wall(1300.6,-676.6,1300.6,-673.5)
wall(1313,-653,1313,-651)

export function innerEastStreetsDaylight(field){
  for(const l of innerEastStreetsLots)for(const [u,v,turn,width] of stoneDoors(l))
    field.opening(...point(l,u,v),...facing(l,turn),width,-l.w/2,l.w/2)
}

// Keep grass setbacks local to each threshold, including the diagonal
// legs. These bounds never participate in the streamed building lottery.
const bounds=innerEastStreetsLots.map(l=>[l.x,l.z,...facing(l),l.roof.hw+.35,l.roof.hd+.35])
for(const [x,z,a,b,w=.65] of [...innerEastStreetsPaths,...innerEastStreetsWalls]){
  const len=Math.hypot(a-x,b-z)
  bounds.push([(x+a)/2,(z+b)/2,(a-x)/len,(z-b)/len,len/2+.3,w/2+.32])
}
export function innerEastStreetsClearing(x,z){
  for(const [a,b,c,s,w,d] of bounds){
    const u=x-a,v=z-b
    if(Math.abs(c*u-s*v)<w&&Math.abs(c*v+s*u)<d)return true
  }
  return false
}
