import {facing,yawOf} from './bearing.js'
import {southPassagePoint,visit,tour} from './southPassageVisits.js'
export {southPassagePoint}

export const southPassageLots=[],southPassagePaths=[],southPassageWalls=[],southPassageWalks=[]
export const southPassageCourts=[]
const ranges=new Map()
// Fictional trades. Read elevations from local -X to +X. Pairs of goods
// occupy opposite bays on one level. A space separates successive floors.
// D door, S counter, W paper lattice, R rail, B lime, O open, A awning.
function range(use,name,w,d,h,rise,hip,front,rear,goods,upper='',hand=1){
  const rooms=goods.split(' ').map(s=>s.split('/')),levels=rooms.length
  const over=levels===3?.87:levels===2?.76:.61
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*.88,
    tint:levels>1?0x4c6069:hip>.28?0x637471:0x817768}
  if(!hip)Object.assign(roof,{gable:'loft',lined:true,local:true})
  ranges.set(use,{use,name,w,d,h,rise,roof,over,front,rear,upper,hand,rooms,levels,
    pitch:w/front.length,through:rear.includes('D'),deck:rooms.map((_,i)=>.16+3.2*i),
    prototype:'south-passage/'+use})
}
// Street gates and through workshops.
range('call','唤客鼓阁',11.98,9.27,11.13,3.65,.94,'WSDOW','BWDWB','tags cups drum','WRRRW',-1)
range('moon','看月茶楼',10.18,9.16,10.86,3.8,.78,'ADO','RDR','cups fruit fan','RRR')
range('guild','行会议价楼',12.1,9.23,8.14,3.05,.53,'OSDSW','WWDBB','scale book','BRRRW',-1)
range('sky','望南楼',10.3,9.22,11.34,3.95,.85,'RDA','WDO','cloth coats cups','WRW')
range('star','星夜灯阁',9.92,9.04,10.68,3.54,.71,'ODS','WDR','lamps shade clock','RWR',-1)
range('bale','收行李穿楼',8.33,8.55,7.43,2.65,.21,'SDS','BDB','chest slips','WWR')
range('check','过秤门楼',8.64,8.35,7.26,2.53,0,'SDR','WDB','scale weights','BWR',-1)
range('supper','留饭楼',8.2,8.42,7.84,2.84,.65,'ODA','RDO','rice cups','RRR')
range('case','香盒行楼',8.48,8.57,7.54,2.98,.38,'ADW','BDW','case book','WRR',-1)
range('draw','展画阁',8.16,8.36,7.78,3.11,.72,'WDA','WDW','roll fan','RRW')
range('relay','换袍门楼',8.26,8.36,7.25,2.52,.18,'WDS','RDB','coats bed','WBW',-1)
range('bowl','青瓷过厅',8.36,8.49,7.42,2.72,0,'ADS','BDW','bowls jars','WRW')
range('lantern','挂灯过街楼',8.64,8.53,7.95,3.29,.81,'RDR','ODO','shade lamps','RRR',-1)
range('tally','交引堂',8.26,8.4,7.35,2.76,.49,'BDW','WDS','seals slips','WWB')
range('loom','锦帛门楼',8.41,8.44,7.69,2.62,.37,'SDW','BDS','cloth sew','RWW',-1)
range('guard','寄物库楼',8.26,8.31,7.11,2.51,0,'BDS','WDB','slips chest','BWB')
range('cord','绳担过廊',7.43,4.36,3.96,1.92,.32,'ODS','BDB','coils/belts')
range('bill','写券行',7.55,4.21,4.33,2.16,0,'SDW','WDR','book/seals')
range('port','递担棚',7.39,4.12,3.88,1.64,.19,'ODO','ODO','tags/bench')
range('dry','曝纸廊',7.48,4.37,4.64,1.98,.5,'RDO','ODR','roll/pegs')
range('wake','醒酒穿堂',7.63,4.25,4.17,1.91,.34,'ADO','WDS','pot/bowls')
range('ladle','分汤铺',7.49,4.28,3.76,1.85,0,'SDA','BDS','bowls/rice')
range('box','装奁门房',7.41,4.34,4.21,1.96,.22,'WDA','BDR','case/chest')
range('boots','客履行',7.35,4.08,3.68,1.69,0,'SDO','RDB','shoes/bench')
range('ice','清凉饮店',7.61,4.18,4.37,2.19,.67,'ADS','RDO','jars/cups')
range('weigh','短秤行',7.54,4.31,4.54,2.04,.15,'RDS','WDO','scale/weights')
range('belt','束带廊',7.4,4.23,3.93,1.92,.28,'ODW','BDW','belts/sew')
range('oil','香油过作',7.38,4.39,4.16,1.89,0,'SDS','SDW','jars/bin')
range('parcel','行包穿铺',7.42,4.34,4.24,2.1,.39,'SDR','ODW','cloth/coils')
range('flower','花果夹门',7.53,4.17,4.41,2.22,.74,'ADO','RDR','fruit/basket')
range('wine','醅酒棚',7.47,4.3,3.7,1.63,.15,'RDA','ODB','jars/bench')
range('canopy','伞行过间',7.32,4.44,4.32,2.01,.43,'ODR','SDR','shade/pegs')
range('tea','歇担茶棚',7.36,4.12,3.92,1.79,.37,'ODA','RDS','cups/bench')
range('lamp','绢灯作',7.52,4.19,4.02,1.9,0,'WDS','WDB','lamps/sew')
// Side ranges. Small food shops, lamp making, dressing and pack trades.
range('inn','早行客舍',8.5,8.54,7.45,2.71,.4,'WDS','BWB','tags bed','WRW',-1)
range('shelf','香料栈',8.36,8.31,7.23,2.74,0,'BDA','BDB','case jars','BWW')
range('robe','彩衣楼',8.28,8.4,7.8,3.16,.63,'ADA','BWW','coats sew','RRW',-1)
range('song','听曲楼',8.6,8.51,8.1,3.38,.96,'ODR','WDW','cups drum','RRR')
range('cap','冠带铺',7.4,4.1,3.73,1.72,0,'WDS','BBW','belts/case')
range('boot','纳底作',7.56,4.22,4.22,1.89,.26,'SDW','WBB','sew/shoes')
range('fur','裘衣店',7.41,4.31,3.99,1.98,.33,'ADW','BBB','coats/cloth')
range('silk','缠绢作',7.39,4.24,4.49,1.95,.12,'ODW','BWB','wheel/cloth')
range('stitch','补袍舍',7.5,4.29,3.86,1.66,0,'SDO','BBW','sew/coats')
range('cotton','絮被铺',7.35,4.17,4.18,2.05,.39,'RDS','WBB','cloth/bed')
range('thread','绣线铺',7.56,4.25,4.06,2.04,.31,'ADS','BBR','pegs/sew')
range('hat','凉笠铺',7.47,4.13,3.88,1.83,.56,'ODA','BRW','basket/belts')
range('needle','梳篦肆',7.48,4.24,3.81,1.72,.16,'SDA','WBW','comb/pegs')
range('comb','理发间',7.4,4.45,4.33,2.17,.41,'WDR','WWW','comb/bench')
range('bamboo','削骨作',7.57,4.36,4.23,1.87,0,'ODO','RBR','pegs/basket')
range('paint','画扇房',7.51,4.08,4.04,2.06,.61,'WDA','BWW','fan/roll')
range('scroll','书画铺',7.33,4.26,3.85,1.91,.19,'WDS','WWB','roll/book')
range('mount','装裱斋',7.49,4.4,4.24,2.12,.35,'RDO','WBW','roll/chest')
range('sell','彩扇铺',7.42,4.14,4.11,1.87,.32,'ADA','BRB','fan/case')
range('paper','裁笺室',7.45,4.27,3.64,1.65,0,'BDW','BWB','book/roll')
range('press','印记店',7.38,4.21,4.13,1.79,.18,'SDS','BBW','seals/slips')
range('wax','烛坊',7.51,4.32,4.4,2.13,.29,'ODS','BWB','wax/lamps')
range('red','挂红铺',7.44,4.25,3.74,1.63,0,'ADR','WBB','lamps/cloth')
range('night','守夜房',7.61,4.29,4.31,2.24,.73,'RDR','BRB','drum/clock')
range('wick','捻芯作',7.33,4.34,3.87,1.88,.24,'SDR','BBW','wheel/wax')
range('frame','扎灯架',7.39,4.05,4.27,1.97,.39,'ODR','BWR','shade/coils')
range('stove','焙食灶',7.47,4.32,4.36,2.06,0,'BDO','BBW','pot/bin')
range('soup','热羹店',7.41,4.36,4.04,1.96,.52,'ADS','WBR','pot/bowls')
range('steam','甑饭铺',7.46,4.17,3.65,1.67,.28,'SDO','BWB','rice/jars')
range('peach','鲜桃肆',7.34,4.09,3.87,1.84,.27,'ODR','BRB','fruit/bowls')
range('plum','梅子铺',7.53,4.37,4.29,2.07,.36,'SDW','BRW','fruit/jars')
range('pear','梨脯作',7.47,4.24,3.68,1.63,0,'SDA','BBB','fruit/bin')
range('snack','果盘肆',7.5,4.22,4.14,2.18,.59,'ADO','RDB','fruit/cups')
range('whisk','点茶房',7.42,4.36,4.23,2.03,.49,'RDA','WRW','cups/bowls')
range('meal','脚夫食舍',7.52,4.1,3.97,1.81,.33,'ODS','BBR','rice/bench')
range('glaze','盏盘铺',7.46,4.29,4.18,2.09,.56,'SDR','WWB','bowls/chest')
range('pickle','酱菜瓮房',7.36,4.32,3.83,1.68,0,'BDS','WBB','jars/tubs')
range('rest','换肩歇棚',7.56,4.18,3.82,1.79,.32,'ODO','RRR','bench/tags')
range('stack','脚行堆房',7.31,4.4,4.33,2.02,0,'BDW','BBB','sacks/scale')
range('bed','席铺',7.48,4.07,3.76,1.63,.17,'RDO','BWW','bed/bench')
range('weave','编筐作',7.39,4.18,4.05,1.95,.35,'ODR','BRR','basket/coils')
range('cords','捻索房',7.5,4.33,4.28,2.03,.27,'ODO','WBR','wheel/coils')
range('load','装担棚',7.45,4.3,4.42,1.98,.11,'ODS','RRB','scale/sacks')
range('keys','寄箱间',7.42,4.13,3.9,1.72,0,'SDB','BBW','tags/chest')
range('bind','扎包袱作',7.47,4.21,4.01,1.89,.43,'RDS','BRB','cloth/belts')
range('ticket','赁担铺',7.56,4.19,4.15,1.97,.33,'SDS','WBB','slips/tags')
range('clay','砂锅行',7.5,4.3,4.25,2.14,.47,'WDO','BRW','pot/jars')

