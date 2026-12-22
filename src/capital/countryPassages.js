import {streets} from './course.js'
import {groundXZ} from './tilth.js'
import {horseRamps} from './barbicanPlan.js'
import {portals} from './survey.js'

// All coordinates are world metres. Carry the last pose into the next
// selection, but hold it only on arrival. Keep below the 15 s leg timeout.
export const countryPassages=[]
let entry=[0,-1346,0,-1400,.26]
function passage(key,name,district,...marks){
  const path=[entry]
  let metres=0,wait=0
  for(const [i,p] of marks.entries()){
    const [x,z]=path.at(-1),dx=p[0]-x,dz=p[1]-z
    const d=Math.hypot(dx,dz),n=Math.ceil(d/32)
    metres+=d
    for(let j=1;j<n;j++)path.push([x+dx*j/n,z+dz*j/n,p[0],p[1],.045])
    const [a,b,tx,tz,pitch=.045,hold]=p
    const look=tx===undefined?marks[i+1]:[tx,tz]
    const pose=[a,b,look[0],look[1],pitch]
    if(hold){pose.push(0,hold);wait+=hold}
    path.push(pose)
  }
  entry=path.at(-1).slice(0,5)
  const budget=15*Math.ceil((metres/3.4+path.length*.65+wait+18)/15)
  countryPassages.push({id:'country-passage/'+key,name,district,path,budget})
}

// The survey axes miss the real street by up to 44 m. Retain each eased
// bend between stations, interpolating the foot position on the actual leg.
// A signed offset looks across a shop threshold from the road.
function outbound(x,z,axis){
  const {legs}=streets.find(s=>s.base[0]===x&&s.base[1]===z&&s.base[axis+2]<s.base[axis])
  const along=t=>{
    const [a,b,c,d]=legs.find(l=>l[axis]>=t&&t>=l[axis+2])
    const f=axis?(t-b)/(d-b):(t-a)/(c-a)
    return [a+(c-a)*f,b+(d-b)*f]
  }
  let last
  return (...stops)=>stops.flatMap(([t,side,pitch=.05,hold,forward=0])=>{
    const bends=legs.filter(l=>l[axis]<last-.5&&l[axis]>t+.5).map(l=>l.slice(0,2))
    last=t
    const [a,b]=along(t)
    const look=side===undefined?[]:axis?[a+side,b-forward]:[a-forward,b+side]
    return [...bends,[a,b,...(look.length?[...look,pitch,hold]:[])]]
  })
}

const avenue='御街与州桥',south='朱雀门至南郊',north='封丘大街与北驿',west='旧郑门至金明池'
passage('drum','宣德门前南行，过北牌楼到横街',avenue,
  [0,-1319,0,-1294,.26,1.25],[0,-1294,0,-1240,.1],[0,-1161,-13,-1151,.15,1.2],
  [0,-1018,5.44,-1009,.22,1.25],[0,-940,-8,-929,.16],
  [0,-846,0,-818,.21,1.15],[0,-818],[0,-800,0,-758,.05])
const fork=entry
passage('shade','循御街荫廊出南牌楼，访笔墨街口',avenue,
  [0,-733,9,-726,.13],[0,-645,-11,-635,.2,1.2],[0,-584,16,-584,.08],
  [0,-510,0,-484,.21,1.2],[0,-484],[0,-391,-16,-377,.17],[0,-371,-15,-365,.14,1.25])
passage('zhou','过五丈河，循北市登州桥望两岸',avenue,
  [0,-343,14,-334,.15],[0,-286,17,-286,-.07,1.35],[0,-230,-19,-230,.1],
  [0,-151,12,-143,.16],[0,-58,0,0,.12],[0,-19,0,0,.19],[0,0,-32,0,-.14,1.6],
  [0,19.4,30,19.4,.04])
const bridge=entry
passage('market','州桥南下过蔡河，穿堂市到朱雀门内街',south,
  [0,52,11,59,.13],[0,126,-18,126,.035,1.35],[0,173,10,184,.15],
  [0,215,-19,215,.12,1.2],[0,268,14,268,.12],[0,334,-14,334,.11],[0,455,0,500,.055])
