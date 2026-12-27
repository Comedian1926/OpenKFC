import {washeMarket} from './washePlan.js'
import {washeHall,washeLinks} from './washeHalls.js'
import {eastWharfMarkets} from './eastWharf.js'
import {wharfHoist} from './wharfHoist.js'
import {southFairMarkets} from './southFair.js'
import {southFairHall} from './southFairHalls.js'
import {fairHall,fairLights} from './fairHalls.js'
import {coverMarket} from './marketRoofs.js'
import {northQuayPlan} from './northQuayPlan.js'
import {northQuayHall} from './northQuayHalls.js'
import {banquet} from './caiGallery.js'
import {guildHall} from './guildHalls.js'
import {loftSkirt,marketReturns} from './marketEdges.js'
import {crossMarkets} from './crossMarkets.js'
import {cookshop,fruitExchange} from './crossShops.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {hanging,teaService,table} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {bankEdge} from './riverCourseEast.js'
import {wineLoft,dwelling,rearGallery,yardWalls} from './rainbowRooms.js'
import {rainbow,quayHalls,freightPiers,passengerPiers,bankSteps,gangways,dispatchYards} from './bridgeMarket.js'

const sides=[-1,1],oak=0x593322,cedar=0x895034,brick=0x817872,lime=0xdbc49c
const dyes=[0x30585c,0xb06239,0x85392c,0xc99a54]
const roofForm={
  fruit:{hip:.95,wing:.73,tint:0x787466},
  cook:{hip:.36,wing:.51,tint:0x656d6f},
  inn:{hip:.81,wing:1.03,tint:0x606d70},
  home:{hip:.1,wing:.25,tint:0x77746a},
  store:{hip:.24,wing:.24,tint:0x666568},
  shed:{hip:.36,wing:.19,tint:0x887669},
  tea:{hip:.72,wing:.88,tint:0x697779},
  cloth:{hip:.5,wing:.48,tint:0x747679}
}

