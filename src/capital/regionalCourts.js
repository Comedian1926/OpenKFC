import {westCrossWardLots,westCrossWardPaths,westCrossWardWalls,westCrossWardWalks,westCrossWardDaylight,westCrossWardClearing} from './westCrossWardPlan.js'
import {southeastLinkLots,southeastLinkPaths,southeastLinkWalls,southeastLinkWalks,southeastLinkDaylight,southeastLinkClearing} from './southeastLinkPlan.js'
import {northwesternLanesLots,northwesternLanesPaths,northwesternLanesWalls,northwesternLanesWalks,northwesternLanesDaylight,northwesternLanesClearing} from './northwesternLanesPlan.js'
import {easternArteryLots,easternArteryPaths,easternArteryWalls,easternArteryWalks,easternArteryDaylight,easternArteryClearing} from './easternArteryPlan.js'
import {eastPalaceLanesLots,eastPalaceLanesPaths,eastPalaceLanesWalls,eastPalaceLanesWalks,eastPalaceLanesDaylight,eastPalaceLanesClearing} from './eastPalaceLanesPlan.js'
import {southCommonsLots,southCommonsPaths,southCommonsWalls,southCommonsWalks,southCommonsDaylight,southCommonsClearing} from './southCommonsPlan.js'
import {northAvenueLots,northAvenuePaths,northAvenueWalls,northAvenueWalks,northAvenueDaylight,northAvenueClearing} from './northAvenuePlan.js'
import {westernLinkLots,westernLinkPaths,westernLinkWalls,westernLinkWalks,westernLinkDaylight,westernLinkClearing} from './westernLinkPlan.js'
import {orchardRoadLots,orchardRoadPaths,orchardRoadWalls,orchardRoadWalks,orchardRoadDaylight,orchardRoadClearing} from './orchardRoadPlan.js'
import {innerEastStreetsLots,innerEastStreetsPaths,innerEastStreetsWalls,innerEastStreetsWalks,innerEastStreetsDaylight,innerEastStreetsClearing} from './innerEastStreetsPlan.js'
import {innerWestStreetsLots,innerWestStreetsPaths,innerWestStreetsWalls,innerWestStreetsWalks,innerWestStreetsDaylight,innerWestStreetsClearing} from './innerWestStreetsPlan.js'
import {northeastCrossLots,northeastCrossPaths,northeastCrossWalls,northeastCrossWalks,northeastCrossDaylight,northeastCrossClearing} from './northeastCrossPlan.js'
import {eastWardLinkLots,eastWardLinkPaths,eastWardLinkWalls,eastWardLinkWalks,eastWardLinkDaylight,eastWardLinkClearing} from './eastWardLinkPlan.js'
import {loomApproachLots,loomApproachPaths,loomApproachWalls,loomApproachWalks,loomApproachDaylight,loomApproachClearing} from './loomApproachPlan.js'
import {northGateApproachLots,northGateApproachPaths,northGateApproachWalls,northGateApproachWalks,northGateApproachDaylight,northGateApproachClearing} from './northGateApproachPlan.js'
import {fanGardenLanesLots,fanGardenLanesPaths,fanGardenLanesWalls,fanGardenLanesWalks,fanGardenLanesDaylight,fanGardenLanesClearing} from './fanGardenLanesPlan.js'
import {southernGateLanesLots,southernGateLanesPaths,southernGateLanesWalls,southernGateLanesWalks,southernGateLanesDaylight,southernGateLanesClearing} from './southernGateLanesPlan.js'

// Keep the ground, map, guide and light openings on the same addresses.
// This table is also read by paged terrain, so it imports no scene builders.
function street(id,name,lots,paths,walls,walks,light,clear){
  return {id,batch:65,name,lots,paths,walls,walks,light,clear}
}
export const regionalCourts=[
  street('west-cross-ward','内城西南横街与绣院',
    westCrossWardLots,westCrossWardPaths,westCrossWardWalls,westCrossWardWalks,westCrossWardDaylight,westCrossWardClearing),
  street('southeast-link','东南横街与菜市里巷',
    southeastLinkLots,southeastLinkPaths,southeastLinkWalls,southeastLinkWalks,southeastLinkDaylight,southeastLinkClearing),
  street('northwestern-lanes','西北车木街与粮运巷',
    northwesternLanesLots,northwesternLanesPaths,northwesternLanesWalls,northwesternLanesWalks,northwesternLanesDaylight,northwesternLanesClearing),
  street('eastern-artery','曹门街与宋门街',
    easternArteryLots,easternArteryPaths,easternArteryWalls,easternArteryWalks,easternArteryDaylight,easternArteryClearing),
  street('east-palace-lanes','东华门外官街住坊',
    eastPalaceLanesLots,eastPalaceLanesPaths,eastPalaceLanesWalls,eastPalaceLanesWalks,eastPalaceLanesDaylight,eastPalaceLanesClearing),
  street('south-commons','戴楼至蔡河西街',
    southCommonsLots,southCommonsPaths,southCommonsWalls,southCommonsWalks,southCommonsDaylight,southCommonsClearing),
  street('north-avenue','新旧封丘门间民巷',
    northAvenueLots,northAvenuePaths,northAvenueWalls,northAvenueWalks,northAvenueDaylight,northAvenueClearing),
  street('western-link','金水西桥北街与磨坊里',
    westernLinkLots,westernLinkPaths,westernLinkWalls,westernLinkWalks,westernLinkDaylight,westernLinkClearing),
  street('orchard-road','虹桥南街至东郊果园',
    orchardRoadLots,orchardRoadPaths,orchardRoadWalls,orchardRoadWalks,orchardRoadDaylight,orchardRoadClearing),
  street('inner-east-streets','内城东部横街与青石市背巷',
    innerEastStreetsLots,innerEastStreetsPaths,innerEastStreetsWalls,innerEastStreetsWalks,innerEastStreetsDaylight,innerEastStreetsClearing),
  street('inner-west-streets','西斜街与医市水巷',
    innerWestStreetsLots,innerWestStreetsPaths,innerWestStreetsWalls,innerWestStreetsWalks,innerWestStreetsDaylight,innerWestStreetsClearing),
  street('northeast-cross','东北横街转粮巷',
    northeastCrossLots,northeastCrossPaths,northeastCrossWalls,northeastCrossWalks,northeastCrossDaylight,northeastCrossClearing),
  street('east-ward-link','东城里坊南巷',
    eastWardLinkLots,eastWardLinkPaths,eastWardLinkWalls,eastWardLinkWalks,eastWardLinkDaylight,eastWardLinkClearing),
  street('loom-approach','汴河南街与织坊夹巷',
    loomApproachLots,loomApproachPaths,loomApproachWalls,loomApproachWalks,loomApproachDaylight,loomApproachClearing),
  street('north-gate-approach','卫州门内粮巷',
    northGateApproachLots,northGateApproachPaths,northGateApproachWalls,northGateApproachWalks,northGateApproachDaylight,northGateApproachClearing),
  street('fan-garden-lanes','清荫扇园北巷',
    fanGardenLanesLots,fanGardenLanesPaths,fanGardenLanesWalls,fanGardenLanesWalks,fanGardenLanesDaylight,fanGardenLanesClearing),
  street('southern-gate-lanes','东南外城门内南巷',
    southernGateLanesLots,southernGateLanesPaths,southernGateLanesWalls,southernGateLanesWalks,southernGateLanesDaylight,southernGateLanesClearing)
]
export const regionalWalks=regionalCourts.flatMap(c=>c.walks)
