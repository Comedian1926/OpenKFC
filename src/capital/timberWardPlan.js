import {facing,yawOf} from './bearing.js'

// Survey frame of the existing 3.4 m alley. U increases northwards,
// V into the inhabited block. The wall stairs interrupt the row at U=147.
const axis=[.13517176766099184,-.9908221804276501]
const bearing=Math.atan2(axis[1],axis[0])
export const timberLane=(u,v=0)=>[-3218.8480795917453+axis[0]*u-axis[1]*v,-3168+axis[1]*u+axis[0]*v]
export function timberPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}

// Facades read left to right in plan. D open bay, S serving sill,
// R open balustrade, W paper lattice, B plaster. Goods are ordered
// from ground to attic. Open ends admit full-length beams from the side.
const types=new Map()
for(const [use,name,w,d,front,rear,h,rise,hip,goods,ends=false] of [
  ['logs','原木验径廊',18,5.8,'RSDRR','BBBBB',4.9,1.94,.19,['logs'],true],
  ['saw','解锯长棚',15,5.4,'RDDDR','RBBBR',5.38,2.27,0,['saw'],true],
  ['dry','隔条晾板楼',13.8,6.5,'RRDSR','BBRBB',7.58,2.62,.36,['boards','slats']],
  ['rule','尺矩铺',8.5,4.4,'WDS','BBW',3.67,1.6,0,['rule']],
  ['plane','刨料作',11,5.3,'RDS','WBB',4.08,2.13,.21,['plane']],
  ['tenon','凿榫作',10.5,5,'SDW','BWB',4.29,1.9,0,['tenon']],
  ['bracket','斗栱样楼',14.6,6.6,'WSDRW','BWWWB',10.99,2.95,.72,['bracket','rule','model']],
  ['frame','立架试间',16.2,6,'RSDDR','WBBWB',5.66,2.61,.56,['frame']],
  ['pegs','木销小铺',7.5,3.7,'SDR','BWB',3.58,1.51,.38,['pegs']],
  ['staves','劈桶板棚',11.3,5.4,'RDR','BBW',3.93,1.63,0,['staves']],
  ['bend','煨箍间',9.5,5.7,'WDR','WBB',5.29,2.86,.8,['bend']],
  ['hoops','藤箍行',13,6.4,'RSDRW','BWBBW',7.17,2.25,.18,['hoops','staves']],
  ['tub','合桶作',12.5,5.3,'SDR','RBR',4.53,2.08,.34,['tub']],
  ['bath','浴斛行楼',14,6.5,'WSDSW','BBRBB',8.1,2.73,.68,['bath','tub']],
  ['pail','提桶肆',8.8,4.2,'RDS','BRB',3.65,1.74,0,['pail']],
  ['vat','大瓮桶栈',12.6,5.8,'RDR','WBB',5.19,2.41,.52,['vat']],
  ['bench','长凳棚',11.4,4.7,'RDR','BRB',3.7,1.6,.13,['bench'],true],
  ['chairs','交椅行',13.7,6.6,'WSDRR','BWWBB',7.74,2.78,0,['chairs','bench']],
  ['chest','箱笼铺',9,4.5,'SDW','BBW',4.04,2.01,.46,['chest']],
  ['desk','书案店',10.5,5.4,'WDS','BWB',4.26,2.27,.26,['desk']],
  ['screen','围屏楼',15,6.6,'WRDRW','BWBBW',11.17,3.09,.91,['screen','desk','chairs']],
  ['cupboard','碗橱作',9.3,4.9,'SDR','BWW',4.15,1.92,0,['cupboard']],
  ['bed','架子床作',12.8,6.1,'RDR','BBB',5.46,2.33,.33,['bed']],
  ['lacquer','髹漆楼',12.4,6.4,'WDW','BWB',7.52,2.66,.47,['lacquer','screen']],
  ['stand','衣桁铺',8.6,4.6,'RDS','WBB',3.93,1.65,.65,['stand']],
  ['mirror','妆奁铺',9.1,4.3,'WDS','BWW',3.95,1.82,0,['mirror']],
  ['gate','木匠门房',8.7,4.6,'WDR','BDW',4.14,2.21,.58,['chest']],
  ['cross','穿院榫样廊',10,4.1,'RDR','RDR',3.86,1.56,.24,['bracket']],
  ['bunks','学徒寝楼',12.6,6.7,'WDW','BWW',7.39,2.52,0,['bench','bed']],
  ['stove','炊房',8.6,4.9,'WDR','BWB',4.22,2.06,.24,['stove']],
  ['home','木师后堂',14.5,8.2,'BWDWW','BWWWB',8.02,3.13,.71,['desk','bed']],
  ['porch','纳凉穿廊',12,4,'RRDRR','RRDRR',3.65,1.52,.77,['bench'],true],
  ['shrine','祖师龛堂',11.9,6.3,'WDR','BBB',5.43,2.59,.83,['model']],
  ['well','汲水试漏亭',8.3,5.2,'RDR','RDR',4.47,2.64,.95,['pail']],
  ['wash','淘米盆作',9.5,4.9,'SDR','BBW',3.86,1.78,.21,['basin']],
  ['store','桶底窨房',10.5,5.5,'WDS','WBB',4.23,2.19,0,['bottom']],
  ['hall','合议穿堂',13.9,5.3,'WSDRW','BWDWB',4.93,2.46,.66,['chairs']],
  ['sew','针线厢',9.3,4.5,'WDW','BWB',3.93,1.85,0,['stand']],
  ['loft','家什行会楼',14,8.5,'WWDRW','BWWWB',11.67,3.46,.85,['screen','model','desk']],
  ['sleep','内眷卧房',10.8,5.5,'WDW','BBW',4.07,2.22,.4,['bed']]
]){
  const levels=goods.length,over=levels>1?.79:.63,pitch=w/front.length
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*.84,tint:levels>1?0x526469:0x797b74}
  if(!hip)Object.assign(roof,{gable:'loft',local:true,lined:true})
  const deck=goods.map((_,i)=>(16+i*320)/100),doors=[]
  for(const t of [1,-1]){
    const row=t>0?front:rear
    for(let i=0;i<row.length;i++)if(row[i]==='D')doors.push([(i+.5)*pitch-w/2,t*d/2,0,t,pitch-.4])
    if(ends)doors.push([t*w/2,0,t,0,2.1])
  }
  types.set(use,{use,name,w,d,front,rear,ends,levels,deck,doors,goods,pitch,over,roof,prototype:'timber/'+use})
}