range('ribbon','彩绦穿铺',7.36,4.22,4.02,1.94,.42,'ADS','SDR','belts/cloth')
range('buckle','结扣小廊',7.3,4.13,3.75,1.57,0,'WDR','BDO','pegs/sew')
range('bell','卖铜铃行',7.32,4.12,3.61,1.68,.29,'RDS','RDS','weights/lamps')
range('exchange','客商交引楼',8.55,8.4,7.44,2.94,.59,'WDR','BDS','book weights','RWR',-1)
range('rope','绾索作',7.33,4.08,4.22,1.82,.32,'ODR','RDO','coils/wheel')

function line(width,...points){
  for(let i=1;i<points.length;i++){
    const l=[...points[i-1],...points[i]]
    if(Math.hypot(l[0]-l[2],l[1]-l[3])<.01)continue
    l.id='south-passage/'+(width?'path/':'wall/')+l.join('/')
    if(width)l.push(width)
    ;(width?southPassagePaths:southPassageWalls).push(l)
  }
}
const lane=(...p)=>line(1.88,...p)
const wall=(...p)=>line(0,...p)

// Sections can be walked in either direction. Zero offset is a two-door
// hall spanning the lane. Signed offsets face the lane across an apron.
// Stop the paving at the stone plinth, leaving the floor to join the ends.
function court(key,name,z,start,end,places,approach=[],leave=[]){
  const id='south-passage/'+key,lots=[],points=approach.concat([[start,z]])
  const sign=Math.sign(end-start)
  let prev=start,opening=1.88
  for(const [x,use,offset=0] of places){
    const type=ranges.get(use)
    const side=offset?(offset>0?2:0):(sign>0?3:1)
    const l={...type,x,z:z+offset,side,yaw:yawOf({side}),id:id+'/'+use}
    if(!offset&&!l.through)throw Error('Blocked hall '+l.id)
    southPassageLots.push(l)
    lots.push(l)
    const edge=l.d/2+.24,apron=[x,z],width=Math.min(l.pitch-.92,1.78)
    if(offset){
      line(width,apron,southPassagePoint(l,0,edge))
      points.push(apron,...visit(l),apron)
    }else{
      line(Math.min(opening,width),[prev,z],[x-sign*edge,z])
      opening=width
      prev=x+sign*edge
      points.push(...visit(l))
    }
  }
  line(Math.min(opening,places.every(p=>p[2])?1.46:1.88),[prev,z],[end,z])
  points.push([end,z],...leave)
  southPassageWalks.push(tour(key,name,points))
  southPassageCourts.push({id,name,lots})
}
function link(key,name,...points){
  southPassageWalks.push(tour(key,name,points))
}

