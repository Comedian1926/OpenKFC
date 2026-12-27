import {fitStreetProps} from './rowProps.js'
import {fittedPage} from './fittedProfiles.js'
import {fitEdgeHomes} from './edgeHomes.js'
import {turnNorthYard} from './northYard.js'
import {yardContacts} from './southwestYards.js'
import {fitHomeCourts,homeCourt} from './homeCourts.js'
import {fitShopWorkyards} from './shopWorkyards.js'
import {fitCottagePlots} from './cottagePlots.js'
import {transplant} from './jinmingPlan.js'
import {byIrrigation} from './irrigationPlan.js'
import {scarpTrees} from './scarp.js'
import {quayConflict,rainbow} from './bridgeMarket.js'
import {lakeCourt} from './lakeCourt.js'
import {guardPosts} from './fengqiu.js'
import {avenueApproach,southRow,xunApproach} from './avenueApproach.js'
import {northShade} from './streetScholars.js'
import {chenPitches} from './chenApproach.js'
import {eastApproach} from './eastApproach.js'
import {westApproach} from './westApproach.js'
import {plotBarriers} from './lineIndex.js'
import {frontageHeight} from './joinery.js'
import {gardenPages} from './gardenPlan.js'
import {localFronts,nearbyRoads,courses,flare} from './course.js'
import {avenueLots,laneLots} from './frontageLots.js'
import {waterfrontRow} from './towpaths.js'
import {extents,overlaps} from './bearing.js'
import {courtClearAt} from './courtPlan.js'
import {courtside,serviceWings} from './courtside.js'
import {stoopPlan} from './stoopPlan.js'
import {neighbourhood,localPlan,occupiedLane,terraces,savedWalk} from './alleys.js'
import {kerbPlan} from './kerbPlan.js'
import {roofAt,halfDepth,halfWidth} from './roofPlan.js'
import {deepenCourts} from './innerCourts.js'
import {furnishYards,finishYards} from './yardPlan.js'
// Place the front row against the street edge, then reserve entire family
// courts. All footprints, including the eaves, stay on their own 144 m page.
import {shopTypes,shopTrade} from './trades.js'
import {courtOffset} from './scale.js'
import {rng} from '../craft.js'
import {houseRoof} from '../architecture/rooflines.js'
import {circuit,palace,contains,distance,parcelWater as nearWater,portals} from './plan.js'
// Surveyed back-to-wall households. The old return wall or drying screen
// crosses the outer doorstep. Open the opposite facade on the same footprint
// after all the seeded neighbours are final. Coordinates are in centimetres.
const backEntries=new Set([
  '49645/-484405','-219104/-461336','-155046/-461863','169924/-432553','-188051/-404290',
  '-285739/-390908','-155357/-389896','-219404/-374951','122323/-387842','-307620/-373183',
  '199854/-360482','213625/-304034','-127186/-291418','-101810/-297569','-10194/-283840',
  '-25495/-223867','-204078/-212879','219215/-194796','-251805/-177642','231279/-119591',
  '-31235/-89733','135696/-56898','-248627/47129','188137/55683','237181/53222',
  '-82997/64299','268941/83374','107381/101769','-40356/126657','-265724/170094',
  '249464/204454','109663/253499','249178/286499'
])
export const span=144
// Width, depth, floors. Entries 12 and 13 are capped courtyard walls.
export const forms=[[10,8,1],[13,8,2],[9,7,1],[14,10,1],[12,9,2],[8,6,1],[16,10,1],
  [10,6,1],[12,8,2],[9,7,2],[16,10,3],[12,6,1],[9,.42,0],[9,.42,0],[6.8,5.4,1],[7.5,5.8,2],
  // Narrow counter, upper shop, kitchen, storehouse, two-storey dwelling,
  // deep side wing, corner inn and open-front workshop. Keep the original
  // indices stable for the addresses in the hand-set walks.
  [7.6,5.6,1],[9.6,6.4,2],[6.2,5.2,1],[11.4,6.2,1],
  [9.4,6.3,2],[7.2,7.7,1],[11.8,8.2,3],[8.8,5.8,1],
  [3.2,.32,0],[3.6,.44,0],[4.15,1.45,0]]
