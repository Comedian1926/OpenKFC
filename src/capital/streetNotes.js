import {destinations,nearBridge} from '../layout.js'
import {portals} from './plan.js'
import {rainbow} from './bridgeMarket.js'
import {sluices,sluiceCircuit} from './sluicePlan.js'
import {poolBridges} from './royalGardenPlan.js'
import {legacyHallVisits} from './legacyHallVisits.js'

// The book supplies relative positions, not coordinates on this map.
// Reuse stable objects so entering the reading range updates the HUD only once.
const south='卷二 · 朱雀门外街巷'
const book='坊巷志　·　東京夢華錄'
const rites='坊巷志　·　宋史'
const halls='卷一一六 · 朝会之仪'
const library=[{
  name:'经折装',x:51.271,z:-80.83,r:3.15,heading:'坊巷志　·　宋本書影',
  source:'东北师大图书馆藏《宗镜录》卷二十三',
  body:'北宋福州刊本以黄藏经纸印成，开本高二十八点四厘米，每开六行，每行十七字。案上按这个尺寸折纸，墨点只示行款。相国寺楼上阅经、理册的场景为推演，未见此册藏于寺内的依据。'
}]
const sites=[
  ['褐釉铁塔',174,-222,14,'顺河回族区 · 开封铁塔',
    '皇祐元年始建的塔有八角十三层。外壁褐色琉璃砖看着像铁，因而得名。眼前塔内设十三处可达层位，回梯、栏杆和供台按游览需要设计。','坊巷志　·　文物对照'],
  ['繁塔佛砖',161,155,14,'中国国家博物馆 · 繁塔砖',
    '城南天清寺的繁塔原有六角九层。塔壁上每块砖都有一尊坐佛，衣纹神态各异。这里沿墙取一带佛砖示意，九层回梯是游戏改编。','坊巷志　·　文物对照'],
  ['两楼报时',-31,-1502.29,5.3,'卷一 · 大内',
    '大庆殿庭两楼，太史局官员测刻漏、执牙牌报时。案上借燕肃莲花漏法推演，水从铜管注入石壶，浮箭从莲心升起。原楼用哪种漏，书中未明说。'],
  ['金明池仙桥',-4000,6.8,4.6,'卷七 · 三月一日开金明池琼林苑',
    '北宋末，从金明池门沿南岸西行，先到观争标的临水殿，再往西到仙桥。向北过桥，便到池心五殿。孟元老记仙桥有三虹，朱漆栏杆，中间隆起叫骆驼虹。两旁置瓦盆，游人往盆里掷钱。桥长按游戏地图缩短，盆架和桥下木构是推演。游戏中，仙桥西侧的「临池水殿」是借景搭设的竞渡看台，勿认作临水殿原址。'],
  ['两人酒席',61.14,28.14,4.1,'卷四 · 会仙酒楼',
    '孟元老写京师两人对饮，也用一副注碗、两副盘盏，果碟和菜碟各五，另有水菜碗。案上依此推演。酒俗有记载，楼址仍按游戏地图。'],
  ['御厨进膳',146,-1848,5,'卷一 · 大内',
    '孟元老记御厨与凝晖殿相对。早晚进膳，托合者用黄绣龙合衣罩住食合，左手携红罗绣手巾。向南看待送的食合，北案仍在备料。案位、绣样及器形为推演，未复原整队仪仗。'],
  ['梅红匣儿',11,143.99,3.7,'卷二 · 州桥夜市',
    '孟元老记州桥夜市一路到朱雀门、龙津桥，夏夜有杏片、梅子姜等食物，还写到盛贮用的梅红匣儿。入门向左看开匣的果品，楼上看分装。铺址、匣形与分工均为游戏推演。'],
  ['里巷饼店',-8.65,-87.99,4,'卷四 · 饼店',
    '孟元老把饼店分为油饼店、胡饼店。蒸饼和糖饼都在油饼店的货单中。进门左边两盘分盛，右边是笼屉，绕过食案可登楼看分剂和擀面。上下层分工与饼面纹样均为游戏推演。'],
  ['樊楼与丰乐楼',-20,-25.3,8.2,'卷二 · 酒楼',
    '孟元老记载，白矾楼后改名丰乐楼。北宋末宣和年间重修后，三层高下相接，五楼相向，飞桥连通。眼前的四层樊楼在州桥西北的汴河北岸，三层丰乐楼厅堂在州桥东南的汴河南岸。这是两处游戏布置，不能据此认作两处史址。樊楼堂内西侧起梯，循楼梯可登四层。四层布局是为游玩所作的推演。'],
  ['东茶寮点茶',-178.4,70.1,3.55,'罗碾 · 盏 · 筅',
    '案上薄轮配深槽，将茶碾细，再过绷紧的绢罗。点茶时用竹筅击拂，盏底须稍宽，留得下回旋的余地。《大观茶论》推重青黑盏。眼前并置的两盏和临榻待客的安排，是对潘府日常的设想。','坊巷志　·　大觀茶論'],
  ['太学行艺簿',-157.93,73.138,3.8,'卷一五七 · 选举志',
    '三舍法下，斋长、斋谕每月记学生的行与艺。行看守规，艺看治经和文章。私试依一季三个月，依次考经义、论、策。簿页分栏和东案位置为推演。',rites],
  ['佛殿前市',51.25,-74.55,4.9,'卷三 · 相国寺内万姓交易',
    '孟元老记相国寺每月开市五次。佛殿附近有王道人蜜煎、赵文秀笔和潘谷墨。墨锭大小参考祁门宋墓出土的文府墨。两案位置、试笔纸和蜜煎果色为推演。'],
  ['开封府题名记',-59.56,-66.12,4.6,'开封市博物馆藏碑',
    '北宋开封府曾立碑记历任长官，题名自建隆元年至崇宁四年。碑额六字，正文二十一行。此处依实物尺寸重作，正文只示行款。碑座和堂内位置为推演。','坊巷志　·　开封府题名记'],
  ['御街杈子',0,-60,10,'卷二 · 御街',
    '孟元老记载，御街路心分列两行朱漆杈子，中间是御道，行人走在杈子外侧。御廊旁另设黑漆杈子。这里借两行朱漆木栏隔出路心。交叉木脚、分段和街口留空均为推演，游戏中仍可穿行御道。'],
  ['大庆殿',0,-1612,14,halls,
    '元丰年间的上寿仪中，殿上设食案，东楹附近置寿尊，尊南有承爵的坫。走进殿门，右手便是尊与坫。尊取形于宣和三年方泽坛礼器，三足爵参考吕大临《考古图》。器形搭配与案几位置为推演。',rites],
  ['文德殿',-94,-1612,12,'卷一一六 · 正衙常参',
    '文武百官到文德殿分班而立，由宰臣押班。谁须到场，谁因轮值或休假免参，都有规矩。眼前两侧的卷束和摊开的名籍，设想的是核对班次的一刻。史书没有留下这两张案的位置和册页内容。',rites],
  ['明堂',91,-1531,13,'卷三十八 · 引《通考》',
    '仁宗时曾借大庆殿行明堂礼。到徽宗政和七年，另建的明堂落成。这里借成对的礼尊表现大享前的准备。承台、器数和楼梯均为游戏推演，未将早年的五室布局照搬到这座殿内。','坊巷志　·　長編拾補'],
  ['紫宸殿',-14,-1782,12,'卷一一六 · 常朝之仪',
    '元丰改制后，部分官员每五日到紫宸殿朝参，另有按月初和月中入朝的班次。眼前一开一合的漆匣，表现朝参前备好文书的情形。匣内没有指定某一道诏令，文匣和案几的位置均属推演。',rites],
  ['汴河装卸埠',30,-10,8,'卷一 · 河道',
    '东南粮食和各地方物沿汴河入京。州桥低平，通行船型受限。张择端《清明上河图》画有船只靠岸卸货，另有船工在木桥前放倒桅杆。这里借画中搬运场面，在两桩之间搭板接船，泊位与跳板尺寸为推演。'],
  ['广盈仓',162,85,14,'卷一 · 外诸司',
    '孟元老将广盈列在东水门内诸仓之中。他还写到袋家肩扛布袋运粮，发放时仓前成市。这里用量斗、垫板和账案表现收发粮食。仓址和两层格局沿用游戏地图，史书没有指明它与南岸哪家米行有往来。'],
  ['邓枢密宅',-201.1,32,8,south,
    '孟元老记龙津桥南西侧有邓枢密宅，对街东侧有刘廉访宅。这里沿用两宅的东西关系。东门递帖，折向内门，绕茶灶间与石池至谱斋，西堂听琴。琴案、坐墩与香炉取意于宋画《听琴图》，院落与人物生活均属推演。'],
  ['看街亭',39,162.4,13,south,
    '孟元老写到五岳观后门一带的横大街，车驾经过时可登亭观看马骑。这里借御街以东的横街，退台让出车道。选址、柱网和后屏均属推演，东西两翼可以沿街远望。'],
  ['刘廉访宅',-189.25,42,7.7,south,
    '孟元老记龙津桥南路东有刘廉访宅，再向南到太学。这里借太学以北的街东空地推演，未定原址。西门通树庭，西窗临寝室，南侧灶房与鞍房隔墙，向南整鞍，向北看图，东廊引向家人对弈的棋榻。院落和器物均为创作。'],
  ['上清宫',3315.7,-27.3,10.7,'卷三 · 上清宫',
    '从新宋门入城，沿大街向西，北侧便是上清宫。孟元老还记下宫后有景德寺。这里依街北方位安排道观，山门、香炉和重檐正殿的形制与尺度都是推演。'],
  ['新封丘门大街',369,-4211,21,'卷三 · 马行街铺席',
    '从旧封丘门向北，人家和铺席之外，还有隔街相对的军营。沿鼓架入西营，穿门洞可访值簿与歇宿两间。隔街东营，窗下修具，旁间收储。两营具体位置、格局与陈设均为推演。'],
  ['熟药惠民南局',-184.7,88.9,7.6,south,
    '北宋末，从州桥南行，先出朱雀门，再过龙津桥。孟元老记载，熟药惠民南局在太学南门外横街以南。当时，修合与出卖熟药已有分工。游戏中，这组街巷借置在州桥西南、朱雀门内，南局仍在横街南侧。从横街进前廊，柜前候取，西侧可绕入库架。秤、封包和柜架布局均为推演。'],
  ['潘府',-182.55,58.7,8.8,south,
    '龙津桥以南，书中先后记下官员宅第、太学和国子监。眼前的潘府是为这条街创作的宅院，宅名与位置均属虚构。照壁西侧递帖，东侧设小宴。从照壁绕入，西斋展卷，东厢备茶。正堂东边有楼梯通往寝楼。'],
  ['望火楼',-204.3,44,17.8,'卷三 · 防火',
    '坊巷间设军巡铺，高处另起砖楼，供人瞭望火情。楼下官屋备有大小桶、梯子、火叉和大索。这里把器具间收进塔底，西架立叉，东壁悬索。选址、室内布局和悬铃均为推演。'],
  ['太学公井',-162,59.45,8.8,'太学北街 · 场景推演',
    '井口上方的横轴用来收放井绳，木桶放在井栏旁。选这处屋檐外的空地，是为了让取水的人避开车马。现有资料没有记载太学北街这口井的具体位置。']
].map(([name,x,z,r,source,body,heading])=>({name,x,z,r,source,body,
  heading:heading??(name==='太学公井'?'坊巷志　·　街景推演':book)}))

