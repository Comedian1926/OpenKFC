import {facing,yawOf} from './bearing.js'
import {registryPoint as at} from './registryWardPlan.js'
import {doors,visit} from './brocadeHomesVisits.js'

export const brocadeHomesLots=[],brocadeHomesPaths=[],brocadeHomesWalls=[],brocadeHomesWalks=[]
const frames=new Map()
// In the one-storey tenements both bays carry household goods. Order
// follows the local frame from left to right, including the visitor's bay.
const paired={
  rest:['bed','bed'],bed:['coats','bed'],store:['chest','bales'],stove:['rice','jars'],
  needle:['sew','cloth'],reed:['comb','hemp'],cut:['cloth','sew'],wrap:['sew','hemp']
}
// Invented families. D open door, B lime, W lattice, S sill, O open bay,
// R rail. The stair hand also selects the opposite furnished aisle.
function home(use,name,w,d,h,rise,hip,front,rear,contents,upper='',hand=1,work=''){
  const rooms=contents.split(' '),levels=rooms.length,over=levels===3?.94:levels===2?.8:.64
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:.87*hip,
    tint:levels===3?0x40585e:hip>.4?0x606f71:0x817468}
  if(!hip)Object.assign(roof,{gable:'loft',local:true,lined:true})
  const corner=work==='corner'
  frames.set(use,{use,name,w,d,h,rise,hip,front,rear,upper,hand,work,corner,through:corner||rear.includes('D'),
    levels,rooms,paired:paired[use],deck:rooms.map((_,i)=>.16+3.2*i),pitch:w/front.length,roof,over,prototype:'brocade-homes/'+use})
}
// Sale and reception, family quarters, private study, then the rear loom.
home('peony','牡丹锦门厅',10.4,4.8,4.76,2.38,.58,'SDW','WDR','tags','',1,'gate')
home('red','朱家验锦楼',13.6,8.7,7.8,3.1,.64,'SWDWS','BWDWB','seal letter','WRRRW',-1,'rolls')
home('moon','月白绣楼',14.2,9.1,10.86,3.62,.86,'WBDWW','BWDWB','tea bed qin','WWRWW',1,'terrace')
home('chrys','秋菊绫院',9.8,6.2,4.71,2.31,.58,'WDS','BBB','thread','',1,'corner')
home('ribbon','罗家过账厅',11.4,5.1,5.02,2.38,.37,'WDS','BDW','letter','',-1,'gate')
home('lute','倚栏琴阁',13.1,8.56,10.49,3.14,.66,'RWDWR','WWBWW','go bed qin','WRWWW',-1,'screen')
home('dawn','朝霞双面绣堂',12.6,5.6,4.65,2.3,.42,'OWDWS','RWDWR','loom','',1,'terrace')
home('pine','松鹤过楼',9.7,8.32,7.51,2.92,.53,'WDW','BDS','tea go','WRW')
home('gold','销金样阁',11.3,8.54,10.73,3.41,.79,'SDW','WBW','roll bed tea','WWR',-1,'rolls')
home('spring','春水机房',9.2,4.84,4.03,2.05,0,'WDO','WDR','loom','',-1,'terrace')
home('orchid','兰纹角门',7.8,5.92,4.33,2.17,.27,'SDW','BBB','seal','',-1,'corner')
home('fan','扇样偏厅',8.27,5.9,4.48,2.25,.48,'RDO','BBB','tea','',1,'corner')
home('guest','留客绢楼',9.75,8.48,7.78,2.91,.42,'RDS','WDW','tags bed','RWW',-1,'gate')
home('study','抄谱小楼',8.8,8.33,7.27,2.66,0,'WDW','BWW','letter shelf','WWR',1,'screen')
home('bower','观花小亭',7.63,4.35,4.37,2.03,.85,'RDO','RWR','bonsai')
home('purse','管库偏房',8.12,4.61,4.41,1.95,.26,'BDS','BBW','lock')
home('comb','妆阁',7.76,8.2,7.24,2.58,.38,'WDW','WBW','chest bed','WWW',-1,'mirror')
home('cup','待客茶廊',8.08,4.44,4.42,2.21,.77,'RDR','ODO','tea')
home('soup','内厨羹房',7.8,4.61,4.12,1.88,0,'SDO','BWB','stove')
home('trunk','聘礼穿堂',8.41,4.71,4.26,2.19,.32,'WDS','BDW','chest','',-1,'gate')

