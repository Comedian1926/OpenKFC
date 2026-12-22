import {rearOpening,shopBack} from './shopBacks.js'
import {fitLocust} from './locustRoom.js'
import {vermilionRoom,vermilionDeck,vermilionContacts} from './vermilionRooms.js'
import {quayRoom,fitQuay} from './quayRooms.js'
import {laneRoom,fitLane} from './laneRooms.js'
import {hasLoft,loftContacts,loftCeiling} from './zhouLofts.js'
import {templeHall,fitTempleHall} from './templeHalls.js'
import {paperRoom,paperInterior,paperFurniture,cupboard} from './zhouPaper.js'
import {foodRooms,foodRoom,fitFoodRoom,panelBack} from './zhouFood.js'

export function shopRoom(plot){
  if(plot?.id===498132430)return 'locust'
  return vermilionRoom(plot)??quayRoom(plot)??laneRoom(plot)??paperRoom(plot)??templeHall(plot)??foodRoom(plot)
}

const dark=0x462b20,oak=0x855133,elm=0xa16a40,signs=[-1,1]
function table(m,x,z,w,d){
  m.box(x,1.022,z,w,.088,d,oak)
  for(const a of signs){
    m.box(x,.9,z+a*(d/2-.102),w-.13,.157,.059,dark)
    for(const b of signs){
      const u=x+b*(w/2-.117),v=z+a*(d/2-.11)
      m.box(u,.614,v,.105,.748,.105,dark)
      m.beam([u,.626,v],[u-b*.346,.967,v],.054,.065,elm)
    }
    m.box(x+a*(w/2-.114),.413,z,.067,.07,d-.14,oak)
  }
}
// Half-turned shop. Keep the occlusion rectangle and solid backing in
// the same coordinates relative to the outer face of the door.
export function shopOpening({design:{shift,span}}){
  const half=span*.136
  return {left:-shift-half,right:-shift+half,top:2.66,depth:1.49}
}

