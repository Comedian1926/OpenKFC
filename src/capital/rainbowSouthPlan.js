import {facing} from './bearing.js'
import {rainbowSouthPoint,circuit,tour} from './rainbowSouthVisits.js'

export {rainbowSouthPoint}
export const rainbowSouthLots=[],rainbowSouthPaths=[],rainbowSouthWalls=[],rainbowSouthWalks=[]

// Inferred south-bank trades. Reuse the two neighbouring timber systems
// with their original bay alphabets, floor pitches and stair wells. The
// pin is always the centre of the ground floor, +Z faces the public lane.
const types=new Map()
function register(freight,plans){
  for(const [use,name,w,d,h,rise,hip,front,rear,...rooms] of plans){
    const levels=rooms.length,pitch=w/front.length,over=levels===3?1.25:levels===2?1:.78
    const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*(freight?.81:.99),
      tint:levels>1?0x4c6267:hip>.4?0x627271:0x807465}
    if(!hip)Object.assign(roof,{gable:'loft',local:true,lined:true})
    if(levels===3)roof.sweep=.42
    types.set(use,{use,name,w,d,h,rise,front,rear,through:rear.includes('D'),levels,over,pitch,roof,
      rooms:rooms.map(r=>r.split(' ')),deck:rooms.map((_,i)=>.16+i*(freight?3.2:3.6)),
      freight,prototype:'rainbow-south/'+use})
  }
}
// Market frames. C counter, L lattice, P plaster, O open, D doorway.
register(false,[
  ['look','望汴酒阁',17.6,11,11.68,3.92,.93,'OCDCL','PLLPP','jars','music','tea'],
  ['wine','分酒穿楼',14,9.5,7.88,3.08,.69,'LCDCO','OLDLP','jars','tea'],
  ['tea','听桨茶楼',13.2,9.4,7.45,2.84,.42,'CDO','LDL','whisk','tea'],
  ['guest','汴南邸楼',15.8,10,8.12,3.24,.48,'PLDCL','PLDLP','keys','bed'],
  ['rest','歇担小楼',12.6,9.1,7.58,2.73,0,'LDL','PLP','seats','bed'],
  ['night','宿渡灯楼',14.8,9.6,7.82,2.96,.57,'CLDLP','PLPLP','lantern','bed'],
  ['tiles','棋窗小阁',13,9.2,7.36,2.89,.38,'ODL','LLP','tea','go'],
  ['music','吹笛楼',14.4,9.6,8.18,3.31,.82,'LODCO','LPDPL','seats','music'],
  ['broth','鲜鱼羹肆',10,5.6,4.48,2.22,.32,'ODC','LPL','hearth fish'],
  ['broil','炙鲤铺',8.3,4.9,4.13,1.73,0,'CDO','LPP','fish hearth'],
  ['pickle','酒糟鲞铺',11.3,5.7,4.31,2.12,.21,'CDL','LPP','jars rack'],
  ['fresh','活鲫穿堂',13.8,6.4,5.16,2.47,.33,'CODCO','OLDLO','tub fish'],
  ['salt','盐鱼铺',9.1,5.2,3.88,1.87,0,'LDC','PPL','salt fish'],
  ['fillet','切鲙案',8,4.8,3.79,1.63,.18,'CDL','PPL','fish blade'],
  ['rack','风鱼长廊',16.2,5.8,4.21,1.93,.17,'OODLO','OLDLO','rack tray'],
  ['trap','竹笼作',9.5,5.1,3.81,1.92,0,'ODL','PLP','trap bamboo'],
  ['bowl','下酒碟铺',8.4,5,3.64,1.57,.26,'LDC','PLP','tray tea'],
  ['brew','温醅店',10.9,6,4.67,2.22,.58,'CDC','LDL','hearth jars'],
  ['rice','荷饭灶屋',10.4,5.8,4.85,2.26,0,'LDO','PLP','hearth leaf'],
  ['cake','糯糕肆',8.7,5,3.72,1.82,.26,'ODC','LPL','cake tea'],
  ['well','汲水过廊',11.8,5.4,4.37,2.09,.72,'ODO','LDO','urn yoke'],
  ['bath','浴汤间',11.5,6.2,4.91,2.34,0,'PDL','PLP','tub hearth'],
  ['quilt','铺被房',9.2,5.4,4.12,1.86,.19,'LDP','PLL','quilt bed'],
  ['mat','席房',8.5,5.3,3.8,1.76,0,'LDL','PPL','bed seats'],
  ['shoe','寄履舍',8,4.7,3.74,1.6,.22,'CDL','PLP','clogs seats'],
  ['stove','炭炉铺',8.6,5.2,4.56,2.24,.14,'LDO','PLP','hearth urn'],
  ['pole','修篙架',12.1,5.9,4.33,2.06,0,'ODO','OPL','rod bamboo'],
  ['hone','砺刃作',9.8,5.6,4.19,1.96,.13,'ODL','LPP','grind blade'],
  ['cooper','补桶铺',10.6,5.3,4.36,1.98,.22,'CDO','PLP','hoop stave'],
  ['saw','解板作',11.2,6.3,4.58,2.21,0,'ODO','PPL','stave blade'],
  ['porter','脚夫穿棚',13.6,5.6,4.3,2.13,.41,'OODCO','OPDPL','yoke seats'],
  ['basket','担篮铺',9.4,5.1,3.83,1.7,.12,'ODC','LPP','tray yoke'],
  ['light','桅灯行',10.1,5.6,4.22,2.01,.39,'LDC','PLP','lantern bamboo']
])
// Water-gate frames. R timber rail, S service sill, W window, B blank.
register(true,[
  ['scale','复秤过厅',14.8,6.6,5.35,2.64,.26,'RODSO','OWDWR','scale weights'],
  ['rain','吊包穿栈',15.4,8.8,7.91,3.2,.42,'OODOO','BRDRB','slings','bales'],
  ['wind','辘轳转运楼',14.5,8.7,7.56,2.92,.18,'RSDOR','BWDWB','wheel','coils'],
  ['store','苫包楼库',13.6,8.5,7.33,2.74,0,'WDS','BWB','sacks','bales'],
  ['clerk','勘券账阁',13.1,8.6,7.72,2.82,.6,'SWDSW','BWDWB','slips','book'],
  ['bunk','行脚通铺',14.6,8.9,7.58,2.75,0,'BWDWB','WBWBW','chest','bed'],
  ['pillow','枕河客舍',13.5,8.6,7.96,3.22,.74,'RWDWS','BWDWB','shoes','bed'],
  ['flags','船旗楼',13.8,8.8,8.27,3.29,.88,'ORDRO','WRDRW','flags','drum'],
  ['loom','晒帛楼',12.9,8.4,7.17,2.74,.22,'SDO','WDR','cloth','coats'],
  ['dryer','晾衣木廊',16.4,5.6,4.08,1.91,.22,'OODRO','RODOR','coats belts'],
  ['shed','雨歇木廊',15.6,5.2,3.92,1.84,.08,'OODOO','ORDRO','bench poles'],
  ['oars','补桨穿棚',13.4,6.1,4.89,2.43,.16,'OODRO','BWDRO','poles pegs'],
  ['hoist','修绞盘作',11.4,5.8,4.42,2.16,0,'ODR','BWB','wheel blocks'],
  ['rope','搓绳间',10.4,5.8,4.18,1.98,.17,'ODW','BBW','coils splice'],
  ['net','缀网铺',8.8,5.3,3.79,1.64,.21,'SDO','BWB','net sew'],
  ['glue','熬胶间',9.1,5.5,4.58,2.31,0,'WDO','BBW','pot wax'],
  ['iron','铁钩肆',8.3,4.8,3.67,1.59,.14,'SDW','WBB','hooks weights'],
  ['nail','木钉铺',8,4.8,3.61,1.68,0,'ODS','BRB','pegs hemp'],
  ['wash','浣衣穿堂',11.4,5.5,4.26,2.15,.32,'RDO','ODR','tubs cloth'],
  ['wring','绞布作',10.6,5.6,4.39,2.08,0,'ODW','WBB','wheel tubs'],
  ['patch','补衣间',8.6,4.9,3.75,1.72,.16,'WDS','BWB','sew cloth'],
  ['brush','理麻铺',9.3,5.3,3.94,1.9,.29,'SDW','BBW','comb hemp'],
  ['bundle','束装作',11.2,5.8,4.53,2.11,0,'ODS','RWB','belts chest'],
  ['tag','认筹间',8.2,4.9,3.68,1.73,.27,'SDR','BWB','tags slips'],
  ['bind','打包穿廊',12.7,5.9,4.75,2.22,.12,'ODR','BDO','bales slings'],
  ['seal','封缄铺',9.4,5.6,4.24,1.93,0,'WDS','BBW','seals wax'],
  ['straw','苫草棚',10.8,5.3,4.12,2.07,.27,'RDO','RWB','straw sacks'],
  ['tally','点货房',10.3,5.4,4.3,2.1,.38,'SDW','BWB','slips chest'],
  ['pack','空担棚',11.4,5.6,4.56,1.98,.14,'ODO','RRB','pallet poles'],
  ['teaJar','茶瓮库',11.7,6.3,5.29,2.6,0,'BDW','WBW','jars bin'],
  ['lamp','行夜灯铺',9.6,5.1,4.07,2.03,.47,'WDS','BRR','lamps wax']
])

