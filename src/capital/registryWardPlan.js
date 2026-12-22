// The addresses below are fictional. Dimensions are metre clearances
// measured between existing plots, never replacements for streamed houses.
import {facing,yawOf} from './bearing.js'

export const registryWardLots=[],registryWardWalls=[],registryWardPaths=[],registryCourts=[]
const types=new Map()
export function registryPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}

// Width of the reserved bay including eaves, then actual depth of its plot.
// A compact two-storey wing can also fit a low wide hearing room.
const depths={9:6,10:10,11:7,12:11,13:8,14:11,16:12}
function range(use,name,size,w,d,h,rise,hip,front,rear,rooms,upper='',hand=1){
  const floors=rooms.split(' '),levels=floors.length,deck=floors.map((_,i)=>.16+3.2*i)
  const over=levels===3?.86:levels===2?.76:.66
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*.84,
    tint:levels===3?0x455963:hip>.35?0x607372:0x837969}
  if(!hip)Object.assign(roof,{gable:'loft',local:true,lined:true})
  types.set(use,{use,name,size,w,d,h,rise,roof,over,front,rear,upper,hand,deck,levels,
    rooms:floors,pitch:w/front.length,through:rear.includes('D'),prototype:'registry/'+use})
}
// D door, W lattice, B lime, S service counter, R low rail, O open bay.
// Narrow street gates, day rooms, work sheds and garden loggias.
range('pass','投牒门',9,7.5,4.5,4.05,1.85,0,'SDW','WDW','petition')
range('check','验符廊',9,7.38,4.4,3.92,1.72,.35,'WDS','BDR','tags')
range('wait','候事轩',9,7.46,4.32,4.34,2.12,.68,'ODO','RDR','seat')
range('reed','听篁小门',9,7.32,4.51,4.48,2.23,.96,'RDO','ODR','bonsai')
range('post','递书门房',9,7.6,4.3,3.84,1.61,.12,'WDR','BDS','bag')
range('water','汲水穿棚',9,7.52,4.34,3.68,1.47,0,'ODR','BDO','vat')
range('ward','值更夹门',9,7.41,4.5,4.14,1.95,.48,'BDW','WDB','drum')
range('shade','晾纸过廊',9,7.62,4.25,3.74,1.8,.25,'ODO','ODO','dry')
range('scribe','写状小铺',9,7.57,4.41,3.9,1.74,0,'WDS','WWB','letter')
range('bowl','茶汤间',9,7.4,4.5,3.8,1.71,.22,'SDO','BRB','tea')
range('polish','磨印石作',9,7.46,4.31,3.63,1.53,0,'ODS','BBW','seal')
range('mould','抄纸棚',9,7.61,4.38,4.03,1.76,.18,'ODO','BRR','mould')
range('paste','熬糊间',9,7.35,4.42,3.94,1.62,0,'BDO','BWB','vat')
range('stitch','缀帙房',9,7.56,4.35,4.09,1.84,.29,'SDW','BWW','thread')
range('music','小琴轩',9,7.32,4.28,4.41,2.17,.82,'RDO','RWR','qin')
range('kitchen','煮粥厨',9,7.57,4.52,3.87,1.73,0,'ODS','WBB','stove')
range('shoe','解履间',9,7.48,4.4,3.82,1.57,.17,'WDO','WRB','seat')
range('chest','锁钥房',9,7.58,4.55,4.18,1.81,0,'BDW','BBB','lock')
range('lamp','备灯小库',9,7.42,4.47,4.12,1.98,.58,'RDS','WBB','lamp')
range('wash','洗砚亭',9,7.34,4.35,4.53,2.35,.99,'ODO','RRR','basin')
range('board','弈棋榭',9,7.55,4.33,4.42,2.15,.72,'ODR','RRO','go')
range('cloth','裁衣舍',9,7.52,4.47,4.14,1.77,0,'WDS','WBW','loom')
range('box','书匣铺',9,7.4,4.5,3.91,1.88,.24,'SDR','BBR','cases')
range('glue','煎胶间',9,7.49,4.42,3.8,1.76,.11,'RDO','WBB','stove')
range('lunch','供饭房',11,9.52,5.43,4.41,2.09,.28,'ODS','WWB','stove')
range('rack','曝书轩',11,9.4,5.55,4.33,2.26,.41,'ODO','RRB','dry')
range('fibre','理麻作',11,9.57,5.48,4.12,1.85,0,'SDO','BRW','thread')
range('room','小宴厅',11,9.32,5.37,4.76,2.44,.76,'RDW','WRW','tea')
range('press','压纸穿堂',11,9.46,5.51,4.28,1.93,0,'SDR','BDW','press')
range('bow','迎客仪门',11,9.6,5.4,4.93,2.48,.7,'WDW','RDR','seat')
range('port','收卷门厅',11,9.5,5.26,4.54,2.21,.33,'ODS','WDB','roll')
range('proof','校纸长案厅',13,11.84,6.49,4.87,2.28,.43,'WODSW','BBWBB','proof')
range('court','公议过厅',13,11.87,6.52,5.21,2.57,.65,'WRDRW','BWDWB','petition')
// Deep ranges, some deliberately kept low between the upper galleries.
range('ink','墨料小库',10,8.36,6.3,4.5,2.22,0,'BDS','BWB','ink')
range('pavilion','赏石亭',10,8.15,7.82,5.03,3.3,1,'RDO','ROR','bonsai')
range('meal','厨堂',10,8.46,6.4,4.23,2.17,.35,'ODS','BWB','stove')
range('horse','歇脚传舍',10,8.26,6.2,4.34,2.39,.24,'RDO','BDS','bag')
range('hear','勘验厅',10,8.38,7.1,5.21,2.6,.54,'WDW','RDR','seal')
range('walk','看花敞厅',10,8.18,7.25,4.93,3.01,.86,'ODO','RDO','bonsai')
range('work','刷印过作',10,8.45,6.88,4.7,2.42,0,'SDO','WDR','press')
range('roll','架阁小楼',10,8.42,8.34,7.21,2.65,.29,'BDW','BWB','cases roll','WRW')
range('guest','客寝楼',10,8.21,8.43,7.36,2.49,0,'WDW','WBW','tea bed','RWW',-1)
range('dorm','吏舍',10,8.37,8.25,7.12,2.38,.19,'WDO','BBW','lock bed','WWR')
range('seal','守印楼',10,8.28,8.38,7.79,3.04,.76,'WDS','BBB','seal lock','WRW',-1)
range('index','检目书楼',10,8.44,8.42,7.56,2.83,.46,'SDW','BWW','tags shelf','RRW',-1)
range('copy','传钞阁',10,8.33,8.32,7.42,2.74,.34,'RDS','WBW','proof letter','WRR')
range('loom','衣箱楼',10,8.28,8.24,7.32,2.62,0,'WDW','BWW','loom chest','WWR',-1)
range('aunt','内寝楼',10,8.42,8.37,7.65,2.92,.61,'RDW','WWB','thread bed','WRW')
range('tune','听琴小楼',10,8.23,8.31,7.88,3.25,.95,'ODR','RWR','go qin','RRR',-1)
range('frame','裱画楼',10,8.38,8.39,7.27,2.53,.24,'ODS','BBW','paste dry','RRW')
range('bind','装订楼',10,8.35,8.34,7.52,2.81,.38,'WDS','WBB','thread cases','WRR',-1)
range('tea','煎茶楼',10,8.26,8.25,7.93,3.12,.81,'SDO','RBR','stove tea','RRR')
range('books','经史库',10,8.32,8.41,7.34,2.66,0,'BDW','WBB','shelf cases','WWR')
range('scribeLoft','押字楼',10,8.21,8.39,7.57,2.86,.59,'SDW','WDB','letter seal','RRW',-1)
range('sentry','报更楼',10,8.39,8.31,7.81,3.33,.95,'RDO','WDR','lamp drum','RRR')
range('key','点交库楼',10,8.34,8.38,7.43,2.51,0,'WDS','BDW','lock tags','WRW')
range('draw','绘图阁',10,8.26,8.29,7.64,2.98,.71,'ODW','RDR','proof roll','WRR',-1)
range('stay','留客门楼',10,8.36,8.44,7.48,2.75,.43,'WDW','WDO','seat bed','WRW',-1)
range('rest','休沐楼',10,8.41,8.32,7.25,2.57,.31,'ODR','BDW','tea go','RRW')
range('trade','纸料交割楼',10,8.34,8.25,7.37,2.53,0,'SDO','BDS','mould cases','RWW',-1)
range('poem','吟诗门阁',10,8.22,8.36,7.92,3.25,.87,'RDR','ODR','qin letter','RRR')
range('clerk','勾稽楼',10,8.42,8.41,7.51,2.76,.36,'SDW','WDS','tags proof','WRR')
// Principal buildings. The high ranges have a second run of stairs and
// a tiled skirt at the foot of the open top storey.
range('law','律令书阁',12,10.07,9.09,10.81,3.69,.73,'WDW','BBW','roll shelf proof','WRW',-1)
range('case','案牍正库',12,10.39,9.32,7.9,3.04,.16,'BDW','BBB','cases shelf','WWR')
range('survey','图籍阁',12,10.13,9.23,11.08,3.85,.88,'RDS','WBW','letter roll proof','RRW')
range('master','主家寝楼',12,10.25,9.24,7.82,3.12,.55,'WDW','WWB','qin bed','WRW',-1)
range('store','纸墨重库',12,10.32,9.36,7.53,2.88,0,'SDW','BBW','ink cases','RWW',-1)
range('study','临窗斋楼',12,10.34,9.21,7.73,3.15,.64,'ODW','WBR','go letter','RRR')
range('bell','司辰门阁',12,10.16,9.1,11.27,3.74,.91,'RDR','WDR','tags lamp drum','RRR',-1)
range('audit','过簿正楼',12,10.42,9.34,7.96,3.11,.46,'WDS','BDW','proof roll','WRR')
range('silk','经帙门楼',12,10.27,9.22,7.7,2.86,.26,'WDO','RDS','loom thread','RRW',-1)
range('family','会亲堂楼',12,10.38,9.3,8.04,3.27,.77,'WDW','WDO','tea qin','WRW')
range('record','文书总阁',14,12.14,9.11,11.34,4.06,.76,'WWDSW','BWDWB','petition cases shelf','WRRRW')
range('judgement','议事正堂',14,12.27,8.14,6.1,3.51,.61,'RODOR','WWDWW','petition')
range('read','开卷阁',14,12.22,9.18,10.93,3.8,.42,'RODOW','WBDWB','roll shelf letter','RRRRR',-1)
range('banquet','宴客堂楼',14,12.35,9.26,8.2,3.43,.83,'WRDRW','RWDWR','tea qin','WRRRW',-1)
range('dry','晾帖高楼',14,12.34,9.2,7.9,3.01,.25,'OODOS','RRDRR','dry paste','RRRRW')
range('reside','藏琴寝阁',14,12.14,9.16,10.75,3.78,.69,'WRDWW','BWWWB','go bed qin','WRRRW',-1)
range('atlas','舆图重阁',16,14.15,10.12,11.72,4.21,.84,'WRDRW','BWDWB','proof roll shelf','RRRRR',-1)
range('archive','藏书大阁',16,14.09,10.17,11.36,4.03,.56,'WWDSW','WBDWB','tags shelf cases','WRRRW')
range('hall','听事大堂',16,14.5,9.4,6.38,3.85,.7,'WODOW','WWDWW','petition')
range('terrace','临风堂楼',16,14.34,10.24,8.32,3.65,.9,'RODOR','RWDWR','bonsai go','RRRRR',-1)
range('chart','绘舆斋',10,8.4,8.35,7.84,2.96,.63,'WDR','BBW','letter proof','RRW',-1)
range('bag','缝囊铺',9,7.34,4.35,3.97,1.66,.16,'ODS','WBB','bag')
range('oil','油瓮库',9,7.54,4.43,4.1,1.78,0,'BDS','BBW','vat')

