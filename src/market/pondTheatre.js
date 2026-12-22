import * as T from 'three'
import {place,rng} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {flowerPanel} from '../architecture/flowerPanel.js'
import {tassel} from '../architecture/shopSigns.js'

const {sin,cos,PI}=Math
const gild=0xd89945,cedar=0x7d3922,black=0x48211e
const ellipse=(c,x,y,a,b,r=0)=>{
  c.beginPath();c.ellipse(x,y,a,b,r,0,2*PI);c.fill()
}
function ink(c,d,color,width=0){
  const path=new Path2D(d)
  if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke(path)}
  else {c.fillStyle=color;c.fill(path)}
}

// The painted reed bed stays fixed behind two articulated cut-paper figures.
function lotusPond(c){
  const r=rng(421)
  const light=c.createRadialGradient(389,191,29,395,217,421)
  light.addColorStop(0,'#ffefbd');light.addColorStop(.64,'#ffcd78');light.addColorStop(1,'#aa4824')
  c.fillStyle=light;c.fillRect(0,0,768,384)
  for(let i=0;i<14500;i++){
    c.fillStyle=i%2?'#70211019':'#fffed31c'
    c.fillRect(r()*768,r()*384,r()*5+.5,.7+r()*.61)
  }
  for(const [x,y,s] of [[83,191,.94],[666,121,-1.1],[724,209,-.68],[175,285,.58]]){
    c.save();c.translate(x,y);c.scale(s,Math.abs(s))
    ink(c,'M-57 420 Q60 107 0 0','#543524',5)
    ink(c,'M-77 -4 Q-19 -34 64 -13 Q103 -4 57 7 Q35 16 16 1 L32 17 Q-15 33 -77 -4','#3b3327')
    for(let i=0;i<8;i++)ink(c,'M0 1 L'+(i*16-65)+' '+(-10+11*sin(i*4)),'#eabd66',1.1)
    c.restore()
  }
  for(const [x,y,s] of [[135,118,.86],[601,82,.68]]){
    c.save();c.translate(x,y);c.scale(s,s)
    ink(c,'M-37 365 Q-31 156 0 0','#634125',4)
    for(let j=-3;j<=3;j++){
      c.save();c.rotate(j*.439)
      ink(c,'M0 1 Q-29 -32 0 -75 Q28 -36 0 1',j%2?'#8b2d21':'#bc4523')
      ink(c,'M0 -6 Q-8 -29 0 -65','#ffbc53',2);c.restore()
    }
    c.restore()
  }
  for(let i=0;i<63;i++){
    c.fillStyle=i%2?'#77472296':'#f6b45d'
    ellipse(c,r()*768,317+r()*70,8+r()*54,.5+1.1*r())
  }
  for(const s of [-1,1]){
    c.save();c.translate(s<0?768:0,384);c.scale(s,1)
    for(let j=0;j<17;j++){
      c.save();c.translate(r()*131,0);c.rotate(.87*r()-.22);c.scale(.55+r(),.18+.77*r())
      ink(c,'M0 0 Q-3 -162 46 -257 Q14 -173 9 0','#3b291c')
      c.restore()
    }
    c.restore()
  }
  c.strokeStyle='#632811';c.lineWidth=4;c.strokeRect(15,13,738,358)
  c.lineWidth=2;c.strokeRect(21,20,726,344)
}

export function puppetPose(t,i){
  const f=t*.49+i*PI
  return {x:384+151*sin(f),y:192+72*cos(f)+11*sin(f*3),
    angle:Math.atan2(-72*sin(f)+33*cos(f*3),151*cos(f)),
    tail:.52*sin(t*4.4+i*2),fin:.31*cos(t*3.3+i)}
}
function koi(c,t,i){
  const {x,y,angle,tail,fin}=puppetPose(t,i),a=i?'#7e221a':'#372422'
  c.save()
  ink(c,'M'+x+' '+y+' L'+(x-44+19*tail)+' 425','#4824138c',2)
  c.translate(x,y);c.rotate(angle)
  c.save();c.translate(-58,0);c.rotate(tail)
  ink(c,'M3 0 Q-31 -39 -64 -40 Q-59 -15 -29 0 Q-61 20 -52 47 Q-24 32 3 0',a)
  for(const s of [-1,1])for(let j=1;j<4;j++)
    ink(c,'M-7 0 Q-26 '+s*j*6+' -49 '+s*(11+j*7),'#e78d46',1.3)
  c.restore()
  ink(c,'M-60 -1 C-25 -17 -7 -47 46 -25 Q68 -12 69 0 Q62 28 28 30 Q-7 33 -60 4 Z',a)
  ink(c,'M-33 -16 Q-18 -37 14 -44 L36 -27 Z',a)
  ink(c,'M42 -20 Q23 -2 43 21 M46 -3 Q53 10 62 6','#ffb553',2)
  for(let k=0;k<5;k++)for(let j=-2;j<=2;j++){
    const px=22-13*k+3*(j%2),py=10*j
    if(Math.abs(j)+k*.42>2.56)continue
    ink(c,'M'+px+' '+(py-5)+'q-12 5 0 10','#efaa53',1.7)
  }
  c.fillStyle='#ffd783';ellipse(c,49,-9,6,6)
  c.fillStyle=a;ellipse(c,51,-9,3.3,3.3)
  ink(c,'M63 4 q22 4 22 -9 M63 6 q15 13 21 6',a,2)
  c.translate(18,13);c.rotate(fin)
  ink(c,'M0 0 Q-39 10 -34 37 Q-6 35 0 0',a)
  ink(c,'M-6 6 L-27 30','#ea9950',2)
  c.restore()
}

