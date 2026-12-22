import {facing} from './bearing.js'
import {marketVisit,crossings} from './bridgeBackstreetVisits.js'

// Local +Z faces the street. Side bays are open (O), counters (C),
// plaster (P), or lattice (L). A centre D is a full-width passage.
// Furnishings are paired per floor, left to right as seen from inside.
const types=new Map()
for(const [use,name,w,d,h,rise,hip,front,rear,...rooms] of [
  ['look','望虹阁',17,11,11.36,3.78,.9,'LCDCL','PLDLP','tea','music','tea'],
  ['guest','晚渡客楼',16,10,7.88,3.12,.32,'PLDCL','PLDLP','keys','bed'],
  ['plank','脚店寄履间',8.4,5,3.83,1.69,0,'CDL','PLP','clogs seats'],
  ['cool','凉水茶寮',10,5.6,4.25,2.12,.58,'ODC','LDL','urn tea'],
  ['quilt','絮被间',10.3,6,4.31,2.24,.21,'LDL','PPL','quilt bed'],
  ['bath','浴客汤房',12,6.5,4.78,2.64,0,'PLDLP','LPPLP','tub hearth'],
  ['desk','赁房牙舍',9.6,5.7,4.28,1.97,.45,'LDC','PPL','keys slips'],
  ['tea','分茶小楼',13.5,9.5,7.41,2.95,.76,'CDO','LDL','whisk','tea'],
  ['stove','风炉间',8.4,5.2,4.4,2.13,0,'CDO','PLP','hearth urn'],
  ['mill','碾茶作',11.6,6,4.35,2.07,.17,'ODL','PPL','grind tea'],
  ['whisk','茶筅铺',8,4.7,3.6,1.56,.25,'LDC','LPP','whisk bamboo'],
  ['music','弦歌小阁',14.5,9.6,8.24,3.23,.81,'LODOC','LLPLL','seats','music'],
  ['bench','候客长轩',16,5,4.21,2,.24,'OODOO','LPDPL','seats tea'],
  ['tiles','棋客歇楼',12.6,9,7.33,2.75,0,'LDL','PLP','tea','go'],
  ['board','棋具肆',8.6,5.1,3.85,1.89,.31,'CDL','PPL','go slips'],
  ['haul','接鲜抬行',17.2,7,5.79,2.74,.37,'OODCO','OLDLO','yoke tub'],
  ['live','活水鱼行',14.6,6.6,5.12,2.37,.18,'CODCO','PLDLO','tub fish'],
  ['cut','鲙案食店',11.5,6.4,4.56,2.54,.6,'CDO','LPP','fish hearth'],
  ['cure','糟鱼坊',12.8,6.3,4.79,2.42,0,'LCDCL','PPLPP','jars salt'],
  ['salt','盐渍穿堂',10.8,5.8,4.06,2.11,.24,'ODC','PDL','salt tub'],
  ['count','报鲜价楼',15.6,9.8,8.37,3.34,.66,'CODOC','PLDLL','fish','slips'],
  ['tray','分鱼浅盘铺',9.2,4.8,3.81,1.64,.24,'CDO','LPP','tray fish'],
  ['roe','鱼子饼肆',9.8,5.5,4.24,2.22,.5,'CDC','PPL','cake jars'],
  ['smoke','熏鲂灶屋',10.4,6.1,5.04,2.36,0,'LDO','LPL','rack hearth'],
  ['rack','鲞脯风廊',15.8,5.4,4.13,1.86,.11,'OODLO','OLDLO','rack tray'],
  ['eel','鳝笼行',11.2,5.5,4.37,1.91,.42,'CDO','ODO','trap tub'],
  ['trap','编鱼篓作',9.4,5.3,3.89,1.88,0,'ODL','PLP','trap bamboo'],
  ['baitbox','分饵小室',7.5,4.5,3.8,1.6,0,'LDC','PPL','bait tray'],
  ['fry','鱼苗棚',8,4.6,3.67,1.64,.51,'ODC','LPL','tub bait'],
  ['shave','削漂作',8.1,5,3.94,1.71,0,'CDO','LPP','blade float'],
  ['cage','养鳝间',9,5.1,4.2,2.09,.21,'ODL','LPP','tub trap'],
  ['broil','炙鱼灶',8.2,5,4.3,1.87,.17,'ODC','LPP','fish hearth'],
  ['knife','剖鲜小案',7.8,4.6,3.83,1.72,0,'CDO','PLP','fish blade'],
  ['mat','客铺席房',10,5.6,3.92,1.98,.47,'LDP','PLL','bed seats'],
  ['pine','熏被房',10,5.8,4.32,2,0,'PDL','LLP','hearth quilt'],
  ['snack','送茶果子铺',9.4,5.4,3.87,1.63,0,'ODC','PPL','cake leaf'],
  ['bait','钓饵肆',7.8,4.6,3.57,1.42,.18,'CDL','LPP','bait jars'],
  ['float','浮标小铺',8.6,4.9,3.71,1.76,.49,'LDC','PPL','float bamboo'],
  ['rod','钓竿行楼',14,9.4,7.88,2.82,.21,'OCDLO','PLDLP','rod','float'],
  ['split','劈篾场',12.3,5.7,4.6,2.03,0,'ODO','OPL','bamboo tray'],
  ['hook','钓钩针肆',8.3,4.8,3.75,1.68,.39,'CDL','PPL','hooks bait'],
  ['staves','箍桶大作',15.8,6.9,5.09,2.45,.23,'OODLO','PPDPO','stave tub'],
  ['hoop','桶箍肆',9,5.5,3.84,1.83,0,'CDO','LPP','hoop stave'],
  ['scald','烫桶房',10,6,4.93,2.34,.15,'LDO','PPL','hearth tub'],
  ['lid','削盖铺',8.2,5,3.93,1.73,.32,'ODC','PPL','tray hoop'],
  ['rest','渔户歇楼',13.2,9.2,7.56,2.63,0,'LDL','PLP','seats','bed'],
  ['basket','提篮行',10.6,5.4,4.25,2.01,.26,'CDO','ODL','tray yoke'],
  ['porter','短担歇棚',13.4,5.6,4.62,1.94,.42,'OODCO','OPDPL','yoke seats'],
  ['leaves','荷叶包鲜肆',9.8,5.2,3.88,1.77,.36,'CDL','PLP','leaf fish'],
  ['rice','荷包蒸饭店',11.6,6,4.74,2.29,.12,'ODC','PPL','hearth leaf'],
  ['cake','莲实糕铺',9.7,5.1,4.07,1.92,.46,'CDL','PLP','cake tea'],
  ['lotus','藕粉穿堂',12,6.3,4.75,2.33,0,'CDO','LDL','grind cake'],
  ['store','莲房阁',14.7,9.5,7.81,2.84,.49,'LCDCL','PLPLP','leaf','jars'],
  ['revive','醒酒汤铺',8.8,5.2,4.09,1.92,.62,'ODC','LPP','urn hearth'],
  ['lamp','夜渡灯楼',13.4,9.1,8.05,3.18,.92,'OCDLO','LLDLP','lantern','tea'],
  ['shade','糊灯罩作',9.3,5.4,3.83,1.84,0,'LDC','PLP','lantern bamboo'],
  ['wick','灯芯铺',8,4.7,3.62,1.47,.22,'CDL','LPP','wick jars'],
  ['oil','清油房',10.5,6.2,4.53,2.4,.31,'LDL','PPL','jars urn'],
  ['night','更客宿楼',15.2,9.8,7.61,2.82,.38,'LCDLP','PLPLP','lantern','quilt'],
  ['cutlery','鲙刀铺',9,5.4,4.22,1.92,.15,'CDL','PLP','blade fish'],
  ['hone','磨刀作',10.7,5.7,4.38,2.14,0,'ODL','LPP','grind blade'],
  ['block','砧板行',12.9,6.5,4.91,2.26,.29,'CODLO','OPDPL','stave blade']
]){
  const levels=rooms.length,over=levels===3?1.25:levels===2?1:.78
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*.99,
    tint:levels>1?0x4d6369:hip>.3?0x657171:0x827869}
  if(!hip)Object.assign(roof,{gable:'loft',local:true,lined:true})
  if(levels===3)roof.sweep=.42
  types.set(use,{use,name,w,d,h,levels,over,roof,front,rear,pitch:w/front.length,
    through:rear.includes('D'),deck:rooms.map((_,i)=>.16+3.6*i),
    rooms:rooms.map(r=>r.split(' ')),prototype:'bridge-backstreet/'+use})
}


