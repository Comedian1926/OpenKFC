import {waters} from './survey.js'
import {bankInset,bankParts} from './bankPlan.js'
import {waterAnchor} from '../swimWake.js'
import {addressKey} from './trades.js'
import {rng} from '../craft.js'

// Survey gaps, in metres along the map axis. Cai left/right = west/east
// on the map, irrespective of the survey winding. Leave loading fans,
// long views from the bridges and the old willow / lily runs open.
// [first, last, community, optional dry coppice station]
// r = reed bay, p = low flowering margin, g = clear towpath, submerged only.
const reaches={
  westLeft:[
    [362,378,'p'],[625,640,'g'],[654,671,'p',665],
    [711,736,'r',717],[818,838,'g'],[851,866,'p'],[897,931,'r',921],
    [1014,1032,'p'],[1053,1064,'g'],[1161,1184,'r',1172],
    [1276,1292,'g'],[1305,1316,'p'],[1390,1417,'r',1408],[1468,1483,'p'],
    [1698,1707,'g'],[1743,1754,'r'],[1812,1822,'p'],[1845,1865,'r',1851],
    [1968,1988,'r'],[2049,2069,'g'],[2120,2144,'p',2133],
    [2310,2324,'g'],[2340,2368,'r',2355],[2448,2463,'p'],[2576,2598,'r',2585]
  ],
  westRight:[
    [645,657,'p'],[688,705,'g'],[721,739,'p'],
    [846,869,'r',858],[908,923,'g'],[1011,1024,'r'],[1046,1061,'p',1053],
    [1181,1203,'g'],[1289,1313,'r',1297],[1387,1402,'g'],[1470,1486,'r'],
    [1559,1579,'p',1569],[1720,1731,'p'],[1765,1776,'g'],[1835,1851,'g'],
    [1976,1990,'g'],[2005,2017,'p'],[2043,2064,'r',2056],[2137,2146,'g'],
    [2336,2352,'p'],[2431,2457,'r',2447],[2477,2489,'p'],[2594,2605,'g']
  ],
  eastLeft:[
    [369,388,'p',381],[417,425,'g'],[681,704,'p'],
    [717,731,'r',723],[812,832,'p',826],[841,858,'g'],[944,975,'r',962],
    [1014,1038,'p'],[1158,1178,'g'],[1280,1308,'r',1295],
    [1393,1406,'p'],[1447,1465,'r',1457],[1558,1571,'g'],[1687,1693,'p'],
    [1735,1742,'r'],[1978,1998,'g'],[2015,2035,'r',2023],[2049,2065,'p'],
    [2129,2140,'p'],[2307,2321,'r',2315],[2394,2417,'g'],[2432,2448,'r'],
    [2531,2541,'p'],[2552,2566,'g'],[2601,2614,'p'],[2630,2651,'r']
  ],
  eastRight:[
    [358,371,'g'],[675,693,'g'],[711,729,'p',721],
    [814,827,'g'],[846,866,'r',855],[953,974,'g'],[1015,1031,'r'],
    [1040,1059,'p',1047],[1156,1176,'r'],[1275,1296,'p'],[1388,1405,'r',1396],
    [1417,1430,'g'],[1478,1488,'p'],[1564,1579,'r',1569],[1702,1709,'g'],
    [1753,1760,'p'],[2012,2029,'p'],[2046,2060,'g'],[2150,2157,'r'],
    [2387,2411,'r',2403],[2437,2453,'g'],[2556,2566,'p'],[2594,2611,'r',2601]
  ],
  north:[
    [-4849,-4841,'g'],[-1406,-1400,'p'],[-1182,-1163,'r',-1173],
    [-1143,-1130,'p'],[-1118,-1099,'g'],[-1054,-1036,'r',-1044],[-1020,-1003,'p'],
    [-871,-866,'g'],[-720,-715,'p'],[562,573,'g'],[614,620,'p'],[716,721,'g'],
    [875,896,'r',890],[906,922,'p'],[971,980,'g'],[993,1016,'r',1004],
    [1101,1121,'p'],[1136,1154,'r',1145],[1174,1192,'g'],[1375,1380,'p'],
    [3437,3451,'g'],[3646,3654,'p'],[3871,3883,'g'],
    [4041,4049,'p'],[4341,4353,'g'],[4386,4394,'p'],[4441,4457,'r'],
    [4461,4467,'g'],[4876,4886,'g']
  ],
  south:[
    [-4834,-4823,'p'],[-4483,-4471,'r'],[-4439,-4433,'g'],[-1442,-1435,'p'],
    [-1319,-1314,'g'],[-1185,-1170,'g'],[-1151,-1134,'r',-1142],[-1116,-1099,'p'],
    [-1046,-1033,'g'],[-1017,-1002,'r',-1010],[-758,-754,'p'],[494,503,'g'],
    [684,688,'p'],[862,870,'p'],[891,918,'g'],[932,941,'r'],[989,1002,'p'],
    [1027,1048,'r',1037],[1102,1122,'r',1111],[1139,1157,'g'],[1171,1191,'p'],
    [1292,1303,'p'],[3517,3524,'g'],[3649,3657,'r'],[3747,3751,'p'],
    [4404,4408,'g'],[4614,4620,'p'],[4747,4754,'g'],[4844,4862,'r']
  ]
}