export function registryStair(l){
  return {x:l.hand*(l.w/2-1.32),half:2.4,width:1.76,steps:16,landing:l.d/4+1.2}
}
export function registryStation(l,i){
  const kind=l.rooms[i],x=(1.35-l.w/2)*l.hand
  const height={shelf:1.35,roll:1.25,dry:1.3,bed:.55,seat:.45,press:1.35,drum:1.43,
    stove:1.05,loom:1.31,lamp:1.48,bag:1.22,vat:.84,basin:.65,bonsai:1.04}[kind]??.86
  const z=['lock','cases','chest'].includes(kind)?.58:0
  return {kind,x,z,height}
}
function pave(id,width,points){
  for(let j=1;j<points.length;j++){
    const line=[...points[j-1],...points[j],width]
    if(Math.hypot(line[2]-line[0],line[3]-line[1])<.01)continue
    line.id=id+'/path/'+j
    registryWardPaths.push(line)
  }
}
// The axis follows the old gaps between houses. A signed offset denotes
// a wing facing the lane. Through ranges span it and have paired doors.
// Garden stations are signed by bank. Keep the copings on the outer side.
function court(key,name,vertical,cross,start,end,plots,gardens,returns=[]){
  const id='registry/'+key
  const at=(u,v=0)=>vertical?[cross+v,u]:[u,cross+v]
  const lots=[],bypasses=[]
  let last=start
  for(const [u,use,t=0] of plots){
    const type=types.get(use),size=depths[type.size]
    const [x,z]=at(u,t*(2+size/2))
    const side=vertical?(t===0?2:t>0?3:1):(t===0?3:t>0?2:0)
    const l={...type,x,z,side,u,id:id+'/'+use,yaw:yawOf({side})}
    registryWardLots.push(l)
    lots.push(l)
    const stop=l.d/2+.26
    if(t)pave(l.id,Math.min(1.8,l.pitch-.93),[at(u),registryPoint(l,0,stop)])
    else{
      pave(l.id,1.56,[at(last),at(u-stop)])
      last=u+stop
    }
  }
  pave(id+'/exit',1.56,[at(last),at(end)])
  for(const [use,v] of returns){
    const l=lots.find(o=>o.use===use),r=depths[l.size]/2+1.4
    const loop=[at(l.u-r),at(l.u-r,v),at(l.u+r,v),at(l.u+r)]
    pave(l.id+'/side',1.42,loop)
    bypasses.push({l,loop})
  }
  for(const pin of gardens){
    const t=Math.sign(pin),u=-Math.abs(pin),v=4.25*t
    const wall=[...at(u-3.5,v),...at(u+3.5,v)]
    wall.side=vertical?(t>0?3:1):(t>0?2:0)
    wall.id=id+'/garden/'+pin
    wall.garden=Math.abs(pin)%4
    registryWardWalls.push(wall)
  }
  registryCourts.push({id,name,lots,bypasses,start:at(start),end:at(end)})
}
court('petition','递牒入总阁再访吏厨',1,-865,-1189,-1080,[
  [-1173.5,'index',1],[-1161.5,'law',1],[-1149.5,'seal',-1],[-1137,'record'],
  [-1124.5,'dorm',1],[-1113.5,'ink',1],[-1095,'scribe',-1],[-1084,'lunch',-1]],
  [1184,1089])