export const bridgeBackstreetLots=[],bridgeBackstreetPaths=[],bridgeBackstreetWalls=[],bridgeBackstreetWalks=[...crossings]
export function bridgeBackstreetPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
function line(width,...points){
  for(let i=1;i<points.length;i++){
    const seg=[...points[i-1],...points[i]]
    if(Math.hypot(seg[2]-seg[0],seg[3]-seg[1])<.001)continue
    seg.id='bridge-backstreet/'+(width?'path/':'wall/')+seg.join('/')
    if(width)seg.push(width)
    ;(width?bridgeBackstreetPaths:bridgeBackstreetWalls).push(seg)
  }
}
const wall=(...points)=>line(0,...points)

// Each court has a cart passage through a trading hall and an independent
// side exit. Centres, including setbacks, follow gaps in the two tree passes.
// Use a right-handed frame for the streets turning up from the river.
function yard(key,name,street,back,exit,shops,houses,side=0){
  const [c,s]=facing({side}),at=(u,v)=>s?[v,u]:[u,v],dir=c||s
  function row(pins,lane){
    return pins.map(([use,u,v])=>{
      const [x,z]=at(u,v),id='bridge-backstreet/'+key+'/'+use
      const l={...types.get(use),x,z,id,side,site:key,station:u,yaw:side*Math.PI/2}
      bridgeBackstreetLots.push(l)
      const width=Math.min(2.45,l.pitch-1.04)
      line(width,at(u,key==='cups'&&use==='tea'?426:lane),at(u,v+dir*(l.d/2+.28)))
      if(l.through)line(width,at(u,v-dir*(l.d/2+.28)),at(u,back))
      return l
    })
  }
  const front=row(shops,street),rear=row(houses,back)
  const gates=front.filter(l=>l.through)
  const stops=[...gates,...rear].map(l=>l.station)
  if(!['awning','cups','river','garden'].includes(key))line(2.7,at(Math.min(exit,...stops),back),at(Math.max(exit,...stops),back))
  if(key!=='pool'&&key!=='board')line(2.6,at(exit,street),at(exit,back))
  bridgeBackstreetWalks.push(marketVisit(key,name,front,rear,at,street,back,exit))
}