// Anchor the reading to the existing south-bank arrival point.
const wuzhang=destinations.find(d=>d.name==='五丈河')
if(wuzhang)sites.push({
  name:'五丈河入京',x:wuzhang.x,z:wuzhang.z,r:3.2,
  heading:'坊巷志　·　史地对照',source:'北宋末东京 · 城门与河道',
  body:'立在南岸向北望，桥下便是五丈河。北宋末，五丈河从外城东壁新曹门以北的东北水门入京。汴河另走东水门。对照游戏舆图，沿五丈河先辨内外两重城墙。史载的入口在外城，里城旧曹门北的同名水口是游戏中的另一处。眼前这座桥连通南北两岸，桥址与形制为游戏推演。'
})

// The arrival fixes the reading range. The existing pagoda fixes the bearing.
const kaibao=destinations.find(d=>d.name==='开宝寺')
const ironTower=sites.find(note=>note.name==='褐釉铁塔')
if(kaibao&&ironTower)sites.push({
  name:'开宝寺与封丘门',x:kaibao.x,z:kaibao.z,r:1.8,
  lookAt:{x:ironTower.x,z:ironTower.z,pitch:kaibao.pitch},
  heading:'坊巷志　·　史地对照',source:'北宋末东京 · 城门与寺址',
  body:'北宋末，开宝寺在两重城墙之间。寺在里城北壁旧封丘门外的斜街子，仍在外城新封丘门以内。游戏把开宝寺和眼前的铁塔借置于州桥东北的里城内。合卷后，可在舆图上辨认两重城墙，再追踪「新封丘门大街」。'
})

