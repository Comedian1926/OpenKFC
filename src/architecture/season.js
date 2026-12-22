import * as T from 'three'
import {meshWriter} from './mesh.js'
import {paint,place,rng} from '../craft.js'

const {cos,sin,PI}=Math
const tau=2*PI, ebony=0x462923, ochre=0xb47a3d, gilt=0xe7b359
const verses=[
  '一窗秋水迎舟入','兩岸燈花照客歸',
  '雲外疏鐘臨汴水','松間石徑入禪門',
  '一庭明月清如水','兩袖長風直似松'
]

// Read right to left. The narrow silk panels share an atlas with the large
// painting on the floor lanterns and the brocade on the street swags.
function embroidery(c,n){
  const r=rng(179)
  for(let i=0;i<6;i++){
    const x=i*128
    c.fillStyle=['#641e18','#641e18','#1e3b33','#1e3b33','#242124','#242124'][i]
    c.fillRect(x,0,128,n)
    c.strokeStyle='#e7bb72'
    for(const d of [5,11]){
      c.lineWidth=d===5?3:1
      c.strokeRect(x+d,d,128-2*d,n-2*d)
    }
    for(const y of [59,965]){
      c.save();c.translate(x+64,y)
      c.lineWidth=2
      for(let j=0;j<8;j++){
        c.rotate(PI/4)
        c.beginPath();c.ellipse(15,0,15,7,0,0,tau);c.stroke()
      }
      c.restore()
    }
    c.font='99px Kai,Ink,serif';c.textAlign='center';c.textBaseline='middle'
    c.fillStyle='#f5d8a1'
    Array.from(verses[i]).forEach((ch,j)=>c.fillText(ch,x+64,166+116*j,100))
  }
  const g=c.createLinearGradient(0,0,0,512)
  for(const [t,v] of [[0,'#9a441c'],[.17,'#ffb75a'],[.54,'#ffe7a3'],[.88,'#ffb449'],[1,'#7f3514']])g.addColorStop(t,v)
  c.fillStyle=g;c.fillRect(768,0,256,512)
  c.strokeStyle='#a64422';c.lineWidth=6
  for(const d of [8,20])c.strokeRect(768+d,d,256-2*d,512-2*d)
  c.save();c.translate(896,220)
  for(let i=0;i<10;i++){
    c.rotate(PI/5)
    c.beginPath();c.ellipse(0,47,17,44,0,0,tau);c.stroke()
  }
  c.restore()
  for(const y of [60,392,437])for(let i=0;i<4;i++){
    c.strokeStyle='#a3482c';c.lineWidth=4
    c.strokeRect(799+i*50,y,33,25)
  }
  c.fillStyle='#d9a776';c.fillRect(768,512,256,512)
  c.fillStyle='#a4231a';c.fillRect(768,520,256,482)
  for(let y=530;y<988;y+=24)for(let x=780;x<1024;x+=24){
    c.strokeStyle='#ffd98652';c.lineWidth=2
    c.beginPath();c.arc(x,y,11,0,tau);c.stroke()
  }
  c.fillStyle='#ffd590';c.fillRect(768,986,256,6)
  for(let i=0;i<40000;i++){
    c.fillStyle=i%2?'#3e1a0921':'#ffe1aa1c'
    c.fillRect(r()*n,r()*n,r()*6+1,1)
  }
}

function script(m,x,y,z,h,id){
  const w=h/8
  m.box(x,y,z,w+.06,h+.088,.084,ebony)
  for(const s of [-1,1])m.box(x,y+s*(h/2+.014),z+.018,w+.077,.034,.12,ochre,'metal')
  m.panel('silk',x,y,z+.045,w,h,0xffffff,[(id+.012)/8,.002,(id+.988)/8,.998])
}

