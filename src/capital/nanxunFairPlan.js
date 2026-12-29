import {facing,yawOf} from './bearing.js'
import {distance} from './survey.js'

// +Z faces the visitor. Full spans between outside posts, in metres.
// The two storey halls carry a longitudinal stair against opposite gables.
export const nanxunFloor=.14,nanxunRise=3.6
export const nanxunFairTypes={}
for(const [use,name,w,d,h,rise,hip,wing,bays,span,form,stair] of [
  ['bond','过货券楼',12.6,10.6,7.34,3.24,.73,.78,3,3.85,'through',1],
  ['inn','分榻行馆',15.6,11.8,7.98,3.56,.42,.55,5,2.76,'lodge',-1],
  ['derrick','双索卸包棚',13.8,7.2,5.48,2.65,0,0,3,4.2,'through'],
  ['porters','担夫穿巷',8.4,4.8,4.12,1.64,.62,.48,3,2.46,'through'],
  ['mat','卷席行',11.6,5.4,4.69,2.1,.26,.21,3,3.52,'rack'],
  ['rope','盘绳铺',7.2,4.2,3.77,1.83,.12,.14,3,2.08,'rack'],
  ['shade','张伞肆',8.7,5,4.34,2.04,.86,.57,3,2.54,'open'],
  ['basket','竹笼摊',6,3.5,3.48,1.19,.31,.19,3,1.7,'open'],
  ['water','分水茶寮',9.3,5.8,4.24,1.96,.64,.44,3,2.77,'recess'],
  ['deed','写契房',8.1,5.2,4.63,2.22,.18,.16,3,2.37,'study'],
  ['meal','麦饼炉',6.9,4.6,3.99,1.69,.45,.29,3,1.96,'recess'],
  ['rest','避雨长凳廊',10.5,3.3,3.62,1.18,.61,.29,5,1.8,'open'],
  ['bale','封包栈',12,7,5.14,2.68,.27,.26,3,3.6,'store']
]){
  const levels=stair?2:1,over=stair?1.08:form==='open'?.66:.81
  nanxunFairTypes[use]={name,use,prototype:'nanxun/'+use,w,d,h,rise,hip,wing,bays,span,form,stair,
    levels,over,through:form==='through',recess:form==='recess'?1.04:0,
    floorHeights:stair?[nanxunFloor,nanxunFloor+nanxunRise]:[nanxunFloor]}
}
export function nanxunPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}

export const nanxunFairLots=[],nanxunFairPaths=[],nanxunFairWalls=[],nanxunFairWalks=[]
function place(key,[unit,use,x,z,side=x<0?1:3]){
  const site='nanxun/'+key
  const lot={...nanxunFairTypes[use],id:site+'/'+unit,site,x,z,side}
  lot.yaw=yawOf(lot)
  lot.entry=nanxunPoint(lot,0,lot.d/2+.48)
  if(lot.through)lot.exit=nanxunPoint(lot,0,-lot.d/2-.48)
  nanxunFairLots.push(lot)
  return lot
}
function line(a,b,width){
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<.01)return
  const segment=[a[0],a[1],b[0],b[1]]
  segment.id='nanxun/'+(width?'path/':'wall/')+segment.join('/')
  if(width){
    segment.push(width)
    nanxunFairPaths.push(segment)
  }else nanxunFairWalls.push(segment)
}
function wall(...points){
  for(let i=1;i<points.length;i++)line(points[i-1],points[i])
}

function walk(key,name,points,lots=[]){
  const path=[]
  points=points.filter(([x,z],i)=>!i||points[i-1][0]!==x||points[i-1][1]!==z)
  for(const [i,[x,z,look,pitch]] of points.entries()){
    const [a,b]=points[i+1]??points[i-1],n=i===points.length-1?1:Math.max(1,Math.ceil(Math.hypot(a-x,b-z)/22))
    for(let j=0;j<n;j++){
      const pause=!j&&look
      path.push([x+(a-x)*j/n,z+(b-z)*j/n,...(pause||[a,b]),pause?pitch:.07,0,pause?.76:0])
    }
  }
  nanxunFairWalks.push({id:'nanxun/walk/'+key,name:'南薰门·'+name,path,lotIds:lots.map(l=>l.id)})
}