court('books','验符过簿到图籍后门',1,-1153,-1610,-1511,[
  [-1605.5,'check'],[-1595.5,'books',-1],[-1583.5,'survey',1],[-1570.5,'clerk'],
  [-1556.5,'copy',1],[-1546.5,'shade'],[-1537,'stitch',1],[-1523,'port']],
  [-1561,1515], [['shade',-5.12],['check',5.6]])
court('paper','从校纸长案看曝帖装帧',1,-578,-1803,-1673,[
  [-1799,'proof',1],[-1762,'dry'],[-1730.5,'frame',1],[-1720,'press'],
  [-1708.5,'hear'],[-1697,'mould',1],[-1687.5,'water'],[-1677,'fibre',1]],
  [-1798,-1752,-1699,-1680,1788], [['press',-6.6]])
court('time','登司辰阁经夜值院',1,-865,-1886,-1800,[
  [-1881.5,'case',1],[-1870.5,'ward'],[-1860.5,'roll',1],[-1848,'bell'],
  [-1825,'lamp',-1],[-1814.5,'dorm',1],[-1804.5,'post']],
  [-1863,-1816,1828])
court('hearing','入议事正堂登过簿楼',0,-1729,-877,-798,[
  [-870,'judgement'],[-856.5,'law',-1],[-844.5,'seal',1],[-832,'audit'],
  [-819,'polish',-1],[-803.5,'court']],
  [860], [['audit',-7.1]])
