import {facing} from './bearing.js'

// An imagined service precinct for Tianqing Temple. The existing brick
// tower, nave, belfry, south gate and household doors are fixed points.
// Read both elevations in local +X. D passage, R rail, W paper screen,
// B lime wall, C counter. Open ends on the long covered walks.
export const fanPrecinctLots=[
  // Between the east end of R21 and the old west tea room.
  ['shade','施水行廊',120.85,162.2,1,8.55,3.35,'RDR','RDR',3.59,1.38,.36,.64],
  ['gate','西院接引门',137.65,161.45,2,8.74,4.5,'WDW','RDR',4.86,2.54,.71,.84],
  ['guest','知客寮',136.5,182.1,2,8.68,4.3,'CDW','BWB',4.17,2.05,0,.67],
  ['walk','绕殿碑廊',144.65,183.6,3,14,3.38,'RRDRR','BBDBB',3.76,1.48,.22,.64],
  // Keep the diagonal granary approach and westward sight of the plinth.
  ['pool','净手亭',152.42,144,0,5.2,4.65,'D','D',3.88,2.78,1,.72],
  ['north','北院斋门',177.25,138.52,0,12.8,4.4,'BRDRB','WWDWW',4.38,2.14,.38,.88],
  // The river bends away from the street south of the library. Stop at
  // the two crowns overhanging the towpath at (207,156) and (210,162).
  ['air','临汴晒经廊',206.86,74,3,12,3.14,'RRRRR','RWRWR',3.66,1.56,0,.61],
  ['bind','经帙修补院',204.5,90.08,3,10.86,5.86,'WDW','WBW',4.56,2.23,.48,.79],
  ['library','回梯望塔藏经阁',204.42,121.8,3,13.8,6.55,'WWDWW','BBWBB',7.45,1.35,.64,.98],
  ['flowers','供花席',204.18,135,3,7.62,3.87,'CDC','BRB',3.49,1.43,.19,.69],
  ['drum','暮鼓殿',205.23,145.12,3,8.25,5.74,'RDR','WRW',5.72,3.16,.9,.94],
  // Opposite sides of R15, between the residential courts and lamp fair.
  ['broth','施粥棚',202.35,203.13,3,9,3.46,'CDC','BWB',3.73,1.62,0,.62],
  ['dining','五观斋堂',205.38,216.16,3,11.72,6.66,'RWDWR','WBDBW',5.04,2.88,.66,.9],
  ['rice','量米房',186.06,221,1,9.4,4.94,'WDC','BBW',4.15,1.91,.28,.68],
  ['rest','行脚歇亭',204.45,226.65,3,4.85,4.85,'D','D',3.48,2.26,1,.64]
].map(([use,name,x,z,side,w,d,front,rear,eave,rise,hip,over])=>{
  const bays=front.length,pitch=w/bays,loft=use==='library'
  const arcade=['walk','shade','air'].includes(use),ends=arcade||bays===1
  const roof={hw:w/2+over,hd:d/2+over,hip,eave,rise,wing:hip?Math.min(.88,.16+hip*.87):0}
  if(!hip)Object.assign(roof,{gable:use==='guest'?'round':'loft',local:true,lined:true})
  if(loft)roof.collar=[4.46,1.86]
  const crown=loft?{hw:5.61,hd:2.96,eave:10.13,rise:3.18,hip:.86,wing:.94,sweep:.32}:null
  const doors=[]
  for(const t of [-1,1]){
    if((t>0?front:rear).includes('D'))doors.push([0,t*d/2,0,t,Math.min(pitch-.34,3.06)])
    if(ends)doors.push([t*w/2,0,t,0,Math.min(d-.34,2.04)])
  }
  return {id:'fan-precinct/'+use,prototype:'fan/'+use,use,name:'天清寺·'+name,
    x,z,side,w,d,front,rear,bays,pitch,eave,rise,over,roof,crown,arcade,ends,doors,levels:loft?2:1}
})

export function fanPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
export function fanPrecinctDaylight(field){
  for(const l of fanPrecinctLots){
    const [c,s]=facing(l)
    for(const [u,v,a,b,width] of l.doors){
      const span=(a?l.d:l.w)/2
      field.opening(...fanPoint(l,u,v),c*b-s*a,s*b+c*a,width,-span,span)
    }
  }
}

