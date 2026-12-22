import {facing,yawOf} from './bearing.js'
import {registryWardLots,registryPoint,registryStair,registryStation} from './registryWardPlan.js'

// Fictional working courts off the north end of the palace's east street.
// Reuse the registry's actual timber frames, stair hands and furnished rooms.
// Two small through halls have shallower plans between old walls and trees.
const prefix='east-palace-lanes/'
const frames=new Map(registryWardLots.map(({id,x,z,side,u,yaw,...frame})=>[frame.use,frame]))
function shorten(use,w,d,over){
  const frame=frames.get(use)
  frames.set(use,{...frame,w,d,over,pitch:w/frame.front.length,
    prototype:prefix+'short/'+use,roof:{...frame.roof,hw:w/2+over,hd:d/2+over}})
}
shorten('post',7.25,3.14,.53)
shorten('shade',6.7,3.5,.55)
const homes=new Map()
export const eastPalaceLanesLots=[],eastPalaceLanesPaths=[],eastPalaceLanesWalls=[],eastPalaceLanesWalks=[]
function court(key,plots){
  for(const [use,x,z,side] of plots){
    const l={...frames.get(use),x,z,side,yaw:yawOf({side}),id:prefix+key+'/'+use}
    eastPalaceLanesLots.push(l)
    homes.set(use,l)
  }
}

// Between the two shop rows. The short turn behind the lamp store clears
// the old courtyard tree before the lane runs north beside the copy room.
court('seal',[
  ['scribe',421.5,-1963,1],['seal',431,-1963,2],['lamp',433,-1978,3],
  ['check',424,-1979,0],['copy',424,-2011,1]
])
court('watch',[
  ['bow',429,-2025,0],['bell',429,-2037,0],['roll',425.25,-2052,0],
  ['chest',437,-2052,3],['ward',432.25,-2062.5,0],
  ['stay',435.8,-2085.75,0],['lunch',449.5,-2090,3]
])
// The canopy at (483,-2019) divides the street. Follow the gap north
// between the compounds and pass through the clerk's house to return.
court('dispatch',[
  ['pass',455,-2015,3],['polish',468,-2013,2],['post',471,-2049.85,0],
  ['clerk',502,-2051,3],['shade',504.55,-2032,2]
])
court('paper',[
  ['box',517,-2014,2],['stitch',535,-2004,2],['dry',537,-2017.25,3],
  ['trade',556,-2016,3],['wait',569,-2017,3]
])
court('homes',[
  ['water',571.25,-2006,2],['rest',577,-1977,2],['horse',579.5,-2015.5,3],
  ['silk',599,-2006,2],['music',599,-1996,2],['kitchen',656.75,-2013,2]
])

function wall(name,x,z,a,b){
  eastPalaceLanesWalls.push(Object.assign([x,z,a,b],{id:prefix+'wall/'+name}))
}
wall('seal',424,-1956.6,436,-1956.6)
wall('copy',430.7,-2005,430.7,-1998)
wall('post',466.4,-2042,466.4,-2026)
wall('wax',463,-2008,474,-2008)
wall('paper',546,-2021,546,-2018.7)
wall('stitch',529.6,-2007,529.6,-2000)
wall('home',606.05,-2009,606.05,-1994)
wall('kitchen',653,-2020,662,-2020)

const paved=new Set()
function pave(p,q){
  const [x,z]=p,[a,b]=q
  // Only lay the new spurs up to the old road shoulders and door stones.
  if(x===400||a===400||x===591||a===591||x===668||a===668||Math.hypot(x-a,z-b)<.05)return
  const key=[p.join(','),q.join(',')].sort().join('/')
  if(paved.has(key))return
  paved.add(key)
  const width=x===a&&x===425.1?1.2:1.42
  eastPalaceLanesPaths.push(Object.assign([x,z,a,b,width],{id:prefix+'lane/'+key}))
}

