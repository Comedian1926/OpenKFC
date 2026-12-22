import {meshWriter} from '../architecture/mesh.js'
import {place,rng} from '../craft.js'
import {porcelain,table,teaService} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'

const {sin,cos,PI}=Math
const dark=0x4e3021,cedar=0x95633b,cord=0xcda15e
// Hemp bales settle on a flattened base. A pair of taut cords pinch the
// weave, with short stitches and a knotted loop at the crest.
function bale(m,x,y,z,a,col,seed){
  const point=(u,t,extra=0)=>{
    const b=2*PI*t,k=Math.max(.001,1-u*u)
    const soft=v=>Math.sign(v)*Math.abs(v)**.71
    const pinch=1-.104*Math.exp(-(((Math.abs(u)-.532)*18)**2))
    const r=pinch*k**.19*(1+.043*sin(9*b+u*3+seed)+.021*cos(4*b+7*u))+extra
    const l=u*.611,v=.371*r*soft(cos(b))
    return [x+l*cos(a)-v*sin(a),y+.178+.187*r*soft(sin(b)),z+v*cos(a)+l*sin(a)]
  }
  const cuts=[-1,-.974,-.85,-.64,-.58,-.53,-.47,-.231,0,.26,.47,.53,.58,.64,.88,.975,1]
  for(let i=0;i<cuts.length-1;i++){
    const l=cuts[i],r=cuts[i+1]
    for(let j=0;j<18;j++){
      const b=j/18,c=(j+1)/18
      m.quad('reed',col,point(l,b),point(r,b),point(r,c),point(l,c),[l*.63,b*.62,r*.63,c*.62])
    }
    m.beam(point(l,0,.012),point(r,0,.012),.014,.013,0x664424,'detail:wood')
  }
  for(const s of [-1,1]){
    for(let j=0;j<18;j++){
      const u=.53*s
      m.beam(point(u,j/18,.047),point(u,(j+1)/18,.047),.041,.034,0x674525,'wood')
      m.beam(point(u,j/18,.09),point(u,(j+1)/18,.09),.019,.019,cord,'detail:wood')
    }
    const knot=point(.53*s,.25,.12)
    m.box(...knot,.077,.049,.064,cedar)
    m.beam(knot,point(.422*s,.19,.09),.017,.019,cord,'detail:wood')
  }
  for(const u of [-1,1]){
    for(let j=0;j<18;j++){
      const b=j/18,c=(j+1)/18,p=point(u,0)
      m.quad('reed',col,p,point(u,u<0?b:c),point(u,u<0?c:b),p)
    }
  }
}
function cargo(m,seed,full){
  const r=rng(seed)
  for(const x of [-.54,.54])m.box(x,.096,0,.123,.162,1.72,dark)
  for(let i=-3;i<=3;i++)m.box(0,.193,i*.242,1.562,.074,.224,cedar)
  for(let k=0;k<(full?3:2);k++){
    for(const s of [-1,1]){
      if(!full&&s<0&&k)continue
      const tilt=k%2
      bale(m,tilt?s*.355:0,.229+k*.325,tilt?0:s*.35,tilt*PI/2+.157*(r()-.5),
        [0xe9b87e,0xd5bd8e,0xcd9c67,0xb2a880][Math.floor(r()*4)],r()*9)
    }
  }
  if(!full){
    porcelain(m,-.374,.609,.189,.211,.486,0x804327)
    m.lathe(-.374,1.076,.189,[[.115,0],[.128,.038],[0,.06]],0xa3512d,'wood',14)
  }
}
function canopy(m){
  const y=2.977,x=-.03,z=-.393
  m.lathe(x,0,z,[[.22,0],[.19,.218],[.069,.249],[.047,y],[.084,y+.1],[0,y+.202]],dark,'wood',14)
  const n=24
  const pt=(j,t,h=0)=>{
    const a=j*2*PI/n
    return [x+1.744*cos(a)*t,y-.686*t+.126*t*t-.084*sin(PI*t)+h,z+1.485*sin(a)*t]
  }
  for(let j=0;j<n;j++){
    const tint=j%3===0?0xc28355:0xedc48b
    for(const [f,g] of [[0,.25],[.25,.61],[.61,.94],[.94,1]]){
      m.quad('loom',g===1?0x8c3924:tint,pt(j,f),pt(j+1,f),pt(j+1,g),pt(j,g),
        [.515,.1+f*.83,.635,.1+g*.83])
      m.beam(pt(j,f,-.02),pt(j,g,-.02),.034,.03,cedar)
    }
    if(j%2===0)m.beam([x,y-.892,z],pt(j,.52,-.029),.027,.029,cord)
    m.beam(pt(j,1),pt(j+1,1),.046,.052,dark)
  }
}
function tea(m,art){
  canopy(m)
  const height=table(m,-.014,.02,.231,2.055,.871,true)
  teaService(m,-.13,height,.23)
  for(const [a,r,h] of [[-.694,.163,.32],[.72,.186,.51],[.442,.118,.283]]){
    porcelain(m,a,height,.18,r,h,a>0?0x92a38a:0x7e4122)
  }
  for(const a of [-.559,.437]){
    m.box(a,.438,1.011,.689,.079,.33,cedar)
    for(const s of [-1,1])for(const t of [-1,1])
      m.beam([a+.264*s,.013,1.011+.138*t],[a+.218*s,.413,1.011+.102*t],.052,.059,dark,'wood',true)
  }
  m.box(-1.1,1.201,-.57,.082,2.38,.093,cedar)
  m.box(-1.133,2.275,-.57,.709,.072,.083,dark)
  m.box(-1.1,1.841,-.493,.507,.828,.059,dark)
  m.panel('plaque',-1.1,1.842,-.452,.45,.77,0xffffff,art.label('茶','blue',true,true))
  silkLamp(m,.117,2.34,-.042,.71)
}
export function porters({town,materials,obstacle,shade}){
  function put(name,x,z,angle,w,d,h,draw){
    const m=meshWriter(materials)
    draw(m)
    place(town,m.finish(name),x,0,z,angle)
    obstacle(x,z,w,d,h)
    shade(x,z,w*1.61,d*1.7)
  }
  put('五味齋·米行送货',-4.92,43.82,-.16,1.93,1.93,1.263,m=>cargo(m,18,true))
  put('城门外·卸担',-4.88,82.43,.279,1.994,2.02,1.212,m=>cargo(m,27,false))
  put('太平坊·歇脚茶',4.913,80.858,-PI/2+.1,2.361,2.818,1.15,m=>tea(m,materials))
  obstacle(5.294,80.826,2.955,3.422,3.15,2.326)
  obstacle(5.296,80.82,.194,.194,2.991)
}