// Small trades alternate full-height workshops, open drying sheds and
// sleeping bays. Lodgers share the water, cooking and mending courts.
home('press','砑绢作',8.03,4.5,4.18,1.85,0,'ODS','BBW','press','',1,'cloth')
home('reel','络丝小楼',8.14,8.3,7.18,2.42,.23,'SDO','BWW','thread bed','WRW',-1,'wheel')
home('vat','浸丝棚',7.6,4.25,3.76,1.73,.18,'ODO','RWB','vat')
home('reed','编筘人家',7.54,4.47,3.84,1.79,0,'BDO','WBW','mould')
home('cut','裁帛舍',9.1,4.64,4.18,1.84,.35,'SDW','RWB','thread','',-1,'cloth')
home('wrap','缠线房',7.61,4.36,3.62,1.62,.14,'SDR','BWB','thread','',1,'wheel')
home('shuttle','梭匠穿铺',7.5,4.25,4.09,2.01,0,'WDS','ODR','mould')
home('loom','素机上宅',8.41,8.38,7.35,2.61,.26,'WDO','WBB','loom bed','RWW',1,'cloth')
home('dye','点染夹门',7.78,4.29,3.92,1.75,.19,'ODS','WDO','basin','',-1,'cloth')
home('pattern','描花小阁',8.28,8.25,7.1,2.46,.16,'WDS','BDW','ink roll','WRR',-1,'rolls')
home('needle','补缀棚',7.43,4.34,3.58,1.65,0,'SDO','RBB','thread')
home('wax','烫样穿堂',8.42,4.5,4.3,1.89,.31,'SDW','WDR','paste')
home('bale','收绢穿房',7.66,4.21,3.93,1.82,.11,'WDS','ODS','bag','',1,'rolls')
home('seam','绣户夹楼',7.8,8.29,7.32,2.67,0,'SDW','WDB','thread bed','WWR',1,'cloth')
home('rest','搭铺寝室',7.52,4.38,3.71,1.63,0,'BDW','BWB','bed')
home('stove','合灶间',7.42,4.22,3.85,1.68,.16,'ODS','WBR','stove')
home('tub','浆洗过棚',7.58,4.22,3.69,1.72,0,'ODO','RDR','basin','',1,'cloth')
home('bed','月赁小屋',8.45,4.53,3.86,1.84,.21,'WDW','BBB','bed','',-1,'screen')
home('desk','代书赁舍',7.73,4.31,3.73,1.69,.13,'WDS','BBW','letter')
home('room','赁衣小楼',7.84,8.32,7.09,2.51,0,'BDW','WBW','bag bed','WWB',-1,'cloth')
home('light','缀灯笼作',7.48,4.29,4.02,2.04,.37,'RDO','WBB','lamp')
home('rent','收租过屋',8.39,4.5,4.05,1.85,0,'WDS','BDW','cases')
home('night','守夜棚',7.65,4.41,3.92,1.78,.21,'RDR','WDW','lamp')
home('mattress','铺被楼',8.68,8.49,7.5,2.73,.35,'SDW','BWB','seat bed','WRW',1,'screen')
home('bath','汲水间',7.58,4.3,3.68,1.79,0,'ODW','BRB','basin')
home('ink','刻版样铺',7.86,4.36,3.92,1.72,.24,'WDS','WBW','ink')
home('store','赁箱房',7.4,4.22,3.66,1.61,.18,'BDS','BWB','chest')
home('tea','歇工茶棚',7.8,4.35,4.01,1.78,.41,'RDO','RRB','tea')
home('jar','煮浆间',8.2,4.39,3.74,1.75,0,'SDO','BRB','vat')
home('cook','早炊廊',7.75,4.35,3.82,1.65,.2,'ODS','RDO','stove')

