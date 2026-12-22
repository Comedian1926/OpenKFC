import {districts} from '../cast150/cityCast.js'

// The 108 district models plus the small groups in streetResidents.js.
// Keep this module usable in Node and outside Vite, without loading GLBs.
const library=new Set(districts.flatMap(d=>d.roles.map(r=>r.name)))
for(const name of `行脚客 布庄掌柜 茶坊娘子 采药人 书肆先生 绣娘 酒坊伙计 画师 采莲女
  巡城刀手 赤缨枪兵 城门盾卫 步弓手 掌旗兵 禁军都头 驿使 紫袍大臣 宫中女官 捕快 录事 琵琶乐师
  青年男子 中年男子 老年男子 青年女子 中年妇人 老年妇人 木匠 竹编匠 卖饼人 花贩 染坊女工 针线娘
  腰鼓手 说书人 扇舞伎 舞狮人 傀儡师 灯彩艺人 皇帝 歌姬`.split(/\s+/))library.add(name)

// Neutral adults for roles without a distinctive uniform. A seller's goods,
// the customer's purchase and the hand tool animation are not occupational titles.
const hands=['短褐青年','布衣青年','青年男子','中年男子','朴素妇人','年轻妇人']
const women=['素衣女子','朴素妇人','年轻妇人','中年妇人']
const locals=[...women,'青年女子','青年男子','中年男子','布衣青年','青衫青年','清瘦大叔']
const merchants=['富态大叔','清瘦大叔','中年男子','中年妇人','富态大娘']
const readers=['青衫青年','清瘦大叔','中年男子']
const farmers=['农夫','农妇']
const aliases=new Map()
function assign(look,names){
  for(const name of names.split(/\s+/))aliases.set(name,look)
}

// 布帛、染色、蚕桑
assign('染坊女工', `染工 配色染工 舀染液的染工 领版染工 比色染户 对色靛工 验色师傅 分色晒工 验湿绞布工 整衣染户
  理染缸人 验练碾工 对版印工 刷版印户 量幅绷绢工`)
assign('布庄掌柜', `布商 綾羅掌柜 花絹掌柜 花机楼掌柜 收坯掌柜 封匹行主 取货布商 问价绫商 查色行商 量匹经纪 议价行首
  布行牙人 卖色样人 展绫铺主 验尺铺主 接印花样的店主 订锦商人 验锦商人`)
assign('裁缝', '裁衣人 裁衣工 补衣匠 裁绢人 交衣裁缝 挑色裁缝 量衣人')
assign('绣娘', '接样绣娘')
assign('针线娘', '缝囊匠 络线工 钩针铺主')
assign('养蚕妇', '缫丝人 挑茧人 理箔蚕户 采桑人 采桑帮工 桑户主人 收叶人 领筐桑户 送叶桑户 候筐桑户')
assign(women, '织工 织户 送坯织户 经帙织工 理经织工 整经工 晾帛工 晾绢工 理丝工')
assign('洗衣妇', '晾衣人 晾衣栈户')

// 农事、药铺
assign(farmers, '修枝人 采李人 分果装箩人 翻晒人 翻晒果干人 剪菜人 发筹果户 送麦农户 修锄农户 送粮佃户 报重粮户')
assign('樵夫', '卸柴樵户')
assign('药铺伙计', '生藥掌柜 熟藥掌柜 香藥掌柜 藥鋪掌柜 发药人 秤药伙计 柜外配药人 翻晒药片人 合药人 封裹伙计')
assign('采药人', '药圃浇水人')

// 客店、吃食
assign('茶坊娘子', `茶商 茶坊掌柜 素茶掌柜 车脚茶寮掌柜 茶棚主人 茶寮主人 茶屋掌柜 茶棚掌柜 茶汤铺主 歇脚茶主
  望虹阁茶主 凉水茶主 歇棚茶主 点茶人 调茶人 煎水茶工`)
assign('茶水娘', '茶坊伙计 送茶伙计 送茶侍者 分水茶工 分茶人 收盏茶工 拂座茶工 扫碾茶工')
assign('酒楼掌柜', '酒肆掌柜 腳店掌柜 脚店东家')
assign('酒坊伙计', '分酒楼酒保 试酒亭酒保 榨酒伙计 验酒人')
assign('店小二', `引客伙计 迎客伙计 引宿伙计 取菜食店伙计 送热饼的伙计 送饭伙计 拂座棚伙 铺席店伙 理被店伙 扫铺店伙
  点铺栈伙`)
