import {fruitGrovePaths,fruitGroveClearing} from './fruitGrovePlan.js'
import {regionalCourts} from './regionalCourts.js'
import {westGalleryClear} from './westGalleryPlan.js'
import {workshopWingsMap,workshopWingsPaths,workshopWingsDaylight} from './workshopWingsPlan.js'
import {workshopQuayPaths} from './workshopQuaysPlan.js'
import {eastTowPaths} from './eastTowPlan.js'
import {workshopPlots,workshopPaths} from './workshopPlan.js'
import {courtOpenings} from '../lighting/courtOpenings.js'
import {workshopLight} from './workshopLight.js'
// Plan-only index for the newer city blocks. Keep scene builders out of
// terrain generation, map drawing and the offline address survey.
import {lakeHamletLots,lakeHamletPaths,lakeHamletWalls,lakeHamletDaylight,lakeHamletClearing} from './lakeHamletPlan.js'
import {lanternWardLots,lanternWardPaths,lanternWardWalls,lanternWardDaylight,lanternWardClearing} from './lanternWardPlan.js'
import {wineStreetLots,wineStreetPaths,wineStreetWalls,wineStreetDaylight,wineStreetClearing} from './wineStreetPlan.js'
import {pagodaCourtLots,pagodaCourtPaths,pagodaCourtWalls,pagodaCourtDaylight,pagodaCourtClearing} from './pagodaCourtPlan.js'
import {gateFairLots,gateFairPaths,gateFairWalls,gateFairDaylight,gateFairClearing} from './gateFairPlan.js'
import {prefectureYardsLots,prefectureYardsPaths,prefectureYardsWalls,prefectureYardsDaylight,prefectureYardsClearing} from './prefectureYardsPlan.js'
import {cartStreetLots,cartStreetPaths,cartStreetWalls,cartStreetDaylight,cartStreetClearing} from './cartStreetPlan.js'
import {stoneLaneLots,stoneLanePaths,stoneLaneWalls,stoneLaneDaylight,stoneLaneClearing} from './stoneLanePlan.js'
import {firePatrolLots,firePatrolWalls,firePatrolPaths} from './firePatrolPlan.js'
import {southAvenueLots,southAvenueWalls,southAvenuePaths} from './southAvenuePlan.js'
import {granaryLots,granaryPaths,granaryWalls,granaryDaylight} from './granaryCourtPlan.js'
import {sutraMarketLots,sutraMarketPaths,sutraMarketWalls,sutraMarketDaylight,sutraMarketClearing} from './sutraMarketPlan.js'

import {loomWardLots,loomWardPaths,loomWardWalls,loomWardDaylight,loomWardClearing} from './loomWardPlan.js'
import {lakeCourtLots,lakeCourtPaths,lakeCourtWalls,lakeCourtDaylight,lakeCourtClearing} from './lakeCourtPlan.js'
import {plumFarmLots,plumFarmPaths,plumFarmWalls,plumFarmDaylight,plumFarmClearing} from './plumFarmPlan.js'

import {eastGroveClear} from './eastGrovePlan.js'

import {slantStreetLots,slantStreetPaths,slantStreetWalls,slantStreetDaylight,slantStreetClearing} from './slantStreetPlan.js'
import {redbirdLaneLots,redbirdLanePaths,redbirdLaneWalls,redbirdLaneDaylight,redbirdLaneClearing} from './redbirdLanePlan.js'
import {printMarketLots,printMarketPaths,printMarketWalls,printMarketDaylight,printMarketClearing} from './printMarketPlan.js'
import {royalWalkLots,royalWalkPaths,royalWalkWalls,royalWalkDaylight,royalWalkClearing} from './royalWalkPlan.js'
import {postCourtsLots,postCourtsPaths,postCourtsWalls,postCourtsDaylight,postCourtsClearing} from './postCourtsPlan.js'
import {panLanesLots,panLanesPaths,panLanesWalls,panLanesDaylight,panLanesClearing} from './panLanesPlan.js'
import {fanPrecinctLots,fanPrecinctPaths,fanPrecinctWalls,fanPrecinctDaylight,fanPrecinctClearing} from './fanPrecinctPlan.js'
import {westTowLots,westTowPaths,westTowWalls,westTowDaylight,westTowClearing} from './westTowPlan.js'

