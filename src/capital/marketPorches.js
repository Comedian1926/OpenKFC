import {districtDaylight} from './districtCourts.js'
import {northQuayPrototypes} from './northQuayPlan.js'
import {eastPalaceDaylight} from './eastPalacePlan.js'
import {ceremonyLots} from './ceremonyPlan.js'
import {northWardLots,northWardScreens} from './northWardPlan.js'
import {rainbowWardDaylight} from './rainbowWardPlan.js'
import {lectureLots} from './lecturePlan.js'
import {washeGalleryDaylight} from './washeGalleryPlan.js'
import {washeLots} from './washePlan.js'
import {wardCourtLots,wardScreens} from './wardCourtPlan.js'
import {householdRangeDaylight} from './householdRangePlan.js'
import {householdRooms} from './householdPlan.js'
import {westCourtLots} from './westCourtPlan.js'
import {courtOffset} from './scale.js'
import {eastWharfLots} from './eastWharf.js'
import {physicLots} from './physicPlan.js'
import {southFairLots} from './southFair.js'
import {meshWriter} from '../architecture/mesh.js'
import {place} from '../craft.js'
import {wares} from './wares.js'
import {addressKey} from './trades.js'
import {quayHalls,rainbow} from './bridgeMarket.js'
import {crossMarkets} from './crossMarkets.js'

// Heights and door centres follow the different timber frames. A fruit stand
// occupies the left two bays. The cart passage in a hostel is one bay wide.
const trades={
  hoist:['糧斛'],store:['糧斛','米行'],tea:['茶坊','素茶'],cloth:['綾羅','花絹'],inn:['酒肆','腳店'],
  fruit:['花果','果子行'],cook:['蒸餅','湯餅'],dye:['花絹','綾羅'],hostel:['客店','邸店'],
  exchange:['邸店'],books:['書畫','筆墨'],banquet:['酒肆']
}
export function porchPlan(lot,origin){
  const {w,d,eave,use}=lot,x=lot.x+(origin?.x??0),z=lot.z+(origin?.z??0)
  const dir=lot.dir??-Math.sign(lot.z),key=addressKey(x,z)
  const five=['inn','store','hostel','exchange','banquet'].includes(use)
  const pitch=use==='hoist'?3:(w-.32)/(five?5:3)
  const u=use==='fruit'?pitch:0,b=d/2-.16
  const front=use==='stage'?0:use==='shed'||use==='exchange'?w-.6:pitch-.26
  const back=use==='hoist'?2.69:use==='books'?(w-.32)*.26:use==='hostel'?1.97:
    use==='cook'?pitch-.21:['shed','fruit','exchange'].includes(use)?w-.6:0
  const names=trades[use],trade=names?.[(key>>>9)%names.length]
  return {id:lot.id,x,z,dir,key,pitch,u,b,w,use,eave,front,back,trade}
}

export const marketPorches=[
  ...quayHalls.map(o=>porchPlan(o,rainbow)),
  ...eastWharfLots.map(o=>porchPlan(o)),
  ...crossMarkets.flatMap(row=>row.lots.map(o=>porchPlan(o)))
]

export function lightPorch(field,{x,z,w,b,front,back,dir,u}){
  if(front)field.opening(x+dir*u,z+dir*b,dir,0,front,-w/2-u,w/2-u)
  if(back)field.opening(x,z-dir*b,-dir,0,back,-w/2,w/2)
}

const oak=0x543324,black=0x3c271f,red=0x8a412e,brass=0xc79b59
function tradeBoard(m,art,plan){
  const {use,trade,eave,pitch,b,u,key}=plan
  const [,style]=wares[trade]
  // The wine loft already has a backing and three square tablets.
  if(use==='inn'){
    for(const [j,ch] of [...trade].reverse().entries())
      m.panel('plaque',(j-.5)*.86,3.34,b+1.01,.67,.51,0xffffff,art.label(ch,style))
    return
  }
  const loft=use==='hostel'||use==='banquet'
  const height=loft?.55:use==='store'?.67:eave<4?.46:.61
  const y=use==='hoist'?3.59:loft?3.64:Math.min(4.21,eave-(eave<4?.406:.62))
  const z=b+(loft?(use==='banquet'?1.41:.86):.52)
  const w=Math.min(pitch-.39,trade.length===3?2.58:2.24)
  const edge=use==='tea'||use==='books'?0x40544a:use==='cloth'?red:oak
  const split=trade.length===2&&(key&3)===0&&!loft
  const rail=y+height/2+.067
  for(const s of [-1,1]){
    const a=u+s*w*.368
    m.box(a,rail,(z+b)/2,.09,.094,z-b+.12,oak)
    if(!loft&&use!=='hoist'&&rail<eave-.25)m.box(a,(rail+eave-.2)/2,b+.09,.104,eave-.2-rail,.149,oak)
    m.box(a,y,z-.059,.083,height,.096,black)
  }
  m.box(u,rail,z,w+.28,.092,.175,edge)
  if(split){
    for(const [i,letter] of [...trade].reverse().entries()){
      const a=u+(i-.5)*w*.57
      m.box(a,y,z,w*.41,height+.079,.103,edge)
      m.panel('plaque',a,y,z+.054,w*.375,height,0xffffff,art.label(letter,style))
      m.box(a,y-height*.5-.069,z,w*.455,.071,.128,brass)
    }
  }else{
    m.box(u,y,z,w+.134,height+.09,.115,black)
    m.panel('plaque',u,y,z+.06,w,height,0xffffff,art.label(trade,style))
    for(const s of [-1,1])m.box(u+s*(w*.5+.039),y,z+.035,.058,height+.12,.073,edge)
    m.box(u,y-height*.5-.065,z,w+.204,.082,.13,edge)
  }
}