// Read from the existing south-bank arrival while facing the bridge.
const hongqiao=destinations.find(d=>d.name==='虹桥')
if(hongqiao&&hongqiao.z>rainbow.z)sites.push({
  name:'虹桥与东水门',x:hongqiao.x,z:hongqiao.z,r:1.8,
  lookAt:{x:rainbow.x,z:rainbow.z,pitch:hongqiao.pitch},
  heading:'坊巷志　·　史地对照',source:'北宋末东京 · 汴河桥序',
  body:'史载，北宋末从虹桥沿汴河西行，先经顺成仓桥，再过外城东水门，入城才到便桥。游戏省略了顺成仓桥，只记先后，不另定桥址。合卷看舆图，可沿汴河向西找东水门。此处面北，西在左手，左边的埠路通往虹桥西埠。直行过虹桥是北行，只到汴河北岸。'
})

// Share the guide's north-bank start and allow reading on the return walk.
const jinshui=sluices.find(g=>g.title==='内城金水门·量水桥')
if(jinshui){
  const [x,z]=sluiceCircuit(jinshui)[0]
  if(z<jinshui.z)sites.push({
    name:'金水门辨名',x,z,r:1.8,footOnly:true,
    heading:'坊巷志　·　史地对照',source:'北宋末东京 · 里城北门与金水河',
    body:'沿金水河北岸向东望，眼前的「内城金水门」是游戏设在里城西壁的水口。史载，北宋末里城北壁由东向西依次是旧封丘门、景龙门、金水门。景龙门西的金水门是天波门的俗称。金水河入外城另经西北水门。合卷后打开舆图，选「天波门登北垣」游线，可到北壁对照。'
  })
}