// +Z faces the towpath on either bank. The same local offsets place all
// contacts, including those inside the open-sided transfer sheds.
function hall(m,n,far,lot,obstacle,origin=rainbow){
  const {x,z,w,d,eave:h,rise,use}=lot
  const dir=lot.dir??-Math.sign(z),a=w/2-.16,b=d/2-.16
  const store=use==='store',shed=use==='shed'||use==='fruit',tea=use==='tea'
  const form=roofForm[use],bays=store||use==='inn'?5:3,pitch=2*a/bays
  const block=(u,v,width,depth,top,bottom=0,roof)=>
    obstacle(origin.x+x+dir*u,origin.z+z+dir*v,width,depth,top,bottom,roof)
  const north=northQuayPlan(lot)
  if(north)return northQuayHall(m,n,far,block,lot,north)
  if(use==='hoist')return wharfHoist(m,n,far,block,lot)
  if(lot.id.startsWith('south-fair/'))return southFairHall(m,n,far,block,lot)
  if(use==='books'||use==='stage')return fairHall(m,n,far,block,lot)
  if(use==='banquet')return banquet(m,n,far,block,lot)
  if(!form)return guildHall(m,n,far,block,lot)
  coverMarket(m,far,block,lot,form)
  n.face(dir>0?0:2,x,z)
  const wall=store?0xb09670:lime,post=tea||use==='inn'?0x923e2b:oak
  m.box(0,-.075,0,w+.48,.19,d+.48,brick,'stone')
  block(0,0,w+.48,d+.48,.02)
  if(!shed){
    if(use!=='cook'){
      m.box(0,h/2,-b,w,h,.18,wall,'lime')
      block(0,-b,w,.18,h)
      far.box(0,h/2,-.85,w,h,d-1.7,wall,'lime')
    }else for(const s of sides)far.box(s*pitch,h/2,-.85,pitch,h,d-1.7,wall,'lime')
    for(const s of sides){
      const length=d-(tea?2.65:.55)
      m.box(s*a,h/2,-b+length/2,.17,h,length,wall,'lime')
      block(s*a,-b+length/2,.17,length,h)
      for(const v of [-b,0]){
        m.box(s*a,h/2,v,.28,h,.27,post)
        n.beam([s*a,h-1.13,v],[s*(a-.92),h-.29,v],.14,.16,cedar)
      }
      m.box(s*a,.32,-b+length/2,.23,.6,length,brick,'stone')
    }
  }
  for(const s of sides){
    m.box(0,h-.23,s*b,w+.56,.37,.26,post)
    n.box(0,h-.46,s*b,w+.32,.09,.28,cedar)
    for(let i=0;i<=bays;i++){
      const u=-a+i*pitch
      if(s>0||shed){
        m.box(u,h/2,s*b,.23,h,.23,post)
        block(u,s*b,.26,.26,h)
        n.box(u,.2,s*b,.36,.38,.36,brick,'stone')
        n.box(u,h-.19,s*b,.35,.25,1.3,cedar)
        for(const k of sides)n.beam([u,h-1,s*b],[u+k*.66,h-.36,s*b],.105,.15,cedar)
        if(i===0||i===bays)far.box(u,h/2,s*b,.26,h,.26,post)
      }
      if(s>0){
        m.box(u,h-.18,0,.21,.26,d+.73,oak)
        // End trusses under a hipped roof terminate below the short side pitch.
        const apex=h-.19+rise*Math.min(.62,(a+1-Math.abs(u))/(b+1)*.52)
        n.beam([u,h-.25,-b],[u,apex,0],.12,.13,cedar)
        n.beam([u,apex,0],[u,h-.25,b],.12,.13,cedar)
      }
    }
  }
  far.box(0,h-.33,b,w,.54,.32,post)
  if(!shed)marketReturns(m,n,lot,a,b,h,pitch,post)
  if(lot.gallery)rearGallery(m,n,far,block,a,b,store)
  if(use==='inn'){
    wineLoft(m,n,far,block,a,b,pitch)
    loftSkirt(m,n,far,block,a,b)
  }
  else if(use==='home')dwelling(m,n,block,a,b,h,pitch)
  else if(use==='cook')cookshop(m,n,block,a,b,pitch)
  else if(use==='fruit')fruitExchange(m,n,block,a,b,pitch)
  else if(store){
    // Five bays, a high central loading throat and four ventilated shutters.
    for(const s of sides)for(const j of [1,2]){
      const u=s*j*pitch
      m.box(u,1.68,b,pitch-.2,3.33,.13,cedar)
      block(u,b,pitch-.2,.13,3.36)
      for(let k=-3;k<=3;k++)n.box(u+k*pitch/8,1.69,b+.079,.036,3.28,.04,oak)
      for(const y of [.41,2.89,3.38])m.box(u,y,b,pitch-.12,.15,.21,oak)
      for(let k=-2;k<=2;k++)n.box(u+k*pitch/6,(h+2.97)/2,b,.08,h-3.74,.09,oak)
    }
    for(const s of sides){
      const u=s*a*.6
      m.box(u,.165,0,3.46,.29,d-2,oak)
      block(u,0,3.46,d-2,2.26)
      for(let j=0;j<3;j++)for(let k=0;k<3-j%2;k++){
        const offset=(k-1+(j%2)*.5)*1.1
        m.box(u+offset,.62+j*.64,0,1.06,.62,d-2.3,j===1?0x9b734b:0xc19a68)
        for(const t of sides)n.box(u+offset+t*.31,.62+j*.64,0,.055,.65,d-2.34,oak)
      }
    }
  }else if(shed){
    // Cross-loading, open at both ends, with a clear carry lane down the middle.
    for(const s of sides){
      const u=s*a*.64
      for(const v of [-1.32,1.32])m.box(u,.43,v,2.5,.82,.19,oak)
      m.box(u,.89,0,2.7,.14,3.36,cedar)
      block(u,0,2.7,3.36,.96)
    }
  }else for(const s of sides){
    const u=s*pitch
    if(tea){
      silkLamp(n,s*pitch*.5,h-.46,b+.38,1.06)
      for(const v of [-1.48,1.48]){
        const top=table(m,u,.02,v,2.08,.91,true)
        teaService(n,u,top+.006,v)
        block(u,v,2.08,.91,1.04)
        for(const t of sides){
          m.box(u,.244,v+t*.91,1.76,.45,.3,cedar)
          block(u,v+t*.91,1.76,.3,.47)
        }
      }
    }else{
      m.box(u,.485,b-.77,pitch-.42,.93,1.17,cedar)
      block(u,b-.77,pitch-.42,1.17,1.24)
      for(let k=-1;k<=1;k++){
        const t=u+k*pitch*.27
        hanging(n,t,h-.53,b-.11,pitch*.25,1.4+.23*k,k+1+(s>0?1:0),.045,true)
        for(let j=0;j<3;j++)m.box(t,1+j*.093,b-.87,pitch*.24,.09,.84,dyes[(k+1+j)%4],'loom')
      }
    }
  }
  for(const out of [m,n,far])out.face(0)
}