// Axial thresholds on both sides of the Zhuque gate. Turn north after
// the eastern baggage check and leave along the old canal-bank alley.
court('inside','朱雀门内穿行李院到果肆',584.5,9,38.8,[
  [12.25,'cord'],[20.7,'bale'],[29.27,'tea'],[35.42,'snack']
],[[0,584.5]],[[38.8,578],[9,578],[1,578]])
line(1.36,[38.8,584.5],[38.8,578],[9,578])
court('outside','朱雀门外过客履铺登换袍楼',628.4,9,30,[
  [13,'boots'],[21.5,'relay']
],[[0,628.4]],[[30,616]])
lane([30,628.4],[30,616])
court('pouch','回廊交担看绣线装奁',616,21.4,48,[
  [26,'cap',-5],[36.6,'box'],[44.4,'thread',-4.8],[44.4,'boot',4.6]
],[],[[49,616],[49,627],[52,627]])
lane([48,616],[49.3,616])
wall([21,608.5],[21,613])
wall([32.6,622.3],[35,622.3])
link('gate','南门大街经客履穿楼出东巷',[0,646],[0,628.4],[30,628.4],[30,616],[49,616],[49,627],[52,627])

// West of Qingshi, a 209 m strip behind the old south row. The central
// court joins the old street at -721. Keep the west and east back lanes
// open between the towers, with several short passages across each row.
lane([-721,560.5],[-721,584])
court('lamp','横街灯巷登星夜阁',584,-721,-767,[
  [-726.5,'wax',5],[-727.5,'frame',-4.9],[-738,'star'],[-749,'red',4.8],
  [-749,'lamp',-4.85],[-758.5,'wick',-5],[-759,'night',4.85]
],[[-721,555],[-721,576]])
court('fan','听鼓过画扇街',584,-767,-803,[
  [-773,'call'],[-784.3,'sell',4.9],[-784.7,'dry',-4.9],
  [-794.1,'paint',-5],[-794.6,'bamboo',4.8]
])
court('paper','裱画院西登展画阁',584,-803,-838,[
  [-809.2,'draw'],[-819.3,'mount',4.8],[-820,'scroll',-4.9],
  [-829.5,'press',4.95],[-830,'paper',-4.8]
])
court('south','横街验引看衣锦',584,-721,-679.72,[
  [-715.5,'parcel',5],[-715.5,'bind',-4.9],[-705,'loom'],
  [-694.7,'silk',4.83],[-694.4,'belt',-5],[-685,'cotton',4.96],[-684.6,'fur',-4.78]
],[[-721,555]])
court('supper','东巷看月饮茶尝梅',584,-679.72,-633,[
  [-673.8,'moon'],[-663.6,'ice',-4.92],[-663.2,'plum',4.9],[-654.6,'glaze',-4.9],
  [-653.8,'steam',4.78],[-644.2,'supper']
])
lane([-838,584],[-838,592.7],[-803,592.7],[-803,584])
lane([-694.4,575.5],[-721,575.5])
line(1.44,[-721,584],[-721,592.8],[-679.72,592.8],[-679.72,584])
line(1.55,[-721,584],[-721,575.35],[-765,575.35],[-765,584])
line(1.54,[-803,584],[-803,575.18],[-767,575.18],[-767,584])
line(1.44,[-679.72,584],[-679.72,575.6],[-635,575.6],[-635,584])
wall([-837.8,576],[-837.8,581.6])
wall([-795,592.6],[-784,592.6])
wall([-765.5,586.2],[-765.5,591.8])
wall([-708,590.1],[-702,590.1])
wall([-676,590.8],[-670,590.8])
wall([-633,586.5],[-633,592.4])
link('light','横街经灯作和画扇院穿堂到西里巷',[-721,555],[-721,575.35],[-749,575.35],[-749,584],
  [-784.7,584],[-784.7,575.18],[-803,575.18],[-803,584],[-838,584],[-838,592.7],[-803,592.7],[-803,584])
