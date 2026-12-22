import {facing,yawOf} from './bearing.js'
import {banquetVisits} from './banquetWardVisits.js'

// Inferred service courts off the existing Panlou street. Coordinates are
// metres, +Z towards the principal door in the local frame. The last field
// lists the occupied bays from ground to ridge, one pair per storey.
export const banquetWardLots=[],banquetWardPaths=[],banquetWardWalls=[]
export function banquetPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
function house(key,name,x,z,side,w,d,rise,hip,frame,facades,contents){
  const [front,rear,...upper]=facades.split(' '),rooms=contents.split('/').map(s=>s.split(' '))
  const levels=rooms.length,deck=rooms.map((_,i)=>.16+i*3.2),bays=front.length
  const pitch=bays===1?w:Math.max(w/bays,2.68),grid=[-w/2]
  for(let j=0;j<bays;j++)grid.push(grid[j]+(j===(bays-1)/2?pitch:(w-pitch)/(bays-1)))
  const through=rear.includes('D'),transverse=levels>1&&!through&&d<7.5
  const formal=frame==='loft'||frame==='gate',balcony=frame==='terrace'
  const h=deck.at(-1)+(formal?4.13:balcony?3.84:frame==='kitchen'?4.22:3.69)
  const over=formal?.81:balcony?.74:.58
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*(formal?.96:.68),
    tint:formal?0x486066:balcony?0x536869:hip?0x75796e:0x877766}
  if(!hip)Object.assign(roof,{gable:frame==='kitchen'?'brick':'loft',local:true,lined:true})
  if(formal||balcony)Object.assign(roof,{bell:true,sweep:.26})
  const prototype=['banquet',frame,front,rear,...upper,transverse?'cross':'long'].join('/')
  banquetWardLots.push({id:'banquet-ward/'+key,key,use:key,name,x,z,side,yaw:yawOf({side}),w,d,
    h,rise,grid,pitch,bays,deck,levels,roof,over,front,rear,upper,frame,prototype,formal,
    balcony,rooms,through,transverse})
}

// Start at the back of the old silk market. Leave the west walk to the
// theatre and the frontage of the existing south-facing inn untouched.
house('bill','北巷·写席单铺',127,-144,2,8.3,4.4,1.91,0,'shop','CDW BWW','bill samples')
house('fruit','糖渍果子亭',105.5,-106,2,10.3,3.08,1.36,.32,'porch','OCDOR RWBWR','fruit bench')
house('basket','洗篮廊',187.3,-103.1,2,4.68,8.06,2.36,.64,'gallery','D D','wash basket')
house('water','凉水铺',202.55,-105.35,2,4.64,4.52,1.79,.88,'shop','D W','cool')
house('flour','汤饼案',217.05,-99.05,2,6.53,5,2.1,0,'kitchen','CDO BWB','knead pot')
house('chill','北拐·藏冰阁',215.16,-146.55,1,5.79,8.28,2.57,.53,'loft','WDB BWB RWR','cool/fruit')

// Along the old north-south crossing the narrow rooms turn their ridges
// across the kitchen alley. A second door opens to the slicing bench.
house('oil','榨油坊',235.5,-163.77,3,9.64,4.65,1.93,0,'shop','WDC BBB WRB','jars/bill')
house('fire','柴火棚',235.1,-153.57,3,5.7,3.42,1.6,.21,'porch','ODO BDB','logs jars')
house('slice','细切间',245,-153.57,3,3.42,8.8,2.25,.26,'kitchen','D W','slice wash')
house('steam','蒸作',235.05,-144.65,3,8.1,3.34,1.88,0,'kitchen','ODC WBW','steam knead')
house('sauce','酱瓮行',235.55,-133.64,3,8.46,4.42,2,.49,'shop','WDC BWW','jars bowl')
house('lamp','候席灯屋',235.27,-124.37,3,6.3,3.56,1.91,.68,'gallery','RDO WWR','lamps bench')

// Two facing ranges with uneven roof lines. Closed backs take a cross
// stair. Through houses keep the serving route next to the long flight.
house('tea','团茶楼',237.54,-102.02,2,7.87,8.86,2.85,.83,'loft','ODW WDW WRW RWR','whisk/tea/feast')
house('cloth','收帕廊',246.75,-103.43,2,6.46,6.7,1.74,.18,'gallery','RDC WDW','basket cloth')
house('wine','街口温酒楼',254.72,-123.48,0,9.37,5.92,2.32,.47,'loft','WDC BWB WRR','pot/feast')
house('tray','送盘棚',265.78,-123.5,0,8.61,5.88,2.19,.09,'porch','CDR WDO','tray bowl')
house('reed','竹罩作',265.72,-103.38,2,8,7.73,2.61,0,'shop','WDC WDB RWW','basket/cloth')
house('view','临街挑台宴阁',278.14,-102.57,2,12.76,8.03,2.96,.86,'terrace','WODOC BWBWB WRRRW WRORW','bill/feast/tea')
house('fan','绢扇行',275.45,-123.6,0,6.96,5.81,2.22,.53,'shop','CDW WBB','cloth bill')
house('arch','出菜门楼',284.82,-124.19,0,7.55,6.31,2.27,.26,'gate','ODR BDB','tray lamps')
house('jug','提壶摊',294.8,-105.35,2,10.18,4.62,1.76,.23,'porch','RODCO RWBWR','jars cool')

