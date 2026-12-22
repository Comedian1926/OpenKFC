import {rainbow,quayHalls} from './bridgeMarket.js'
import {crossMarkets} from './crossMarkets.js'
import {northQuayPrototypes} from './northQuayPlan.js'
import {riverPosts} from './riverPosts.js'

const lots=new Map(crossMarkets.flatMap(m=>m.lots).map(p=>[p.id,p]))
for(const p of quayHalls)lots.set(p.id,{...p,x:rainbow.x+p.x,z:rainbow.z+p.z,dir:-Math.sign(p.z)})

// Shop builders face local +Z towards the street on either bank. Turn both
// the feet and the view, including the outer open bay of the fruit stalls.
function visit(id,from,to=from){
  const {x,z,w,d,dir,use}=lots.get(id)
  const a=w/2-.16,b=d/2-.16,bay=2*a/3,u=use==='fruit'?bay:0
  const at=(i,j)=>[x+dir*i,z+dir*j]
  const path=[[x+dir*u,from]]
  function look(i,j,s,t,pitch,wait=1.1){
    path.push([...at(i,j),...at(s,t),pitch,0,wait])
  }
  function stairs(i,from,to,pitch){
    // Keep the view down the flight until both feet clear the stairwell.
    path.push([...at(i,from),...at(i,to),pitch],[...at(i,to),...at(i,to+(to-from)/2),pitch])
  }
  switch(use){
    case 'fruit': look(u,0,bay*.19,b-1.55,-.22);break
    case 'tea': look(0,.15,-bay,1.48,-.19);break
    case 'cloth': look(0,.45,bay,b-.87,-.12);break
    case 'shed': look(0,0,-a*.64,0,-.21);break
    case 'store':
      // The lower quay granary has a recessed throat and a pair of hoppers.
      if(northQuayPrototypes[id]==='market/hopperStore')look(0,-1.5,a*.6,-1.74,.08)
      else look(0,.6,a*.6,0,-.08)
      break
    case 'home': look(0,1.25,a-1.56,1.14,-.22);break
    case 'cook': look(0,-.35,-bay,-1.87,-.11);break
    case 'books': look(0,.15,-(w-.4)/3,1.62,-.15);break
    case 'exchange': look(0,0,1.48*(w-.3)/5,-(d/2-.15)*.59,-.1);break
    case 'dye':
      look(0,1.2,-w/2+2.01,0,-.15)
      look(0,-1.3,w/2-1.87,-2.83,.04)
      break
    case 'inn': {
      // wineLoft rises away from the street. Clear the well at the back
      // before crossing to the table, then look out over the balcony.
      const side=-a+1.28,table=1.33*2*a/5
      look(0,3.55,table,.54,-.14)
      stairs(side,3.55,-3.55,.44)
      look(0,-3.55,-table,.54,-.14)
      path.push([...at(0,b-.95),...at(0,b+24),.01],at(0,-3.55))
      stairs(side,-3.55,3.55,-.48)
      path.push(at(0,3.55))
      break
    }
    case 'hostel': {
      // The guild stair starts behind the stable and lands in front of
      // the guest screens. The desk is at the end of the central aisle.
      const side=-w/2+1.41
      look(0,-3.35,w/2-1.28,-3.63,-.1)
      path.push(at(0,-4.3))
      stairs(side,-4.3,4.25,.41)
      path.push(at(0,4.25))
      look(0,-1,0,-3.97,-.25)
      path.push(at(0,4.25))
      stairs(side,4.25,-4.3,-.43)
      path.push(at(0,-4.3))
      break
    }
    default: throw Error('Unknown market stop '+id)
  }
  path.push([x+dir*u,to])
  return path
}

// Each address specifies the lane at its door and optionally the lane
// beyond a through passage. Pairs are bends between the shop fronts.
function guide(key,name,...plan){
  const points=[]
  for(const p of plan){
    const leg=typeof p[0]==='string'?visit(...p):[p]
    for(const step of leg){
      const last=points.at(-1)
      if(step.length===2&&last?.[0]===step[0]&&last[1]===step[1])continue
      points.push(step)
    }
  }
  const path=points.map((p,i)=>{
    if(p.length>2)return p
    const [x,z]=p,[a,b]=points[i+1]??points[i-1]
    return [x,z,a,b,.06]
  })
  return {id:'legacy-market/'+key,name,path}
}
const row=(z,...ids)=>ids.map(id=>[id,z])