// At an annotated bend visit its shops and return to the bend. A string
// instead of a bend means walk straight through that hall. Inside the
// portals the stone floor takes over from the unraised lane surface.
function court(key,name,rows,course,width=3.1,split){
  const shops=new Map(rows.map(row=>[row[0],place(key,row)]))
  const start=course[0],street=[0,start[1]],back=[street]
  const first=nanxunFairPaths.length
  const points=[],visited=[]
  // Look across the facade and into the yard before taking the stairs.
  if(rows.some(([,use])=>nanxunFairTypes[use].stair)){
    for(const dz of [-16,-12,-8,-4])points.push([0,start[1]+dz,[start[0]*2,start[1]],.23])
  }
  points.push(street)
  let here
  function nextLeg(unit){
    visited.push(shops.get(unit))
    if(split!==unit)return
    walk(key,name,points,visited)
    points.splice(0,points.length,here)
    visited.length=0
  }
  function follow(to){
    if(here)line(here,to,width)
    points.push(to)
    back.push(to)
    here=to
  }
  function enter(l){
    const p=(u,v)=>nanxunPoint(l,u,v),a=l.w/2,b=l.d/2
    if(l.stair){
      const x=l.stair*(a-1.34),v=b-1.13,foot=p(x,v),head=p(x,-v)
      points.push(p(0,v),p(-l.stair*2.1,v),[...p(-l.stair*2.1,v-1),p(-l.stair*a*.68,0),-.16],
        p(0,v),[...foot,head,.34],head,p(0,-v),
        [...p(0,v),p(0,b+21),-.23],p(0,-v),[...head,foot,-.4],foot,p(0,v))
    }
    points.push([...p(0,0),p((l.stair||1)*-a*.73,0),-.16])
  }
  for(const stop of course){
    if(typeof stop==='string'){
      const l=shops.get(stop)
      follow(l.entry)
      enter(l)
      here=undefined
      follow(l.exit)
      nextLeg(stop)
    }else{
      const [x,z,...units]=stop
      follow([x,z])
      for(const unit of units){
        const l=shops.get(unit)
        const bend=l.side%2?[x,l.z]:[l.x,z],w=Math.min(3,l.span)
        line(here,bend,w)
        line(bend,l.entry,w)
        points.push(bend,l.entry)
        enter(l)
        points.push(l.entry,bend,here)
        nextLeg(unit)
      }
    }
  }
  // A turn to a door can run along the spine already paved by the
  // next leg. Keep one survey segment for that length.
  const segments=nanxunFairPaths.splice(first)
  for(const l of segments){
    const [x,z,a,b]=l
    if(!segments.some(o=>o!==l&&distance(x,z,o)<.001&&distance(a,b,o)<.001))
      nanxunFairPaths.push(l)
  }
  walk(split?key+'-return':key,split?name+'归程':name,[...points,...back.slice(0,-1).reverse()],visited)
}
function street(key,name,rows){
  const points=[],lots=rows.map(row=>place(key,row))
  for(const l of lots){
    const {x,z}=l
    line([7*Math.sign(x),z],l.entry,Math.min(2.5,l.span))
    points.push([0,z],l.entry,[x,z,nanxunPoint(l,-l.w*.32,0),-.14],l.entry,[0,z])
  }
  walk(key,name,points,lots)
}

// The north end keeps the existing silk, ceramics and book shops at
// 2304–2316, and the two old canals on either side of the avenue.
street('north','长街南接竹器铺',[
  ['basket','basket',-10.1,2324],['rush','rest',-11.4,2343],['oven','meal',12,2390],
  ['twine','rope',-11.7,2416],['east','basket',11.6,2431],['shade','shade',-14,2437],['mat','basket',-13,2460.6]
])
court('water','街西穿担巷访茶',[
  ['pass','porters',-12,2451],
  ['deed','deed',-26,2442,0],['tea','water',-38,2451]
],[[-7,2451],'pass',[-26,2451,'deed','tea']],2.36)
court('east','东廊登券楼',[
  ['gate','bond',14,2453],['store','mat',30.5,2451],['rope','basket',19.3,2466,2]
],[[7,2453],'gate',[21.55,2453,'store'],[21.55,2462.1,'rope']],3.55)
street('lane','旧渠边看绳席',[
  ['rest','rest',-11,2481],['tea','water',-12.3,2501],['papers','deed',12.6,2506],
  ['cord','rope',-11.1,2514],['shade','shade',-12,2526],['basket','basket',-10.6,2539],
  ['hearth','meal',-11.8,2549],['east','rest',11.1,2575],['west','rope',-12,2586],
  ['meal','meal',12,2588]
])

