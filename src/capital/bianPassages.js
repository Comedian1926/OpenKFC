import {eastLandingWalk} from './eastLandingPlan.js'
import {eastTowRoad,eastTowSites,eastTowWalks} from './eastTowPlan.js'
import {rainbowPassage} from './rainbowFerry.js'
import {towGates,towGateWalk} from './towGatePlan.js'
import {waterGateWardWalks} from './waterGateWardPlan.js'

// Return upstream via the north bank. Share the entire
// eye pose at a cut. Only the arriving walk holds it. Shorten long straights
// for the 15 s watchdog without changing the surveyed bends.
export const bianPassages=[]
const start=[0,19.4,30,19.4,.04]
let entry=start
function passage(key,name,...line){
  const path=[entry]
  for(const [i,[x,z,a,b,pitch=.055,hold]] of line.entries()){
    const [u,v]=path.at(-1)
    const n=Math.ceil(Math.hypot(x-u,z-v)/32)
    for(let j=1;j<n;j++)path.push([u+(x-u)*j/n,v+(z-v)*j/n,x,z,.045])
    const look=a===undefined?line[i+1]:[a,b]
    const p=[x,z,look[0],look[1],pitch]
    if(hold)p.push(0,hold)
    path.push(p)
  }
  entry=path.at(-1).slice(0,5)
  bianPassages.push({id:'bian-passage/'+key,name,district:'汴河两岸',budget:180,path})
}
const feet=p=>p.slice(0,2)
// Reuse each approach to the first fixed deck and leave out the
// intervening crossing and lower loading stage of the local tour.
const landing=eastLandingWalk()
function gate(name,side){
  const lot=towGates.find(g=>g.post.name===name&&g.post.u*(side?-1:1)>0)
  return towGateWalk(lot).map(feet)
}
function ward(key){
  return waterGateWardWalks.find(w=>w.id==='water-gate/walk/'+key).path.map(feet)
}
const south=ward('south'),north=ward('north').reverse()
const shift=south.find(([x])=>x>3499)
const between=(path,a,b)=>path.filter(([x])=>x>Math.min(a,b)&&x<Math.max(a,b))

// Keep the old road mitres. Glance across selected aprons from the lane
// instead of following every loading spur in east-tow/0…7.
function tow(side,a,b,station){
  const road=eastTowRoad(side)
  const at=x=>{
    const i=road.findIndex((p,j)=>j>0&&p[0]>=x)
    const [u,v]=road[i-1],[r,s]=road[i]
    return [x,v+(s-v)*(x-u)/(r-u)]
  }
  const site=eastTowSites.find(o=>o.side===side&&o.x===station)
  const stop=[...at(station+(side?-11:11)),...site.point(0,1.5),.095,1.3]
  const pts=[...between(road,a,b),stop].sort((p,q)=>Math.sign(b-a)*(p[0]-q[0]))
  return [...pts,[...at(b),...at(b+(side?2:-2))]]
}

passage('pagoda','州桥南市循汴水，经下土桥头望繁塔',
  [30,19.4,30,6,.01,1.2],[82,19.4,82,0,.085],[139,19.4],[147,19.1],
  [165,56,195,37,.12,1.1],[195,56],[195,105,195,152,.08],
  [195,154,181,189,.32,1.4],[195,197,243,197,.06])
passage('freight','繁塔东巷转东埠桥，下南货街挑杆栈',
  [243,197],[263,190],[282,217.2],[316,217.2,316,199,.21,1.3],
  ...landing.slice(16,21).map(feet),[...feet(landing[21]),365,219,-.12,1.25],
  ...landing.slice(27,29).map(feet),[402,250],[457.2,281.46],[535,301.33,610,320.48,.05])
passage('south-reach','出东埠沿长堤，看汴河转向东流',
  [662,333.76,688,322,-.04,1.2],[801,369.25,859,384,.05],
  [927.28,401.5,984,403.82,.05])
passage('south-bend','沿南岸绕河曲，望下水门城垣',
  [983.23,403.82],[1017.25,408.93],[1053.08,417.64],
  [1091.73,423.43,1128,402,-.03,1.2],[1130.43,420.84],[1166.26,415.1],
  [1200.24,412.83],[1300,416.97,1500,407,.06])
passage('inner-south','南堤过下水门验引亭，沿木栈接纤路',
  [1450,423.19,1500,407,.21,1.45],...gate('下水门',1),
  [1573.3,428.3],[...feet(eastTowWalks[4].path[0]),1616,434,.05])
passage('south-sling','南堤封瓮台过吊栈到歇席',...tow(1,1582,1800,1666))
passage('willow','南纤路沿柳堤过桔槔，望封瓮台',...tow(1,1800,2200,1989))
passage('spars','穿南岸篙场，循吊栈到汴桥',...tow(1,2200,2580,2492))
passage('rope','汴桥南头沿缆台走到弯堤',...tow(1,2580,2860,2641))
passage('seals','南堤过麻包吊栈，接封记铺前路',...tow(1,2860,3148,3024))

// The two outer gate passages require the daytime opening. Stay on
// the timber boards even over the oblique junction with the moat.
passage('outer-south','白昼出东水门南栈，过望闸楼至交牌巷',
  [3197.68,495.68],[3248,497.77,3290.54,480.91,.23,1.5],...gate('东水门',1),
  [...south[0],3370.39,513.1,.37,1.35],...between(south,south[0][0],shift[0]),
  [...shift,3518.4,550.33,.16])
passage('hemp','交牌巷过姜汤棚，绕堤入拣麻行',
  ...between(south,shift[0],3716),[3716,547.5,3733.63,548.57,.15,1.2],
  ...between(south,3716,3859),[3859,523.7,3896.74,520.02,.055])