// Main approaches start on existing streets. The old road material and kerbs end
// before new paving begins, while the controller walks the entire approach.
const approaches={
  peony:[[-1770.85,-1584.5]],
  chrys:[[-1636,-1008],[-1643,-1008]],
  pine:[[-1800,-1294.9],[-1787,-1294.9]],
  work:[[-1674,-1296]],
  dowry:[[-1819.8,-1006.8]],
  quiet:[[-1825.2,-1874]],
  east:[[-1636,-1008]]
}
function lane(site,name,points,width=1.76,loop=false){
  const id='brocade-homes/'+site
  const steps=points.map(([x,z,use,side=0])=>{
    if(!use)return [x,z]
    const l={...frames.get(use),id:id+'/'+use,site,x,z,side,yaw:yawOf({side})}
    brocadeHomesLots.push(l)
    return l
  })
  brocadeHomesWalks.push(visit(id,name,steps,brocadeHomesPaths,width,loop,approaches[site]))
}
function wall(...points){
  for(let i=1;i<points.length;i++){
    const l=[...points[i-1],...points[i]]
    l.id='brocade-homes/wall/'+l.join('/')
    brocadeHomesWalls.push(l)
  }
}

// From the western cart lane past the soaking vats, turn north through the
// three successive doors. The rear terrace returns under the west eaves.
lane('peony','过砑绢作入朱家三进登月白绣楼',[
  [-1762,-1584.5],[-1758.5,-1584.5],[-1758.5,-1589.5,'press'],
  [-1748,-1584.5],[-1748,-1580,'vat',2],[-1731,-1584.5],[-1731,-1593.1,'peony'],
  [-1731,-1597.6],[-1730,-1597.6],[-1730,-1604,'red'],[-1730,-1610.7],
  [-1730,-1617.8,'moon'],[-1730,-1625.35],[-1739.02,-1625.35],[-1739.02,-1587.57],[-1733,-1587.57],[-1733,-1584.5],[-1762,-1584.5]
],1.86,true)
lane('plait','从络丝楼到绣院南厢',[
  [-1739,-1584.5],[-1733,-1584.5],[-1733,-1578.6,'soup',2],
  [-1720,-1584.5],[-1720,-1578.7,'reel',2]
])
// Continuous lean-to under the tiled returns, including the ninety degree turn.
function arcade(p,q){
  wall(p,q)
  brocadeHomesWalls.at(-1).gallery=true
}
arcade([-1740.45,-1625.9],[-1740.45,-1587.99])
arcade([-1740.45,-1586.04],[-1734.4,-1586.04])
wall([-1720,-1625],[-1720,-1602])
wall([-1722,-1598],[-1722,-1589],[-1725,-1589])
wall([-1737.5,-1589.4],[-1737.5,-1596])

// The embroidery hall is reached through a right angle in the front shop.
// An east wing lights the short cross-court south of the private stair.
lane('chrys','循绫铺角门到罗家琴阁',[
  [-1650,-1008.9],[-1656,-1008.9],[-1656,-1003.25,'needle',2],
  [-1689,-1008.9],[-1689,-1003,'cut',2],
  [-1705,-1008.9,'chrys',1],[-1705,-1015.65],[-1711,-1015.65],[-1711,-1014.47],[-1725,-1014.47],
  [-1725,-1020,'ribbon'],[-1725,-1024.8],[-1725,-1031.7,'lute']
])
lane('dawn','穿双面绣堂看后作晒帛台',[
  [-1711,-1014.47],[-1711,-1010],[-1718.1,-1010],[-1718.1,-1003.2,'dawn',2],[-1718.1,-997.42],
  [-1730.95,-997.42],[-1730.95,-1005,'comb']
])
wall([-1736.5,-1037.7],[-1736.5,-1013],[-1722,-1013])
wall([-1714,-1037],[-1714,-1017])
wall([-1734,-995.74],[-1726,-995.74])