export const timberWardLots=[],timberWardPaths=[],timberWardWalls=[]
const sites=new Map()
function add(key,u,v,side=0,use=key){
  const [x,z]=timberLane(u,v),l={...types.get(use),key,u,v,x,z,side,bearing,axis,id:'timber-ward/'+key}
  l.yaw=yawOf(l)
  sites.set(key,l)
  timberWardLots.push(l)
}
function line(width,...points){
  const list=width?timberWardPaths:timberWardWalls
  for(let i=1;i<points.length;i++){
    const l=[...timberLane(...points[i-1]),...timberLane(...points[i])]
    l.id='timber-ward/'+(width?'path/':'wall/')+[...points[i-1],...points[i]].map(n=>+n.toFixed(3)).join('/')
    if(width)l.push(width)
    list.push(l)
  }
}
const wall=(...p)=>line(0,...p)
const way=(...p)=>line(1.93,...p)
const street=[
  ['logs',-61,-7],['saw',-42,-6.6],['dry',-25,-7.1],['rule',-11,-6.1],
  ['plane',1,-6.7],['tenon',14,-6.3],['bracket',29,-7.18],['frame',47,-7.2],['pegs',61,-5.7],
  ['staves',73,-6.6],['bend',86,-7.1],['hoops',99.35,-7.12],['tub',114.5,-6.45],
  ['bath',129.65,-7.2],['pail',143.4,-6.1],
  ['vat',181,-7],['wash',194.5,-6.5],['bench',208,-6.15],['chairs',223,-7.16],
  ['chest',237,-6.4],['desk',249,-6.65],['screen',264.6,-7.19],['cupboard',279,-6.3],
  ['bed',292.5,-7.15],['lacquer',307.6,-7.1],['stand',320.6,-6.15],['mirror',332,-6.3]
]
for(const [key,u,v] of street){
  add(key,u,v)
  line(1.82,[u,v+sites.get(key).d/2+.23],[u,-1.85])
}
// Through the master's long plot and out to the old cross street at U=41.
add('gate',3,6.5,2)
add('cross',2,22,2)
add('bunks',13,39.8,0)
add('stove',.62,39,1)
add('home',12.6,57.7,2)
add('porch',26.1,48,3)
add('shrine',54.4,39.7,0)
add('kitchen',51,52.15,2,'stove')
way([3,1.85],[3,3.95])
way([3,9.05],[3,15],[2,15],[2,19.7])
way([2,24.3],[2,30.55],[4.9,30.55],[4.9,47],[21,47],[21,48])
line(1.6,[21,48],[23.85,48])
way([3.32,39],[4.9,39])
way([13,43.4],[13,47])
way([12.6,47],[12.6,53.35])
line(1.6,[28.35,48],[41.12,48],[41.12,38.6])
way([41.12,48],[54.4,48],[54.4,43.1])
way([54.4,48],[51,48],[51,49.45])
wall([-1.6,10],[-1.6,18.5])
wall([7.8,10],[7.8,18.5])
wall([-4.6,19],[-4.6,32],[2.9,32])
wall([8,26],[8,34.5],[20,34.5])
wall([-3.22,33],[-3.22,52],[3.9,52],[3.9,63.4],[21.55,63.4],[21.55,52.4])
wall([30,41.6],[30,45.9])
wall([46,36],[46,45])
wall([62,36],[62,50],[57,50],[57,56.1],[46,56.1])
// Behind the bucket sellers, the two existing alleys meet through a wet
// work court. Leave the old trees and both guarded wall landings alone.
add('well',96.2,30,1)
add('store',121,20,0)
add('basin',133.6,20.4,0,'wash')
add('hoopYard',145.9,30.7,2,'tub')
way([99.05,30],[100.55,30])
way([102.12,34.6],[102.12,35.7],[116,35.7],[116,26],[145.9,26],[145.9,2])
way([121,26],[121,23])
way([133.6,26],[133.6,23.1])
way([145.9,26],[145.9,27.8])
way([145.9,26],[156,26],[156,28],[163.12,28],[163.12,26.6])
wall([115,16],[139.6,16],[139.6,23])
wall([124,28],[124,33])
wall([153.7,30],[153.7,36],[139,36])
// The guild has a public forecourt, a private sleeping wing and an open
// upper floor facing the furniture dealers across the old lane.
add('hall',295.6,6.8,2)
add('sew',284.3,17,1)
add('loft',295.6,26.4,2)
add('sleep',299.9,36.3,2)
add('tools',309.2,6.1,2,'rule')
add('cases',320.8,6.4,2,'chest')
way([295.6,1.85],[295.6,3.9])
way([295.6,9.7],[295.6,17],[295.6,21.9])
way([286.8,17],[295.6,17])
way([295.6,17],[303.7,17],[303.7,20.7],[305.65,20.7],[305.65,32.35])
line(1.52,[305.65,32.35],[299.9,32.35],[299.9,33.3])
way([309.2,1.85],[309.2,3.65])
way([320.8,1.85],[320.8,3.9])
wall([281.5,11],[281.5,4],[287,4])
wall([286.6,23],[286.6,32.32],[291.8,32.32])
wall([307.4,21],[307.4,40.45],[293,40.45])

