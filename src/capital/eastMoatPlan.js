import {rng} from '../craft.js'
import {moatRuns} from './moatPlan.js'
import {moatRushes} from './moatRushes.js'
import {datum} from './relief.js'
import {addressKey} from './trades.js'

// The two mitres have unequal bank lengths. Work from the actual cut on
// each side, including the slant beside both old farm detours. Local +Z
// points into the ditch and local X follows the mason's course.
const banks=[[],[]]
for(const {edge,loop:[a,b,c,d],start,stop} of moatRuns){
  if(edge!==1)continue
  for(const [side,p,q] of [[0,a,b],[1,d,c]]){
    const slope=(q[0]-p[0])/(q[1]-p[1]),v=(side?1:-1)/Math.hypot(1,slope),u=slope*v
    const at=z=>p[0]+(z-p[1])*slope
    banks[side].push({at,u,v,side,from:p[1],to:q[1],start,stop})
  }
}
const bank=(z,side=0)=>banks[side].find(b=>z>=b.from&&z<=b.to)

// Gaps in the old canopy surveyed against both the streamed lots and
// the copse atlas. Z interval and westward setback(s) from the inner lip.
// The first row steps back at the approaches to the orchard and sluices.
const stools=[
  [-4478,-4469,5],[-4426,-4372,16],[-4417,-4404,13],
  [-4266,-4251,5,13],[-4224,-4172,16],[-4207,-4173,9,5],
  [-4107,-4096,13],[-4062,-4021,5,13,16],[-3786,-3759,16],[-3703,-3689,13,16],
  [-3630,-3565,16],[-3522,-3509,5,9,16],[-3405,-3379,16],
  [-2959,-2947,5,9,13],[-2900,-2871,16],[-2852,-2845,5,13],[-2750,-2727,16],
  [-2668,-2652,5,9,16],[-2572,-2565,5,9],[-2503,-2466,5,9],
  [-2303,-2295,5,16],[-2212,-2176,5,9,16],[-2140,-2126,16],[-1980,-1954,9,13],
  [-1820,-1788,16],[-1768,-1718,5],[-1754,-1718,9,16],
  [-1522,-1512,13],[-1490,-1458,16],[-1307,-1284,5,9,13,16],
  [-1233,-1212,16],[-1065,-1051,13],[-963,-950,5,9,16],
  [-860,-800,16],[-831,-812,5,13],[-751,-720,16],[-632,-606,16],
  [-583,-560,5,9,13],[-535,-480,13],[-530,-483,5,9],[-441,-425,5,16],[-358,-327,16],
  [122,168,5,9,16],[218,235,16],[286,309,16],[610,621,5,13],[637,690,16],[664,690,5,9],
  [772,794,16],[880,897,5,9,13],[1149,1159,5,13],[1184,1245,16],
  [1343,1368,9,13],[1409,1471,16],[1437,1463,5,9],[1554,1617,5,13,16],
  [1716,1727,13],[1810,1831,16],[1909,1923,13,16],[2009,2034,5,9,13],
  [2154,2188,16],[2264,2273,5,13],[2522,2577,16],[2544,2553,5,9],
  [2621,2677,5],[2643,2675,9,16],[2694,2775,16],[2717,2772,5,13],
  [2955,2975,16],[3024,3034,5,9,16]
]
// Only the narrow uncultivated verge on the farm side. Leave long open
// views across the short growth, particularly opposite the dense stands.
const verge=[
  [-4489,-4463],[-4372,-4322],[-4185,-4164],[-3977,-3924],[-3850,-3812],
  [-3645,-3610],[-3460,-3390],[-2840,-2815],[-2659,-2623],[-2440,-2397],
  [-2330,-2300],[-2161,-2125],[-2043,-1990],[-1942,-1902],[-1677,-1661],
  [-1561,-1496],[-1373,-1339],[-1196,-1168],[-1080,-1040],[-960,-919],
  [-792,-750],[-685,-631],[-465,-431],[-370,-347],[201,225],[265,305],
  [619,633],[712,747],[810,836],[936,959],[1091,1130],[1297,1316],
  [1489,1521],[1689,1723],[1771,1821],[1961,1986],[2108,2146],[2264,2296],
  [2341,2396],[2471,2499],[2577,2617],[2779,2814],[2930,2971],[3090,3126]
]

// Each reach has a different mix. Heavy repairs at the returns and gate
// roads, dark pitching on exposed bends, scalloped mud with longer open
// leads towards the fields. The numbers are relative weights.
function reach(z,side){
  if(z< -4440||z>3060)return [4,4,1,1,2]
  if(z< -3680)return [1,4,2,3,3]
  if(z< -2700)return [1,1,2,6,6]
  if(z< -2070)return [2,4,4,3,2]
  if(z< -870)return [1,1,1,5,7]
  if(z< -305)return [2,2,5,3,4]
  if(z<620)return [6,3,1,1,2]
  if(z<1000)return [1,3,5,4,3]
  return side?[1,1,1,5,8]:[2,3,2,4,5]
}
const styles=['ashlar','riprap','wattle','spit','inlet']
function choice(z,side,r){
  const weights=reach(z,side)
  let k=r()*weights.reduce((a,b)=>a+b)
  return styles[weights.findIndex(w=>(k-=w)<0)]
}

