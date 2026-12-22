import {rng} from '../craft.js'
import {walls} from './survey.js'
import {datum} from './relief.js'
import {addressKey} from './trades.js'

// Game planting on the dry shelf between the east patrol track and moat.
// K runs south along the wall, R east from it. Track centre R=10.1, near
// water edge R=34.8 throughout this reach. No change to soil or crop masks.
const wall=walls.find(w=>!w.ring&&w.edge===1)
function point(k,r){
  return [wall.x+wall.u*k+wall.v*r,wall.z+wall.v*k-wall.u*r]
}

// Disjoint survey rectangles, including the unplanted aisles within them.
// Each end gap and every shortened row preserves a tree in the old survey.
export const eastPlots=[
  ['north','peach',1148,1199,14,26],
  ['early','peach',1201,1277,14,26],
  ['high','persimmon',1280,1351,14,26],
  ['late','persimmon',1353,1418,14,26],
  ['south','peach',1421,1455,14,26],
  ['north-wind','poplar',1171,1199,26,32],
  ['bend-wind','poplar',1241,1276,26,32],
  ['south-wind','poplar',1376,1403,26,32],
  ['tail-wind','poplar',1414,1431,26,32]
].map(([name,kind,start,end,inner,outer])=>({name,kind,start,end,inner,outer,
  corners:[point(start,inner),point(end,inner),point(end,outer),point(start,outer)]}))

// Reserve the longitudinal aisle at R=18.65 and open cross cuts towards
// the water. Rows are separate seed domains, including infill saplings.
const rows={
  north:[[15.65,1150,1174,5],[15.65,1183,1197,4],[21.8,1151,1195,9]],
  early:[[15.65,1203,1229,6],[15.65,1235,1251,4],[15.65,1261,1275,4],
    [21.8,1219,1226,2],[21.8,1243,1251,3],[21.8,1261,1274,4]],
  high:[[15.65,1282,1311,6],[15.65,1321,1349,6],
    [22,1280.9,1280.9,1],[22,1306,1312,2],[22,1324,1348,5]],
  late:[[15.65,1355,1380,5],[15.65,1390,1416,6],[22,1363,1363,1],
    [22,1377,1381,2],[22,1390,1402,3],[22,1416,1416,1]],
  south:[[15.65,1423,1453,7],[21.8,1422,1431,3],[21.8,1442,1453,3]],
  'north-wind':[[30.4,1173,1196,6],[27.1,1175,1193,5]],
  'bend-wind':[[30.4,1243,1252,4],[30.4,1260,1274,5],[27,1245,1250,2],[27,1262,1271,4]],
  'south-wind':[[30.4,1378,1382,2],[30.4,1390,1401,4],[27,1379,1380,1],[27,1392,1399,3]],
  'tail-wind':[[30.4,1416,1429,5],[27,1418,1427,3]]
}

export const eastSpecies={
  peach:{stem:2.46,radius:.17,limbs:6,reach:1.52,rise:.83,bark:0xc1a49b,autumn:[0xab6639,0xd79a45,0xb3a447]},
  persimmon:{stem:3.83,radius:.225,limbs:7,reach:1.62,rise:1.04,bark:0xd7c6b7,autumn:[0xb63d25,0xe67032,0x99432b]},
  poplar:{stem:9.24,radius:.25,limbs:11,reach:.96,rise:2.32,bark:0xf3efe1,autumn:[0xafa547,0xd7bc56,0x879044]}
}

export function eastPlanting(){
  const trees=[]
  for(const {name,kind,start,end} of eastPlots){
    const belt=kind==='poplar'
    for(const [r,a,b,n] of rows[name])for(let j=0;j<n;j++){
      const station=a+(b-a)*j/Math.max(1,n-1)
      const random=rng(addressKey(a*8+j,r))
      const k=station+(random()-.5)*(belt?1.18:.87)
      const offset=r+(random()-.5)*(belt?1.04:.62)+.18*Math.sin(k*.21)
      const [x,z]=point(k,offset)
      const edge=Math.min(k-start,end-k)
      const young=belt?r<29||edge<4:random()<.13
      const age=young?.61+.18*random():.88+.24*random()
      const width=age*(.89+.19*random()),height=age*(.94+.14*random())
      const id='east/'+name+'/'+r+'/'+a+'/'+j
      const yaw=random()*Math.PI*2,tone=.84+.28*random()
      const variant=(j+Math.floor(a))%2
      const {radius,stem}=eastSpecies[kind]
      const w=radius*width
      trees.push({id,plot:name,kind,variant,x,z,y:datum(x,z),yaw,width,height,tone,young,
        contact:{id,x,z,w,d:w,min:0,h:stem*height}})
    }
  }
  return trees
}

// Begin and finish on the existing track. The two stops at the bank frame
// the old willows, then the taller second line of trees looking inland.
export const eastOrchardWalk={name:'东濠穿桃林看柿',path:[
  [1163,10.1,1181,18,.09],[1178.5,10.1,1184,23,.19],
  [1178.5,18.65,1196,19,.11],[1196,18.65,1204,24,.16,0,.65],
  [1217,18.65,1224,22,.09],[1237,18.65,1256,19,.12],
  [1256,18.65,1256,32,.24],[1256,28,1265,29,.42,0,.8],
  [1256,32,1255,48,-.16,0,.65],[1256,25,1262,18,.14],
  [1256,18.65,1270,19,.14],[1276,18.65,1284,16,.13],
  [1298,18.65,1311,22,.19],[1319,18.65,1328,22,.23,0,.91],
  [1342,18.65,1359,19,.12],[1363,18.65,1374,16,.14],
  [1385.5,18.65,1386,32,.24],[1385.5,31.8,1394,28,.46,0,.85],
  [1385.5,18.65,1385,2,.28],[1385.5,10.1,1407,20,.17,0,.7]
].map(([k,r,a,b,...pose])=>[...point(k,r),...point(a,b),...pose])}
