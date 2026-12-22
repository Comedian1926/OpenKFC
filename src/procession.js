import * as T from 'three'
import { mat, paint, place, rng } from './craft.js'
import { meshWriter } from './architecture/mesh.js'
import { weathered } from './market/finishes.js'

const { PI, sin, cos } = Math
const oak=0x805031, dark=0x4d3020, rope=0xc1995a, brass=0xb68b49

// Lay the wear over the finished print. Each exposed fold loses pigment
// along the same thread lines across the lettering, stamp and selvedge.
function wornPrint(c,w,h,tea){
  const random=rng(tea?1429:2461)
  const linen=tea?'#526261':'#b59970'
  c.save()
  c.globalCompositeOperation='multiply'
  const patina=c.createLinearGradient(0,0,0,h)
  patina.addColorStop(0,'#a99a7f')
  patina.addColorStop(.14,'#eadbc4')
  patina.addColorStop(.61,'#dfcfb7')
  patina.addColorStop(.87,'#d5c5a8')
  patina.addColorStop(1,'#907d61')
  c.fillStyle=patina
  c.fillRect(0,0,w,h)
  for(let i=0;i<45;i++){
    const x=random()*w,y=random()*h,r=12+random()*62
    const stain=c.createRadialGradient(x,y,0,x,y,r)
    stain.addColorStop(0,'#76462646')
    stain.addColorStop(1,'#96754700')
    c.fillStyle=stain
    c.fillRect(x-r,y-r,r*2,r*2)
  }
  c.globalCompositeOperation='source-over'
  for(let x=0;x<w;x+=3){
    c.fillStyle=x%2?'#4127141f':'#edd9a422'
    c.fillRect(x,0,1,h)
  }
  for(let y=0;y<h;y+=5){
    c.fillStyle=y%2?'#4e311923':'#dfc89922'
    c.fillRect(0,y,w,1)
  }
  c.fillStyle=linen
  for(let i=0;i<74;i++){
    const x=random()*w,y=random()*h
    for(let j=0;j<43;j++){
      c.globalAlpha=.12+.6*random()
      c.fillRect(x+(random()-.5)*17,y+(random()-.5)*73,.6+random()*2,random()*8)
    }
  }
  // A worn fold and its backing stitches cross the ink at unequal heights.
  for(const at of (tea?[.29,.68]:[.38,.77])){
    for(let x=0;x<w;x+=2){
      const y=at*h+3*sin(x*.043)+1.4*sin(x*.16)
      c.globalAlpha=.17+random()*.41
      c.fillStyle=linen
      c.fillRect(x,y,2,1+random()*6)
      c.fillStyle='#4d351e'
      c.fillRect(x,y+6,2,random()*3)
    }
  }
  c.restore()
}

// Two handbills and the cart's reed awning share a single texture.
function fabric(c,n) {
  const rand=rng(129)
  for(let j=0;j<3;j++) {
    const w=j===2?384:320
    c.save()
    c.translate(320*j,0)
    c.beginPath()
    c.rect(0,0,w,n)
    c.clip()
    c.fillStyle=['#dcc49a','#344f54','#b78b52'][j]
    c.fillRect(0,0,w,n)
    for(let k=0;k<7400;k++) {
      c.fillStyle=k%2?'#ffe7ac21':'#210c0422'
      c.fillRect(w*rand(),n*rand(),k%3?1:rand()*25,k%3?rand()*28:1)
    }
    if(j===2) {
      for(let x=0;x<w;x+=5) {
        c.fillStyle='#43231099'
        c.fillRect(x,0,1.5,n)
        c.fillStyle='#ffdf9350'
        c.fillRect(x+2,0,1,n)
      }
      for(const y of [15,44,340,678,959,998]) {
        c.fillStyle='#482211cd'
        c.fillRect(0,y,w,9)
        c.fillStyle='#ffecb9aa'
        c.fillRect(0,y+2,w,3)
      }
    } else {
      const ink=j?'#efd6aa':'#372014'
      const trim=j?'#d4b171':'#893c2e'
      for(const [p,t] of [[7,14],[24,3],[31,2]]) {
        c.lineWidth=t
        c.strokeStyle=trim
        c.strokeRect(p,p,w-2*p,n-2*p)
      }
      for(const y of [72,906]) {
        c.fillStyle=trim
        c.fillRect(31,y,258,43)
        for(let i=0;i<7;i++) {
          c.save()
          c.translate(48+i*37,y+21)
          c.rotate(PI/4)
          c.strokeStyle='#ebd6a4'
          c.lineWidth=3
          c.strokeRect(-10,-10,20,20)
          c.restore()
        }
      }
      c.textAlign='center'
      c.textBaseline='middle'
      c.fillStyle=ink
      c.save()
      c.translate(161,424)
      c.scale(.904,1.49)
      c.rotate(j?.051:-.049)
      c.font='318px Kai,Ink,serif'
      c.fillText(j?'茶':'酒',0,0)
      c.restore()
      c.fillStyle='#973721'
      c.fillRect(115,698,90,164)
      c.lineWidth=2
      c.strokeStyle='#e8c79a'
      c.strokeRect(121,704,78,152)
      c.fillStyle='#ffe2ba'
      c.font='67px Kai,Ink,serif'
      c.fillText(j?'茶':'樊',160,737)
      c.fillText(j?'坊':'樓',160,811)
    }
    weathered(c,w,n,rand)
    if(j<2)wornPrint(c,w,n,j===1)
    c.restore()
  }
}

