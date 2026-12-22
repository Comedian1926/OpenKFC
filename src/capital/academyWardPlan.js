import {facing} from './bearing.js'

// Fictional extension west of the old eastern lecture court. The teaching courts
// stand between the western street and the four mouths of the cloth market.
// Front and rear read along local +X. D door, W paper, C counter, R rail,
// B plaster. The upper bridge has its own open gables and two short aprons.
export const academyWardLots=[
  // key, name, x, z, side, width, depth, front, rear, eave, rise, hip, over, upper front/rear
  ['brush','横街束毫铺',-243.6,160.65,2,7.8,4.18,'CDW','WDW',4.27,1.83,.28,.62],
  ['paper','林下裁纸廊',-237,175.68,2,15.4,4.54,'RCDCR','RWWWR',3.68,1.57,.47,.58],
  ['books','横街经史书肆',-273.6,144.9,0,13.6,4.84,'CCDCC','BWWWB',4.43,1.88,.41,.69],
  ['print','校刻合印堂',-290,144.18,0,14.4,5.79,'WWDCW','BBWBB',5.02,2.35,.6,.79],
  ['loan','槐阴借卷轩',-272.7,173.4,2,12.4,6.3,'CDW','BWB',4.38,2.57,.76,.73],
  ['gate','西院揭讲门',-289.15,173.25,2,13.5,5.12,'RWDWR','BWDWB',4.84,2.14,.47,.79],
  ['teach','授业楼',-289.15,184.5,2,9.25,10.2,'WDW','WDW',8.28,3.36,.75,.84,'WRW','RDR'],
  ['span','听雨连廊',-289.15,194.8,1,7.05,3.2,'RDR','RDR',6.71,1.19,.33,.53,'RRR','RRR'],
  ['debate','讲论阁',-289.15,205.2,0,8.1,10.4,'RDR','WDW',7.65,2.91,.42,.69,'RRR','RDR'],
  ['reckon','算学西斋',-294.28,225.25,1,11.65,4.47,'WDW','BWB',4.42,1.96,.19,.63],
  ['strings','习琴东榭',-286.68,225.25,3,10.7,4.1,'RDR','WWW',3.94,1.74,.68,.61],
  ['rest','南院宿读楼',-290.45,245.75,2,10.54,11.6,'WDW','WDW',7.32,3.16,.28,.79,'WRW','WWW'],
  ['meal','同食堂',-290.45,263.25,2,13.46,6.48,'WRDRW','BWWWB',4.57,2.21,.62,.77],
  ['stove','东庖蒸饭房',-273.66,263.25,2,12.45,5.54,'CDR','BBW',4.1,1.77,.21,.62]
].map(([key,name,x,z,side,w,d,front,rear,eave,rise,hip,over,top,back])=>{
  const bridge=key==='span',tower=!!top&&!bridge,ends=bridge||key==='paper'
  const deck=top?[.16,3.36]:[.16],bays=front.length,pitch=w/bays,doors=[]
  const formal=tower||['gate','print','meal'].includes(key)
  const roof={hw:w/2+over,hd:d/2+over,eave,rise,hip,wing:formal?.68:hip*.67,
    tint:formal?0x4e6464:bridge?0x536868:0x737670,local:true,cap:formal?.2325:.179}
  for(const t of [-1,1]){
    const row=t>0?front:rear
    for(let i=0;i<bays;i++)if(row[i]==='D')doors.push([(i-(bays-1)/2)*pitch,t*d/2,0,t,pitch-(bridge?.38:.51)])
    if(ends)doors.push([t*w/2,0,t,0,d-.41])
  }
  return {id:'academy-ward/'+key,key,use:key,name,prototype:'academy/'+key,x,z,w,d,side,yaw:side*Math.PI/2,
    front,rear,top,back,bays,pitch,deck,levels:deck.length,doors,bridge,tower,ends,formal,roof,over}
})
const byKey=new Map(academyWardLots.map(l=>[l.key,l]))
export const academyStair={x:2.67,width:1.76,half:2.48,steps:16,landing:3.48}
export function academyPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+u*c+v*s,l.z-u*s+v*c]
}
export function academyWardDaylight(field){
  for(const l of academyWardLots){
    const [c,s]=facing(l)
    for(const [u,v,a,b,width] of l.doors){
      const half=(a?l.d:l.w)/2,offset=b*u-a*v
      field.opening(...academyPoint(l,u,v),b*c-a*s,b*s+a*c,width,-half-offset,half-offset)
    }
  }
}