// The leading edge sits outside the navigable centre. Keep the centreline
// open between the lifting frame and the warehouse on the opposite side.
function wharf(m,n,far,{x,z,w,d},obstacle,passenger=false,customQuays=false){
  if(passenger){
    const form={hip:.87,wing:.8,tint:0x586667}
    for(const out of [m,far])tiledRoof(out,8.8,5.5,1.88,'house',3.46,x,null,false,z,0,false,0,form)
    obstacle(rainbow.x+x,rainbow.z+z,8.8,5.5,5.34,3.1,{...form,hw:4.4,hd:2.75,rise:1.88,eave:3.46})
  }
  const dir=-Math.sign(z),edge=d/2-.26
  for(const out of [m,n,far])out.face(dir>0?0:2,x,z)
  const block=(u,v,width,depth,h,min=0)=>obstacle(rainbow.x+x+dir*u,rainbow.z+z+dir*v,width,depth,h,min)
  far.box(0,-.27,0,w,.54,d,oak)
  m.box(0,-.33,0,w,.34,d,oak)
  const count=Math.ceil(w/.34),step=w/count
  for(let i=0;i<count;i++)m.box((i+.5)*step-w/2,-.081,0,step-.009,.162,d,i%3?0x936042:0x805236)
  for(const s of sides){
    const u=s*(passenger?3.54:2.56)
    if(!passenger){
      for(const out of [m,far])out.box(u,2.03,.58,.3,4.06,.3,oak)
      block(u,.58,.32,.32,4.06)
      for(const t of sides){
        m.beam([u,.12,.58+t*1.55],[u,2.38,.58],.18,.18,cedar)
        block(u,.58+t*.78,.2,1.56,2.38)
      }
    }else{
      for(const t of sides){
        for(const out of [m,far])out.box(u,1.73,t*1.94,.23,3.46,.23,oak)
        block(u,t*1.94,.23,.23,3.46)
        n.beam([u,2.5,t*1.94],[u-s*.84,3.17,t*1.94],.14,.18,cedar)
      }
      m.box(0,3.28,s*1.94,7.48,.25,.22,cedar)
      m.box(u,3.26,0,.25,.25,4.64,oak)
      m.box(u,.28,0,.74,.54,3.78,cedar)
      block(u,0,.74,3.78,.55)
      silkLamp(n,u,3.24,2.38,.97)
    }
    for(let j=0;j<4;j++){
      const a=s*(j+.5)*(w-1)/8
      m.box(a,-.87,edge,.3,2.68,.32,oak)
      block(a,edge,.3,.32,.47)
      for(let k=0;k<3;k++)n.box(a,.12+k*.06,edge,.34,.048,.36,0xbaa06c)
    }
    if(passenger||customQuays&&x===-42&&z===12)continue
    for(let j=0;j<3;j++){
      const a=s*(4.1+j*.98)
      for(let k=0;k<(j===1?3:2);k++){
        m.box(a,.29+.54*k,-.69,.94,.52,1.46,0xbd9564)
        for(const t of sides)n.box(a+t*.29,.29+.54*k,-.69,.05,.54,1.48,oak)
      }
      block(a,-.69,.94,1.48,j===1?1.64:1.11)
    }
  }
  if(!passenger){
    for(const out of [m,far])out.box(0,4.04,.58,6.42,.32,.38,cedar)
    block(0,.58,6.42,.38,4.2,3.88)
    m.box(-1.73,3.7,.58,.35,.53,.33,oak)
    n.box(-1.73,2.37,.58,.055,2.22,.055,0xb69765)
  }
  for(const out of [m,n,far])out.face(0)
}

// The narrow gangboard is independent of the vessel's moving hull. Its
// bottom shoe laps the deck so a small heave will not break the walkway.
function gangboard(m,n,far,{x,z,dir,width,run,shoe,drop}){
  const end=z+dir*run,foot=end+dir*shoe
  function plank(out,u,w,thickness,tint,lower=0){
    const y=-lower-thickness/2
    out.beam([x+u,y,z],[x+u,y-drop,end],w,thickness,tint,'wood',true)
    out.box(x+u,y-drop,(foot+end)/2,w,thickness,shoe,tint)
  }
  plank(far,0,width,.14,cedar)
  for(const j of [-1,0,1])plank(m,j*width/3,width/3-.007,.082,j?0xa6784e:0x936042)
  for(const s of sides)plank(m,s*.36,.109,.108,oak,.08)
  for(let j=0;j<7;j++){
    const t=(j+.5)/7
    n.box(x,.013-drop*t,z+dir*run*t,width-.023,.032,.053,0x714329)
  }
  for(const dz of [.09,shoe-.09])m.box(x,-drop-.105,end+dir*dz,width,.077,.114,oak)
}

