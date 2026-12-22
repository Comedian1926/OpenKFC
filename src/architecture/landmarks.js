import {meshWriter} from './mesh.js'
import {tiledRoof} from './roof.js'
import {hanging,teaService,table} from './shops.js'
import {silkLamp} from './silkLamp.js'
import {place} from '../craft.js'

const {PI,sin,cos}=Math
const wood=0x865536,dark=0x422822,reel=0xb98149,gold=0xe3af5d,red=0x923124,rope=0xc29b64
const iron=0x535353,stone=0x858376,fine='detail:wood'
function cord(m,a,b,w=.029,c=rope){m.beam(a,b,w,w,c,fine,true)}
export function wheel(m,center,radius,width,axis,spokes){
  const pt=(i,t=0)=>{
    const a=PI*i/16,x=radius*cos(a),y=radius*sin(a)
    return [center[0]+(axis?t:x),center[1]+y,center[2]+(axis?x:t)]
  }
  for(let j=0;j<32;j++)m.beam(pt(j),pt(j+1),width,width,reel)
  for(let j=0;j<spokes;j++)m.beam(center,pt(j*32/spokes),width*.61,width*.65,wood)
}
function windlass(m,h,half,z,r){
  for(const s of [-1,1]){
    m.box(s*half,h/2,z,.143,h+.16,.153,wood)
    m.box(s*half,h,z,.21,.19,.21,iron)
  }
  m.box(0,h,z,2*half+.65,r*1.4,r*1.4,dark)
  for(let j=-8;j<=8;j++)wheel(m,[j*.04,h,z],r,.044,true,0)
  wheel(m,[-half-.207,h,z],r*2.84,.051,true,8)
  m.box(-half-.357,h+.064,z-r*2.79,.329,.055,.055,dark)
}
function dock(m){
  for(const s of [-1,1]){
    const x=s*1.56
    m.box(x,.129,0,.54,.258,1.98,dark)
    for(const t of [-1,1]){
      m.beam([x,.177,t*.832],[x,4.177,0],.212,.215,wood,'wood',true)
      m.beam([x,2.934,0],[x+s*.77,4.016,0],.137,.138,dark)
      m.beam([x,2.934,0],[x-s*.77,4.016,0],.137,.138,dark)
    }
    for(const h of [3.62,3.703,3.781,3.865])m.box(x,h,0,.258,.066,.444,rope,fine)
    silkLamp(m,x+s*.454,3.91,.131,.94)
  }
  m.box(0,4.118,0,4.967,.27,.29,dark)
  m.box(0,4.289,0,4.841,.079,.359,reel)
  windlass(m,.922,.661,.651,.18)
  wheel(m,[.633,3.781,0],.228,.068,false,6)
  m.box(.633,4.021,0,.124,.49,.125,iron)
  cord(m,[0,.934,.832],[.414,3.809,0],.043)
  cord(m,[.861,3.769,0],[.861,2.186,0],.042)
  const x=.861
  for(let j=0;j<6;j++)m.box(x,1.293+j*.119,0,1.051,.116,.731,j%2?wood:reel)
  for(const s of [-1,1]){
    m.box(x+s*.356,1.593,0,.068,.733,.761,dark)
    for(const t of [-1,1])cord(m,[x+s*.356,1.934,.36*t],[x,2.271,0],.032)
  }
  for(let j=0;j<5;j++)m.lathe(-.931,0,0,[[.425-j*.032,.065*j],[.42-j*.032,.065*(j+1)]],rope,fine,24)
}
function pavilion(m,w,d,h,trim){
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=w*.46*s,z=d*.43*t
    m.lathe(x,0,z,[[.233,0],[.243,.149],[.16,.227],[.132,.336]],stone,'stone',10)
    m.lathe(x,.327,z,[[.138,0],[.105,h-.351]],trim,'wood',14)
    for(const y of [.337,h-.693,h-.32])m.lathe(x,y,z,[[.156,0],[.156,.073]],gold,fine,12)
    for(let j=0;j<3;j++)m.box(x,h-.526+.154*j,z,.37+j*.233,.149,.262+j*.211,trim)
    m.beam([x,h-1.096,z],[x-.732*s,h-.265,z],.117,.134,trim)
  }
  for(const s of [-1,1]){
    m.box(0,h-.239,s*d*.43,w+.74,.221,.223,trim)
    m.box(w*.46*s,h-.205,0,.231,.215,d+.657,trim)
    m.panel('beamPaint',0,h-.232,d*.43+.118,w+.66,.185,0xcda363,[0,0,3,1])
    silkLamp(m,w*.365*s,h-.349,d*.43+.249,.975)
  }
  tiledRoof(m,w+1.179,d+1.09,.904,'porch',h,0,null,true)
}
// Clear passage at local x=.084 between the tray and soundbox.
const teaX=-.908,teaWidth=1.12,luteX=.932,luteWidth=.831
function music(m){
  pavilion(m,4.09,1.85,3.35,red)
  for(let i=0;i<10;i++)m.box(0,.198,-.991+i*.219,4.421,.396,.216,i%2?wood:dark)
  // A shallow apron gives the player room to cross between tea and music.
  for(let i=0;i<3;i++)m.box(0,.198,1.199+i*.21,3.024,.396,.207,i%2?wood:dark)
  m.box(0,.074,1.91,2.618,.148,.372,stone,'stone')
  for(const s of [-1,1]){
    m.box(s*1.38,.213,1.64,.163,.426,.206,red)
    m.box(s*1.38,.45,1.64,.19,.05,.224,gold)
  }
  for(let j=-1;j<=1;j++)hanging(m,j*1.064,2.882,-.716,1.059,j?2.316:.673,j?1:0)
  const y=table(m,teaX,.398,.04,teaWidth,.772,true)
  teaService(m,teaX,y,.029)
  // Pear-shaped soundbox, pale spruce face, raised bridge, pegs and four strings.
  const x=luteX
  m.box(x,.458,.172,luteWidth,.121,.715,wood)
  m.beam([x,.467,-.032],[x,1.623,-.294],.106,.104,dark)
  const curve=[[.105,.512],[.301,.616],[.359,.796],[.332,1.016],[.221,1.249],[.093,1.473],[.071,1.81]]
  for(let i=1;i<curve.length;i++){
    const [a,y]=curve[i-1],[b,h]=curve[i]
    m.quad('wood',0xe2a762,[x-a,y,.226],[x+a,y,.226],[x+b,h,.226],[x-b,h,.226])
    for(const s of [-1,1]){
      m.beam([x+s*a,y,.207],[x+s*b,h,.207],.032,.061,dark)
      m.quad('wood',red,[x+s*a,y,.226],[x+s*a,y,-.165],[x+s*b,h,-.165],[x+s*b,h,.226])
    }
  }
  m.box(x,1.862,.148,.137,.832,.143,dark)
  m.box(x,.722,.241,.309,.063,.069,red)
  for(let i=0;i<10;i++)m.box(x,1.256+i*.074,.236,.226-i*.012,.018,.023,wood,fine)
  for(let j=0;j<4;j++){
    const b=x+(j-1.5)*.022
    cord(m,[b,.718,.279],[b,2.126,.267],.006,0xffeab6)
    m.box(x+(j%2?1:-1)*.109,2.022+j*.072,.147,.181,.041,.059,gold,fine)
  }
}
function drum(m){
  pavilion(m,4.54,2.545,4.186,red)
  m.box(0,.25,0,4.54,.5,2.56,stone,'stone')
  m.box(0,.25,1.681,3.161,.5,.802,stone,'stone')
  for(let i=0;i<2;i++){
    const h=(2-i)/6
    m.box(0,h*.5,2.293+i*.422,2.56,h,.422,stone,'stone')
  }
  for(const s of [-1,1]){
    m.beam([s*1.336,1.16,.201],[s*1.336,1.724,.91],.051,.054,wood)
    m.lathe(s*1.336,1.654,.91,[[.105,0],[.142,.102],[.123,.21],[0,.22]],red,'wood',10)
  }
  for(const s of [-1,1]){
    m.box(s*1.341,1.732,0,.197,2.62,.189,dark)
    m.box(s*1.341,.608,0,.4,.236,1.89,red)
    for(const t of [-1,1])m.beam([s*1.34,.683,t*.814],[s*1.34,2.112,0],.127,.145,red)
  }
  m.box(0,3.11,0,3.434,.222,.25,dark)
  for(const s of [-1,1])m.box(s*.69,2.885,0,.061,.539,.076,gold)
  const y=1.991
  const pt=(a,r,z)=>[cos(a)*r,y+sin(a)*r,z]
  for(let j=0;j<48;j++){
    const a=j*PI/24,b=(j+1)*PI/24
    for(const s of [-1,1]){
      const z=.643*s
      const q=[pt(a,.973,z),pt(b,.973,z),pt(b,1.067,0),pt(a,1.067,0)]
      m.quad('wood',j%2?0x98291b:0xae3524,...(s>0?q.reverse():q))
      const mid=pt(0,0,z)
      const A=pt(a,.976,z),B=pt(b,.976,z)
      m.quad('dough',0xe5bb75,s>0?A:B,s>0?B:A,mid,mid)
      m.beam(A,B,.084,.092,red)
      m.box(...pt(a,.895,z+s*.018),.045,.046,.042,gold,fine)
    }
  }
  for(const r of [.219,.254,.758])wheel(m,[0,y,.653],r,.022,false,0)
}
function well(m){
  m.lathe(0,.011,0,[[.692,0],[.768,.13],[.698,.21],[.681,.734],[.77,.761],[.772,.879],[.514,.879],[.514,.061],[0,.061]],stone,'stone',12)
  m.lathe(0,.09,0,[[.51,0],[0,.001]],0x17302f,'detail:glaze',16)
  windlass(m,1.831,.929,0,.118)
  cord(m,[0,1.835,.123],[0,.106,.129],.024)
  for(const s of [-1,1]){
    m.box(.926*s,1.43,0,.116,2.86,.128,dark)
    m.beam([.926*s,2.169,0],[.926*s,2.78,.741],.076,.083,wood)
  }
  m.box(0,2.741,0,2.667,.125,.184,wood)
  tiledRoof(m,3.183,2.126,.687,'porch',2.97,0,null,true)
  m.lathe(1.435,0,.517,[[.182,0],[.25,.463],[.217,.463],[.163,.027],[0,.027]],reel,'wood',14)
  for(const h of [.095,.387])m.lathe(1.435,h,.517,[[.204+h*.14,0],[.211+h*.14,.042]],iron,fine,14)
  for(const x of [-3.195,-1.42])m.box(x,1.086,-.741,.076,2.172,.088,wood)
  m.box(-2.321,2.067,-.737,2.174,.069,.07,wood)
  for(let j=0;j<3;j++)hanging(m,-2.822+.524*j,2.02,-.732,.484,1.294+j*.136,j)
}