assign('卖饼人', `饼师 蒸餅掌柜 笼饼摊主 蒸饼摊主 看笼饼师 出笼饼师 蒸饼灶户 供饼灶户 翻胡饼的炉工 卖胡饼人
  卖炊饼人 送饼货郎`)
assign('面摊老板', '湯餅掌柜 汤饼店主 汤饼铺掌柜 冷淘食棚掌柜 挂面工')
assign('厨师', `灶户 掌灶人 驿厨 掌厨人 供饭厨人 分粥厨人 舀汤厨子 分汤厨工 调汤厨子 脚店掌勺人 整笼面师
  添火蒸工 选板厨子 订模糕师 鲙案店主 炙鱼店主`)
assign('食客', '吃面客 吃饼客 吃冷淘客 食鱼客')
assign('卖糕点娘', '莲糕铺主 取货糕商 看货糕商')
assign('卖蜜饯娘', '蜜饯晒楼掌柜 蜜煎果贩')
assign('果贩', '花果掌柜 果子行掌柜 瓜贩 送茶果子商 贩瓜货郎')
assign('鱼贩', '活鱼行主 干鱼熏屋掌柜 糟鱼坊主 包鲜人 剖鲜人 收鲞鱼商 收鱼行商 问价鱼贩 挑刀鱼贩 买篮鱼贩')
assign('花贩', '卖花人')

// 手艺、演出
assign('陶匠', '陶商 瓷商 瓷器掌柜')
assign('制伞匠', '制伞作坊掌柜 伞铺掌柜 收伞铺主 修伞匠 削伞骨匠 剪伞纸人')
assign('竹编匠', '竹器掌柜 竹器摊主 编席匠 编席人 挑帘篾工 编篓人 扎果箩人 箩行掌柜 提篮行主')
assign('木匠', `斗栱样师 立架木师 量尺匠 榫眼量尺匠 晾板工 校尺匠 修楔匠 船桨匠 箍桶匠 试漏桶匠 合桶匠 箍盆匠
  量桶匠 修桶匠 售盖桶匠 领料桶匠 车匠 修车匠 检车匠 辋辐作掌柜`)
assign('石匠', '交印石匠 砚石作掌柜')
assign('灯彩艺人', '灯匠 灯匠掌柜 扎灯人 莲灯掌柜 灯罩铺主 夜渡灯商')
assign('傀儡师', '傀儡戏班主')
assign('画师', '调色人 临花写生人')

// 书坊、文吏
assign('书肆先生', '書畫掌柜 校刻书商 借版书商 校书人 检书人 掌籍人 校版人 校印坊掌柜')
assign('刻书匠', '雕版印坊掌柜 刻字作掌柜 掌版人 交版刻工 验印本匠人')
assign('制笔娘', '束毫铺主')
assign('卖笺娘', '紙畫掌柜 卖纸人 卖帖人 笺纸染花铺掌柜')
assign('老儒生', '家塾先生 授经先生 讲论博士 授书先生')
assign('赴考书生', '问字学生 抄经人')
assign('录事', '录事书吏 听事录吏')
assign('书吏', `检目吏 核牒吏 点卷吏 守印吏 过簿吏 勾稽吏 签验吏 收牒门吏 验符门吏 收卷吏 发卷吏 验符吏 报关吏
  查仓粮吏 取饭小吏 煎茶小吏 绘图书手 核钱书手 描图书手 绘舆书手 领图书手 秤户抄手 代书人 读状人`)
assign('管家', '行会管事 收卷管事 管钥人 值宿管事 麻库管事')
assign('青年僧人', '订钟僧人')

// 水陆运送
assign('车夫', '换轮车夫 刷辕车夫 推车脚夫')
assign('船夫', '渡夫 指渡人')
assign('纤夫', '点卯纤头 交牌纤头')
assign('马夫', '领草马夫 刷洗马具人 马厩管事 管草料人')
assign('驿使', '传书人')
assign('挑夫', '挑担茶商 挑水脚夫 挑担脚夫 挑柴脚夫 挑菜脚夫')
assign('货栈掌柜', `脚栈掌柜 寄铺掌柜 邸店掌柜 脚行掌柜 分斛行掌柜 交割行掌柜 寄货掌柜 收货栈主 寄货栈主 收柴栈主
  封包栈主 看库人`)
assign('行脚客', '候船行旅 晚渡旅客 沽茶行客')

