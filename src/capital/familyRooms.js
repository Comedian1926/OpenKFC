import {parasolHeight} from './rowProps.js'
import {passageRoof,passageLevel,passageSoffit} from './rowPassages.js'
import {awningLevel,awningWidth,basketShade} from './rowShades.js'
import {streetBody} from './rowVolumes.js'
import {sampleFront,frontContacts,hoodHeight,apronHeight} from './sampleStreet.js'
import {streetHome,streetShell} from './rowHouses.js'
import {rowPorch} from './rowPorches.js'
import {lanePorch} from './lanePorchFrames.js'
import {fittedShell} from './southwestRooms.js'
import {homeCourt,courtStructure} from './homeCourts.js'
import {homeRange,rangeStructure} from './homeRanges.js'
import {facing} from './bearing.js'
import {addressKey} from './trades.js'

// These are existing parcel types, not new buildings. Keep the palace,
// bespoke approaches and individually fitted sets intact.
export const homeTypes=[0,1,2,3,4,5,10,14,15,18,19,20,21]
const ordinary=new Set(['court','terrace','mews','service','infill','workyard','street'])
export const familyHome=o=>o.roof&&!o.trade&&!o.guard&&!o.house&&ordinary.has(o.group)&&homeTypes.includes(o.type)
export const threshold=.146,rise=3.8
export function homeEntry(type,w){
  const bays=w>8?3:2
  return (type%3%bays-(bays-1)/2)*w/bays
}

const cedar=0x774830,dark=0x4b2e24,plaster=0xc9b79c,stone=0x988877
const signs=[-1,1]
export function stairBay(w,d){
  const edge=Math.min(2.95,w/2-1.49),cut=-d/2+(d<7?1.88:2.32)
  return {edge,cut,z:(cut-d/2)/2,landing:(w/2+edge)/2}
}

// Local +Z faces the gate. Both render and collision consume this recipe.
// Contacts with an elevated underside must leave room on the floor below.
export function homeStructure(type,[w,d,f],eave,box,detail){
  const a=w/2,b=d/2,door=homeEntry(type,w)
  function part(l,r,p,q,bottom,top,color,layer){
    box((l+r)/2,(p+q)/2,r-l,q-p,top,bottom,color,layer)
  }
  part(-a,a,-b,b,-.286,threshold,stone,'stone')
  part(-a,a,-b,-b+.156,threshold,eave,plaster,'lime')
  for(const s of signs){
    box(s*(a-.077),0,.154,d,eave,threshold,plaster,'lime')
    box(door+s*.853,b-.36,.091,.772,2.54,threshold,dark)
  }
  part(-a,door-.821,b-.155,b,threshold,eave,plaster,'lime')
  part(door+.821,a,b-.155,b,threshold,eave,plaster,'lime')
  part(door-.821,door+.821,b-.155,b,2.45,eave,plaster,'lime')
  part(-a,a,-b,b,eave-.116,eave,dark)
  homeInside(type,[w,d,f],eave,box,detail)
}