export const sites=[
  ['汴河起货架',30,15.65,0,4.72,2.03,4.36,dock],
  ['樊楼水榭',-26,-16.57,PI,4.47,2.154,3.35,music],
  ['宣德鼓亭',9,-98,-.819,4.54,2.56,4.186,drum],
  ['里坊井台',41,55,PI,2.279,1.727,2.97,well]
]
export function buildLandmarks({town,structures,materials,obstacle,shade}){
  for(const [sign,x,z,angle,w,d,h,draw] of sites){
    const m=meshWriter(materials)
    draw(m)
    const g=place(town,m.finish(sign),x,0,z,angle)
    const c=Math.abs(cos(angle)),s=Math.abs(sin(angle))
    const width=c*w+s*d,depth=c*d+s*w
    structures.push({sign,kind:'landmark',x,z,w:width,d:depth,floors:1})
    shade(x,z,width*1.73,depth*1.85)
    landmarkContacts(draw,x,z,angle,h,obstacle)
    g.updateMatrixWorld()
  }
}

// Local coordinates keep diagonal drum steps and the two rows of columns
// aligned to their mesh. The lift path must stay blocked below the cargo.
function landmarkContacts(draw,x,z,angle,h,obstacle){
  const u=cos(angle),v=-sin(angle)
  const add=(a,b,w,d,top,min=0)=>obstacle(x+u*a-v*b,z+v*a+u*b,w,d,top,min,null,[u,v])
  if(draw===well){
    add(0,0,2.112,1.433,1.96)
    add(-2.313,-.74,1.867,.162,2.175)
    add(1.435,.517,.51,.514,.463)
    add(0,0,3.18,2.12,3.79,2.65)
  }else if(draw===dock){
    for(const s of [-1,1])add(1.56*s,0,.54,1.98,4.177)
    add(0,.651,2.31,.421,1.518)
    add(.861,0,1.06,.765,3.85)
    add(-.931,0,.853,.853,.325)
    add(0,0,4.967,.489,4.36,3.54)
  }else{
    const play=draw===music,w=play?4.09:4.54,d=play?1.85:2.545
    for(const s of [-1,1])for(const t of [-1,1])add(w*.46*s,d*.43*t,.46,.46,h)
    add(0,0,w+1.179,d+1.09,h+1.141,h-.42)
    if(play){
      add(0,0,4.421,2.202,.396)
      add(0,1.41,3.024,.63,.396)
      add(0,1.91,2.618,.372,.148)
      add(teaX,.04,teaWidth,.772,1.56)
      add(luteX,.172,luteWidth,.715,2.282)
      for(const s of [-1,1])add(1.064*s,-.716,1.059,.071,2.882,.566)
    }else{
      add(0,0,4.54,2.56,.5)
      add(0,1.681,3.161,.802,.5)
      for(let i=0;i<2;i++)add(0,2.293+i*.422,2.56,.422,(2-i)/6)
      add(0,0,2.156,1.38,3.22)
      for(const s of [-1,1])add(1.341*s,0,.4,1.89,3.22)
    }
  }
}