import {horseMarketFixtures,horseMarketLots,horseMarketPaths,horseMarketWalls,horseMarketDaylight,horseMarketClearing} from './horseMarketPlan.js'
import {nanxunFairLots,nanxunFairPaths,nanxunFairWalls,nanxunFairDaylight,nanxunFairClearing} from './nanxunFairPlan.js'
import {taoCourtLots,taoCourtPaths,taoCourtWalls,taoCourtDaylight,taoCourtClearing} from './taoCourtPlan.js'
import {produceWardLots,produceWardPaths,produceWardWalls,produceWardDaylight,produceWardClearing} from './produceWardPlan.js'

import {scrollEstateLots,scrollEstatePaths,scrollEstateWalls,scrollEstateDaylight,scrollEstateClearing} from './scrollEstatePlan.js'
import {timberWardLots,timberWardPaths,timberWardWalls,timberWardDaylight,timberWardClearing} from './timberWardPlan.js'

import {inkGardenLots,inkGardenPaths,inkGardenWalls,inkGardenDaylight,inkGardenClearing} from './inkGardenPlan.js'
import {sericultureLots,sericulturePaths,sericultureWalls,sericultureDaylight,sericultureClearing} from './sericulturePlan.js'

import {herbMarketLots,herbMarketPaths,herbMarketWalls,herbMarketDaylight,herbMarketClearing} from './herbMarketPlan.js'
import {northPalaceLots,northPalacePaths,northPalaceWalls,northPalaceDaylight,northPalaceClearing} from './northPalacePlan.js'
import {waterGateWardLots,waterGateWardPaths,waterGateWardWalls,waterGateWardDaylight,waterGateWardClearing} from './waterGateWardPlan.js'

import {fruitHamletLots,fruitHamletPaths,fruitHamletWalls,fruitHamletDaylight,fruitHamletClearing} from './fruitHamletPlan.js'

import {mixedCourtLots,mixedCourtPaths,mixedCourtWalls,mixedCourtDaylight,mixedCourtClearing} from './mixedCourtPlan.js'

import {academyWardLots,academyWardPaths,academyWardWalls,academyWardDaylight,academyWardClearing} from './academyWardPlan.js'
import {bridgeBackstreetLots,bridgeBackstreetPaths,bridgeBackstreetWalls,bridgeBackstreetDaylight,bridgeBackstreetClearing} from './bridgeBackstreetPlan.js'
import {fishClearing} from '../fish/ground.js'
import {guestClearing} from '../guest/ground.js'
import {lotusClearing} from '../lotus/ground.js'

import {dyeStreetLots,dyeStreetPaths,dyeStreetWalls,dyeStreetDaylight,dyeStreetClearing} from './dyeStreetPlan.js'
import {fuelWardLots,fuelWardPaths,fuelWardWalls,fuelWardDaylight,fuelWardClearing} from './fuelWardPlan.js'
import {registryWardLots,registryWardPaths,registryWardWalls,registryWardDaylight,registryWardClearing} from './registryWardPlan.js'

import {southPassageLots,southPassagePaths,southPassageWalls,southPassageDaylight,southPassageClearing} from './southPassagePlan.js'
import {sutraCourtsLots,sutraCourtsPaths,sutraCourtsWalls,sutraCourtsDaylight,sutraCourtsClearing} from './sutraCourtsPlan.js'
import {privyGardenLots,privyGardenPaths,privyGardenWalls,privyGardenDaylight,privyGardenClearing} from './privyGardenPlan.js'

import {stoneCourtsLots,stoneCourtsPaths,stoneCourtsWalls,stoneCourtsDaylight,stoneCourtsClearing} from './stoneCourtsPlan.js'

import {prefectureWardLots,prefectureWardPaths,prefectureWardWalls,prefectureWardDaylight,prefectureWardClearing} from './prefectureWardPlan.js'
import {westResidencesLots,westResidencesPaths,westResidencesWalls,westResidencesDaylight,westResidencesClearing} from './westResidencesPlan.js'
import {rainbowSouthLots,rainbowSouthPaths,rainbowSouthWalls,rainbowSouthDaylight,rainbowSouthClearing} from './rainbowSouthPlan.js'
import {pagodaQuarterLots,pagodaQuarterPaths,pagodaQuarterWalls,pagodaQuarterDaylight,pagodaQuarterClearing} from './pagodaQuarterPlan.js'