function stroke(width,...points){
  for(let i=1;i<points.length;i++){
    const l=[...points[i-1],...points[i]]
    if(l[0]===l[2]&&l[1]===l[3])continue
    l.id='rainbow-south/'+(width?'path/':'wall/')+l.join('/')
    if(width)l.push(width)
    const lines=width?rainbowSouthPaths:rainbowSouthWalls
    lines.push(l)
  }
}
const wall=(...points)=>stroke(0,...points)

// A row faces the preceding lane. Through bays link two lanes without
// painting road under a floor. The side exit remains open to hand carts.
function yard(site,name,lanes,exit,...ranges){
  const rows=ranges.map((pins,i)=>pins.map(([use,x,z])=>{
    const side=z>lanes[i]?2:0,dir=side?-1:1
    const l={...types.get(use),id:'rainbow-south/'+site+'/'+use,site,x,z,side,yaw:side*Math.PI/2}
    rainbowSouthLots.push(l)
    const width=Math.min(2.35,l.pitch-.92),lip=l.d/2+.26
    stroke(width,[x,lanes[i]],[x,z+dir*lip])
    if(l.through)stroke(width,[x,z-dir*lip],[x,lanes[i+1]])
    return l
  }))
  for(let i=1;i<lanes.length;i++){
    const xs=[exit,...rows[i-1].filter(l=>l.through).map(l=>l.x),...(rows[i]??[]).map(l=>l.x)]
    stroke(2.65,[Math.min(...xs),lanes[i]],[Math.max(...xs),lanes[i]])
  }
  if(site!=='winch')stroke(2.55,[exit,lanes[0]],[exit,lanes.at(-1)])
  rainbowSouthWalks.push(circuit(site,name,lanes,rows,exit))
}

