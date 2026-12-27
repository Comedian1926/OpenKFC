import {ruralIndex} from './ruralIndex.js'
import {lakePaths} from './jinmingPlan.js'
import {fieldLanes} from './irrigationPlan.js'
import {eastGateLanes} from './eastGatePlan.js'
import {tracks,watchLanes} from './scarp.js'
import {inMoat} from './moatPlan.js'
import {villages} from './roadVillages.js'
import {postLanes} from './postRoadPlan.js'
import {onMarket} from './stoneMarketPlan.js'
// Derive kerbs, wheel tracks and shoulder stones from the same street as
// the homes. Carry the running distance through every change of direction.
import {courses,flare,nearbyRoads} from './course.js'
import {distance,circuit,contains,roads,holes,walls,portals} from './plan.js'
import {alleys} from './alleys.js'
import {datum} from './relief.js'
import {facing,within,overlaps} from './bearing.js'
import {rng} from '../craft.js'
import {addressKey} from './trades.js'
import {streetBody} from './rowVolumes.js'
import {streetHome} from './rowHouses.js'
import {forms} from './compounds.js'
import {elevations} from './southwestRooms.js'
import {northPaths} from './northYards.js'

const banks=holes.flatMap(loop=>loop.map((p,i)=>[...p,...loop[(i+1)%loop.length],2.1]))
const farmTracks=ruralIndex(fieldLanes)
const limits=ruralIndex([...banks,...walls.map(w=>[w.x,w.z,...w.point(w.len),9.5])])
const clamp=t=>Math.max(0,Math.min(t,1))
const protectedZone=(x,z)=>Math.abs(x)<397&&z> -444&&z<322||
  Math.abs(x)<323&&z> -2114&&z< -1374
export function streetSection(line,minor=false){
  const [x,z,u,v,width]=line,len=Math.hypot(u-x,v-z)
  const info=courses.get(line),[a,b]=info?.street.base??line
  const start=info?.offset??0
  return {x,z,c:(u-x)/len,s:(v-z)/len,len,half:width/2,line,minor,info,start,phase:a*.071-b*.19+start}
}
const avenues=new Map(roads.map(l=>[l,streetSection(l)]))
// Vary at block and shop scales, keeping even the narrowest alley walkable.
export function shoulder(r,k,side){
  const t=k+r.phase
  const ripple=.102*Math.sin(.113*t+side*1.7)+.041*Math.cos(.293*t-.54*side)
    +.069*Math.sin(.038*t-1.18*side)
  return r.half*(.901+ripple)+flare(r.info,k,side)
}
function nearby(x,z,pages,radius){
  const paths=(radius+8<=144?nearbyRoads(x,z):roads)
    .filter(l=>distance(x,z,l)<radius+l[4]/2).map(l=>avenues.get(l)),lots=[]
  for(let i=Math.floor((x-radius-20)/144);i<=Math.floor((x+radius+20)/144);i++)
    for(let j=Math.floor((z-radius-20)/144);j<=Math.floor((z+radius+20)/144);j++){
      for(const l of alleys(i,j)){
        const line=[...l.ends,l.width]
        if(distance(x,z,line)<radius+l.width)paths.push(streetSection(line,true))
      }
      for(const o of pages.get(i,j))if(Math.abs(o.x-x)<radius+18&&Math.abs(o.z-z)<radius+18)lots.push(o)
    }
  if(Math.abs(x)<radius+72&&z>2760-radius&&z<3010+radius)
    for(const l of postLanes)if(distance(x,z,l)<radius+l[4])paths.push(streetSection(l,true))
  if(Math.abs(x-3296)<radius+48&&Math.abs(z+56)<radius+61)
    for(const l of eastGateLanes)if(distance(x,z,l)<radius+l[4])paths.push(streetSection(l,true))
  for(const l of radius<130?tracks(x,z):watchLanes)
    if(distance(x,z,l)<radius+l[4])paths.push(streetSection(l,true))
  if(Math.abs(x+4040)<radius+300&&Math.abs(z+25)<radius+48)
    for(const l of lakePaths)if(distance(x,z,l)<radius+l[4])paths.push(streetSection(l,true))
  for(const l of farmTracks(x,z,radius))if(distance(x,z,l)<radius+l[4])paths.push(streetSection(l,true))
  for(const {main,lanes} of villages){
    if(Math.abs(x-main[0])>radius+105||Math.abs(z-main[1])>radius+105)continue
    for(const l of lanes)if(distance(x,z,l)<radius+l[4])paths.push(streetSection(l,true))
  }
  return {paths,lots}
}