passage('hostel','苫布行过脚客店，穿货签过所进虹桥南街',
  ...between(south,3859,4005),[4005,497.3,4022.44,495.84,.13,1.2],
  ...between(south,4005,4066),[4065.44,496.92],[4065.08,505.42],
  [4066,557.9,4076,567,.18,1.2],[4071,559],[4140,559,4140,567.5,.31],
  [4184,559,4184,576,.035])
passage('weigh','复秤厅穿吊包栈，出风鱼廊寻虹桥西埠',
  [4184,576],[4188,576],[4188,593],[4240,593],[4268,591.45],
  [4282,591.45,4280,568,.14,1.2],[4282,577],[4280,577],[4280,558],
  [4319,558],[4319,542.5],[4331,542.5],[4349,543],
  [...rainbowPassage[0],4374.92,531,-.11,1.3])

// Stop on the piers before the boarding turns. The east side of the
// bridge is clear of all three longitudinal ferry-market walking lanes.
passage('rainbow','西埠听桨，登虹桥望汴水下东栈',
  [4372.6,544],[4372.6,538,4399,531,-.06,1.3],[4372.6,544],rainbowPassage[0],[4401,547],[4423,547],
  [4448,547.7,4448,538,-.08],[4464,548.4],[4471,548.8],[4482,548.8],
  [4486,551.7],[4493.15,552,4493.15,531,.16],[4493.15,544,4493.15,522,.08],
  [4493.15,531,4543,519,-.095,2],[4493.15,520,4493.15,498,-.09],
  [4493.15,510.2],[4497,510.5],[4498,513],[4513,514],[4530,514.2],
  [4543,514.3],[4582,515],[...rainbowPassage.at(-1),4604.08,531,-.115,1.3])
passage('fish','东栈折入桥北茶巷，循旧埠至卸鲜巷',
  [4606.4,518],[4606.4,524,4616,536,-.075,1.2],[4606.4,518],rainbowPassage.at(-1),[4582,515],
  [4560,515],[4560,498],[4490,498,4490,531,.105,1.45],[4472,498],
  [4472,512],[4424,511],[4401,510],[4366,507.5],[4356.5,507,4356.5,486,.08])
passage('north-market','穿抬行与盐渍铺，过分茶楼回问渡楼',
  [4356.5,486,4340.5,477,.39,1.35],[4321.5,486],[4321.5,468],
  [4306,468],[4306,458],[4277,458],[4277,436],[4231.5,436],[4231.5,452],
  [4182,452],[4158,452,4131,444,.235,1.2],[4131,452],[4131,436],
  [4101,436],[4085.88,434.62],[4061.9,433.62],[4061.33,447.41],[4059,447.31,4043.63,439.77,.32,1.4])
passage('ropemakers','问渡楼前过卸瓮棚，循修索巷绕村',
  ...between(north,4059,3871),[3871,476.5,3845.65,473.74,.35,1.2],
  ...between(north,3871,3714),[3714,495.1,3678.6,510.24,.05])
passage('weigh-shed','下北堤过避雨货楼，沿复秤棚转向城濠',
  ...between(north,3714,3508),[3507.44,493.1,3484.42,478.19,.295,1.2],
  ...between(north,3507,3458),[3457.74,479.16],[3392.16,466.51,3290.54,480.91,.1])
passage('outer-north','白昼过东水门北栈，望点卯巷回纤路',
  [3342,464.43,3290.54,480.91,.18,1.4],...gate('东水门',0),
  [3202.32,458.64],[...feet(eastTowWalks[3].path.at(-1)),3125.66,430.96,.12])
passage('north-sling','沿北纤道过篙场和盘缆台',
  ...tow(0,3148,2854,3012))
passage('north-curve','北岸循柳湾过篙架，回到汴桥',...tow(0,2854,2580,2746))
passage('jars','汴桥北头沿封瓮台过汲水阶',...tow(0,2580,2200,2417))
passage('poles','北纤道过篙场，沿河曲寻歇席',...tow(0,2200,1800,2021))
passage('north-apron','北岸过封瓮台与麻包吊栈',...tow(0,1800,1582,1616))
passage('inner-north','北岸过下水门绞关埠，回入内城',
  [1576.7,391.21],[1540,389.69,1500,407,.21,1.4],
  ...gate('下水门',0),[1320,380.56,1199.76,375.57,.05])
passage('north-bend','从内城北堤过河曲，西望双岸',
  [1199.76,375.57],[1162.07,378.1],[1126.24,383.84],
  [1093.27,386.05,1057,399,-.04,1.2],[1060.25,381.09],[1024.42,372.39],
  [986.77,366.74],[932.72,364.5,850,343.38,.045])
passage('north-reach','西行长堤，隔汴水望南岸来路',
  [801,330.86,759,338,-.04,1.25],[658,294.34],[560,269.32,470.8,246.54,.055])
passage('passenger','沿北客街下候渡栈，回到东埠桥头',
  [470.8,246.54],[361,185],...landing.slice(2,4).map(feet),
  [...feet(landing[6]),365,219,-.045,1.4],...landing.slice(7,11).map(feet),
  [335,180],[327,181.75],[323,180.5],[316,180.5,316,199,.21,1.25],[301.14,180.55,282.14,153.75,.06])
passage('zhou','北岸转下土桥，过寺市登州桥归南市',
  [282.14,153.75],[247.95,153.75],[241.25,135.87],[241.25,61.8],
  [234,44],[229,19.35,195,37,.09,1.2],[184.09,19.35],[167.68,-9.42],
  [142,-19],[82,-19,82,0,.06],[47,-19,47,-32,.26,1.2],[0,-19,0,0,.16],
  [0,0,30,10,-.13,1.6],start)