// Upstream. The previous tow walk ends north of the work area. Leave
// the old hostel approach open and turn south behind the two tree belts.
const west=[[3897,556],[3897,572],[4041,572],[4041,557.9],[4068,557.9],[4071,559],[4240,559],[4240,591.45]]
stroke(3.25,...west)
stroke(3,[3892.5,572],[3897,572])
// Between the two protected crowns the clear strip narrows to 1.88 m.
stroke(1.54,[4240,591.45],[4282,591.45])
const bend=[[4282,591.45],[4282,577],[4324,577],[4324,583.2],[4406,583.2],[4412.8,585.5]]
stroke(3.1,...bend)

yard('malt','沿酒幌看温醅与炙鱼',[572,588.5],3892.5,
  [['brew',3901,579.3],['wine',3916.2,579.9],['broil',3934,578.5],['cake',3956,577.4]],
  [['teaJar',3901,595],['stove',3915,594]])
yard('jujube','酒阁对面吃鲜鱼羹',[572],3986,
  [['pickle',3909,563.4],['look',3927,562.8],['broth',3945,563],['fillet',3958,564],['tiles',3973,563]])
yard('porter','穿脚棚到后院寄履',[572,587],3988,
  [['porter',3974,578.8],['shoe',3996,578],['mat',4007,578.6]],
  [['quilt',3992,594],['rest',4007,595]])
yard('inn','从客舍穿入汤院洗衣',[572,589,605],4033.5,
  [['guest',4022.5,580.3]],
  [['wash',4023,596]],
  [['bath',4023,612]])
