import {facing,yawOf} from './bearing.js'
import {westResidencesLots,westPoint,westFlight} from './westResidencesPlan.js'
import {bambooWardLots} from './bambooWardPlan.js'

export const innerWestStreetsLots=[],innerWestStreetsPaths=[],innerWestStreetsWalls=[],innerWestStreetsWalks=[]

// Carry over only the timber schedules. In particular, neither the original
// address nor the yaw of the street it stood on belongs to a new parcel.
const frames=new Map()
for(const l of [...westResidencesLots,...bambooWardLots]){
  const {prototype,use,name,w,d,h,rise,roof,over,posts,bays,front,rear,upper,
    entry,exit,through,rooms,levels,deck,stair}=l
  frames.set(use,{prototype,use,name,w,d,h,rise,roof,over,posts,bays,front,rear,upper,
    entry,exit,through,rooms,levels,deck,stair})
}

function line(a,b,width){
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<.05)return
  const edge=[...a,...b]
  edge.id='inner-west-streets/'+(width?'lane/':'wall/')+edge.join('/')
  if(width)edge.push(width)
  const lines=width?innerWestStreetsPaths:innerWestStreetsWalls
  if(!lines.some(l=>l.id===edge.id||l[0]===b[0]&&l[1]===b[1]&&l[2]===a[0]&&l[3]===a[1]))lines.push(edge)
}
function wall(...pins){
  for(let i=1;i<pins.length;i++)line(pins[i-1],pins[i])
}

// Centreline marks are for the controller only. The first and last paved
// marks lie beyond the old shoulders. A null mark resumes the old paving.
function lane(key,name,start,end,...steps){
  const points=[start]
  let junction,width=1.54
  function pave(p){
    if(junction)line(junction,p,width)
    junction=p
  }
  for(const step of steps){
    if(step===null){junction=null;continue}
    if(typeof step==='number'){width=step;continue}
    if(typeof step[0]==='number'){
      pave(step)
      points.push(step)
      continue
    }
    const [use,x,z,side=0]=step
    const lot={...frames.get(use),id:'inner-west-streets/'+key+'/'+use,x,z,side,yaw:yawOf({side})}
    innerWestStreetsLots.push(lot)
    const {entry,exit,d,rooms,w}=lot,at=(u,v)=>westPoint(lot,u,v)
    const front=at(entry,d/2+1.12),mid=at(entry,0),prev=junction
    function look(i){
      const left=rooms[i][0]&&rooms[i][0]!=='-'
      return [...mid,...at((left?-1:1)*(w/2-1.32),0),-.23,0,i?.92:.68]
    }
    pave(front)
    points.push(front,look(0))
    if(lot.stair){
      const climb=westFlight(lot).path.slice(0,-1).map(p=>at(...p))
      points.push(...climb,look(1),...climb.reverse(),mid)
    }
    if(lot.through){
      if(entry!==exit)points.push(at(exit,0))
      junction=at(exit,-d/2-1.12)
      points.push(junction)
    }else{
      points.push(front,prev)
      junction=prev
    }
  }
  points.push(end)
  const path=points.map((p,i)=>{
    if(p.length>2)return p
    const [x,z]=points[i+1]??points[i-1]
    return [...p,x,z,.04]
  })
  innerWestStreetsWalks.push({id:'inner-west-streets/walk/'+key,name,district:'内城西街',path,budget:180})
}

// The shop row at -465 has two breaks. Follow the gap west of the old
// trees to the bamboo yards on the north towpath. The river stays open.
lane('screen','横街绕树入篾作，穿卷帘楼到金水河北堤',[-722,-465],[-725,-329.19],
  [-722,-459.8],[-722,-445.3],1.32,[-719.7,-445.3],[-719.7,-433.8],
  [-740.2,-433.8],1.74,[-740.2,-410],[-740.2,-392],[-736,-392],[-736,-370],
  [-721.9,-370],[-721.9,-354.1],[-730,-354.1],
  ['split',-730,-350,2],[-730,-344.5],[-735,-344.5],[-735,-346.53],['strip',-739,-345.35,1],
  [-735,-344.5],[-735,-336.24],['basket',-739,-337.4,1],[-735,-344.5],[-730,-344.5],
  [-724.5,-344.5],['shade',-724.5,-339,2],[-724.5,-332.4])
wall([-736,-352],[-736,-349.5],[-741,-349.5])
wall([-719.6,-353],[-719.6,-346.5])

// The western crossing turns behind the old gable and follows the long
// break between the two groves. A side court opens off the account hall.
lane('porters','穿绳铺后巷过秤，登宿货楼下河街',[-950.5,-465],[-1008,-347.74],
  [-950.5,-460],[-950.5,-430.1],[-972,-430.1],['bind',-976,-430.1,1],
  [-984,-430.1],['hemp',-991,-430.9,1],[-1003.7,-430.1],
  ['weigh',-1005,-425,2],[-1006.4,-416],['rack',-1010.7,-417.11,1],
  [-1003.6,-416],['rope',-999.7,-417.2,3],[-1003.6,-411],[-1008.7,-411],1.56,
  [-1008.7,-396],[-1004.6,-396],['keep',-1004.6,-391,2],
  [-1004.6,-379],['chest',-995,-379,3],[-1012,-378],['bale',-1012,-373,2],
  [-1012,-368.5],['lease',-1010.72,-364,2],[-1012,-359],[-1008,-359],
  ['light',-1008,-355,2],[-1008,-351])
