import {facing,yawOf} from './bearing.js'
import {bambooWardLots} from './bambooWardPlan.js'
import {westResidencesLots,westFlight} from './westResidencesPlan.js'

// Fictional households. Retain the original prototype keys on borrowed
// frames so that another address never counts as a new type of building.
const frames=new Map()
for(const l of [...bambooWardLots,...westResidencesLots]){
  if(!frames.has(l.use))frames.set(l.use,l)
}
function frame(use,name,spans,d,h,rise,hip,front,rear,rooms,upper){
  const w=spans.reduce((a,b)=>a+b),posts=[-w/2],over=.68
  for(const span of spans)posts.push(posts.at(-1)+span)
  const door=row=>{
    const i=row.indexOf('D')
    return i<0?null:(posts[i]+posts[i+1])/2
  }
  const deck=upper?[.14,3.34]:[.14]
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,cap:.179,wing:hip*.66,
    sweep:upper?.17:.08,tint:upper?0x515f62:0x757568}
  frames.set(use,{prototype:'south-commons/'+use,use,name,w,d,h,rise,over,roof,posts,bays:spans.length,
    front,rear,rooms,entry:door(front),exit:door(rear),through:rear.includes('D'),
    deck,levels:deck.length,upper,stair:upper?1:0})
}
// The two doors of the repair hall are a bay apart. The passage turns
// between the worktables. The loft keeps the stair entirely on the right.
frame('mend','补衣折门厅',[2.2,2.6,2.6,2.2],4.8,4.12,1.83,.28,'CDWR','BWDB',[['sew','coats']])
frame('family','前灶后巷住楼',[2.6,2.8,1.84,1.9],6.2,7.08,2.42,.54,'CDWB','WDBB',
  [['pot','-'],['bed','-']],'WRRW')
frame('table','五间邻里食堂',[2.3,1.84,3.2,1.84,2.3],5.5,4.55,2.08,.76,'CRDRC','BWRWB',[['steam','bowls']])

export const southCommonsLots=[],southCommonsPaths=[],southCommonsWalls=[],southCommonsWalks=[]
export function southPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
function wall(x,z,a,b){
  southCommonsWalls.push(Object.assign([x,z,a,b],{id:'south-commons/wall/'+[x,z,a,b].join('/')}))
}

// The ends of a walk lie on old centre lines. Only the run between the
// two shoulders goes to districtPaths. Stop at the stone step of a door.
function lane(key,name,street,first,stops,end){
  const points=[street,first]
  let from=first,width=1.64
  function pave(to){
    if(Math.hypot(from[0]-to[0],from[1]-to[1])>.05){
      const id='south-commons/path/'+key+'/'+[...from,...to].join('/')
      southCommonsPaths.push(Object.assign([...from,...to,width],{id}))
    }
    from=to
  }
  for(const stop of stops){
    if(typeof stop==='number'){width=stop;continue}
    if(typeof stop[0]==='number'){
      pave(stop)
      points.push(stop)
      continue
    }
    const [use,x,z,side]=stop,id='south-commons/'+key+'/'+x+'/'+z
    const l={...frames.get(use),id,x,z,side,yaw:yawOf({side})}
    southCommonsLots.push(l)
    const {d,w,entry,exit,rooms}=l,at=(u,v)=>southPoint(l,u,v)
    const junction=from,front=at(entry,d/2+.95),mid=at(entry,0)
    pave(at(entry,d/2+.64))
    function look(floor){
      const left=rooms[floor][0]&&rooms[floor][0]!=='-'
      return [...mid,...at((left?-1:1)*(w/2-1.32),0),-.23,0,.85]
    }
    points.push(front,l.stair||use==='table'||use==='mend'?look(0):mid)
    if(l.stair){
      const flight=westFlight(l).path.slice(0,-1).map(p=>at(...p))
      points.push(...flight,look(1),...flight.reverse(),mid)
    }
    if(l.through){
      if(exit!==entry)points.push(at(exit,0))
      points.push(at(exit,-d/2-.95))
      from=at(exit,-d/2-.64)
    }else{
      points.push(front,junction)
      from=junction
    }
  }
  points.push(end)
  const path=points.map((p,i)=>{
    if(p.length>2)return p
    const [a,b]=points[i+1]??points[i-1]
    return [...p,a,b,.035]
  })
  southCommonsWalks.push({id:'south-commons/walk/'+key,name,district:'城南住坊',path,budget:180})
}

// A second connection behind the bent inner street. Leave the two gaps
// in the old frontage open, and turn along the back of the old plots.
lane('needle','针线夹院·灯下过门到食廊',[-506.94,991.04],[-508,994.5],[
  ['light',-508,999,2],[-508,1007],2.25,['quilt',-517,1007,1],
  [-505,1007],['cot',-505,1014,2],[-491,1007],['home',-491,1014,2],
  1.55,[-480,1007],[-466.5,1007],['soup',-467,1001,0],
  [-461,1007],[-461,1009],['steam',-461,1014,2],2.1,[-444,1009],
  ['supper',-444,1002,0],1.55,[-444,994.2],[-447,994.2]
],[-449.684,994.1])
wall(-499,1010,-499,1017)
wall(-454.5,1011,-454.5,1017)

