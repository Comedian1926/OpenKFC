import {Box3} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {publicPlan} from '../architecture/publicHall.js'
import {sites} from './bridgeQuarter.js'
import {frontageFor} from './neighbourhoods.js'
import {marketPorches} from './marketPorches.js'
import {distanceGate} from './fixedLayout.js'

const ink=0x48271e,elm=0x905132,brass=0xd5a55b,red=0x923422,jade=0x39615c
const sides=[-1,1]
// The trade and bay come from the existing survey. The shades, brocade
// cuts and joinery are original designs, not a reconstruction of a plate.
const drum={r:.354,h:.72,neck:.73,steps:12,trim:red,cloth:1}
const melon={r:.32,h:.416,neck:.48,steps:12,trim:0x994224,cloth:3}
const prism={r:.232,h:.704,neck:.91,steps:6,trim:jade,cloth:2}
const basket={...prism,r:.269,h:.425,neck:.81,trim:0x6e4d2c}

// A single wick per shade. Keep the silk on its full vertical UV range,
// including on the squat fruit lamps. The caps close both ends of the cage.
function lantern(m,low,form,x,y,z,size,drop){
  const {trim,neck}=form,r=form.r*size,h=form.h*size
  const n=low?6:form.steps,top=y-drop,bottom=top-h
  const shoulder=form===melon?.24:.13
  const rings=[[neck*r,0],[r*.92,h*shoulder],[r,h*.5],[r*.92,h*(1-shoulder)],[neck*r,h]]
  if(form.steps===6||low)rings.splice(2,1)
  m.lampAnchor(x,top-h/2,z,size*(form===drum?1:.78))
  m.hanging(y,-size,x,z)
  m.box(x,y-drop/2,z,.035,drop,.035,ink)
  m.lathe(x,bottom,z,rings,0xffefcf,'lantern',n)
  const a=neck*r+.017
  for(const s of sides){
    const edge=s<0?bottom:top
    m.lathe(x,edge,z,[[a,-.026],[a,.026]],trim,'wood',n)
    if(!low)m.lathe(x,edge,z,[[a-.003,-.012],[a+.005,.009]],brass,'wood',n)
    const lid=edge+s*.026,point=i=>[x+a*Math.sin(i*2*Math.PI/n),lid,z+a*Math.cos(i*2*Math.PI/n)]
    const center=[x,lid,z]
    for(let i=0;i<n;i++)m.quad('wood',ink,point(i),point(i+s),center,center)
  }
  if(!low&&form.steps===6){
    for(let i=0;i<n;i++){
      const t=i*2*Math.PI/n,u=x+r*.92*Math.sin(t),v=z+r*.92*Math.cos(t)
      m.box(u,top-h/2,v,.019,h,.019,ink)
    }
  }
  m.lathe(x,bottom,z,[[.047,-.206*size],[.017,-.092*size],[.039,-.07*size],[.018,-.02]],red,'wood',6)
  m.hanging()
}

// One bolt between two ties. The folds gather at the pins. A contrasting
// woven border follows the lower edge, with no characters on the reverse.
function valance(m,low,x,y,z,span,form){
  const count=low?10:24,u0=form.cloth*.25+.006
  const sag=form===drum?.38:.18
  function edge(t,hem){
    const wave=Math.sin(Math.PI*t)
    return [x+span*(t-.5),y-.04-(sag*wave+.142+.032*Math.cos(t*8*Math.PI))*hem,
      z+.022+wave*(.079+.044*Math.sin(t*10*Math.PI))*hem]
  }
  for(let i=0;i<count;i++){
    const a=i/count,b=(i+1)/count
    m.quad('loom',form.steps===6?0xbaccbc:0xffd897,edge(a,1),edge(b,1),edge(b,0),edge(a,0),
      [u0+a*.238,.017,u0+b*.238,.39])
    if(!low)m.beam(edge(a,1),edge(b,1),.019,.024,brass)
  }
}

// Stitched panels on the projecting wine galleries. Keep the cloth
// above the bar and the lamps clear of the folds at the leading edge.
function cover(m,low,x,y,z,span){
  const runs=low?2:4,panels=span>4?7:5
  const edge=(i,t)=>[x+(i/panels-.5)*span,y+.056+.222*(1-t)-.104*Math.sin(t*Math.PI),.14+(z-.14)*t]
  for(let i=0;i<panels;i++){
    const u=i%2?.253:.753
    for(let j=0;j<runs;j++){
      const a=j/runs,b=(j+1)/runs
      m.quad('loom',i%2?0xc27551:0xe3b97c,edge(i,b),edge(i+1,b),edge(i+1,a),edge(i,a),
        [u,.94-.91*b,u+.24,.94-.91*a])
    }
  }
  m.box(x,y+.262,.14,span+.09,.08,.085,ink)
  for(const s of sides){
    const i=s<0?0:panels
    for(let j=0;j<runs;j++)m.beam(edge(i,j/runs),edge(i,(j+1)/runs),.044,.053,elm)
  }
}

