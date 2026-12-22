import {facing} from './bearing.js'
import {distance} from './survey.js'
import {postCourtsTypes,stairX} from './postCourtsPlan.js'
import {gateFairTypes} from './gateFairPlan.js'

// Two different 8 m streets meet the 9 m north-south road here. B52 faces
// the northern one, B51 the southern. B35 owns the entire strip in between.
// Building dimensions are full spans in the local +Z doorway frame.
export const horseMarketLots=[],horseMarketPaths=[],horseMarketWalls=[],horseMarketFixtures=[]
const rooms=new Map()
function house(key,use,x,z,side,changes){
  const type=postCourtsTypes[use]??gateFairTypes[use]
  const lot={levels:1,door:0,recess:0,...type,id:'horse-market/'+key,use,x,z,side,...changes}
  if(lot.bays){
    lot.width=lot.span??lot.w/lot.bays-.34
    lot.span=lot.width
    lot.over=lot.open?.68:.78
  }
  rooms.set(key,lot)
  horseMarketLots.push(lot)
}
function fixture(key,use,x,z,side=0){
  const [name,w,d]={
    well:['汲井分水双槽',8.6,2.24],rail:['系马横木与上马石',4.6,1.2],
    panniers:['竹驮篓摊',4.8,2.6],hay:['刍束豆料摊',4.8,2.6]
  }[use]
  horseMarketFixtures.push({id:'horse-market/'+key,name,use,x,z,side,w,d,over:0})
}
function line(width,...points){
  for(let i=1;i<points.length;i++){
    const l=[...points[i-1],...points[i]]
    l.id='horse-market/'+(width?'lane/':'wall/')+l.join('/')
    if(width){
      l.push(width)
      horseMarketPaths.push(l)
    }else horseMarketWalls.push(l)
  }
}
const wall=(...points)=>line(0,...points)

// The well stands one crossing from B52. The lip of its runnel feeds both
// stone bowls above ground. Leave the doorway of the existing house at
// X 2539 clear, including the straight run out to the street.
fixture('draw','well',2547.6,-92.87)
fixture('ties','rail',2559.9,-93.97)
line(1.2,[2544.75,-90.63],[2544.75,-91.12])
line(.94,[2544.75,-91.12],[2548.5,-91.24])
line(1.25,[2559.9,-91.74],[2559.9,-93.25])

// West inn. A side passage past the mounting block serves the pickle
// merchant without going through the lodging house.
house('inn','lodging',2487,-107.3,0,{name:'西院行客楼'})
house('cook','kitchen',2479.7,-96.8,1)
house('provisions','pickle',2499.8,-109.6,3)
fixture('inn-rail','rail',2492.15,-96.6,3)
fixture('inn-baskets','panniers',2492,-91.94)
line(3.6,[2487,-88.86],[2487,-97],[2487,-102.23])
line(2.3,[2487,-97],[2483,-96.8])
line(1.2,[2487,-100.4],[2494.28,-100.4],[2494.28,-108.05],[2497.03,-108.05])
line(1.25,[2487,-89.65],[2492,-89.65])
wall([2476.15,-101.95],[2476.15,-109.65],[2479.95,-109.65])
wall([2477,-91.12],[2483.55,-91.12])
wall([2503.5,-114],[2503.5,-105.15])

// North of the fork. Walk *along* the open gallery between the two
// forecourts. A second, taller cross passage south of the junction takes
// mounted traffic to the grain street without narrowing either road.
house('papers','dispatch',2593,-101.45,0)
house('gallery','link',2607,-102,0)
house('tea','tea',2624,-102.65,0)
fixture('hay','hay',2632.35,-103.1)
fixture('north-rail','rail',2596.5,-96.66)
line(1.92,[2593,-95.38],[2593,-98.1])
line(1.94,[2599.92,-95.57],[2599.92,-102],[2601.3,-102])
line(2.35,[2612.7,-102],[2615.15,-102],[2615.15,-97.02])
line(1.68,[2624,-97.8],[2624,-99.69])
line(1.6,[2632.35,-98.86],[2632.35,-101.7])
wall([2587.13,-105.36],[2587.13,-98.38])
wall([2601,-105.4],[2613,-105.4])
house('pass','link',2590.87,-78.55,2,{prototypeId:'high-link',name:'过骑高廊',w:8.4,d:4.6,h:4.87,rise:2.05,hip:.78,wing:.52,width:4.4})
line(3.75,[2590.87,-85.12],[2590.87,-81.12])
line(3.75,[2590.87,-75.98],[2590.87,-64.02])
wall([2594,-74.84],[2594,-66.15])

// South street. The baggage office has a recessed, off-centre entrance.
// Use the old north-south road to reach it past B51's western gable.
house('noodles','broth',2553.2,-50,2)
fixture('south-hay','hay',2557.3,-58.46,2)
fixture('south-rail','rail',2547.2,-57.75,1)
line(3,[2553.2,-61.25],[2553.2,-53.78])
line(1.9,[2548.05,-56.12],[2553.2,-56.12])
wall([2546.96,-53.7],[2546.96,-45.28],[2550.8,-45.28])
house('baggage','tally',2592.3,-30.4,2)
fixture('baggage-baskets','panniers',2601.65,-37.7,3)
line(3.1,[2584.58,-37.7],[2593.7,-37.7],[2600.22,-37.7])
line(2.12,[2593.7,-37.7],[2593.7,-34.49])
wall([2599.71,-34.95],[2599.71,-28])
house('wait','wait',2632,-39.3,2)
house('steam','steam',2648,-37.8,2)
line(2.6,[2632,-47.65],[2632,-42.08])
line(1.9,[2648,-44.13],[2648,-40.78])
line(1.7,[2632,-43.18],[2648,-43.18])
wall([2623.62,-43.8],[2623.62,-35.36])
wall([2644,-33.74],[2653.56,-33.74])

