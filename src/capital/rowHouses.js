import {streetFooting} from './rowPaving.js'
import {massOptions,streetTypes,streetVolume} from './rowVolumes.js'

// All distances in metres. +Z faces the street, including on rotated lots.
// A shutter is a genuine cut with an opaque infill. A hatch is left open.
const plans=new Map()
const reveal=.22,wall=.155
// Dining rooms, paired bedrooms and partitioned lofts use the light
// differently. Keep the same house, wall ends and doorway. Tie replacement
// joinery and newer plaster to the opening on both sides of the wall.
// A rolled blind records [window, drop, fraction of width, tied side].
const repairs={
  5:[
    {panel:28,propped:true,wash:0xb8a883,windows:[[.319,2.265,1.245,2.434,'bars'],[2.481,3.079,1.751,2.434,'boards']]},
    {panel:29,wash:0xcab498,windows:[[-.243,1.58,.693,2.863,'leaves'],[1.838,2.448,.693,2.863,'boards'],
      [2.596,3.656,1.132,2.863,'leaves']]},
    {panel:30,wash:0xd3c2a1,windows:[[.462,1.966,1.16,2.427,'lozenge'],[2.205,3.247,1.16,2.427,'boards']]},
    {panel:32,wash:0xbda989,windows:[[.16,1.682,1.226,2.683,'step'],[1.923,3.446,1.226,2.683,'boards']]}
  ],
  14:[
    {panel:31,wash:0xbba888,windows:[[.073,1.071,1.686,2.517,'slot'],[1.367,2.58,1.686,2.517,'slot']]},
    {blind:[1,1.29,.984,1]}
  ],
  2:[
    {panel:33,wash:0xb5a489,windows:[[-3.718,-1.804,1.456,2.392,'bars'],[-.938,.143,1.498,2.477,'boards'],
      [.385,1.129,1.498,2.477,'cross']]},
    {blind:[1,.917,.79,-1]},
    {panel:34,wash:0xc3af8f,windows:[[-3.955,-2.421,1.107,2.479,'boards'],[-2.144,-.861,1.107,2.479,'bars'],
      [-.411,.826,1.548,2.394,'cross']]},
    {panel:35,wash:0xb9ac99,windows:[[-3.926,-2.578,1.283,2.593,'boards'],[-2.244,.128,1.192,2.593,'lozenge']]}
  ],
  15:[
    {blind:[0,.881,.956,-1]},
    undefined,
    {blind:[0,.984,.753,1]},
    {blind:[1,1.428,.929,1]}
  ]
}

export function streetForBay(p,bay){
  if(!p?.refit)return p
  // The wider recessed weaving room wants a larger paper light too.
  // The study upstairs keeps its view clear of the hanging blind.
  if(p.type===2&&p.style===2)return bay===1||bay===2?p.refit:p
  if(p.type===15)return bay===0?p:p.refit
  return bay>=2?p.refit:p
}

const lights=(cuts,base)=>cuts.map(([l,r,sill,head],i)=>({
  id:base+i,x:(l+r)/2,y:(sill+head)/2,w:r-l,h:head-sill
}))

function prepare(p,type,style,[width,depth,floors],eave,mass){
  const volume=streetVolume(type,style,mass,width/2,depth/2,eave)
  const inset=volume?.inset??0,cut=volume?.cut
  if(inset)p={...p,recess:volume.recess}
  const {door,half,head,recess,outer,windows,upper=[]}=p
  const span=half+(recess?reveal:0)
  const front=lights(windows,0),upstairs=lights(upper,12)
  let shade
  if(p.blind){
    const [id,drop,fraction,side]=p.blind
    const [l,r,,head]=(p.upper??p.windows)[id]
    const w=(r-l)*fraction
    shade={x:(l+r+side*(r-l-w))/2,w,top:head+.059,drop,side}
  }
  const lightFaces=[front.filter((_,i)=>windows[i][4]!=='boards'),[],[],[]]
  const highFaces=[upstairs.filter((_,i)=>upper[i][4]!=='boards'),[],[],[]]
  // Rear light over the bed or bench. The tall house has a stair against
  // the rear wall. Keep this opening on the landing, clear of its treads.
  const rear=type===15?2.82:width*.23
  lightFaces[2].push({id:6,x:rear,y:style===0?2.25:1.96,w:type===15?.94:width*.21,h:style===0?.71:1.19})
  if(floors>1)highFaces[2].push({id:18,x:-1.69,y:5.99,w:1.74,h:1.27})
  const side=(style+type)%2?1:3
  lightFaces[side].push({id:side*3,x:side===1?.99:-.99,y:2.205,w:1.23,h:.724})
  if(floors>1)highFaces[4-side].push({id:12+(4-side)*3,x:1.09,y:6.24,w:1.42,h:.93})

  // The visibility solver works in metres relative to one common origin.
  // Keep the masonry between the work window and the recessed door opaque.
  const counter=windows.find(w=>w[4]==='hatch')
  const left=inset?-width/2:door-span,right=inset?cut:door+span
  const low=counter?Math.min(left,counter[0]):left,high=counter?Math.max(right,counter[1]):right
  const offset=(low+high)/2
  const sight={offset,half:(high-low)/2+.1,openings:[[left-offset,right-offset,.1,inset?eave:outer??head]]}
  if(recess||inset)sight.reveal={depth:recess+inset,lo:door-offset-half,hi:door-offset+half,top:head}
  let hatch
  if(counter){
    const [a,b,sill,lintel]=counter
    hatch={x:(a+b)/2,half:(b-a)/2,sill,lintel}
    sight.openings.push([a-offset,b-offset,sill,lintel])
  }
  // Hang the shade over the clear side of the centre aisle. The cord
  // is part of this ceiling, the light and paper shade share its position.
  const lamps=floors===1?[[.37,Math.min(2.65,(volume?.ceiling??eave)-.584),.172,0]]:undefined
  return {...p,type,style,width,depth,floors,eave,mass,volume,cut,inset,span,hatch,sight,lamps,shade,
    lights:front,upperLights:upstairs,lightFaces,highFaces}
}