link('cloth','横街从行包铺绕院看锦帛楼',[-721,555],[-721,584],[-715.5,584],[-715.5,592.8],
  [-679.72,592.8],[-679.72,584],[-694.4,584],[-694.4,575.5],[-721,575.5],[-721,555])
link('drinks','看月楼过清凉饮店出北巷',[-705,584],[-663.6,584],[-663.6,575.6],[-635,575.6],[-635,584],[-675,584],[-679.72,584])

// The wall returns and old watch posts interrupt this band. Give each
// market its own entrance and use the gaps in the existing shop rows.
court('west','横街西廊入秤院登议价楼',585,-308,-235,[
  [-300,'check'],[-288.2,'load',4.8],[-278,'guild'],[-268,'stack',4.86],
  [-267,'ticket',-4.8],[-258.4,'weigh'],[-250.2,'rest',4.8],[-240.1,'guard']
],[[-290,555],[-290,575],[-308,575]])
lane([-290,560.8],[-290,575],[-308,575],[-308,585])
lane([-290,575],[-290,585])
wall([-308,587.2],[-308,592.7])
court('drum','过鼓院入宿栈',585,-131,-181,[
  [-137,'bill'],[-151,'inn',-6.2],[-151,'keys',4.8],[-161.6,'tally'],
  [-172,'bed',4.9],[-172,'hat',-4.9]
],[[-145,555],[-145,577],[-131,577]])
lane([-145,560.5],[-145,577],[-131,577],[-131,585])
wall([-181,577.6],[-181,582.6])
court('peach','过花果小门到鲜桃铺',584,224,206,[
  [220,'flower'],[211,'peach',-5],[211,'weave',4.9]
],[[227.5,555],[227.5,575],[224,575]],[[206,592.65],[245,592.65],[245,584]])
lane([227.5,560.5],[227.5,575],[224,575],[224,584])
lane([206,584],[206,592.65],[245,592.65],[245,584])
court('porcelain','穿青瓷堂到凉饮廊',584,245,275,[
  [251,'bowl'],[261,'whisk',4.9],[261.2,'snack',-3.55],[270,'ice']
])
court('east','东横街灯棚过夜宴楼',584,614,580.7,[
  [608,'lantern'],[598,'frame',4.78],[598,'wax',-4.91],[587.8,'supper']
],[[617,555],[617,575],[614,575]],[[580.7,589.8],[591,589.8],[591,592.1],[614,592.1],[614,575],[617,575],[617,555]])
lane([617,560.8],[617,575],[614,575],[614,584])
lane([580.7,584],[580.7,589.8],[591,589.8],[591,592.1],[614,592.1],[614,584])
wall([604,576.1],[604,577.8])