export const academyWardWalls=[],academyWardPaths=[]
function stroke(target,key,size,points){
  for(let i=1;i<points.length;i++){
    const line=[...points[i-1],...points[i]]
    line.id='academy-ward/'+key+'/'+i
    if(target===academyWardPaths)line.push(size)
    else line.height=size
    target.push(line)
  }
}
const lane=(key,w,...p)=>stroke(academyWardPaths,'path/'+key,w,p)
const wall=(key,h,...p)=>stroke(academyWardWalls,'wall/'+key,h,p)
wall('print',2.23,[-297.21,145.5],[-298.31,145.5],[-298.31,140.15],[-281.88,140.15],[-281.88,145.3])
wall('books',1.96,[-280.4,144.9],[-281.2,144.9],[-281.2,141.52],[-265.89,141.52],[-265.89,144.68])
wall('loan',2.07,[-266.5,172],[-265.49,172],[-265.49,177.74],[-278.95,177.74])
wall('gate',2.35,[-295.9,172],[-297.36,172],[-297.36,192.8],[-291.4,192.8])
wall('shade',1.76,[-282.4,172],[-280.5,172],[-280.5,175.6])
wall('south',1.95,[-293.2,205.2],[-293.76,205.2],[-293.76,211.7],[-291.04,211.7])
wall('west',2.16,[-296.5,220.6],[-297.51,220.6],[-297.51,232.32],[-292.28,232.32])
wall('east',2.02,[-284.63,221.6],[-283.82,221.6],[-283.82,232.32],[-288.51,232.32])
wall('rest',2.36,[-295.72,241.5],[-297.28,241.5],[-297.28,254.52],[-292.26,254.52])
wall('hearth',2.12,[-267.44,263.25],[-266.44,263.25],[-266.44,267.17],[-297.88,267.17],[-297.88,263.25],[-297.18,263.25])
// Stop at existing roads, especially the four east mouths on x = -281.
lane('brush',2.5,[-243.6,156.86],[-243.6,158.03])
lane('paper',1.8,[-243.6,163.24],[-243.6,165],[-246.45,165],[-246.45,171.45],[-237,171.45],[-237,172.95])
lane('book',2.27,[-273.6,147.82],[-273.6,148.72])
lane('print',2.35,[-290,147.58],[-290,148.72])
lane('loan',2.4,[-277.5,157.32],[-277.5,168.46],[-272.7,168.46],[-272.7,169.68])
lane('trees',2.21,[-277.5,168.46],[-289.15,168.46])
lane('gate',2.45,[-289.15,157.32],[-289.15,170.12])
lane('court',2.23,[-289.15,176.38],[-289.15,178.91])
lane('side',1.84,[-289.15,177.65],[-281,177.65],[-281,178.45])
lane('well',2.03,[-289.15,189.98],[-289.15,191.21])
lane('north',1.5,[-297.99,194.8],[-291.14,194.8])
lane('market',1.5,[-287.13,194.8],[-283.78,195.5])
lane('well-s',2.03,[-289.15,198.39],[-289.15,199.55])
lane('forum',2.21,[-289.15,210.91],[-289.15,215])
lane('axis',2.21,[-290.45,215],[-290.45,239.44])
lane('hall',2.31,[-297.91,215],[-289.15,215],[-283.99,215])
lane('lesson',1.9,[-291.62,225.25],[-289.1,225.25])
lane('south',2.36,[-297.91,235.5],[-283.84,235.5])
lane('table',2.54,[-290.45,252.11],[-290.45,259.42])
lane('kitchen',2.08,[-297.91,256],[-283.82,256])
lane('steam',1.92,[-273.66,258.48],[-273.66,260.02])

