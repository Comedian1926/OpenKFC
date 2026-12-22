// Pan east range, local +Z towards the court. Implements from 大觀茶論,
// not an attribution of this floor plan or these objects to a named family.
import {table} from '../architecture/shops.js'
const walnut=0x593425,bronze=0x967348,clay=0x905d42,iron=0x58504a
const dark=0x322820,reed=0xd7ad68,sides=[-1,1]

// Slip is thinner at the lip. Break up each ring without splitting normals.
function finish(values,seed){
  return (k,a,c)=>{
    const value=values[k]*(1+.067*Math.sin(7*a+.45*k+seed)+.041*Math.cos(4*a-k*.23))
    return {r:c.r*value,g:c.g*value,b:c.b*value}
  }
}
function spoutedBottle(m,x,y,z){
  // The shoulder and tall neck meet a flared lip. The curved bail and
  // rising spout are on opposite sides of the vessel.
  m.lathe(x,y,z,[[.11,0],[.127,.026],[.131,.058],[.175,.147],[.18,.222],
    [.151,.278],[.077,.327],[.062,.39],[.064,.468],[.087,.494],[.083,.508],
    [.053,.509],[.067,.525],[.017,.545],[.021,.569],[0,.572]],0xb39b72,'glaze',20,
    finish([.33,.59,.38,.74,1,1.15,.86,.62,1.04,.69,1.15,.39,1.14,.57,.83,1],1))
  for(let j=0;j<12;j++){
    const pt=t=>[x-.086-.172*Math.sin(t*Math.PI)-t*.067,y+.397-.272*t,z]
    m.beam(pt(j/12),pt((j+1)/12),.024,.025,bronze,'glaze')
  }
  // Sweep a tapered tube around its curved centre line.
  function ring(i,j){
    const t=i/8,r=.047-.031*t,a=j*Math.PI/6
    return [x+.132+.317*t-.086*t*t-r*Math.sin(a),y+.195+.138*t+.174*t*t+r*Math.sin(a)*(.88-.68*t),z+r*Math.cos(a)]
  }
  for(let j=0;j<12;j++){
    for(let i=0;i<8;i++)m.quad('glaze',0xb59c74,ring(i,j),ring(i,j+1),ring(i+1,j+1),ring(i+1,j))
    const tip=[x+.363,y+.507,z]
    m.quad('glaze',dark,ring(8,j),ring(8,j+1),tip,tip)
  }
}
function stove(m,block){
  const x=-1.983,z=-.765
  // Recessed ash chamber, two masonry cheeks and a separate stone top.
  m.box(x,.56,z-.193,1.132,.76,.706,0x826455,'stone')
  for(const s of sides)m.box(x+s*.405,.56,z+.347,.322,.76,.402,clay,'stone')
  m.box(x,.355,z+.163,.49,.35,.015,0x261f1b,'stone')
  m.box(x,.271,z+.374,.5,.174,.413,0x534236,'stone')
  m.box(x,.843,z+.352,.505,.205,.398,0x764936,'stone')
  for(let i=0;i<4;i++)m.box(x-.174+i*.116,.396,z+.332,.088,.073,.282,dark)
  m.box(x,.998,z,1.199,.133,1.164,0x9b8974,'stone')
  m.lathe(x,1.064,z,[[.304,0],[.298,.044],[.265,.089],[0,.089]],iron,'iron',18)
  spoutedBottle(m,x,1.153,z)
  block(x,z,1.2,1.165,1.72)
  // Water is dipped beside the hearth, away from the dry mill.
  const u=-1.003
  m.lathe(u,.18,z,[[.215,0],[.231,.064],[.318,.39],[.31,.619],[.239,.717],
    [.247,.761],[.271,.772],[.27,.806],[.228,.811],[.217,.76],[.276,.59],[.213,.13],[0,.13]],0x688577,'glaze',20,
      finish([.31,.39,.89,1.18,.98,.49,1.1,.72,1,.42,.19,.14,.12],2))
  m.lathe(u,.833,z,[[.248,0],[0,0]],0x344845,'glaze',20)
  m.lathe(u,.873,z+.066,[[0,0],[.064,.01],[.098,.07],[.091,.078],[.061,.021],[0,.013]],0xab7846,'wood',14)
  m.beam([u,.912,z+.13],[u+.192,1.151,z-.337],.029,.033,reed,'wood',true)
  block(u,z,.648,.651,1.16)
  m.box(-1.58,2.049,-1.105,1.964,.071,.488,walnut)
  for(const u of [-2.369,-.799]){
    m.box(u,2.063,-1.292,.071,.864,.094,walnut)
    m.beam([u,1.78,-1.282],[u,2.02,-.903],.052,.052,walnut)
  }
  for(let i=0;i<3;i++){
    const u=-2.192+i*.396
    m.lathe(u,2.085,-1.091,[[.102,0],[.134,.034],[.14,.216],[.091,.247],[.093,.265],[0,.265]],
      i===1?0x917453:0xab9369,'glaze',12)
    m.lathe(u,2.35,-1.091,[[.106,0],[.108,.026],[.034,.04],[0,.041]],walnut,'wood',12)
  }
  for(let j=0;j<2;j++)m.box(-.895,2.135+j*.1,-1.094,.36,.099,.327,j?clay:walnut)
}
function mill(m,x,y,z){
  m.box(x,y+.027,z,.674,.054,.236,walnut)
  for(const s of sides){
    m.box(x+s*.292,y+.061,z,.063,.103,.213,bronze,'iron')
    m.beam([x-.312,y+.101,z+s*.071],[x+.312,y+.101,z+s*.071],.059,.096,iron,'iron',true)
  }
  m.box(x,y+.059,z,.564,.017,.088,0x777346,'stone')
  // Slim iron wheel with a continuous bevel and a wooden transverse axle.
  const v=y+.192
  function pt(i,r,d){
    const a=i*Math.PI/12
    return [x+Math.cos(a)*r,v+Math.sin(a)*r,z+d]
  }
  for(const s of sides){
    for(let i=0;i<24;i++){
      const j=i+s,hub=[x,v,z+s*.019]
      m.quad('iron',iron,pt(i,.102,s*.019),pt(j,.102,s*.019),hub,hub)
      m.quad('iron',0x897e6e,pt(i,.126,0),pt(j,.126,0),pt(j,.102,s*.019),pt(i,.102,s*.019))
    }
    m.beam([x,v,z+s*.018],[x,v,z+s*.054],.057,.057,bronze,'iron',true)
  }
  m.beam([x,v,z-.208],[x,v,z+.208],.033,.033,0x975733,'wood',true)
}
function sieve(m,x,y,z){
  m.lathe(x,y,z,[[.157,0],[.164,.026],[.164,.132],[.153,.132],[.153,.053],[0,.053]],reed,'reed',20)
  m.lathe(x,y+.056,z,[[.151,0],[0,0]],0xd7c598,'fibrePaper',20)
  m.lathe(x-.025,y+.057,z,[[.084,0],[.052,.017],[0,.024]],0x81804b,'stone',15)
}
function whisk(m,x,y,z){
  m.lathe(x,y,z,[[.025,0],[.023,.098],[.028,.112],[.018,.143],[0,.143]],reed,'wood',10)
  m.lathe(x,y+.114,z,[[.027,0],[.026,.017]],dark,'wood',12)
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9
    const p=(r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)]
    m.beam(p(.017,.132),p(.044,.199),.005,.004,reed,'detail:wood')
    m.beam(p(.044,.199),p(.047,.251+.009*Math.cos(i*4)),.004,.004,reed,'detail:wood')
  }
}
export function panHearth(m,block){
  stove(m,block)
  const top=table(m,-1.596,.18,1.001,1.72,.546)
  block(-1.596,1.001,1.72,.546,top)
  mill(m,-2.018,top,1.003)
  sieve(m,-1.421,top,1.03)
  whisk(m,-1.057,top,.928)
  m.lathe(-.941,top,1.114,[[.091,0],[.094,.119],[.086,.137],[0,.138]],0x703929,'glaze',12)
}
// Palace Museum, Jianyang bowl 227154. Measurements in metres. The
// unglazed lower body ends in a small ring foot, with a thick inner floor.
const bowlProfile=[
  [.0245,0],[.0245,.007],[.033,.011],[.045,.022],[.049,.026],
  [.056,.034],[.068,.051],[.077,.069],[.082,.084],[.081,.096],
  [.077,.096],[.075,.087],[.071,.069],[.063,.054],[.049,.037],
  [.031,.024],[.018,.02],[0,.019]
]
function hareFur(seed){
  return (k,a)=>{
    const hair=Math.pow(.5+.5*Math.cos(17*a+seed+1.1*Math.sin(5*a+seed)),5)
    const run=.5+.5*Math.cos(6*a+seed+Math.sin(3*a))
    const clay=k<4||k===4&&run<.63||k===5&&run<.16
    const rim=k>=8&&k<=11
    const fleck=.82+.18*Math.sin(13*a+seed+k*.24)
    if(clay)return {r:.24*fleck,g:.144*fleck,b:.083*fleck}
    if(rim){
      const amber=(k===9||k===10 ? .32 : .17)*fleck
      return {r:amber,g:amber*.43,b:amber*.17}
    }
    const rust=hair*(k<6||k>14 ? .021 : .091)
    return {r:.022+rust,g:.019+rust*.48,b:.025+rust*.16}
  }
}
function guestBowls(m,x,y,z){
  m.box(x,y+.018,z,.631,.036,.409,0x792d22)
  for(const s of sides){
    const u=x+s*.143
    m.lathe(u,y+.036,z,[[.067,0],[.1,.017],[.107,.026],[.05,.021],[0,.021]],0xb67b49,'glaze',24)
    const foot=y+.057
    m.lathe(u,foot,z,bowlProfile,0x322725,'glaze',48,hareFur(s*1.71))
    // Leave the second bowl clean so the inner glaze is visible.
    if(s>0)continue
    m.lathe(u,foot+.069,z,[[.071,0],[.068,.002],[0,.003]],0xdcd3b1,'glaze',32,finish([.58,1,.88],u))
    for(let j=0;j<9;j++){
      const a=j*2.4,r=.012+.005*j
      m.lathe(u+r*Math.cos(a),foot+.072-r*.001/.068,z+r*Math.sin(a),[[.0036,0],[0,.001]],0xbaa780,'detail:glaze',6)
    }
  }
}