yard('bed','过席房访向河小阁',[572],4039,
  [['night',4024,563]])
stroke(2.8,[3946,572],[3946,612],[4013,612],[4013,627],[4085.8,627],[4085.8,576])
yard('mill','过汲水廊看磨刃打箍',[612,628],3962,
  [['bowl',3954,618.6],['well',3971,619.8],['cooper',3985,619.4],['hone',3999,619.7]],
  [['stove',3953,635],['rope',3970,634.9],['pack',3985,635.6],['straw',4000,634.8]])
yard('willow','过柳荫看补衣熏被',[627,644],4051,
  [['patch',4021,634],['dryer',4037,634.8]],
  [['mat',4021,651],['quilt',4036,650.7]])
yard('loads','穿账阁看茶瓮归库',[627,643],4085,
  [['clerk',4061,635],['bundle',4076,634]],
  [['teaJar',4081,650.2]])
yard('forge','修篙巷访木钉与熬胶间',[627],4085.8,
  [['nail',4060,620],['glue',4073,619]])
stroke(2.95,[4085.8,627],[4124,627])
yard('barrel','沿补桶院选篾修具',[627,643],4123,
  [['cooper',4096,634.6],['oars',4112,635.2]],
  [['hoist',4101,650.3],['pole',4116,650.1]])
yard('timber','看板材入棚与铁钩铺',[627],4123,
  [['saw',4097,619],['iron',4109.6,619.5],['basket',4121.7,619]])
wall([4093,655],[4124,655])
wall([3945,642],[4008,642])
wall([4014,657],[4045,657])
wall([3893,601],[3921,601])
wall([3948,600],[3962,600])
wall([3985,603],[4015,603])
wall([4015,619],[4033,619])

// A farm and its south-facing porch occupy the gap behind the first row.
yard('repairs','进补桨棚看解板修篙',[559,576],4066,
  [['oars',4076,567],['pole',4092,566.4],['saw',4106.6,566.8]],
  [['nail',4093,582.4],['hone',4104.6,583]])
yard('rig','循绳铺访船旗楼与绞盘',[559,576],4115,
  [['hoist',4124,566.2],['flags',4140,567.5],['iron',4154,565.6]],
  [['rope',4138,583.8],['glue',4151,583.2]])
wall([4089,589],[4110,589])
wall([4131,590],[4158,590])

// Three successive ranges: scales, sling and lift, sealed stores. A
// continuous bypass west of the scales rejoins all three working lanes.
yard('transit','三进货栈从复秤到封缄入库',[559,576,593],4161,
  [['tag',4169,565.5],['scale',4184,567],['clerk',4201,567.5]],
  [['bind',4171,584],['rain',4188,584.6],['seal',4204,583.5]],
  [['store',4184,601.4],['pack',4206,599.1]])
yard('winch','登辘轳楼看束货换担',[559,576],4240,
  [['wind',4220,567.5]],
  [['bundle',4217,584],['straw',4230.9,583]])
wall([4174,609],[4195,609])
wall([4211,591],[4234,591])

stroke(3,[4240,591.45],[4240,628],[4176,628])
yard('cargo','过吊包廊登苫包库楼',[628,644],4239,
  [['store',4207,636.2],['bind',4226,635.6]],
  [['straw',4207,651.6],['seal',4223,651.1]])
yard('keepers','入守栈通铺看卧具',[628],4240,
  [['bunk',4184,619]])
wall([4200,658],[4236,658])
rainbowSouthWalks.push(tour('stores','从复秤街到后库绕转货三进',[
  [4161,559],[4184,559],[4184,576],[4188,576],[4188,593],[4161,593],[4161,559],
  [4240,559],[4240,628],[4226,628],[4226,644],[4239,644],[4239,628],[4176,628]
]))
rainbowSouthWalks.push(tour('back','从南街井廊循后巷至修篙棚',[
  [3946,572],[3946,612],[3971,612],[3971,628],[3962,628],[3962,612],
  [4013,612],[4013,627],[4085.8,627],[4085.8,576],[4066,576],[4066,557.9]
]))

// Two courts flank the old orchard. The first faces the inland lane,
// the second opens out towards the old mulberry street.
yard('reed','穿风鱼廊看编笼缀网',[577,558],4319,
  [['rack',4280,568],['trap',4296,569],['net',4310,569]],[])