// The southern cross street meets the small bridges over the Cai. End
// paths outside the apron. The old road is the link between these rows.
court('bridge','西桥北从羹铺到饭行',1132.8,-100,-129,[
  [-104,'soup',-3.8],[-114,'stove',-3.8],[-124,'meal',-3.8]
],[[-100,1140]],[[-129,1140]])

court('swest','横街西桥南分汤入酒廊',1151.8,-52,-71,[
  [-56.5,'ladle'],[-65.5,'wake']
],[[-52,1140]],[[-71,1140]])
lane([-52,1147],[-52,1151.8])
lane([-71,1147],[-71,1151.8])
court('cross','东桥画阁与香油作',1153.7,79,97.52,[
  [85.3,'draw'],[93.8,'oil']
],[[79,1140]],[[97.52,1140]])
lane([79,1147],[79,1153.7])
line(1.5,[97.52,1147],[97.52,1153.7])
court('spice','入香盒过楼看装奁',1152.8,128,157,[
  [134,'case'],[143.5,'box'],[150.9,'glaze',5.35]
],[[128,1140]],[[157,1140]])
lane([128,1148],[128,1152.8])
lane([157,1148],[157,1152.8])
court('apron','转入绸庄南侧菜巷',1165.8,49,24,[
  [44,'oil'],[35.5,'wine'],[28,'pickle',-4.1]
],[[52,1165.8]],[[24,1171],[49,1171],[52,1171]])
lane([24,1165.8],[24,1171],[49,1171])
wall([34,1160],[47,1160])