// 以门内地标落脚处定阅读范围，以现有门洞定朝向。
const chenArrival=destinations.find(d=>d.name==='陈桥门')
const chenGate=portals.find(g=>!g.water&&g.name==='陈桥门')
if(chenArrival&&chenGate&&chenArrival.z>chenGate.z)sites.push({
  name:'陈桥门驿路',x:chenArrival.x,z:chenArrival.z,r:1.8,
  lookAt:{x:chenGate.x,z:chenGate.z,pitch:chenArrival.pitch},
  heading:'坊巷志　·　史地对照',source:'北宋末东京 · 北门与驿路',
  body:'眼前的陈桥门是北宋末东京外城北壁最东的陆门。宋辽通使时，辽使循驿路经此门入京。西邻的外城新封丘门通北郊御路，旧封丘门则在里城北壁。向北出陈桥门，过桥便到北郊。门外驿院的位置为游戏推演。'
})

// 从御街落点南望，用州桥地标所在的桥面取得实际桥心。
const avenueArrival=destinations.find(d=>d.name==='御街')
const zhouArrival=destinations.find(d=>d.name==='州桥')
const zhouBridge=zhouArrival&&nearBridge(zhouArrival.x,zhouArrival.z)
if(avenueArrival&&zhouBridge&&avenueArrival.z<zhouBridge.z)sites.push({
  name:'州桥即天汉桥',x:avenueArrival.x,z:avenueArrival.z,r:1.8,
  lookAt:{x:zhouBridge.x,z:zhouBridge.z,pitch:avenueArrival.pitch},
  heading:book,source:'卷一 · 河道',
  body:'北宋末，眼前的州桥正名天汉桥。御街在此南北跨汴河，州桥北对大内。史载桥身低平，仅西河平船可过。游戏为便于客船通航，抬高了桥拱。'
})