// Fixed plans are shared by every instance and both levels of detail.
export function streetPlans(type,form,eave,mass=0){
  if(!streetTypes[type])return
  const id=4*type+mass
  if(!plans.has(id))plans.set(id,streetTypes[type].map((p,i)=>{
    if(!massOptions(type,i).includes(mass))return
    const plan=prepare(p,type,i,form,eave,mass)
    const repair=repairs[type]?.[i]
    if(repair&&mass<2)plan.refit=prepare({...p,...repair},type,i,form,eave,mass)
    return plan
  }))
  return plans.get(id)
}
export function streetHome(lot,form){
  const roof=lot.roof
  if(roof?.rowStyle===undefined||lot.courtBay===undefined||lot.annexes)return
  const p=streetPlans(lot.type,form,roof.tier?.eave??roof.eave,roof.mass)?.[roof.rowStyle]
  return streetForBay(p,lot.courtBay)
}

// Close all four walls around the exact cuts, including the second storey.
// The collision client also needs thin stops where the renderer puts paper.
export function streetShell(p,floor,emit,contacts=false){
  const {door,half,span,head,outer,recess,width,depth,wash,cut,inset}=p
  const eave=p.volume?.ceiling??p.eave
  const a=width/2,b=depth/2,entry=b-inset,z=entry-recess
  const low=door-span,high=door+span
  const split=p.upper?3.946:eave
  streetFooting(p,floor,emit)
  if(contacts&&p.shade){
    const {x,w,top,drop}=p.shade
    emit(x,b+.163,w+.106,.173,top+.057,top-drop-.121)
  }
  // A single post and a pair of ties carry the open end of a low pitch.
  // Keep the two L-shaped plans open to the sky beyond their own eaves.
  if(p.mass===1){
    const x=-a+.174,w=cut-x
    emit(x,b-.052,.327,.332,.384,.04,0x817667,'stone')
    emit(x,b-.052,.184,.19,eave-.132,.332,0x705039)
    emit(x+w/2,b-.052,w+.419,.196,eave-.058,eave-.254,0x533321)
    emit(x,b-inset/2,.143,inset+.232,eave-.034,eave-.211,0x785237)
    if(contacts)for(const u of [x+.246,cut-.246])
      emit(u,b-.052,.49,.123,eave-.246,eave-.591)
  }
  if(inset){
    emit(0,-inset/2,width,depth-inset,eave,eave-.116,0x543928)
    emit((cut+a)/2,b-inset/2,a-cut,inset,eave,eave-.116,0x543928)
    emit(cut+wall/2,b-inset/2,wall,inset,eave,floor,wash,'lime',3)
  }else emit(0,0,width,depth,eave,eave-.116,0x543928)
  // A pair of folding leaves keeps the throat behind a deep door clear.
  const fold=inset>0||recess>.45||half>.98
  const length=half/(fold?2:1)
  for(const s of [-1,1]){
    const w=fold?.124:.078
    emit(door+s*(half+w/2-.01),z-wall-length/2,w,length,head-.033,floor,0x754a32)
    if(recess){
      emit(door+s*(span-wall/2),entry-recess/2,wall,recess,outer,floor,wash,'lime',0)
      emit(door+s*(half+reveal/2),z-wall/2,reveal,wall,outer,floor,wash,'lime')
    }
  }
  if(recess){
    emit(door,entry-recess/2,span*2,recess,outer+.066,outer,0x674431)
    emit(door,z-wall/2,half*2,wall,outer,head,wash,'lime')
  }
  function course(face,bottom,top,cuts,left,right,offset=0){
    const extent=face%2?b:a-wall,d=(face%2?a:b)-wall/2-offset
    function fill(l,r,y,h,stop=false){
      if(r<=l||h<=y)return
      const w=r-l,x=(l+r)/2,t=stop?.077:wall
      const u=face===1||face===2?-x:x,v=face>=2?-d:d
      if(face%2)emit(v,u,t,w,h,y,wash,'lime',face)
      else emit(u,v,w,t,h,y,wash,'lime',face)
    }
    let cursor=left??-extent
    for(const [l,r,lo,hi,kind] of cuts){
      fill(cursor,l,bottom,top)
      fill(l,r,bottom,lo)
      fill(l,r,hi,top)
      if(contacts&&kind==='hatch')emit((l+r)/2,b+.05,r-l+.128,.56,lo+.055,lo-.052)
      else if(contacts&&kind!=='door')fill(l,r,lo,hi,true)
      cursor=r
    }
    fill(cursor,right??extent,bottom,top)
  }
  const cuts=[[low,high,floor,outer??head,'door'],...p.windows].sort((a,b)=>a[0]-b[0])
  if(inset){
    course(0,floor,split,[cuts[0]],-a+wall,cut+wall,inset)
    course(0,floor,split,p.windows,cut,a-wall)
  }else course(0,floor,split,cuts)
  if(p.upper)course(0,split,eave,p.upper)
  const apertures=lights=>lights.map(({x,y,w,h})=>[x-w/2,x+w/2,y-h/2,y+h/2,'paper'])
  for(let face=1;face<4;face++){
    course(face,floor,split,apertures(p.lightFaces[face]),undefined,face===3?b-inset:undefined)
    if(p.upper)course(face,split,eave,apertures(p.highFaces[face]))
  }
}
