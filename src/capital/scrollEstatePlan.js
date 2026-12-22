import {facing} from './bearing.js'

// 听汀别业，原创游戏推演。东临五丈河西纤道。北墙随旧院和树冠退进，
// 两个门洞各自朝向街面，南廊在小亭里换轴，绕开藏阁的楼梯与下檐。
// Rows read in local +X on both sides. D door, C counter, R rail,
// W lattice, B plaster. Ends are open in the listed local X directions.
export const scrollEstateLots=[
  // key, name, x, z, side, width, depth, front, back, eave, rise, hip, overhang, open ends
  ['gate','双扉收卷门屋',-676.9,-872,1,10.8,4.4,'DDC','DDW',4.34,1.84,.49,.78],
  ['paste','砑绫装背房',-685.7,-877.95,0,9.3,4.4,'WDW','BWB',3.95,1.94,.24,.6],
  ['loft','听汀藏画阁',-697,-874.25,1,9,9,'WDW','WDW',7.68,3.04,.74,1.04],
  ['hall','对卷厅',-709,-877,0,10,5,'WDW','BBB',4.97,2.54,.62,.82,[-1]],
  ['home','西院缃帙寝轩',-722.4,-876.4,1,9.3,6,'WDW','BWB',4.32,2.04,.32,.69],
  ['tea','煎茶小厨',-725.15,-867.225,1,5.1,3.4,'WD','BB',3.78,1.63,.46,.55],
  ['west','倚窗短廊',-718.1,-868.5,0,6.8,2.6,'RRR','RDR',3.62,1.16,.35,.52,[-1,1]],
  ['elbow','折香转亭',-712,-867.2,1,5.2,3.8,'DR','RD',5.16,2.01,.93,.67],
  ['south','南院读画长廊',-700.5,-865.9,0,17.2,2.5,'RRRRR','DRDRR',3.75,1.34,.41,.53,[-1,1]]
].map(([key,name,x,z,side,w,d,front,rear,eave,rise,hip,over,ends=[]])=>{
  const tower=key==='loft',bays=front.length,pitch=w/bays,doors=[]
  for(const t of [-1,1]){
    const row=t>0?front:rear
    for(let j=0;j<bays;j++)if(row[j]==='D')doors.push([(j-(bays-1)/2)*pitch,t*d/2,0,t,pitch-.42])
    if(ends.includes(t))doors.push([t*w/2,0,t,0,d-.42])
  }
  const roof={hw:w/2+over,hd:d/2+over,eave,rise,hip,wing:tower?.82:hip*.77,
    tint:tower?0x486968:ends.length===2?0x79817d:0x626c70,cap:['gate','loft','elbow','hall'].includes(key)?.2325:.179}
  const deck=tower?[.16,3.76]:[.16]
  return {id:'scroll-estate/'+key,prototype:'scroll/'+key,key,use:key,name,x,z,w,d,side,yaw:side*Math.PI/2,
    front,rear,ends,bays,pitch,doors,levels:deck.length,deck,roof,over}
})
const lots=new Map(scrollEstateLots.map(l=>[l.key,l]))
export const scrollStair={x:3.24,half:2.7,width:1.72,steps:18,landing:3.48}
export const scrollRack={x:-684.9,z:-865.65}
export function scrollPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
export function scrollEstateDaylight(field){
  for(const l of scrollEstateLots){
    const [c,s]=facing(l)
    for(const [u,v,a,b,width] of l.doors){
      const half=(a?l.d:l.w)/2,offset=b*u-a*v
      field.opening(...scrollPoint(l,u,v),c*b-s*a,s*b+c*a,width,-half-offset,half-offset)
    }
  }
}

