import {facing} from './bearing.js'

// Fictional infill. All public plans use world metres, including paving
// and gaze targets. Keep these out of courtPlan's archived orchard lottery.
export const privyGardenLots=[],privyGardenWalls=[],privyGardenPaths=[],privyBeds=[]
export const privyStair={run:5.76,width:1.84,steps:18,landing:4.09,z:-2.16}
export function privyPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
function court(key,name){
  const lots=[],paths=[],walls=[],beds=[]
  function lot(use,title,x,z,side,w,d,front,rear,ends,eave,rise,hip,wing){
    const bridge=use==='span',upper=bridge||['painting','album','cases'].includes(use),over=upper?1.03:.79
    const deck=upper?[.16,3.76]:[.16],bays=front.length,pitch=w/bays
    const roof={hw:w/2+(bridge?0:over),hd:d/2+over,eave,rise,hip,wing,
      cap:.2325,tint:bridge?0x557572:upper?0x43655f:ends?0x657974:0x777872}
    if(upper&&!bridge)Object.assign(roof,{sweep:.26,bell:true})
    if(!hip&&!bridge)Object.assign(roof,{gable:'loft',lined:true,local:true})
    const doors=[]
    for(const t of [-1,1]){
      const pattern=t===1?front:rear
      for(let i=0;i<bays;i++)if(pattern[i]==='D')doors.push([(i+.5)*pitch-w/2,t*d/2,0,t,pitch-.44])
      if(ends)doors.push([t*w/2,0,t,0,d-.44])
    }
    const l={id:'privy/'+use,prototype:'privy/type/'+use,name:title,use,x,z,side,yaw:side*Math.PI/2,
      w,d,bays,pitch,over,front,rear,ends,deck,levels:deck.length,roof,doors,bridge}
    lots.push(l)
    privyGardenLots.push(l)
  }
  function line(group,list,kind,label,width,points){
    for(let i=1;i<points.length;i++){
      const a=[...points[i-1],...points[i]]
      if(width)a.push(width)
      a.id='privy/'+key+'/'+kind+'/'+label+'/'+i
      group.push(a)
      list.push(a)
    }
  }
  const path=(label,width,...points)=>line(paths,privyGardenPaths,'path',label,width,points)
  const wall=(label,...points)=>line(walls,privyGardenWalls,'wall',label,null,points)
  function gate(label,x,z,side){
    const end=side?[0,2.5]:[2.5,0]
    wall(label,[x-end[0],z-end[1]],[x+end[0],z+end[1]])
    walls.at(-1).gate=true
  }
  function bed(label,x,z,w,d){
    const b={id:'privy/'+key+'/bed/'+label,x,z,w,d}
    beds.push(b)
    privyBeds.push(b)
  }
  return {name,lots,paths,walls,beds,lot,path,wall,gate,bed}
}
const north=court('north','保和殿北·画阁复道')
const tea=court('tea','棋亭西南·汲泉小院')
const books=court('books','宝文阁北·晒书院')
const inner=court('inner','崇政殿后·递简夹廊')
const light=court('light','皇仪殿后·灯彩院')
export const privyCourts=[north,tea,books,inner,light]