// Westward continuation of the old ferry approach. The east cut falls
// between the existing shed and inn. Leave the bank itself untouched.
line(3.4,[4087.3,435],[4101,436],[4277,436])
line(3.5,[4277,436],[4277,458],[4306,458],[4306,486],[4356.5,486],[4364,488],[4387,488],[4387,435])
line(3.4,[4306,458],[4306,435],[4391,435],[4420,434],[4420,410],[4480.7,410])
line(2.3,[4356.5,486],[4356.5,504.9])
line(2.6,[4317,486],[4317,503])
line(3,[4356.5,486],[4356.5,435])
line(3.2,[4277,436],[4277,410],[4306,410],[4306,435])
line(3,[4208,436],[4208,410],[4277,410])
line(3,[4492.1,432.8],[4538,432.8])
line(3,[4528,432.8],[4528,434.4])

yard('reed','柳下看提篮与浮标',436,423,4102,
  [['basket',4112,429],['bait',4126,430],['wick',4136.5,429],['float',4147,430]],
  [['split',4109,415],['hook',4142.5,415]])
yard('cooper','进箍桶作看烫桶',436,418,4199,
  [['lid',4159,430],['staves',4177,428],['hoop',4192,429]],
  [['scald',4175,411],['rest',4190,410.4]])
yard('basket','穿担棚看篾作',436,422,4212,
  [['porter',4222,428.6],['trap',4236,429],['shave',4249,429.3],['split',4264,429]],
  [['tray',4219,415.8],['lid',4231,416.2],['hoop',4243,416.3],['float',4255,416],['baitbox',4267,416]])
yard('salt','入糟坊看腌鲞',436,452,4255,
  [['smoke',4218.5,443.6],['salt',4231.5,444.2],['cure',4245.5,445],['cut',4266,444]],
  [['tray',4218,460],['rest',4232,463],['cage',4246,461]],2)
yard('eel','河曲穿鳝笼行',476,459,4301,
  [['eel',4282,468.4],['fry',4294,469.5]],
  [])
line(3.1,[4282,476],[4306,476])
yard('fresh','西埠看抬鲜报市',486,468,4310,
  [['haul',4321.5,477.5],['count',4340.5,477]],
  [['cage',4316.5,460],['baitbox',4327.5,461]])
yard('knife','从卸货巷入砧板行',435,451,4310,
  [['block',4319,442.6],['hone',4333.3,441],['cutlery',4346,441]],
  [],2)
yard('pool','过活鱼行入食店',435,451,4387,
  [['live',4367,443],['knife',4395,442]],
  [['cut',4366.2,458],['revive',4378.6,458],['leaves',4395,458]],2)
yard('supper','夜市蒸荷包饭',435,417,4338,
  [['rice',4315,427],['lotus',4329,427.5],['cake',4346,428]],
  [['broil',4315.8,410],['mill',4348.5,409.5]])
yard('lily','莲房后巷看制糕',435,416,4389,
  [['store',4362,426],['basket',4377,428]],
  [['rice',4363,409],['roe',4377,409],['pine',4392,408]])
yard('guest','入旅舍选房看卧榻',410,391,4472,
  [['guest',4420,401],['plank',4435,403],['bath',4448,402],['desk',4462,403]],
  [['quilt',4418,384],['night',4433.5,382]])