// Separate front and reverse windings keep the ink readable walking south.
function panel(m,row,cols,rows,point) {
  const u=t=>(320*row+2+(row===2?380:316)*t)/1024
  for(let j=0; j<rows; j++) for(let i=0;i<cols;i++) {
    const a=i/cols,b=(i+1)/cols,c=j/rows,d=(j+1)/rows
    const A=point(a,c),B=point(a,d),C=point(b,d),D=point(b,c)
    const top=.998-.996*c,low=.998-.996*d
    m.quad('cloth',0xffffff,A,B,C,D,[u(a),top,u(a),low,u(b),low,u(b),top])
    m.quad('cloth',0xffffff,D,C,B,A,[u(1-b),top,u(1-b),low,u(1-a),low,u(1-a),top])
  }
}

function streamer(m,tea) {
  const sign=tea?-1:1, h=tea?3.94:4.16
  const length=tea?2.04:2.47, width=tea?1.13:1.32
  m.box(0,.105,0,.515,.21,.495,0x82735e)
  m.box(0,.276,0,.339,.133,.338,0x9b8c75)
  m.lathe(0,.338,0,[[.089,0],[.065,.49],[.049,h]],oak,'wood',10)
  m.lathe(0,h+.317,0,[[.061,0],[.082,.032],[.081,.094],[.041,.133],[0,.21]],brass)
  const end=sign*(width+.385)
  m.box((end-sign*.208)/2,h+.077,0,Math.abs(end)+.416,.081,.077,dark)
  m.beam([0,h+.301,0],[end,h+.092,0],.017,.017,rope)
  m.beam([0,h-.374,0],[sign*.424,h+.045,0],.061,.047,oak)
  for (let i=0;i<4;i++) m.lathe(0,h-.042+i*.039,0,[[.078,0],[.078,.032]],rope)
  // The free hem pulls towards the river. Short cords tie the top to its rail.
  const hem=(u,v)=>[
    sign*(.226+width*.5)+(u-.5)*width+.115*v*v,
    h-.071-v*(length+.063*cos(u*PI*2)+.032*sin(u*PI*6)),
    .084*sin(u*11+v*1.2)*(.19+v)+.28*v*v+.037*sin(v*7)*sin(PI*u),
  ]
  m.hanging(h-.071,length)
  panel(m,Number(tea),16,12,hem)
  for(let i=0;i<6;i++){
    const [x,y,z]=hem(.036+.928*i/5,0)
    m.beam([x,h+.12,0],[x,y-.022,z],.028,.039,rope)
    m.box(x,h+.083,0,.046,.093,.092,rope)
  }
  for(const u of [.026,.973]) {
    const [x,y,z]=hem(u,1)
    m.lathe(x,y-.278,z,[[.046,0],[.024,.154],[.012,.21],[.036,.242],[.02,.287]],0x963821)
    m.lathe(x,y-.093,z,[[.023,0],[.023,.029]],brass)
  }
  m.hanging()
}

function cartHood(m) {
  const arch=(u,v)=>[(u-.5)*1.48,1.897+.442*sin(u*PI)-.022*sin(PI*v*3),.556-v*1.86]
  m.hanging(([x,,z])=>Math.abs(sin(3*PI*(.556-z)/1.86))*Math.max(0,1-(x/.74)**4),.083)
  panel(m,2,16,9,arch)
  m.hanging()
  for(const s of [-1,1]) {
    const x=s*.502
    m.box(x,1.947,-.37,.071,.076,1.83,oak)
    for(const z of [-.992,.28]) {
      m.box(x,1.268,z,.056,1.28,.054,dark)
      m.beam([x,1.605,z],[x,1.937,z+(z<0?.28:-.28)],.041,.042,oak)
      m.box(x,1.832,z,.068,.072,.071,rope)
    }
  }
  for(const v of [.018,.33,.67,.981]) {
    const rib=v<.1||v>.9 ? dark : 0x886544
    for(let i=0;i<16;i++) m.beam(arch(i/16,v),arch((i+1)/16,v),.037,.032,rib)
    const z=arch(0,v)[2]
    m.box(0,1.912,z,1.482,.045,.053,oak)
    m.box(0,2.102,z,.046,.397,.043,dark)
  }
}