function standingLamp(m){
  const post=0x602619
  m.lathe(0,0,0,[[.31,0],[.315,.078],[.25,.11],[.194,.18],[.222,.218],[.115,.255],[.08,.687],[.155,.736],[.192,.797],[.294,.852]],post,'wood',8)
  for(const y of [.225,.7])m.lathe(0,y,0,[[.126,0],[.132,.024],[.119,.041]],gilt,'metal',8)
  const p=(i,y,r=.274)=>[r*sin(i*PI/3),y,r*cos(i*PI/3)]
  for(let i=0;i<6;i++){
    m.quad('shade',0xffffff,p(i,.887),p(i+1,.887),p(i+1,1.486),p(i,1.486),[.752,.504,.998,.996])
    m.beam(p(i,.845),p(i,1.54),.034,.035,ebony)
    const q=p(i,1.522,.342)
    m.beam(p(i,1.49),q,.042,.032,ochre,'metal')
    m.lathe(q[0],1.27,q[2],[[.027,0],[.009,.121],[.017,.146],[.009,.167],[.006,.262]],0xb52c1a,'wood',6)
  }
  for(const y of [.838,1.477])m.lathe(0,y,0,[[.313,0],[.314,.049],[.303,.072]],post,'wood',6)
  m.lathe(0,1.54,0,[[.362,0],[.315,.06],[.201,.098],[.083,.159],[.037,.186],[0,.206]],0x3f4842,'metal',6)
  m.lathe(0,1.708,0,[[.059,0],[.069,.035],[.022,.09],[0,.163]],gilt,'metal',8)
}

// Folded leaves and nested whorls of petals. Each head tilts away from
// the centre of the clump. No transparent billboards or facing-camera quads.
export function chrysanthemum(m,seed,white=false){
  const r=rng(seed),body=white?0x61726a:0x36545a
  m.lathe(0,0,0,[[.213,0],[.236,.048],[.208,.094],[.288,.24],[.313,.402],[.304,.46],[.292,.492],[.323,.509],[.321,.553],[.264,.554],[.263,.506],[0,.495]],body,'pot',16)
  for(const y of [.432,.526])m.lathe(0,y,0,[[y<.5?.313:.325,0],[y<.5?.312:.325,.012]],ochre,'metal',16)
  for(let i=0;i<15;i++){
    const angle=tau*i/15
    const at=(a,h,k)=>[k*sin(a),h,k*cos(a)]
    m.quad('metal',0xc9b67d,at(angle,.243,.292),at(angle+.145,.339,.312),at(angle,.394,.317),at(angle-.145,.339,.312))
  }
  m.hanging(([,y])=>Math.min(1,y-.5),.168)
  for(let i=0;i<34;i++){
    const a=i*2.39996,u=Math.sqrt((i+.5)/34),radius=u*(.42+r()*.105)
    const x=cos(a)*radius,z=sin(a)*radius,y=.82+.52*(1-u*u)+.205*r()
    m.beam([x*.25,.5,z*.25],[x,y,z],.009,.011,0x475130,'botany')
    for(let k=0;k<6;k++){
      const t=.14+k*.145,dir=a+2.39*k,l=.146+r()*.129
      const leaf=(v,w,d)=>[x*(.25+.75*t)+l*(v*cos(dir)-w*sin(dir)),.50+(y-.5)*t+d,z*(.25+.75*t)+l*(v*sin(dir)+w*cos(dir))]
      const tint=[0x748537,0x66752f,0x43552c,0x526835][Math.floor(r()*4)]
      for(const s of [-1,1])m.quad('botany',tint,leaf(0,0,0),leaf(.55,s*.224,.044),leaf(1,0,.005),leaf(.42,0,.016))
    }
    const size=.067+.041*r(),tilt=u*.81+.19
    const hues=white?[0xffdf93,0xffedc0,0xfffbde]:i%5===0?[0xf78523,0xd44812,0xffb12a]:[0xffd835,0xff9c0c,0xffec75]
    const pt=(a0,d,h)=>{
      const v=d*size*cos(a0),w=d*size*sin(a0),up=size*h
      const f=v*cos(tilt)+up*sin(tilt)
      return [x+f*cos(a)-w*sin(a),y+up*cos(tilt)-v*sin(tilt),z+f*sin(a)+w*cos(a)]
    }
    for(let j=0;j<26;j++){
      const t=j*2.4,d=j<14?1:j<22?.71:.39
      const h=.56-.52*d+r()*.19
      m.quad('botany',hues[(j+i)%3],pt(t,.035,-.123),pt(t-.27,d*.72,h),pt(t,d,h+.077),pt(t+.27,d*.76,h+.038))
    }
    m.lathe(x,y+.006,z,[[.022,0],[.019,.027],[0,.034]],0xe27c08,'botany',6)
  }
  m.hanging()
}

