import {teaArcade,stairCheeks} from './courtArcade.js'
import {marketAprons} from './marketAprons.js'
import {marketPrints} from './marketPrints.js'
import * as T from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {table,teaService,porcelain} from '../architecture/shops.js'
import {marketWest,marketEast,marketZ,courtTree,marketTrees,marketFront,inCourt} from './stoneMarketPlan.js'
import {marketPaving} from './stoneMarketRoad.js'
import {datum} from './relief.js'
import {teaStandard,teaLanding,screenWall,winePorch,treeSeat,contact} from './teaCourt.js'
import {marketBays,paperLamp} from './marketBays.js'

const elm=0x704533,ink=0x382a26,cane=0xa47849,bronze=0xb49157,red=0x773429
const gateX=marketWest
const signs=[[-588,-1],[-574.6,1],[-552,-1],[-540.8,1],[-524.3,-1],
  [-499.2,1],[-486,-1],[-474.9,1],[-455.8,-1],[-453.8,1]]

// The survey gap between the two pairs of shops leaves room for both
// footings. Roof parameters are also used by the traversal height probe.
function arch(art,block){
  const m=meshWriter(art)
  const roof={side:true,hw:6.98,hd:1.39,hip:.49,eave:6.72,rise:1.19,wing:.3475,cap:.232}
  const y=datum(gateX,marketZ)
  for(const s of [-1,1]){
    const x=s*5.96
    m.lathe(x,0,0,[[.43,-.036],[.43,.16],[.355,.23],[.345,.61],[.39,.66],[.39,.745],[.295,.81]],0xa7a197,'stone',12)
    m.lathe(x,.76,0,[[.279,0],[.251,5.65],[0,5.65]],red,'wood',16)
    for(const h of [.84,1.02,4.71,5.32,5.94])m.lathe(x,h,0,[[.29,0],[.29,.075]],h>4?bronze:ink,'wood',16)
    for(const f of [-1,1]){
      m.beam([x,1.95,0],[x,.29,f*.89],.18,.2,elm)
      m.box(x,.151,f*.87,.46,.357,.415,0x94867a,'stone')
    }
    block(gateX,marketZ-x,1.08,.425,6.38,0,y)
    m.beam([x,3.67,0],[x-s*1.41,4.94,0],.203,.18,elm)
    for(let j=0;j<4;j++)m.box(x-s*(.3+j*.237),4.59+j*.09,0,.75+j*.25,.118,.35,j%2?red:elm)
  }
  for(const h of [4.99,5.84,6.37]){
    m.box(0,h,0,12.64,.27,.52,elm)
    m.box(0,h-.164,0,12.73,.065,.573,bronze)
  }
  for(let j=-19;j<=19;j++)m.box(j*.293,5.398,0,.09,.66,.147,red)
  for(let i=-5;i<=5;i++){
    const x=i*1.192
    for(let j=0;j<3;j++){
      m.box(x,6.01+j*.141,0,.39+j*.35,.135,.48+j*.217,j%2?elm:red)
      m.box(x,6.093+j*.143,0,.217,.084,.73+j*.39,j%2?red:elm)
    }
  }
  for(const side of [0,2]){
    m.face(side)
    m.box(0,5.47,.344,3.44,1.13,.19,ink)
    m.panel('plaque',0,5.47,.448,3.31,1.01,0xffffff,art.label('青石市','清风客栈'))
    for(const s of [-1,1]){
      m.box(s*1.76,5.47,.356,.094,1.18,.189,bronze)
      paperLamp(m,s*3.78,4.78,.28,.97)
    }
  }
  tiledRoof(m,roof.hw*2,roof.hd*2,roof.rise,'slate',roof.eave)
  block(gateX,marketZ,roof.hd,roof.hw,roof.eave+roof.rise,4.79,y,roof)
  for(const s of [-1,1])block(gateX,marketZ+s*4.96,.58,.63,5.2,3.66,y)
  const group=m.finish('青石市·过街坊')
  group.rotation.y=Math.PI/2
  group.position.set(gateX,y,marketZ)
  return group
}

// The front of each booth looks towards the road. Set the lamps in
// inter-shop gaps, outside wandering customers' return paths.
function lanternPost(m,x,side,block){
  const z=marketZ+side*5.07,y=datum(x,z)
  m.face(side===1?2:0,x,z)
  m.box(0,y+.18,0,.41,.37,.42,0x9d9386,'stone')
  m.box(0,y+2.32,0,.152,4.43,.152,elm)
  for(const s of [-1,1]){
    m.beam([0,y+1.05,0],[s*.26,y+.23,0],.076,.092,elm)
    m.beam([0,y+4.01,0],[s*.39,y+4.43,0],.069,.068,ink)
  }
  m.box(0,y+3.593,.452,.094,.11,1.38,elm)
  m.beam([0,y+2.99,0],[0,y+3.57,.571],.058,.073,elm)
  for(const h of [.45,3.42,3.5,4.31])m.box(0,y+h,0,.177,.039,.178,bronze)
  m.box(0,y+4.47,0,.89,.11,.68,ink)
  for(const s of [-1,1]){
    m.beam([s*.55,y+4.46,0],[0,y+4.82,0],.88,.086,0x615f5e,'tiles',true)
    for(let j=-3;j<=3;j++)m.beam([s*.566,y+4.507,j*.132],[0,y+4.864,j*.132],.058,.057,0x82817a,'stone',true)
  }
  paperLamp(m,0,y+3.55,.896,.78)
  block(x,z,.265,.235,4.84,0,y)
  block(x,z-side*.87,.164,.28,3.64,2.59,y)
}