// The stair flight, landings and exposed joists also serve fitted facades.
export function homeInside(type,[w,d,f],eave,box,detail){
  const a=w/2,b=d/2,door=homeEntry(type,w)
  const {edge,cut}=stairBay(w,d)
  for(let j=0;j<f-1;j++){
    const lo=threshold+j*rise,hi=lo+rise
    box(0,(cut+b)/2,w,b-cut,hi,hi-.205,cedar)
    for(const s of signs){
      box(s*(a+edge)/2,(cut-b)/2,a-edge,b+cut,hi,hi-.205,cedar)
    }
    // Stack parallel flights with a return aisle across the upper hall.
    for(let k=0;k<19;k++){
      const x=edge*((k+.5)*2/19-1),top=lo+(k+1)*rise/19
      box(x,(cut-b)/2,2*edge/19,cut+b-.36,top,j?top-.193:lo,cedar)
      detail?.(x,top-.029,(cut-b)/2,2*edge/19+.024,.058,cut+b-.34,dark)
    }
    box(0,cut-.064,2*edge+.095,.114,hi+.94,lo,dark,'rail')
    if(detail){
      for(const y of [lo+.52,hi+.41,hi+.92])detail(0,y,cut-.064,2*edge+.12,.093,.12,dark)
      for(let k=0;k<=12;k++)detail(edge*(k/6-1),(lo+hi+.93)/2,cut-.064,.065,hi+.93-lo,.077,cedar)
    }
  }
  // Full-height screens split the sleeping room from the formal bay.
  // A gap at the back joins the stair landing on both sides of the house.
  const side=door>0?-1:1
  for(let j=0;j<f;j++){
    const y=threshold+j*rise
    const ceiling=(j===f-1?eave-.116:y+rise-.205)
    const back=f>1?cut:-b+.16
    if(type===19){
      // A wide receiving aisle opens to two bays of raised dry storage.
      for(const s of signs){
        const x=s*(a-1.69)
        box(x,-1.91,2.93,1.89,2.43,0,dark,'rack')
        if(detail){
          for(const t of signs)for(const z of [-2.78,-1.04])
            detail(x+t*1.38,1.28,z,.138,2.52,.143,dark)
          for(const h of [.39,1.36,2.37]){
            detail(x,h,-1.91,2.94,.137,1.86,cedar)
            if(h>2)continue
            for(let k=-1;k<=1;k++)for(const z of [-2.26,-1.56]){
              detail(x+k*.884,h+.461,z,.801,.786,.66,0xa27e53)
              detail(x+k*.884,h+.54,z,.832,.074,.696,dark)
            }
          }
        }
      }
    }else if(w>=10){
      const x=side*(a-3.32),front=w===14?.71:back+1.82
      box(x,(front+b)/2,.137,b-front,ceiling,y,cedar)
      if(detail)for(const s of signs){
        detail(x+s*.077,y+1.89,(front+b)/2,.048,1.87,b-front-.21,0xd6bb87,'paper')
        for(let k=1;k<=12;k++)detail(x+s*.104,y+1.89,front+(b-front)*k/13,.039,1.92,.048,dark)
      }
      if(w===14){
        const q=side*(a-1.65)
        box(q,-1.38,3.16,.15,ceiling,y,plaster,'lime')
      }
    }else if(type===21){
      box(side*(a-1.12),-.46,2.11,.141,ceiling,y,plaster,'lime')
    }
    if(!detail)continue
    if(w>=12){
      // Centre rug and a set of lacquered borders leave the door axis open.
      const length=d*.42,r=w*.128
      detail(0,y+.009,b*.235,2*r,.018,length,0x9a7655,'reed')
      for(const t of signs){
        detail(t*(r-.109),y+.021,b*.235,.125,.008,length,0x814438,'loom')
        detail(0,y+.022,b*.235+t*(length/2-.103),2*r-.34,.009,.116,0x634439,'loom')
      }
    }
    // Exposed transverse joists and the inner face of the perimeter studs.
    for(const s of signs){
      const start=j<f-1?cut:-b
      detail(s*a*.39,ceiling-.113,(start+b)/2,.167,.236,b-start,dark)
      detail(s*(a-.183),y+(ceiling-y)/2,0,.131,ceiling-y,.2,dark)
    }
    detail(0,ceiling-.106,0,w,.206,.166,cedar)
    detail(0,y+.11,-b+.165,w,.225,.057,dark)
  }
}

// The main hall, work wing and upper sleeping floor can have different
// uses at the same address. Stations all fit the same 2.34 by 1.19 m bay.
export function homeStations(lot,form){
  const [w,d,f]=form
  const {type}=lot,a=w/2,b=d/2,s=homeEntry(type,w)>0?-1:1
  const key=lot.edgeOrigin?.key??lot.northOrigin?.key??addressKey(lot.x,lot.z),stations=[]
  for(let j=0;j<f;j++){
    const y=threshold+j*rise
    const trade=lot.supply,craft=trade&&supplyRoom[trade]
    const mode=j?'bed':type===19?'scales':craft??(type===18?'oven':type===21?'loom':
      type===10?'study':['bed','loom','study','oven'][(key>>>7)%4])
    stations.push([mode,s*(a-1.66),y,b-1.12])
    if(type===19)stations.push([craft??'chest',-s*(a-1.66),y,b-1.12])
    if(w===10||w===14)stations.push([j?'study':(key&1?'chest':'table'),-.36*s,y,b-1.15])
    if(f>1&&w>=12)stations.push([j?'chest':(key&4?'loom':'bed'),-s*(a-1.66),y,b-1.12])
    if(type===10)stations.push([j?'table':'study',-3.06,y,1.17])
    if(type===3||type===21)stations.push(['chest',s*(a-1.64),y,-b+.98])
  }
  const plan=homeRange(lot)??homeCourt(lot,form)
  if(plan?.elevation){
    const {station,door}=plan.elevation
    stations[0]=[station,door>0?-2.12:2.34,threshold,b-1.12]
  }
  if(plan)for(const [kind,x,z,j] of plan.furniture)stations.push([kind,x,threshold+j*rise,z])
  return stations
}
const supplyRoom={
  '茶坊':'oven','客店':'bed','腳店':'oven','酒肆':'jars','素茶':'oven','湯餅':'oven','蒸餅':'oven',
  '熟藥':'chest','藥鋪':'chest','香藥':'chest','生藥':'chest','瓷器':'jars','竹器':'table',
  '糧斛':'scales','米行':'scales','綾羅':'loom','花絹':'loom','書畫':'study','紙畫':'study','筆墨':'study'
}
export const stationTops={scales:1.87,jars:1.21,bed:.89,oven:1.23,study:1.76,loom:2.18,cane:1.88,chest:1.11,table:.84}