// Local mask. Preserve the roots in the two groves and the old cross streets.
const clearBoxes=[
  ...academyWardLots.map(({x,z,side,roof:{hw,hd}})=>[x,z,side%2?hd:hw,side%2?hw:hd]),
  ...[...academyWardPaths,...academyWardWalls].map(([x,z,a,b,w=.72])=>
    [(x+a)/2,(z+b)/2,(Math.abs(x-a)+w)/2,(Math.abs(z-b)+w)/2])
]
export function academyWardClearing(x,z){
  if(x< -300||x> -226||z<139||z>269)return false
  return clearBoxes.some(([u,v,w,d])=>Math.abs(x-u)<=w&&Math.abs(z-v)<=d)
}

function tour(key,name,points){
  const path=points.map((p,i)=>p.length>2?p:[...p,...(points[i+1]??points[i-1]).slice(0,2),.055,0,0])
  return {id:'academy-ward/walk/'+key,district:'太学西院',name:'太学西院·'+name,path}
}
function look(key,u,v,h){
  const l=byKey.get(key)
  return [l.x,l.z,...academyPoint(l,u,v),Math.atan2(h-1.83,Math.hypot(u,v)),0,1.35]
}
function climb(key){
  const {x,landing:v}=academyStair
  return [[0,v],[x,v],[x,-v],[0,-v]].map(p=>academyPoint(byKey.get(key),...p))
}
const old=[[-120,98.1],[-120,104],[-120,107.36,-116,106,-.09],[-120,98.1],[-140,98.1],[-140,112],
  [-138.94,112],[-138.94,130],[-141,145],[-141,153],[-163,153],[-185,153],[-205,153],[-225,153]]
const brush=[-243.6,153],paper=[[-243.6,165],[-246.45,165],[-246.45,171.45],[-237,171.45]]
const gate=[-289.15,153],notice=look('gate',-3.8,0,1.54)
const teach=look('teach',-2.7,0,.92),debate=look('debate',-2.4,0,.93)
const upper=[look('teach',-2.84,0,1.41),look('span',0,1.6,.94),look('debate',-2.57,0,1.36)]
const corridor=[[-289.15,215],[-290.45,215],[-290.45,225.25]]
const bed=look('rest',-2.74,0,.83),street=[-290.45,256]
export const academyWardWalks=[
  tour('paper','从东讲堂循横街制笔裁纸',[
    ...old,brush,look('brush',-2.44,0,1.62),...paper,look('paper',-4.2,1.19,1.23),...paper.toReversed(),[-243.6,160.65],brush]),
  tour('books','入书市看校版，循槐影借卷',[
    brush,[-258,153],[-273.6,153],look('books',-3,0,1.09),[-273.6,153],[-290,153],look('print',-3.35,0,1.06),
    [-290,153],[-277.5,153],[-277.5,168.46],[-272.7,168.46],look('loan',-3.62,0,1.39),
    [-272.7,168.46],[-289.15,168.46],notice,[-289.15,177.65],[-281,177.65],[-281,195.5]]),
  tour('lesson','登授业楼过听雨廊，下讲论阁返西街',[
    gate,notice,teach,...climb('teach'),...upper,...climb('debate').reverse(),debate,[-289.15,194.8],[-298.2,194.8]]),
  tour('reply','穿廊访讲论阁，楼上回望授业楼',[
    [-281,195.5],[-289.15,194.8],debate,...climb('debate'),...upper.toReversed(),...climb('teach').reverse(),
    teach,[-289.15,194.8],[-281,195.5],[-281,215]]),
  tour('rest','课后访算斋琴榭，登宿读楼夜读',[
    [-281,215],...corridor,look('reckon',-3.4,0,.99),corridor[2],look('strings',-3.13,0,1.06),corridor[2],
    [-290.45,235.5],bed,...climb('rest'),look('rest',-2.77,0,.93),...climb('rest').reverse(),bed,street]),
  tour('meal','下南院同食，过巷看蒸饭',[
    street,look('meal',-3.48,0,.94),street,[-273.66,256],
    look('stove',-2.82,0,1.78),[-273.66,256],[-281,256]])
]