// Old lateral alleys south of the gate determine the entry, the turn
// beneath the galleries and the exit. Keep the lower canal banks clear.
court('saddle','西里巷入脚行看封包',1007,-654,-705,[
  [-665,'bale'],[-675,'ticket',-4.6],[-675,'keys',4.7],
  [-685,'guard'],[-694,'cord'],[-701,'belt']
],[[-658,974],[-658,1007]],[[-711,1007]])
lane([-658,977],[-658,1007])
lane([-705,1007],[-718,1007])
court('bamboo','编筐棚过伞行至彩衣楼',721,-602,-510,[
  [-597,'canopy'],[-588.5,'port'],[-580,'dry'],[-564,'cords',4.25],
  [-555,'weave',4.35],[-533,'bamboo',4.65],[-518,'robe',6.9]
],[],[[-527.3,721],[-527.3,737]])
lane([-527.3,721],[-527.3,731.5])
wall([-536,732],[-533,732])
court('city','西水关外过账夹巷',610.9,-129,-210,[
  [-142,'meal',4.6],[-152,'bill'],[-162,'weigh'],[-172,'tea'],
  [-181,'rest',4.25],[-191,'bell'],[-201,'ribbon']
],[[-97,625],[-97,610.9]])
lane([-97,619.5],[-97,610.9],[-129,610.9])
wall([-147,617.7],[-147,621.3])
court('weigh','东里巷从粮担作到过秤楼',1008,273,324,[
  [291,'stack',-4.8],[291,'load',4.8],[301,'check'],
  [311.2,'bind',-4.8],[311,'cords',4.9],[320,'rope']
],[[244,991],[244,1008]])
lane([244,996.5],[244,1008],[273,1008])
wall([284.5,1015],[284.5,1010.1])
court('candle','巷北看烛坊转入笼灯院',1007.6,114,185,[
  [119,'lamp'],[128,'bell'],[138,'wick',4.9],[139,'red',-5],
  [149,'lantern'],[159.4,'needle',4.8],[167.6,'ribbon'],[176,'flower']
],[],[[188,1008.5],[244,1008.5],[244,991]])
line(1.44,[185,1007.6],[188,1008.5],[244,1008.5])