export function timberWardDaylight(field){
  for(const l of timberWardLots){
    const [c,s]=facing(l)
    for(const [u,v,a,b,width] of l.doors){
      const half=(a?l.d:l.w)/2,offset=b*u-a*v
      field.opening(...timberPoint(l,u,v),c*b-s*a,s*b+c*a,width,-half-offset,half-offset)
    }
  }
}
const footprints=timberWardLots.map(l=>{
  const [c,s]=facing(l)
  return [l.x,l.z,c,-s,l.roof.hw+.24,l.roof.hd+.24]
})
for(const [x,z,a,b,width=.66] of [...timberWardPaths,...timberWardWalls]){
  const length=Math.hypot(a-x,b-z)
  footprints.push([(x+a)/2,(z+b)/2,(a-x)/length,(b-z)/length,length/2+.26,width/2+.3])
}
export function timberWardClearing(x,z){
  return footprints.some(([a,b,c,s,w,d])=>Math.abs((x-a)*c+(z-b)*s)<w&&Math.abs((z-b)*c-(x-a)*s)<d)
}

// Cross flights run along the long axis. The next one starts beyond
// the opposite landing, leaving a clear centre aisle on every level.
export function timberStair(l,i){
  const hand=i%2?-1:1
  return {hand,z:-hand*(l.d/2-1.22),x:hand*3.2,half:2.4,span:1.62}
}
export function timberDisplay(l,i){
  const use=l.goods[i]
  if(l.ends||use==='frame')return [l.use==='porch'?3.52:0,-l.d/2+(use==='logs'?.92:.75),
    use==='bench'?.43:use==='frame'?3.18:1.2]
  const low=['bath','tub','basin','desk','bed','bench','plane','tenon','stove','bottom']
  const height={bend:2.23,hoops:2.23,pail:.66,basin:.32,chairs:.45,bench:.44,chest:.87,model:.75}
  return [-(l.w/2-1.13),0,height[use]??(low.includes(use)?.73:1.29)]
}
function visit(key,through=false){
  const l=sites.get(key),at=(u,v)=>timberPoint(l,u,v),edge=l.d/2+.88
  const path=[at(0,edge)],down=[]
  for(const i of l.deck.keys()){
    if(i){
      const {x,z}=timberStair(l,i-1)
      const flight=[at(x,0),at(x,z),at(-x,z),at(-x,0)]
      path.push(...flight)
      down.unshift(...flight.reverse(),at(0,0))
    }
    const [u,v,h]=timberDisplay(l,i)
    path.push([l.x,l.z,...at(u,v),Math.atan2(h-1.67,Math.hypot(u,v)),0,1.38])
  }
  if(l.levels>1)path.push([l.x,l.z,...at(0,l.d/2+5),-.14,0,1.2])
  return [...path,...down,at(0,through?-edge:edge)]
}
export const timberWardWalks=[]
function walk(key,name,...stops){
  const points=stops.flatMap(p=>typeof p==='string'?visit(p.replace('+',''),p.startsWith('+')):[timberLane(...p)])
  const path=[]
  for(const [i,p] of points.entries()){
    const [x,z]=p,[a,b]=points[i+1]??points[i-1]
    path.push(p.length>2?p:[x,z,a,b,.075,0,0])
    if(i+1===points.length)break
    const n=Math.ceil(Math.hypot(a-x,b-z)/20)
    for(let j=1;j<n;j++)path.push([x+(a-x)*j/n,z+(b-z)*j/n,a,b,.06])
  }
  timberWardWalks.push({id:'timber-ward/walk/'+key,name,district:'西垣木行',path})
}
function row(key,name,...keys){
  walk(key,name,...keys.flatMap(k=>[[sites.get(k).u],k,[sites.get(k).u]]))
}
row('raw','验径解锯上晾板楼','logs','saw','dry','rule')
row('joint','循墨线试榫登斗栱楼','plane','tenon','bracket')
row('split','试立梁架过劈板棚','frame','pegs','staves','bend')
row('coop','煨箍合桶登浴斛行','hoops','tub','bath','pail')
row('chair','大桶栈过长凳棚登交椅行','vat','wash','bench','chairs')
row('fine','开箱试案看围屏','chest','desk','screen')
row('coat','碗橱床帐与髹漆楼','cupboard','bed','lacquer')
row('dress','衣桁妆奁过巷看箱笼','stand','mirror','cases','tools')
walk('apprentice','穿木匠门房至学徒寝楼',[3],'+gate',[3,15],[2,15],'+cross',[2,30.55],[4.9,30.55],[4.9,39],
  'stove',[4.9,39],[4.9,47],[13,47],'bunks',[13,47])
walk('master','木师后堂穿廊过祖师龛堂',[13,47],[12.6,47],'home',[12.6,47],[19,47],[19,48],'+porch',
  [41.12,48],[54.4,48],'shrine',[54.4,48],[51,48],'kitchen',[51,48],[41.12,48],[41.12,0])
walk('water','井亭验漏穿桶板后院',[102.12],[102.12,30],'well',[102.12,30],[102.12,35.7],[116,35.7],
  [116,26],[121,26],'store',[121,26],[133.6,26],'basin',[133.6,26],[145.9,26],'hoopYard',
  [145.9,26],[156,26],[156,28],[163.12,28],[163.12,0])
walk('guild','穿议事堂登行楼回望家什街',[295.6],'+hall',[295.6,17],'sew',[295.6,17],'loft',
  [295.6,17],[303.7,17],[303.7,20.7],[305.65,20.7],[305.65,32.35],[299.9,32.35],'sleep',[299.9,32.35],
  [305.65,32.35],[305.65,20.7],[303.7,20.7],[303.7,17],[295.6,17],[295.6,0])