// The outer end of the paving meets the wall stair at East Gate. Start
// short of it, compare the clerk's documents with the hanging balance,
// then look across the river at this gate's own capstan.
function post(key,name){
  const {point,start}=riverPosts.find(p=>p.hall&&p.name===name)
  const quay=riverPosts.find(p=>!p.hall&&p.name===name)
  return guide(key,name+'验引亭查簿看秤望绞关埠',
    point(Math.sign(start)*5.5,-4.6),point(0,-4.6),[...point(0,-.5),...point(-2.53,.67),-.14,0,1.2],
    [...point(.54,.62),...point(2.69,0),-.08,0,1.25],[...point(0,1.36),...point(0,25),.04],
    point(0,-3.5),[...point(-Math.sign(start)*9,-4.6),quay.x,quay.z,.04,0,1.1])
}

export const legacyMarketVisits=[
  guide('north-court','御街北院看绢登酒楼',
    [-53,-262],['north-court--44',-262],[-29,-262],[-29,-255],[0,-255],[0,-244],['north-court-18',-244],[18,-230]),
  guide('north-west','北横市西口登楼看果篮',
    [-76,-230],...row(-230,'north-cross--61','north-cross--40'),[-18,-230],[0,-230]),
  guide('north-east','北横市东行访绢茶果肆',
    [0,-230],['north-cross-18',-230],[42,-230],...row(-230,'north-cross-65','north-cross-80'),[87,-230]),

  guide('pan-front','潘楼西街尝果登酒楼',
    [0,-177],['pan-west-16',-177],[32,-177],['pan-west-54',-176.6],[57.94,-176.6],[57.94,-154]),
  guide('pan-east','潘楼东曲从绢铺到行院书肆',
    [57.94,-176],[57.94,-166],['pan-wine-66',-166],[63,-166],[63,-154],
    ...row(-154,'pan-table-52','pan-wine-46'),[42,-154],[37,-157.25],['pan-table-35',-157.25],[32,-156.9]),
  guide('pan-stage','勾栏后巷穿书市看绢饮茶',
    [0,-178],[-31.5,-178],[-31.5,-165.3],...row(-165.3,'show--22','show--48','show--65'),
    [-60,-165.3],[-60,-147.25],['tea--51.8',-147.25],[-31.5,-147.25,-46,-157,.19]),
  guide('fan-back','樊楼背巷自茶肆到果棚',
    [0,-137.67],...row(-135.65,'fan-back--19','fan-back--38','fan-back--51','fan-back--67'),[-74,-135.65],[-74,-109.62]),
  guide('fan-books','樊楼北行绕茶巷入书市',
    [0,-109.62],...row(-109.62,'fan-north--35','fan-north--56'),[-74,-109.62],[-74,-98.3],
    ['host--62',-97.6],[-42,-97.2],['host--39',-98.4],[-38,-98.78],['host--21',-98.36],[0,-98.36]),
  guide('temple-silk','相国寺纸行访染坊饮茶',
    [0,-122.3],['paper-16',-122.3],['paper-33',-123.5],[23.6,-122.3],[23.6,-136.4],[32,-136.4],[32,-135],
    [44.5,-135],[44.5,-131.3],['print-47',-131.3],[44.5,-131.3],[42.5,-136.4],[42.5,-154]),
  guide('temple-wine','相国寺北巷登楼穿食铺',
    [0,-109.62],['fan-north-20',-109.62],[37,-109.62],['fan-north-59',-109.62],
    ['sutra-65',-109.62,-98.2],[57,-97.65],['sutra-30',-98.37],['sutra-16',-98.37],[14,-98.37,0,-109,.13]),

  guide('south-dyers','南御街西市进粮栈登酒楼',
    [-141,215],...row(215,'south-dyers--128','south-arcade--128','south-dyers--111','south-arcade--111',
      'south-arcade--96','south-dyers--96'),[-92,215]),
  guide('south-arcade','西市廊下品茶登楼望御街',
    [-78,215],...row(215,'south-arcade--58','south-dyers--51','south-dyers--28','south-arcade--20'),[0,215]),
  guide('south-yard','西市后街看粮包与绢案',
    [-141,256],...row(256,'south-yard--128','south-yard--111','south-yard--96'),[-92,256]),
  guide('south-kitchens','西市南巷穿食铺看炉灶',
    [-78,256],...row(256,'south-yard--73','south-yard--58','south-yard--41'),['south-yard--21',256,235.5],[0,232]),
  guide('south-produce','御街东市茶果入粮栈',
    [0,215],['south-produce-16',215.7],[23,216],['south-kitchens-30',214],
    [45,215.5],[45,218.9],['south-kitchens-48',218.9],[55,218.9],[55,235.5]),
  guide('south-inn','东市酒楼下楼访茶肆',
    [0,232],...row(235.5,'south-inn-21','south-inn-46'),[55,235.5],[55,256]),
  guide('south-bridge','东市过绢铺出棚访桥头食肆',
    [69,215],['south-produce-72',215],[70,215],[70,235.5],[78,235.5],[78,241.2],['south-inn-74',241.2],
    [78,241.2],[78,235.5],['south-inn-102',235.5],['south-inn-89',235.5,251],['bridge-end-82',251],['bridge-end-99',251,266]),

  guide('west-vats','西市对巷看染缸穿装卸棚',
    [-281,195.5],...row(195.5,'west-yarn--269','west-cloth--268','west-yarn--252'),['west-cloth--252',195.5,215],[-235,215]),
  guide('west-yard','西市行院登客舍穿货行',
    [-207,195.5],...row(195.5,'west-yarn--216','west-cloth--216','west-yarn--234'),['west-cloth--235',195.5,215],[-216,215]),
  guide('west-bale','西市后巷访住家看叠绢',
    [-281,235.5],...row(235.5,'west-court--269','west-bale--268','west-court--252','west-bale--251'),[-242,235.5]),
  guide('west-rooms','西市货栈登行院看果摊',
    [-242,235.5],...row(235.5,'west-bale--233','west-court--232','west-bale--216','west-court--213'),[-205,235.5]),
  guide('pack-north','驮巷北街登楼访十字货行',
    [-207,195.5],...row(195.5,'pack-row--195','pack-north--196','pack-north--178'),['pack-north--161',195.5],[-145,195.5]),
  guide('pack-south','驮巷南街饮茶过后厩登行院',
    [-145,235.5],...row(235.5,'pack-yard--159','pack-yard--176'),['pack-yard--194',235.5,256],[-178,256]),
  guide('paper-shop','北门纸绢行过茶肆登客舍',
    [95,-365],...row(-365,'paper-top-108','paper-top-125','paper-shop-126'),['paper-shop-144',-365,-344],[155,-344]),
  guide('paper-dyers','纸绢行南巷看染缸登酒楼',
    [155,-324],...row(-324,'paper-inn-145','paper-dyers-127','paper-inn-109'),[95,-324]),
  guide('mule-court','北门货栈登行院访住家',
    [155,-365],['mule-court-164',-365],...row(-365,'mule-court-183','mule-court-201'),[221,-365]),
  guide('mule-rooms','北门货巷看绢果登客舍',
    [155,-344],...row(-344,'mule-rooms-165','mule-rooms-182','mule-halls-183'),['mule-rooms-201',-344,-324],[221,-324]),
  guide('mule-coach','北门车巷从染坊到茶肆',
    [221,-324],...row(-324,'mule-coach-203','mule-coach-184','mule-coach-165'),[155,-324]),
  guide('vat-west','西北染巷穿灶间访绢铺',
    [-280,-344],['vat-yard--252',-344,-364],...row(-364,'vat-west--251','vat-west--268','vat-yard--269'),[-280,-364]),
  guide('vat-back','西北染巷上行院穿货行访民居',
    [-240,-324],...row(-324,'vat-back--250','vat-trade--249','vat-back--268'),['vat-trade--268',-324,-302],
    [-280,-302],[-280,-286],['vat-home--266',-286],[-280,-286]),
  guide('east-outer','东坊南街探染坊登楼过货行',
    [241,96],[251,96],[251,89],['east-outer-254',89],[257,89],[257,96],
    ...row(96,'east-outer-270','east-arcade-269'),['east-arcade-251',96,115.5],[269,115.5]),
  guide('east-guest','东坊后巷从灶间到行院客舍',
    [269,115.5],['east-guest-269',115.5,135],...row(135,'east-yard-261','east-guest-251'),[241,135]),
  guide('fan-street','南门横市穿货行看染绢',
    [145,235.5],[151,241],['fan-street-151',241,261],...row(261,'fan-street-132','fan-street-171','fan-street-190'),[197,261]),
  guide('fan-east','南门东街穿装卸棚访住家',
    [240,234.8],['fan-street-east-269',234.8],['fan-street-east-252',234.8,251],[265,251,288,243,.28]),
  guide('cai-west','蔡河西岸从食铺到茶楼',
    [-82,117.7],...row(117.7,'cai-houses--71','cai-houses--51'),[-25,117.7,-25,109,.24]),
  guide('cai-yard','蔡河东廊穿行院登客舍',
    [0,97.78],['cai-market-16',97.78,117.7],['cai-market-32',117.7],[41,117.7]),
  guide('cai-inn','蔡河东廊登酒楼穿食铺',
    [41,117.7],['cai-market-48',117.7],['cai-market-68',117.7,105.4],[63,105.4,48,106,.18]),

  guide('north-upstream','虹桥北岸从上游粮栈登酒楼',
    [4325,506],['rainbow-north--159',506],['rainbow-north--142',507],['rainbow-north--122',507.5],
    ['rainbow-north--103',509],['rainbow-north--82',510],[4424,511,4490,531,.07]),
  guide('north-yard','虹桥北岸穿装卸棚入粮院',
    [4408,510],['rainbow-north--66',511,493],['rainbow-north-rear--76',492.5],
    ['rainbow-north-rear--57',493.4],[4459.5,495.6],[4459.5,511.6],...row(511.6,'rainbow-north--39','rainbow-north--24'),
    [4475,511.6,4490,531,.08]),
  guide('north-rear','虹桥北街登酒楼访后巷人家',
    [4459.5,495.6],['rainbow-north-rear--16',497],[4490,497],...row(497,'rainbow-north-rear-17','rainbow-north-rear-36'),
    ['rainbow-north-rear-55',497.6],['rainbow-north-rear-79',498],[4575,498,4536,479,.09]),
  guide('north-quay','虹桥北埠看绢访茶穿粮栈街',
    [4498,513],['rainbow-north-22',514],['rainbow-north-37',514],['rainbow-north-53',514.3],
    [4560,514.6],['rainbow-north-86',515],[4582,515,4594,508,.08]),
  guide('north-downstream','虹桥下游看粮斗登酒楼',
    [4582,515],['rainbow-north-104',515.3],['rainbow-north-120',517.2],['rainbow-north-138',519.4],
    ['rainbow-north-155',521.5],[4650,522.4,4609,522,.05]),
  guide('south-upstream','虹桥南岸从民居登楼望客渡',
    [4325,542.4],['rainbow-south--159',542.6],['rainbow-south--141',543.2],['rainbow-south--120',544],
    ['rainbow-south--102',545.7],['rainbow-south--83',547],[4424,547.3,4490,531,.09]),
  guide('south-cargo','虹桥南岸绕货院登后街酒楼',
    [4405,563],['rainbow-south-rear--78',563.3],['rainbow-south-rear--58',564],
    ['rainbow-south-rear--39',564.8],['rainbow-south-rear--17',566],[4490,567,4490,531,.09]),
  guide('south-rear','虹桥南街茶楼访绢巷',
    [4490,567],['rainbow-south-rear-16',567.4],['rainbow-south-rear-35',568],
    ['rainbow-south-rear-52',569],['rainbow-south-rear-65',569.6],[4571,576,4490,531,.12]),
  guide('south-quay','虹桥南埠看绢品茶访粮栈',
    [4503,551.1],['rainbow-south-31',550.2],['rainbow-south-46',551.1],['rainbow-south-71',552.5],
    ['rainbow-south-87',552.9],[4582,553,4561,547,.06]),
  guide('south-downstream','虹桥南岸登楼循绢铺至粮栈',
    [4582,553],['rainbow-south-103',553.8],['rainbow-south-120',555],['rainbow-south-138',556.7],
    ['rainbow-south-155',558.4],[4650,559,4609,522,.08]),
  post('west-gate','西水门'),post('lower-gate','下水门'),post('east-gate','东水门')
]