// D through, R railing, W paper lattice, B solid. A single well in
// each tower leaves a continuous upper crossing along local z=0.
{
  const {lot,path,wall,gate,bed}=north
  lot('painting','鉴画楼',-98,-2069,0,12,9.2,'WWDWW','BWWWB',false,9.46,3.48,.86,.87)
  lot('span','留云复道',-87.75,-2069,0,8.5,3.6,'DDD','DDD',false,6.74,1.19,0,0)
  lot('album','收帖阁',-78,-2069,0,11,8.4,'WDW','WBW',false,8.78,3.09,.55,.7)
  lot('view','横翠轩',-96,-2055.1,2,14.4,3.8,'RRDRR','WWBWW',false,4.46,1.88,.7,.54)
  gate('east',-71,-2060,1)
  wall('return',[-72.5,-2066],[-71,-2066],[-71,-2062.5])
  wall('south',[-71,-2057.5],[-71,-2052],[-105.2,-2052],[-105.2,-2069],[-104,-2069])
  wall('screen',[-85,-2052],[-85,-2057.1],[-81,-2057.1])
  bed('rocks',-76.7,-2054.4,6.3,2.18)
  bed('iris',-87.2,-2055.4,1.52,3.91)
  path('entry',1.8,[-58.5,-2059.6],[-66,-2059.6],[-66,-2060])
  path('court',2.16,[-66,-2060],[-98,-2060])
  path('west',1.96,[-98,-2060],[-98,-2064.2])
  path('east',2.06,[-78,-2060],[-78,-2064.6])
  path('span',1.89,[-87.75,-2060],[-87.75,-2067])
  path('view',1.83,[-96,-2060],[-96,-2057.2])
}
{
  const {lot,path,wall,gate,bed}=tea
  lot('bowl','涤盏房',-221.5,-2005,3,9,5.6,'RDR','WDW',false,4.16,1.91,.36,.34)
  lot('spring','候泉廊',-248,-2004.5,1,9.2,3.8,'DDD','RWR',true,3.95,1.42,.66,.42)
  lot('tea','煎茶小堂',-248,-2019,0,12,6.4,'WDW','BWB',false,5.17,2.56,0,0)
  gate('first',-229,-2005,1)
  gate('second',-236,-2008,1)
  wall('water',[-221.5,-2000.5],[-221.5,-1997.7],[-229,-1997.7],[-229,-2002.5])
  wall('bend',[-229,-2007.5],[-229,-2010.5],[-236,-2010.5])
  wall('low',[-236,-2005.5],[-236,-1997.7],[-253,-1997.7],[-253,-2015.8])
  wall('west',[-254,-2019],[-256.3,-2019],[-256.3,-2024.8],[-239.9,-2024.8],[-239.9,-2016.7])
  bed('bamboo',-232.4,-2001.2,3.88,1.96)
  bed('crag',-241.4,-2000.4,4.8,2.12)
  path('wash',1.91,[-211,-2005],[-218.5,-2005])
  path('turn',1.84,[-224.5,-2005],[-232.5,-2005],[-232.5,-2008],[-242,-2008],[-242,-2004.5],[-245.9,-2004.5])
  path('tea',2.08,[-248,-2009.3],[-248,-2015.6])
  path('chess',1.85,[-231.6,-2013],[-248,-2013])
}
{
  const {lot,path,wall,gate,bed}=books
  lot('cases','护帙楼',-216.5,-1967.5,2,13.5,7.6,'RWDWR','BBWBB',false,8.17,2.86,.42,.61)
  lot('paper','展纸榭',-191,-1968.5,2,12,4.6,'DDDDD','WWBWW',true,4.77,2.31,.87,.56)
  lot('dry','曝书长廊',-156,-1971,2,20.3,3.5,'RDDDDDR','RRDWDRR',true,4.1,1.67,.34,.32)
  gate('paper',-202.5,-1973,0)
  wall('reed',[-205,-1973],[-207.9,-1973],[-207.9,-1967.5],[-209.75,-1967.5])
  wall('west',[-200,-1973],[-198.8,-1973],[-198.8,-1970.1])
  wall('south',[-198.8,-1966.9],[-198.8,-1961.6],[-184,-1961.6],[-184,-1964.4])
  bed('paper',-202.8,-1963.5,5.7,1.89)
  bed('dry',-156,-1967.1,5.6,1.25)
  path('cases',2.12,[-216.5,-1977],[-216.5,-1971.5])
  path('paper',1.93,[-202.5,-1977],[-202.5,-1968.5],[-197.2,-1968.5])
  path('north',2.05,[-191,-1977],[-191,-1971])
  path('dry',1.88,[-156,-1977],[-156,-1972.95])
  path('end',1.68,[-166.35,-1971],[-170,-1971],[-170,-1977])
}
{
  const {lot,path,bed}=inner
  lot('relay','西传简廊',-40.25,-1885.3,0,19.8,3.6,'RRDDDRR','DDDDDDD',true,4.56,1.84,.53,.43)
  lot('rest','东值宿轩',-11.5,-1885.3,0,10.2,4.15,'RDR','WDW',true,4.14,2.12,.24,.36)
  bed('west',-27.3,-1882.7,3.3,1.32)
  bed('east',-20.4,-1888.2,3.6,1.43)
  path('west',1.82,[-53.5,-1885.3],[-50.35,-1885.3])
  path('centre',1.92,[-30.15,-1885.3],[-16.8,-1885.3])
  path('north',1.89,[-24,-1891.2],[-24,-1885.3])
  path('east',1.86,[-6.2,-1885.3],[8.6,-1885.3])
}
{
  const {lot,path,wall,gate,bed}=light
  lot('frames','扎灯作',-155.5,-1799,1,13.8,5.5,'WWDRR','BWBWB',false,4.82,2.26,.31,.38)
  lot('silk','绷绢廊',-151,-1784.5,2,11.4,4.6,'DDD','WRW',true,4.17,1.52,.66,.43)
  lot('lantern','彩灯库',-169,-1784.5,2,13.2,7.8,'WWDWW','BWWWB',false,5.72,2.81,.72,.65)
  gate('inner',-140,-1784.5,1)
  wall('east',[-140,-1787],[-140,-1790.1],[-144,-1790.1])
  wall('south',[-140,-1782],[-140,-1778],[-176.9,-1778],[-176.9,-1784.5],[-175.6,-1784.5])
  wall('north',[-161,-1784.5],[-161,-1787],[-162.4,-1787])
  bed('stone',-151.8,-1779.5,7.1,1.53)
  bed('flower',-143.3,-1787.9,2.98,1.48)
  path('east',1.98,[-130,-1792],[-130,-1784.5],[-145.1,-1784.5])
  path('frames',1.91,[-151,-1787],[-151,-1799],[-152.55,-1799])
  path('street',1.91,[-151,-1799],[-151,-1811])
  path('silk',1.7,[-156.9,-1784.5],[-159.2,-1784.5],[-159.2,-1790.5],[-169,-1790.5],[-169,-1788.6])
}
export function privyGardenDaylight(field){
  for(const l of privyGardenLots){
    const [c,s]=facing(l)
    for(const [u,v,a,b,width] of l.doors){
      const half=(a?l.d:l.w)/2
      field.opening(...privyPoint(l,u,v),c*b-s*a,s*b+c*a,width,-half,half)
    }
  }
}
const clear=[]
for(const {x,z,side,roof:{hw,hd}} of privyGardenLots)
  clear.push([x,z,(side%2?hd:hw)+.28,(side%2?hw:hd)+.28])