// The fabric follows the two spans on either side of the centre knot.
function festival(m,midX,span,top,sag,turn){
  const p=(u,t)=>{
    const v=Math.abs(2*u-1), fold=Math.cos(tau*(11*u+.2*t))
    const depth=.09*fold+.23*t*Math.sin(tau*(u+.07))
    const x=span*(u-.5), y=top-sag*Math.sin(PI*v)-t*(.21+.36*Math.sin(PI*v)+.047*fold)-.26*(1-v)
    return turn?[midX+.15*x+depth,y,x]:[x,y,depth]
  }
  m.hanging(([x,,z])=>Math.abs(sin(tau*(turn?z:x)/span)),.71)
  for(let i=0;i<64;i++)for(let j=0;j<3;j++){
    const u=i/64,v=(i+1)/64,a=j/3,b=(j+1)/3
    m.quad('silk',0xffffff,p(u,b),p(v,b),p(v,a),p(u,a),[.751+i%8*.031,.495-b*.492,.751+(i%8+1)*.031,.495-a*.492])
  }
  m.hanging()
  // A hemp carrier runs between the same end poles as the lantern wire.
  const rope=u=>turn?[midX+.15*span*(u-.5),top+.035-.284*sin(PI*u),span*(u-.5)]:
    [span*(u-.5),top+.035-.284*sin(PI*u),0]
  for(let j=0;j<16;j++)m.beam(rope(j/16),rope((j+1)/16),.028,.028,ebony)
  for(const u of [0,.5,1]){
    const [x,y,z]=p(u,.64)
    m.hanging(y+.162,.914)
    m.lathe(x,y-.85,z,[[.103,0],[.038,.46],[.082,.519],[.031,.596],[.151,.732],[.099,.924],[0,1.012]],0xb4361a,'wood',9)
    m.lathe(x,y-.415,z,[[.075,0],[.074,.066]],gilt,'metal',9)
    m.hanging()
  }
}

// Festival frames straddle the upper gallery ties. Open timber diamonds
// and knotted silk keep the street skyline visible through the lattice.
function fairFrame(m,x,y){
  const wood=0x70432d
  for(const s of [-1,1]){
    m.box(x+s*.56,y+.67,0,.087,1.76,.087,wood)
    for(const h of [.08,1.24,1.49])
      m.lathe(x+s*.56,y+h,0,[[.071,0],[.071,.074]],gilt,'metal',8)
  }
  for(const h of [.08,1.3])m.box(x,y+h,0,1.37,.1,.1,wood)
  const corner=i=>[x+.59*Math.cos(i*PI/2),y+.69+.59*sin(i*PI/2),.032]
  for(let i=0;i<4;i++)m.beam(corner(i),corner(i+1),.072,.081,0x487067)
  // Double-sided folded petals. The reverse is visible from the bridge.
  for(const side of [-1,1])for(let i=0;i<12;i++){
    const a=i*tau/12
    const point=(t,r,z)=>[x+r*Math.cos(a+t),y+.69+r*sin(a+t),z*side]
    m.quad('silk',i%2?0xba3028:0xe24a38,point(0,.04,.23),point(-.29,.26,.11),
      point(.07,.375,.165),point(.29,.26,.11),[.76,.1,.91,.36])
  }
  m.box(x,y+.69,0,.13,.13,.45,gilt,'metal')
}

