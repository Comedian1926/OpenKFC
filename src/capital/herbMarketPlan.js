import {facing} from './bearing.js'

// Fictional suppliers upriver of the charity clinic. The two gaps between
// existing houses lead down from the south towpath. Keep both old trees
// between the quay shop and the work yard, and the alley at the east end.
// Elevations read in local +X on both sides. D passage, W paper lattice,
// C counter, R open rail, B plaster. The two sheds have open gable ends.
export const herbMarketLots=[
  // key, name, x, z, side, w, d, front, rear, eave, rise, hip, overhang
  ['scale','河街秤药铺',-1195.2,-309.25,2,9.3,4.4,'CDC','WDW',4.46,2.12,.52,.78],
  ['chest','百眼药柜楼',-1195.2,-297.65,0,9,8.4,'WDW','WDW',7.56,2.86,.68,.86],
  ['records','医案抄方斋',-1195.2,-284.92,2,9.6,4.75,'WDW','BWB',4.32,1.85,.32,.61],
  ['pulse','树下诊舍',-1184.6,-297.4,0,7.8,4.65,'WDW','BDW',3.98,1.72,.59,.63],
  ['wash','药圃洗根廊',-1175.6,-291,0,6.9,4.2,'RDR','RDR',3.61,1.41,.21,.57],
  ['fire','砂锅炒焙房',-1163.9,-296.85,0,8.4,5.05,'RDR','BWB',4.75,2.06,.33,.69],
  ['slice','切片作',-1153.6,-296.75,0,7.95,4.55,'CDW','BWB',3.87,1.78,.54,.63],
  ['dry','穿风晒药棚',-1160.75,-286.85,2,8.4,4.05,'RDR','RRR',3.55,1.28,.17,.56],
  ['pill','研末合丸舍',-1150.85,-285.36,2,7.24,4.64,'WDW','BBB',4.04,1.94,.41,.6],
  ['wrap','巷口封裹肆',-1141.78,-296.53,0,8.7,4.1,'WDC','WDW',4.23,1.91,.66,.71]
].map(([key,name,x,z,side,w,d,front,rear,eave,rise,hip,over])=>{
  const ends=key==='wash'||key==='dry',tower=key==='chest',publicShop=key==='scale'||key==='wrap'
  const deck=tower?[.16,3.36]:[.16],pitch=w/front.length,doors=[]
  for(const t of [-1,1]){
    if((t===1?front:rear)[1]==='D')doors.push([0,t*d/2,0,t,pitch-.48])
    if(ends)doors.push([t*w/2,0,t,0,d-.48])
  }
  const formal=tower||publicShop||key==='records'
  const roof={hw:w/2+over,hd:d/2+over,eave,rise,hip,wing:tower?.71:hip*.71,
    tint:tower?0x496967:formal?0x596b6c:0x75766e,cap:formal?.2325:.179,local:true}
  return {id:'herb-market/'+key,prototype:'herb/'+key,key,use:key,name,x,z,side,yaw:side*Math.PI/2,
    w,d,front,rear,roof,over,formal,ends,tower,publicShop,bays:front.length,pitch,doors,deck,levels:deck.length}
})
export const herbStair={x:2.76,half:2.4,width:1.78,steps:16,landing:3.29}
export function herbPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+u*c+v*s,l.z-u*s+v*c]
}
export function herbMarketDaylight(field){
  for(const l of herbMarketLots){
    const [c,s]=facing(l)
    for(const [u,v,a,b,width] of l.doors){
      const edge=(a?l.d:l.w)/2
      field.opening(...herbPoint(l,u,v),b*c-a*s,b*s+a*c,width,-edge,edge)
    }
  }
}

export const herbBeds=[
  ['mallow',-1187.27,-288.09],['peony',-1181.84,-288.09],
  ['mint',-1187.27,-285.08],['safflower',-1181.84,-285.08],
  ['iris',-1178.09,-285.13],['wort',-1173.23,-285.13]
].map(([key,x,z])=>({id:'herb-market/bed/'+key,key,x,z,w:2.55,d:1.32,side:0}))

