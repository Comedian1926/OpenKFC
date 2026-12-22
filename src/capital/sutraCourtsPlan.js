import {facing,yawOf} from './bearing.js'
import {courtVisits} from './sutraCourtsVisits.js'

// Local inference from docs/rebuild/temple-sources.md. The original gate,
// eight-storey pagoda and hall stay on x=47 at z=-38,-56,-83 respectively.
// Neither the new bell loft nor the book tower represents a second pagoda.
// Width runs along the eave. +Z faces out. D passage, O open bay,
// W lattice, R rail, B plaster, C counter. Each upper row is a separate deck.
export const sutraCourtsLots=[],sutraCourtsPaths=[],sutraCourtsWalls=[]
function house(key,name,x,z,side,w,d,h,rise,hip,over,front,rear,goods,upper=[],frame='hall'){
  const rooms=goods.split(' '),levels=rooms.length,deck=rooms.map((_,i)=>.16+3.2*i)
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*.86,
    tint:frame==='bell'?0x556f69:levels>1?0x525e65:hip>.4?0x677470:0x796f65}
  if(!hip)Object.assign(roof,{local:true,lined:true,gable:'loft'})
  if(frame==='bell'||frame==='treasury')roof.bell=true
  const transverse=levels>1&&d<8
  const l={key,name,x,z,side,w,d,h,roof,rise,over,front,rear,upper,frame,rooms,deck,levels,
    yaw:yawOf({side}),prototype:'sutra-courts/'+key,id:'sutra-courts/'+key,
    use:key,bays:front.length,pitch:w/front.length,through:rear.includes('D'),transverse}
  sutraCourtsLots.push(l)
}

// The two narrow rear-stair lofts look into the existing tea and flower courts.
// Keep the cross aisle behind the tower open from the west tea shop to x=82.
house('west','塔西·焚香小楼',22.4,-46.48,1,6.29,6.18,7.48,2.77,.91,.63,'D','B','censer incense',['W'])
house('wash','塔西·净手穿亭',24.3,-64.37,1,3.28,8.74,4.18,2.26,.34,.5,'D','D','basin',[],'porch')
house('silk','殿前·绷绣西廊',37.5,-72.92,0,12.35,2.56,3.85,1.33,.25,.44,'RODOR','BWWWB','silk',[],'gallery')
house('east','山门东·散花长楼',75.18,-36.8,3,16.56,4.83,7.67,2.57,.68,.72,'RWDOC','BBWBB','lotus banners',['RRRRR'],'gallery')
house('shade','经市口·传帖穿廊',91.45,-82.8,1,4.1,8.5,3.86,1.77,.34,.6,'D','D','broadsides',[],'porch')
house('rubbing','经市南·拓碑作',107,-39.1,2,11.78,4.5,4.93,2.17,0,.61,'ODW','BDW','stele',[],'shed')

// The embankment walk ends at the screen court. Turn north to look
// down the old cross street, then enter the bell court across it.
house('veil','经市南·裁幡廊',147,-28.5,0,15.1,5.27,4.04,1.86,0,.68,'CODOW','WWDWB','bolts',[],'shed')
house('drum','经市南·鼓吹门楼',164.45,-32,0,12.15,5.53,8.23,3.13,.8,.81,'RDO','BWW','chimes drum',['RRR'],'gallery')
house('water','东夹巷·供茶轩',184.1,-32,1,8.02,4.51,4.2,2.03,.86,.65,'ODO','RWR','tea')
house('incense','东夹巷·香药长行',187.5,-54.1,1,14.96,3.85,3.78,1.64,.13,.57,'CODOC','WWDWW','drawers',[],'gallery')
house('bell','东院·悬钟阁',206,-51,3,9.5,9.5,11.65,4.13,1,.86,'RDR','WDW','stone bowls bell',['WRR','RRR'],'bell')

// Across the two existing rows of shops on z=-114. The long sutra
// workshop opens south opposite the book sellers. No extra street gates
// on the old road. A second court turns through the short inner gate.
house('print','北经巷·刊版楼',153.5,-104.5,2,11.95,5.43,7.51,2.54,0,.66,'CDW','BWB','block press',['WRW'],'shed')
house('thread','北经巷·缀帙小阁',171.85,-103.4,2,6.04,8.29,7.27,2.55,.58,.66,'D','B','case sewing',['R'])
house('air','北经巷·七间曝经长屋',158,-124,0,22.07,5.76,5.47,2.63,.42,.83,'RWWDOWR','BWWDWWB','scrolls',[],'drying')
house('lecture','东横街·讲经楼',186.46,-131,1,14.37,5.25,7.84,2.83,.52,.72,'WODOW','WBBBW','lectern sutra',['WRRRW'])
house('paper','东横街·抄纸水作',186.65,-151,1,18.35,5.38,4.39,2.34,0,.67,'OODWC','BWDWB','vat',[],'shed')
house('receipt','藏院·收经仪门',210,-123,0,11.5,4.21,4.62,2.07,.67,.76,'WDR','RDW','tally',[],'gate')
house('treasury','藏院·轮藏大阁',210,-133.65,0,15.25,8.86,12.22,4.19,.81,.86,'WRDRW','BWDWB',
  'wheel library map',['WWRWW','RRRRR'],'treasury')