// Pairs are lane corners, names cross a house, nested lists are side
// visits retraced on the ground. Only the outward leg uses the stairs.
function tour(key,name,...stops){
  const points=[]
  let last
  function point(p){
    if(last)pave(last,p)
    points.push(p)
    last=p
  }
  function visit(use,ground){
    const l=homes.get(use),at=(u,v)=>registryPoint(l,u,v)
    const edge=l.d/2+.29,door=l.d/2+.94
    if(last)pave(last,at(0,edge))
    const mid=at(0,0),front=at(0,door),back=l.through?at(0,-door):front
    ground.push(front,mid,back)
    points.push(front,mid)
    const {x,landing}=registryStair(l)
    const flight=[at(0,landing),at(x,landing),at(x,-landing),at(0,-landing)]
    for(let i=1;i<l.levels;i++)points.push(...flight,mid)
    const {x:u,z:v,height}=registryStation(l,l.levels-1)
    points[points.length-1]=[...mid,...at(u,v),Math.atan2(height-1.67,Math.hypot(u,v)),0,l.levels>1?1.1:.5]
    for(let i=1;i<l.levels;i++)points.push(...flight.slice().reverse(),mid)
    points.push(back)
    last=at(0,l.through?-edge:edge)
  }
  function follow(steps,returning=false){
    const start=last,ground=[]
    for(const step of steps){
      if(typeof step==='string')visit(step,ground)
      else if(typeof step[0]==='number'){
        point(step)
        ground.push(step)
      }else follow(step,true)
    }
    if(!returning)return
    const tail=homes.get(steps.at(-1))
    ground.length-=tail&&!tail.through?3:1
    points.push(...ground.reverse(),start)
    last=start
  }
  follow(stops)
  const path=[]
  for(const [i,p] of points.entries()){
    const [x,z]=p,[a,b]=points[i+1]??points[i-1]
    if(i<points.length-1&&x===a&&z===b)continue
    path.push(p.length>2?p:[x,z,a,b,.025])
    if(i===points.length-1)break
    const n=Math.ceil(Math.hypot(x-a,z-b)/24)
    for(let j=1;j<n;j++)path.push([x+(a-x)*j/n,z+(b-z)*j/n,a,b,.025])
  }
  eastPalaceLanesWalks.push({id:prefix+'walk/'+key,name,district:'宫东官街',path,budget:180})
}
const street=[400,-2017.6],corner=[429,-2017.6],press=[504.55,-2019],fork=[574,-2017]
tour('seal','官街南口·写状守印与验符夹巷',
  [400,-1972],[406.4,-1972],[424,-1972],[425.1,-1972],[[425.1,-1963],'scribe'],
  [429.2,-1972],[[429.2,-1978],'lamp'],[431,-1972],['seal'],
  [429.2,-1972],[425.1,-1972],[424,-1972],'check',[424,-1986],[431.95,-1986],
  [431.95,-2011],['copy'],[431.95,-2017.6],corner,[406.4,-2017.6],street)
tour('watch','东北角·登司辰门阁穿夜值院',
  street,[406.4,-2017.6],corner,
  ['bow','bell',[429,-2045],[[425.25,-2045],'roll'],[432.25,-2045],[432.25,-2052],
    ['chest'],'ward',[432.25,-2078],[435.8,-2078],'stay',[435.8,-2092],[444,-2092],[444,-2090],'lunch'])
tour('dispatch','牒房北折·递书过勾稽楼',
  corner,[431.95,-2017.6],[448,-2017.6],[448,-2015],'pass',[461,-2015],[461,-2018],[468,-2018],
  ['polish'],[469,-2018],[469,-2044],[471,-2044],'post',[471,-2053.25],[476.5,-2053.25],
  [476.5,-2052],[495,-2052],[495,-2051],'clerk',[508.5,-2051],[508.5,-2045],
  [504.55,-2045],'shade',press)
tour('paper','纸行横巷·缀帙房与晾帖楼',
  press,[517,-2019],['box'],[529,-2019],[529,-2017.25],
  [[529,-2009],[535,-2009],'stitch'],'dry',[546,-2017.25],[546,-2016],
  'trade',[563,-2016],[563,-2017],'wait',fork)
tour('homes','住巷南口·穿水棚入休沐楼',
  fork,[574,-2015.5],[[574,-2011],[571.25,-2011],'water',[571.25,-1997],[575.95,-1997],
    [575.95,-1993],[577,-1993],'rest',[577,-1970.7],[588.1,-1970.7],[588.1,-1965],[591,-1965]],
  'horse',[585,-2015.5],[585,-2017],[599,-2017],['silk','music'],
  [625,-2017],[656.75,-2017],['kitchen'],[662.25,-2017],[662.25,-2001],[665.9,-2001],[668,-2001])

export function eastPalaceLanesDaylight(field){
  for(const l of eastPalaceLanesLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...registryPoint(l,0,t*l.d/2),t*c,t*s,l.pitch-.4,-l.w/2,l.w/2)
  }
}

// Only the actual foundations and strips affect ground cover. The old page
// generator keeps its own yards, trees, shop entrances and planting order.
const strips=eastPalaceLanesLots.map(({x,z,roof:{hw,hd},side})=>
  [x,z,(side%2?hd:hw)+.2,(side%2?hw:hd)+.2])
for(const [x,z,a,b,w=.68] of [...eastPalaceLanesPaths,...eastPalaceLanesWalls])
  strips.push([(x+a)/2,(z+b)/2,(Math.abs(x-a)+w)/2+.14,(Math.abs(z-b)+w)/2+.14])
export function eastPalaceLanesClearing(x,z){
  return strips.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}