// Broad sight-line to the gate and horse ramps. Approach the small
// moat-side yards by turning back north beyond the old pair of trees.
court('quay','桥东返巷卸行李',[
  ['booth','basket',28,2766,0],['lift','derrick',41,2760,0],['papers','basket',41,2751.3,0]
],[[7,2772.8],[17,2772.8],[19,2771.1],[28,2771.1,'booth'],[41,2771.1],'lift',[41,2755,'papers']],2.24)
court('bank','桥西沿濠宿行馆',[
  ['tea','water',-38,2763,0],['inn','inn',-48,2744,0],['rush','rest',-60,2757],
  ['baskets','basket',-48,2765,2]
],[[-7,2773],[-17.8,2773],[-17.8,2769.7],[-38,2769.7,'tea'],[-54,2769.7],[-54,2757,'rush'],[-48,2757,'inn','baskets']],2.28)

court('garden','旧驿东入竹笼市',[
  ['rope','rope',26,2836,2],['hall','water',49,2837],
  ['deed','deed',43,2825,0],['basket','basket',36,2842,2]
],[[7,2827],[25,2827,'rope'],[28,2827],[28,2830],[36,2833,'basket'],[41,2833,'deed','hall']],2.25)
street('post','沿谷廒下行',[
  ['fruit','basket',-11.4,2865.6],['mat','mat',14.3,2870],['meal','basket',-10.4,2877],
  ['shade','shade',-12.8,2907.5],['rest','rest',10.9,2925],['paper','deed',-13,2935]
])

// South of the last granary the road opens into trading courts. Paired
// entrances and angled service lanes leave long views between the yards.
court('exchange','西券楼双进交货',[
  ['bond','bond',-15,3006],['mat','mat',-31,2999,0],['rope','rope',-29,3015,2],
  ['winch','derrick',-45,3006],['store','bale',-65,3008],
  ['bench','rest',-55,3018,2],['deed','deed',-53,2988.6,0]
],[[-7,3006],'bond',[-29,3006,'mat','rope'],[-36,3006],'winch',[-55,3006,'bench','store','deed']],3.8,'bond')
wall([-68,3016],[-68,3021],[-48,3021])
wall([-38,3012],[-38,3019],[-23,3019])
court('hostel','东行馆转角下榻',[
  ['pass','porters',12.5,3013],['inn','inn',33,3014],
  ['rest','rest',25,2999,0],['meal','meal',21,3027,2]
],[[7,3013],'pass',[22,3013,'inn','rest','meal']],2.38)
court('umbrella','西作场过伞架',[
  ['shade','shade',-29,3034,2],['rack','mat',-41,3032],
  ['tea','water',-54,3039,2],['knot','rope',-62,3030]
],[[-7,3027],[-29,3027,'shade'],[-36,3027,'rack'],[-36,3024],[-54,3024],[-54,3029,'tea','knot']],2.78)
court('parcels','东栈长巷分包',[
  ['hall','bale',48,3010,0],['office','deed',62,3011,0],['gate','derrick',50,3027,0],
  ['loft','bond',48,3047,0],['tea','water',67,3040],['shed','basket',61.9,3028,0]
],[[7,3046],[23,3046],[28,3058],[48,3058],'loft',[48,3037,'tea','shed'],[50,3037],'gate',[50,3019,'hall','office']],3.62,'loft')
wall([41,3004],[69,3004],[69,3022])
wall([40,3033],[40,3053],[34,3053])
court('porter','脚行侧巷观双索',[
  ['lift','derrick',-14,3052],['inn','inn',-33,3053],
  ['rest','rest',-51,3050,0],['oven','meal',-62,3058],['basket','basket',-56.3,3068.6,2],
  ['pass','porters',-44,3065],['rope','rope',-29,3069,2]
],[[-7,3052],'lift',[-23,3052,'inn'],[-23,3065],[-29,3065,'rope'],'pass',[-55,3065,'basket'],[-55,3058,'rest','oven']],2.34,'inn')
wall([-41,3044],[-56,3044],[-56,3046])
court('contracts','东席院穿茶巷',[
  ['rack','mat',39,3065,2],
  ['tea','water',25,3065.4,2],['rope','rope',59,3057]
],[[7,3061],[18,3061],[18,3060],[25,3060,'tea'],[36,3059,'rack'],[48,3058],[53,3057,'rope']],2.42)
court('rush','席市西巷歇担',[
  ['gate','porters',-13,3081],['mat','mat',-28,3076,0],['bench','rest',-31,3089,2],
  ['deed','deed',-51,3077.3,0],['lift','derrick',-62,3083],['store','bale',-74,3082],
  ['food','meal',-51,3093,2]
],[[-7,3081],'gate',[-28,3081,'mat','bench'],[-40,3083],[-51,3083,'deed','food'],'lift',[-68,3083,'store']],2.42)
wall([-40,3086],[-40,3098],[-59,3098])
court('caravan','行馆后街穿楼回望',[
  ['inn','inn',16.4,3077.3,0],['pass','bond',35,3081],['tea','water',52,3074,0],
  ['bench','rest',53,3090,2],['store','bale',69,3081],['shade','shade',35,3095,2]
],[[7,3088],[26.6,3088,'inn'],[26.6,3090,'shade'],[26.6,3081],'pass',[53,3081,'tea','bench','store']],3.42,'pass')
wall([46,3069],[73,3069],[73,3073])
wall([42,3090],[42,3094],[58,3094])
court('supply','南行卸包进深栈',[
  ['gate','bond',-16,3112],['shade','shade',-32,3104,0],
  ['rope','rope',-31,3121,2],['store','bale',-55,3111],['basket','basket',-45,3103,0],
  ['bench','rest',-53,3125,2],['meal','meal',-66,3118]
],[[-7,3112],'gate',[-32,3112,'shade','rope'],[-32,3109],[-47,3109,'basket','store'],[-47,3120,'bench'],[-60,3120,'meal']],3.5,'gate')
wall([-62,3101],[-62,3112],[-66,3112])
wall([-46,3129],[-70,3129],[-70,3111])
court('south','门外驿市穿卸包棚',[
  ['gate','derrick',14,3110],['rest','rest',29,3103,0],
  ['hall','inn',46,3113],['bale','bale',65,3111],['deed','deed',60,3126,2],
  ['pass','porters',35,3129],['water','water',49,3134,2],['shade','shade',22,3134,2]
],[[7,3110],'gate',[29,3110,'rest','hall'],[29,3129,'shade'],'pass',[49,3129,'water'],[56,3120,'bale','deed']],3.12,'hall')
wall([55,3102],[72,3102],[72,3135],[59,3135])
street('tail','村南最后一排灯',[
  ['tea','water',13,3001],['basket','basket',-12,3019],['rope','rope',12,3026],
  ['bench','rest',-12,3037],['open','shade',12,3038],['deed','deed',13,3055]
])
street('lamps','散市归途',[
  ['cord','rope',-12,3067],['mat','mat',-13,3096],['oven','meal',12,3097],['water','water',13,3124],['rush','mat',-14,3130]
])