// Back kitchens between the old walled court and the pagoda quarter.
house('wok','煎炒灶房',281,-150.54,1,8.22,6.51,2.33,0,'kitchen','ODW WBW','wok slice')
house('salt','腌藏库',290.37,-158.18,0,6.74,5.36,1.85,.16,'shop','BDW WBW','jars logs')
house('fish','鱼脍楼',301.5,-157.92,0,10.1,5.58,2.6,.46,'home','CDO WWW RWW','slice/feast')
house('rice','炊饭间',313.58,-158.06,0,10,5.28,2.32,0,'kitchen','WDC BWB','steam pot')
house('rinse','传菜廊',311.35,-149.88,2,12.8,3.11,1.7,.43,'gallery','RODOR BWDWB','wash tray')
house('store','南巷·贮炭库',296.58,-81.52,2,10.25,5.74,1.51,0,'shop','BDO BBB','logs basket')

// A gate, paired side buildings and a three-storey guest house.
house('register','栈门账房',330.29,-95.81,2,8.84,4.73,2.16,.56,'gate','WDC WDW','bill lamps')
house('bath','浴汤廊',330.29,-88.95,2,8.99,4.19,1.78,.14,'gallery','RDO BDO','wash cloth')
house('keys','寄物阁',342.49,-84.05,3,6.83,10.92,2.76,.58,'home','BDW BWW WWR','chest/bed')
house('linen','晾衣棚',318.47,-78.4,1,3.89,7.01,1.88,.12,'porch','D R','cloth basket')
house('rest','枕席客楼',329.41,-71.76,2,11.29,8.21,3.05,.72,'terrace','WWDWW BWBWB RWWWR WRORW','tea/bed/bed')
house('porter','歇担铺',366.77,-99.53,2,6.68,6.22,2.13,.47,'porch','ODC RDR','bench cool')
house('wash','涤盏坊',370,-90.14,2,12.03,6.42,2.47,0,'kitchen','OCDWO BWBBW','wash bowl')

// The old west wall has two openings. The first leads into the service
// court. The second stays accessible from the rock garden's north path.
house('pass','松石院·穿堂厨',359.04,-128.14,0,5.36,10.31,2.61,.33,'kitchen','D D','wok steam')
house('soup','分羹阁',360,-140.14,1,8.42,6.85,2.13,.23,'home','ODC BWW WRW','bowl/tea')
house('lyre','迎宾夹楼',371.33,-138.56,2,10.87,5.55,2.47,.62,'loft','WDW WBB RRR','lamps/feast')
house('screen','松石院·过厅',367.2,-148.47,0,12.31,4.12,2.15,.42,'gallery','WODOW RODOR','tea tray')
house('flame','西厢小灶',358.93,-156.82,1,7.86,4.69,2.26,0,'kitchen','CDW BWB','pot steam')
house('pavilion','东厢赏石榭',375.97,-156.43,3,7.42,5.26,2.62,.98,'porch','RDR WWW','bench whisk')
house('peak','松石正楼',363.8,-167.96,0,11.86,7.73,3.46,.84,'terrace','WODOW WWBWW RWWWR RRORR','feast/feast/tea')

// Freestanding objects occupy their own rows so the plan, silhouettes,
// physical footprints and street views agree even beyond furniture LOD.
export const courtPieces=[
  ['stone',368.84,-156.51,3.26,3.05,3.34],
  ['gate',330.29,-85.7,2.76,.54,3.03],
  ['gate',359.04,-121.63,2.86,.54,3.03],
  ['well',326.8,-82.93,1.59,1.59,2.52],
  ['light',232.96,-139.13,.86,.86,3.15],
  ['light',361.43,-120.45,.86,.86,3.15],
  ['light',359.75,-147.18,.86,.86,3.15],
  ['light',375,-145.87,.86,.86,3.15]
].map(([kind,x,z,w,d,h])=>({id:'banquet-ward/'+kind+'/'+x+'/'+z,kind,x,z,w,d,h,side:0,yaw:0}))

