import {district} from '../layout.js'
import {addressKey} from '../capital/trades.js'
import {rainbow,storehouses} from '../capital/bridgeMarket.js'

// Trades follow the displays in city.js and the replacements in song.js.
// A costume colour is not a trade, and a recycled skeleton is not an identity.
const counters=['果贩','饼师','布商','灯匠','果贩','陶商','茶商','食摊掌柜','瓷商','果贩',
  '果贩','果贩','布商','果贩','灯匠','杂货商','茶商','布商','茶商']
const chores=['染工','清扫人','花匠','篾匠']
const walkers=['脚夫','绣工','书坊伙计','货郎','茶坊伙计','更夫','织工','船工']
const surnames='沈孟宋顾许周赵苏陈张吴秦林方孙柳陶谢王石陆叶'
const given=['阿满','春生','长安','小禾','平安','阿喜','初晴','知秋','阿宁','青竹','安和','小棠','阿福','阿远','云生','阿锦','阿玉','小川','松年']
const nightTrades=/茶|酒|食|灯|饼|餅|客店|腳店/
export const opensLate=trade=>/灯|布|瓷|陶|綾|絹|書|紙|筆/.test(trade)
const pick=(list,n)=>list[n%list.length]
const houseTypes=new Set([0,1,2,3,4,5,6,14,15,20,21])

function residence(houses,anchor,seed){
  // Pick among the closest three addresses without retaining a streamed page.
  const nearest=[]
  for(const h of houses){
    const d=(h.x-anchor.x)**2+(h.z-anchor.z)**2
    if(nearest.length===3&&nearest[2].d<=d)continue
    nearest.push({h,d})
    nearest.sort((a,b)=>a.d-b.d)
    if(nearest.length>3)nearest.pop()
  }
  const {x,z,edgeOrigin,northOrigin}=nearest.length?pick(nearest,seed).h:anchor
  return {id:edgeOrigin?.key??northOrigin?.key??addressKey(x,z),x,z,ward:district(x,z)}
}

export function registry(structures,districts,lanePoint){
  const centre=structures.filter(h=>h.kind==='house')
  const pages=new WeakMap()
  const stalls=[]
  function housesAt(x,z){
    const lots=districts.at(x,z)
    if(!pages.has(lots))pages.set(lots,lots.filter(l=>houseTypes.has(l.type)&&!l.trade))
    return pages.get(lots)
  }
  function register(a,job,parent){
    if(parent){
      const {household,home,seed,id,name}=parent
      return {id:household+'/child',household,home,seed,name:name[0]+pick(['小七','阿宝','小豆','阿圆','小六'],seed),
        occupation:'孩童',companion:id,role:'孩童'}
    }
    const role=a.root.name.split('·')[0]
    const {route,point}=job??a
    const anchor=point??lanePoint(route,job?.phase??a.basePhase??a.phase)
    const family=a.child!=null
    const household=job?.key??a.localId??a.root.name
    const n=((anchor.edgeOrigin?.key??anchor.northOrigin?.key??addressKey(anchor.x,anchor.z))^(job?.id??0))>>>0
    const court=['禁卫','内侍','宫人'].includes(role)
    const ferry=!!job&&Math.hypot(anchor.x-rainbow.x,anchor.z-rainbow.z)<64
    let houses=centre
    if(court)houses=[] // The gate post doubles as the guard's quarters.
    else if(ferry)houses=[{x:rainbow.x+storehouses[0].x,z:rainbow.z+storehouses[0].z}]
    else if(job)houses=job.house?[job.house]:housesAt(anchor.x,anchor.z)
    const home=residence(houses,anchor,n>>>8)
    let occupation=court?role:a.root.name.split('·')[1]
    if(job?.delivery)occupation='客店脚夫'
    else if(job?.work)occupation=chores[job.work.id]
    else if(role==='摊主')occupation=!job?counters[a.index]:job.trade?job.trade+'掌柜':'桥市摊主'
    else if(role==='行人'||role==='顾客')occupation=pick(walkers,n)
    if(job?.occupation)occupation=job.occupation
    // A regular knows their own merchant even if another body takes the counter.
    let regularAt
    if(!job&&role==='摊主')stalls.push({household,point})
    if(role==='顾客'){
      if(job)regularAt='seller-'+job.id
      else regularAt=stalls.find(s=>Math.hypot(s.point.x-point.x,s.point.z-point.z)<2.3)?.household
    }
    return {id:household+'/adult',household,home,seed:n,name:pick(surnames,n>>>4)+pick(given,n>>>12),regularAt,
      occupation,role,court,ferry,outer:!!job,work:!!job?.work,market:district(anchor.x,anchor.z)==='州桥夜市',
      companion:family?household+'/child':null}
  }
  return register
}

// Existing daylight controls jump between four parts of a day. A returned
// household is represented by its address until the next outdoor shift.
export function routine(person,time,wet){
  const {role,seed,occupation,companion,court,market,work,outer,ferry}=person
  const night=time===3,dawn=time===0,dusk=time===2,rain=wet>=.7
  if(court)return role==='禁卫'?'值守':night?'在家':'当值'
  if(work)return '做工' // The workstation already passed onDuty.
  if(role==='摊主'){
    if((night||rain)&&!outer&&!(market&&nightTrades.test(occupation)))return '在家'
    if(dawn&&opensLate(occupation))return '在家'
    return night?'夜市营业':dawn?'开摊':dusk&&!nightTrades.test(occupation)?'收摊':'看摊'
  }
  if(companion)return night||rain?'在家':dusk?'归家':dawn?'赶早市':'结伴逛街'
  if(role==='顾客'){
    if(rain||night&&(!market||seed%2)||dawn&&seed%3)return '在家'
    return night?'逛夜市':'采买'
  }
  if(role==='行人'){
    if(night&&occupation==='更夫')return '巡夜'
    if(night||rain){
      if(!outer&&(!market||seed%3))return '在家'
      return night?'夜行':'赶路'
    }
    if(dawn&&!ferry&&seed%3&&!/脚夫|船工|货郎/.test(occupation))return '在家'
    return dawn?'赶早市':dusk?'收工赶路':occupation==='货郎'?'走街串巷':'赶路'
  }
  if(/医者/.test(occupation))return '出诊'
  if(/女侠/.test(occupation))return night?'夜行':'游街'
  if(night||rain||dawn&&/客|官员/.test(occupation)||dusk&&/稻农|渔夫/.test(occupation))return '在家'
  if(/渔民|渔夫/.test(occupation))return '赶鱼市'
  if(/稻农|农妇|村妇/.test(occupation))return '赶集'
  if(/僧人|祭司/.test(occupation))return '礼佛'
  return /客/.test(occupation)?'游街':'当差'
}

// Stay on the swept, collision-checked loop. Both family members approach
// the same exit on one lane clock, even on projected streets or bridges.
export function homeStop(route,phase,home,t,lanePoint){
  const length=2*(route[2]-route[1]+Math.PI*route[4])
  let best=Infinity,stop=0
  const samples=Math.ceil(length*2)
  for(let i=0;i<samples;i++){
    const point=lanePoint(route,i/samples)
    if(point.turning)continue
    const d=(point.x-home.x)**2+(point.z-home.z)**2
    if(d<best){best=d;stop=i/samples}
  }
  const lap=length/route[6]
  return t+((stop-phase-t/lap)%1+1)%1*lap
}