// The bank lip follows the surveyed edge, including at the last bend.
// The six stone treads meet the deck on one side and open water below.
function steps(m,n,far,obstacle,{x,side,width,count,rise,run}){
  const bank=bankEdge(x,side)
  for(let j=0;j<count;j++){
    const z=bank-side*((j+.5)*run-.22),top=-rise*j
    m.box(x,top-.26,z,width,.52,run,j%2?0x897c68:0x787163,'stone')
    obstacle(rainbow.x+x,rainbow.z+z,width,run,top,-1.63)
  }
  for(const out of [m,far]){
    const u=x+width/2+1.74,v=bankEdge(u,side)
    out.box(u,-.84,v-side*.23,3.48,1.63,.85,0x656158,'stone')
    out.box(u,-.083,v-side*.23,3.51,.19,.96,brick,'stone')
  }
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const u=x+width/2+.44+i*.87
    n.box(u,-.27-j*.29,bankEdge(x+width/2+1.74,side)-side*.68,.85,.276,.137,
      j>1?0x4d5146:i%2?0x797363:0x8b8273,'stone')
  }
}

export function riverfront(root,materials,obstacle,low,customQuays=false){
  // Short reaches avoid forcing both ends to full detail at once.
  const reaches=[-144,-96,-48,0,48,96,144].map(cx=>{
    const m=meshWriter(materials,921+cx),n=meshWriter(materials,907+cx),far=meshWriter(materials)
    const local=lot=>Math.round(lot.x/48)*48===cx
    const lots=quayHalls.filter(local),piers=freightPiers.filter(local)
    for(const lot of lots)hall(m,n,far,lot,obstacle)
    for(const pier of piers)wharf(m,n,far,pier,obstacle,false,customQuays)
    for(const pier of passengerPiers.filter(local))wharf(m,n,far,pier,obstacle,true)
    for(const ramp of gangways.filter(local))gangboard(m,n,far,ramp)
    for(const stair of bankSteps.filter(local))steps(m,n,far,obstacle,stair)
    for(const yard of dispatchYards.filter(local)){
      yardWalls(m,n,far,(x,z,...shape)=>obstacle(rainbow.x+x,rainbow.z+z,...shape),yard)
    }
    const main=m.finish('汴河·栈街'),fine=n.finish('汴河·栈街近景'),shell=far.finish('汴河·栈街远景')
    main.userData.lots=lots.map(lot=>lot.id)
    for(const mesh of fine.children){mesh.castShadow=false;mesh.layers.set(1)}
    for(const mesh of shell.children)mesh.castShadow=false
    root.add(main,fine,shell)
    return {cx,main,fine,shell}
  })
  return (p,zoom)=>{
    if(!root.visible)return
    for(const {cx,main,fine,shell} of reaches){
      const range=Math.hypot(p.x-rainbow.x-cx,p.z-rainbow.z,p.y-3)
      const scale=Math.min(2,Math.max(.85,zoom))
      main.visible=range<(low?85:118)*scale+(main.visible?9:0)
      fine.visible=main.visible&&range<(low?57:76)*scale+(fine.visible?6:0)
      shell.visible=!main.visible
    }
  }
}

// Batch the markets separately from the bridge. Keep the full roofs
// and massing in the distant draw and skip invisible near interiors.
export function crossStreetHalls(scene,materials,obstacle,low){
  const origin={x:0,z:0}
  const groups=[...crossMarkets,...southFairMarkets,...eastWharfMarkets,washeMarket].map(({x,z,name,lots})=>{
    const m=meshWriter(materials,137+x),n=meshWriter(materials,181+x),far=meshWriter(materials)
    if(lots===washeMarket.lots){
      for(const lot of lots)washeHall(m,n,far,obstacle,lot)
      washeLinks(m,n,far,obstacle,lots)
    }else{
      for(const lot of lots)hall(m,n,far,lot,obstacle,origin)
      fairLights(m,n,name)
    }
    const main=m.finish(name),fine=n.finish(name+'·近景'),shell=far.finish(name+'·远景')
    main.userData.lots=lots.map(h=>h.id)
    for(const o of fine.children){o.castShadow=false;o.layers.set(1)}
    for(const o of shell.children)o.castShadow=false
    scene.add(main,fine,shell)
    const radius=Math.max(...lots.map(lot=>Math.hypot(x-lot.x,z-lot.z)))
    return {main,fine,shell,x,z,radius}
  })
  return (p,zoom)=>{
    for(const {main,fine,shell,x,z,radius} of groups){
      const d=Math.hypot(p.x-x,p.z-z,p.y-3)-radius
      main.visible=d<(low?72:110)*zoom+(main.visible?8:0)
      fine.visible=d<(low?36:56)*zoom+(fine.visible?6:0)
      shell.visible=!main.visible&&d<(low?420:640)*zoom+Math.max(0,p.y-30)
    }
  }
}