function line(width,x,z,a,b){
  const l=[x,z,a,b]
  l.id='banquet-ward/'+(width?'lane':'wall')+'/'+l.join('/')
  l.side=x===a?1:0
  if(width){
    l.push(width)
    banquetWardPaths.push(l)
  }else banquetWardWalls.push(l)
}
// Keep the existing street bed. Pave only dry cuts between the kerb,
// thresholds and court turns. Leave the service gaps in the cross walls.
for(const [x,z,a,b,width=1.64] of [
  [187.3,-108.7,187.3,-107.22],[215,-108.68,215,-103.13],
  [221.27,-146.5,219.95,-146.5],[237,-153.57,240.53,-153.57],
  [237.54,-108.7,237.54,-106.57],[246.75,-108.7,246.75,-106.88],
  [265.78,-119.55,265.78,-120.46],[265.78,-126.54,265.78,-134.8],
  [284.82,-119.55,284.82,-120.94],[284.82,-127.49,284.82,-128.54],
  [284.82,-128.54,287.97,-128.54,1.28],[287.97,-128.54,287.97,-144.4],[287.97,-144.4,285.24,-144.4],[285.24,-144.4,285.24,-153.78,1.19],
  [284.34,-150.54,285.24,-150.54],[285.24,-153.78,317.9,-153.78],
  [290.37,-153.78,290.37,-155.4],
  [294.8,-108.7,294.8,-107.77],[288.68,-102,288.68,-86.62],
  [330.29,-99.4,330.29,-98.27],[330.29,-93.34,330.29,-91.14],
  [330.29,-86.74,330.29,-82.85],[330.29,-82.85,336.16,-82.85],
  [330.29,-82.85,330.29,-79.65],[330.29,-79.65,323.34,-79.65],[329.41,-79.65,329.41,-76],
  [366.77,-96.34,366.77,-94.58],[366.77,-94.58,370,-94.58],
  [359.04,-119.55,359.04,-122.88],[359.04,-133.4,359.04,-135.02],
  [359.04,-135.02,364.87,-135.02,1.06],[364.87,-135.02,364.87,-144.02,1.26],
  [364.87,-144.02,371.33,-144.02],[371.33,-144.02,371.33,-141.45],
  [367.2,-144.02,367.2,-146.28],[367.2,-151.22,367.2,-152.96],
  [363.8,-152.96,371.65,-152.96],[363.8,-152.96,363.8,-163.93],
  [361.4,-156.82,363.8,-156.82],[371.65,-152.96,371.65,-159.46],
  [371.65,-156.43,373.23,-156.43],[371.65,-159.46,363.8,-159.46]
])line(width,x,z,a,b)
for(const [x,z,a,b] of [
  [238.03,-151.57,239.5,-151.57],[250.76,-155.12,250.76,-151.73],
  [293.68,-152.08,302.93,-152.08],[293.36,-148.1,299.8,-148.1],
  [324.24,-91.9,324.24,-84.02],[336.08,-97.93,336.08,-89.2],
  [325.18,-85.7,328.7,-85.7],[331.91,-85.7,334.93,-85.7],
  [337.25,-79.34,346.96,-79.34],[322.39,-75.39,322.39,-67.1],
  [356.12,-121.63,357.41,-121.63],[360.67,-121.63,362.2,-121.63],
  [372.39,-143.61,379.44,-143.61],
  [378.69,-142.91,378.69,-135.23],[356.13,-151.32,359.68,-151.32],
  [374.48,-151.32,378.64,-151.32],[373.36,-161.72,378.5,-161.72],
  [355.89,-162.18,355.89,-171.24]
])line(0,x,z,a,b)

export function banquetWardDaylight(field){
  for(const l of banquetWardLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...banquetPoint(l,0,t*l.d/2),c*t,s*t,l.pitch-.46,-l.w/2,l.w/2)
  }
}

const bounds=banquetWardLots.map(l=>[l.x,l.z,(l.side%2?l.roof.hd:l.roof.hw)+.46,
  (l.side%2?l.roof.hw:l.roof.hd)+.46])
for(const {x,z,w,d} of courtPieces)bounds.push([x,z,w/2+.36,d/2+.36])
for(const [x,z,a,b,w=.64] of [...banquetWardPaths,...banquetWardWalls])
  bounds.push([(x+a)/2,(z+b)/2,(Math.abs(x-a)+w)/2+.35,(Math.abs(z-b)+w)/2+.35])
export function banquetWardClearing(x,z){
  if(x<95||x>385||z< -178||z> -60)return false
  for(const [a,b,w,d] of bounds)if(Math.abs(x-a)<w&&Math.abs(z-b)<d)return true
  return false
}
export const banquetWardWalks=banquetVisits(banquetWardLots,banquetPoint)
