import {facing} from './bearing.js'
import {produceWards,produceWardWalk,produceWardWalks} from './produceWardPlan.js'

// Join mouths on the same public street. Two short links turn the corner
// at a surveyed alley intersection before entering the second lane.
const chapters=[
  ['青筐','从瓜筐到汤锅，分访两排租间'],
  ['荷担','从瓜廊进门，过汤铺看耳房'],
  ['南秤','从豆斗过粟仓，访灶旁两户'],
  ['柳渡','秤楼对面寻竹枕'],
  ['双井','过两家酱铺，访双租间与粟仓','藤筐'],
  ['蒜头','共灶过菜棚，转角到脚夫歇铺','桃子',[2860,944]],
  ['卖姜','侧进瓜廊，看酱瓮与豆斗','枣花'],
  ['西瓜','从竹席过汤锅到菜摊'],
  ['豌豆','两棚看菜，穿席户到豆肆'],
  ['春韭','竹帘里看席，瓜棚后喝汤'],
  ['萝卜','穿两排菜铺，到秤楼旁喝汤','葵楼'],
  ['蒲席','从汤锅看进双租间'],
  ['槐阴','看两处收粟仓与仓边租户','独轮',[2835.2641,848.0169]],
  ['草绳','循酱瓮入仓，折返访两户'],
  ['青梅','从席户穿瓜棚到歇铺'],
  ['酸枣','过家塾，灶边访卧房'],
  ['钟鼓','从两家豆肆过街，侧入菜棚','青石'],
  ['斗斛','看封瓮，过粟仓访两家'],
  ['书声','从高窗书案到短檐小榻'],
  ['莲藕','穿菜棚瓜廊，看豆斗'],
  ['旧秤','歇铺两头看豆与粟'],
  ['青萝','过汤铺瓜廊，沿街访菜贩','菜担'],
  ['苦菜','从酱瓮到耳房竹枕'],
  ['豆豉','看豆斗，回访席户'],
  ['白露','挑帘看席，出巷看菜'],
  ['蓼花','过脚夫铺看菜筐'],
  ['双担','从叠席到屏后短榻'],
  ['葛衣','穿瓜廊访短檐人家'],
  ['一钱','瓜廊过横街，沿巷寻两家汤锅','米糠'],
  ['账房','两楼之间访汤铺、席户与粮仓'],
  ['青仓','家塾入仓，回程登秤楼'],
  ['菱角','从灶堂过两榻，上楼凭栏'],
  ['茶饭','穿瓜廊到巷尾家塾，沿菜棚折回'],
  ['西芹','过歇铺访两户，回看酱瓮'],
  ['果担','看两处短榻，过豆肆喝汤'],
  ['箩筐','循瓜棚入耳房，回程看汤锅'],
  ['缸沿','瓜廊进巷，酱瓮旁看席'],
  ['木勺','看巷尾封瓮，沿另一排菜摊回街'],
  ['香椿','过粟仓访两户，菜棚看鲜叶'],
  ['马齿','从汤铺到巷尾短榻，沿豆肆回街'],
  ['盐瓮','访菜棚与脊窗粟仓'],
  ['百菜','到瓜廊折返，访豆肆旁两家'],
  ['竹枕','从酱瓮访两户，过瓜棚看席'],
  ['花生','入仓过汤锅，回看菜筐'],
  ['细雨','沿两排豆肆访脚夫歇处'],
  ['豆坡','汤铺入仓，回廊看瓜'],
  ['纸窗','过豆肆看书案与短榻'],
  ['瓜棚','席户到巷底，循汤香回瓜棚'],
  ['石碾','看瓜筐与封瓮'],
  ['松子','从叶菜到汤铺，过街看两处豆斗','白菜'],
  ['柳条','从酱铺到歇铺与耳房'],
  ['柴门','豆肆看斗，共灶看锅'],
  ['竹篾','挑帘看席，回看酱瓮'],
  ['鸡头','过短榻菜筐，回程访豆肆'],
  ['菜根','循竹帘入户，瓜棚折回'],
  ['斜阳','从凉廊到酱铺'],
  ['桔梗','收粟仓旁访脚夫'],
  ['井水','汤锅旁访席户'],
  ['荠菜','从菜筐到豆斗'],
  ['青皮','席户入巷，看酱铺与歇铺'],
  ['霜柿','过豆斗，歇铺折回看菜'],
  ['冬藏','从汤锅到粟仓'],
  ['草鞋','入席户，过短檐看瓜'],
  ['黍米','席户看帘，豆肆回望歇铺'],
  ['白藤','沿侧廊穿瓜摊，歇铺回访短榻'],
  ['秋分','从叠席到瓜筐，回看瓷瓶'],
  ['布衣','喝汤后看鲜菜'],
  ['青蒜','从挑锅到凉廊，回访短檐户'],
  ['向阳','挑帘看席，过菜棚看瓜'],
  ['三间','从豆肆看席与脚夫铺'],
  ['黄豆','脊窗仓边看歇铺'],
  ['落叶','汤锅与帘下叠席'],
  ['五谷','瓜摊到短榻，回程看锅'],
  ['抱瓜','豆肆过菜棚，寻脚夫歇处'],
  ['收箩','从汤铺到菜筐'],
  ['井台','从挑锅到凉棚瓜筐']
]

