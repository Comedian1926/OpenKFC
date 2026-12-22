import {facing,yawOf} from './bearing.js'
import {westFlight,westPoint,westResidencesLots} from './westResidencesPlan.js'
import {supplyWardLots} from './supplyWardPlan.js'

export const northGateApproachLots=[],northGateApproachPaths=[],northGateApproachWalls=[],northGateApproachWalks=[]

// Fictional private stores inside Weizhou Gate. Keep the frame identities
// of the river warehouses and west-bank houses, with separate addresses.
const frames=new Map([...supplyWardLots,...westResidencesLots].map(l=>[l.use,l]))
const prefix='north-gate-approach/'
function line(lines,a,b,width){
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<.08)return
  const run=[...a,...b]
  run.id=prefix+(width?'lane/':'wall/')+run.join('/')
  if(width)run.push(width)
  lines.push(run)
}
const wall=(x,z,a,b)=>line(northGateApproachWalls,[x,z],[a,b])

// Start and finish on existing street centre lines. Only mark the new
// ground between shoulders, breaking the strip at each pair of sills.
function lane(key,name,start,stops,end){
  const points=[start]
  let prev
  function link(p){
    if(prev)line(northGateApproachPaths,prev,p,1.56)
  }
  for(const stop of stops){
    if(typeof stop[0]==='number'){
      link(stop)
      points.push(stop)
      prev=stop
      continue
    }
    const [use,x,z,side]=stop
    const l={...frames.get(use),x,z,side,yaw:yawOf({side}),id:prefix+key+'/'+x+'/'+z}
    northGateApproachLots.push(l)
    const {entry,exit,d,w,stair,through}=l,at=(u,v)=>westPoint(l,u,v)
    const front=at(entry,d/2+1),mid=at(entry,0)
    const look=i=>at((l.rooms[i][0]&&l.rooms[i][0]!=='-'?-1:1)*(w/2-1.32),0)
    link(at(entry,d/2+.63))
    points.push(front,[...mid,...look(0),-.24,0,stair||use==='mill'?.76:.34])
    if(stair){
      const climb=westFlight(l).path.slice(0,-1).map(p=>at(...p))
      points.push(...climb,[...mid,...look(1),-.22,0,1],...climb.reverse(),mid)
    }
    if(through){
      prev=at(exit,-d/2-.63)
      points.push(at(exit,-d/2-1))
    }else points.push(front,prev)
  }
  points.push(end)
  const marks=points.filter(([x,z],i)=>!i||Math.hypot(x-points[i-1][0],z-points[i-1][1])>.06)
  const path=marks.map((p,i)=>p.length>2?p:[...p,...(marks[i+1]??marks[i-1]).slice(0,2),.04])
  northGateApproachWalks.push({id:prefix+'walk/'+key,name,district:'卫州门内粮巷',path,budget:160})
}

// Two mouths on the east shoulder of the gate road. The south return
// skirts the carrier hall and keeps the bend clear for the original shops.
lane('road','卫州门街穿廊访脚店',[-899.344,-4465],[
  [-892.2,-4465],['pass',-888.1,-4465,3],[-881.8,-4465],
  [-875,-4465.5],['sieve',-873.55,-4473,0],['meal',-875,-4461,2],
  [-882,-4464],[-884.4,-4460],[-893.6,-4459.6]
],[-900.59,-4459.6])

// From the angled lane behind the old houses to the north-south alley.
lane('tally','从北巷入筹门到磨坊',[-1187,-4945.37],[
  [-1187,-4942],[-1182.5,-4942],['cell',-1182.5,-4937,2],
  [-1173,-4942],['sleep',-1174.23,-4937,2],[-1162,-4942],[-1151,-4942],[-1151,-4933],[-1151,-4926],[-1152,-4921],
  ['cell',-1158,-4921,1],[-1153.8,-4916],['pass',-1153.8,-4913,2],
  [-1153,-4905],[-1153,-4896],[-1151,-4894],['ticket',-1151,-4888,2],[-1151,-4883],[-1154,-4882],
  ['rest',-1154.5,-4876,2],[-1160,-4881],[-1160,-4888],['mat',-1168,-4886.7,1],
  [-1159,-4889],[-1156.2,-4891.15],[-1155.5,-4891.15],[-1155.5,-4893],[-1153,-4896],
  [-1144,-4896],['mill',-1144,-4902,0],[-1136,-4896],[-1127,-4896],
  [-1117,-4896],[-1103,-4896],[-1098,-4896]
],[-1095,-4896])