export const fanPrecinctPaths=[],fanPrecinctWalls=[]
function line(width,...points){
  const list=width?fanPrecinctPaths:fanPrecinctWalls
  for(let i=1;i<points.length;i++){
    const segment=[...points[i-1],...points[i]]
    segment.id='fan-precinct/'+(width?'path/':'wall/')+segment.join('/')
    if(width)segment.push(width)
    list.push(segment)
  }
}
const wall=(...p)=>line(0,...p)
// Stop paving at stone aprons and at existing road edges. The lane
// beside the west gate turns twice around the small inhabited annex.
line(1.86,[120.85,156.04],[120.85,157.66])
line(1.85,[117.6,162.2],[118.92,162.2])
line(2.14,[137.65,156.04],[137.65,158.95])
line(1.84,[137.65,163.95],[137.65,168.29],[132.86,168.29],[132.86,178.76],[136.5,178.76],[136.5,179.7])
line(1.68,[137.65,168.29],[141.9,168.29],[141.9,174.15],[144.65,174.15],[144.65,176.35])
line(1.72,[144.65,190.85],[144.65,194.68],[151,194.68],[151,196.51],[161,196.51])
wall([131.86,157.76],[131.86,165.6])
wall([143.61,157.76],[143.61,164.9])
wall([130.36,180.2],[130.36,185.75],[140.47,185.75])
line(2.25,[143.4,153],[149.4,153],[149.4,148.62],[152.42,148.62],[152.42,146.58])
line(1.76,[155.27,144],[177.25,144],[177.25,140.97])
line(1.68,[177.25,136.07],[177.25,132.02],[191.46,132.02])
line(1.53,[177.25,144],[186.6,144],[186.6,141.86],[191.46,141.86])
line(1.51,[191.46,161.08],[176,161.08])
wall([169.37,135.16],[169.37,141.56])
line(1.84,[198.54,66.63],[206.86,66.63],[206.86,67.75])
line(1.62,[206.86,80.25],[206.86,82.88],[200.04,82.88],[200.04,90.08])
line(2.17,[198.54,90.08],[201.32,90.08])
wall([209.59,67.85],[209.59,80.64])
wall([209.29,84],[209.29,96.99],[203.42,96.99])
line(2.26,[198.54,121.8],[200.89,121.8])
line(1.9,[198.54,135],[201.99,135])
line(2.15,[198.54,145.12],[202.11,145.12])
wall([207.49,131.33],[207.49,138.82])
wall([209.67,142.39],[209.67,149.82])
line(1.83,[198.54,203.13],[200.37,203.13])
line(1.69,[198.54,216.16],[201.8,216.16])
line(1.55,[208.96,216.16],[210.55,216.16],[210.55,208.97],[198.54,208.97])
line(1.86,[191.46,221],[188.78,221])
line(1.89,[198.54,226.65],[201.77,226.65])
// Break the return at the front of the inhabited east-facing plot.
wall([182.36,215.39],[182.36,217.38])
wall([182.36,219.58],[182.36,227.14],[187.27,227.14])
wall([208.47,224.18],[208.47,230.57],[202.63,230.57])

const clear=fanPrecinctLots.map(({x,z,roof:{hw,hd},side})=>[x,z,(side%2?hd:hw)+.25,(side%2?hw:hd)+.25])
for(const [x,z,a,b,w=.6] of [...fanPrecinctPaths,...fanPrecinctWalls])
  clear.push([(x+a)/2,(z+b)/2,(Math.abs(x-a)+w)/2+.35,(Math.abs(z-b)+w)/2+.35])
export function fanPrecinctClearing(x,z){
  return x>115&&x<213&&z>65&&z<232&&clear.some(([u,v,w,d])=>Math.abs(x-u)<w&&Math.abs(z-v)<d)
}

// The stair and both landings run along the back of the library.
// The west-facing front balcony looks over the north gate to the tower.
export const fanStair={v:-1.87,run:2.4,half:.92,landing:3.42,deck:3.36}
const rooms=new Map(fanPrecinctLots.map(l=>[l.use,l]))
function stop(key,u,v,h){
  const l=rooms.get(key)
  return [l.x,l.z,...fanPoint(l,u,v),Math.atan2(h-1.82,Math.hypot(u,v)),0,1.28]
}
function walk(key,name,points){
  const path=points.map((p,i)=>{
    if(p.length>2)return p
    const [x,z]=points[i+1]??points[i-1]
    return [...p,x,z,.1]
  })
  return {id:'fan-precinct/walk/'+key,name,district:'天清寺',path}
}
const {v,landing}=fanStair,library=(x,z)=>fanPoint(rooms.get('library'),x,z)
const climb=[library(-landing,0),library(-landing,v),library(landing,v),library(landing,0)]
export const fanPrecinctWalks=[
  walk('west','由施水廊入西院过碑廊至山门',[
    [113,162.2],[117.6,162.2],stop('shade',2.32,-.96,.98),[120.85,153],
    [137.65,153,161,155,.48,0,.73],stop('gate',2.8,0,1.48),[137.65,168.29],
    [132.86,168.29],[132.86,178.76],[136.5,178.76],stop('guest',2.68,0,1.03),
    [136.5,178.76],[132.86,178.76],[132.86,168.29],[141.9,168.29],[141.9,174.15],
    [144.65,174.15],stop('walk',2.8,-1.32,1.42),[144.65,194.68],[151,194.68],
    [151,196.51],[161,196.51,161,179,.32,0,.7]
  ]),
  walk('north','过净手亭绕塔穿斋门听暮鼓',[
    [137.65,153,161,155,.45],[149.4,153,161,155,.6,0,.86],[149.4,148.62],
    [152.42,148.62],stop('pool',-1.58,-1.51,.92),[164,144,161,155,.62,0,.86],
    [177.25,144],stop('north',2.56,0,2.27),[177.25,132.02],[195,132.02],
    [195,135],stop('flowers',2.41,0,1.56),[195,135],[195,145.12],
    stop('drum',2.61,0,2.12),[195,145.12],[195,161.08,161,155,.48,0,.86]
  ]),
  walk('books','沿汴晒经修帙登藏经阁望繁塔',[
    [195,66.63],[206.86,66.63],stop('air',1.55,-1.19,1.6),[206.86,82.88],
    [200.04,82.88],[200.04,90.08],stop('bind',2.94,0,1.04),[195,90.08],
    [195,105],[195,121.8],stop('library',4.99,.05,1.83),...climb,
    [...library(0,0),...library(-4.82,-.23),-.06,0,1.35],
    [...library(0,2.78),161,155,.32,0,1.76],library(0,0),...climb.slice().reverse(),
    library(0,0),[195,121.8],[195,132.02]
  ]),
  walk('meal','从东街粥棚入五观堂访量米房',[
    [195,195],[195,203.13],stop('broth',2.67,0,1.12),[195,203.13],[195,208.97],
    [210.55,208.97],[210.55,216.16],stop('dining',2.75,0,1.04),[195,216.16],
    [195,221],stop('rice',2.68,0,1.42),[195,221],[195,226.65],
    stop('rest',1.59,-1.63,1.08),[195,226.65],[195,231]
  ])
]