export function homeContacts(lot,form,hasFittings=true,workshop){
  const [c,s]=facing(lot),axis=[c,-s],lower=[],overhead=[],body=streetBody(lot)
  let canopies,trunk
  const court=homeCourt(lot,form),street=court&&streetHome(lot,form)
  const eave=street?.volume?.ceiling??lot.roof.tier?.eave??lot.roof.eave
  function box(x,z,w,d,h,min){
    const row=min<=threshold?lower:overhead
    const part={x:body.x+c*x+s*z,z:body.z-s*x+c*z,w:w/2,d:d/2,h,min,axis}
    row.push(part)
    return part
  }
  if(street){
    streetShell(street,threshold,box,true)
    homeInside(lot.type,form,eave,box)
  }else if(court?.elevation){
    fittedShell(court,eave,threshold,box)
    // Solid shutters and paper stop the camera as well as a jumping body.
    // Only work windows have space between sill and lintel.
    for(const [l,r,lo,hi,style] of court.elevation.windows)
      if(style!=='counter'&&style!=='open')box((l+r)/2,2.922,r-l,.084,hi,lo)
  }else homeStructure(lot.type,form,eave,box)
  const plan=homeRange(lot)
  if(plan)rangeStructure(plan,form,eave,threshold,rise,(_, ...args)=>box(...args))
  function fitting(kind,...args){
    const part=box(...args)
    if(kind==='pent'||kind==='gable'){
      // Keep the soffit in the ceiling query, even when standing below
      // a pitch which straddles the indoor / main-roof height boundary.
      part.pitch=kind
      if(street)part.crown=part.h-.04
      canopies??=[]
      canopies.push(part)
    }
  }
  if(court)courtStructure(court,form,eave,threshold,rise,fitting,!!street)
  if(street&&workshop){
    // A shutter or projecting tool can stop a shoulder without filling
    // the ground below it. The old porch and parasol no longer exist.
    for(const [l,r,back,front,bottom,top] of workshop.boxes)
      box((l+r)/2,(back+front)/2,r-l,front-back,top,bottom)
    // Both arms of a recessed plan have a ceiling, the open corner does not.
    for(const part of overhead)if(part.h===eave&&part.min===eave-.116)part.loft=true
  }else if(street){
    const porch=lot.type===14?rowPorch:lanePorch
    const models=hasFittings&&sampleFront(lot)?.models
    porch(street,fitting,models)
    if(models)frontContacts(street,models,box,part=>{
      canopies??=[]
      canopies.push(part)
    })
    const paper=lot.stoops?.[0]?.parasol
    if(paper){
      canopies??=[]
      canopies.push(paper)
      overhead.push(paper)
    }
    const shade=basketShade(lot)
    if(shade){
      const {x,z,d,front}=shade
      const part=box(x,z,awningWidth,d,3.209,2.019)
      part.pitch='cloth'
      canopies??=[]
      canopies.push(part)
      for(const s of [-1,1])box(x+s*1.74,front,.127,.13,awningLevel(s,1)+.096,-.124)
    }
    const link=lot.roof.passage
    if(link){
      const part=box(link.x,link.z,link.w,link.d,passageRoof.peak,passageSoffit)
      part.pitch='passage'
      canopies??=[]
      canopies.push(part)
      if(link.tree){
        const {x,z,height}=link.tree
        trunk=box(x,z,.527,.527,height*.615,-.157)
      }
    }
  }
  const stations=homeStations(lot,form)
  for(const [i,[kind,x,y,z]] of stations.entries()){
    const size=i===0&&court?.elevation?.stationSize
    if(size)box(x,z,size[0],size[1],y+size[2],y)
    else box(x,z,2.34,1.19,y+stationTops[kind],y)
  }
  if(court?.elevation?.loads){
    const [,x,y,z]=stations[0]
    for(const [u,v,w,d,h] of court.elevation.loads)box(x+u,z+v,w,d,y+h,y)
  }
  if(lot.annexes)for(const part of lot.annexes)if(part.min>0)overhead.push(part)
  return {lower,overhead,eave,home:true,canopies,trunk}
}