function silkDelivery(m) {
  cartHood(m)
  // Bound bolts stacked on the rear crate.
  for(const [i,tint] of [0x214656,0xa2412c,0xb79561].entries()){
    const x=i===2?0:i?.144:-.144,y=i===2?1.42:1.187
    const point=(a,z,r)=>[x+r*sin(a),y+r*cos(a),z]
    for(let j=0;j<16;j++){
      const a=j*PI/8,b=(j+1)*PI/8
      for(const [start,end,r,c] of [[-1.144,-.336,.134,tint],[-1.03,-1.005,.138,rope],[-.526,-.501,.138,rope]]){
        m.quad('wood',c,point(a,start,r),point(a,end,r),point(b,end,r),point(b,start,r))
      }
      for(const [z,s] of [[-1.145,1],[-.335,-1]]){
        for(const [r1,r2,c] of [[.134,.118,tint],[.118,.038,0xdbbf97],[.038,.005,dark]]){
          m.quad('wood',c,point(a*s,z,r1),point(b*s,z,r1),point(b*s,z,r2),point(a*s,z,r2))
        }
      }
    }
  }
}

function shoulderBaskets(m) {
  const rand=rng(6381)
  for(const s of [-1,1]) {
    const z=.827*s
    m.lathe(0,0,z,[[.242,0],[.267,.041],[.364,.34],[.378,.439],[.355,.461],
      [.337,.444],[.327,.35],[0,.319]],0xa97539,'wood',14)
    for(let i=0;i<9;i++) {
      const y=.039+i*.047,r=Math.min(.382,.266+y*.308)
      m.lathe(0,y,z,[[r,0],[r+.005,.018]],i===8?0x674125:0xd3a565,'wood',14)
    }
    for(let i=0;i<14;i++) {
      const a=i*PI/7
      m.beam([sin(a)*.244,.017,z+cos(a)*.244],[sin(a)*.382,.451,z+cos(a)*.382],.022,.023,0x7b552f)
    }
    // Green pears and autumn persimmons under a curved bamboo yoke.
    for(let i=0;i<18;i++) {
      const a=i*2.39996, d=.284*Math.sqrt(i/17), r=.065+rand()*.019
      const x=d*sin(a),t=z+d*cos(a),y=.535-d*.398
      const tint=s===1 ? [0x9ca447,0xb5b75c,0x798948] : [0xc85726,0xe08932,0xbf4121]
      m.lathe(x,y,t,[[r*.59,-.056],[r,-.014],[r*.93,.037],[r*.53,s===1?.082:.058],[0,.064]],tint[i%3],'wood',7)
      m.box(x,y+.076,t,.016,.036,.014,0x5d4c20)
    }
    for(const a of [-1,1]) for(const b of [-1,1])
      m.beam([a*.298,.438,z+b*.218],[0,1.108,z],.015,.017,rope)
    m.box(0,1.108,z,.085,.068,.093,rope)
  }
  const bend=t=>[0,1.25-.216*t*t,1.03*t]
  for(let i=-6;i<6;i++) m.beam(bend(i/6),bend((i+1)/6),.081,.042,0xc09a54,'wood',true)
}

export function decorateAvenue({town,detail,market,obstacle,shade}) {
  const materials={
    wood:mat(0xffffff,{vertexColors:true}),
    cloth:mat(0xffffff,{vertexColors:true,map:typeof document==='undefined'?null:paint(1024,fabric)}),
  }
  function build(root,name,x,z,yaw,draw) {
    const m=meshWriter(materials)
    draw(m)
    return place(root,m.finish(name),x,-.0025,z,yaw)
  }
  for(const [x,z,angle,tea] of [[-5.911,-41.586,.227,false],[5.982,-45.31,-.251,true]]) {
    build(town,tea?'茶幡':'酒幌',x,z,angle,m=>streamer(m,tea))
    obstacle(x,z,.506,.506,tea?4.46:4.68)
    shade(x,z,1.33,1.24)
  }
  // The eighteen-sided tyre contacts the road just inside its nominal radius.
  const cart=place(detail,market.cart(1),5.914,-.00924,-40.914,-.586)
  build(cart,'竹篷',0,0,0,cartHood)
  const lamp=place(cart,market.lantern(1),-.609,1.908,.516)
  lamp.scale.setScalar(.649)
  obstacle(cart.position.x,cart.position.z,2.06,2.46,2.339)
  shade(cart.position.x,cart.position.z,3.61,4.15,detail)

  const delivery=place(detail,market.cart(0),5.55,-.00924,50.24,-.29)
  build(delivery,'张记·送绸',0,0,0,silkDelivery)
  place(delivery,market.lantern(1),-.609,1.908,.516).scale.setScalar(.61)
  obstacle(5.55,50.16,2.06,2.99,2.34)
  shade(5.55,50.16,3.61,4.15,detail)

  fruitYoke(4.51,61.54,.57)
  fruitYoke(-4.227,-39.034,-.392)
  function fruitYoke(cx,cz,yaw){
    build(detail,'果担',cx,cz,yaw,shoulderBaskets)
    for(const s of [-1,1]) {
      const x=cx+.827*s*sin(yaw), z=cz+.827*s*cos(yaw)
      obstacle(x,z,.731,.737,.585)
      shade(x,z,1.551,1.424,detail)
    }
    obstacle(cx,cz,.527,1.448,1.245)
  }
}