export function shopShell(m,plot,z,h){
  const {shift,span}=plot.design,k=span/10
  const shop=shopRoom(plot),extra=(plot.w-9)/2
  const deep=vermilionRoom(plot),loft=!!deep||hasLoft(shop)
  const extension=plot.d-8+(loft?.94:0), length=6.8+extension
  const boards=22+Math.round(extension/.31),pitch=(6.82+extension)/boards
  m.face(0,0,z)
  const door=rearOpening(shop)
  if(door)shopBack(plot,door,m,null,loft)
  else m.box(0,1.76,-6.77-extension,plot.w,3.52,.19,0xcbb393,'lime')
  if(deep){vermilionDeck(m,plot,0);m.face(0,0,z)}
  else if(loft)loftCeiling(m,shop)
  else m.box(0,3.41,-3.374-extension/2,plot.w,.16,6.82+extension,dark)
  m.box(0,.24,-3.35-extension/2,plot.w-.2,.015,6.72+extension,dark)
  for(let i=0;i<boards;i++)m.box(0,.248,-.15-i*pitch,plot.w-.2,.02,pitch-.008,i%3?0x77513d:0x79543f)
  for(const v of shop==='locust'?[-1.53,-3.16]:loft?[-1.53,-3.16,-5.04]:[-1.53,-3.16,-5.04,-6.59-extension]){
    m.box(0,3.178,v,plot.w-.12,.262,.218,oak)
    for(const s of signs)m.box(s*(4.22+extra),1.66,v,.216,3.04,.216,dark)
  }
  for(const s of signs){
    m.box(s*(4.376+extra),1.765,-length/2,.146,3.53,length,0xc4ac8e,'lime')
    m.box(s*(4.24+extra),.608,-length/2,.082,.746,length,dark)
  }
  if(!door)m.box(0,.617,-6.621-extension,plot.w-.39,.749,.118,dark)
  // Close the slivers between the service bay and the display backs.
  const {left,right,top,depth}=shopOpening(plot)
  for(const [lo,hi] of [[-4.35-extra,left],[right,4.35+extra]])
    m.box(-(lo+hi)/2,1.7,-depth,hi-lo,3.4,.06,dark)
  m.box(-(left+right)/2,(top+3.4)/2,-depth,right-left,3.4-top,.06,dark)
  // Retain two street displays and a clear threshold between them.
  m.face(0,shift,z)
  m.box(0,(h+2.66)/2,-.65,span,h-2.66,1.47,dark)
  for(const s of signs){
    const x=3.17*k*s
    m.box(x,1.46,-1.534,3.62*k,2.92,.166,dark)
    m.box(x,.626,-.271,3.25*k,.76,.544,oak)
    m.box(x,1.027,-.236,3.38*k,.077,.691,oak)
    m.box(s*1.42*k,1.475,-.79,.139*k,2.95,1.58,dark)
    m.box(s*1.32*k,1.475,-.66,.071,2.47,1.266,oak)
    for(const y of [.524,1.48,2.53])m.box(s*1.32*k,y,-.66,.098,.08,1.28,dark)
    m.box(s*1.44*k,1.59,-1.545,.166,2.78,.174,dark)
    m.box(x,1.45,-1.646,3.22*k,2.22,.04,0xa8825d,'lime')
  }
  m.face(0,0,z)
  for(const s of signs){
    m.face(2,shift+s*3.17*k,z-1.668)
    if(shop==='locust'||deep||quayRoom(plot)||laneRoom(plot)||foodRooms[shop]||templeHall(plot))panelBack(m,3.22*k,shop)
    else cupboard(m,3.22*k,shop,s)
  }
  m.face(0,0,z)
  if(deep)return m.face(0)
  if(shop==='locust')fitLocust(m)
  else if(quayRoom(plot))fitQuay(shop,m)
  else if(laneRoom(plot))fitLane(shop,m)
  else if(templeHall(plot))fitTempleHall(shop,m,table)
  else if(foodRooms[shop])fitFoodRoom(shop,m,table)
  else paperInterior(m,shop,table)
  m.face(0)
}

export function shopContacts(plot,roof,obstacle){
  const {x,z,w,d,base=0,design:{shift,span}}=plot
  const c=Math.round(Math.cos(plot.yaw)),s=Math.round(Math.sin(plot.yaw))
  const block=(u,v,width,depth,height,min=0,r)=>obstacle(x+c*u+s*v,z-s*u+c*v,s?depth:width,s?width:depth,r?height:base+height,base+min,r)
  const shop=shopRoom(plot),deep=vermilionRoom(plot),loft=!!deep||hasLoft(shop)
  if(deep)vermilionContacts(plot,block,roof)
  else if(loft)loftContacts(shop,block,roof)
  else block(0,-d/2,w,d,roof.eave+roof.rise,2.66,roof)
  block(0,-d/2,w+.68,d+.68,.258)
  block(0,.542,5.25,.52,.11)
  const wall=loft?.39:1.33
  const door=rearOpening(shop)
  if(door)shopBack(plot,door,null,block,loft)
  else block(0,-d+wall/2,w,wall,3.45)
  for(const s of signs)block(s*(w/2-.14),-(d-wall+.13)/2,.44,d-wall+.13,3.45)
  const gap=span*.129
  for(const s of signs){
    const start=shift+s*gap,end=s*w/2
    block((start+end)/2,-.82,Math.abs(end-start),1.96,2.68)
  }
  if(deep)return
  if(shop==='locust')fitLocust(null,block)
  else if(quayRoom(plot))fitQuay(shop,null,block)
  else if(laneRoom(plot))fitLane(shop,null,block)
  else if(templeHall(plot))fitTempleHall(shop,null,null,block)
  else if(foodRooms[shop])fitFoodRoom(shop,null,null,block)
  else paperFurniture(shop,block)
}