import {supplyWardLots,supplyWardPaths,supplyWardWalls,supplyWardDaylight,supplyWardClearing} from './supplyWardPlan.js'
import {caiQuartersLots,caiQuartersPaths,caiQuartersWalls,caiQuartersDaylight,caiQuartersClearing} from './caiQuartersPlan.js'
import {brocadeHomesLots,brocadeHomesPaths,brocadeHomesWalls,brocadeHomesDaylight,brocadeHomesClearing} from './brocadeHomesPlan.js'
import {watchStoresLots,watchStoresPaths,watchStoresWalls,watchStoresDaylight,watchStoresClearing} from './watchStoresPlan.js'
import {wineAvenueLots,wineAvenuePaths,wineAvenueWalls,wineAvenueDaylight,wineAvenueClearing} from './wineAvenuePlan.js'
import {bambooWardLots,bambooWardPaths,bambooWardWalls,bambooWardDaylight,bambooWardClearing} from './bambooWardPlan.js'
import {printWardLots,printWardPaths,printWardWalls,printWardDaylight,printWardClearing} from './printWardPlan.js'

import {eastRegaliaLots,eastRegaliaPaths,eastRegaliaWalls,eastRegaliaDaylight,eastRegaliaClearing} from './eastRegaliaPlan.js'
import {banquetWardLots,banquetWardPaths,banquetWardWalls,banquetWardDaylight,banquetWardClearing} from './banquetWardPlan.js'
import {towExchangeLots,towExchangePaths,towExchangeWalls,towExchangeDaylight,towExchangeClearing} from './towExchangePlan.js'