wall([-1013,-429],[-1009,-429])
wall([-1013.5,-412],[-1013.5,-402],[-1010.2,-402])
wall([-1000,-384],[-992,-384])
wall([-1017.25,-377],[-1017.25,-369],[-1013,-369])

// From the end of the existing river spur to the west door of the
// herb market. The narrow passage beside its original shop stays public.
lane('herbs','金水河南堤入客院，过食廊到医市西口',[-1233,-315.9],[-1207.25,-291],
  [-1231.2,-305],['tea',-1227.5,-305,3],null,[-1232,-291.1],['light',-1232,-287,2],[-1232,-282],
  ['supper',-1222,-282,3],[-1217,-282],[-1217,-276],[-1219.6,-276],
  ['guest',-1219.6,-270,2],[-1217,-276],[-1217,-282],[-1217,-287.35],1.34,
  [-1212,-287.35],[-1212,-291],[-1208,-291])
wall([-1235,-278],[-1225.9,-278])
wall([-1212.6,-270],[-1212.6,-266])

// The occupied yards on the south bank leave a single narrow north-south
// passage. Keep the two turns at the old trees, then join the cross street.
lane('silk','从河街穿绣院，过灯笼门回横街',[-721,-312.4],[-713,-171],
  [-721,-309],[-722,-295.3],['court',-722,-291,2],[-722,-286],
  [-723,-286],['quilt',-723,-281,2],[-722,-286],[-718,-286],
  [-712.9,-286],['weft',-712.9,-290],[-718,-286],[-718,-280.63],['loft',-710,-280,3],
  [-718,-275],[-724.27,-275],
  ['lease',-723,-271,2],[-723,-262],['light',-723,-258,2],[-723,-253],
  [-718,-253],['wash',-711,-255,3],['supper',-718,-248,2],
  [-718,-243.5],[-716.64,-243.5],['hemp',-718,-239,2],[-718,-229],['bind',-718,-223,2],
  [-718,-218],[-718,-210],[-720,-209],1.24,[-720,-200],[-719.6,-196],[-719,-190],
  [-712.17,-190],1.76,['ledger',-713,-184,2],[-712.17,-176.3])
wall([-727.5,-286],[-727.5,-277],[-724,-277])
wall([-714,-274.5],[-707,-274.5])
wall([-727.4,-268],[-727.4,-259])
wall([-723,-245],[-723,-240])
wall([-721.5,-232],[-721.5,-227])
wall([-706.5,-188],[-706.5,-181])

// South of the cross street the back court turns east. The last gate
// meets the existing feeder from the north bank of the Bian.
lane('lodging','横街南过客舍，沿食巷出汴河北岸支路',[-713,-171],[-682.72,-128.78],
  [-713,-165.6],['keep',-713,-160,2],[-713,-154],['court',-713,-149,2],
  [-713,-143.5],[-723,-143.5],['cot',-726,-143.5,1],[-713,-143.5],
  [-704,-143.5],['supper',-700,-143.5,3],[-692,-144],
  [-692,-149],[-687,-149],['guest',-687,-157],[-692,-149],[-692,-144],['cook',-686.5,-144,3],
  [-693,-134.6],['steam',-699,-134,1],['tea',-687,-135.15,3],
  [-693,-130],[-682.72,-130],[-682.72,-129.6])
wall([-719.5,-163],[-719.5,-151])
wall([-730,-148.4],[-723,-148.4])
wall([-704,-149],[-695,-149])
wall([-680,-149],[-680,-139])

export function innerWestStreetsDaylight(field){
  for(const l of innerWestStreetsLots){
    const [c,s]=facing(l)
    for(const sign of [1,-1]){
      const row=sign>0?l.front:l.rear
      for(let i=0;i<row.length;i++)if('DCR'.includes(row[i])){
        const u=(l.posts[i]+l.posts[i+1])/2
        field.opening(...westPoint(l,u,sign*l.d/2),sign*c,sign*s,
          l.posts[i+1]-l.posts[i]-.28,-l.w/2-sign*u,l.w/2-sign*u)
      }
    }
  }
}

const plots=innerWestStreetsLots.map(({x,z,roof:{hw,hd},side})=>
  [x,z,(side%2?hd:hw)+.25,(side%2?hw:hd)+.25])
const edges=[...innerWestStreetsPaths,...innerWestStreetsWalls].map(([x,z,a,b,width=.68])=>
  [x,z,a-x,b-z,1/((x-a)**2+(z-b)**2),(width/2+.12)**2])
export function innerWestStreetsClearing(x,z){
  if(plots.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d))return true
  return edges.some(([a,b,u,v,k,r])=>{
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)*k))
    return (x-a-u*t)**2+(z-b-v*t)**2<r
  })
}