court('house','过宴厅登家藏琴阁',1,-1007,-1191,-1122,[
  [-1186.5,'guest',-1],[-1174.5,'stay'],[-1163,'shoe',-1],[-1151,'banquet'],
  [-1139,'music',1],[-1126.5,'reside',-1]],
  [-1141,1189,1130,1121])
court('silk','织帙裁衣两进院',0,-1725,-1020,-942,[
  [-1013,'silk'],[-1000,'cloth',-1],[-981.5,'work'],[-969.5,'loom',1],
  [-957.5,'key'],[-946,'box',-1]],
  [-991,-972,948], [['silk',-7.1]])
court('read','从候读院登开卷阁',1,-1151,-1095,-1026,[
  [-1088.5,'rest'],[-1077,'bowl',-1],[-1065,'read'],[-1053,'wash',1],
  [-1041.5,'poem'],[-1030,'board',1]],
  [-1055,-1032], [['rest',6.1]])
court('map','递书转绘图内院',1,-1006,-1465,-1392,[
  [-1460.5,'post'],[-1450.5,'copy',-1],[-1438.5,'survey',-1],[-1426.5,'index',-1],
  [-1414.5,'frame',1],[-1404.5,'wait']],
  [-1417,1397])
court('keys','验钥到文书总阁',0,-1875,-1161,-1091,[
  [-1157,'chest',1],[-1147,'lamp',-1],[-1133.5,'key'],[-1121,'rack',1],
  [-1108,'record'],[-1095,'room',1]],
  [], [['key',-6.1]])