for(const line of [...privyGardenPaths,...privyGardenWalls]){
  const [x,z,a,b,width=line.gate?1.34:.96]=line
  clear.push([(x+a)/2,(z+b)/2,(Math.abs(a-x)+width)/2+.24,(Math.abs(b-z)+width)/2+.24])
}
for(const {x,z,w,d} of privyBeds)clear.push([x,z,w/2+.24,d/2+.24])
export function privyGardenClearing(x,z){
  return clear.some(([a,b,w,d])=>Math.abs(x-a)<=w&&Math.abs(z-b)<=d)
}

const byUse=new Map(privyGardenLots.map(l=>[l.use,l]))
function flight(use){
  const {landing:x,z}=privyStair
  return [[-x,0],[-x,z],[x,z],[x,0]].map(p=>privyPoint(byUse.get(use),...p))
}
function see(use,u,v,pitch){
  const l=byUse.get(use)
  return [l.x,l.z,...privyPoint(l,u,v),pitch,0,1.2]
}
function walk(key,name,line){
  const path=line.map((p,i)=>p.length>2?p:[...p,...(line[i+1]??line[i-1]).slice(0,2),.055])
  return {id:'privy/walk/'+key,district:'大内',name,path}
}
export const privyGardenWalks=[
  walk('bridge','保和殿后·上鉴画楼，过复道下东阁',[
    [-56,-2059.6,-87.75,-2069,.21],[-66,-2060],[-78,-2060],[-87.75,-2060],
    see('span',0,-9,.14),[-87.75,-2060],[-96,-2060],see('view',4,0,-.18),[-96,-2060],
    [-98,-2060],see('painting',3.6,2.9,-.14),...flight('painting'),see('painting',-3.6,2.9,.01),
    see('span',-6,16,-.09),see('album',3.3,2.7,-.16),...flight('album').reverse(),
    see('album',-3.3,2.7,-.09),[-78,-2060],[-66,-2060],[-56,-2059.6,-34,-2050,.03]
  ]),
  walk('tea','棋亭外·涤盏穿双洞，汲泉试茶',[
    [-209,-2005],see('bowl',3,0,-.25),[-232.5,-2005],[-232.5,-2008],[-242,-2008],
    [-242,-2004.5],see('spring',0,-2,.03),[-248,-2013],see('tea',3.6,0,-.19),
    [-248,-2013],[-230,-2013,-230,-2029,.2],[-230,-2021,-230,-2029,.26,0,.8]
  ]),
  walk('books','宝文阁后·登楼护帙，展纸看曝书',[
    [-209,-1980],[-216.5,-1980],see('cases',4,2.5,-.14),...flight('cases'),
    see('cases',-4,2.5,.04),...flight('cases').reverse(),[-216.5,-1967.5],[-216.5,-1980],
    [-202.5,-1980],[-202.5,-1968.5],see('paper',3.6,-1.6,-.18),[-191,-1980],
    [-170,-1980],[-170,-1971],see('dry',7,-1.3,-.04),[-156,-1980,-149,-1954,.19]
  ]),
  walk('relay','崇政殿后·循夹廊传简',[
    [-56,-1885.3],see('relay',-7,1.5,-.16),[-24,-1885.3,-24,-1894,.22,0,.8],
    see('rest',3,1.6,-.14),[9,-1885.3,33,-1850,.1]
  ]),
  walk('lantern','皇仪殿后·扎灯绷绢，过彩灯库',[
    [-151,-1814],[-151,-1799],see('frames',4,0,-.09),[-151,-1799],
    see('silk',4,-1.6,.03),[-159.2,-1784.5],[-159.2,-1790.5],[-169,-1790.5],
    see('lantern',4,0,-.04),[-169,-1790.5],[-159.2,-1790.5],[-159.2,-1784.5],
    [-151,-1784.5],[-130,-1784.5],[-130,-1792,-117,-1803,.21]
  ])
]