// The highlights already climb six flights. Two gable approaches only
// skim the front .84 m of the melon stalls. Enter those from the front
// this time. The rental door axes also fall .05 m short of the inset
// measured independently from either face of the central partition.
const featured=new Set(produceWardWalks.flatMap(g=>g.rooms))
function itinerary(ward){
  const {first,last,through,corners}=ward
  const visits=ward.visits.filter(({lot})=>!featured.has(lot.id)||lot.use==='pair'||
    corners.some(c=>c.lot===lot))
  if(through)return {...ward,visits,corners:corners.filter(c=>!featured.has(c.lot.id))}

  // Walk one bank in and the other out. On single-sided lanes alternate
  // addresses, keeping both doors of a rental together. The last junction
  // is the turnaround, or the end house if it faces down the lane.
  const reverse=first.length===1,start=reverse?last.slice().reverse():first
  if(reverse)visits.reverse()
  const lots=[...new Set(visits.map(v=>v.lot))]
  const single=lots.every(l=>l.side===lots[0].side)
  const outward=[],back=[]
  for(const v of visits){
    const {lot}=v
    const returning=single?lots.indexOf(lot)%2:lot.side!==lots[0].side&&!lot.id.endsWith('/head')
    if(returning)back.unshift(v)
    else outward.push(v)
  }
  return {...ward,first:start,last:start.slice().reverse(),through:true,visits:[...outward,...back]}
}

// Local X/Z of the stock, furniture or stove, and pitch from eye height.
const views={
  greens:[2.35,.36,-.14],melon:[1.78,-.54,-.24],beans:[-1.58,0,-.29],
  pickle:[-2.055,0,-.17],broth:[-1.73,-.33,-.24],granary:[2.73,1.4,-.09],
  mat:[2.015,-.5,-.34],bunk:[-1.52,-.93,-.46],cot:[2.36,-1.18,-.26],
  range:[-1.87,-.91,-.18],chamber:[-1.97,-1.62,-.29],school:[0,-2.14,-.36],
  scale:[-2.92,1.18,-.12]
}
function visit(ward){
  const plan=itinerary(ward)
  const {rooms,path}=produceWardWalk(plan)
  const stops=[]
  let index=0,balcony=false
  for(const p of path){
    if(!p[6]){stops.push(p);continue}
    if(balcony){
      stops.push(p)
      balcony=false
      continue
    }
    const id=rooms[index++],lot=ward.lots.find(l=>l.id===id)
    const {x,z,use}=lot,[c,s]=facing(lot)
    const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
    if(plan.corners.some(c=>c.lot===lot)){
      // Clear the end table along the side aisle before turning to the display.
      stops.push([p[0],p[1],x,z,0])
    }
    const sign=Math.sign(c*(p[0]-x)-s*(p[1]-z))
    const pair=use==='pair'
    const [u,v,pitch]=pair?[sign*2.88,-.37,-.48]:views[use]
    stops.push([...point(pair?sign*1.28:0,0),...point(u,v),pitch,0,1.1])
    // The next timed stop is the balcony, already aimed down the lane.
    balcony=lot.levels===2
  }
  return {rooms,path:stops}
}

function chapter([key,title,next,corner]){
  const lane=key=>produceWards.find(w=>w.name===key+'巷')
  const ward=lane(key),{path,rooms}=visit(ward)
  const id=ward.id+'/visit'
  if(!next)return {id,name:ward.name+'·'+title,courtId:ward.id,rooms,path}
  const other=lane(next),second=visit(other)
  function link([a,b]){
    const from=path.at(-1),[x,z]=from
    from.splice(2,2,a,b)
    const steps=Math.ceil(Math.hypot(a-x,b-z)/19)
    for(let i=1;i<steps;i++)path.push([x+(a-x)*i/steps,z+(b-z)*i/steps,a,b,.06])
  }
  if(corner){
    link(corner)
    path.push([...corner,...second.path[0].slice(0,2),.06])
  }
  link(second.path[0])
  return {id,name:ward.name+'至'+other.name+'·'+title,courtIds:[ward.id,other.id],
    rooms:[...rooms,...second.rooms],path:[...path,...second.path],budget:180}
}

export const produceVisits=[...produceWardWalks,...chapters.map(chapter)]
