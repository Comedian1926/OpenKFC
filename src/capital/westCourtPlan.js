import {courtOffset} from './scale.js'

// Fictional north-facing book court between the west rampart and Baowen.
// Face widths are local. The two workshops face each other across the yard.
const axis=-262.5
export const westCourtLots=[
  ['archive','西苑仪书阁',axis,-634.5,28.8,16.4,9,2,1.44],
  ['gate','仪书门廊',axis,-665.5,20,5,5,2,.36],
  ['binding','西苑装潢房',axis-11.75,-653.5,10.8,6.4,3,1,.54],
  ['collation','西苑校书房',axis+11.75,-653.5,10.8,6.4,3,3,.54]
].map(([use,name,x,z,w,d,bays,side,h])=>({id:'west/'+use,name,x,z,w,d,bays,side,h,use}))

// Stop each strip at the foot of the stone flight. The drive passes west
// of the orchard tree at (-254.26,-674.86) without changing its reserve.
const [hall,gate,wing]=westCourtLots
const reach=lot=>lot.d/2+.5+.38*(Math.round(lot.h/.18)-1)
const north=gate.z-reach(gate),south=gate.z+reach(gate),foot=hall.z-reach(hall)
export const westCourtPaths=[
  [axis,(-686+north)/2,5.2,north+686],
  [axis,(south+foot)/2,5.2,foot-south],
  [axis,wing.z,2*(axis-wing.x-reach(wing)),3.2]
]

// Approach from the orchard road, visit the two facing benches, then go up
// the west flight, around the book cabinet and back down the east flight.
export const westCourtWalk=[
  [-236,-686,axis,-665,.19],[axis,-686,axis,-635,.28],
  [axis,-671,axis,-635,.32],[axis,-665.5,axis,-635,.15],
  [axis,-658,axis,-635,.44,0,.67],[axis,-653.5,-274,-654,.12],
  [-274,-653.5,-277,-654,-.19,0,.65],[axis,-653.5,-251,-654,.08],
  [-251,-653.5,-248,-654,-.17,0,.65],[axis,-653.5,axis,-635,.38],
  [axis,-642,axis,-634,.18],[axis,-641.45,-268.9,-635,.18],
  [-268.9,-641.45,-268.9,-630,.44],[-268.9,-629.5,axis,-635,.11],
  [axis,-629.5,axis,-635,.08,0,.86],[-259,-629.5,axis,-635,.05],
  [-259,-638.6,axis,-635,.09,0,.73],[axis,-639,axis,-686,-.12],[axis,-640.5,axis,-686,-.21,0,.93],
  [axis,-639,-256,-629,.04],[-259,-638.6,-256,-629,.08],[-259,-629.5,-256,-635,.01],
  [-256.1,-629.5,-256.1,-642,-.34],[-256.1,-641.45,axis,-635,-.08],
  [axis,-641.45,axis,-635,.08],[axis,-634,axis,-628,.12,0,.85],
  [axis,-641,axis,-665,.05],[axis,-653.5,axis,-635,.48,0,.91]
].map(([x,z,a,b,...pose])=>[x,z+courtOffset,a,b+courtOffset,...pose])