// Project onto the same local planes as pentRoof and readingGable.
// The contact radius may overhang the lip. Clamp it to the last tile.
export function canopyHeight(part,x,z){
  if(part.pitch==='paper')return parasolHeight(Math.hypot(x-part.x,z-part.z))
  const [c,s]=part.axis,dx=x-part.x,dz=z-part.z
  if(part.pitch==='passage')return passageLevel((dx*c+dz*s)/part.w,(dz*c-dx*s)/part.d)
  if(part.pitch==='apron')return apronHeight(part,dx*c+dz*s,dz*c-dx*s)
  if(part.pitch==='hood')return hoodHeight(part,dx*c+dz*s,dz*c-dx*s)
  if(part.pitch==='vent'){
    const d=Math.min(part.d,Math.abs(dz*c-dx*s))
    const q=Math.max(-1,Math.min(1,(dx*c+dz*s)/part.w))
    return 7.096+.055*q*q+.012*q+(d<=.12?.154-1.32*Math.max(0,d-.054):.027-.55*d+.108*d*d)
  }
  if(part.pitch==='cloth')return awningLevel((dx*c+dz*s)/part.w,.5+.5*(dz*c-dx*s)/part.d)
  const gable=part.pitch==='gable'
  const run=gable?Math.abs(dx*c+dz*s)/part.w:((dz*c-dx*s)/part.d+1)/2
  const edge=part.min+.22,crown=part.crown??3.46
  const level=crown+(edge-crown)*Math.max(0,Math.min(1,run))
  return gable&&run*part.w<.073?part.h:level+.025
}

// Preserve the surveyed gate and stair directions of this north-facing
// three-storey hall. Revisit the middle landing on the way downstairs.
export function familyWalk(){
  const x=-304.9738583152648,z=-403.80401223292574
  const path=[[0,25,0,0,.21],[0,20,0,0,.38],[0,12,11,13,.096],
    [0,7,0,0,.23],[0,1,0,-3,.04],[0,-1.68,-5,-2,-.05]]
  for(let j=0;j<2;j++){
    path.push([-4.17,-1.68,-4.17,-4,-.14],[-4.17,-3.84,2.95,-3.84,.29],
      [4.14,-3.84,5.05,-3.84,.04],[4.14,-1.68,3,3,.06])
  }
  path.push([5.91,-1.68,6,4,.01,0,.63],[5.91,1.67,6,4,-.19,0,.94])
  for(let j=0;j<2;j++){
    path.push([5.91,-1.68,4,-3,-.04],[4.14,-1.68,4,-4,-.17],
      [4.14,-3.84,-4.17,-3.84,-.42],[-4.17,-3.84,-4.17,-1,-.07],[-4.17,-1.68,5,0,.01])
  }
  path.push([0,-1.68,0,8,-.04],[0,10,0,24,.13],[0,25,0,0,.32,0,.63])
  return path.map(([a,b,c,d,...view])=>[x-a,z-b,x-c,z-d,...view])
}

// Keep the stair lamp over the aisle, away from the upper landing.
// Reuse its coordinates for the wall shader and the instanced fitting.
export function homeLamps(w,d,f){
  const points=[]
  for(let j=0;j<f;j++){
    const y=j*rise+2.65
    if(w>=10)points.push([0,y,d*.19,j])
    if(f>1)points.push([w*.29,y,-d/2+(d<7?2.44:2.9),j])
    else if(w<10)points.push([0,y,0,j])
  }
  return points
}
