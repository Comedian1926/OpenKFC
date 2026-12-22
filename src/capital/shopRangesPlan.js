import {forms,roofs,span} from './compounds.js'
import {openGallery,porchLevel} from './tradeGallery.js'
import {rearDoor,rearHalf,yardShop} from './yardPassage.js'

// Centimetres in the finished page, never a parcel index or a random draw.
// A different trade, roof tier or service arrangement must fall back intact.
const addresses=[
  ['-3/1/-41711/16735',7,'客店','screen'],
  ['-3/1/-41687/18111',7,'花果','lane'],
  ['-3/1/-41828/19513',11,'蒸餅','hatch'],
  ['-3/1/-41676/20916',7,'茶坊','booth'],
  ['-3/1/-41753/22385',11,'客店','lobby'],

  ['13/-17/196035/-244407',16,'香藥','hatch'],
  ['13/-17/197124/-244367',17,'花絹','lane'],
  ['13/-17/198299/-244242',23,'筆墨','screen'],
  ['13/-17/199908/-244157',17,'茶坊','booth'],
  ['13/-17/201023/-243997',16,'客店','lobby'],
  ['14/-17/202454/-243915',17,'花絹','hatch'],
  ['14/-17/203653/-243781',23,'茶坊','booth'],
  ['14/-17/204813/-243752',9,'客店','screen'],

  ['-18/0/-249782/6726',16,'竹器','lane',true],
  ['-18/0/-250848/6894',23,'邸店','lobby'],
  ['-18/0/-253535/7305',7,'邸店','hatch',true],
  ['-18/0/-255024/7401',16,'糧斛','lane'],
  ['-18/0/-257349/7505',7,'酒肆','booth',true],
  ['-18/0/-258510/7408',16,'瓷器','screen']
]

// Distances run inwards from the old facade. The shop frame, its wares and
// the rear workshop are separate assemblies. Keep their original local axes.
const patterns={
  screen:{name:'折屏内堂',inset:.06,depth:5.33,projection:1.18},
  lane:{name:'穿巷双门',inset:.29,depth:5.12,projection:1.73},
  hatch:{name:'偏门支窗',inset:.66,depth:5.58,projection:1.34},
  booth:{name:'横案茶座',inset:.41,depth:5.25,projection:1.94},
  lobby:{name:'退堂深廊',inset:1.36,depth:5.81,projection:1.08}
}