// 无专属装束的日常劳动、柜台与街坊
assign(hands, `清扫人 汲水人 刷毡工 晒纸工 修篷工 搓缆工 剪彩工 晾席工 学舍杂役 炊房杂役 煨箍匠 拂龛人 收箍匠
  净瓮工 桔槔水夫 绷绢匠 苗圃浇灌人 曝种人 结网人 晾苫布人 合灶分羹人 扫榻席户 拂栏斋役 挑挂熏鱼人
  翻鲞人 洗鳝缸人 刷鱼桶人 换水鱼工 拭油瓮人 刷浴桶人 染家调羹人 选楔榨工 试楔榨工 验麦粮伙 分炭工
  核重秤手 试样粮伙 理衣柴户 拣炭人 施汤人 验米人 下麦磨工 筛面磨户 卸柴栈伙 捆柴栈户 试火炭工
  拂墨库人 整匣库人 挂书囊人 挑灯人 挂邮囊人 晾纸作手 晾书斋役 剪线装订工 校纸人 曝帖人 刷糊裱工
  剪麻作手 理纸作手 果户沏茶人 验货仓人 推磨谷工 筛谷人 纸户 磨户 掌井人 施粥人 过秤人 验包人
  收缆人 验封人 供水人 换筐人 扇园收绢人 收种人 发搭膊人 封记人 唱名人 验签人 点瓮人 点油人
  接帖门子 分饭斋长 分饵人 接花版人 验券门子 收帙人 还砚人 递水人 收纸料人 交帖人 引见门子
  收果仓人 浴堂送巾人 领砣秤手 取炭炉户 买柴灶户 交种苑户 送布伙计 浴堂伙计 洒扫伙计 刷车伙计
  歇担伙计 递契伙计 扫廊伙计 送笼伙计 清秤伙计 引路伙计 送书伙计 刷斗伙计 门房洒扫人 取尺学徒
  榫样学徒 洒扫学徒 后堂洒扫人 送梁伙计 入院学徒 取销学徒 收板伙计 取水学徒 领板伙计 送凳伙计
  行楼洒扫人 收铺伙计 传帖伙计 西院洒扫人 灶前洒扫人 刷桶伙计 洗桶伙计 磨刀伙计 核尺伙计 抄秤伙计
  送帖伙计 书坊伙计 装帧伙计`)
assign(merchants, `杂货商 食摊掌柜 桥市摊主 米行掌柜 糧斛掌柜 筆墨掌柜 席商 卸包领班 菜贩 碗橱作主
  箱笼经纪 别业主人 姜汤摊主 管铺人 出租架主 换担领班 候船食店主人 收租人 卖饵人 售漂人 棋具商
  短担行头 分鱼盘商 接鲜行头 藕粉商 醒酒汤主 弦歌阁主人 交担行头 发牌行头 分斗粮商 换肩行头
  结价账房 记秤账房 勾券账房 过秤炭商 报炭价人 粮担行首 歇脚棚主 收粮米商 门楼主人 宴厅主人
  香烛摊主 过秤菜商 结账脚商 验重粮商 送样粮商 取筐粮商 询价柴商 验粮米商 交纸商 看样纸商 客店掌柜
  挽具铺掌柜 车夫通铺掌柜 木榨油坊掌柜 梳篦铺掌柜 炭行掌柜 酿醋坊掌柜 制秤铺掌柜 制烛坊掌柜
  制墨坊掌柜 豆腐坊掌柜 腌菜窖屋掌柜 糖糕模坊掌柜 漆器阴房掌柜 草料行掌柜 社火面具坊掌柜
  彩棚绣球楼掌柜 篷楼掌柜 封箱铺主 客邸掌柜 绳铺掌柜 行馆掌柜 酱铺掌柜 望桥楼掌柜 豆肆掌柜 汤铺掌柜
  酱菜铺主 板行掌柜 木销铺主 藤箍掌柜 浴斛行主 提桶铺主 盆行掌柜 交椅行主 箱笼铺主 书案店主
  衣桁铺主 妆奁铺主 团扇掌柜 草履铺主 饭铺掌柜 索眼铺主 苫布行主 收宿钱掌柜 灯芯铺主 桶箍铺主
  钓竿行主 盐渍铺主 鳝笼行主 鱼苗行主 蒸饭店主 砧板行主 鲙刀铺主 莲房阁掌柜 客楼掌柜 鱼饼店主
  值夜掌柜 茶筅铺主 束薪铺主 筐炭行主`)
