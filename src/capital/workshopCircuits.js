import {workshopLots} from '../workshops/addresses.js'
import {facing} from './bearing.js'
import {eastTowSites} from './eastTowPlan.js'
import {crossings} from './survey.js'

const lots=new Map(workshopLots.map(l=>[l.id,l]))
const pause=(at,look,pitch,wait=1.6)=>[...at,...look,pitch,0,wait]

// Stay in the door aisle, looking across it at a specific piece of work.
// Depth is measured inward from the facade, u from its centre (not the door).
function visit(id,depth,u,back,pitch,wait){
  const lot=lots.get(id),{x,z,roadX,roadZ,entry:[door]}=lot
  const [c,s]=facing(lot)
  const point=(a,b)=>[x+c*a-s*b,z-s*a-c*b]
  const sill=point(door,-1.1)
  // Peel off the street before the address and regain it farther along.
  // Keep the last 1.1 m on axis through both jambs.
  const turn=([a,b])=>{
    const t=Math.min(.33,3/Math.hypot(a-roadX,b-roadZ))
    return [roadX+(a-roadX)*t,roadZ+(b-roadZ)*t]
  }
  return {road:[roadX,roadZ],turn,sill,view:pause(point(door,depth),point(u,back),pitch,wait)}
}

function quay(x,look,pitch){
  const {point,reach}=eastTowSites.find(s=>s.x===x)
  return [point(0,-4.6),pause(point(0,reach-.84),look,pitch,2),point(0,-4.6)]
}

function bridge(x,look){
  const [,z]=crossings.find(([a,b])=>a===x&&b>0)
  return pause([x,z],look,-.08,2)
}

// Aim along each leg, then turn in place at the work or lookout. Keep even
// the long street runs inside createWalk's 15 second waypoint timeout.
function circuit(key,name,pins,budget=120){
  // Resolve turns against the neighbouring street pins, including adjacent
  // workshops whose entrances face each other across the same street.
  const street=p=>p.road??p
  const points=pins.flatMap((p,i)=>{
    if(!p.road)return [p]
    return [p.turn(street(pins[i-1])),p.sill,p.view,p.sill,p.turn(street(pins[i+1]))]
  })
  const path=[]
  for(const [i,p] of points.entries()){
    const [x,z]=p
    if(!i){
      path.push([x,z,points[1][0],points[1][1],.04])
      continue
    }
    const [a,b]=points[i-1],dx=x-a,dz=z-b,len=Math.hypot(dx,dz)
    const n=Math.ceil(len/32)
    for(let j=1;j<=n;j++){
      const at=j===n?[x,z]:[a+dx*j/n,b+dz*j/n]
      path.push([...at,x+dx*2/len,z+dz*2/len,len>10?.035:-.07])
    }
    if(p.length>2)path.push(p)
  }
  return {id:'craft-circuit/'+key,name,district:'百工作坊',path,budget}
}

export const workshopCircuits=[
  // Follow the inside of the Wuzhang bend. The inkstone shop is on the
  // opposite quay with no local crossing. Finish looking across the water.
  circuit('water','五丈河沿缫丝水院看抄纸汲水',[
    [1976,-159],visit('B17',5.8,.54,8.26,-.27),
    visit('B54',2.6,-5.73,2.95,-.17),[2016,-159.82],
    visit('B11',3.4,1.1,3.48,-.425,2.2),[2042.03,-157.33],[2085.37,-149.63],
    visit('B53',2.5,1.62,3.63,-.34),
    pause([2110,-147.27],[2110.86,-171.2],.035,2)
  ]),
  circuit('preserves','下菜窖过五丈河访熏屋糕坊',[
    [2200,-191],visit('B36',6.6,1.22,8.16,-.51,2),
    pause([2200,-155],[2168,-155],-.1),[2200,-145.4],
    visit('B40',3.2,1.84,4.03,-.17),[2200,-145.4],
    visit('B37',3.3,1.11,4.23,-.26),pause([2200,-63],[2200,-41],.04)
  ]),
  circuit('rigging','南堤补网捻船缝看搓缆',[
    [1880,438.93],visit('B28',2.55,2.24,4.61,-.085),
    ...quay(1899,[1885,405],-.08),[1908.69,437.09],[1955.35,429.88],
    visit('B29',3,-2.64,4.25,-.22),visit('B27',6.7,.46,10.51,-.085,2),
    [1999.23,427.07],...quay(2016,[2029.85,388.58],.02)
  ]),
  circuit('ferry','北岸取桨寄渔具沿纤道候渡',[
    [2417,434.46],visit('B25',5.8,2.65,10.24,-.15),
    [2390.77,434.94],[2349.01,430.71],[2305.68,424.1],
    visit('B32',2.9,2.15,4.87,-.08),[2261.32,419.61],
    pause([2200,417.06],[2200,453],.05),...quay(2155,[2200,435.68],.04),
    [2141.74,414.65],[2096.84,408.04],[2050.18,396.96],
    visit('B30',3.2,-3.64,2.21,-.305),...quay(2038,[2016,422.25],-.06)
  ],180),
  circuit('freight','印坊过汴桥访修篷楼与水脚行',[
    [2580,285],visit('B09',3.5,-4.03,2.54,-.29),
    pause([2580,429],[2607,440.61],-.035),bridge(2580,[2492,459.51]),
    [2580,470.06],visit('B26',3.8,1.4,5.13,-.36,2.2),
    [2519.79,467.56],...quay(2492,[2490,456],.12),[2477.48,468.33],
    visit('B31',2.48,-1.43,3.08,-.595),pause([2448,470.39],[2440,465],.04)
  ],180),
  circuit('silk','花机楼过汴桥看络线裁衣',[
    [2200,531],visit('B21',3.85,1.66,2.73,-.3),
    bridge(2200,[2223,424.68]),pause([2200,417.06],[2155,422.46],.02),
    visit('B18',2.1,-1.5,6.21,0),visit('B22',3.3,-1.46,2.37,-.425),
    pause([2200,298],[2200,275],.045)
  ]),
  circuit('relay','东门街洗马配鞍换驿骑',[
    [2538,-85.98],visit('B52',4.25,2.82,5.82,-.425),
    [2596.91,-89.78],visit('B50',2.65,-2.61,4.28,-.44),
    [2673.91,-100.16],visit('B49',5,-3.95,10.41,-.085,2),
    pause([2712,-102.7],[2750,-105.29],.035)
  ]),
  circuit('players','修琴阁过说唱瓦舍看扎鸢',[
    [1859,1146.66],visit('B61',3.75,.23,5.17,-.34),
    visit('B59',3.4,2.82,6.81,-.17,2.2),visit('B62',1.68,-.19,3.83,-.17),
    pause([1918,1136.77],[1881.39,1153.44],.075)
  ])
]