function theatreSilk(){
  if(typeof document==='undefined')return {map:null,tick(){}}
  function canvas(){
    const el=document.createElement('canvas')
    el.width=768;el.height=384
    return el.getContext('2d')
  }
  const base=canvas(),front=canvas()
  lotusPond(base)
  const map=new T.CanvasTexture(front.canvas)
  map.colorSpace=T.SRGBColorSpace
  let last=-1
  function tick(t){
    const frame=Math.floor(t*12)
    if(frame===last)return
    last=frame
    front.drawImage(base.canvas,0,0)
    koi(front,frame/12,0);koi(front,frame/12,1)
    map.needsUpdate=true
  }
  tick(0)
  return {map,tick}
}

export function theatre({town,materials,shade,obstacle}){
  const {map,tick}=theatreSilk()
  const screen=new T.MeshStandardMaterial({name:'灯影·荷塘双鲤',map,emissiveMap:map,
    color:0xfff1d9,emissive:0xffdfb0,roughness:.91})
  screen.userData.glow=1.08
  const m=meshWriter({...materials,screen})
  const x=-6.26,z=64
  for(const s of [-1,1]){
    for(const a of [-.65,.61]){
      m.box(s*1.304,1.419,a,.123,2.808,.129,black)
      for(const h of [.111,.235,.921,2.391,2.554])m.box(s*1.304,h,a,.147,.052,.149,gild)
    }
    m.box(s*1.288,1.51,-.02,.117,1.856,1.269,cedar)
    m.box(s*1.344,2.648,0,.144,.114,2.049,cedar)
    m.beam([s*1.311,2.176,.618],[s*1.317,2.632,.992],.061,.081,gild)
    silkLamp(m,s*1.477,2.638,.906,.72)
    tassel(m,s*1.297,2.484,.808,.39)
  }
  m.box(0,1.541,-.621,2.641,2.124,.098,black)
  m.box(0,1.628,.486,2.54,1.545,.117,black)
  m.panel('screen',0,1.664,.552,2.447,1.222,0xffffff)
  for(const s of [-1,1]){
    m.box(s*1.244,1.667,.599,.065,1.38,.107,gild)
    m.box(0,1.665+s*.643,.607,2.53,.073,.124,cedar)
  }
  m.box(0,.94,.099,2.89,.126,1.722,black)
  m.box(0,.991,.942,2.921,.038,.055,gild)
  flowerPanel(m,0,2.493,.682,2.736,'silk')
  for(let j=0;j<64;j++){
    const p=(u,t)=>[(u-.5)*2.81,.931-.806*t+.026*t*sin(u*26),.953+(.013+.037*t)*sin(u*PI*26)]
    const a=j/64,b=(j+1)/64
    m.quad('loom',0xeab298,p(a,1),p(b,1),p(b,0),p(a,0),[.256+a*.234,.035,.256+b*.234,.692])
    m.beam(p(a,1),p(b,1),.028,.032,gild)
  }
  // Fold the sloped canvas over a raised ridge on the travelling booth.
  for(const s of [-1,1])for(let j=0;j<24;j++){
    const p=(u,v)=>[u*1.718,3.38-.65*v+.223*u**6*v-.104*sin(PI*v),s*1.119*v]
    const a=(j-12)/12,b=(j-11)/12
    for(let k=0;k<5;k++){
      const t=k/5,v=(k+1)/5
      m.quad('loom',0x9c735b,p(a,v),p(b,v),p(b,t),p(a,t),[.012+j*.009,.93-v*.76,.021+j*.009,.93-t*.76])
      if(j%3===0||j===23)m.beam(p(j===23?b:a,t),p(j===23?b:a,v),.046,.048,gild)
    }
    m.beam(p(a,1),p(b,1),.069,.094,cedar)
  }
  m.box(0,3.383,0,3.607,.083,.112,gild)
  for(const s of [-1,1])m.box(s*1.304,2.941,0,.111,.867,.117,black)
  place(town,m.finish('荷塘双鲤'),x,0,z,PI/2)
  obstacle(x,z,2.14,3.32,3.45)
  shade(x,z,3.935,4.925)
  return (t,p)=>{if(p&&(p.x-x)**2+(p.z-z)**2<21**2)tick(t)}
}