// The street narrows between old garden plots. A second doorway behind
// the loom takes customers past the drying rack to the sample tower.
lane('pine','由西街经春水机房登销金样阁',[
  [-1782,-1295.6],[-1776,-1295.6],[-1776,-1302.7,'wrap'],
  [-1769,-1295.6],[-1769,-1290,'bath',2],[-1740.4,-1295.6],[-1740.4,-1301.5,'purse'],
  [-1721,-1295.6],[-1721,-1302.4,'spring'],[-1721,-1308.65],[-1721,-1315.6,'gold']
],1.62)
lane('work','由东巷经观花亭穿待客茶廊',[
  [-1679,-1294.8],[-1692,-1294.8],[-1692,-1289.4,'bower',2],
  [-1709,-1294.8],[-1717,-1294.8],[-1717,-1289.9,'cup',2],[-1717,-1285.9]
],1.42)
wall([-1729.3,-1321],[-1729.3,-1298],[-1727,-1298])
wall([-1713.2,-1320],[-1713.2,-1298],[-1715,-1298])

// A long, narrow holding facing east. Its two stairs sit on different
// sides of the axis. A separate servants' walk returns along the north.
lane('dowry','穿聘礼堂入客楼沿北廊回街',[
  [-1828,-1006.8],[-1841.35,-1006.8],[-1841.45,-1002.2],[-1847.3,-1002.2,'trunk',1],
  [-1852,-1002.2],[-1859,-1002.2,'guest',1],[-1866.6,-1002.2],
  [-1872,-1002.2,'shuttle',1],[-1877,-1002.2],[-1884,-1002.2,'pine',1],
  [-1891,-1002.2],[-1896.4,-1002.2,'bower',1],[-1891,-1008.8],[-1842,-1008.8],[-1841.35,-1006.8]
],1.54,true)
wall([-1899,-995.8],[-1850,-995.8])
wall([-1878.5,-1006.8],[-1876.1,-1006.8])
wall([-1852.15,-1006.93],[-1851.3,-1006.93])