export function eastMoatPlanting(){
  const items=[],rushes=new Map()
  // Read the established page clumps without changing their distribution.
  // Keep both the old floating pads and their immediate waterline open.
  function occupied(x,z,radius){
    for(let i=Math.floor((x-7)/144);i<=Math.floor((x+7)/144);i++)
      for(let j=Math.floor((z-7)/144);j<=Math.floor((z+7)/144);j++){
        const key=i*1024+j
        if(!rushes.has(key))rushes.set(key,(moatRushes(i,j)??[]).flatMap(row=>row.parts))
        if(rushes.get(key).some(o=>(o.x-x)**2+(o.z-z)**2<radius**2))return true
      }
    return false
  }
  function plant(kind,x,z,side,width,height,r){
    items.push({kind,x,z,side,width,height,depth:width,y:datum(x,z)-(kind==='osier'?0:.347),
      yaw:r()*Math.PI*2,age:r(),tone:.76+.35*r()})
  }
  for(const [a,b,...steps] of [...stools,...verge.map(([a,b])=>[a,b,-2.01])]){
    for(const step of steps){
      const side=+(step<0),{at}=bank(a,side),r=rng(addressKey(a,step))
      for(let z=a+r()*1.6;z<b;z+=2.1+r()*2.2){
        const spread=.51+.49*Math.sin(Math.PI*(z-a)/(b-a))
        const width=(side?.51:.83)*spread*(.79+.21*r())
        plant('osier',at(z)-step,z,side,width,width*(1.02+r()*(side?.44:1.06)),r)
      }
    }
  }
  for(const {at,side,from,to,u,v,start,stop} of banks.flat()){
    const r=rng(addressKey(at(from),from))
    let cursor=from+(start?25:4)+r()*2
    while(cursor<to-(stop?25:4)){
      const kind=choice(cursor,side,r),mud=kind==='spit'||kind==='inlet'
      const width=(mud?8:4.1)+r()*(mud?7:4.5),span=Math.abs(v)*width
      const z=cursor+span/2,x=at(z)
      cursor+=span+(mud?2:1.1)+r()*(mud?11:6)+(r()<.13?15:0)
      if(z+span/2>to-(stop?25:4)||Math.abs(z+114)<22+span/2||Math.abs(z+19)<22+span/2)continue
      const depth=(mud?1.28:kind==='ashlar'?.38:.78)*(.88+.48*r())
      const rise=datum(x+u*width/2,z+v*width/2)-datum(x-u*width/2,z-v*width/2)
      items.push({kind,x,z,side,y:datum(x,z),yaw:Math.atan2(-v,u),width,depth,height:1,rise,tone:.81+r()*.31})
      if(kind==='ashlar'||(!mud&&r()<.62))continue
      const n=mud?5+Math.floor(6*r()):2
      const shoal=kind==='inlet'||r()<.29
      for(let i=0;i<n;i++){
        const f=(i+r()*.75)/n-.5,run=f*width
        const d=(mud?1.16+.65*Math.cos(f*3):1.04)+r()*.43
        const a=x+u*run-v*d,b=z+v*run+u*d
        if(occupied(a,b,.73))continue
        const tall=shoal?r()<.24:r()<.73
        const size=(tall?.64:.49)*(.68+.46*r())
        plant(tall?'sedge':'knotweed',a,b,side,size,size*(.72+.83*r()),r)
      }
    }
  }
  return items
}

function walk(id,name,stops){
  const path=stops.map(([z,dz,east,pitch=.055])=>{
    const x=bank(z).at(z)-1.32
    return [x,z,x+east,z+dz,pitch,0,pitch===.055?0:1.15]
  })
  return {id:'east-moat/'+id,name,district:'东城濠',path}
}
export const eastMoatWalks=[
  walk('north','东北转角看护岸',[
    [-4487,22,2],[-4475,12,7,-.14],[-4454,25,-3],[-4433,6,36,.05],[-4411,-19,-12,.18]]),
  walk('narrows','沿窄濠看石坡',[
    [-2594,18,2],[-2575,9,6,-.21],[-2552,17,-1],[-2530,18,12,-.09],[-2508,6,38,.04],[-2488,-19,-7,.15]]),
  walk('willows','回看柳丛与浅滩',[
    [-1808,16,-2],[-1786,14,4,-.11],[-1763,19,-6],[-1742,6,19,-.065],[-1721,-17,-8,.16],[-1698,15,4]]),
  walk('southGate','沿东濠回望新宋门',[
    [93,-19,4],[72,-9,8,-.14],[51,-18,2],[30,-6,19,.035],[10,-29,-18,.17]]),
  walk('bay','过芦湾望东田',[
    [789,23,2],[811,8,7,-.19],[834,16,2],[844,18,-1],[864,7,29,.035],[886,-15,-7,.16],[905,12,4,-.11]]),
  walk('meadow','水蓼滩边望远垄',[
    [1496,18,1],[1517,11,7,-.13],[1540,16,-2],[1561,6,37,.045],[1584,14,-3],[1606,-16,-9,.15]]),
  walk('south','东南墙脚回看长濠',[
    [3039,23,-2],[3059,13,7,-.14],[3079,17,-4],[3097,6,29,.025],[3117,-28,9,-.04]])
]