export const districtCourts=[
  // The patrol and street builders record their own lighting while assembling.
  {id:'patrol',batch:43,name:'西城巡铺',lots:firePatrolLots,paths:firePatrolPaths,walls:firePatrolWalls},
  {id:'avenue',batch:43,name:'南城长街',lots:southAvenueLots,paths:southAvenuePaths,walls:southAvenueWalls},
  {id:'hamlet',batch:43,name:'东南渔农院',lots:lakeHamletLots,paths:lakeHamletPaths,walls:lakeHamletWalls,light:lakeHamletDaylight,clear:lakeHamletClearing},
  {id:'lantern',batch:43,name:'东北里坊',lots:lanternWardLots,paths:lanternWardPaths,walls:lanternWardWalls,light:lanternWardDaylight,clear:lanternWardClearing},
  {id:'wine',batch:44,name:'樊楼西街',lots:wineStreetLots,paths:wineStreetPaths,walls:wineStreetWalls,light:wineStreetDaylight,clear:wineStreetClearing},
  {id:'pagoda',batch:44,name:'开宝寺东院',lots:pagodaCourtLots,paths:pagodaCourtPaths,walls:pagodaCourtWalls,light:pagodaCourtDaylight,clear:pagodaCourtClearing},
  {id:'relay',batch:45,name:'卫州门驿市',lots:gateFairLots,paths:gateFairPaths,walls:gateFairWalls,light:gateFairDaylight,clear:gateFairClearing},
  {id:'prefecture',batch:45,name:'开封府西院',lots:prefectureYardsLots,paths:prefectureYardsPaths,walls:prefectureYardsWalls,light:prefectureYardsDaylight,clear:prefectureYardsClearing},
  {id:'silk',batch:45,name:'青石东街',lots:stoneLaneLots,paths:stoneLanePaths,walls:stoneLaneWalls,light:stoneLaneDaylight,clear:stoneLaneClearing},
  {id:'cart',batch:45,name:'五丈河车马街',lots:cartStreetLots,paths:cartStreetPaths,walls:cartStreetWalls,light:cartStreetDaylight,clear:cartStreetClearing},
  {id:'weaving',batch:46,name:'西南织坊',lots:loomWardLots,paths:loomWardPaths,walls:loomWardWalls,light:loomWardDaylight,clear:loomWardClearing},
  {id:'jinming',batch:46,name:'金明池外苑',lots:lakeCourtLots,paths:lakeCourtPaths,walls:lakeCourtWalls,light:lakeCourtDaylight,clear:lakeCourtClearing},
  {id:'plum',batch:46,name:'戴楼门李园',lots:plumFarmLots,paths:plumFarmPaths,walls:plumFarmWalls,light:plumFarmDaylight,clear:plumFarmClearing},
  {id:'slant',batch:48,name:'西城斜街',lots:slantStreetLots,paths:slantStreetPaths,walls:slantStreetWalls,light:slantStreetDaylight,clear:slantStreetClearing},
  {id:'redbird',batch:48,name:'朱雀门南街',lots:redbirdLaneLots,paths:redbirdLanePaths,walls:redbirdLaneWalls,light:redbirdLaneDaylight,clear:redbirdLaneClearing},
  {id:'print',batch:48,name:'纸马书坊街',lots:printMarketLots,paths:printMarketPaths,walls:printMarketWalls,light:printMarketDaylight,clear:printMarketClearing},
  {id:'royal',batch:48,name:'御街官廊',lots:royalWalkLots,paths:royalWalkPaths,walls:royalWalkWalls,light:royalWalkDaylight,clear:royalWalkClearing},
  {id:'postCourts',batch:48,name:'北城驿马院',lots:postCourtsLots,paths:postCourtsPaths,walls:postCourtsWalls,light:postCourtsDaylight,clear:postCourtsClearing},
  {id:'pan',batch:48,name:'潘楼背街',lots:panLanesLots,paths:panLanesPaths,walls:panLanesWalls,light:panLanesDaylight,clear:panLanesClearing},
  {id:'fan',batch:48,name:'繁塔香道',lots:fanPrecinctLots,paths:fanPrecinctPaths,walls:fanPrecinctWalls,light:fanPrecinctDaylight,clear:fanPrecinctClearing},
  {id:'westTow',batch:48,name:'汴河西段',lots:westTowLots,paths:westTowPaths,walls:westTowWalls,light:westTowDaylight,clear:westTowClearing},
  {id:'horse',batch:49,name:'东门车马市',lots:horseMarketLots,paths:horseMarketPaths,walls:horseMarketWalls,light:horseMarketDaylight,clear:horseMarketClearing},
  {id:'nanxun',batch:49,name:'南薰门驿市',lots:nanxunFairLots,paths:nanxunFairPaths,walls:nanxunFairWalls,light:nanxunFairDaylight,clear:nanxunFairClearing},
  {id:'tao',batch:49,name:'上清宫外院',lots:taoCourtLots,paths:taoCourtPaths,walls:taoCourtWalls,light:taoCourtDaylight,clear:taoCourtClearing},
  {id:'produce',batch:49,name:'东南菜市',lots:produceWardLots,paths:produceWardPaths,walls:produceWardWalls,light:produceWardDaylight,clear:produceWardClearing},
  {id:'scroll',batch:50,name:'听汀别业',lots:scrollEstateLots,paths:scrollEstatePaths,walls:scrollEstateWalls,light:scrollEstateDaylight,clear:scrollEstateClearing},
  {id:'timber',batch:50,name:'西北车木市',lots:timberWardLots,paths:timberWardPaths,walls:timberWardWalls,light:timberWardDaylight,clear:timberWardClearing},
  {id:'ink',batch:51,name:'清荫扇园',lots:inkGardenLots,paths:inkGardenPaths,walls:inkGardenWalls,light:inkGardenDaylight,clear:inkGardenClearing},
  {id:'sericulture',batch:51,name:'桑园村',lots:sericultureLots,paths:sericulturePaths,walls:sericultureWalls,light:sericultureDaylight,clear:sericultureClearing},
  {id:'herb',batch:52,name:'金水河医市',lots:herbMarketLots,paths:herbMarketPaths,walls:herbMarketWalls,light:herbMarketDaylight,clear:herbMarketClearing},
  {id:'north-palace',batch:52,name:'拱宸门北苑',lots:northPalaceLots,paths:northPalacePaths,walls:northPalaceWalls,light:northPalaceDaylight,clear:northPalaceClearing},
  {id:'water-gate',batch:52,name:'东水门河街',lots:waterGateWardLots,paths:waterGateWardPaths,walls:waterGateWardWalls,light:waterGateWardDaylight,clear:waterGateWardClearing},
  {id:'fruit-hamlet',batch:53,name:'东郊果农村院',lots:fruitHamletLots,paths:fruitHamletPaths,walls:fruitHamletWalls,light:fruitHamletDaylight,clear:fruitHamletClearing},
  {id:'mixed-court',batch:54,name:'内城东南宅巷',lots:mixedCourtLots,paths:mixedCourtPaths,walls:mixedCourtWalls,light:mixedCourtDaylight,clear:mixedCourtClearing},
  {id:'academy',batch:55,name:'太学西院与书市',lots:academyWardLots,paths:academyWardPaths,walls:academyWardWalls,light:academyWardDaylight,clear:academyWardClearing},
  {id:'bridge-backstreet',batch:55,name:'虹桥西街与后市',lots:bridgeBackstreetLots,paths:bridgeBackstreetPaths,walls:bridgeBackstreetWalls,light:bridgeBackstreetDaylight,clear:bridgeBackstreetClearing},
  {id:'dye-street',batch:56,name:'西南染街与运销巷',lots:dyeStreetLots,paths:dyeStreetPaths,walls:dyeStreetWalls,light:dyeStreetDaylight,clear:dyeStreetClearing},
  {id:'fuel',batch:56,name:'东北炭场与粮行',lots:fuelWardLots,paths:fuelWardPaths,walls:fuelWardWalls,light:fuelWardDaylight,clear:fuelWardClearing},
  {id:'registry',batch:56,name:'西北签事府宅与园巷',lots:registryWardLots,paths:registryWardPaths,walls:registryWardWalls,light:registryWardDaylight,clear:registryWardClearing},
  {id:'south-passage',batch:58,name:'朱雀门内外南街与巷院',lots:southPassageLots,paths:southPassagePaths,walls:southPassageWalls,light:southPassageDaylight,clear:southPassageClearing},
  {id:'sutra-courts',batch:58,name:'大相国寺西廊与经市',lots:sutraCourtsLots,paths:sutraCourtsPaths,walls:sutraCourtsWalls,light:sutraCourtsDaylight,clear:sutraCourtsClearing},
  {id:'privy',batch:58,name:'内廷复道与西北园苑',lots:privyGardenLots,paths:privyGardenPaths,walls:privyGardenWalls,light:privyGardenDaylight,clear:privyGardenClearing},
  {id:'stone-courts',batch:59,name:'青石东巷与装车天井',lots:stoneCourtsLots,paths:stoneCourtsPaths,walls:stoneCourtsWalls,light:stoneCourtsDaylight,clear:stoneCourtsClearing},
  {id:'prefecture-ward',batch:60,name:'开封府官街与签押院',lots:prefectureWardLots,paths:prefectureWardPaths,walls:prefectureWardWalls,light:prefectureWardDaylight,clear:prefectureWardClearing},
  {id:'west-residences',batch:60,name:'金水西街与三桥住巷',lots:westResidencesLots,paths:westResidencesPaths,walls:westResidencesWalls,light:westResidencesDaylight,clear:westResidencesClearing},
  {id:'rainbow-south',batch:60,name:'虹桥南岸与鱼行货栈',lots:rainbowSouthLots,paths:rainbowSouthPaths,walls:rainbowSouthWalls,light:rainbowSouthDaylight,clear:rainbowSouthClearing},
  {id:'pagoda-quarter',batch:60,name:'开宝寺与铁塔香市',lots:pagodaQuarterLots,paths:pagodaQuarterPaths,walls:pagodaQuarterWalls,light:pagodaQuarterDaylight,clear:pagodaQuarterClearing},
  {id:'supply-ward',batch:61,name:'五丈河北城军衣粮场',lots:supplyWardLots,paths:supplyWardPaths,walls:supplyWardWalls,light:supplyWardDaylight,clear:supplyWardClearing},
  {id:'cai-quarters',batch:61,name:'蔡河两汊水市',lots:caiQuartersLots,paths:caiQuartersPaths,walls:caiQuartersWalls,light:caiQuartersDaylight,clear:caiQuartersClearing},
  {id:'brocade-homes',batch:61,name:'西城锦巷',lots:brocadeHomesLots,paths:brocadeHomesPaths,walls:brocadeHomesWalls,light:brocadeHomesDaylight,clear:brocadeHomesClearing},
  {id:'watch-stores',batch:61,name:'东墙巡铺与军料院',lots:watchStoresLots,paths:watchStoresPaths,walls:watchStoresWalls,light:watchStoresDaylight,clear:watchStoresClearing},
  {id:'wine-avenue',batch:61,name:'御街瓦肆酒楼',lots:wineAvenueLots,paths:wineAvenuePaths,walls:wineAvenueWalls,light:wineAvenueDaylight,clear:wineAvenueClearing},
  {id:'bamboo-ward',batch:61,name:'西南竹行与歇车院',lots:bambooWardLots,paths:bambooWardPaths,walls:bambooWardWalls,light:bambooWardDaylight,clear:bambooWardClearing},
  {id:'print-ward',batch:61,name:'繁塔外街与版刻书肆',lots:printWardLots,paths:printWardPaths,walls:printWardWalls,light:printWardDaylight,clear:printWardClearing},
  {id:'east-regalia',batch:62,name:'大内御府库与东序礼院',lots:eastRegaliaLots,paths:eastRegaliaPaths,walls:eastRegaliaWalls,light:eastRegaliaDaylight,clear:eastRegaliaClearing},
  {id:'banquet-ward',batch:62,name:'潘楼东街宴栈',lots:banquetWardLots,paths:banquetWardPaths,walls:banquetWardWalls,light:banquetWardDaylight,clear:banquetWardClearing},
  {id:'tow-exchange',batch:62,name:'东水门至虹桥南堤后巷',lots:towExchangeLots,paths:towExchangePaths,walls:towExchangeWalls,light:towExchangeDaylight,clear:towExchangeClearing},
  {id:'granary',batch:42,name:'五丈河转运仓',lots:granaryLots,paths:granaryPaths,walls:granaryWalls,light:granaryDaylight},
  {id:'sutra',batch:42,name:'寺市书院街',lots:sutraMarketLots,paths:sutraMarketPaths,walls:sutraMarketWalls,light:sutraMarketDaylight,clear:sutraMarketClearing},
  ...regionalCourts
]
// External addresses use their own manifest and do not enter the procedural
// prototype counts. Terrain, the city map and farm setbacks use both lists.
const precincts=[...districtCourts,
  {lots:[],paths:fruitGrovePaths,walls:[],clear:fruitGroveClearing},
  {lots:[...workshopPlots,...workshopWingsMap],paths:[...workshopPaths,...workshopWingsPaths,...workshopQuayPaths,...eastTowPaths],walls:[]},
  {lots:horseMarketFixtures,paths:[],walls:[],clear:horseMarketClearing}
]
export const districtLots=precincts.flatMap(c=>c.lots)
export const districtPaths=precincts.flatMap(c=>c.paths)
export const districtWalls=districtCourts.flatMap(c=>c.walls)
export function districtDaylight(field){
  for(const court of districtCourts)court.light?.(field)
  courtOpenings(field,caiQuartersLots,brocadeHomesLots,wineAvenueLots,printWardLots,banquetWardLots,towExchangeLots)
  workshopLight(field)
  workshopWingsDaylight(field)
}

