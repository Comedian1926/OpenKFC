import {facing} from './bearing.js'
import {loomWards,loomWardWalk,loomWardWalks} from './loomWardPlan.js'

// Follow the cloth from the looms to the drying bays and tally desks,
// then visit the households behind the shops. Only join surveyed mouths
// on the same old lane. The longer four-lane walk stays in the highlights.
const chapters=[
  ['雪绫','从双机堂过短檐到灶前'],
  ['竹筘','看经线，访卧房与灶堂'],
  ['玉色','机杼旁的竹枕与灶台'],
  ['柳浪','穿机堂访井边两户'],
  ['罗纹','从织机到两户共灶'],
  ['涤丝','过织堂看灶间与租屋'],
  ['碧罗','前院看机，穿棚访后院'],
  ['鹅黄','访双租间，寻巷底短榻'],
  ['锦桥','登楼俯巷，穿井院看晒帛'],
  ['瑞云','楼上看机，楼下访两进人家'],
  ['夹缬','下楼看小灶，穿晒棚出街'],
  ['缫丝','登楼看经线，过织房点货'],
  ['水磨','楼上看布，井边过厢到货堂'],
  ['桃花','登楼穿货堂，续访双机','宛转'],
  ['靛池','登楼过灶，两院访四户'],
  ['织金','登楼后访两进租屋与共灶'],
  ['松筠','楼上楼下两处看机'],
  ['纱灯','下楼访织房，穿棚出街'],
  ['棠荫','楼前望巷，进院看两户生计'],
  ['扇面','从晾帛架经织房到双机堂'],
  ['寒衣','穿晒棚访两户看织机'],
  ['荷包','晒架下过短檐进机堂'],
  ['烟青','访晒棚与织堂之间的两户'],
  ['榆钱','晒棚与双机之间的两户'],
  ['槐井','从账案到两厢四户与织房'],
  ['青练','过货堂穿两院到晒架'],
  ['青蓑','看账册，访共灶后的短檐户'],
  ['皂角','从租屋过灶堂看后院晾帛'],
  ['红绡','看货入院，过灶访两户'],
  ['檀香','从账案过小灶到晒棚'],
  ['素绢','货堂后访两户与灶间'],
  ['红梅','过井边短檐看晒帛'],
  ['衣桁','从点货案到巷尾晾架'],
  ['竹影','穿货堂访晒棚前的短檐户'],
  ['机声','灶堂入织房，过棚看出货'],
  ['茶烟','访共灶两户与织房后账案'],
  ['麻缕','访两院四户，穿棚到货堂'],
  ['梭影','长巷逐户过两院到点货台'],
  ['双梭','过晒棚出货堂，转入织户','紫绫'],
  ['月白','从灶堂穿晒棚到双机堂','井绳'],
  ['南缣','看共灶旁三户人家'],
  ['锁边','从灶前短榻到晾帛架'],
  ['白苎','过灶看卧房与晾绢'],
  ['春衫','访灶后竹枕，穿晒棚出街'],
  ['双井','登楼穿两院，后作坊折返'],
  ['藤架','楼头望巷，绕访两厢与织房'],
  ['缂丝','循楼梯看机，过井探后作坊'],
  ['斜纹','登楼过灶，巷底访织房'],
  ['织席','楼下过小灶，访两户与后织房'],
  ['石榴','登楼望街，访短檐后织户'],
  ['平安','从楼上经线到内院织房'],
  ['扫花','井边访织户，折返穿晒棚'],
  ['绿绮','穿棚过灶，探后院织机'],
  ['海棠','晒棚里看前后两处织房'],
  ['风帘','晾架后访两户与两处织机'],
  ['通袖','从账案穿两进看织作'],
  ['香囊','货堂过晒棚，灶旁看织机'],
  ['桑阴','账案后穿两厢访织房'],
  ['花绢','过货堂看院中与巷底织机'],
  ['米汤','灶后探短榻与机房'],
  ['梧桐','过共灶穿棚到深院短榻'],
  ['野葛','访前院灶间与后院租屋']
]

// Local furnishing positions and pitch, +Z towards the door. Look down
// further for the low bed and stove than for the hanging cloth.
const views={
  warp:[2.81,-.35,-.15],shed:[2.6,.94,-.02],receiving:[-3.14,.24,-.21],
  hearth:[-2.85,-1.12,-.12],loft:[3.33,-.43,-.21],loom:[2.42,-.46,-.1],
  range:[-1.87,-.91,-.18],cot:[2.2,-1.18,-.27],chamber:[-1.97,-.63,-.38]
}
function lookAt(lot,[u,v,pitch]){
  const [c,s]=facing(lot)
  return [lot.x+c*u+s*v,lot.z-s*u+c*v,pitch]
}

function visit(ward){
  const {route,lots,through}=ward,[c,s]=facing(ward)
  const visits=ward.visits.map(v=>{
    const {room,junction,look,index}=v
    const stop={...v}
    if(v.use==='pair'){
      // The door axes are only .95 m from the partition. Step another
      // .32 m towards the bed, still clear of the recessed door jamb.
      stop.room=room.map((x,i)=>x+.16*(look[i]-x))
    }
    // The return uses the same surveyed points but omits the stair flight.
    // Visit the other bank on the way out, in decreasing lane distance.
    if(!through&&c*(room[0]-junction[0])-s*(room[1]-junction[1])<0){
      stop.index=route.lastIndexOf(route[index-1])
      stop.at=-v.at
    }
    return stop
  })
  const {path}=loomWardWalk({...ward,visits},ward.name,visits.map(v=>v.use))
  // Keep the original stair pitches and balcony. On the way back from
  // the balcony turn to the folded cloth instead of repeating the loom.
  if(ward.kind==='loft'){
    const [loom,balcony,cloth]=path.filter(p=>p[6])
    loom[6]=1.25
    balcony[6]=1.4
    cloth.splice(2,3,...lookAt(lots[0],[-1.83,2.12,-.15]))
  }
  const seen=new Set()
  for(const p of path){
    const [x,z]=p
    const lot=lots.find(l=>Math.hypot(l.x-x,l.z-z)<(l.use==='pair'?1.4:.01))
    if(!lot)continue
    if(lot.use==='pair'){
      p[4]=-.44
    }else if(!seen.has(lot)){
      p.splice(2,5,...lookAt(lot,views[lot.use]),0,1.1)
      seen.add(lot)
    }
  }
  return path
}

function chapter([first,title,next]){
  const ward=loomWards.find(w=>w.name===first+'巷')
  const path=visit(ward),id=ward.id+'/visit'
  if(!next)return {id,name:ward.name+'·'+title,courtId:ward.id,path}
  const other=loomWards.find(w=>w.name===next+'巷')
  path.at(-1).splice(2,2,...other.route[0])
  path.push(...visit(other))
  return {id,name:ward.name+'至'+other.name+'·'+title,courtIds:[ward.id,other.id],path}
}

export const loomVisits=[...loomWardWalks,...chapters.map(chapter)]