walk('avenue','南大街望城门',[
  [0,2290],[0,2332,[-11,2343],.12],[0,2425],[0,2452,[14,2453],.33],
  [0,2578,[-12,2586],.11]
])
walk('axis','经瓮城官桥出城',[
  [0,2578],[0,2657,[0,2700],.21],[0,2700],[0,2721],[0,2734,[0,2700],.24],
  [0,2773,[32,2771],.07],[0,2850]
])
walk('fair','过驿路村落抵南市',[
  [0,2850],[0,2960],[0,3006,[-15,3006],.24],
  [0,3075,[15,3076],.31],[0,3110,[14,3110],.18],[0,3137,[0,3050],.15]
])

export function nanxunFairDaylight(field){
  for(const l of nanxunFairLots){
    const [c,s]=facing(l)
    for(const sign of l.through?[1,-1]:[1]){
      const n=l.form==='open'?l.bays:1
      for(let j=0;j<n;j++){
        const u=l.w*((j+.5)/n-.5)
        field.opening(...nanxunPoint(l,u,sign*(l.d/2-l.recess)),sign*c,sign*s,l.span,-l.w/2-sign*u,l.w/2-sign*u)
      }
    }
  }
}

// The district index already selects relevant 32 m cells. Within them
// bound work to the current north/south band and the actual strips.
const bands=new Map()
function reserve(z,d,test){
  for(let i=Math.floor((z-d)/32);i<=Math.floor((z+d)/32);i++){
    if(!bands.has(i))bands.set(i,[])
    bands.get(i).push(test)
  }
}
for(const {x,z,w,d,side,over} of nanxunFairLots){
  const a=(side%2?d:w)/2+over+.36,b=(side%2?w:d)/2+over+.36
  reserve(z,b,(u,v)=>Math.abs(u-x)<a&&Math.abs(v-z)<b)
}
for(const l of [...nanxunFairPaths,...nanxunFairWalls]){
  const r=(l[4]??.62)/2+.52
  reserve((l[1]+l[3])/2,Math.abs(l[1]-l[3])/2+r,(x,z)=>distance(x,z,l)<r)
}
export function nanxunFairClearing(x,z){
  const local=bands.get(Math.floor(z/32))
  if(local)for(const test of local)if(test(x,z))return true
  return false
}