yard('pavilion','登望虹阁临栏看桥',432.8,412,4538,
  [['look',4503,422],['cool',4519.5,425],['whisk',4531,426]],
  [['mill',4502,404],['stove',4515,405],['board',4526,405]])

line(3.2,[4277,410],[4277,353.5],[4314,353.5])
line(2.6,[4274,353.5],[4277,353.5])
line(2,[4314,353.5],[4315.6,353.5],[4317.6,355.5],[4320,355.5])
line(3.2,[4320,355.5],[4358,355.5],[4366,372],[4445,372],[4445,380],[4472,380],[4472,391])
line(3,[4405,372],[4405,409],[4420,410])
line(3.2,[4212,410],[4212,390],[4277,390])
line(3.1,[4480.5,380],[4536,380],[4536,359])
line(2.5,[4472,380],[4474.25,380])
line(2.6,[4498,380],[4498,396],[4523,396])
line(3,[4420,426],[4439,426],[4443,424],[4483,424])

yard('angler','过钓竿楼看鱼钩作',390,371,4244,
  [['rod',4221,381],['hook',4236,383]],
  [['trap',4220,364],['bait',4234,365]])
yard('awning','穿鲞廊到熏灶',410,390,4274,
  [['rack',4224,402],['cure',4241,401],['smoke',4255.1,402],['broil',4266.5,403]],
  [])
yard('musicians','入候客长轩歇脚',4277,4295,405,
  [['bench',393,4285]],
  [],3)
yard('lamps','看灯楼与罩作',353.5,337,4274,
  [['shade',4283,346],['lamp',4297,345],['wick',4310.6,346]],
  [['lid',4303,331]],0)
yard('night','夜茶过宿阁',372,353,4439,
  [['music',4398,363],['cool',4413,364],['tiles',4428,363]],
  [['shade',4401,346],['oil',4415,345],['night',4431,344]])
yard('board','候渡棋客访茶寮',380,359,4536,
  [['tiles',4493,371],['bench',4510,372],['board',4525,373]],
  [['plank',4505.5,352],['quilt',4518,351]])
yard('cups','入小楼看分茶',424,410,4477,
  [['tea',4431,418],['whisk',4446,417.5],['cake',4457,418],['stove',4468.5,417]],[])

yard('garden','进北客院看铺被',375,356,4338,
  [['guest',4348.8,366]],
  [['mat',4345,348],['plank',4357,349]])
line(3,[4338,375],[4366,375],[4366,372])
yard('river','临河茶坊看棋台',452,436,4182,
  [['tea',4131,444],['board',4145,445],['tiles',4158,444],['snack',4173,445]],[])
line(3,[4123,452],[4182,452])
wall([4101,421],[4101,408],[4116,408])
wall([4136,419],[4136,408],[4149,408],[4149,420])
wall([4168,415],[4168,404],[4184,404])
wall([4211,418],[4211,412],[4274,412],[4274,420])
wall([4211,459],[4211,470],[4254,470],[4254,455])
wall([4310,465],[4310,455],[4333,455],[4333,466])
wall([4358.8,454],[4358.8,465],[4384,465])
wall([4310,413],[4310,404],[4322,404],[4322,414])
wall([4341,414],[4341,402],[4393,402])
wall([4410,389],[4410,375],[4443,375],[4443,388])
wall([4493,409],[4493,398],[4525,398],[4525,401])
wall([4213,368],[4213,357],[4242,357],[4242,368])
wall([4394,350],[4394,337],[4441,337],[4441,350])
wall([4499.6,357],[4499.6,346],[4526,346],[4526,356])

export function bridgeBackstreetDaylight(field){
  for(const l of bridgeBackstreetLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...bridgeBackstreetPoint(l,0,t*l.d/2),c*t,s*t,l.pitch-.42,-l.w/2,l.w/2)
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
for(const l of bridgeBackstreetLots)protect(l.x,l.z,l.roof.hw+.46,l.roof.hd+.46,...facing(l))
for(const [x,z,a,b,w=.7] of [...bridgeBackstreetPaths,...bridgeBackstreetWalls]){
  const length=Math.hypot(a-x,b-z)
  protect((x+a)/2,(z+b)/2,length/2+.48,w/2+.42,(a-x)/length,(z-b)/length)
}
export function bridgeBackstreetClearing(x,z){
  if(x<4084||x>4540||z<310||z>508)return false
  const local=cells.get(Math.floor(x/24))
  if(local)for(const o of local){
    const u=x-o.x,v=z-o.z
    if(Math.abs(u*o.c-v*o.s)<o.w&&Math.abs(v*o.c+u*o.s)<o.d)return true
  }
  return false
}