export function autumnCourt({town,detail,obstacle,shade,structures=[]}){
  const atlas=paint(1024,embroidery)
  const finish=(options={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.74,...options})
  const cloth=finish({map:atlas,side:T.DoubleSide})
  const light=finish({map:atlas,emissive:0xff9245,emissiveMap:atlas,side:T.DoubleSide})
  light.userData.glow=1.11
  const flowers=finish({side:T.DoubleSide})
  flowers.name='庭菊';flowers.userData.noShadow=true
  const materials={silk:cloth,shade:light,wood:finish(),pot:finish({roughness:.245,metalness:.085}),
    metal:finish({roughness:.41,metalness:.19}),botany:flowers}
  const group=(name,draw)=>{
    const m=meshWriter(materials);draw(m);return m.finish(name)
  }
  const lamps=group('落地宫灯',standingLamp)
  const pots=[0,1,2].map(i=>group('庭菊',m=>chrysanthemum(m,926+i*391,i===1)))
  function pot(x,y,z,i,k=1){
    const o=place(detail,pots[i].clone(),x,y,z,x*.61)
    o.scale.setScalar(k)
    shade(x,z,1.65*k,1.65*k,detail,y)
    obstacle(x,z,k*.57,k*.57,y+k*.66)
  }
  function lamp(x,y,z){
    place(detail,lamps.clone(),x,y,z)
    shade(x,z,1.68,1.68,detail,y)
    obstacle(x,z,.53,.53,y+1.76)
  }
  for(const s of [-1,1]){
    const id=s>0?0:1
    for(const [x,y,z,h,i] of [[-20+2.33*s,1.53,-26.766,2.11,0],[47+3.15*s,2.529,-37.68,3.01,2],[-63+1.55*s,1.57,-56.28,2.08,4]]){
      place(town,group('楹联',m=>script(m,0,0,0,h,i+id)),x,y,z)
    }
    pot(-20+s*4.02,0,-26.17,id,.975)
    pot(-20+s*3.06,0,-25.92,2,.64)
    pot(-20+s*4.54,.25,s<0?-29.12:-33.45,2,1.08)
    pot(-63+s*3.04,0,-55.69,1-id,1.1)
    pot(47+s*3.78,0,-37.21,id,.85)
    pot(s*3.76,0,-59.04,0,.99)
    lamp(-20+s*3.49,.25,-33.26)
    lamp(-20+s*4.75,.25,s<0?-40.01:-38.79)
    lamp(-63+s*2.29,0,-55.73)
    lamp(s*3.14,0,-58.85)
  }
  // Paired displays at the fair, with a few blooms set aside at the wine shop.
  for(const [x,z,id,k] of [
    [-7.67,40.98,1,.81],[-7.22,41.36,0,.56],[8.19,42.5,0,.87],
    [-8.09,53.61,0,1.02],[-7.52,53.11,1,.66],[-7.32,60.83,0,.87],
    [8.32,52.79,1,1.02],[7.69,53.21,2,.64],[8.03,74.77,1,.78],
    [-8.54,67.81,0,.75],[-8.12,68.16,2,.43],[-7.66,75.22,1,.92],
    [8.1,84.05,2,.94],[7.54,84.44,0,.64],[-7.5,89.87,0,.84]
  ])pot(x,0,z,id,k)
  for(const [i,x] of [8,20,32,45,56].entries()){
    place(detail,group('夜市彩绸',m=>festival(m,0,8.82,5.45,.71+(i%2)*.27,true)),x+.65,0,20.02)
  }
  // Lash the two ends to actual upper gallery posts, clear of the planters.
  const west=structures.find(b=>b.south&&b.sign==='五味斋')
  const east=structures.find(b=>b.south&&b.sign==='张记绸庄')
  if(west&&east){
    const l=west.x+west.w*.885/2+.48,r=east.x-east.w*.885/2-.48
    const a=west.z+.87,b=east.z+.93
    const span=Math.hypot(r-l,b-a)
    place(detail,group('御街彩绸',m=>{
      festival(m,0,span,6.5,1.45,false)
      // The long upper rail carries the centre frame between the shop posts.
      m.box(0,6.56,0,span+.22,.17,.16,ebony)
      for(const x of [-span/2+.6,-span*.18,0,span*.18,span/2-.6])fairFrame(m,x,6.61)
    }),
      (l+r)/2,0,(a+b)/2,-Math.atan2(b-a,r-l))
  }
}