// 府前街游线沿中路望向大堂。此处只取游戏视线，不给省门或府后墙定址。
const prefectureArrival=destinations.find(d=>d.name==='开封府')
const prefectureHallZ=-64
if(prefectureArrival&&prefectureArrival.z>prefectureHallZ)sites.push({
  name:'省门与府后墙',x:prefectureArrival.x,z:prefectureArrival.z,r:1.8,
  lookAt:{x:prefectureArrival.x,z:prefectureHallZ,pitch:prefectureArrival.pitch},
  heading:'坊巷志　·　史地对照',source:'北宋末东京 · 御街以西',
  body:'站在前庭向北望，身后是府门，眼前是大堂。堂后再往北，是府后墙的方向。史载，北宋末东京御街以西，尚书省南门正对开封府后墙。后巷档房是游戏布置，不能据此指认省门实址。'
})

// 游线与桥心均已换算为世界坐标。取南岸正对西桥的转向点。
const westGardenBridge=poolBridges.find(p=>p.x<0)
const flowerWalk=legacyHallVisits.find(w=>w.id==='legacy-hall/flowers')
if(westGardenBridge&&flowerWalk){
  const {x,z}=westGardenBridge
  const stop=flowerWalk.path.find(([u,v,a,b])=>u===x&&v>z&&a===x&&b===z)
  if(stop)sites.push({
    name:'金水入后苑',x,z:stop[1],r:1.8,
    lookAt:{x,z,pitch:stop[4]},
    heading:'坊巷志　·　史地对照',source:'北宋末东京 · 金水河与后苑',
    body:'立在西桥南头向北望，桥下这池水从何而来？史载，北宋末金水河从外城西北水门入京，引入大内灌后苑池浦。游戏省略了金水河与后苑池浦相接的水道。五池双桥的布局属游戏推演，不能据此确定当年的渠线。'
  })
}

export function streetNote(state){
  const {p,yaw,pitch}=state
  if(Math.abs(pitch)>.94)return null
  const upstairs=Math.abs(p.y-4.2335)<.08
  if(p.y>2.25&&!upstairs)return null
  for(const note of upstairs?library:sites){
    const dx=note.x-p.x,dz=note.z-p.z
    if(Math.abs(dx)>note.r||Math.abs(dz)>note.r)continue
    const r=Math.hypot(dx,dz)
    if((note.lookAt||note.footOnly)&&(r>note.r||state.air||state.flight||state.ride||
      state.ragdoll||state.onPunt||state.boatYaw!==undefined||state.swimming||Math.abs(p.y)>.45))continue
    if(note.lookAt){
      // At the arrival itself the direction to the reading centre is zero.
      // Test the actual landmark bearing even at very short range.
      if(Math.abs(pitch-note.lookAt.pitch)>.45)continue
      const tx=note.lookAt.x-p.x,tz=note.lookAt.z-p.z
      if(tx*Math.sin(yaw)-tz*Math.cos(yaw)>.94*Math.hypot(tx,tz))return note
      continue
    }
    if(r<=note.r&&(r<3||dx*Math.sin(yaw)-dz*Math.cos(yaw)>.72*r))return note
  }
  return null
}