assign(locals, `顾客 行人 市民 收纸人 领粥人 浴堂买办 问诊病家 送样人 送伞人 取印人 领墨人 投牒人 接牒人
  求状人 听判人 取囊人 学棋人 取钥人 取卷人 取胶人 候事人 学琴人 受牒人 来宾 具结人 求经人
  选果游人 围屏买办 候诊人 登阁游人 收李客 买伞客 提油客 选篦客 打醋客 买烛客 求印客 挑砚客
  选笺客 试衣客 取履客 候渡客 买豆腐客 买蜜饯客 取镜客 补锅客 验漆器客 配钥客 取鞍骑客 沐浴客
  看影戏客 看傀儡戏客 听书客 订彩棚客 候场戏客 候座听客 取箱客 换履客 寄货客 收席客 雇车客 买笼客
  买饼客 挑伞客 雇担客 买席客 投宿客 寄包客 候车客 买酱客 歇马客 寄信客 交牒使客 候马使客
  修鞍骑客 量豆客 挑瓜客 订箍客 提桶客 买桶客 采盆客 验货客 订箱客 试案客 置橱客 访木师客 买架客
  选奁客 看画客 探亲客 选扇客 看样客 取药客 看松园客 寄引客 问渡客 投帖来客 候见客 短赁房客
  刷洗木盆的房客 拂衣房客 钓客 买漂钓客 配盖客 购子棋客 取糟鱼客 选竿钓客 选灯客 买粉客 候汤客
  携鲜客 听曲客 看房客 订印客 看染布客 看绫客 量绢布客 结账粮客 候秤粮客 赴宴客 送帙书客 读谱琴客
  取帖客 留宿客 送布客 访书客 选帖客 藏书客`)
assign(women, '取衣邻妇 采买厨娘 调羹厨娘')
assign(readers, '看谱琴生 读谱主人 授棋先生 授图人')

// Read the final title, not the goods being bought or delivered. Exact
// exceptions such as 录事书吏 and 挑担脚夫 take precedence.
const titles=new Map(Object.entries({
  脚夫:'脚夫',船工:'船夫',船户:'船夫',纤夫:'纤夫',木工:'木匠',
  书吏:'书吏',库吏:'书吏',书生:'赴考书生',生员:'赴考书生',书贾:'书肆先生',
  绣工:'绣娘',驿卒:'驿使',厩夫:'马夫',篾匠:'竹编匠',食客:'食客',
  果农:farmers,家人:locals,邻人:locals,茶客:locals,香客:locals,
  访客:locals,行客:'行脚客',脚客:'行脚客',货郎:hands,渔人:hands,
  渔户:hands,铺伙:hands,货主:merchants,行商:merchants,货商:merchants,
  商人:merchants,牙人:merchants,
}))

// ferryJobs emits no trade. Its five IDs follow ferryStalls in bridgeMarket.js
// and goods in market.js (茶湯、瓷器、錦絹、鮮果、花燈).
const bridge=['茶水娘','陶匠','布庄掌柜','果贩','灯彩艺人']
const fixed=new Set(['禁卫','内侍','宫人','街坊','州桥','松月','樊楼','南门大街','同春堂','开封府','汴河南岸','相国寺'])

function choose(pool,person){
  if(!Array.isArray(pool))return pool
  // Some addresses cancel out in registry's XOR. Include the household so
  // even two zero-seed neighbours can differ, independently of the actor slot.
  let n=person.seed>>>0
  for(const ch of String(person.household??''))n=Math.imul(n^ch.charCodeAt(0),16777619)
  return pool[(n>>>0)%pool.length]
}

export function occupationLook(person,job,original){
  const {role,occupation}=person
  if(role==='孩童'||occupation==='孩童')return
  if(job?.look!==undefined)return library.has(job.look)?job.look:undefined
  if(!job&&(person.court||fixed.has(role)))return library.has(original)?original:undefined

  const name=job?.occupation||occupation
  if(name==='桥市摊主'){
    const id=job?.id??Number(job?.key?.split('-')[1])
    if(bridge[id-83279])return bridge[id-83279]
  }
  if(!job?.occupation&&job?.work?.yard==='wash')return '洗衣妇'
  if(library.has(name))return name
  if(role==='摊主'&&job?.trade&&(!name||name==='摊主'))return choose(aliases.get(job.trade+'掌柜'),person)
  return choose(aliases.get(name)??titles.get(name?.slice(-2)),person)
}