court('study','入园经敞厅听琴',1,-579,-1617,-1547,[
  [-1610.5,'poem'],[-1597.5,'walk'],[-1584.5,'study',-1],[-1572.5,'tune',-1],
  [-1561.5,'pavilion',-1],[-1551.5,'reed']],
  [1588,1579], [['reed',5.6]])
court('archive','从检书巷登藏书大阁',0,-1434,-1153,-1087,[
  [-1148.5,'books',-1],[-1137.5,'roll',-1],[-1126.5,'bind',1],[-1113.5,'archive'],
  [-1091,'wash',-1]],
  [-1128], [['archive',-9.1]])
court('work','收纸料看压纸缀帙',1,-578,-1919,-1856,[
  [-1912.5,'trade'],[-1901,'paste',1],[-1891,'press'],[-1881,'glue',-1],
  [-1870.5,'bind',-1],[-1860.5,'shade']],
  [-1903,1872])
court('atlas','舆图重阁与绘舆小院',1,-581,-2049,-1990,[
  [-2044.5,'chart',1],[-2034,'scribe',1],[-2020.5,'atlas'],[-2008,'box',1],
  [-1996.5,'draw']],
  [-2046,-2037,-2010])
court('family','逾仪门到会亲内院',0,-1868,-1365,-1295,[
  [-1358.5,'stay'],[-1345,'family'],[-1332.5,'aunt',-1],[-1315,'kitchen',1],
  [-1300,'bow']],
  [-1323], [['stay',-6.1],['bow',6.6]])
court('feast','饮茶过宴厅游后园',1,-581,-1086,-1035,[
  [-1081.5,'wait'],[-1071.5,'tea',1],[-1060,'room',1],[-1049.5,'reed'],
  [-1039.5,'tune',1]],
  [-1074])
court('supply','备膳汲水到传舍',1,-1154,-1341,-1255,[
  [-1337,'kitchen',-1],[-1327.5,'water'],[-1318,'bowl',1],[-1306.5,'horse'],
  [-1295,'shoe',-1],[-1285.5,'check']],
  [-1320,1297,1278,1269,1260])
court('watch','更楼转纸墨重库',1,-863,-2023,-1975,[
  [-2016.5,'sentry'],[-2003.5,'store',1],[-1990.5,'clerk'],[-1979,'chest',1]],
  [-1981])
court('official','听事过厅至押字楼',0,-1581,-815,-753,[
  [-808,'judgement'],[-796,'polish',-1],[-771.5,'meal',1],[-759.5,'scribeLoft']],
  [798], [['scribeLoft',-6.1]])