// Packed in the unused right-hand region of yardSoil, no extra sampler.
// R blend with the distant road, G wear, B wheel pairs, A ditch/shadow.
// A fixed half-metre lattice keeps brush marks stationary across updates.
export const sectionSize=224
const reach=r=>r.half*1.15+(r.info?.street.openings.length?6.4:3.2)
export function roadField(data,stride,start,cx,cz,paths,xMin=0,xMax=sectionSize,zMin=0,zMax=sectionSize){
  const n=sectionSize,x0=cx-n/4+.25,z0=cz-n/4+.25
  for(let j=zMin;j<zMax;j++)data.fill(0,start+j*stride+4*xMin,start+j*stride+4*xMax)
  for(const r of paths){
    const {x,z,c,s,len,half,minor,line}=r,margin=reach(r)
    const left=Math.max(xMin,Math.floor(2*(Math.min(x,line[2])-margin-x0)))
    const right=Math.min(xMax,Math.ceil(2*(Math.max(x,line[2])+margin-x0)))
    const top=Math.max(zMin,Math.floor(2*(Math.min(z,line[3])-margin-z0)))
    const bottom=Math.min(zMax,Math.ceil(2*(Math.max(z,line[3])+margin-z0)))
    for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
      const a=x0+i*.5-x,b=z0+j*.5-z,k=a*c+b*s
      const u=b*c-a*s,tail=Math.max(-k,k-len,0)
      const lateral=tail?Math.hypot(u,tail):Math.abs(u)
      if(lateral>margin||protectedZone(x0+i*.5,z0+j*.5))continue
      const edge=lateral-shoulder(r,k,u>0?1:-1)
      const fade=clamp((margin-lateral)/1.4)
      const m=start+j*stride+i*4
      const drift=.143*Math.sin(.33*k+r.phase-.67*r.start)+.17*Math.sin(.104*(k+r.start))
      const wheel=Math.abs(Math.abs(u-drift)-(minor?.674:.881))
      // Offset return traffic by a varying fraction of an axle width.
      // Worn wheel pairs branch and merge along a continuous street.
      const run=k+r.start
      const offset=.48+.34*Math.sin(run*.139+r.phase-r.start)+.18*Math.sin(run*.35)
      const second=Math.abs(Math.abs(u-drift+offset)-.91)
      const wear=.57+.23*Math.sin(run*.207)+.14*Math.sin(run*.81)
      const rut=Math.max(clamp(1-wheel/.45),minor?0:clamp(1-second/.42)*wear)*(1-clamp(tail))
      data[m]=Math.max(data[m],Math.round(255*fade))
      data[m+1]=Math.max(data[m+1],Math.round((minor?191:255)*clamp(.52-edge*.94)))
      data[m+2]=Math.max(data[m+2],Math.round((minor?176:255)*rut))
      const ditch=clamp(1-Math.abs(edge-.38)/(minor?.65:.86))*(1-clamp(tail))
      data[m+3]=Math.max(data[m+3],Math.round((minor?151:255)*ditch))
    }
  }
  // Keep the paved threshold beneath each gate, fading to earth outside it.
  for(const gate of portals){
    const radius=Math.max(11,gate.w*.75)
    if(gate.water||Math.abs(gate.x-cx)>n/4+radius||Math.abs(gate.z-cz)>n/4+radius)continue
    const u=2*(gate.x-x0),v=2*(gate.z-z0),r=2*radius
    for(let j=Math.max(zMin,Math.ceil(v-r));j<zMax&&j<=v+r;j++)
      for(let i=Math.max(xMin,Math.ceil(u-r));i<xMax&&i<=u+r;i++){
        const m=start+j*stride+4*i
        data[m]=Math.round(data[m]*clamp((Math.hypot(i-u,j-v)-r+6)/6))
      }
  }
}