// The warehouse lane and the lodging lane meet at an existing dogleg.
// Keep its full width and carry neither a wall nor new paving across it.
lane('granary','穿仓院登楼望西巷',[-1584,-4984],[
  [-1584.8,-4980.4],[-1585,-4972],[-1583.8,-4967],[-1584,-4961],
  [-1585,-4956],[-1585,-4949],['cell',-1578,-4949,3],
  [-1585,-4943],['ticket',-1585,-4938,2],[-1585,-4934],
  ['mat',-1593,-4935.3,1],[-1586,-4926],['bulk',-1593,-4926,1],
  ['watch',-1585,-4915,2],[-1585,-4907],['pack',-1578,-4905,3],
  [-1585,-4899],[-1571,-4899],[-1559,-4899],[-1548,-4899],
  ['meal',-1548,-4895,2],[-1542,-4899],['bid',-1542,-4905,0],
  [-1534,-4899],[-1523,-4899],[-1510.6,-4899]
],[-1507.63,-4899])

lane('lodging','东巷歇担楼与后寝',[-1507.63,-4899],[
  [-1504.8,-4899],[-1498,-4897],[-1488,-4895],['mat',-1489.3,-4891,2],
  [-1478,-4895],['sleep',-1479.23,-4891,2],[-1468,-4895],
  [-1458,-4896],[-1444,-4897],['inn',-1444,-4906,0],[-1438,-4897],
  ['cook',-1438,-4890,2],[-1430,-4898],[-1422,-4898],
  ['rack',-1421,-4904,0],[-1411,-4898],[-1403,-4898],[-1394,-4897.5]
],[-1390.873,-4897.5])

wall(-881,-4468,-881,-4466.5)
wall(-1149,-4904,-1149,-4899)
wall(-1169,-4890.7,-1163,-4890.7)
wall(-1589,-4951,-1589,-4944)
wall(-1578.5,-4930,-1578.5,-4922)
wall(-1591.5,-4917,-1591.5,-4909)
wall(-1534,-4908,-1534,-4902)
wall(-1451,-4908,-1451,-4902)
wall(-1433,-4894,-1433,-4886)
export function northGateApproachDaylight(field){
  for(const l of northGateApproachLots){
    const [c,s]=facing(l)
    for(const sign of [1,-1]){
      const row=sign>0?l.front:l.rear
      for(let i=0;i<row.length;i++){
        if(!'DCR'.includes(row[i]))continue
        const u=(l.posts[i]+l.posts[i+1])/2
        field.opening(...westPoint(l,u,sign*l.d/2),sign*c,sign*s,
          l.posts[i+1]-l.posts[i]-.28,-l.w/2-sign*u,l.w/2-sign*u)
      }
    }
  }
}

const cells=new Map()
function reserve(x,z,w,d){
  for(let i=Math.floor((x-w)/32);i<=Math.floor((x+w)/32);i++)
    for(let j=Math.floor((z-d)/32);j<=Math.floor((z+d)/32);j++){
      const key=i*1024+j
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push([x,z,w,d])
    }
}
for(const {x,z,side,roof:{hw,hd}} of northGateApproachLots)
  reserve(x,z,(side%2?hd:hw)+.21,(side%2?hw:hd)+.21)
for(const [x,z,a,b,width=.64] of [...northGateApproachPaths,...northGateApproachWalls]){
  const n=Math.ceil(Math.hypot(a-x,b-z)/2),r=width/2+.18
  for(let i=0;i<n;i++)reserve(x+(a-x)*(i+.5)/n,z+(b-z)*(i+.5)/n,Math.abs(x-a)/(2*n)+r,Math.abs(z-b)/(2*n)+r)
}
export function northGateApproachClearing(x,z){
  return cells.get(Math.floor(x/32)*1024+Math.floor(z/32))?.some(([a,b,w,d])=>
    Math.abs(x-a)<w&&Math.abs(z-b)<d)??false
}