// Walk each polygon in winding order, so local +Z always points into
// water. Start at the exact mitre used by terrain.waterways on this bank.
function faces(){
  const rows={}
  for(const {name,polygon,sections} of waters){
    const cai=name==='蔡河'
    if(!cai&&name!=='汴河')continue
    for(let i=1;i<polygon.length;i++){
      if(i===sections.length)continue
      const a=polygon[i-1],b=polygon[i],dx=b[0]-a[0],dz=b[1]-a[1]
      const len=Math.hypot(dx,dz),u=dx/len,v=dz/len
      if(cai?Math.min(a[1],b[1])<180:Math.abs(u)<.6)continue
      const key=cai?(a[0]<0?'west':'east')+(v<0?'Left':'Right'):u>0?'north':'south'
      const axis=cai?1:0
      ;(rows[key]??=[]).push({a,u,v,parts:bankParts(a),cai,axis,
        start:Math.min(a[axis],b[axis]),end:Math.max(a[axis],b[axis])})
    }
  }
  return rows
}

export function riverFringePlan(){
  const rows=faces(),plants=[]
  for(const [bank,runs] of Object.entries(reaches))for(const [start,end,community,pin] of runs){
    const id=bank+'/'+start,face=rows[bank].find(o=>o.start<=start&&o.end>=end)
    const {a,u,v,cai,axis,parts}=face
    const yaw=Math.atan2(-v,u)
    const random=rng(addressKey(start,a[1-axis])^0x371ab)
    function put(kind,station,offset,size,index){
      const s=(station-a[axis])/(axis?v:u),inset=bankInset(parts,s)
      const dry=kind==='willow',d=dry?-1.04:inset+offset
      // Keep the crew's sweep clear even with a full plume in a gust.
      if(d>(cai?1.58:7.7))return
      const x=a[0]+s*u-v*d,z=a[1]+s*v+u*d,r=rng(addressKey(x,z))
      const ribbon=kind==='grass'
      const angle=dry?yaw+.26*(r()-.5):ribbon?yaw+(u+v<0?Math.PI:0)+.44*(r()-.5):r()*6.28
      plants.push({id:id+'/'+index,bank,kind,x,z,inset,d,y:dry?-.052:waterAnchor-.03,
        yaw:angle,width:size*(.88+.2*r()),height:size*(.84+.29*r()),
        depth:size*(cai?.72:.96),tone:.77+.34*r()})
    }
    if(pin)put('willow',pin,0,.93+.13*random(),'lip')
    // Taller inflorescences occupy the still back of a pocket. Broken
    // submerged ribbons follow the outer arc, with gaps between fans.
    const bay=community==='r',length=end-start
    for(let i=0,t=.3+random()*.55;t<length;i++,t+=.52+.55*random()){
      const wave=Math.sin(Math.PI*t/length),size=.51+.38*wave
      const outer=community==='g'||random()<.48
      if(outer)put('grass',start+t,(cai?.73:1.05)+wave*(cai?.42:.87)+.17*random(),
        size*(.81+.34*random()),'wet'+i)
      if(community==='g'||random()>.64+.32*wave||pin&&Math.abs(start+t-pin)<1.1)continue
      const reed=bay&&wave>.43&&random()<.79
      put(reed?'reed':'smartweed',start+t,.42+.26*wave+.12*random(),
        size*(.77+.38*random()),'edge'+i)
    }
  }
  return plants
}