passage('redbird','出朱雀门看笠铺，南行到看街食楼',south,
  [0,501,-20,501,.09],[0,555,0,600,.21],[0,574,0,600,.37,1.3],
  [0,600],[0,644,12,650,.15],[0,710,11.7,716,.11,1.2],[0,770,12,774.68,.17,1.25],
  [0,848,0,880,.055])
passage('silk','沿绢行看书画，从桥街到留月楼',south,
  [0,870,-11,873,.17],[0,915,14,919,.23,1.25],[0,988,-12,1000,.15],
  [0,1001,13,1001,.21],[0,1140,-22,1140,.08,1.2],[0,1172,-10,1175,.13],
  [0,1259,11.5,1265,.16],[0,1274,-13.6,1282,.23,1.25])
passage('rice','循南纸行经米市，赴南关邸',south,
  [0,1325,-12,1330.5,.14],[0,1392,12,1395,.18,1.15],
  [0,1458,-10.8,1466,.12],[0,1510,-16,1514,.12,1.2],[0,1560,13.5,1562,.14],
  [0,1620,-19,1620,.08,1.2],[0,1723,-11,1731,.15])
// south-avenue/walk/gate visits the inn and returns by the pear stall.
entry=[0,1892,11,1884,.12]
passage('cloud','横街过南栈望接云楼，接南薰长街',south,
  [0,1900,18,1900,.08],[0,2005,12,2009,.16],[0,2048,11,2051,.11,1.25],
  [0,2084,-13.4,2092,.24,1.3],[0,2134,-11,2140,.13],[0,2250,19,2250,.09,1.2],
  [0,2290,0,2332,.07])
// nanxun/walk/avenue → axis → fair covers the entire gate and post road.
// Follow the unplanted boundary of row 117 up to the dry lip of the Cai.
entry=[0,3137,0,3050,.15]
const ridge=u=>groundXZ(u,3154.351)
passage('fields','南市散尽循田埂，到蔡河曲岸看水',south,
  [0,3160,0,3225,.02],[0,3217,-11,3226,-.09,1.25],[0,3260,0,3286,.01],
  [0,3286.2,...ridge(931),-.08],ridge(926),[...ridge(936),27,3289,-.15,1.35],
  ridge(946),ridge(956),[...ridge(966),56,3310,-.09],ridge(976),
  [...ridge(986),78,3321,-.14,1.65])

// Turn before the palace precinct. The eastern street remains outside its wall.
entry=fork
const up=outbound(400,-584,1)
passage('east','横街东折，沿曲街北行',north,
  [36,-800,66,-800,.055],[145,-800,154,-809,.16,1.1],
  [285,-800,302,-793,.14],[375.84,-800,371,-838,.06,1.15],
  ...up([-838.3,0,.055,0,31]))
passage('flank','北上望街弯，过大内东南街口',north,
  ...up([-961,11,.14,1.2,6],[-1100,-11,.12,1.1,8],[-1200],[-1250,20,.085,1.25],[-1320,0,.045,0,28]))
passage('huamen','沿东城街看坊门，到东华门横街',north,
  ...up([-1410,-12,.14,1.15,7],[-1555,11,.17,1.15,6],[-1686,-26,.09,1.35],[-1760,0,.055,0,35]))
passage('old-fengqiu','旧封丘门前望北楼，穿门入外城',north,
  ...up([-1882,-10,.13,1.1,9],[-2001,12,.15,1.15,7],[-2130,0,.23,0,45],
    [-2149,0,.36,1.3,26],[-2175],[-2240,0,.05,0,36]))
passage('bend','出北关沿长街西弯过两市口',north,
  ...up([-2280,16,.085,1.2],[-2424,-11,.14,1.25,5],[-2590,11,.16,1.15,7],[-2724,0,.06,0,28]))
passage('paper','过北横街，向纸画楼街口',north,
  ...up([-2791,-10,.14,1.15,8],[-2946,12,.15,1.25,9],[-3082,-12,.16,1.2,6]),
  [424.38,-3192.08,428.585,-3324,.04])