function point(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
export function horseMarketDaylight(field){
  for(const l of horseMarketLots){
    const {w,d,width,bays,door,recess,open}=l,[c,s]=facing(l)
    function window(u,k){
      field.opening(...point(l,u,k*(d/2-recess)),k*c,k*s,width,-w/2-u*k,w/2-u*k)
    }
    if(bays&&open)for(let i=0;i<bays;i++)window(w*((i+.5)/bays-.5),1)
    else window(door,1)
    if(!bays){
      window(0,-1)
      if(open)for(const k of [-1,1])field.opening(...point(l,k*w/2,0),-k*s,k*c,d-.32,-d/2,d/2)
    }
  }
}
const pads=[...horseMarketLots,...horseMarketFixtures].map(({x,z,w,d,side,over})=>
  [x,z,(side%2?d:w)/2+over+.25,(side%2?w:d)/2+over+.25])
const strips=[...horseMarketPaths,...horseMarketWalls]
export function horseMarketClearing(x,z){
  if(x<2474||x>2656||z< -116||z> -24)return false
  return pads.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)||
    strips.some(l=>distance(x,z,l)<(l[4]??.5)/2+.42)
}

function visit(key){
  const l=rooms.get(key),front=point(l,l.door,l.d/2+.77),centre=point(l,l.door,0)
  const route=[front,[...centre,point(l,-l.w*.33,0),-.15]]
  if(l.levels===2){
    const x=stairX(l),v=l.d/2-.86
    const climb=[[0,v],[x,v],[x,-v],[0,-v]].map(([u,t])=>point(l,u,t))
    route.push(...climb,[...centre,point(l,-3,0),-.25],...climb.reverse(),centre)
  }
  return [...route,front]
}
function tour(key,name,points){
  const path=[]
  for(const [i,[x,z,look,pitch]] of points.entries()){
    const [a,b]=points[i+1]??points[i-1]
    path.push([x,z,...(look??[a,b]),pitch??.06,0,look?1.1:0])
    if(i===points.length-1)break
    const count=Math.ceil(Math.hypot(a-x,b-z)/16)
    for(let j=1;j<count;j++)path.push([x+(a-x)*j/count,z+(b-z)*j/count,a,b,.06])
  }
  return {id:'horse-market/walk/'+key,name,district:'东门街',path}
}
const wash=[2551.9337,-86.8769],fork=[2590.87,-89.39],south=[2590.87,-59.64]
export const horseMarketRide=[fork,[2590.87,-83],[2590.87,-78.55],[2590.87,-71],south]
export const horseMarketWalks=[
  tour('water','洗马棚对街汲水，入西院登行客楼',[
    [wash[0],-81.49,[wash[0],-76]],wash,[2550,-91.31,[2547.6,-92.87],-.32],
    [2544.75,-91.12,[2544.75,-92.87],-.09],[2544.75,-86.4],[2520,-84.82],[2487,-84.66],
    [2487,-89.65,[2492,-91.94]],[2487,-96.8],...visit('cook'),[2487,-96.8],
    [2487,-100.4],...visit('inn'),[2487,-100.4],[2494.28,-100.4],[2494.28,-108.05],
    ...visit('provisions'),[2494.28,-108.05],[2494.28,-100.4],[2487,-100.4],[2487,-84.66]
  ]),
  tour('papers','东门街验牒过连廊，取草料往换乘院',[
    [2559.9,-92.92,[2559.9,-93.97]],[2559.9,-87.4],[2593,-89.53],...visit('papers'),
    [2593,-89.53],[2599.92,-90.28],[2599.92,-102],[2607,-102],[2615.15,-102],[2615.15,-92.24],
    [2624,-93.43],...visit('tea'),[2624,-93.43],[2632.35,-94.56],[2632.35,-100.94,[2632.35,-103.1],-.16],
    [2632.35,-94.56],[2659.3421,-98.1974,[2659.3421,-105]],[2673.91,-100.16],[2697.8543,-101.7573,[2697.85,-95]]
  ]),
  tour('baggage','穿过骑廊到草料仓，访寄货栈与汤饼铺',[
    ...horseMarketRide,[2600.7893,-58.0341,[2600.79,-50.87]],[2580,-61.4],[2580,-37.7],
    [2593.7,-37.7,[2601.65,-37.7]],...visit('baggage'),[2593.7,-37.7],[2580,-37.7],
    [2580,-61.4],[2553.2,-65.74],[2553.2,-58.46,[2557.3,-58.46]],...visit('noodles'),[2553.2,-65.74]
  ]),
  tour('wait','沿南街入候行廊吃笼蒸',[
    [2600.7893,-58.0341],[2616.24,-55.53],[2632,-52.25],...visit('wait'),
    [2632,-43.18],[2648,-43.18],...visit('steam'),[2648,-48.93]
  ])
]
