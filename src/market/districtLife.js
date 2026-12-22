import {towExchangeLife} from './towExchangeLife.js'
import {banquetLife} from './banquetLife.js'
import {regaliaLife} from './regaliaLife.js'
import {wineAvenueLife} from './wineAvenueLife.js'
import {bambooLife} from './bambooLife.js'
import {printLife} from './printLife.js'
import {supplyLife} from './supplyLife.js'
import {caiLife} from './caiLife.js'
import {brocadeLife} from './brocadeLife.js'
import {watchLife} from './watchLife.js'
import {prefectureLife} from './prefectureLife.js'
import {rainbowSouthLife} from './rainbowSouthLife.js'
import {stoneCourtLife} from './stoneCourtLife.js'
import {pagodaLife} from './pagodaLife.js'
import {gateTempleLife} from './gateTempleLife.js'
import {registryLife} from './registryLife.js'
import {fuelDyeLife} from './fuelDyeLife.js'
import {backstreetLife} from './backstreetLife.js'
import {waterGateLife} from './waterGateLife.js'
import {herbLife} from './herbLife.js'
import {silkLife} from './silkLife.js'
import {timberLife} from './timberLife.js'
import {produceLife} from './produceLife.js'
import {relayLife} from './relayLife.js'
import {eastTowLife} from './eastTowLife.js'
import {westTowLife} from './westTowLife.js'
import {workshopLife} from './workshopLife.js'
import {weaveLife} from './weaveLife.js'
import {grainShifts} from './grainShifts.js'
import {facing,yawOf} from '../capital/bearing.js'
import {span} from '../capital/compounds.js'
import {addressKey} from '../capital/trades.js'
import {southAvenueLots,southAvenuePaths} from '../capital/southAvenuePlan.js'
import {lanternWards} from '../capital/lanternWardPlan.js'
import {lakeHamletLots,lakeHamletPaths} from '../capital/lakeHamletPlan.js'
import {rainbowWardLots,rainbowWardPaths} from '../capital/rainbowWardPlan.js'
import {courtLaneSites} from '../capital/courtLanesPlan.js'
import {onDuty} from './housework.js'
import {opensLate} from './population.js'

// Preserve the seller-/client- household convention, but keep these addresses
// outside the uint32 range used by the streamed shops and bridge market.
const address=(x,z)=>2**32+addressKey(x,z)
function outside(site,u,v){
  const [c,s]=facing(site)
  return {x:site.x+c*u+s*v,z:site.z-s*u+c*v,yaw:yawOf(site,1)}
}
function task(site,u,v,craft,h){
  const point=outside(site,u,v),id=address(point.x,point.z)
  // onDuty uses the final digit for shifts 0–8. Each bench has a noon shift.
  const seed=10*id+id%9
  return {id,point,house:site.lot??site,work:{id:craft,h,seed,sign:1}}
}

// Both feet stay off the stone plinth. Meet at the open bay in front of
// the sorting baskets, tea service, porcelain shelf, cloth or inn ledger.
// Offsets are along the facade, away from the signed entrance.
const displays={fruit:-1.65,tea:-2.45,jars:-2.8,silk:-4.72,terrace:3.5}
function counter(lot){
  const u=displays[lot.use],v=lot.d/2
  const point=outside(lot,u-.68,v+.68),guest=outside(lot,u+.68,v+.87)
  const yaw=yawOf(lot)
  point.yaw=yaw-.16
  guest.yaw=yaw+Math.PI-.16
  return {id:address(lot.x,lot.z),point,guest,trade:lot.trade,house:lot}
}

// Short loops on the actual paving. Leave an unwalked apron at both
// ends, including the semicircles and the outward horse sidestep.
function* lanes([x,z,a,b,width],lots,through=[]){
  const vertical=x===a
  if(!vertical&&z!==b)return
  const center=vertical?x:z,radius=Math.min(.49,width/2-.52)
  let lo=Math.min(vertical?z:x,vertical?b:a)
  const hi=Math.max(vertical?z:x,vertical?b:a)
  function* stretch(end){
    const length=end-lo
    if(length<8)return
    const count=Math.ceil(length/27),step=length/count
    for(let i=0;i<count;i++){
      const mid=lo+step*(i+.5),half=step/2-1.68
      const cx=vertical?center:mid,cz=vertical?mid:center,id=address(cx,cz)
      let house,best=Infinity
      for(const lot of lots){
        const d=(lot.x-cx)**2+(lot.z-cz)**2
        if(d<best){best=d;house=lot}
      }
      yield {id,x:cx,z:cz,house,route:[vertical?'z':'x',mid-half,mid+half,center,radius,1,.87+.023*(id%12)]}
    }
  }
  // Some field tracks continue through the threshing or drying shed.
  // Residents use terrain height, so turn before its raised floor.
  for(const lot of through){
    if((vertical?lot.x:lot.z)!==center)continue
    const mid=vertical?lot.z:lot.x
    if(mid+lot.d/2<=lo||mid-lot.d/2>=hi)continue
    yield* stretch(mid-lot.d/2)
    lo=mid+lot.d/2
  }
  yield* stretch(hi)
}