// Follow the narrow seam between two runs of occupied yards, opening
// onto a common kitchen at the bend, then a residential court further south.
lane('bamboo','竹帘长巷·穿灶楼入南院',[-722,1159.61],[-722,1167],[
  1.42,[-721,1175],[-719,1183],[-719,1192],['weave',-718,1199,2],
  [-718,1208],[-718,1216],[-719,1221],[-719,1225],[-718,1232],
  [-714.5,1236],['shade',-714.2,1243,2],[-716,1251],[-716,1259],
  [-719,1266.5],2.25,['basket',-708,1266.5,3],1.64,[-719,1280],
  ['light',-719,1289,2],[-719,1297],[-719,1304],2.6,
  ['cot',-726,1304,1],['home',-712,1304,3],1.65,[-719,1314],
  [-719,1325],[-719,1336],2.7,['table',-710,1337,3],1.65,
  [-719,1343],['family',-721.13,1350,2],[-720,1359],[-720,1366]
],[-720,1370])
wall(-728.5,1297,-723,1297)
wall(-715.5,1312,-709,1312)
wall(-723.5,1331,-723.5,1343)

// Open court between two short passages on the same curving cross street.
lane('meal','横街双巷·穿补衣厅到共灶前',[-867.6,1624.74],[-867.6,1617],[
  [-867.6,1605],['mend',-866.3,1599,0],[-865,1592],2.6,
  ['cook',-875,1592,1],[-865,1585],1.6,['guest',-864,1577,0],2.6,
  [-851,1585],['table',-851,1577,0],[-837,1585],
  ['mill',-837,1577,0],1.7,['family',-838.13,1594,2],
  [-837,1601],[-830,1601],[-830,1614]
],[-830,1621.22])
wall(-843,1573,-843,1580)
wall(-878,1604,-873,1604)
wall(-843,1602,-840,1602)

// The west mouth is the head of an old alley. Keep the two very narrow
// links either side of the tea court free of roof overhangs and yard walls.
lane('tea','蔡河西街·从赁院穿茶廊到斜街',[-646,1743],[-646,1740.8],[
  [-646,1735],1.55,['wash',-653,1735,1],2.1,['quilt',-637,1736,3],
  [-646,1727],['guest',-646,1719,0],1.48,[-618,1727.5],
  ['basket',-618,1720,0],[-605,1727.5],[-592,1727.5],[-592,1731],
  1.85,['weave',-586,1731,3],[-580,1731],
  ['home',-582,1743,2],[-580,1727.5],[-567,1727.5],
  ['tea',-567,1722.7,0],1.48,[-548,1727.5],[-541,1727],
  [-531,1726],['cot',-534,1735,2],[-516,1726]
],[-509.15,1726])
wall(-639.3,1714,-639.3,1723)
wall(-590,1749,-576,1749)
wall(-541,1731,-541,1740)

// The western dye households share a work court. The narrow, already
// occupied southern mouth can take a footpath but no additional frontage.
lane('cloth','行染南里·过晒院到横街',[-1281,1811],[-1283.5,1811],[
  1.42,[-1283.5,1802],[-1298.5,1802],['strip',-1296,1795,0],
  [-1298.5,1815],[-1298.5,1824],2.05,['hamper',-1308,1824,1],
  1.6,[-1294.5,1824],['family',-1294.9,1833,2],[-1294,1841],
  ['weave',-1294,1846,2],[-1294,1855],[-1296,1862],2.4,
  ['cot',-1291.5,1862,3],[-1296,1867],[-1305,1865],['table',-1305,1860,0],
  [-1316,1867],['loft',-1316,1874,2],['cook',-1316,1861,0],
  1.6,[-1309,1867],[-1305,1873],[-1296,1873],[-1296,1884],
  [-1296,1897],[-1296,1916]
],[-1296,1923])
wall(-1290,1839,-1290,1842)
wall(-1299,1851,-1299,1855)
wall(-1321,1867,-1321,1860)

export function southCommonsDaylight(field){
  for(const l of southCommonsLots){
    const [c,s]=facing(l)
    for(const sign of [1,-1]){
      const row=sign>0?l.front:l.rear
      for(let i=0;i<row.length;i++){
        if(!'DCR'.includes(row[i]))continue
        const u=(l.posts[i]+l.posts[i+1])/2
        field.opening(...southPoint(l,u,sign*l.d/2),sign*c,sign*s,
          l.posts[i+1]-l.posts[i]-.28,-l.w/2-sign*u,l.w/2-sign*u)
      }
    }
  }
}

// Meadow mask only. The old parcels and trees have already been placed.
const footprints=southCommonsLots.map(({x,z,side,roof:{hw,hd}})=>
  [x,z,side%2?hd:hw,side%2?hw:hd])
for(const [x,z,a,b,width=.64] of [...southCommonsPaths,...southCommonsWalls]){
  const n=Math.ceil(Math.hypot(x-a,z-b)/2),r=width/2
  for(let i=0;i<n;i++)footprints.push([x+(a-x)*(i+.5)/n,z+(b-z)*(i+.5)/n,
    Math.abs(x-a)/(2*n)+r,Math.abs(z-b)/(2*n)+r])
}
const cells=new Map()
for(const box of footprints){
  const [x,z,w,d]=box
  for(let i=Math.floor((x-w-1)/32);i<=Math.floor((x+w+1)/32);i++)
    for(let j=Math.floor((z-d-1)/32);j<=Math.floor((z+d+1)/32);j++){
      const key=i*1024+j
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push(box)
    }
}
export function southCommonsClearing(x,z){
  return cells.get(Math.floor(x/32)*1024+Math.floor(z/32))?.some(([u,v,w,d])=>
    Math.abs(u-x)<w+.16&&Math.abs(v-z)<d+.16)??false
}
