import {facing,yawOf} from './bearing.js'
import {westResidencesLots,westFlight,westPoint} from './westResidencesPlan.js'
import {dyeStreetLots} from './dyeStreetPlan.js'
import {visitDyeRoom} from './dyeStreetVisits.js'

// Reuse the actual surveyed frames, retaining their prototype identities.
// The eastern routes share street mouths. Only the new ground between them
// enters the terrain plan, never the old streets or the floors of a house.
const frames=new Map([...westResidencesLots,...dyeStreetLots].map(l=>[l.use,l]))
export const loomApproachLots=[],loomApproachPaths=[],loomApproachWalls=[],loomApproachWalks=[]
const prefix='loom-approach/'
function line(a,b,width){
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<.05)return
  const id=prefix+(width?'lane/':'wall/')+[...a,...b].join('/')
  const list=width?loomApproachPaths:loomApproachWalls
  list.push(Object.assign(width?[...a,...b,width]:[...a,...b],{id}))
}
function room(l){
  if(l.frame)return visitDyeRoom(l)
  const at=(u,v)=>westPoint(l,u,v),mid=at(l.entry,0)
  const focus=at((l.rooms[0][0]?-1:1)*(l.w/2-1.32),0)
  const path=[[...mid,...focus,-.23,0,.8]]
  if(l.stair){
    const climb=westFlight(l).path.map(p=>at(...p))
    path.push(...climb.slice(0,-1),[...mid,...focus,-.32,0,1.1],...climb.reverse().slice(1),mid)
  }
  return path
}

// Numeric stops bend a lane. A dead-end house returns to its forecourt.
// A branch returns along the same ground without drawing a second strip.
function tour(key,name,entry,stops,exit){
  const points=entry.slice()
  function walk(prev,list){
    const back=[prev]
    for(const stop of list){
      if(Array.isArray(stop[0])){
        walk(prev,stop)
        continue
      }
      if(typeof stop[0]==='number'){
        line(prev,stop,1.46)
        points.push(stop)
        back.push(stop)
        prev=stop
        continue
      }
      const [use,x,z,side]=stop
      const l={...frames.get(use),x,z,side,yaw:yawOf({side}),id:prefix+key+'/'+use}
      loomApproachLots.push(l)
      const front=westPoint(l,l.entry??0,l.d/2+.61)
      line(prev,front,1.46)
      points.push(front,...room(l))
      if(!l.through){
        points.push(front,prev)
        continue
      }
      prev=westPoint(l,l.exit??0,-l.d/2-.61)
      points.push(prev)
      back.push(front,westPoint(l,l.entry??0,0),prev)
    }
    if(list!==stops)points.push(...back.reverse().slice(1))
  }
  walk(entry.at(-1),stops)
  points.push(...exit)
  const path=[]
  for(const [i,p] of points.entries()){
    const [x,z]=p,[a,b]=points[i+1]??points[i-1]
    const n=Math.ceil(Math.hypot(x-a,z-b)/24)
    if(!n&&p.length===2)continue
    path.push(p.length>2?p:[x,z,a,b,.035])
    if(i+1<points.length)for(let j=1;j<n;j++)path.push([x+(a-x)*j/n,z+(b-z)*j/n,a,b,.035])
  }
  loomApproachWalks.push({id:prefix+'walk/'+key,name,district:'西南织坊夹街',path,budget:240})
}