export function courtPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
// Flights in shallow ranges run parallel to the ridge. Both orientations
// keep the stair head, centre and lower landing on the same open circuit.
export function courtFlight(l){
  const {transverse,w,d}=l
  const offset=(transverse?d:w)/2-1.19
  const at=(u,v)=>transverse?[v,-u]:[u,v]
  const short=transverse&&w<8,half=short?1.96:2.4,landing=short?2.55:3.27
  return {at,offset,half,width:1.63,route:[at(0,landing),at(offset,landing),at(offset,-landing),at(0,-landing)]}
}
export function courtDisplay(l,i){
  const kind=l.rooms[i]
  const x=l.transverse?-l.w*.235:-Math.min(l.w/2-.61,l.w*.287)
  const z=l.transverse?l.d/2-.87:0
  const height={bolts:.845,scrolls:.77,tally:.814,bell:1.66,drum:1.57,stone:1.1,stele:1.35,silk:1.28,banners:1.43,drawers:1.23,
    wheel:1.54,library:1.41,map:1.43,vat:.75,basin:.78,broadsides:1.21,chimes:1.42,press:1.2}[kind]??.9
  return {kind,x,z,height}
}

function pave(id,width,...points){
  for(let i=1;i<points.length;i++){
    const line=[...points[i-1],...points[i],width]
    line.id='sutra-courts/path/'+id+'/'+i
    sutraCourtsPaths.push(line)
  }
}
for(const l of sutraCourtsLots){
  const {key,d,pitch,through}=l
  for(const s of through?[1,-1]:[1]){
    const reach={silk:1.91,west:5.2,wash:s<0?5.76:6.55,east:5.4,shade:s<0?5.75:5.95,rubbing:3.26,veil:3.78,
      drum:4.94,water:4.24,incense:3.25,bell:5.87,print:4.28,thread:5.38,air:3.95,lecture:4.14,
      paper:3.95,receipt:s<0?4.35:3.46,treasury:s<0?5.35:6.3}[key]
    pave(key+'/'+s,Math.min(pitch-.81,2.15),courtPoint(l,0,s*(d/2+.24)),courtPoint(l,0,s*reach))
  }
}
pave('tea',1.65,[27.6,-46.48],[30,-46.48],[30,-47.2],[37,-47.2])
pave('tower',1.77,[30.85,-64.37],[35.85,-64.37])
pave('alms',1.61,[69.78,-36.8],[69.78,-41.2],[66,-41.2])
pave('press',.9,[107,-42.36],[110.98,-42.36],[110.98,-51.72])
pave('river',1.23,[147,-24.72],[155,-24.72])
pave('turn',1.5,[164.45,-27.06],[168,-27.06],[168,-26.43],[188.34,-26.43],[188.34,-32])
pave('cup',1.85,[188.34,-32],[188.34,-36.5])
pave('bell',1.25,[190.75,-54.1],[190.75,-46])
pave('vessels',1.22,[200.13,-51],[200.13,-44.8],[201,-44.8])
pave('leaves',1.28,[153.5,-108.78],[171.85,-108.78])
pave('sutra',1.39,[158,-120.05],[171.7,-120.05])
pave('class',1.25,[190.6,-151],[190.6,-131],[190.6,-121])
pave('north',1.65,[210,-127.35],[200.65,-127.35],[200.65,-120])
pave('treasury',1.61,[210,-127.35],[219.05,-127.35],[219.05,-133.65])

function wall(id,x,z,a,b,h,pierced=true){
  const line=[x,z,a,b]
  Object.assign(line,{id:'sutra-courts/wall/'+id,side:x===a?1:0,h,pierced})
  sutraCourtsWalls.push(line)
}
wall('tea',19.9,-37.55,25.1,-37.55,2.08)
wall('bank',139,-33.18,143.89,-33.18,1.82,false)
wall('bell',199.65,-56.25,199.65,-52.85,2.32)
wall('bell-back',208.4,-44.76,212.7,-44.76,1.84,false)
wall('gate-west',201.8,-125.69,202.9,-125.69,2.04,false)
wall('gate-east',217.1,-125.69,220.1,-125.69,2.04)
wall('archive',220.45,-135.45,220.45,-128.25,2.37)

export function sutraCourtsDaylight(field){
  for(const l of sutraCourtsLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1]){
      field.opening(...courtPoint(l,0,t*l.d/2),t*c,t*s,l.pitch-.4,-l.w/2,l.w/2)
    }
  }
}
const clear=sutraCourtsLots.map(l=>[l.x,l.z,(l.side%2?l.roof.hd:l.roof.hw)+.45,(l.side%2?l.roof.hw:l.roof.hd)+.45])
for(const [x,z,a,b,width=.56] of [...sutraCourtsPaths,...sutraCourtsWalls]){
  clear.push([(x+a)/2,(z+b)/2,(Math.abs(x-a)+width)/2+.38,(Math.abs(z-b)+width)/2+.38])
}
export function sutraCourtsClearing(x,z){
  if(x<15||x>225||z< -165||z> -20)return false
  return clear.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}
export const sutraCourtsWalks=courtVisits(sutraCourtsLots,courtPoint,courtFlight,courtDisplay)
