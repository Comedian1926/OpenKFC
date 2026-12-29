import {cornerWatches} from './capital/cornerPlan.js'
import {onGateBridge} from './capital/moatPlan.js'
import {countryVillages} from './capital/roadVillages.js'
import {lakeLoop,lakeGround} from './capital/jinmingPlan.js'
import {immortalHeight} from './capital/immortalBridge.js'
import {marketEntry,onMarket} from './capital/stoneMarketPlan.js'
import {rainbow} from './capital/bridgeMarket.js'
import {courtDistrict} from './capital/courtPlan.js'
import {imperialOpenings} from './capital/imperialGate.js'
// All positions are in metres. North points toward -Z, the Bian River runs east.
export const BANK=14
import {bridges,surveyCircuit,circuit,palace,contains,portals} from './capital/plan.js'
export {bridges}
export const deckY=(bridge,z)=>bridge.rise*Math.max(0,1-((z-bridge.z)/bridge.run)**2)
export const nearBridge=(x,z)=>bridges.find(b=>Math.abs(x-b.x)<b.width/2-.36&&Math.abs(z-b.z)<b.run)
const gate=name=>portals.find(p=>p.name===name)
const xuande=gate('宣德门')
const xuandeOpenings=imperialOpenings(xuande.w)
const xuandeEndBays=[xuandeOpenings[0],xuandeOpenings.at(-1)]
const south=gate('南薰门').z,west=gate('顺天门').x
export const destinations=[
  {name:'听雨楼',desc:'南岸望汴',x:-32,z:18.5,yaw:Math.PI/2,pitch:-.12,marker:[-32,29.5]},
  {name:'州桥',desc:'御街汴水',x:0,z:8,yaw:-.233,pitch:-.036},
  {name:'樊楼',desc:'灯火酒肆',x:-20,z:-17.5,yaw:0,pitch:.154},
  {name:'州桥夜市',desc:'百味人间',x:15,z:19.3,yaw:1.53,pitch:-.06},
  {name:'御街',desc:'十里长街',x:0,z:-32,yaw:0,pitch:-.04},
  {name:'开封府',desc:'府衙前庭',x:-63,z:-43,yaw:0,pitch:.191},
  {name:'相国寺',desc:'浮图听钟',x:47,z:-21.3,yaw:0,pitch:.267},
  {name:'宣德门',desc:'城楼远眺',x:0,z:gate("宣德门").z,yaw:Math.PI,pitch:-.18,roof:true},
  {name:'南门大街',desc:'重阳秋市',x:-2.7,z:47.7,yaw:-1.065,pitch:.203},
  {name:'大庆殿',desc:'皇城外朝',x:0,z:gate("宣德门").z-168,yaw:0,pitch:.204},
  {name:'开宝寺',desc:'铁塔凌云',x:147,z:-173,yaw:.51,pitch:.48},
  {name:'金明池',desc:'水心殿阁',x:-4000,z:10,marker:[-4000,-28],yaw:0,pitch:.071},
  {name:'东埠桥',desc:'内城东埠',x:316,z:208,yaw:-.47,pitch:-.16},
  {name:'南薰门',desc:'城南驿道',x:0,z:south+41,marker:[0,south],yaw:0,pitch:.15},
  {name:'繁塔',desc:'城东梵影',x:181,z:189,yaw:-.69,pitch:.32},
  {name:'五丈河',desc:'城北漕运',x:34,z:-272,yaw:-1.18,pitch:-.09},
  {name:'顺天门',desc:'西郊望城',x:west-37,z:19,marker:[west,19],yaw:Math.PI/2,pitch:.18},
  {name:'南郊',desc:'平畴远岫',x:0,z:south+165,yaw:-2.31,pitch:.042},
  {name:'潘楼',desc:'潘楼街',x:82,z:-117,yaw:0,pitch:.34},
  {name:'陈桥门',desc:'东北城垣',x:1100,z:gate("陈桥门").z+43,yaw:0,pitch:.19},
  {name:'新宋门',desc:'东城驿路',x:gate("新宋门").x-37,z:-19,yaw:Math.PI/2,pitch:.15},
  {name:'朱雀门',desc:'南御街',x:0,z:gate("朱雀门").z+34,yaw:0,pitch:.19},
  {name:'北厢',desc:'北城坊巷',x:-900,z:-2730,yaw:.32,pitch:.06},
  {name:'东厢',desc:'东城坊巷',x:2200,z:1900,yaw:-.12,pitch:.05},
  {name:'西厢',desc:'西城坊巷',x:-2180,z:-1250,yaw:-.2,pitch:.07},
  {name:'虹桥',desc:'东水门外',x:rainbow.x,z:rainbow.z+32,marker:[rainbow.x,rainbow.z],yaw:-.08,pitch:.085},
  marketEntry,
  {name:'潘府',desc:'太学街·宅院',x:-182.55,z:50.7,yaw:Math.PI,pitch:.14,marker:[-182.55,58.7]},
  {name:'太学公井',desc:'街口辘轳井',x:-164,z:52,yaw:2.86,pitch:.02,marker:[-162,59.45]},
  {name:'望火楼',desc:'坊巷防火',x:-195,z:58,yaw:-.59,pitch:.35,marker:[-204.3,44]},
  {name:'新封丘门大街',desc:'军营与铺席',x:369,z:-4224,yaw:Math.PI,pitch:.12,marker:[369,-4211]},
  {name:'熟药惠民南局',desc:'太学南横街',x:-190.7,z:86.6,yaw:2.21,pitch:.12,marker:[-184.7,91.75]},
  {name:'上清宫',desc:'新宋门里街北',x:3315.7,z:-18,yaw:0,pitch:.22,marker:[3315.7,-27.3]},
  {name:'刘廉访宅',desc:'太学以北·树庭',x:-195,z:42,yaw:Math.PI/2,pitch:.15,marker:[-189.25,42]},
  {name:'看街亭',desc:'东横街·临街观骑',x:39,z:151,yaw:Math.PI,pitch:.163,marker:[39,162.4]},
  {name:'邓枢密宅',desc:'西街·听琴堂',x:-195,z:32,yaw:-Math.PI/2,pitch:.12,marker:[-201.1,32]},
  {name:'纸画铺',desc:'新封丘门大街·东铺',x:371.84,z:-4182.928,yaw:1.586,pitch:.025,marker:[381.39,-4182.78]},
  {name:'州桥画肆',desc:'州桥西街·展卷',x:-54.91,z:23.3,yaw:Math.PI,pitch:-.03,marker:[-56,27]},
  {name:'州桥装褙铺',desc:'州桥西街·托纸',x:-15.9225,z:22.7,yaw:Math.PI,pitch:-.03,marker:[-17,26.36]},
  {name:'寺市笔墨铺',desc:'相国寺市·试墨',x:28.81,z:-23.5,yaw:0,pitch:-.03,marker:[28,-26.76]},
  {name:'寺市书画铺',desc:'相国寺市·阅画',x:55.57,z:-24.42,yaw:0,pitch:-.03,marker:[57,-27.68]},
  {name:'州桥羹酒肆',desc:'州桥西街·热羹',x:-54.248,z:-24.4,yaw:0,pitch:-.04,marker:[-55,-27.7]},
  {name:'州桥酿酒肆',desc:'州桥西街·单酿',x:-72.081,z:-23.5,yaw:0,pitch:-.04,marker:[-71,-26.8]},
  {name:'州桥果子行',desc:'州桥西街·称果',x:-69.945,z:23.2,yaw:Math.PI,pitch:-.04,marker:[-69,26.66]},
  {name:'寺市素茶铺',desc:'相国寺市·煎茶',x:29.4265,z:-48.75,yaw:0,pitch:-.04,marker:[28.2,-52]},
  {name:'寺市花绢铺',desc:'相国寺市·裁量',x:66.1215,z:-45.85,yaw:0,pitch:-.04,marker:[67,-49.1]},
  {name:'松月茶寮',desc:'州桥北岸 · 画屏后登楼',x:-41,z:-23.5,yaw:0,pitch:.13,marker:[-41,-34]},
  {name:'听雨楼正门',desc:'州桥南岸 · 临河茶楼',x:-32,z:21.6,yaw:Math.PI,pitch:.12,marker:[-32,24.5]},
]
// 潘楼东的南北路按 surveyRoads 取宽，两端扣除横街各自的半幅。
// wards.js 写入的占地已随朝向换算，d 是铺面在南北方向的跨度。
export function pharmacyStreetRange(structures){
  const axis=93,north=-211+6/2,south=-151-8/2
  const shops=structures.filter(({x,z,frontage:f})=>
    z>north&&z<south&&f?.ward==='马行街'&&
    (x>73&&x<axis&&f.trade==='香藥'||x>axis&&x<122&&f.trade==='藥鋪'))
  if(!shops.some(b=>b.x<axis)||!shops.some(b=>b.x>axis))return null
  return {
    x:axis,halfWidth:9/2,
    north:Math.max(north,Math.min(...shops.map(b=>b.z-b.d/2))),
    south:Math.min(south,Math.max(...shops.map(b=>b.z+b.d/2)))
  }
}
// 只有当前步行者的实际落点可以细分桥面地名。
let playerOnDeck
export function bindDistrictFooting(query){playerOnDeck=query}