yard('river','过浣衣巷看晒帛登楼',[583.2,599,621],4341,
  [['loom',4331,591],['wring',4349,590.7],['patch',4362,590],['brush',4375,590]],
  [['dryer',4372,607.6]],
  [['quilt',4371,628.1]])
wall([4362,634],[4376,634])

// Continue from the eastern end of the old south cart road, then follow
// the change in shoreline beyond the last warehouse and its willow.
const east=[[4593,576],[4651,576],[4657.3,571],[4678,571],[4698,578],[4724,582],[4758,590]]
stroke(3.1,...east.slice(0,2))
stroke(1.38,...east.slice(1,3))
stroke(3.1,...east.slice(2))
yard('catch','由活鱼行入鱼市后院',[576,592],4648,
  [['salt',4609,583.5],['fresh',4623,584],['broth',4639,583.6]],
  [['cooper',4638,599.3]])
yard('poles','投宿枕河客舍看夜行灯',[595,612],4651,
  [['pillow',4662,603.5],['lamp',4677,602.1]],
  [['bunk',4658,620.8],['basket',4675,619]])
stroke(2.8,[4648,592],[4648,595],[4683,595])
yard('downstream','临水酒肆穿茶楼看客房',[595,612],4721,
  [['tea',4692,603.6],['music',4709,604]],
  [['night',4691,621],['tally',4709,619]])
yard('quay','循木廊歇脚看桅灯',[595,612],4759,
  [['shed',4732,602.5],['light',4749,602]],
  [['rest',4732,620.6],['rice',4749,619.6]])
stroke(2.8,[4683,572.75],[4683,595],[4759,595],[4759,590])
yard('fisher','下游渔家观棋看茶碟',[595],4721,
  [['tiles',4694,586.4],['bowl',4708,588],['fillet',4721,589]])
wall([4642,628],[4651,628])
stroke(2.7,[4721,612],[4721,632],[4668,632])
yard('sail','补帆后巷看展帛理麻',[632,649],4721,
  [['net',4673,639.5],['loom',4688,640.5],['brush',4701.9,639.5],['patch',4714,639]],
  [['bundle',4674,656.2],['rope',4689,656.5],['stove',4703,656]])
wall([4667,662],[4711,662])
wall([4725,628],[4756,628])

rainbowSouthWalks.push(
  tour('west','从水门外绕树荫到旧虹桥南街',[...west,...bend,[4415,585.5],[4442,585.5],[4442,565]]),
  tour('south','沿桑木里经桥南车道至下游木廊',[
    [4442,565],[4442,585.5],[4506,585.5],[4525,590],[4553,585],[4571,576],...east,
    [4759,595],[4683,595],[4683,572.75],[4678,571],[4657.3,571],[4651,576],[4590,576]
  ])
)
export function rainbowSouthDaylight(field){
  for(const l of rainbowSouthLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...rainbowSouthPoint(l,0,t*l.d/2),c*t,s*t,l.pitch-.42,-l.w/2,l.w/2)
  }
}

// Only grass/crop masking, never alter the existing parcel or tree seeds.
const cells=new Map()
function protect(x,z,w,d,c=1,s=0){
  const r=Math.abs(w*c)+Math.abs(d*s)
  for(let i=Math.floor((x-r)/24);i<=Math.floor((x+r)/24);i++){
    if(!cells.has(i))cells.set(i,[])
    cells.get(i).push({x,z,w,d,c,s})
  }
}
for(const l of rainbowSouthLots)protect(l.x,l.z,l.roof.hw+.46,l.roof.hd+.46,...facing(l))
for(const [x,z,a,b,w=.7] of [...rainbowSouthPaths,...rainbowSouthWalls]){
  const length=Math.hypot(a-x,b-z)
  protect((x+a)/2,(z+b)/2,length/2+.48,w/2+.42,(a-x)/length,(z-b)/length)
}
export function rainbowSouthClearing(x,z){
  if(x<3890||x>4780||z<555||z>915)return false
  const local=cells.get(Math.floor(x/24))
  if(local)for(const o of local){
    const u=x-o.x,v=z-o.z
    if(Math.abs(u*o.c-v*o.s)<o.w&&Math.abs(v*o.c+u*o.s)<o.d)return true
  }
  return false
}
