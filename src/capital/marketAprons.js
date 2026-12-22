import {newFronts} from './marketStudy.js'
import {table} from '../architecture/shops.js'
import {marketZ} from './stoneMarketPlan.js'
import {datum} from './relief.js'
import {paperLamp} from './marketBays.js'

const timber=0x774329,ink=0x452b22,cord=0xc6a269,ochre=0xb46b33
const {sin,cos,PI}=Math

// Stall projections alternate sides. Stay above mounted head height over
// the footpath, and return the posts to the pockets behind its outer edge.
function awning(m,x,side,half,h,dye,block,lip=1.97){
  const z=marketZ+side*5.15,y=datum(x,z)
  m.face(side>0?2:0,x,z)
  const at=(u,t)=>[u,y+h+.89*t-.18*sin(PI*t)-.108*(1-(u/half)**2)*(1-t),
    lip-(lip+2.2)*t+.044*sin(u*8)*(1-t)]
  for(const sign of [-1,1]){
    const u=sign*(half-.1)
    for(const [v,top] of [[0,h+.25],[-2.05,h+.87]]){
      m.box(u,y+top/2,v,.107,top,.104,timber)
      m.box(u,y+.156,v,.196,.34,.194,0x97897e,'stone')
      for(const dy of [.31,top-.19,top-.132])m.box(u,y+dy,v,.125,.042,.124,cord)
      block(x-side*u,z-side*v,.099,.098,top,0,y)
    }
    m.beam([u,y+h-.59,0],[u,y+h-.094,lip-.46],.071,.081,timber)
    m.beam(at(u,0),at(u,1),.079,.08,ink)
    m.beam([u,y+h-.62,0],[u-sign*.61,y+h+.207,0],.075,.087,timber)
  }
  m.box(0,y+h+.218,0,half*2+.17,.108,.106,ink)
  m.box(0,y+h+.864,-2.05,half*2+.21,.091,.118,timber)
  const n=20
  for(let i=0;i<n;i++){
    const a=half*(i/10-1),b=half*((i+1)/10-1)
    for(let k=0;k<6;k++){
      const l=k/6,r=(k+1)/6
      const color=i%5===0?0xe4c48d:dye
      m.quad('loom',color,at(a,l),at(b,l),at(b,r),at(a,r),[i/n,l,(i+1)/n,r])
    }
    const hem=u=>{
      const [px,py,pz]=at(u,0)
      return [px,py-.204-.08*cos(PI*4*u/half),pz+.023*sin(u*12)]
    }
    m.quad('loom',dye,hem(a),hem(b),at(b,0),at(a,0),[i/n,0,(i+1)/n,.28])
    m.beam(hem(a),hem(b),.017,.032,cord)
    m.beam(at(a,0),at(b,0),.058,.059,timber)
  }
  const setback=(1.97-lip)/2
  block(x,z+side*(.12+setback),half+.08,2.14-setback,h+.91,h-.61,y)
  return y
}

// A deep red vertical cloth blade reads along the street. Flip the
// horizontal axis for the second face so neither approach sees mirrored ink.
function pendant(m,art,u,h,d,text){
  const w=.332,top=h-.144,base=top-1.49
  m.box(u,h,d-.39,.064,.078,1.82,ink)
  for(const s of [-1,1]){
    const a=d+s*w,b=d-s*w,face=u+s*.016
    m.box(u,h-.084,d+s*.234,.036,.159,.038,cord)
    m.quad('plaque',0xffffff,[face,base,a],[face,base,b],[face,top,b],[face,top,a],
      art.label(text,'vermilion',true))
    m.lathe(u,base,d+s*.251,[[.041,-.226],[.013,-.046],[.037,-.023],[.025,0]],ochre)
  }
  for(const v of [top,base])m.box(u,v,d,.063,.043,.748,cord)
}

export function marketAprons(m,frame,art,block){
  // The cloth merchant rents the shallow space before the inn's bales.
  const x=-533.15
  const y=awning(m,x,-1,1.44,newFronts?3.09:3.68,0x415c61,block,newFronts?1.34:1.97)
  const top=table(m,0,y,.005,2.42,.634,false)
  const dyes=[0x987042,0x395a61,0x993e29,0xc0a070,0x5c6a4b]
  for(let i=0;i<3;i++)for(let j=0;j<4-i;j++){
    const u=-.82+(j+i*.5)*.346,h=top+.167+i*.291
    m.beam([u,h,-.28],[u,h,.33],.316,.303,dyes[(2*i+j)%5],'loom',true)
    m.box(u,h,.056,.331,.311,.035,cord)
  }
  for(let i=0;i<5;i++){
    const u=.694+i%2*.239,v=-.19+.2*Math.floor(i/2)
    const h=.56+.134*(i%3)
    m.lathe(u,top,v,[[.094,0],[.094,h],[.032,h],[.032,h-.04]],dyes[i],'loom',10)
    m.lathe(u,top+.26,v,[[.098,0],[.098,.049]],cord,'wood',10)
  }
  block(x,marketZ-5.15,1.217,.343,1.67,0,y)
  // Hang the lantern from the forward crossbar. Clear the cart porter.
  paperLamp(m,-1.25,y+(newFronts?3.05:3.64),newFronts?1.12:1.93,.75)
  block(x-1.25,marketZ-(newFronts?4.03:3.22),.15,.15,newFronts?3.09:3.68,newFronts?2.18:2.77,y)

  // A projecting trade sign on the opposite tea room and a second,
  // shorter counter over the existing steamers break up the kerb line.
  const a=-519.06,z=marketZ+5.08,b=datum(a,z)
  if(newFronts){
    frame.face(2,a,z)
    pendant(frame,art,.09,b+3.42,.62,'素茶')
    block(a-.09,z-.49,.082,.96,3.48,1.76,b)
  }else{
    m.face(2,a,z)
    m.box(1.386,b+2.339,0,.115,4.72,.119,timber)
    m.box(1.386,b+.177,0,.208,.39,.21,0x8b8175,'stone')
    m.beam([1.386,b+3.31,0],[1.386,b+4.62,1.197],.078,.091,timber)
    m.beam([1.386,b+3.66,0],[1.386,b+3.02,-1.93],.079,.095,ink)
    frame.face(2,a,z)
    pendant(frame,art,1.386,b+4.64,1.02,'素茶')
    block(a-1.386,z,.105,.106,4.72,0,b)
    block(a-1.386,z-.22,.082,1.77,4.71,2.76,b)
  }
  const bake=-520.64
  const oven=awning(m,bake,-1,1.4,3.31,0xb87849,block)
  for(let i=0;i<3;i++){
    const u=(i-1)*.705,h=.39+(i%2)*.24
    m.lathe(u,oven,-.024,[[.211,0],[.29,h-.06],[.305,h],[0,h]],0xb58850,'reed',12)
    for(const v of [.17,h-.04])m.lathe(u,oven+v,-.024,[[.298,0],[.303,.032]],ink,'wood',12)
    for(let j=0;j<7;j++){
      const r=j?.17:0
      m.lathe(u+r*cos(j*PI/3),oven+h,-.024+r*sin(j*PI/3),
        [[.054,0],[.082,.041],[.058,.089],[0,.101]],0xf0cfa1,'glaze',7)
    }
  }
  block(bake,marketZ-5.174,1.02,.31,.739,0,oven)
}