// Called for individual grass and crop roots. Index the actual parcels
// and lane strips, never the entire rectangle between dispersed addresses.
const clearances=new Map()
const cell=v=>Math.floor(v/32)
const key=(i,j)=>i*2048+j
function reserve(item,x,z,w,d){
  for(let i=cell(x-w);i<=cell(x+w);i++)for(let j=cell(z-d);j<=cell(z+d);j++){
    const k=key(i,j)
    let list=clearances.get(k)
    if(!list)clearances.set(k,list=[])
    // A custom setback only needs one lookup per court per cell. Use
    // broad bounds including overhangs and let each plan test its detail.
    if(typeof item!=='function'||!list.includes(item))list.push(item)
  }
}
for(const {lots,paths,walls,clear} of precincts){
  for(const {x,z,w,d,side,yaw} of lots){
    const c=yaw==null?+(side%2!==1):Math.abs(Math.cos(yaw))
    const s=yaw==null?+(side%2===1):Math.abs(Math.sin(yaw))
    const hw=(c*w+s*d)/2,hd=(s*w+c*d)/2
    const margin=clear?5:1
    reserve(clear??{x,z,w:hw+1,d:hd+1},x,z,hw+margin,hd+margin)
  }
  for(const [x,z,a,b,width=.5] of [...paths,...walls]){
    const dx=a-x,dz=b-z,r=width/2+(clear?2:.6)
    const item=clear??{x,z,dx,dz,inv:1/(dx*dx+dz*dz||1),radius2:r*r}
    reserve(item,(x+a)/2,(z+b)/2,Math.abs(dx)/2+r,Math.abs(dz)/2+r)
  }
}
// World rectangles only. Leave the orchard tree lottery in courtPlan intact.
for(const [x,z,width,depth,pad] of [...eastGroveClear,...westGalleryClear]){
  const w=width/2+pad,d=depth/2+pad
  reserve({x,z,w,d},x,z,w,d)
}
export function courtClearing(x,z){
  if(fishClearing(x,z))return true
  if(guestClearing(x,z))return true
  if(lotusClearing(x,z))return true
  const local=clearances.get(key(cell(x),cell(z)))
  if(!local)return false
  for(const o of local){
    if(typeof o==='function'){
      if(o(x,z))return true
      continue
    }
    const u=x-o.x,v=z-o.z
    if(o.w){
      if(Math.abs(u)<o.w&&Math.abs(v)<o.d)return true
    }else{
      const t=Math.max(0,Math.min(1,(u*o.dx+v*o.dz)*o.inv))
      if((u-t*o.dx)**2+(v-t*o.dz)**2<o.radius2)return true
    }
  }
  return false
}