// Leave the shop's entrance, existing sales counter and customer point
// behind the new tea boards. The slope rises towards the shop wall.
function teaShed(goods,lot,block,index,frame,art){
  const m=inCourt(lot)?frame:goods
  const stand=lot.stand,s=lot.side===0?1:-1
  const tea=lot.trade==='素茶'
  const x=lot.x-s*stand.sign*lot.w*.59,z=marketZ-s*(tea?6.48:5.64),y=datum(x,z)
  const half=Math.min(1.73,lot.w*.366)
  m.face(lot.side,x,z)
  if(m!==goods)goods.face(lot.side,x,z)
  if(lot.house!=='tea'){
    const cloth=tea?0x506c63:[0xa28d65,0x877559,0x586967,0x9d6c4c][index%4]
    for(const t of [-1,1]){
      const a=t*(half-.083)
      m.box(a,y+1.402,.23,.104,2.84,.106,elm)
      m.box(a,y+.135,.23,.181,.284,.183,0x88827b,'stone')
      m.beam([a,y+2.12,.23],[a,y+3.12,-1.25],.088,.088,cane)
      m.beam([a,y+2.28,.23],[a-t*.57,y+2.744,.23],.071,.078,elm)
      m.beam([a,y+2.72,.64],[a,y+3.21,-1.49],.084,.094,elm,'wood',true)
      for(let j=0;j<4;j++)m.box(a,y+2.61+.026*j,.23,.124,.019,.126,bronze)
      block(x+s*a,z+s*.23,.086,.092,2.81,0,y)
    }
    for(const v of [-1.42,.24])m.box(0,y+2.837-v*.215,v,half*2+.18,.09,.089,elm)
    const surface=(a,v)=>[a,y+3.27-.48*v-.096*Math.sin(v*Math.PI)+.026*Math.cos(a*9)*v,2.2*v-1.5]
    for(let j=0;j<28;j++){
      const l=(half+.1)*(j/14-1),r=l+(half+.1)/14
      for(let i=0;i<4;i++){
        const v=i/4,t=v+.25
        m.quad('loom',cloth,surface(l,t),surface(r,t),surface(r,v),surface(l,v),
          [.504+j*.008,v,.512+j*.008,t])
      }
      const hem=a=>[a,surface(a,1)[1]-.218-.044*Math.cos(a*6),.726]
      m.quad('loom',cloth,hem(l),hem(r),surface(r,1),surface(l,1),[.506,0,.536,.22])
      m.beam(hem(l),hem(r),.02,.02,bronze)
      if(j%4===0)m.beam(surface(l,0),surface(l,1),.036,.04,cane)
    }
    block(x,z-s*.4,half+.1,1.12,3.04,2.49,y)
  }
  let landing=0
  if(tea){
    if(lot.house==='tea'){
      teaArcade(m,lot,block)
      m.face(lot.side,x,z)
      stairCheeks(m,x,z,y,block)
    }else teaStandard(m,art,x,y,z,half,block)
    landing=teaLanding(m,x,y,z,half,block)
    contact(m,0,y+landing+.004,.84,1.45,.49)
    teaRoom(m,goods,x,y,z,s,half,block)
  }else if(inCourt(lot))winePorch(m,goods,x,y,z,half,block)
  const desk=tea?.49:-.045
  const top=table(goods,0,y+landing,desk,half*1.44,.51,false)
  teaService(goods,-.33,top,desk-.008)
  porcelain(goods,.51,top,desk-.009,.135,.28,index%2?0x778473:0xbac3bb)
  block(x,z+s*desk,half*.72,.256,.756+landing,0,y)
  const seat=desk+.595
  goods.box(0,y+.408+landing,seat,half*1.24,.068,.24,elm)
  for(const t of [-1,1])goods.box(t*half*.49,y+.175+landing,seat,.086,.416,.201,ink)
  block(x,z+s*seat,half*.62,.12,.442+landing,0,y)
}