// Across the old porter lane, the two short projecting ranges frame
// a court. The northern alley enters beside the old tree, not through it.
court('guest','客院过履铺登望南楼',1006,-758,-798,[
  [-767,'boots'],[-778.8,'stitch',-5.9],[-779,'comb',4.85],[-790,'sky']
],[[-763,991],[-763,1006]], [[-798,998],[-790,998]])
lane([-763,996],[-763,1006])
lane([-798,1006],[-798,998],[-790,998])
lane([-718,1007],[-740,1007],[-758,1006])
wall([-795,1012.6],[-785,1012.6])
link('carry','封包西巷过寄物铺出客院北口',[-684,1007],[-740,1007],[-758,1006],[-763,1006],[-763,991])
court('mill','竹巷西口过伞棚到交引堂',717,-640,-678,[
  [-652,'canopy'],[-662,'buckle'],[-672,'exchange']
],[[-640,737],[-640,717]])
lane([-640,731.5],[-640,717])
lane([-640,717],[-603,717],[-603,721],[-602,721])
court('host','横街东舍验引看绳担',582.9,140,121,[
  [134,'tally'],[125,'rope']
],[[140,555]],[[140,582.9],[140,555]])
lane([140,560.6],[140,582.9])
court('chest','东夹街访香料铺',581,140,161,[
  [147,'case'],[156,'parcel']
])
wall([143,574],[157,574])

// The beans-and-spice court opens directly on the south side of the
// transverse road. The porter yard turns around an existing tree stand.
court('beans','横街南香料栈出夹巷',566.3,-115.88,-98.25,[
  [-110,'shelf'],[-101.9,'wake']
],[[-115.88,555]],[[-98.25,575],[-119,575],[-119,578],[-131,578],[-131,585]])
line(1.52,[-115.88,560.5],[-115.88,566.3])
line(1.48,[-98.25,566.3],[-98.25,575],[-119,575],[-119,578],[-131,578])
court('food','食院闻曲到梨脯铺',584,-337,-361.5,[
  [-343,'song'],[-354,'pear',-5],[-354,'clay',4.84]
],[[-290,555],[-290,575],[-337,575]], [[-361.5,591],[-359,591]])
line(1.56,[-308,575],[-337,575],[-337,584])
wall([-350,592.4],[-340,592.4])
link('lanes','过客院回香料栈出横街',[-145,555],[-145,585],[-131,585],[-131,578],[-119,578],[-119,575],
  [-98.25,575],[-98.25,566.3],[-115.88,566.3],[-115.88,555])

export function southPassageDaylight(field){
  for(const l of southPassageLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...southPassagePoint(l,0,t*l.d/2),t*c,t*s,l.pitch-.4,-l.w/2,l.w/2)
  }
}

// Grass queries are frequent in the scattered courts. Bucket the actual
// rectangles along X instead of scanning the entire plan for every plant.
const zones=new Map()
function clear(x,z,[c,s],w,d){
  const r=Math.abs(c)*w+Math.abs(s)*d
  for(let i=Math.floor((x-r)/32);i<=Math.floor((x+r)/32);i++){
    if(!zones.has(i))zones.set(i,[])
    zones.get(i).push({x,z,c,s,w,d})
  }
}
for(const l of southPassageLots)clear(l.x,l.z,[Math.cos(l.yaw),-Math.sin(l.yaw)],l.roof.hw+.35,l.roof.hd+.35)
for(const [x,z,a,b,w=.7] of [...southPassageWalls,...southPassagePaths]){
  const len=Math.hypot(a-x,b-z)
  clear((x+a)/2,(z+b)/2,[(a-x)/len,(b-z)/len],len/2+.28,w/2+.32)
}
export function southPassageClearing(x,z){
  const local=zones.get(Math.floor(x/32))
  if(local)for(const o of local){
    const a=x-o.x,b=z-o.z
    if(Math.abs(o.c*a+o.s*b)<o.w&&Math.abs(o.c*b-o.s*a)<o.d)return true
  }
  return false
}