// Fasten the cheek plates to a continuous header, then run the arms
// under the soffit. No extra uprights on the pavement or balcony.
function rack(m,low,x,header,y,reach,span,form,size,{central=false,fruit=false}={}){
  const half=span/2,paint=form.trim
  if(form===drum)cover(m,low,x,y,reach,span-.24)
  for(const s of sides){
    const u=x+s*(half-.12),foot=y-(fruit?.06:reach>1.6?.45:.34)
    m.box(u,(header+foot)/2,.084,.141,header-foot+.12,.21,ink)
    m.box(u,y,reach/2,.116,.115,reach+.19,elm)
    // Brace the fruit rack off the outer spar without piercing its roof.
    if(fruit)m.beam([u,2.8,1.43],[u,y-.026,1.54],.075,.084,paint)
    else m.beam([u,foot,.122],[u,y-.025,reach*.69],.084,.092,paint)
    if(!low)m.box(u,y,reach+.105,.143,.148,.047,brass)
  }
  m.box(x,y,reach,span+.36,.129,.138,paint)
  if(!low){
    m.box(x,y+.043,reach+.074,span+.36,.018,.018,brass)
    for(const s of sides)m.box(x+s*(half+.124),y,reach,.058,.15,.169,ink)
  }
  if(span<1.5){
    lantern(m,low,form,x,y,reach,size,.178)
    return
  }
  const inset=form.r*size+.11
  if(central){
    // An open centre below the large wine lamp, flanked by shorter swags.
    for(const s of sides)valance(m,low,x+s*half*.5,y,reach,half-2*inset,form)
    lantern(m,low,drum,x,y,reach,size,.335)
  }else valance(m,low,x,y,reach,span-2*inset,form)
  for(const s of sides)lantern(m,low,form,x+s*half,y,reach,central?size*.74:size,
    fruit?(s>0?.22:.14):form===melon&&s>0?.285:.197)
}

function bridgeRow(m,low){
  // Reed screens, a grain hoist and a rolled blind face the existing
  // five strings. Keep clear of their poles at z=24.41 and the stalls.
  for(const id of [28032621,1146956245,2407583516]){
    const [x,z]=sites.get(id)
    if(id===1146956245){
      m.face(2,x,z-4*.885-.48)
      rack(m,low,-.87,7.52,7.01,1.68,4.12,drum,1.13)
    }else{
      const {design}=frontageFor({x,z,addressId:id,w:10,d:8,side:2,shop:true})
      m.face(2,x,z-4)
      if(id===28032621)rack(m,low,design.at,3.51,3.42,1.34,.79,basket,.75)
      else rack(m,low,design.shift-.314*design.span,3.53,3.45,1.51,2.17,basket,.73)
    }
  }
  // Fengle Hall beyond the gate. Turn one bay around the west corner
  // so the wine gallery also reads when approaching along the towpath.
  const [,middle,upper]=publicPlan('丰乐楼').levels
  m.face(2,66,31-middle.d/2-.48)
  for(const s of sides)rack(m,low,s*middle.w*.225,7.233,6.95,1.8,3.52,drum,1.22)
  m.face(3,66-middle.w/2-.48,31)
  rack(m,low,-1.28,7.233,6.95,1.72,3.62,drum,1)
  m.face(2,66,31-upper.d/2-.48)
  rack(m,low,0,11.52,11.06,1.67,6.38,drum,1.28,{central:true})
}

function westBank(m,low){
  // The brewer already has twin square lights below. The broth shop
  // has no upper floor and keeps its wine flag on the other side.
  const [x,z]=sites.get(2605860456)
  m.face(0,x,z+4*.885+.48)
  rack(m,low,0,7.52,7.02,1.49,5.74,drum,1.12,{central:true})
  const [u,v]=sites.get(779923162)
  m.face(0,u,v+4)
  rack(m,low,-1.39,3.52,3.44,1.36,.82,melon,.82)
  // Shop 2969124924 and 3859594114 keep their original seeded centres
  // (core-inventory-r257). The fruit awning and the seven samples on the
  // picture rail occupy the lower display. Hang above the balustrades.
  m.face(2,-69,30.656002292688935-4*.885-.48)
  rack(m,low,-1.47,7.52,7.02,1.3,3.05,melon,1.12)
  m.face(2,-56,30.972777303587645-4*.885-.48)
  rack(m,low,2.19,7.52,7.08,1.18,.81,prism,.86)
}