const turn=[-1905.10467,415.77883],north=[-1817.9225,433],middle=[-1812.0643,576]
const crossing=[-1869,717.5967]
// The old residential lane forks at the west end. Reach the turning
// through the rented range, then pass between the trees and the shops.
tour('lease','西巷赁院到络丝作',[[-1962,432],[-1958,433.275]],[
  ['lease',-1954,432,3],[-1944,433],['guest',-1944,440,2],
  ['cook',-1943,428,0],[-1932.06,431],['weft',-1932,436,2],
  [-1921,429.5],[-1907,429.5],[-1905,418.5]
],[turn])
tour('silk','旧巷过绣楼与绫铺',[turn,[-1902,416]],[
  [-1891,413.6],[-1875,413.6],['court',-1875,423,2],[-1875,433],
  [-1862,433],['silk',-1862,441,2],[-1833,433],['loft',-1833,426,0],[-1825,433]
],[north])
// A second exit from the gate court. Follow the actual bends in the
// narrow back lane, keeping the occupied frontages of the old road intact.
tour('cloth','收坯穿堂经账楼回南街',[north,[-1833,433],[-1862,433],[-1875,433]],[
  [-1884,434],['tailor',-1884,440,2],[-1895,434],['take',-1895,441,2],
  [-1894,456],[-1877.5,466.5],[-1873,472],[-1871,483],[-1871.5,498.5],
  [-1871.5,532],[-1875,541],['ledger',-1875,556,2],[-1874,571],
  [-1861,576],['rack',-1861,571,0],[-1851,576],['tea',-1851,571,0],[-1820,576]
],[middle])
tour('carry','穿封匹行登布楼到横街',[middle,[-1820,576],[-1851,576],[-1861,576]],[
  [-1868,582],[-1871,592],[-1871,611],[-1872,613.5],[-1873,622],[-1874,623],[-1874,634],
  [-1869,640],['pack',-1869,648,2],[-1869,652],[-1868,654],['factor',-1868,661,2],[-1870,679],
  ['mill',-1878,680,1],[-1869,711]
],[crossing])
tour('home','南街过廊进织户后院',[crossing,[-1870,724]],[
  [['air',-1870.5,730,2],[-1871,747],['bale',-1872,756,2],[-1870.5,781],
    [-1871,784],['sleep',-1873,793,2],['print',-1889,784,1],[-1896,784],['home',-1903,784,1]]
],[crossing,[-1800,710]])

// The existing sample loft has a real rear door. Its entire approach and
// both old interiors remain unaltered. Start paving beyond the back sill.
tour('thread','染街样楼后门至荷包巷织坊',[
  [-2584.97,862.999],[-2577,863],[-2566,863],[-2566,864],[-2547,864],
  [-2542.3,864],[-2530.6,864],[-2524,864]
],[
  [-2492,864.5],[-2486,864],[-2474,864],['rack',-2474,868.5,2],[-2448,864],
  [['hemp',-2447,855,0],[-2448,845],['press',-2448,839,0],[-2448,831],
    ['board',-2448,825.5,0],[-2458,834],['weft',-2457.4,840,2],['loft',-2471,834,1]],
  [['court',-2444,874,2],[-2444,881],['rent',-2444,885.5,2]],
  [-2426,865.5],[-2411,865],['cook',-2411,860.8,0],[-2386,863.5],['sell',-2386,858,0],
  [-2377,863.5],[-2359.5,866.5],[-2351.5,876]
],[[-2349.074,879.4933]])

for(const [a,b] of [
  [[-1949.5,435],[-1949.5,439]],[[-1938,435],[-1938,439]],
  [[-1881,424],[-1881,431]],[[-1870,424],[-1870,430]],
  [[-1880,563],[-1880,570]],[[-1870,563],[-1870,570]],
  [[-1873,652],[-1873,655]],[[-1863,652],[-1863,655]],
  [[-2452,845],[-2452,851]],[[-2443,845],[-2443,851]]
])line(a,b)

export function loomApproachDaylight(field){
  for(const l of loomApproachLots){
    const [c,s]=facing(l)
    for(const sign of [1,-1]){
      if(l.frame){
        if(sign>0||l.through)field.opening(...westPoint(l,0,sign*l.d/2),sign*c,sign*s,l.pitch-.4,-l.w/2,l.w/2)
        continue
      }
      const row=sign>0?l.front:l.rear
      for(let i=0;i<row.length;i++)if('DCR'.includes(row[i])){
        const u=(l.posts[i]+l.posts[i+1])/2
        field.opening(...westPoint(l,u,sign*l.d/2),sign*c,sign*s,
          l.posts[i+1]-l.posts[i]-.28,-l.w/2-sign*u,l.w/2-sign*u)
      }
    }
  }
}

const strips=[]
for(const l of loomApproachLots){
  const [c,s]=facing(l)
  strips.push([l.x,l.z,c,-s,l.roof.hw+.2,l.roof.hd+.2])
}
for(const [x,z,a,b,width=.64] of [...loomApproachPaths,...loomApproachWalls]){
  const len=Math.hypot(a-x,b-z)
  strips.push([(x+a)/2,(z+b)/2,(a-x)/len,(b-z)/len,len/2+.18,width/2+.18])
}
export function loomApproachClearing(x,z){
  return strips.some(([a,b,c,s,w,d])=>Math.abs((x-a)*c+(z-b)*s)<w&&Math.abs((z-b)*c-(x-a)*s)<d)
}