// A return wall catches side light between the low tea room and the tavern.
// The shelf and reed blind leave the centre open across the table.
function teaRoom(m,goods,x,y,z,s,half,block){
  screenWall(m,y,half,true)
  const end=half-.08
  m.box(end,y+1.42,-.61,.105,2.78,1.57,0xe2d3b0,'lime')
  m.box(end,y+.23,-.6,.142,.46,1.6,0x81766a,'stone')
  for(const v of [-1.38,-.58,.14])m.box(end,y+1.46,v,.145,2.89,.107,elm)
  for(const h of [.49,2.23,2.76])m.box(end,y+h,-.62,.143,.083,1.6,elm)
  block(x+s*end,z-s*.61,.075,.81,2.89,0,y)
  const celadon=[0xadbdac,0x668982,0x915236,0xd6c7a3,0x744631]
  for(const [row,h] of [.64,1.12,1.57].entries()){
    m.box(0,y+h,-1.19,2*end,.058,.39,elm)
    for(let j=-3;j<=3;j++){
      if(row===2&&Math.abs(j)<2||row===1&&j===2)continue
      const key=(j+3)*3+row
      const r=.093+.014*(key%4)
      contact(m,j*.374,y+h+.031,-1.17,r*1.27,r*1.27)
      porcelain(goods,j*.374,y+h+.03,-1.17,r,.183+.058*(key%3)+.027*row,celadon[key%5])
    }
  }
  m.panel('scroll',0,y+1.768,-1.374,.727,.299,0xffe1aa,[.1,.673,.893,.99])
  for(const u of [-1,1])m.box(u*1.394,y+1.02,-1.19,.075,2.08,.33,ink)
  block(x,z-s*1.25,end-.08,.255,2.78,0,y)
  for(const sign of [-1,1]){
    const a=sign*(half-.39),drop=sign<0?.43:.83
    m.panel('reed',a,y+2.63-drop/2,.265,.61,drop,0xcdac71,[0,0,1,1])
    for(const u of [-.22,.22])m.box(a+u,y+2.63-drop/2,.28,.018,drop,.02,ink)
    m.box(a,y+2.63-drop,.26,.69,.054,.054,cane)
  }
  // A light-catching roll of bound reed gives the valance a lower edge.
  for(const v of [.72,.777])m.box(0,y+2.48,v,half*2+.24,.066,.064,cane)
  for(const u of [-1,1])m.box(u*half*.7,y+2.48,.745,.045,.083,.151,ink)
}

export function stoneMarket(scene,road,art,solid,pages){
  const root=new T.Group(),doors=[]
  root.name='青石市'
  for(let i=Math.floor(marketWest/144);i<=Math.floor(marketEast/144);i++)
    for(const lot of pages.get(i,Math.floor(marketZ/144)))if(marketFront(lot))doors.push(lot)
  function block(x,z,w,d,h,min,y,roof){
    solid.push({x,z,w,d,h,min,shift:y-datum(x,z),roof})
  }
  const updatePaving=marketPaving(root,road,doors)
  root.add(arch(art,block))
  const m=meshWriter(art)
  for(const [x,s] of signs)lanternPost(m,x,s,block)
  // Order the small pieces by shop. Each material still issues at most
  // one draw, with a contiguous window on its original static index buffer.
  const fine=['wood','glaze'].map(key=>({key,offset:[]}))
  const record=()=>{for(const layer of fine)layer.offset.push(m.indexCount('detail:'+layer.key))}
  // Keep unpainted benches and wares in the original distance windows.
  const frame=meshWriter(art,712)
  const sheds=new Map()
  for(const lot of doors)if(lot.stand&&lot.x>marketWest+6&&lot.x<marketEast-6&&['素茶','酒肆','腳店','湯餅'].includes(lot.trade))
    sheds.set(lot,sheds.size)
  const ordered=doors.slice().sort((a,b)=>a.x-b.x)
  marketBays(root,art,ordered,block,m,lot=>{
    record()
    if(inCourt(lot)&&lot.trade==='客店')marketAprons(m,frame,art,block)
    if(sheds.has(lot))teaShed(m,lot,block,sheds.get(lot),frame,art)
  })
  record()
  const fixtures=m.finish('青石市·茶棚与灯架')
  treeSeat(frame,courtTree,block)
  const court=frame.finish('青石市·茶坊木构')
  for(const o of court.children)if(o.material===art.contact)o.castShadow=false
  root.add(fixtures,court)
  for(const layer of fine)layer.mesh=fixtures.children.find(o=>o.userData.nearDetail&&o.material===art[layer.key])
  function updateGoods(p,zoom){
    const range=51*zoom
    let a=0,b=ordered.length
    while(a<b&&ordered[a].x<p.x-range)a++
    while(b>a&&ordered[b-1].x>p.x+range)b--
    const visible=Math.hypot(p.z-marketZ,p.y??0)<range
    for(const {offset,mesh} of fine)if(mesh){
      mesh.visible=visible&&offset[b]>offset[a]
      mesh.geometry.setDrawRange(offset[a],offset[b]-offset[a])
    }
  }
  const prints=marketPrints(doors)
  root.add(prints)
  for(const {x,z,width} of marketTrees)block(x,z,width*.6,width*.6,3.2,0,datum(x,z))
  root.traverse(o=>{if(o.isMesh)o.layers.set(1)})
  scene.add(root)
  return (p,zoom=1)=>{
    root.visible=Math.abs(p.x-(marketWest+marketEast)/2)<315&&Math.abs(p.z-marketZ)<235
    if(root.visible){
      updatePaving(p,zoom)
      updateGoods(p,zoom)
    }
    prints.visible=Math.abs(p.x-(marketWest+marketEast)/2)<150&&Math.abs(p.z-marketZ)<75&&(p.y??0)<55
  }
}