// Use the same clipping rule for the four rotated clinic wings and for
// offset workshop bays. A twin shed has an open strip down the middle.
export function courtDaylight(field){
  eastPalaceDaylight(field)
  for(const {x,z,w,d,dir,use,door} of southFairLots){
    if(use==='stands')continue
    const width=use==='wheel'?8.68:(w-.4)/(use==='paint'?4:3)-.23
    for(const side of [-1,1]){
      const shift=door*side
      field.opening(x+dir*door,z+dir*side*(d/2-.2),side*dir,0,width,-w/2-shift,w/2-shift)
    }
  }
  districtDaylight(field)
  rainbowWardDaylight(field)
  for(const lot of [...householdRooms,...wardCourtLots,...northWardLots]){
    if(householdRangeDaylight(field,lot))continue
    const {x,z,w,d,side,bays,use}=lot
    const c=[1,0,-1,0][side],s=[0,1,0,-1][side],screen=wardScreens[use]??northWardScreens[use]
    const setback=screen?.setback??(use==='range'?0:use==='loft'?1.41:.79)
    const width=screen?screen.half*2-.23:use==='range'?w-.25:w/bays-.23
    const v=d/2-setback
    field.opening(x+s*v,z+c*v,c,s,width,-w/2,w/2)
    if(use==='teaHall'||screen?.through)field.opening(x-s*v,z-c*v,-c,-s,width,-w/2,w/2)
  }
  for(const {x,z,w,d,side,bays,use} of ceremonyLots){
    // The petition desks sit behind a recessed screen, unlike the two
    // open rank galleries and the east-west horseways below each deck.
    if(use==='call'){
      for(const s of [-1,1])field.opening(x+s*w/2,z+courtOffset,0,s,d-.72,-d/2,d/2)
    }else if(use==='ranks'){
      for(const c of [-1,1])field.opening(x,z+courtOffset+c*d/2,c,0,w/bays-.45,-w/2,w/2)
    }else{
      const s=side===1?1:-1
      field.opening(x+s*1.56,z+courtOffset,0,s,w/bays-.22,-w/2,w/2)
    }
  }
  for(const {x,z,w,d,side,bays,use} of westCourtLots){
    const c=[1,0,-1,0][side],s=[0,1,0,-1][side],v=d/2-(side%2?1.18:0)
    const width=use==='archive'?w-12:w/bays-.25
    field.opening(x+s*v,z+courtOffset+c*v,c,s,width,-w/2,w/2)
    if(use==='gate')field.opening(x-s*v,z+courtOffset-c*v,-c,-s,width,-w/2,w/2)
  }
  for(const {x,z,w,d,side,use,bays} of lectureLots){
    const c=[1,0,-1,0][side],s=[0,1,0,-1][side]
    const open=use==='sighting'||use==='lending'
    const pitch=w/bays,wide=open||use==='notices'||use==='register'
    const width=(wide?w:use==='gallery'?3*pitch:pitch)-.39
    field.opening(x+s*d/2,z+c*d/2,c,s,width,-w/2,w/2)
    if(open||use==='gallery'||use==='register')
      field.opening(x-s*d/2,z-c*d/2,-c,-s,(open?w:pitch)-.39,-w/2,w/2)
  }
  for(const lot of washeLots){
    if(washeGalleryDaylight(field,lot))continue
    const {x,z,w,d,side,use}=lot
    const c=[1,0,-1,0][side],s=[0,1,0,-1][side],v=d/2-.2
    const gap=(dir,u,width)=>field.opening(x+dir*s*v+c*u,z+dir*c*v-s*u,
      dir*c,dir*s,width,-w/2-dir*u,w/2-dir*u)
    if(use==='robes'){
      for(const t of [-1,1])for(const dir of [-1,1])gap(dir,t*4.73,2.73)
    }else{
      gap(1,0,use==='entry'?3.92:use==='dance'?10.71:w-.68)
      if(use==='tea'||use==='entry'||use==='rake')gap(-1,0,use==='tea'?2:use==='entry'?3.91:2.55)
    }
  }
  for(const {x,z,w,d,side,bays,use} of physicLots){
    const c=[1,0,-1,0][side],s=[0,1,0,-1][side]
    const through=['clinic','reception','drying'].includes(use)
    const width=['drying','rest','decoction'].includes(use)?w-.5:w/bays-.42
    field.opening(x+s*d/2,z+c*d/2,c,s,width,-w/2,w/2)
    if(through)field.opening(x-s*d/2,z-c*d/2,-c,-s,width,-w/2,w/2)
  }
}

export function dressMarketPorches(detail,art,field,plans=marketPorches){
  courtDaylight(field)
  for(const plan of plans){
    lightPorch(field,plan)
    if(northQuayPrototypes[plan.id]==='market/hopperStore'){
      const {x,z,b,front,w,dir}=plan
      // The grain-room door is set back behind a transverse open porch.
      field.opening(x,z+dir*(b-3.48),dir,0,front,-w/2,w/2)
      for(const s of [-1,1])field.opening(x+s*(w/2-.16),z+dir*(b-1.74),0,s,3.12,-1.74,1.74)
    }
    if(!plan.trade)continue
    const m=meshWriter(art)
    tradeBoard(m,art,plan)
    const board=m.finish('铺额·'+plan.id)
    place(detail,board,plan.x,0,plan.z,plan.dir===1?0:Math.PI)
  }
}