function planFor(type,pattern,through){
  const [w,d,floors]=forms[type],k=w/10,loft=floors>1,eave=roofs[type].eave
  const {name,inset,depth,projection}=patterns[pattern]
  const back=through?4.93:Math.min(depth,d-.19)
  const door=pattern==='lane'?.88:pattern==='hatch'?-.64:0
  const scale=(w-2*Math.abs(door))/10
  // Compress only the display case returns under a stair landing.
  const returnScale=loft?(1.57-inset)/1.57:1
  const end=inset+1.57*returnScale
  const front=loft?1.78:end+.19
  const stockScale=(back-front)/(4.93-1.74)
  const stockStart=front-1.74*stockScale
  const stock=a=>stockStart+a*stockScale
  const parts=[],posts=[],doors=[door],fittings=[]
  function block(l,r,a,b,h,min=0){parts.push([l,r,a,b,h,min])}
  function post(x,a){
    posts.push([x,a])
    block(x-.16,x+.16,a-.16,a+.16,3.35)
  }
  function fit(kind,x,a,width,depth,height,base=0){
    fittings.push({kind,x,a,width,depth,base})
    block(x-width/2,x+width/2,a-depth/2,a+depth/2,height+base,base)
  }
  block(-w/2,w/2,-.24,back,.24)
  for(const s of [-1,1]){
    const x=s*(w/2-.09),u=door+3.12*s*scale
    block(x-.1,x+.1,0,back,loft?3.64:eave)
    block(u-1.97*scale,u+1.97*scale,inset-.18,end+.03,2.96)
    if(!loft)post(s*(w/2-.22),.16-projection)
    else block(s*(w/2-.21)-.17,s*(w/2-.21)+.17,-2,-1.66,3.64)
  }
  if(pattern==='lane'){
    doors.push(-w/2+door)
    post(-w/2+2*door,.06)
  }else if(pattern==='hatch'){
    fit('cupboard',w/2-.69,.95,.99,1.9,2.78)
  }else if(pattern==='lobby'){
    for(const s of [-1,1]){
      post(s*.185*w,.08)
      fit('bench',s*.34*w,.72,.234*w,.43,.79)
    }
  }else if(pattern==='screen'){
    // Opening at the rear end of the partition leads into a separate alcove.
    fit('screen',-1.38*k,end+.67,.13,1.34,2.73)
    fit('bench',-3.21*k,end+.41,1.9*k,.48,.79)
  }else if(pattern==='booth'){
    fit('tea',-3.32*k,through?2.53:3.22,1.37*k,.7,1.27)
  }
  // Furnish the loggia ends, leaving the gallery sill and stair axis open.
  if(loft){
    if(pattern==='booth')fit('tea',1.99,-.88,1.15,.66,1.03,porchLevel)
    if(pattern==='screen')fit('bench',-1.92,-.61,1.16,.45,.55,porchLevel)
    if(pattern==='lane'||pattern==='hatch'){
      const side=pattern==='lane'?-1:1
      fit('silk',side*2.01,-1.33,1.24,.26,2.43,porchLevel)
    }
  }
  for(const x of doors){
    const half=x===door?1.22*scale:.73
    block(x-half,x+half,-.67,-.24,.136)
    block(x-half,x+half,-.18,0,.273)
  }
  // Stock occupies the same transform as the shared bench and hanging.
  block(-1.23*k,1.23*k,stock(4.48),back,2.69)
  if(!loft)block(1.42*k,4.43*k,front,back,2.9)
  if(through){
    const left=(rearDoor-rearHalf)*k,right=(rearDoor+rearHalf)*k
    block(-w/2,left+.04,back,d,eave)
    block(right-.04,w/2,back,d,eave)
    block(left,right,back,d,.24)
    block(left-.12,right+.12,d,d+.53,.174)
    block(-4.93*k,-4.23*k,stock(1.91),stock(4.49),2.49)
    block(left,right,back,d,eave,2.58)
  }else{
    block(-w/2,w/2,back,d,loft?3.64:eave)
    block(-4.24*k,-1.66*k,stock(4.22),stock(4.92),2.49)
  }
  block(-w/2,w/2,-.24,end,loft?3.64:eave,2.56)
  if(!loft){
    block(-w/2,w/2,end,back,eave,2.79)
    block(-w/2,w/2,-projection,0,3.62,2.85)
    block(-1.36,1.36,-2.04,-projection,3.62,2.95)
  }
  return {type,pattern,name,w,d,loft,eave,through,back,inset,projection,door,doors,
    scale,returnScale,end,stockStart,stockScale,parts,posts,fittings}
}

const byX=new Map()
export const shopRanges=addresses.map(([id,type,trade,pattern,through=false])=>{
  const [i,j,x,z]=id.split('/').map(Number)
  const plan={id,i,j,x,z,trade,...planFor(type,pattern,through)}
  if(!byX.has(x))byX.set(x,[])
  byX.get(x).push(plan)
  return plan
})

export function shopRangeAt(lot){
  if(!lot.trade||!lot.roof||lot.house||lot.guard||lot.roof.tier)return
  const column=byX.get(Math.round(lot.x*100))
  if(!column)return
  for(const p of column){
    if(Math.round(lot.z*100)===p.z&&p.type===lot.type&&p.trade===lot.trade&&
      Math.floor(lot.x/span)===p.i&&Math.floor(lot.z/span)===p.j&&
      !!yardShop(lot)===p.through&&openGallery(lot)===p.loft)return p
  }
}