court('sleep','宅中寝阁往休沐楼',1,-1016,-1928,-1880,[
  [-1923.5,'guest',1],[-1910.5,'master',1],[-1898.5,'aunt',1],[-1886.5,'rest']],
  [])
court('wind','听事大堂入临风台',0,-1011,-1008,-967,[
  [-1000.5,'hall'],[-987.5,'tea',1],[-974.5,'terrace']],
  [-990])
court('postal','递书巷内登更楼',1,-863,-1061,-1003,[
  [-1056.5,'pass'],[-1044,'bag',-1],[-1032,'bell'],[-1018.5,'sentry'],
  [-1007,'oil',-1]],
  [1009])

// Paving ends at the roadside verge. The clock lane links two courts.
export const registryLinks=[
  ['公议巷',1.82,[[-877,-1729],[-887,-1729]]],
  ['更楼南夹道',1.82,[[-865,-1800],[-855,-1781],[-849,-1775],[-847,-1760],[-848,-1759],[-849,-1729]]],
  ['听事西巷',1.82,[[-815,-1581],[-824,-1581],[-825,-1582],[-825,-1583],[-867,-1583]]],
  ['开卷东口',1.82,[[-1151,-1082],[-1143,-1074]]],
  ['图籍西道',1.55,[[-1006,-1465],[-1005,-1475],[-1005,-1498],[-1017,-1499]]],
  ['赏石园后路',1.82,[[-579,-1547],[-577,-1530],[-595,-1507],[-598,-1504],[-605,-1502],[-614,-1503]]],
  ['藏书东口',1.55,[[-1087,-1434],[-1085,-1423],[-1078,-1423]]],
  ['会亲北巷',1.36,[[-1295,-1868],[-1295,-1876],[-1283,-1876]]],
  ['值更外巷',1.55,[[-863,-2010],[-868,-2010],[-871,-2013],[-891,-2015]]],
  ['寝阁西口',1.82,[[-1016,-1919],[-1019,-1916]]],
  ['书库西横街',1.55,[[-1153,-1589],[-1181,-1584],[-1254,-1583.3]]],
  ['公牒东横街',1.55,[[-865,-1154],[-837,-1151],[-828,-1152],[-814,-1151],[-798,-1153],[-781,-1141]]],
  ['茶楼背巷',1.82,[[-581,-1038],[-587,-1044]]],
  ['印作北巷',1.82,[[-578,-1919],[-575,-1934],[-613,-1952]]],
  ['临风北街',1.82,[[-1008,-1011],[-1011,-955],[-1011,-941],[-1034,-941]]]
]
for(const [key,width,points] of registryLinks)pave('registry/link/'+key,width,points)

export function registryWardDaylight(field){
  for(const l of registryWardLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...registryPoint(l,0,t*l.d/2),t*c,t*s,l.pitch-.4,-l.w/2,l.w/2)
  }
}
const cells=new Map()
function mark(x,z,c,s,w,d){
  const a=Math.abs(c)*w+Math.abs(s)*d,b=Math.abs(s)*w+Math.abs(c)*d
  for(let i=Math.floor((x-a)/32);i<=Math.floor((x+a)/32);i++)
    for(let j=Math.floor((z-b)/32);j<=Math.floor((z+b)/32);j++){
      const k=i*512+j
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push({x,z,c,s,w,d})
    }
}
for(const l of registryWardLots){
  const [c,s]=facing(l)
  mark(l.x,l.z,c,-s,l.roof.hw+.4,l.roof.hd+.4)
}
for(const wall of registryWardWalls){
  const [x,z,a,b]=wall,[c,s]=facing(wall)
  mark((x+a)/2+.85*s,(z+b)/2+.85*c,c,-s,4,1.55)
}
for(const [x,z,a,b,width] of registryWardPaths){
  const len=Math.hypot(a-x,b-z)
  mark((x+a)/2,(z+b)/2,(a-x)/len,(b-z)/len,len/2+.35,width/2+.32)
}
export function registryWardClearing(x,z){
  const cell=cells.get(Math.floor(x/32)*512+Math.floor(z/32))
  if(cell)for(const o of cell){
    const u=x-o.x,v=z-o.z
    if(Math.abs(o.c*u+o.s*v)<o.w&&Math.abs(o.c*v-o.s*u)<o.d)return true
  }
  return false
}