passage('ledger','循斛仓前街过客店，转入北驿街',north,
  ...up([-3324,11,.14,1.2,6],[-3410,-14,.15,1.2,4],[-3510,12,.15,1.15,8],[-3634,0,.05,0,30]))
passage('relay','北驿弯街过巷口，遥看两营',north,
  ...up([-3738,13,.17,1.2,7],[-3816,-12,.13,1.15,5],[-3945,11,.17,1.2,8],[-4070,0,.05,0,35]))
passage('guards','鼓营对望兵架，北出候更巷',north,
  ...up([-4200,-12,.17,1.25,10],[-4212,11,.07,1.25],[-4305,-12,.12,1.2,6],[-4450,12,.13,1.15,8],[-4510,0,.04,0,31]))
const feng=portals.find(g=>g.name==='新封丘门')
passage('new-fengqiu','官道回东，赴新封丘门望濠桥',north,
  ...up([-4619,-11,.15,1.2,7],[-4726,12,.13,1.2,8],[-4780],[-4850,0,.14,0,83],
    [-4907,0,.36,1.35,26]),[feng.x,feng.z+4,feng.x,feng.z-27,.09])

entry=bridge
const out=outbound(-441,19,0)
passage('tea','州桥西去，过纸画铺与茶坊',west,
  [-82,19,-82,3,.11,1.25],[-195,19,-195,34,.12],[-292,19,-295.5,7.7,.15,1.2],
  [-350,19,-357,6.6,.13,1.15],...out([-441,0,.04,0,32]))
passage('west-bend','过两道十字街，望西街南折',west,
  ...out([-525,-16,.08,1.15],[-592],[-699,10,.15,1.15,6],[-788,-11,.14,1.2,7],[-890,0,.045,0,28]))
passage('cross','随街角回北，到内城西横街',west,
  ...out([-1010,10,.16,1.15,7],[-1163,-10,.15,1.2,6],[-1260,15,.1,1.2],[-1350,0,.045,0,26]))
passage('zheng','望旧郑门楼，出城沿南街西行',west,
  ...out([-1390],[-1472,.5,.32,1.35,28]),[-1500,19.5,-1530,19,.06],
  ...out([-1550,-10,.13,1.2,8],[-1670,10,.15,1.2,7],[-1800,0,.04,0,32]))
passage('inn','过西邸口，随街南转看茶巷',west,
  ...out([-1920,-10,.16,1.2,8],[-2022,-12,.12,1.2,4],[-2090],[-2180,-15,.1,1.25],[-2306,-16,.11,1.2]))
passage('bundle','从歇肩茶棚巷口到寄铺街南',west,
  ...out([-2449,-16,.09,1.2],[-2555,10,.15,1.15,7],[-2600,-16,.085,1.2],[-2736,-16,.1,1.2]))
passage('mat','沿南街过篾席巷，望晾席阁',west,
  ...out([-2850,11,.16,1.15,7],[-2990,-10,.15,1.2,8],[-3060,10,.16,1.2,6],[-3168,-16,.13,1.25]))
const shun=horseRamps.find(r=>r.name==='顺天门')
passage('shuntian','西街望顺天门，贴城根到马道',west,
  ...out([-3250,10,.13,1.15,7],[-3367,-11,.15,1.15,6],[-3483,10,.13,1.2,7],[-3540],[-3634,0,.29,1.25,37]),
  shun.point(0,16.8),shun.point(-60,16.8),shun.point(-126,16.8),
  [...shun.point(-126,shun.lane),...shun.point(-118,shun.lane),.045])
// wall-passage/顺天池路 takes the ramp, gatehouse and stone bridge.
entry=[-3771,19,-3779,19,.045]
passage('lake','饮马廊前转向金明池东堤',west,
  [-3784,19,-3784,30,.18,1.2],[-3794,19,-3794,6,.01],[-3794,12,-3808,-15,-.08,1.65],[-3794,9,-3784,30,.11])