function* addresses(){
  for(const lot of southAvenueLots)if(lot.use in displays)yield counter(lot)
  // The short return at 1293 is shared by the plum and tea queues.
  for(const path of southAvenuePaths)if(path[4]>=1.8&&path[1]!==1293)yield* lanes(path,southAvenueLots)

  for(const court of lanternWards){
    // The common spine stops at the halls. Spurs belong to individual doors.
    for(const path of court.paths)if(path[4]===1.76){
      const [x,z,a,b,w]=path
      if(court.kind==='tenants'&&court.width===13){
        // At the narrowest elbow the outer stove step reaches into the path.
        const dx=x===a?Math.sign(x-court.x)*.42:0,dz=z===b?Math.sign(z-court.z)*.42:0
        yield* lanes([x+dx,z+dz,a+dx,b+dz,w],court.lots)
      }else yield* lanes(path,court.lots)
    }
    for(const lot of court.lots){
      // Brush the outside timber of the weaving bay or shared stove.
      if(lot.use==='loom'&&court.width>=19){
        const row=task(lot,-1.78,lot.d/2+.73,1,.98)
        row.point.yaw-=Math.atan2(.38,.73)
        yield row
      }
      if(lot.use==='range')yield task(lot,-lot.w/2,lot.d/2+.73,1,.98)
    }
  }
  const sheds=lakeHamletLots.filter(l=>l.through)
  for(const lot of sheds){
    if(lot.use==='net')yield task(lot,-5.28,lot.d/2+.78,3,.94)
    else yield task(lot,lot.half,lot.d/2+.78,1,1.02)
  }
  const alongX=sheds.filter(l=>l.side%2).sort((a,b)=>a.x-b.x)
  const alongZ=sheds.filter(l=>!(l.side%2)).sort((a,b)=>a.z-b.z)
  for(const path of lakeHamletPaths){
    if(path[4]<2.9||path[1]<3137)continue
    yield* lanes(path,lakeHamletLots,path[0]===path[2]?alongZ:alongX)
  }
  for(const site of courtLaneSites){
    if(!site.court.startsWith('rainbow-ward/'))continue
    if(site.kind==='dye')yield task(site,0,.97,0,1.54)
    if(site.kind==='weave')yield task(site,site.tone?.45:-.45,.86,3,.95)
    if(site.kind==='wash')yield task(site,-.42,.77,1,site.height)
  }
  for(const path of rainbowWardPaths)if(path[4]>=3)yield* lanes(path,rainbowWardLots)
}

// Build the page index once from plan data. No meshes or references to
// evictable pageCache parcels are retained.
const pages=new Map()
const key=(i,j)=>i*1024+j
for(const row of addresses()){
  const {x,z}=row.point??row
  const k=key(Math.floor(x/span),Math.floor(z/span))
  if(!pages.has(k))pages.set(k,[])
  pages.get(k).push({...row,x,z})
}

export function districtLife(p,low,time,wet,season){
  const range=low?24:39,rows=[]
  if(time===3||wet>=.7)return rows
  for(let i=Math.floor((p.x-range)/span);i<=Math.floor((p.x+range)/span);i++)
    for(let j=Math.floor((p.z-range)/span);j<=Math.floor((p.z+range)/span);j++){
      const local=pages.get(key(i,j))
      if(!local)continue
      for(const row of local){
        const r=Math.hypot(row.x-p.x,row.z-p.z)
        if(r>range||row.work&&!onDuty(row.work,time,wet))continue
        if(row.trade&&time===0&&opensLate(row.trade))continue
        rows.push({...row,r})
      }
    }
  rows.push(...grainShifts(p,low,time,wet))
  rows.push(...weaveLife(p,low,time,wet,season))
  rows.push(...workshopLife(p,low,time,wet,season))
  rows.push(...westTowLife(p,low,time,wet,season))
  rows.push(...relayLife(p,low,time,wet,season))
  rows.push(...produceLife(p,low,time,wet,season))
  rows.push(...timberLife(p,low,time,wet,season))
  // Pier work borrows only the remaining actors after the street, including
  // the sixteen workshop approaches, has filled its scheduled positions.
  return rows.sort((a,b)=>a.r-b.r)
    .concat(eastTowLife(p,low,time,wet,season),silkLife(p,low,time,wet,season),
      herbLife(p,low,time,wet,season),waterGateLife(p,low,time,wet,season),
      backstreetLife(p,low,time,wet,season),
      fuelDyeLife(p,low,time,wet,season),
      registryLife(p,low,time,wet,season),
      gateTempleLife(p,low,time,wet,season),
      stoneCourtLife(p,low,time,wet,season),
      prefectureLife(p,low,time,wet,season),
      rainbowSouthLife(p,low,time,wet,season),
      pagodaLife(p,low,time,wet,season),
      supplyLife(p,low,time,wet,season),
      caiLife(p,low,time,wet,season),
      brocadeLife(p,low,time,wet,season),
      watchLife(p,low,time,wet,season),
      wineAvenueLife(p,low,time,wet,season),
      bambooLife(p,low,time,wet,season),
      printLife(p,low,time,wet,season),
      regaliaLife(p,low,time,wet,season),
      towExchangeLife(p,low,time,wet,season),
      banquetLife(p,low,time,wet,season))
}