function avenue(m,low){
  // The six surveyed shops in wards.blocks face one another. At 166 m
  // the intermediate eaves are lower than the terminal roofs either side.
  for(const side of [-1,1])for(const z of [143,166,188]){
    const {trade}=frontageFor({x:-16*side,z,w:14,d:10,side,shop:true})
    m.face(side===1?1:3,side*(-16+5*.885+.48),z)
    const top=z===166?7.233:7.52
    if(trade==='花果')rack(m,low,-2.5,top,7.02,1.38,3.97,melon,1.07)
    else if(trade==='茶坊')rack(m,low,z===166?2.6:-3.83,top,6.91,1.39,z===166?3.88:.86,prism,.96)
    else if(trade==='湯餅')rack(m,low,1.46,top,7.03,1.55,4.73,drum,1)
    else rack(m,low,z===166?-2.95:3.12,top,6.94,1.3,z===166?.85:3.3,melon,1.15)
  }
}

// One off-centre trading bay, leaving the middle name board and its
// brackets exposed. Fruit merchants enter through the right-hand bay.
// Wine lofts already have lamps and split tablets at ground level.
function porches(m,low,ids){
  for(const id of ids){
    const {x,z,dir,b,pitch,eave,use,trade}=marketPorches.find(p=>p.id===id)
    m.face(dir>0?0:2,x,z+dir*b)
    const head=eave-.23
    if(use==='inn'){
      const wine=trade==='酒肆'
      if(id==='pan-west-54'){
        // Face the approach from the fruit counters. The eastern bay
        // above the side alley remains dark beside the hanging silk.
        rack(m,low,-pitch*.55,head,6.88,1.58,pitch*1.58,drum,1.21)
      }else rack(m,low,0,head,6.98,1.49,pitch*(wine?2.1:1.46),drum,wine?1.17:1,{central:wine})
    }else if(use==='cook'){
      const pair=trade==='湯餅'
      rack(m,low,pitch,head,3.99,1.42,pair?pitch*.67:.86,pair?drum:melon,1.05)
    }else if(use==='fruit'){
      const single=trade==='花果'||pitch<3
      rack(m,low,single?-.35*pitch:-.79*pitch,head,3.436,1.84,single?.86:pitch*.78,melon,.72,{fruit:true})
    }else if(use==='tea'){
      rack(m,low,trade==='素茶'?-pitch:pitch,head,3.78,1.28,.79,prism,.91)
    }else if(use==='cloth'){
      const silk=trade==='花絹'
      rack(m,low,silk?pitch:-pitch,head,3.47,1.23,silk?.87:pitch*.6,basket,.75)
    }
  }
}

// Build inside the existing fixtures.collect(solid,scene) capture. Each
// group carries world-space lamp marks on the same frame as the silk.
// No duplicate entry in the old central volume, nor per-lamp scene lights.
export function duskMarket(scene,art,low){
  const cells=[]
  function batch(name,draw){
    const m=meshWriter(art)
    draw(m,low)
    const group=m.finish('夜肆·'+name)
    for(const mesh of group.children){
      mesh.castShadow=false
      mesh.layers.set(1)
      if(mesh.material===art.lantern)mesh.layers.enable(0)
    }
    scene.add(group)
    cells.push({mesh:group,bounds:new Box3().setFromObject(group),radius:low?69:96})
  }
  batch('州桥东街',bridgeRow)
  batch('州桥西街',westBank)
  batch('朱雀六铺',avenue)
  batch('南御街西市',m=>porches(m,low,['south-arcade--111','south-arcade--96','south-arcade--73',
    'south-arcade--58','south-dyers--51','south-dyers--28','south-arcade--20']))
  batch('南御街东市',m=>porches(m,low,['south-produce-16','south-kitchens-16','south-kitchens-30',
    'south-inn-21','south-inn-46','south-inn-74','south-inn-102']))
  batch('潘楼西街',m=>porches(m,low,['pan-west-16','pan-west-32','pan-west-54']))
  const cull=distanceGate(cells,6,true)
  return (position,zoom=1)=>cull(position,zoom)
}