export const screenHeight=[1.24,1.955,2.38]
export const roofs=forms.map(([w,d,f],i)=>{
  if(!f)return null
  const roof=houseRoof(w,d,f,i%3)
  roof.hw=w*halfWidth/12
  roof.hd=d*halfDepth/8
  roof.rise=i===10?3.75:i===6||i===8?3.03:d*.276
  return roof
})
const pick=(r,values)=>values[Math.floor(r()*values.length)]
const core=(x,z)=>Math.abs(x)<367&&z> -388&&z<270
const reserved=(x,z)=>Math.abs(x)<83&&z>courtOffset-225&&z<courtOffset-78
export function pageLots(i,j){
  const random=rng(Math.imul(i,73856093)^Math.imul(j,19349663)^85423)
  const cx=i*span+72,cz=j*span+72
  const local=plotBarriers(cx,cz).filter(l=>distance(cx,cz,l)<130)
  const lanes=nearbyRoads(cx,cz).filter(l=>distance(cx,cz,l)<128)
  for(const l of lanes){
    const [x,z,u,v,w]=l
    local.push([x,z,u,v,w/2+1.1,courses.get(l)])
  }
  const gates=portals.filter(p=>Math.abs(p.x-cx)<121&&Math.abs(p.z-cz)<121)
  const mode=neighbourhood(i,j),{local:paths,frame,links}=localPlan(i,j)
  const {axis,bank}=frame
  const setbacks=links.map(l=>({...l,w:l.w+l.width/2+.25,d:l.d+l.width/2+.25}))
  const measured=(x,z)=>axis?frame.world(x,z):[x,z]
  const reservations=[],gardens=gardenPages(i,j)
  // Reserve the two north-ward walk entrances in the same frame as the lots.
  const entry=i===-9&&(j===-16||j===-21)?frame.local(...(j===-16?[-1280,-2300]:[-1232,-2945])):null
  if(entry)reservations.push({x:entry[0],z:entry[1],w:1.5,d:1.5})
  const occupied=(x,z,w,d)=>reservations.some(o=>Math.abs(x-o.x)<o.w+w&&Math.abs(z-o.z)<o.d+d)
  function site(x,z,w,d,margin=0,fixture=false,approach=false,gateTree=false){
    if(!frame.inside(x,z,w,d,margin)||reservations.length&&occupied(x,z,w+margin,d+margin))return false
    const [a,b]=measured(x,z)
    if(setbacks.some(l=>overlaps(l,{x:a,z:b,w:w+margin,d:d+margin,axis})))return false
    if(nearWater(a,b)||(!approach&&core(a,b))||reserved(a,b))return false
    const [u,v]=extents(w,d,axis)
    if(lakeCourt(a,b,u+margin,v+margin))return false
    return !gates.some(p=>Math.abs(p.x-a)<(gateTree?10:21)+u&&Math.abs(p.z-b)<21+v)&&
      !local.some(l=>{
        const gap=distance(a,b,l),info=l[5]
        const limit=l[4]+Math.max(w,d,u,v)+margin-(fixture&&info?1.1:0)
        if(gap<limit)return true
        if(gap>=limit+3.2||!info?.street.openings.length)return false
        const dx=(l[2]-l[0])/info.len,dz=(l[3]-l[1])/info.len
        const t=(a-l[0])*dx+(b-l[1])*dz
        const side=Math.sign((b-l[1])*dx-(a-l[0])*dz)
        return gap<limit+flare(info,t,side)
      })
  }
  const lots=[],yards=[],vendors=[]
  const busy=random()>.24
  function add(x,z,type,side,group='lane',specialty){
    const swap=side%2,tree=type<0
    const [px,pz]=measured(x,z)
    if(group==='mews'&&contains(palace,px,pz))return false
    if(group==='service'&&(!contains(circuit,px,pz)||contains(palace,px,pz)))return false
    const [a,b]=tree?[.56,.56]:forms[type]
    const w=(swap?b:a)/2,d=(swap?a:b)/2
    const base=roofs[type],pad=tree?1.7:base?1.09:.27
    const u=w+pad,v=d+pad
    if(paths.length&&occupiedLane(paths,x,z,u,v)||!site(x,z,u,v,0,false,group==='westApproach'||group==='eastApproach'||group==='avenue',tree&&group==='chenTree'))return false
    if(bank&&group!=='infill'&&!contains(circuit,px,pz))return false
    if(bank&&shopTypes.has(type)&&!frame.inside(x,z,w,d,2.56))return false
    if(lots.some(p=>Math.abs(x-p.x)<u+p.w+p.pad&&Math.abs(z-p.z)<v+p.d+p.pad))return false
    if(yards.some(p=>Math.abs(x-p.x)<p.w+u&&Math.abs(z-p.z)<p.d+v))return false
    // The hanging sample can reach 2.37 m past the wall. It may occupy
    // either end of the lintel once the position of the stall is known.
    if((type===12||type===13)&&lots.some(p=>{
      if(!p.trade)return false
      const sign=p.side<2?1:-1
      return p.side%2
        ?Math.abs(z-p.z)<d+p.d*.73&&Math.abs(x-p.x-sign*(p.w+2.04))<w+.36
        :Math.abs(x-p.x)<w+p.w*.73&&Math.abs(z-p.z-sign*(p.d+2.04))<d+.36
    }))return false
    // A projecting hood can block a mounted rider even when both ground
    // footprints clear the entrance. Use the same hood as the walk probe.
    if(base)for(const {throat:p} of gardens){
      if(Math.abs(p.x-px)>14||Math.abs(p.z-pz)>14)continue
      if(frontageHeight({type,side,x:px,z:pz,axis},forms,p.x,p.z,2.67,.48))return false
    }
    const trade=specialty??(shopTypes.has(type)?shopTrade(px,pz,vendors):null)
    if(trade)vendors.push({x:px,z:pz,trade})
    const roof=base?roofAt(base,type,px,pz):null
    lots.push({type,x,z,side,w,d,pad,group,trade,roof:roof?{...roof,side:!!swap}:null,
      h:tree?4:roof?roof.eave+roof.rise:screenHeight[type-24]??2.52,min:0})
    return true
  }
  for(const g of gardens){
    for(const [x,z] of g.trees)add(x,z,-1,0,'gardenTree')
    reservations.push(g.plot)
    yards.push(g.plot)
  }
  // Two metres wide. Reserve the last three metres outside the wall
  // as well as the entire approach to the principal hall.
  // Keep the last half-metre of the inner passage clear when an adjacent
  // plot changes use. Match the path probe measured from the actual gate.
  const reach=reservations.length?6.5:7
  const blockedGate=(x,z,c,s)=>occupied(x+reach*s,z+reach*c,s?9:6,s?6:9)||lots.some(o=>Math.abs(x+reach*s-o.x)<o.w+1+9*Math.abs(s)&&
    Math.abs(z+reach*c-o.z)<o.d+1+9*Math.abs(c))
  if(bank)waterfrontRow(paths,forms,random,add)
  const preserve=savedWalk(i,j)
  const row=mode==='front'&&!preserve||mode==='fixed'&&!axis&&!bank&&!links.length&&!preserve
    &&(Math.abs(cx)>476||cz>395||cz< -489)&&(Math.abs(cx)>423||cz> -1267||cz< -2200)
    &&contains(circuit,cx,cz)
  const fronts=row?localFronts(lanes,frame):[]
  if(row)avenueLots(i,j,fronts,forms,add,lots,yards,frame)
  const localStreet=mode==='lanes'&&!preserve
  if(localStreet)laneLots(i,j,paths,forms,add,lots,yards)
  // Work along each kerb; a gap every few bays opens a cross alley.
  for(const [x,z,a,b,width] of axis||row?[]:lanes){
    const vertical=x===a
    if(!vertical&&z!==b)continue
    const center=vertical?cz:cx
    for(const s of [-1,1]){
      let t=Math.max(center-71,Math.min(vertical?z:x,vertical?b:a))+random()*3
      const end=Math.min(center+71,Math.max(vertical?z:x,vertical?b:a))
      const side=vertical?(s<0?1:3):(s<0?0:2)
      let run=0
      while(t+9<end){
        const type=pick(random,[7,8,9,7,11,8,2,9,10]),[w,d]=forms[type]
        const k=t+w/2+1.2,off=s*(width/2+Math.max(w,d)/2+2.55+random()*1.5)
        const px=vertical?x+off:k,pz=vertical?k:z+off
        if(contains(circuit,px,pz)&&!contains(palace,px,pz)){
          if(add(px,pz,type,side,'street'))run++
        }
        t+=w+2.55+random()*1.35
        if(run>=3&&random()<.55){t+=5+random()*4;run=0}
      }
    }
  }
  // Local +Z faces the entrance. A pair of short walls leaves a 3 m passage.
  const count=paths.length?63:16
  for(let k=0;k<count;k++){
    const gridRow=k>>2,col=k%4
    let x,z,face
    if(paths.length){
      // Front doors on either side of the same lane. Leave the dogleg
      // open and place the principal hall behind the entrance.
      const l=paths[k%paths.length],sign=l.land??(random()<.5?1:-1)
      const t=(random()*2-1)*(l.w+l.d)
      const step=sign*(16.5+random()*3.5)
      x=l.x+(l.w?t:step)
      z=l.z+(l.w?step:t)
      face=l.w?(sign<0?0:2):(sign<0?1:3)
    }else{
      const jitter=mode==='front'?11:3
      x=i*span+18+col*36+(random()-.5)*jitter
      z=j*span+18+gridRow*36+(random()-.5)*jitter
    }
    const [px,pz]=measured(x,z)
    if(core(px,pz)||reserved(px,pz))continue
    const royal=contains(palace,px,pz),city=contains(circuit,px,pz)
    const garden=royal&&(z<courtOffset-596||Math.abs(x)>218)
    if(garden||royal&&(Math.abs(x)<23||Math.abs(z-courtOffset+151)<27))continue
    if(random()>(royal?1:city?(busy?.94:.7):.012))continue
    let side=0,best=95
    for(const l of lanes){
      const gap=distance(px,pz,l)
      if(gap<best){
        best=gap
        const [a,b,u,v]=l
        const vertical=Math.abs(u-a)<Math.abs(v-b)
        side=vertical?(px<a+(u-a)*(pz-b)/(v-b)?1:3):(pz<b+(v-b)*(px-a)/(u-a)?0:2)
      }
    }
    if(face!==undefined)side=face
    if(royal)side=Math.abs(x)>144?(x<0?1:3):0
    const c=[1,0,-1,0][side],s=[0,1,0,-1][side]
    const put=(u,v,type,turn=0)=>add(x+c*u+s*v,z-s*u+c*v,type,(side+turn)%4,'court')
    const main=royal?6:pick(random,[0,1,3,4,4,3,10])
    if(!put(0,-9,main))continue
    const wing=()=>royal?2:row||localStreet?pick(random,[5,14,15,18,21,2,18,20]):(axis||bank)?pick(random,[14,5,2,5,15]):5
    const left=put(-11,4,wing(),1)
    const right=(royal||!left||random()>.32)&&put(11,4,wing(),3)
    if(paths.length&&!left&&!right){lots.pop();continue}
    if(left||right){
      // Preserve the full two-metre path from outside the lintel to the
      // front steps. A kitchen behind a neighbouring shop can intrude.
      const clear=!blockedGate(x,z,c,s)
      if((royal||paths.length||random()>.24)&&clear){
        const start=lots.length
        if(!put(-6,13,royal?13:12)||!put(6,13,royal?13:12))lots.length=start
        else lots[start].yardMain=main
      }
      if(random()>.33)put(left?-4:4,4,-1)
      yards.push({x:x+reach*s,z:z+reach*c,w:s?9:6,d:s?6:9})
    }
  }
  if(paths.length)terraces(paths,forms,random,add)
  // Fit a second depth of enclosed family yards into residual ground.
  // Commit the hall, passage, wing and both jamb walls as one transaction.
  if(mode!=='fixed'||bank){
    const r=rng(Math.imul(i,32749)^Math.imul(j,65537)^0x41ed)
    for(let k=0;k<196;k++){
      const x=cx+(r()-.5)*115,z=cz+(r()-.5)*115
      if(lots.some(o=>Math.abs(o.x-x)<o.w+6&&Math.abs(o.z-z)<o.d+6))continue
      const side=Math.floor(r()*4),c=[1,0,-1,0][side],s=[0,1,0,-1][side]
      const put=(u,v,type,turn=0)=>add(x+c*u+s*v,z-s*u+c*v,type,(side+turn)%4,'court')
      const main=pick(r,[0,1,3,4,0,3]),before=lots.length
      if(!put(0,-9,main))continue
      const wing=()=>row||localStreet?pick(r,[2,5,14,15,18,18,21]):axis?pick(r,[5,2,14,15,5]):5
      const left=put(-11,4,wing(),1),right=put(11,4,wing(),3)
      const owner=lots.length
      if(!(left||right)||blockedGate(x,z,c,s)||
        !put(-6,13,12)||!put(6,13,12)){
        lots.length=before
        continue
      }
      lots[owner].yardMain=main
      if(r()<.7)put(left?-4:4,4,-1)
      yards.push({x:x+reach*s,z:z+reach*c,w:s?9:6,d:s?6:9})
    }
  }
  // Infill the cut ends of parcels. Keep palace walks and the hand-built
  // court free; the rear garden receives irregular groves instead.
  for(let k=0;k<(mode==='fixed'?114:paths.length?170:148);k++){
    const x=cx+random()*140-70,z=cz+random()*140-70
    const [px,pz]=measured(x,z)
    if(core(px,pz)||reserved(px,pz))continue
    const royal=contains(palace,px,pz),city=contains(circuit,px,pz)
    if(royal&&(Math.abs(x)<11||Math.abs(z-courtOffset+151)<9))continue
    if(!city&&random()>.09)continue
    const tree=royal||random()<(mode==='front'?.49:city?.55:.94)
    add(x,z,tree?-1:pick(random,axis||bank?[0,2,5,14,15,3]:[0,2,5,5,3]),Math.floor(random()*4),'infill')
  }
  // Fit low side houses into the gaps left by large yards. Reuse site()
  // and add() so gates, water, eaves and lane reserves remain authoritative.
  if(!preserve&&contains(circuit,cx,cz)&&!contains(palace,cx,cz)){
    const roll=rng(Math.imul(i,47777)^Math.imul(j,19231)^0x1da71)
    const attempts=mode==='front'?116:paths.length?94:76
    for(let n=0;n<attempts;n++){
      const x=cx+roll()*134-67,z=cz+roll()*134-67
      const [px,pz]=measured(x,z)
      if(!contains(circuit,px,pz)||contains(palace,px,pz))continue
      let side=Math.floor(roll()*4),nearest=32
      for(const l of paths){
        const dx=l.x-x,dz=l.z-z
        const gap=Math.hypot(Math.max(0,Math.abs(dx)-l.w),Math.max(0,Math.abs(dz)-l.d))
        if(gap>=nearest)continue
        nearest=gap
        side=l.w?(dz>0?0:2):(dx>0?1:3)
      }
      const type=roll()<.26?-1:pick(roll,[14,18,5,2,14,21,15])
      add(x,z,type,side,'infill')
    }
  }
  // Keep the seeded draw order of mixed pages outside the precinct. Only
  // the eastern service compounds retain their full streamed gardens.
  if(Math.abs(cx)<357&&cz> -2162&&cz< -1328){
    for(let k=lots.length-1;k>=0;k--){
      const {x,z,group}=lots[k]
      if(contains(palace,x,z)&&!(group==='court'&&x>144&&x<224&&z< -1694&&z>= -1799))lots.splice(k,1)
    }
    // An independent seed keeps garden planting out of the street address
    // sequence. Dense rear groves give way to open ceremonial approaches.
    const roll=rng(i*331+4381*j+669)
    for(let k=0;k<160;k++){
      const x=cx+roll()*140-70,z=cz+roll()*140-70,v=z-courtOffset
      if(Math.abs(x)>272||v< -782||v> -121)continue
      const grove=v< -690&&x<85
      if(!grove&&(k>51||Math.abs(x)<49&&v> -370))continue
      if(grove&&Math.sin(x*.084)+Math.sin(v*.128+x*.044)<-.5)continue
      if(!courtClearAt(x,v,grove?3:4)||lots.some(o=>o.type<0&&Math.hypot(o.x-x,o.z-z)<(grove?6:10)))continue
      add(x,z,-1,0,'orchard')
    }
  }
  const fit=axis||bank||links.length||reservations.length?site:null
  furnishYards(lots,cx,cz,forms,paths,fit)
  const standFit=row&&fronts.some(l=>l.atStation)?(x,z,w,d,m)=>site(x,z,w,d,m,true):fit
  kerbPlan(lots,cx,cz,lanes,standFit,paths)
  const frontPaths=row?paths.concat(fronts.filter(l=>!l.atStation)
    .map(([x,z,a,b,width])=>({x:(x+a)/2,z:(z+b)/2,w:Math.abs(a-x)/2,d:Math.abs(b-z)/2,width}))):paths
  stoopPlan(lots,cx,cz,forms,frontPaths,'terrace',standFit,row&&fronts.length>0)
  if(cz< -2200)stoopPlan(lots,cx,cz,forms,frontPaths,'street',site)
  if(mode!=='fixed'){
    courtside(i,j,lots,yards,forms,add)
    stoopPlan(lots,cx,cz,forms,paths,'mews',fit)
  }
  finishYards(lots,cx,cz,forms,paths,local,gates,fit)
  if(!preserve&&!gardens.length&&!bank)serviceWings(i,j,lots,yards,forms,add)
  if((i===-3||i===1||i===2)&&(j===0||j===-1)){
    const start=lots.length
    const approach=i===-3?westApproach:eastApproach
    approach(i,j,add)
    kerbPlan(lots.slice(start),cx,cz,lanes,null,paths)
  }
  // The eastern gate road passes through workshops and small homes.
  // Furnish only after service wings, courts and pedestrian paths are fixed.
  if(i>=7&&i<=22&&j===-1)stoopPlan(lots,cx,cz,forms,frontPaths,'infill',site)
  if(i===7&&j>=-33&&j<=-23){
    for(const [x,z] of northShade)if(Math.floor(z/span)===j)
      add(...frame.local(x,z),-1,0,'northShade')
  }
  if((i===-1||i===0)&&(j===-3||j===10||j===18||j===19)){
    const start=lots.length
    const [row,group]=j===-3?[avenueApproach,'avenue']:j===10?[southRow,'southRow']:[xunApproach,'xun']
    for(const [x,z,type,side,trade] of row)
      if(Math.floor(x/span)===i&&Math.floor(z/span)===j)add(...frame.local(x,z),type,side,group,trade)
    kerbPlan(lots.slice(start),cx,cz,lanes,j===-3?null:standFit,paths)
  }
  const chen=i===7&&j===-34
  if(chen){
    for(const [x,z] of [[1085,-4826],[1089.5,-4804.8],[1126,-4796]])
      add(...frame.local(x,z),-1,0,'chenTree')
  }
  if(!savedWalk(i,j)){
    deepenCourts(lots,paths,site)
    fitCottagePlots(lots,paths,site)
    fitShopWorkyards(lots,forms,paths,site,frame.world)
  }
  if(axis)lots.forEach(frame.place)
  for(const o of lots)if(o.roof&&(o.group==='infill'||o.group==='workyard')&&
    backEntries.has(Math.round(o.x*100)+'/'+Math.round(o.z*100)))o.side=(o.side+2)%4
  if(j===-1&&i>=-30&&i<=-27)lots.forEach(transplant)
  if(chen)chenPitches(lots)
  if(i===2&&j===-30)guardPosts(lots)
  if(!savedWalk(i,j))fitHomeCourts(lots,forms)
  // Fit the shared yards after the addresses and the family rooms
  // are final. Never consume a parcel draw or displace a seeded neighbour.
  if(fittedPage(i,j))for(const lot of lots){
    const plan=homeCourt(lot,forms[lot.type])
    if(!plan?.elevation)continue
    lot.annexes=yardContacts(lot,plan.front)
    // Select the display mesh without moving or reassigning a resident’s workstation.
    lot.workFront=plan.front
  }
  if(!preserve)fitStreetProps(lots,frame,paths,site)
  // Trim only generated orchard infill, after the seeded page is complete.
  if(Math.abs(cx-rainbow.x)<250&&Math.abs(cz-rainbow.z)<130)
    return lots.filter(p=>p.type!==-1||p.group!=='infill'||!quayConflict(p.x,p.z))
  if(Math.abs(cx)>2800||cz>1960||cz< -4100){
    const rural=scarpTrees(i,j,lots).filter(o=>o.type!==-1||o.group!=='infill'||!byIrrigation(o.x,o.z,1.5))
    return i===-25&&j===-40?turnNorthYard(rural):fitEdgeHomes(i,j,rural)
  }
  return lots
}