// Paths from roadside() are immutable. Major roads retain object identity,
// while local alleys are reconstructed from the same survey coordinates.
export function rollingRoadField(data,stride,start){
  const n=sectionSize
  let previous,x,z
  return (cx,cz,paths)=>{
    const dx=(cx-x)*2,dz=(cz-z)*2
    const next=new Map(paths.map(r=>[r.minor?r.line.join('/'):r,r]))
    const left=Math.max(0,-dx),right=Math.min(n,n-dx)
    const top=Math.max(0,-dz),bottom=Math.min(n,n-dz)
    // The intersection fits inside this circle. If the set of contributors
    // changes within it, rebuild to remove vanished shoulders and gate fades.
    const radius=Math.hypot(right-left,bottom-top)/4
    function affected(a,b){
      for(const [key,r] of a)if(!b.has(key)&&
        distance((x+cx)/2,(z+cz)/2,r.line)<=radius+reach(r))return true
      return false
    }
    const reuse=previous&&Number.isInteger(dx)&&Number.isInteger(dz)&&left<right&&top<bottom&&
      !affected(previous,next)&&!affected(next,previous)
    previous=next;x=cx;z=cz
    if(!reuse){
      roadField(data,stride,start,cx,cz,paths)
      return n*n
    }
    // Respect the full texture pitch. Reverse the copy for south-facing
    // source rows so vertical overlap never overwrites a later read.
    for(let k=0;k<bottom-top;k++){
      const row=dz<0?bottom-1-k:top+k
      const to=start+row*stride+left*4,from=to+dz*stride+dx*4
      data.copyWithin(to,from,from+(right-left)*4)
    }
    if(dx)roadField(data,stride,start,cx,cz,paths,dx>0?right:0,dx>0?n:left)
    if(dz)roadField(data,stride,start,cx,cz,paths,left,right,dz>0?bottom:0,dz>0?n:top)
    return n*n-(right-left)*(bottom-top)
  }
}

// Two 64 m squares fit below the 224-row street section in the same
// texture. Store signed distances to three axle centres, not the grooves
// themselves. Linear sampling then preserves a 5 cm cut on a 2 m grid.
// Separate cardinal directions so both sets survive at a crossroads.
export const trackSize=32,trackRange=4,trackStep=2
export function axleField(data,stride,start,cx,cz,paths){
  const n=trackSize,x0=cx-(n-1)*trackStep/2,z0=cz-(n-1)*trackStep/2
  for(let j=0;j<n;j++)data.fill(0,start+j*stride,start+j*stride+n*8)
  const pack=u=>Math.round(255*clamp(.5+.5*u/trackRange))
  for(const r of paths){
    if(r.minor||r.half<2.4)continue
    const {x,z,c,s,len,line}=r
    const column=Math.abs(c)>=Math.abs(s)?0:n
    const left=Math.max(0,Math.floor((Math.min(x,line[2])-x0-5)/trackStep))
    const right=Math.min(n,Math.ceil((Math.max(x,line[2])-x0+5)/trackStep))
    const top=Math.max(0,Math.floor((Math.min(z,line[3])-z0-5)/trackStep))
    const bottom=Math.min(n,Math.ceil((Math.max(z,line[3])-z0+5)/trackStep))
    for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
      const a=x0+i*trackStep-x,b=z0+j*trackStep-z,k=a*c+b*s,u=b*c-a*s
      const tail=Math.max(-k,k-len,0)
      if(Math.abs(u)>5||tail>2)continue
      const index=start+j*stride+(column+i)*4
      const weight=Math.round(255*clamp(5-Math.abs(u))*(1-tail*.5))
      if(weight<=data[index+3])continue
      const t=k+r.start,phase=r.phase-r.start
      const drift=.143*Math.sin(.33*t+phase)+.17*Math.sin(.104*t)
      const returning=.48+.34*Math.sin(t*.139+phase)+.18*Math.sin(t*.35)
      const passing=.37+.74*Math.cos(t*.243-phase)+.33*Math.sin(t*.37)
      data[index]=pack(u-drift)
      data[index+1]=pack(u-drift+returning)
      data[index+2]=pack(u-drift-passing)
      data[index+3]=weight
    }
  }
}

// Segments are keyed by distance along the street. Each stone can settle
// independently. Leave the cross roads, canal openings and gates free.
function plantBlocked(lots,x,z){
  return lots.some(o=>within(o,x,z,o.w+.72,o.d+.72)||
    o.curb&&within(o.curb,x,z,o.curb.w+.33,o.curb.d+.33)||
    o.stoops?.some(p=>within(p,x,z,p.w+.44,p.d+.44)))
}