// Low open frame. Pair the two seats across a separate, removable stand.
export function teaDaybed(m,block){
  const x=1.432,z=-.634,rail=0x924b32,edge=0xb48750
  m.box(x,.494,z,2.02,.092,1.22,rail)
  block(x,z,2.03,1.22,.58)
  for(const s of sides){
    const u=x+s*.897
    for(const t of sides){
      const w=z+t*.524
      m.box(u,.327,w,.114,.294,.112,walnut)
      m.box(u,.222,w,.13,.066,.133,rail)
      m.box(u,.416,w,.139,.062,.142,rail)
      m.beam([u,.267,w],[u-s*.172,.448,w],.044,.052,walnut)
    }
    m.box(x,.42,z+s*.533,1.736,.064,.052,walnut)
    m.box(x,.467,z+s*.611,1.963,.019,.011,edge,'detail:wood')
    m.box(u,.38,z,.062,.072,1.046,walnut)
    // Side rails stop short of the front edge for a seated guest.
    m.box(u,.742,z-.114,.056,.396,.061,rail)
    m.box(u,.742,z+.318,.056,.396,.061,rail)
    m.box(u,.921,z-.09,.077,.059,.941,rail)
    m.box(u,.748,z-.084,.039,.046,.834,walnut)
    block(u,z-.09,.082,.949,.951,.542)
  }
  const rear=z-.521
  for(const i of [-1,0,1])m.box(x+.897*i,.846,rear,.074,.722,.072,rail)
  m.box(x,1.202,rear,1.958,.063,.096,rail)
  m.box(x,.711,rear,1.771,.068,.071,walnut)
  for(let j=-5;j<=5;j++){
    const u=x+j*.155
    if(j)m.box(u,.969,rear,.022,.462,.037,rail)
    for(const s of sides)m.beam([u-.075,1.055,rear],[u,1.055+.092*s,rear],.021,.019,edge,'wood',true)
  }
  block(x,rear,1.96,.098,1.235,.539)
  // The central stand has low feet, leaving daylight under the top.
  m.box(1.32,.785,-.626,.69,.05,.61,rail)
  block(1.32,-.626,.69,.61,.81)
  for(const s of sides){
    m.box(1.32,.735,-.626+s*.256,.602,.055,.031,walnut)
    for(const t of sides)m.box(1.32+s*.283,.674,-.626+t*.254,.051,.188,.059,walnut)
    const u=s<0?.725:2.037
    m.box(u,.628,-.585,.393,.096,.472,s<0?0x945138:0x597264,'damask')
    for(const t of sides)m.box(u,.664,-.585+t*.213,.391,.017,.026,edge,'reed')
  }
  guestBowls(m,1.32,.81,-.626)
}