export const scrollEstatePaths=[],scrollEstateWalls=[]
function lines(target,key,size,points){
  for(let i=1;i<points.length;i++){
    const line=[...points[i-1],...points[i]]
    line.id='scroll-estate/'+key+'/'+i
    if(target===scrollEstatePaths)line.push(size)
    else line.height=size
    target.push(line)
  }
}
const wall=(key,h,...p)=>lines(scrollEstateWalls,'wall/'+key,h,p)
const way=(key,w,...p)=>lines(scrollEstatePaths,'path/'+key,w,p)
wall('river',2.32,[-674.7,-877.4],[-674.7,-880.64],[-682.6,-880.64])
wall('north',2.54,[-682.6,-880.64],[-682.6,-882.2],[-711.5,-882.2])
wall('recess',2.28,[-711.5,-882.2],[-711.5,-883.55],[-727.25,-883.55],[-727.25,-872])
wall('west',2.07,[-727.25,-872],[-727.65,-872],[-727.65,-864.2],[-715.3,-864.2])
wall('garden',1.83,[-715.3,-864.2],[-715.3,-863.55],[-689.8,-863.55])
wall('sun',2.21,[-689.8,-863.55],[-689.8,-864.2],[-674.7,-864.2],[-674.7,-866.6])
wall('lobby',1.89,[-679.1,-870.2],[-683.4,-870.2])
wall('study',2.13,[-714,-874.5],[-714,-872.2],[-712.6,-872.2])
wall('shade',1.76,[-704.9,-869.9],[-701.8,-869.9])
wall('screen',2.04,[-691.3,-882.2],[-691.3,-876.8])
way('entry',2.35,[-671.4,-872],[-674.5,-872])
way('guest',2.04,[-679.3,-872],[-685.7,-872],[-689.2,-873.56],[-692.3,-874.25])
way('press',1.88,[-685.7,-872],[-685.7,-875.55])
way('sun',1.96,[-671.5,-868.4],[-674.5,-868.4])
way('delivery',1.77,[-679.3,-868.4],[-685.7,-868.4],[-689.6,-868.4],[-689.6,-865.9],[-691.7,-865.9])
way('carry',1.68,[-685.7,-872],[-685.7,-868.4])
way('main',1.54,[-701.7,-874.25],[-702.74,-874.25],[-702.74,-871.7],[-709,-871.7],[-709,-874.3])
way('house',1.69,[-714.2,-877],[-716.7,-877],[-716.7,-876.4],[-719.2,-876.4])
way('porch',1.63,[-716.7,-876.4],[-716.7,-871.55],[-718.1,-871.55],[-718.1,-870])
way('garden',1.55,[-709,-871.7],[-709,-869.1],[-707.38,-869.1],[-707.38,-867.35])
way('tea',1.38,[-723.25,-868.5],[-721.7,-868.5])

export function scrollEstateClearing(x,z){
  // Include the two unpaved courts, with a small step behind the old tree.
  return x>=-728&&x<=-671&&z>= (x< -711.15?-883.95:x< -682.2?-882.6:-881.04)&&z<=-863.18
}

function stop(key,u,v,h){
  const l=lots.get(key)
  return [l.x,l.z,...scrollPoint(l,u,v),Math.atan2(h-1.67,Math.hypot(u,v)),0,1.35]
}
function tour(key,name,points){
  const path=points.map((p,i)=>p.length>2?p:[...p,...(points[i+1]??points[i-1]).slice(0,2),.065,0,0])
  return {id:'scroll-estate/walk/'+key,district:'听汀别业',name,path}
}
const {x,landing:v}=scrollStair
const ascent=[[0,v],[x,v],[x,-v],[0,-v]].map(([u,v])=>scrollPoint(lots.get('loft'),u,v))
const court=[[-702.74,-874.25],[-702.74,-871.7],[-709,-871.7]]
const home=[[-716.7,-877],[-716.7,-876.4],stop('home',-2.93,0,.77),[-716.7,-876.4],
  [-716.7,-871.55],[-718.1,-871.55],[-718.1,-868.5]]
const gallery=[[-712,-868.5],stop('elbow',-1.26,-1.77,1.61),[-712,-865.9],
  stop('south',0,1.18,1.81),[-689.6,-865.9],[-689.6,-868.4],[-685.7,-868.4]]
const quay=[-669,-872],work=[-669.18,-868.4]
export const scrollEstateWalks=[
  tour('visit','听汀别业·登阁对卷，穿西院折廊返街',[
    [-668.602,-879.497],quay,stop('gate',3.6,1.52,1),[-685.7,-872],[-689.2,-873.56],
    stop('loft',-3.68,0,1.53),...ascent,stop('loft',-3.43,0,1.82),...ascent.slice().reverse(),
    [-697,-874.25],...court,stop('hall',0,-2.24,1.74),...home,...gallery,work
  ]),
  tour('tea','听汀别业·经短廊煎茶，送入内宅',[
    work,...gallery.slice().reverse(),stop('west',0,1.02,.48),[-722.5,-868.5],[-725.15,-868.5],
    stop('tea',-1.7,-.54,1.14),[-725.15,-868.5],[-718.1,-868.5],...home.slice(1,-1).reverse(),
    [-716.7,-877],[-709,-877],...court.slice().reverse(),[-697,-874.25],[-689.2,-873.56],[-685.7,-872],quay
  ]),
  tour('mount','听汀别业·收卷、装背与南院晒画',[
    quay,[-676.9,-872],[-685.7,-872],stop('paste',-2.84,0,.82),[-685.7,-872],
    [-685.7,-868.4,scrollRack.x,scrollRack.z,-.06,0,1.5],work
  ])
]