export const district=(x,z,pharmacyStreet=null,atGrade=true)=>{
  if(Math.abs(x+32)<2&&z>20.5&&z<24.5)return '听雨楼正门'
  if(Math.abs(x-28.2)<9&&z> -61&&z< -48.5)return '寺市素茶铺'
  if(Math.abs(x-67)<9&&z> -58.1&&z< -45.6)return '寺市花绢铺'
  if(Math.abs(x+55)<4.5&&z> -35.7&&z< -24)return '州桥羹酒肆'
  if(Math.abs(x+71)<4.5&&z> -34.8&&z< -23)return '州桥酿酒肆'
  if(Math.abs(x+69)<4.5&&z>23&&z<34.66)return '州桥果子行'
  if(Math.abs(x-28)<4.5&&z> -34.76&&z< -23)return '寺市笔墨铺'
  if(Math.abs(x-57)<5&&z> -35.68&&z< -24)return '寺市书画铺'
  if(Math.abs(x+56)<4.5&&z>22.9&&z<35)return '州桥画肆'
  if(Math.abs(x+17)<4.5&&z>22.3&&z<34.4)return '州桥装褙铺'
  if(x>=-232.7&&x<=-195&&z>=24.7&&(z<37.8||x< -209.3&&z<=47.5))return "邓枢密宅"
  if(Math.abs(x-39)<5.4&&z>=150&&z<166.3)return "看街亭"
  if((x>=-191&&x<=-177.8&&z>=24.8&&z<=48.2)||(x>=-195&&x< -191&&Math.abs(z-42)<2.4))return '刘廉访宅'
  if(Math.abs(x+182.55)<7.6&&z>=49&&z<85)return '潘府'
  if(Math.abs(x+162)<6&&z>=50&&z<64)return '太学公井'
  if(x>=-209&&x<=-194&&z>=39&&z<=58)return '望火楼'
  if(x>=-191&&x<=-178&&z>=85&&z<=95)return '熟药惠民南局'
  if(x>=371&&x<385&&Math.abs(z+4182.78)<5)return '纸画铺'
  if(Math.abs(x-369)<34&&Math.abs(z+4211)<70){
    // fengqiu.js 的两座营门沿街宽 9 米、东西进深 7 米。东西仅指游戏中的街侧。
    if(Math.abs(x-355.97)<3.5&&Math.abs(z+4210.71)<4.5)return '新封丘门大街西营'
    if(Math.abs(x-382.38)<3.5&&Math.abs(z+4211.59)<4.5)return '新封丘门大街东营'
    return '新封丘门大街'
  }
  if(Math.abs(x-3315.7)<10&&z>=-53&&z<=-23||Math.abs(x-3315.7)<3&&z> -23&&z<=-17)return '上清宫'
  if(x>896&&x<948&&z>1610&&z<1676&&(z>=1629||x>=925))return '南城明德书院'
  if(x>=-289.4&&x<=-262&&z>=-165&&z<=-110)return '西街踏歌瓦舍'
  if(x>=-576&&x<=-529.6&&z>=-459.5&&z<=-414)return '西坊折巷双院'
  if(x>=-466.7&&x<=-410&&z>=-459.5&&(z<=-431.6||x>=-445.2&&x<=-424.25&&z<=-418.5))return '西坊长院'
  if(x>=-286&&x<=-256.4&&z>=-254&&z<=-178)return '金水河施药院'
  if(x>=223&&x<=312&&z>=250&&z<=278)return '灯市南巷'
  if(x>=249&&x<=312&&z>=220&&z<=236||x>=278&&x<=312&&z>236&&z<250)return '南城灯市'
  if(onMarket(x,z,4))return marketEntry.name
  if(Math.abs(x-316)<15&&Math.abs(z-199)<20)return '东埠桥'
  if(x>=321&&x<383&&z>=153&&z<183)return '东埠北客街'
  if(x>=343&&x<=365&&z>=239&&z<=253)return '东埠绞车粮楼'
  if(x>=321&&x<398&&z>=217+Math.max(0,x-343)*.54&&z<=(x>343?263:278))return '东埠南货街'
  if(Math.abs(x-rainbow.x)<43&&Math.abs(z-rainbow.z)<55)return '虹桥'
  if(Math.abs(x-rainbow.x)<169&&Math.abs(z-rainbow.z)<53)return x<rainbow.x?'虹桥西埠':'虹桥东栈'
  if(z>=199&&z<=257&&Math.abs(x)>9&&x>=-136&&x<=109)return x<0?'南御街西市':'南御街东市'
  if(z>=-232&&z<=-215&&x>=-71&&x<=87&&Math.abs(x)>8)return '御街北横市'
  if(z>=-191&&z<=-176&&x>8&&x<63)return '潘楼西街'
  if(x< -4680&&x> -4835&&z<44&&z> -181)return '西郊渡口'
  if(x< -3750&&x> -4330&&z<20&&z> -68&&
    (Math.abs(x+4000)<31&&Math.abs(z+28)<43||contains(lakeLoop,x,z)||lakeGround(x,z))){
    // 桥轴与棂星门、旧岛共线。门础内缘只作横向初筛。
    const axisX=-4000
    if(Math.abs(x-axisX)<3.55-.60/2){
      // 游戏落脚点向北16米为桥心，三虹共用连续纵断面。
      const level=immortalHeight(z+6)
      if(level>0&&playerOnDeck?.(x,z,axisX,level))return '金明池·仙桥'
    }
    return '金明池'
  }
  // 琼林苑楼心在金明池落点东4米、南43米。按既有20×12米楼身判名，含抬高的北门槛和楼板。
  if(Math.abs(x+3996)<=10&&Math.abs(z-53)<=6)return '琼林苑'
  if(z<=-97&&z> -137&&x>12&&x<73)return '相国寺北书市'
  if(z<=-97&&z> -137&&x< -12&&x> -73)return '樊楼北行'
  if(z<=-137&&z> -177&&x< -12&&x> -73)return '潘楼西勾栏'
  if(z<=-137&&z> -175&&x>28&&x<73)return '潘楼东曲'
  for(const p of portals)if(!p.water&&["南薰门","顺天门","陈桥门","新宋门","朱雀门"].includes(p.name)&&Math.hypot(x-p.x,z-p.z)<48){
    // 南薰门区包含整座官桥。沿用通行系统的桥面边界，含两端搭岸的铺面。
    if(p.name==='南薰门'&&atGrade&&onGateBridge(x,z))return '南薰门外·跨护龙河'
    return p.name
  }
  for(const p of portals)if(Math.hypot(x-p.x,z-p.z)<8)return p.name
  // 两端净口超出门心半径，判名进深按舆图宫墙的5米线宽估算。
  if(Math.abs(z-xuande.z)<2.5){
    const dx=x-xuande.x
    for(const [left,right] of xuandeEndBays)if(dx>left&&dx<right)return xuande.name
  }
  if(Math.abs(x)>1390||z< -2130||z>570){
    for(const {x:a,z:b,axis:[c,s],name} of cornerWatches){
      const u=x-a,v=z-b
      if(Math.abs(u)>21||Math.abs(v)>21)continue
      const along=c*u+s*v,inward=c*v-s*u
      if(Math.abs(along)<=16&&inward>=-5&&inward<=(along> -5?9.45:5))return name
    }
  }
  if(z< -5100&&x< -300&&x> -1050){
    for(const yard of countryVillages){
      const [a,b]=yard.point(0,0)
      if(Math.abs(x-a)<26&&Math.abs(z-b)<25)return yard.gate+'外·'+(yard.type==='cart'?'车马院':yard.type==='thresh'?'打谷场':'驿村')
    }
  }
  if(x>3200&&Math.abs(z)<1100&&!contains(circuit,x,z))return '东郊'
  if(!contains(circuit,x,z))return z>215?'南郊':z< -300?'北郊':x<0?'西郊':'东郊'
  if(contains(palace,x,z)){
    // 宫内 drums 游线沿中轴望向宣德门以北80米处的大庆门。
    // 按门柱间的空间估算判名范围，两侧接廊仍沿用宫院原名。
    const daqingGateZ=xuande.z-80
    if(Math.abs(x-xuande.x)<12&&Math.abs(z-daqingGateZ)<2.5)return '大庆门'
    return courtDistrict(x,z)
  }
  if(!contains(surveyCircuit,x,z)){
    if(Math.abs(x)<23&&z>190)return '南御街'
    return Math.abs(x)>Math.abs(z+60)?(x<0?'西厢':'东厢'):(z<0?'北厢':'南厢')
  }
  if(x>=232&&x<=288&&z>=-382&&z<=-297)return '五丈河军院'
  if(z< -267)return '五丈河'
  if(z< -224&&x<100&&x> -90&&Math.abs(x)>8)return x<10?'延福宫':'艮岳'
  if(x>136&&z< -153)return '开宝寺'
  if(x>132&&z>133)return '繁塔'
  if(z< -110&&x>48&&x<122){
    if(pharmacyStreet&&Math.abs(x-pharmacyStreet.x)<=pharmacyStreet.halfWidth&&
      z>pharmacyStreet.north&&z<pharmacyStreet.south)return '马行街'
    return '潘楼'
  }
  // 沿用御街北横市和潘楼西街的8米分界，街心继续由下方的御街规则判名。
  if(z< -119&&Math.abs(x)>8)return x<0?'西北坊':'景龙门'
  if(Math.abs(x)>134)return x<0?'西大街':z>15?'漕仓':'东大街'
  if(z>112)return z<140?'蔡河':'南御街'
  if(Math.abs(z)<16){
    if(Math.abs(x)<8)return '州桥'
    if(x<0)return '汴河渡口'
    // 州桥至东邻桥之间，按 travel.js 的止步线取石栏陆侧。
    // 桥口和东埠缺口沿用 bianRail.js 的留距，水面与栈板保留原名。
    if(x<82&&Math.abs(z)>=BANK+.5&&Math.abs(x-30)>=8&&
      !bridges.some(b=>Math.abs(x-b.x)<b.width/2+1)){
      return z<0?'汴河北岸':'汴河南岸'
    }
    return '汴河东岸'
  }
  if(z<-87) return '御街'
  if(z>93) return '南御街'
  if(Math.abs(x+41)<5.8&&z<=-20&&z>=-39.5)return '松月茶寮'
  if(z<0){
    if(Math.abs(z)<46 && x<-6 && x>-38) return '樊楼'
    if(x<-40)return '开封府'
    if(x>32)return '相国寺'
    return '御街'
  }
  // 南岸街中线 z=19，宽 9 米。仅连接果子行与画肆的临街外缘，铺名与渡口优先。
  if(x>=-73.5&&x<=-51.5&&Math.abs(z-19)<=4.5)return '州桥西街'
  if(z<43&&x<-19) return '听雨楼'
  if(z<43&&x>7)return '州桥夜市'
  return Math.abs(x)<14?'南门大街':'太平坊'
}