export const herbMarketWalls=[],herbMarketPaths=[]
function sequence(target,key,size,points){
  for(let j=1;j<points.length;j++){
    const l=[...points[j-1],...points[j]]
    l.id='herb-market/'+key+'/'+j
    if(target===herbMarketPaths)l.push(size)
    else l.height=size
    target.push(l)
  }
}
const wall=(key,h,...p)=>sequence(herbMarketWalls,'wall/'+key,h,p)
const lane=(key,w,...p)=>sequence(herbMarketPaths,'path/'+key,w,p)
wall('river',2.24,[-1199.85,-310],[-1200.87,-310],[-1200.87,-293.05])
wall('shade',2.08,[-1190.55,-310],[-1189.67,-310],[-1189.67,-306.41])
wall('records',2.33,[-1200.85,-289.21],[-1200.85,-281.36],[-1189.59,-281.36],[-1189.59,-289.27])
wall('garden',1.76,[-1189.59,-284.06],[-1171.18,-284.06],[-1171.18,-288.97])
wall('pool',1.84,[-1179.66,-292.96],[-1179.66,-295.4],[-1171.22,-295.4],[-1171.22,-292.96])
wall('fire',2.26,[-1168.36,-294.28],[-1168.36,-300.22],[-1149.03,-300.22],[-1149.03,-294.22])
wall('yard',2.02,[-1166.56,-284.06],[-1155.32,-284.06],[-1155.32,-281.92],[-1146.23,-281.92],[-1146.23,-288.97])
wall('east',1.81,[-1146.82,-294.2],[-1146.82,-300.05],[-1143.65,-300.05])
lane('river',2.25,[-1195.2,-313.23],[-1195.2,-311.88])
lane('court',2.43,[-1195.2,-306.58],[-1195.2,-302.31])
lane('shade',1.36,[-1195.2,-304.35],[-1190.04,-304.35],[-1190.04,-302.48],[-1184.6,-302.48],[-1184.6,-300.13])
lane('office',2.13,[-1195.2,-292.99],[-1195.2,-287.76])
lane('west',2.13,[-1207.25,-291],[-1179.5,-291])
lane('pulse',1.86,[-1184.6,-294.63],[-1184.6,-286.61])
lane('beds',1.23,[-1187.87,-286.61],[-1175.6,-286.61],[-1175.6,-288.5])
lane('pool',1.46,[-1175.6,-293.45],[-1175.6,-294.55])
lane('tow',1.89,[-1169.7,-314.77],[-1169.7,-291])
lane('alley',2.37,[-1171.7,-291],[-1134.8,-291],[-1123.36,-290.03])
lane('dry',1.74,[-1169.7,-291],[-1169.7,-286.85],[-1165.37,-286.85])
lane('wind',1.56,[-1160.75,-291],[-1160.75,-289.31])
lane('turn',1.18,[-1156.22,-286.85],[-1155.49,-286.85],[-1155.49,-291])
lane('mill',1.75,[-1150.85,-291],[-1150.85,-288.11])
lane('hearth',1.8,[-1163.9,-291],[-1163.9,-293.89])
lane('blade',1.91,[-1153.6,-291],[-1153.6,-294.08])
lane('parcel',2.11,[-1141.78,-291],[-1141.78,-294.06])
lane('store',1.73,[-1141.78,-298.99],[-1141.78,-300.15])

// Restrict grass cuts to the courtyards and the two narrow street joins.
export function herbMarketClearing(x,z){
  if(x< -1207.4||x> -1123.2||z< -314.9||z> -281)return false
  return x>=-1201.16&&x<=-1189.38&&z>=-313.55||
    x>=-1189.38&&x<=-1179.77&&z>=(x< -1189.25?-305.26:-303.24)&&z<=-283.32||
    x>=-1179.77&&x<=-1170.88&&z>=-295.76&&z<=-283.32||
    x>=-1170.88&&x<=-1168.67&&z<=-285.61||
    x>=-1168.67&&x<=-1145.86&&z>=-300.59&&z<=(x< -1155.61?-283.67:-281.44)||
    x>=-1145.86&&x<=-1136.47&&z>=-300.44&&z<=-289.42||
    z>=-292.25&&z<=(x< -1134.8?-289.74:-288.74)
}

const byKey=new Map(herbMarketLots.map(l=>[l.key,l]))
function look(key,u,v,h){
  const l=byKey.get(key)
  return [l.x,l.z,...herbPoint(l,u,v),Math.atan2(h-1.83,Math.hypot(u,v)),0,1.32]
}
function tour(key,name,...points){
  const path=points.map((p,j)=>p.length>2?p:[...p,...(points[j+1]??points[j-1]).slice(0,2),.055,0,0])
  return {id:'herb-market/walk/'+key,name,district:'金水河医市',path}
}
const shop=[[-1195.2,-316.19],look('scale',-3.1,2.2,1.46),[-1195.2,-304.35]]
const drawers=look('chest',-3.39,0,1.43),entry=[-1195.2,-291],pulse=[-1184.6,-291]
const {x,landing}=herbStair
const ascent=[[0,landing],[x,landing],[x,-landing],[0,-landing]].map(p=>herbPoint(byKey.get('chest'),...p))
const quay=[[-1169.7,-317.78],[-1169.7,-304],[-1169.7,-291]],east=[[-1134.8,-291],[-1120.65,-291.4]]
const clinic=look('pulse',-2.55,0,.94),wash=look('wash',2.04,-1.38,.94)
const bend=[[-1190.04,-304.35],[-1190.04,-302.48],[-1184.6,-302.48]]
const yard=[[-1169.7,-286.85],look('dry',2.67,-1.21,1.28),[-1155.49,-286.85],[-1155.49,-291]]
export const herbMarketWalks=[
  tour('dispense','金水河医市·过秤入柜楼，登阁看药样',...shop,drawers,...ascent,
    look('chest',-2.96,0,1.14),...ascent.slice().reverse(),drawers,entry,
    look('records',-2.96,0,.94),entry,pulse,wash,...quay.slice().reverse()),
  tour('garden','金水河医市·循树影问脉，穿圃洗根',...shop,...bend,clinic,pulse,
    [-1184.6,-286.61,-1187.27,-288.09,-.33,0,1.25],
    [-1175.6,-286.61,-1173.23,-285.13,-.44,0,1.25],wash,...quay.slice().reverse()),
  tour('prepare','金水河医市·切片炒焙，循风晒药合丸',...quay,[-1153.6,-291],
    look('slice',-2.49,0,1.04),[-1153.6,-291],[-1163.9,-291],look('fire',-2.64,0,1.08),
    [-1163.9,-291],quay[2],...yard,[-1150.85,-291],look('pill',-2.39,0,1.12),[-1150.85,-291],
    [-1141.78,-291],look('wrap',2.9,2.05,1.24),[-1141.78,-291],...east),
  tour('return','金水河医市·由东巷穿棚送药回河街',...east.slice().reverse(),[-1155.49,-291],
    ...yard.slice(0,3).reverse(),quay[2],wash,pulse,entry,drawers,...shop.slice().reverse())
]