// Most nearby roads cannot block a given stone. Expand the segment box
// slightly beyond the exact threshold to keep rounding at endpoints harmless.
function junction(r){
  const {x,z,line,half}=r,pad=half*1.12+1.04
  return {r,pad,left:Math.min(x,line[2])-pad-.001,right:Math.max(x,line[2])+pad+.001,
    top:Math.min(z,line[3])-pad-.001,bottom:Math.max(z,line[3])+pad+.001}
}
function atJunction(others,x,z){
  for(const q of others){
    if(x<q.left||x>q.right||z<q.top||z>q.bottom)continue
    if(distance(x,z,q.r.line)<q.pad)return true
  }
  return false
}

// One generation only. Always retest the stone against current junctions,
// loading bays and doorways. A rejected plant changes how many random
// values the next seed consumes, so replay those tests as well.
export function roadside(cx,cz,pages,radius=74,cache){
  const prior=cache?.rows
  if(cache)cache.rows=new Map()
  const {paths,lots}=nearby(cx,cz,pages,Math.max(radius+12,83))
  const barriers=limits(cx,cz,radius+4).filter(l=>distance(cx,cz,l)<radius+l[4]+4)
  const pieces=[],plants=[],dirtYards=lots.filter(lot=>lot.annexes||lot.roof?.rowStyle!==undefined)
  if(radius<=0)return {pieces,plants,paths,dirtYards}
  const junctions=paths.map(junction)
  for(const r of paths){
    const {x,z,c,s,len,half,minor}=r
    if(len<6||distance(cx,cz,r.line)>radius+half+1)continue
    const along=(cx-x)*c+(cz-z)*s
    const other=junctions.filter(({r:p})=>p!==r&&(!r.info||r.info.street!==p.info?.street))
    const local=lots.filter(o=>distance(o.x,o.z,r.line)<half+19)
    const key=minor?r.line.join(','):r
    const old=prior?.get(key)
    const rows=new Map()
    if(cache)cache.rows.set(key,{local,rows})
    const added=old&&local.filter(o=>!old.local.includes(o))
    const removed=old&&old.local.some(o=>!local.includes(o))
    const pads=minor?local.filter(o=>o.curb).map(o=>o.curb):[]
    const doors=[]
    for(const o of local){
      if(!o.roof&&!o.yard)continue
      const obj=o.yard?o.yard[0]:streetBody(o),[a,b]=facing(obj)
      const dx=obj.x-x,dz=obj.z-z,offset=dz*c-dx*s
      if(Math.abs(offset)>half+15||offset*(a*c-b*s)>-.63*Math.abs(offset))continue
      // The surveyed thresholds have their own stones on the house
      // mesh. Project the actual doorway along the road before reserving it.
      const fit=minor&&(obj.annexes?elevations[obj.roof.front]:streetHome(obj,forms[obj.type]))
      const t=dx*c+dz*s+(fit?fit.door*(a*c-b*s):0)
      doors.push({t,side:Math.sign(offset),fit})
      // Two more laid crossings serve the side door and the alley. The
      // path starts on the road, unlike the branches within the yard.
      if(fit)for(const [[u,v,half]] of northPaths[obj.roof.front]??[]){
        if(v<6)continue
        doors.push({t:dx*c+dz*s+u*(a*c-b*s),side:Math.sign(offset),fit:{half}})
      }
    }
    const step=minor?.81:.91,base=addressKey(x,z)
    for(const sign of [-1,1]){
      const ledge=(k,v)=>shoulder(r,k,sign)+v
      for(let i=Math.max(1,Math.floor((along-radius)/step));i<Math.min(Math.floor(len/step)-1,(along+radius)/step);i++){
        const k=(i+.5)*step,off=sign*ledge(k,.38),a=x+k*c-off*s,b=z+k*s+off*c
        if((cx-a)**2+(cz-b)**2>radius**2||protectedZone(a,b)||inMoat(a,b,2.5)||onMarket(a,b,.55))continue
        if(barriers.some(l=>distance(a,b,l)<l[4]+.92)||
          atJunction(other,a,b))continue
        if(local.some(o=>within(o,a,b,o.w+.89,o.d+.89)||o.stand?.parts.some(p=>within(p,a,b,p.w+.82,p.d+.82))))continue
        const entry=doors.find(d=>d.side===sign&&Math.abs(k-d.t)<(d.fit?d.fit.half+step/2:minor?.64:1.14))
        if(entry?.fit)continue
        const bridge=!!entry
        const last=old?.rows.get(sign*i)
        if(last&&last.bridge===bridge&&(!minor||!(removed||added.length)||!pads.length&&!old.local.some(o=>o.curb))&&
           (!added.length||!last.plants.some(p=>plantBlocked(added,p.x,p.z)))&&
           (!removed||last.rejected.every(p=>plantBlocked(local,p.x,p.z)))){
          rows.set(sign*i,last)
          for(const piece of last.pieces)pieces.push(piece)
          for(const plant of last.plants)plants.push(plant)
          continue
        }
        const row=cache&&{bridge,pieces:[],plants:[],rejected:[]}
        if(row)rows.set(sign*i,row)
        const rand=rng(base^Math.imul(i,2654435761)^sign)
        const paved=contains(circuit,a,b)
        const hollow=datum(a,b)<-.72
        const reach=Math.sin(.149*k+sign+r.phase-.851*r.start)+.53*Math.sin(.31*(k+r.start)-sign)
        const lip=minor?.17:.206+.029*Math.sin(k*.64+r.phase)
        // Narrow lanes keep discontinuous drip stones along the low edge.
        // On the plain the stone lining yields to reeds and gravel.
        function point(t,u){
          const lateral=sign*ledge(k+t,.38+u)
          return [x+(k+t)*c-lateral*s,z+(k+t)*s+lateral*c]
        }
        function piece(t,v,w,d,y,kind,skew=0){
          const [x,z]=point(t,v),bend=sign*(ledge(k+t+.5,v)-ledge(k+t-.5,v))+skew
          const scale=1/Math.hypot(1,bend)
          const block={x,z,c:(c-s*bend)*scale,s:(s+c*bend)*scale,w,d,y,kind,tint:rand()}
          // A parked wheel or pail can sit in the gravel, but never on
          // top of half a kerb stone. Preserve the draws for the next row.
          if(pads.length&&pads.some(q=>overlaps(q,{x,z,w:w/2+.016,d:d/2+.013,axis:[block.c,block.s]})))return
          pieces.push(block)
          row?.pieces.push(block)
        }
        if(!minor&&paved&&(hollow||reach>-.61||bridge))piece(0,0,step*1.034,lip*1.85,-.024,'silt')
        if(bridge&&paved){
          const count=rand()<.56?2:3
          for(let j=0;j<count;j++)
            piece(step*((j+.5)/count-.5),0,step/count-.012,lip*2+.312+rand()*.082,.028+rand()*.018,'cover',.035*(rand()-.5))
          continue
        }
        if(paved&&(!minor||reach>.04))for(const side of [-1,1]){
          if(minor&&(side>0||rand()<.21)||rand()<.09)continue
          if(!minor&&side>0&&reach<.16||!hollow&&reach<-.94)continue
          const n=rand()<.31?2:1
          for(let j=0;j<n;j++){
            const t=n===1?0:(j-.5)*step/2
            piece(t,side*lip+.062*(rand()-.5),step/n-.011-rand()*.095,
              (minor?.094:.126)+rand()*.062,-.007+rand()*.041,'lip',.091*(rand()-.5))
          }
        }
        if(rand()<.33||!paved&&reach>.14)for(let j=0;j<2+rand()*3;j++){
          const u=rand()
          piece((rand()-.5)*step,lip+.18+rand()*.76,.047+u*.134,.044+u*.087,-.024+rand()*.025,'grit',rand()*3-1.5)
        }
        if(reach>-.53&&rand()<(paved?.85:.95)){
          const n=1+Math.floor(rand()*(paved?4:6))
          for(let j=0;j<n;j++){
            const [px,pz]=point((rand()-.5)*step,lip+.061+rand()**1.65*(paved?.98:1.01))
            if(plantBlocked(local,px,pz)){
              row?.rejected.push({x:px,z:pz})
              continue
            }
            const plant={x:px,z:pz,scale:.31+rand()*.45,height:(.22+rand()*.48)*(hollow?1.23:1)*(paved?1:1.63),tone:rand()}
            plants.push(plant)
            row?.plants.push(plant)
          }
        }
      }
    }
  }
  return {pieces,plants,paths,dirtYards}
}