lane('linen','穿收绢房访浆洗院与月赁小屋',[
  [-1652,-1727.5],[-1660,-1727.5],[-1660,-1723.9,'jar',2],[-1680,-1727.5],
  [-1699.6,-1727.5,'bale',1],[-1705,-1727.5],[-1710,-1727.5,'tub',1],
  [-1716,-1727.5],[-1726,-1726.4,'bed',1]
],1.55)
lane('south','出点染夹门进绣户后楼',[
  [-1669,-1439],[-1681,-1439],[-1681,-1443.4,'ink'],
  [-1689,-1439],[-1699,-1435],[-1703,-1435,'dye',1],[-1708,-1435],
  [-1714.6,-1435,'seam',1],[-1721.5,-1435],[-1727,-1435,'rest',1]
],1.5)
wall([-1730,-1428],[-1700,-1428])
lane('stamp','沿代书赁舍穿烫样堂登描花阁',[
  [-1659,-1441.8],[-1642,-1441.8],[-1634,-1441.8],[-1634,-1437.5,'desk',2],
  [-1593,-1441.8],[-1593,-1448,'wax'],[-1593,-1453],[-1593,-1459.8,'pattern'],
  [-1593,-1466]
],1.48)
wall([-1601,-1465],[-1601,-1447])
lane('looms','过编筘人家看缀灯小作',[
  [-1641,-1587.7],[-1636,-1587.7],[-1636,-1581.6,'reed',2],
  [-1623,-1587.7],[-1623,-1581.4,'light',2]
],1.54)
lane('lantern','循守夜棚入合灶巷登赁衣楼',[
  [-1825,-1725],[-1834,-1725],[-1844,-1725,'night',1],[-1851,-1725.55],
  [-1871,-1725.55],[-1871,-1733,'room'],[-1859,-1725.55],[-1859,-1721.8,'stove',2]
],1.52)
lane('quiet','穿浆棚过梭匠铺访赁箱和铺被两家',[
  [-1835,-1874],[-1842,-1874],[-1849,-1874,'tub',1],[-1855,-1874],
  [-1861,-1873.36,'shuttle',1],[-1868,-1874],[-1877,-1874],
  [-1877,-1885,'mattress'],[-1877,-1868.6,'store',2]
],1.48)
wall([-1884,-1890],[-1884,-1865])
lane('western','穿浆洗棚访西厢赁衣楼',[
  [-1897,-1585],[-1873,-1585],[-1873,-1591,'tub'],[-1873,-1596],
  [-1873,-1600.5,'rest'],[-1862.8,-1596],[-1862.8,-1589,'room',2]
],1.55)
lane('swallows','穿早炊廊上织户二楼',[
  [-1883,-1334],[-1877,-1334,'cook',3],[-1872,-1334],[-1867,-1334,'loom',3]
],1.5)
lane('plum','过聘礼堂沿东檐上绣户夹楼',[
  [-1650,-1154.4],[-1621,-1154.4],[-1606,-1154.4],[-1606,-1159.4,'desk'],
  [-1589,-1154.4],[-1589,-1148,'trunk',2],[-1589,-1142],[-1605,-1142],[-1605,-1148,'tea'],
  [-1589,-1142],[-1589,-1136,'rent',2],[-1589,-1130],[-1589,-1124,'seam',2],
  [-1589,-1114],[-1583,-1114],[-1579,-1114,'light',3]
],1.48)
wall([-1595,-1135],[-1595,-1120])
lane('east','过兰纹门看小灶进后寝',[
  [-1631,-1009],[-1617,-1009],[-1617,-1002,'stove',2],[-1606,-1009,'orchid',3],
  [-1606,-1015.25],[-1597,-1015.25],[-1597,-1002.6,'bed',2]
],1.54)
lane('ink','沿朱绢巷访烫样和补缀两家',[
  [-1722.6,-1178],[-1722.6,-1172,'bale',2],[-1722.6,-1166.5],[-1722.6,-1160,'wax',2],
  [-1722.6,-1151],[-1698,-1151],[-1698,-1145,'needle',2]
],1.46)
lane('hearth','穿巷见合灶与赁铺',[
  [-1757,-1117],[-1725,-1117],[-1725,-1111,'cook',2],[-1725,-1106],[-1717,-1106,'rest',3]
],1.53)
lane('court','从收租小屋看后院妆阁与膳房',[
  [-1975,-1154],[-1986,-1154,'rent',1],[-1993,-1154],[-2000,-1154],
  [-2000,-1146,'comb',2],[-2014,-1154],[-2014,-1146,'soup',2]
],1.55)
wall([-2020,-1139],[-1994,-1139])
lane('turn','沿前巷经扇样偏厅到内库',[
  [-1978,-1293.5],[-1994,-1293.5,'fan',1],[-1994,-1302],[-2003,-1302],
  [-2003,-1293.2,'purse',2],[-2016.1,-1302],[-2016.1,-1295,'study',2]
],1.48)
lane('spool','经汲水间穿梭匠铺入裁帛作',[
  [-1940,-1439.6],[-1948,-1439.6],[-1948,-1430,'bath',2],
  [-1960,-1440,'shuttle',1],[-1966,-1440],[-1974,-1440,'cut',1]
],1.52)
export function brocadeHomesDaylight(field){
  for(const l of brocadeHomesLots){
    for(const [u,v,turn,width] of doors(l)){
      const [c,s]=facing(l,turn),half=(turn%2?l.d:l.w)/2
      field.opening(...at(l,u,v),c,s,width,-half,half)
    }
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
for(const l of brocadeHomesLots)protect(l.x,l.z,l.roof.hw+.46,l.roof.hd+(l.work==='terrace'?2.2:l.work==='gate'?1.6:.46),...facing(l))
for(const [x,z,a,b,w=.7] of [...brocadeHomesPaths,...brocadeHomesWalls]){
  const length=Math.hypot(a-x,b-z)
  protect((x+a)/2,(z+b)/2,length/2+.48,w/2+.42,(a-x)/length,(z-b)/length)
}
export function brocadeHomesClearing(x,z){
  if(x< -2100||x> -1500||z< -1950||z> -900)return false
  const local=cells.get(Math.floor(x/24))
  if(local)for(const o of local){
    const u=x-o.x,v=z-o.z
    if(Math.abs(u*o.c-v*o.s)<o.w&&Math.abs(v*o.c+u*o.s)<o.d)return true
  }
  return false
}
