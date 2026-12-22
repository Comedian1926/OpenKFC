import {rearDoor,rearHalf} from './yardPassage.js'
import {homeEntry} from './familyRooms.js'
import * as T from 'three'
import {paint,rng} from '../craft.js'
import {forms,roofs} from './compounds.js'
import {shopTypes} from './trades.js'
import {roomAt,roomPanel} from '../lighting/rooms.js'

export const elevationHeight=2048
// One cell per elevation. Keep eight pixels of overscan so that the smaller
// mip levels pick up neighbouring plaster, not a black edge or a bright seam.
export function elevation(type,face){
  const [w,d,floors]=forms[type],width=face%2?d:w,height=roofs[type].eave
  const bays=width>8?3:2,shop=shopTypes.has(type),pitch=width/bays
  const x=(type%2*4+face)*128+8,y=Math.floor(type/2)*128+8
  const rooms=[]
  for(let row=0;row<floors;row++)for(let col=0;col<bays;col++){
    const room=roomAt(width,type%3,face,row,col,shop)
    if(room)rooms.push(room)
  }
  return {type,face,x,y,width,height,depth:face%2?w:d,floors,bays,pitch,rooms,shop,
    uv:[x/1024,(elevationHeight-y-112)/elevationHeight,(x+112)/1024,(elevationHeight-y)/elevationHeight]}
}

function draw(c,plan){
  const {type,face,x,y,width:w,height:h,bays,pitch,floors,rooms,shop}=plan
  const rand=rng(7471+type*71+face),red=type===6||type===10||type===22
  const wood=red?'#782e22':'#503024',dark='#35221a',a=w/2
  c.save()
  c.beginPath()
  c.rect(x-8,y-8,128,128)
  c.clip()
  c.translate(x+56,y+112)
  c.scale(112/w,-112/h)
  function rect(x,y,width,height,color){
    c.fillStyle=color
    c.fillRect(x,y,width,height)
  }
  function wash(bottom,top,from,to){
    const ink=c.createLinearGradient(0,bottom,0,top)
    ink.addColorStop(0,from)
    ink.addColorStop(1,to)
    rect(-a-2,bottom,w+4,top-bottom,ink)
  }
  rect(-a-2,-2,w+4,h+4,type===6?'#ab644a':['#c5af92','#ceb99b','#bfad93'][type%3])
  for(let j=0;j<210;j++){
    rect(rand()*w-a,rand()*h,.05+rand()*.42,.1+rand()*1.65,j%3?'#432c1412':'#fffbd91c')
  }
  wash(0,1.48,'#392917bf','#39291700')
  rect(-a-1,-1,w+2,1.51,'#5a5245')
  rect(-a-1,.45,w+2,.11,'#94846b')
  for(let j=1;j<floors;j++){
    wash(j*4-.63,j*4,'#150b0300','#150b038c')
    rect(-a-1,j*4-.17,w+2,.28,wood)
    rect(-a-1,j*4+.11,w+2,.055,'#a88355')
  }
  if(!face){
    const entry=shop?0:(type%3%bays-(bays-1)/2)*pitch
    const span=shop?w-.6:2
    rect(entry-span/2,0,span,2.82,dark)
    for(let i=0;i<8;i++)rect(entry-span/2+span*i/8,0,span*.109,2.66,shop?'#251917':'#633e28')
    rect(entry-span/2,2.58,span,.14,wood)
    if(shop)rect(entry-span/2,0,span,.96,'#62402b')
  }
  for(const r of rooms){
    const left=r.x-r.w/2,bottom=r.y-r.h/2
    rect(left-.17,bottom-.21,r.w+.34,r.h+.36,'#2c170b84')
    rect(left-.115,bottom-.11,r.w+.23,r.h+.22,dark)
    rect(left-.22,bottom-.13,r.w+.44,.113,wood)
  }
  for(let j=0;j<=bays;j++){
    const post=red?.32:j===0||j===bays?.225:.14
    const u=T.MathUtils.clamp(j*pitch-a,-a+post/2,a-post/2)
    rect(u-post*.5-.075,.42,post+.15,h,'#23150748')
    rect(u-post*.5,.38,post,h,wood)
    rect(u-post*.5,.38,.046,h,'#b8855966')
  }
  wash(h-1.12,h,'#170a0300','#170a03ce')
  rect(-a-1,h-.32,w+2,1.4,dark)
  for(let j=0;j<=bays*2;j++)rect(j*pitch/2-a-.25,h-.48,.5,.21,wood)
  c.restore()
}

export function facadeMaterial(){
  const map=paint(1024,c=>{
    c.canvas.height=elevationHeight
    for(const [type,roof] of roofs.entries())if(roof)
      for(let face=0;face<4;face++)draw(c,elevation(type,face))
  })
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping
  return new T.MeshStandardMaterial({name:'远坊·梁架灰墙',map,roughness:.91,vertexColors:true})
}

export function facade(m,type,home=false,through=false,gallery=false){
  for(let face=0;face<4;face++){
    const {width,height,depth,uv,rooms}=elevation(type,face)
    m.face(face)
    const rear=through&&face===2
    if(home&&!face||rear){
      // Crop the old elevation UV around the opening, retaining its mips.
      const door=rear?-rearDoor*width/10:homeEntry(type,width),a=width/2
      const radius=rear?rearHalf*width/10:.821,lintel=rear?2.64:2.45
      const u=x=>uv[0]+(x/width+.5)*(uv[2]-uv[0]),v=y=>uv[1]+y/height*(uv[3]-uv[1])
      const section=(l,r,b,t)=>m.panel('facade',(l+r)/2,(b+t)/2,depth/2,r-l,t-b,0xffffff,[u(l),v(b),u(r),v(t)])
      section(-a,door-radius,0,lintel)
      section(door+radius,a,0,lintel)
      section(-a,a,lintel,height)
      m.panel('wood',door,1.25,depth/2-1.47,4.7,2.56,0x39271c)
    }else m.panel('facade',0,height/2,depth/2,width,height,0xffffff,uv)
    // Keep real lit paper with the same wick IDs, including in reflections.
    for(const room of rooms){
      if(rear&&room.x>0&&room.id<12||gallery&&room.id===13)continue
      roomPanel(m,room,depth/2+.075)
    }
  }
}
