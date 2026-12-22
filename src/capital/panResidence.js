import {fabric,wrapped,panQuilt,bolster} from './woven.js'
import {serviceRail,broth,buns} from './household.js'
import {lineResidence} from './estateLining.js'
import {panHearth,teaDaybed} from './panTea.js'
import {scrollPress,bambooSketch} from './panScrolls.js'
import {bindRoom} from './roomApertures.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {columnBase,corbel,rafterEnds,screen} from '../architecture/joinery.js'
import {table,porcelain,teaService} from '../architecture/shops.js'
import {place} from '../craft.js'

// Pan residence, a fictional collector's household. West light for mounting
// paintings, a shorter service range opposite and a stair behind the east bay.
const ox=-182.55,stone=0xa99f89,lime=0xe4d3ad,elm=0x764a32,ink=0x38251f
const red=0x85402c,brass=0xba955c,jade=0x567569,paper=0xe3cf9f
const sides=[-1,1]

function post(m,x,y,z,h){
  columnBase(m,x,y,z,false)
  m.lathe(x,y+.14,z,[[.143,0],[.119,h-.14]],red,'wood',10)
  corbel(m,x,y+h-.19,z,false,false)
}
function frame(m,x,y,z,w,h){
  for(const s of sides){
    m.box(x+s*w/2,y,z,.094,h+.16,.12,ink)
    m.box(x,y+s*h/2,z,w+.12,.093,.12,elm)
  }
}
function windowBay(m,x,y,z,w,h,n){
  m.box(x,y,z,w,h,.065,0xc3ac83,'paper')
  frame(m,x,y,z,w,h)
  screen(m,x,y,z+.039,w,h,n,true)
}
function hanging(m,x,y,z,w,h,index){
  wrapped(m,index===2?'diamond':'peony',x,y,z,w+.16,h+.26,.07,index===2?jade:0x9c7549)
  if(index===2){
    m.panel('scroll',x,y,z+.043,w,h,0xfdeed6,[.02,.676,.98,.99])
    return
  }
  // Ink bamboo on aged paper, with a different hand on each hanging.
  m.panel('mulberry',x,y,z+.043,w,h,0xf1dfc5,[.095,.06,.955,.97])
  const tip=(a,b)=>[x+w*a,y+h*b,z+.048]
  function stroke(u,v,p,q,width,col){
    const a=tip(u,v),b=tip(p,q),len=Math.hypot(b[0]-a[0],b[1]-a[1])
    const dx=(a[1]-b[1])*width/len,dy=(b[0]-a[0])*width/len
    const mid=t=>[a[0]*.6+b[0]*.4+t*dx,a[1]*.6+b[1]*.4+t*dy,z+.049]
    m.quad('stone',col,a,mid(-1),b,mid(1))
  }
  const dir=index===1?-1:1
  for(let k=0;k<2;k++){
    const at=i=>[(.13*k-.21+.03*i)*dir,-.476+.13*i]
    for(let j=0;j<7-k;j++){
      stroke(...at(j),...at(j+1),.019-.007*k,0x514e37)
      if(j<2)continue
      const [u,v]=at(j),sign=(j%2?-1:1)*dir
      for(let q=0;q<5;q++){
        const a=u+sign*(.076+.039*q),b=v+.046*Math.sin(q*3.9)
        stroke(u,v,a,b,.004,0x585036)
        stroke(a,b,a+sign*(.084+.042*Math.cos(q*1.7)),b+.082*Math.sin(2.1*q)-.03,.021,0x313c30)
      }
    }
  }
  m.box(x+.33*w,y-.389*h,z+.055,.056,.067,.009,0x96371e,'stone')
  for(const s of sides)m.box(x,y+s*(h/2+.115),z+.054,w+.31,.057,.073,ink)
}
function mat(m,x,y,z,w,d){
  m.box(x,y+.014,z,w,.028,d,0x49382a,'wood')
  m.box(x,y+.032,z,w-.11,.016,d-.1,0xc5a379,'reed')
}
function chair(m,block,x,y,z,back=true){
  for(const s of sides){
    for(const t of sides)m.box(x+s*.224,y+.226,z+t*.18,.054,.452,.054,ink)
    m.box(x+s*.224,y+.18,z,.035,.054,.39,elm)
    if(back)m.box(x+s*.222,y+.731,z-.199,.052,.67,.052,elm)
  }
  m.box(x,y+.439,z,.56,.069,.496,elm)
  m.box(x,y+.496,z,.49,.052,.426,0xb99b68,'reed')
  if(back){
    m.box(x,y+1.045,z-.199,.653,.083,.077,ink)
    m.box(x,y+.779,z-.2,.152,.498,.065,elm)
  }
  block(x,z,.56,.5,y+(back?1.08:.53))
}
function volumes(m,x,y,z,n,seed){
  for(let j=0;j<n;j++){
    const u=x+.034*Math.sin(seed+3*j),t=y+j*.067
    const width=.43+.047*Math.cos(seed-j)
    m.box(u,t+.029,z,width,.058,.307,paper,'mulberry')
    const cloth=[0x44504b,0x575164,0x8e5439,0x394857][(seed+j)%4]
    m.box(u,t+.061,z,width+.013,.012,.326,cloth)
    m.box(u-width*.42,t+.033,z,.054,.066,.33,cloth)
  }
}
function books(m,block,x,y,z,w,rows){
  const h=rows*.425
  m.box(x,y+h/2,z-.172,w,h,.073,ink)
  for(const t of [-.5,0,.5])m.box(x+w*t,y+h/2,z,.053,h,.412,elm)
  for(let j=0;j<=rows;j++){
    m.box(x,y+j*.425,z,w+.086,.059,.44,elm)
    if(j===rows)break
    for(const s of sides){
      const u=x+s*w*.244,v=y+j*.425+.033
      if(j===1&&s===1){
        for(let k=-2;k<=2;k++){
          const a=u+k*.12
          m.beam([a,v+.01,z],[a+.048,v+.35,z],.098,.103,k%2?paper:0xb49867,'mulberry',true)
        }
      }else volumes(m,u,v,z+.023,2+(j+2*s+3)%3,j+4+s)
    }
  }
  block(x,z,w+.08,.44,y+h)
}
function writingDesk(m,block,x,y,z){
  const top=table(m,x,y,z,2.14,.86)
  block(x,z,2.14,.86,top)
  m.box(x,top+.009,z,.84,.018,.538,paper,'mulberry')
  for(const s of sides)m.box(x+s*.436,top+.036,z,.063,.068,.607,0xb99059)
  bambooSketch(m,x,top+.021,z)
  m.box(x+.66,top+.026,z+.14,.262,.052,.192,0x393a36,'stone')
  m.lathe(x+.81,top,z-.211,[[.096,0],[.086,.238],[.073,.248],[.076,.076],[0,.076]],jade,'glaze',14)
  for(let j=-2;j<=2;j++){
    const tip=[x+.81+j*.054,top+.44+.037*Math.cos(3*j),z-.201]
    m.beam([x+.81,top+.104,z-.21],tip,.013,.013,elm,'wood',true)
    m.beam(tip,[tip[0]+.008*j,tip[1]+.06,tip[2]],.022,.023,ink,'wood',true)
  }
  volumes(m,x-.725,top,z,3,1)
  chair(m,block,x,y,z-.83)
}
function westStudy(m,block){
  // Recessed writing bay opens directly to the court. A solid end bay
  // protects the book press from oblique rain.
  const y=.24
  m.box(0,.08,0,7.82,.32,3.25,stone,'stone')
  block(0,0,7.82,3.25,y)
  m.box(0,1.89,-1.456,7.78,3.31,.165,lime,'lime')
  for(const s of sides){
    m.box(s*3.81,1.88,0,.174,3.34,3.06,lime,'lime')
    block(s*3.81,0,.18,3.1,3.55)
  }
  block(0,-1.457,7.79,.17,3.55)
  for(const u of [-3.76,-1.36,1.68,3.76])post(m,u,y,1.42,3.38)
  // Only the south bay is enclosed. The other bays have folded shutters.
  m.box(-2.54,.756,1.34,2.32,1.04,.14,elm)
  windowBay(m,-2.54,2.11,1.34,2.29,1.64,4)
  block(-2.54,1.34,2.49,.27,3.5)
  for(const u of [1.68,3.76])block(u,1.42,.26,.26,3.55)
  for(const u of [-1.13,1.45])windowBay(m,u,1.7,1.42,.39,2.76,1)
  for(const u of [-1.13,1.45])block(u,1.42,.46,.18,3.43)
  m.box(0,3.247,1.4,7.8,.41,.23,ink)
  m.box(0,3.51,0,7.82,.15,3.34,elm)
  for(const x of [-3.48,-1.36,1.68,3.48])m.box(x,3.32,0,.15,.21,3.71,elm)
  mat(m,.04,y,.05,2.97,2.39)
  writingDesk(m,block,.05,y+.04,.22)
  books(m,block,-2.58,y,-1.117,1.84,6)
  scrollPress(m,block,2.56,y,-1.117)
  hanging(m,.07,2.06,-1.306,1.39,1.89,0)
  for(const u of [-1.07,1.08])m.box(u,1.84,-1.295,.064,3.18,.08,elm)
  lamp(m,1.97,3.158,1.63,.79)
  rafterEnds(m,7.92,1.42,3.62,1.06,.46,false)
  tiledRoof(m,9.17,4.57,1.52,'slate',3.62,0,null,false,.21,0,true,984)
  block(0,.21,9.17,4.57,5.14,3.1)
}
// Shallow woven tea sieves hung by their rims. Keep the reed grain
// continuous across the face instead of restarting it on each facet.
function teaSieve(m,x,y,r,tint){
  const n=20,z=-1.284
  const point=(i,d,offset)=>[x+d*Math.cos(i*2*Math.PI/n),y+d*Math.sin(i*2*Math.PI/n),z+offset]
  for(let i=0;i<n;i++){
    const a=point(i,r,0),b=point(i+1,r,0)
    const c=point(i+1,r-.026,-.039),d=point(i,r-.026,-.039)
    m.quad('reed',tint,a,b,c,d)
    const center=[x,y,z-.039]
    m.quad('reed',tint,d,c,center,center,
      [.5+d[0]-x,.5+d[1]-y,.5+c[0]-x,.5+c[1]-y,.5,.5,.5,.5])
    m.beam(a,b,.025,.021,0x92623b,'wood',true)
  }
  m.box(x,y+r,z-.008,.046,.047,.13,ink)
}

function eastTea(m,block){
  // Shorter range. The north end is masonry for a brick stove, the open
  // south end has a low platform and a view into the planted corner.
  const y=.18
  m.box(0,.044,0,5.64,.273,3.18,stone,'stone')
  block(0,0,5.64,3.18,y)
  m.box(0,1.59,-1.44,5.51,2.91,.18,0xbbaa90,'lime')
  block(0,-1.44,5.52,.18,3.08)
  m.box(-2.72,1.6,0,.21,2.96,3,0x9d9079,'stone')
  block(-2.72,0,.21,3,3.08)
  for(const u of [-2.62,-.54,2.62]){
    post(m,u,y,1.39,2.99)
    block(u,1.39,.26,.26,3.16)
  }
  post(m,2.62,y,-1.3,2.99)
  block(2.62,-1.3,.27,.27,3.16)
  m.box(0,2.958,1.39,5.57,.24,.23,elm)
  m.box(0,3.091,0,5.54,.14,3.14,ink)
  for(const j of [-2,-1,0,1,2])m.box(j,2.91,0,.107,.157,3.53,elm)
  panHearth(m,block)
  teaDaybed(m,block)
  mat(m,1.43,.54,-.64,1.94,1.15)
  teaSieve(m,1.31,2.13,.464,0xd9ad72)
  teaSieve(m,.533,1.913,.279,0x9f774b)
  teaSieve(m,2.01,2.392,.233,0xc99255)
  lamp(m,-1.65,2.86,1.54,.76)
  rafterEnds(m,5.64,1.39,3.16,.98,.39,false)
  tiledRoof(m,6.89,4.57,1.21,'porch',3.16,0,null,false,.13,0,true,634)
  block(0,.13,6.89,4.57,4.37,2.81)
}

const lower=.36,upper=3.79
function audience(m,block){
  // Pair of seats against a landscape screen, with a central tea stand.
  mat(m,0,lower,-.64,4.84,3.39)
  const floor=lower+.04
  m.box(0,1.85,-2.87,4.77,2.9,.14,ink)
  hanging(m,0,2.1,-2.73,2.25,1.58,2)
  for(const s of sides){
    hanging(m,s*1.75,2.1,-2.73,.69,1.76,s<0?0:1)
    chair(m,block,s*.882,floor,-1.53)
    chair(m,block,s*2.04,floor,.41,false)
    const h=table(m,2.99*s,lower,-2.25,1.08,.61)
    block(2.99*s,-2.25,1.08,.61,h)
    porcelain(m,2.98*s,h,-2.25,.213,.634,s<0?jade:0xbd996c)
  }
  const h=table(m,0,floor,-1.43,.85,.66,true)
  teaService(m,0,h,-1.43)
  block(0,-1.43,.85,.66,h)
  // A west alcove for examining a rolled painting away from the tea.
  m.box(3.02,1.79,-.25,.1,2.94,2.3,elm)
  block(3.02,-.25,.13,2.3,3.26)
  m.box(4.28,.647,-.65,1.74,.57,2.76,elm)
  mat(m,4.28,.932,-.65,1.66,2.61)
  block(4.28,-.65,1.74,2.76,.976)
  wrapped(m,'bamboo',4.28,1.055,-1.57,.91,.189,.39,0x78907a)
  volumes(m,4.43,.977,.25,3,2)
}
// North window. The seated viewer faces local +Z. The two-tier support
// and open nested boxes belong to this chamber alone.
function dressingBay(m,block){
  const x=-2.71,z=1.01,top=table(m,x,upper,z,1.86,.78)
  block(x,z,1.86,.78,top+.7)
  chair(m,block,x,upper,z-.75,false)
  const lacquer=0x913b29,bronze=0xaa8350
  m.face(0,x,z)
  wrapped(m,'diamond',0,top+.009,0,1.53,.018,.655,0x627c77)
  for(const s of sides){
    wrapped(m,'plain',0,top+.02,s*.297,1.52,.005,.014,0xc9ab76)
    m.box(s*.214,top+.046,.109,.043,.062,.38,ink)
    m.box(s*.214,top+.155,.109,.036,.211,.036,red)
    m.box(s*.214,top+.23,.064,.047,.04,.259,elm)
    m.box(s*.106,top+.224,.013,.036,.09,.043,bronze,'gilt')
    m.beam([s*.142,top+.155,.139],[s*.142,top+.606,.218],.033,.035,ink)
  }
  for(const h of [.087,.181])m.box(0,top+h,.104,.47,.039,.241,lacquer)
  m.box(0,top+.584,.214,.397,.036,.046,elm)
  // Cast eight-lobed rim. Model the back, edge and recessed face, with
  // the upper lip leaning away from the sitter. No extra reflection pass.
  function point(i,r,d){
    const a=i*Math.PI/24,k=r*(1+.045*Math.cos(8*a)),y=k*Math.sin(a)
    return [k*Math.cos(a),top+.429+y,.093+y*.173+d]
  }
  for(let i=0;i<48;i++){
    const a=(r,d)=>point(i,r,d),b=(r,d)=>point(i+1,r,d)
    m.quad('gilt',bronze,a(.218,0),b(.218,0),b(.218,.022),a(.218,.022))
    m.quad('gilt',0xcfaa69,b(.218,0),a(.218,0),a(.201,.005),b(.201,.005))
    // Continuous UVs across the radial fan. The outer band catches
    // oblique light and a darker rebate separates it from the casting.
    m.quad('gilt',0x5b5138,b(.201,.005),a(.201,.005),a(.195,.009),b(.195,.009))
    m.quad('gilt',0xe0c58c,b(.195,.009),a(.195,.009),a(.187,.003),b(.187,.003))
    const l=b(.187,.003),r=a(.187,.003),c=a(0,.003)
    const uv=([u,v])=>[.5+2*u,.5+2*(v-top-.429)]
    m.quad('gilt',0xd7c79d,l,r,c,c,[...uv(l),...uv(r),.5,.5,.5,.5])
    m.quad('gilt',0x7c6245,a(.218,.022),b(.218,.022),a(0,.022),a(0,.022))
  }
  // Small inset drawer with a suspended ring pull under the mirror.
  m.box(0,top+.133,-.011,.378,.05,.024,elm)
  for(let i=0;i<12;i++){
    const ring=k=>[.026*Math.cos(k*Math.PI/6),top+.121+.026*Math.sin(k*Math.PI/6),-.036]
    m.beam(ring(i),ring(i+1),.007,.007,bronze,'gilt')
  }
  m.box(0,top+.145,-.029,.021,.015,.031,bronze,'gilt')
  // Round lacquer boxes, lifted lid, inset rouge cup and two pins.
  for(let j=0;j<3;j++){
    const h=top+.018+j*.078
    m.lathe(-.516,h,.092,[[.139,0],[.154,.011],[.154,.075],[.139,.078],[.136,.028],[0,.028]],lacquer,'glaze',24)
    m.lathe(-.516,h+.062,.092,[[.155,0],[.155,.006]],bronze,'gilt',24)
  }
  m.lathe(-.516,top+.202,.092,[[.132,0],[.136,.042],[0,.044]],0x552720,"loom",20)
  m.lathe(-.594,top+.018,-.179,[[.127,0],[.137,.01],[.137,.028],[.11,.044],[0,.045]],ink,'glaze',20)
  for(const s of sides){
    const a=[-.57,top+.253,.092+s*.056],b=[-.388,top+.255,.112+s*.05]
    m.beam(a,b,.009,.009,bronze,'gilt',true)
    m.lathe(a[0],a[1]-.014,a[2],[[.006,0],[.021,.012],[.01,.028],[0,.031]],jade,'glaze',8)
  }
  m.lathe(.521,top+.018,.139,[[.081,0],[.112,.055],[.11,.077],[.093,.077],[.081,.039],[0,.039]],0xe2d5b2,'glaze',20)
  m.lathe(.521,top+.059,.139,[[.091,0],[0,.003]],0xa44736,'glaze',20)
  // Arched comb back and individual teeth on the front of the mat.
  for(let i=0;i<20;i++){
    const u=i*.012,h=.047*Math.sin(Math.PI*i/20),v=.047*Math.sin(Math.PI*(i+1)/20)
    m.box(.36+u,top+.028,-.126+h/2,.007,.017,.112+h,0xe6c58d)
    m.beam([.354+u,top+.03,-.07+h],[.366+u,top+.03,-.07+v],.023,.032,0xc18d52)
  }
  m.face(0)
}
function bedchamber(m,block){
  // The bed faces the light from the balcony. A free-standing screen
  // hides it from the top of the stairs without closing off the room.
  mat(m,1.61,upper,-.41,5.84,4.56)
  m.box(2.92,upper+.329,-1.37,3.26,.645,2.25,ink)
  wrapped(m,'plain',2.92,upper+.688,-1.37,3.14,.13,2.17,0xd7b990)
  panQuilt(m,upper)
  bolster(m,1.81,upper+.753,-1.39,1.07,.435,.159,0xead8ac,0x875138,true)
  block(2.92,-1.37,3.26,2.25,upper+.91)
  for(const x of [1.36,4.48]){
    for(const z of [-2.43,-.288])m.box(x,upper+1.285,z,.107,2.57,.113,red)
    m.box(x,upper+2.498,-1.36,.12,.164,2.27,elm)
    for(let i=0;i<6;i++){
      const u=x+(i-2)*.065
      wrapped(m,'peony',u,upper+1.595,-.278+.048*Math.sin(i*2),.085,1.67,.068,i%2?0xdeba96:0xffefc8)
    }
  }
  m.box(2.92,upper+2.49,-1.36,3.42,.16,2.31,elm)
  wrapped(m,'diamond',2.92,upper+2.33,-.224,3.45,.239,.081,0x895334)
  wrapped(m,'crane',-.91,upper+1.08,-1.604,.13,2.16,2.68,jade)
  for(const z of [-2.91,-.314]){
    m.box(-.91,upper+1.12,z,.11,2.24,.11,elm)
    m.box(-.91,upper+.088,z,.74,.176,.2,ink)
  }
  block(-.91,-1.604,.19,2.68,upper+2.24)
  // A folded bed curtain closes the rear of the canopy.
  for(let i=0;i<24;i++){
    const x=1.36+i*.13,z=-2.426+(i%2)*.061
    const end=-2.426+((i+1)%2)*.061
    fabric(m,'peony',i%2?0xe7ceb2:0xffeed7,[x,upper+.69,z],[x+.13,upper+.69,end],
      [x+.13,upper+2.46,end],[x,upper+2.46,z],(i%12)/12,0,(i%12+1)/12,1)
  }
  m.box(5.32,upper+1.59,.39,.22,2.75,2.84,elm)
  m.face(3)
  windowBay(m,.39,upper+1.71,-5.188,2.49,1.91,5)
  m.face(0)
  // Blanket chest with brass hasp and folded lengths of cloth.
  m.box(.25,upper+.32,-2.29,1.46,.64,.74,0x623928)
  m.box(.25,upper+.682,-2.29,1.51,.096,.79,red)
  m.box(.25,upper+.555,-1.912,.128,.24,.044,brass,'gilt')
  for(let j=0;j<3;j++)wrapped(m,['peony','bamboo','diamond'][j],.28+.04*j,upper+.78+.098*j,-2.28,.87,.098,.5,j%2?jade:0xb5905b)
  block(.25,-2.29,1.51,.79,upper+1.04)
  dressingBay(m,block)
  books(m,block,3.78,upper,1.97,1.65,3)
}
function stair(m,block){
  // Clear headroom throughout the stairwell, including the last tread.
  const x=-4.59,n=19,d=.232,h=(upper-lower)/n
  for(let i=0;i<n;i++){
    const v=2.08-d*(i+.5),y=lower+(i+1)*h
    m.box(x,y-h*.5,v,1.37,h+.002,d+.003,elm)
    m.box(x,y-.023,v+d*.5,1.42,.046,.043,ink)
    block(x,v,1.37,d,y)
    if(i%3===0)m.box(-3.884,y+.446,v,.085,.93,.086,elm)
  }
  for(const s of sides)m.beam([x+s*.604,lower+.046,2.04],[x+s*.604,upper-.173,-2.33],.147,.198,ink,'wood',true)
  m.beam([-3.884,lower+1.092,2.02],[-3.884,upper+.885,-2.3],.092,.082,ink,'wood',true)
  m.box(-3.87,1.915,.14,.099,3.11,3.58,elm)
  block(-3.87,.14,.105,3.58,upper+.76)
  m.box(-3.87,upper+.421,.6,.098,.859,2.84,elm)
  // The landing projects beyond the last tread, tucked behind the hall.
  for(const [u,v,w,depth] of [[.926,.14,9.442,7.34],[-4.69,-2.965,1.79,1.13],[-4.69,3.02,1.79,1.58]]){
    m.box(u,upper-.109,v,w,.218,depth,elm)
    block(u,v,w,depth,upper,upper-.218)
  }
}
function hall(m,block){
  m.box(0,.163,0,11.47,.394,7.27,stone,'stone')
  block(0,0,11.47,7.27,lower)
  for(const s of sides){
    m.box(s*5.48,3.75,-.498,.201,6.99,5.94,lime,'lime')
    block(s*5.48,-.498,.202,5.94,7.27)
    for(const v of [-3.22,-.5,2.38])m.box(s*5.6,3.78,v,.19,6.89,.23,elm)
  }
  m.box(0,3.754,-3.42,11.17,7,.174,lime,'lime')
  block(0,-3.42,11.17,.18,7.26)
  // Projecting balcony on bracketed beams. The east passage at the base
  // of the stairs is a separate entrance under the same gallery.
  for(const y of [lower,upper]){
    for(const x of [-5.41,-3.48,-1.533,1.533,3.48,5.41]){
      post(m,x,y,3.287,3.4)
      block(x,3.287,.28,.28,y+3.39,y)
      m.box(x,y+3.17,.18,.182,.249,7.12,ink)
    }
    m.box(0,y+3.097,3.266,11.12,.39,.265,elm)
    m.box(0,y+2.87,2.34,10.96,.414,.273,ink)
    for(const x of [-4.45,-2.51,2.51,4.45]){
      if(y===lower&&x< -4)continue
      m.box(x,y+.698,2.31,1.94,1.387,.187,elm)
      windowBay(m,x,y+1.906,2.33,1.821,1.59,4)
      block(x,2.31,1.94,.2,y+2.81,y)
    }
    for(const s of sides){
      windowBay(m,1.282*s,y+1.341,2.35,.422,2.579,1)
      block(1.282*s,2.35,.514,.2,y+2.77,y)
    }
  }
  // Continuous footing, head and paired mullions close the real gaps
  // between the upper casements but leave the central gallery door clear.
  m.box(0,6.946,2.33,10.96,.397,.149,elm)
  for(const s of sides){
    m.box(3.46*s,upper+.046,2.33,3.98,.126,.18,ink)
    m.box(3.48*s,upper+1.39,2.33,.117,2.796,.158,elm)
  }
  for(let j=-5;j<=5;j++){
    m.box(j*1.08,upper+.46,3.706,.1,.94,.124,red)
    for(const k of [-.36,-.18,.18,.36])
      if(Math.abs(j*1.08+k)<5.4)m.box(j*1.08+k,upper+.472,3.706,.048,.636,.057,elm)
  }
  for(const y of [.16,.823])m.box(0,upper+y,3.706,11.12,.111,.124,elm)
  block(0,3.706,11.1,.132,upper+.97,upper)
  m.box(0,7.074,0,11.18,.14,7.2,elm)
  stair(m,block)
  audience(m,block)
  bedchamber(m,block)
  for(let i=0;i<2;i++){
    const v=3.785+i*.3,h=.24-i*.12
    m.box(0,h*.5,v,3.62,h,.30,stone,'stone')
    block(0,v,3.62,.30,h)
    m.box(-4.43,h*.5,v,1.58,h,.30,stone,'stone')
    block(-4.43,v,1.58,.30,h)
  }
  for(const s of sides)lamp(m,s*2.35,3.27,3.49,.91)
  lamp(m,-4.53,6.81,-2.95,1.04)
  rafterEnds(m,11.22,3.29,7.19,1.24,.64,true)
  tiledRoof(m,13.14,9.04,2.43,'slate',7.19,0,null,false,0,0,true,1071)
  block(0,0,13.14,9.04,9.62,6.808)
}

function bamboo(m,x,z,h,seed){
  const lean=.24*Math.sin(seed*19)
  const base=t=>[x+lean*t,t*h,z+.13*Math.cos(seed)*t]
  m.beam(base(0),base(1),.034,.034,0x756b34,'wood',true)
  for(let i=2;i<=8;i++){
    const t=i/9,p=base(t),a=seed+i*2.4
    const tip=[p[0]+.42*Math.cos(a),p[1]+.32,p[2]+.42*Math.sin(a)]
    m.beam(p,tip,.016,.016,0x555630,'wood',true)
    for(let j=0;j<6;j++){
      const k=.43+.11*j,u=p[0]+k*(tip[0]-p[0]),v=p[1]+k*.32,w=p[2]+k*(tip[2]-p[2])
      const angle=a+Math.sin(j*2)*1.25,dx=.31*Math.cos(angle),dz=.31*Math.sin(angle)
      const mid=[u+dx*.51,v+.037,w+dz*.51]
      const l=[mid[0]+dz*.101,mid[1],mid[2]-dx*.101],r=[mid[0]-dz*.101,mid[1],mid[2]+dx*.101]
      const end=[u+dx,v+.08*Math.sin(j*3+seed)-.17,w+dz]
      const col=[0x6d7736,0x738045,0x50592b][(j+i)%3]
      m.quad('wood',col,[u,v,w],l,end,r)
      m.quad('wood',col,[u,v,w],r,end,l)
    }
  }
}
function court(m,block){
  // Gravel bed in the gap left by shortening the tea room. Leave both
  // passages around the entrance screen, and a view to the hall.
  const x=3.83,z=67.54
  m.box(x,.059,z,4.22,.126,2.39,0x615745,'stone')
  for(let i=0;i<18;i++){
    const u=x-1.87+i*.22,v=z+.82*Math.sin(i*5.4)
    m.lathe(u,.089,v,[[.21,0],[.163,.14+.14*Math.cos(i*4)],[0,.275]],i%2?0x817860:0x736958,'stone',6)
  }
  for(const s of sides){
    for(let j=0;j<4;j++)m.box(x+(j-1.5)*1.06,.129,z+s*1.22,1.046,.261,.17,stone,'stone')
    m.box(x+s*2.09,.128,z,.16,.26,2.32,stone,'stone')
  }
  block(x,z,4.32,2.59,.29)
  for(let j=0;j<9;j++){
    const u=x+.13+j*.21,v=z+.64*Math.sin(j*5)
    bamboo(m,u,v,1.88+.98*Math.sin(2.4*j)+.54,j+1)
  }
  block(4.83,z,1.95,1.83,2.1)
  // Hollow grey stone basin fed from a short bamboo spout.
  m.lathe(2.83,.14,z,[[.42,0],[.53,.21],[.62,.68],[.456,.72],[.43,.21],[0,.2]],0x7f7e6c,'stone',12)
  m.lathe(2.83,.753,z,[[.453,0],[0,0]],0x5c766b,'glaze',16)
  m.box(3.47,.656,z,.098,1.09,.09,elm)
  m.beam([3.68,1.24,z],[3.04,1.095,z],.108,.097,0x928251,'wood',true)
  block(2.83,z,1.28,1.25,.89)
  for(const u of [2.29,3.64])m.box(u,.188,68.96,.23,.376,.38,stone,'stone')
  m.box(2.964,.414,68.96,1.94,.107,.438,elm)
  block(2.964,68.96,1.94,.444,.47)
  // A stone runner links the threshold to the stair, with drainage strips.
  for(let i=0;i<14;i++){
    const v=65.56+i*.738
    for(const s of sides){
      m.box(.518*s,.012,v,1.028,.046,.731,i%3?0x9f9584:0x978d7e,'stone')
      m.box(1.121*s,.011,v,.157,.064,.728,0x635e55,'stone')
    }
  }
  // The book room and the hall share a continuous raised timber walk.
  for(let j=0;j<46;j++)m.box(-3.12,.194,66.91+j*.208,1.32,.09,.203,j%4?elm:0x66402d)
  for(const u of [-3.58,-2.58])m.box(u,.088,71.59,.121,.176,9.56,ink)
  block(-3.12,71.59,1.32,9.56,.239)
  for(const v of [68.86,72.94,76.06]){
    m.box(-2.51,.132,v,.129,.264,.16,stone,'stone')
  }
  m.box(-2.284,.057,70.43,.38,.114,2.26,stone,'stone')
  block(-2.284,70.43,.38,2.26,.114)
  // Low viewing rail at the garden end of the gallery.
  for(const v of [66.93,67.86,68.79])m.box(-2.54,.61,v,.094,.84,.095,red)
  for(const h of [.41,.92])m.box(-2.54,h,67.86,.105,.091,1.98,elm)
  block(-2.54,67.86,.132,1.98,1.04)
  // A single planted stone with a low maple canopy, below the study roof.
  m.lathe(-1.923,.009,67.61,[[.673,0],[.662,.283],[.57,.339],[0,.34]],stone,'stone',8)
  for(let j=0;j<7;j++){
    const a=j*2.4
    m.lathe(-1.923+.392*Math.sin(a),.33,67.61+.392*Math.cos(a),[[.18,0],[.126,.117],[0,.15]],j%2?0x6a6355:0x857869,'stone',6)
  }
  block(-1.923,67.61,1.21,1.21,.5)
  block(-1.923,67.61,.21,.21,2.69)
  // A rain jar below the study eave and a tethered cover.
  m.lathe(-3.93,.01,75.27,[[.26,0],[.457,.38],[.48,.61],[.38,.79],[.43,.86],[.37,.875],[.32,.64],[0,.58]],0x695744,'glaze',20)
  m.lathe(-3.93,.798,75.27,[[.347,0],[0,0]],0x394d48,'glaze',18)
  block(-3.93,75.27,.95,.94,.88)
}
function lamp(m,x,y,z,k){
  const h=y-.853*k
  m.box(x,y-.131*k,z,.027,.262*k,.028,ink)
  m.lathe(x,h,z,[[.142*k,0],[.228*k,.119*k],[.238*k,.481*k],[.144*k,.597*k]],0xdd9e55,'lantern',10)
  for(const d of [0,.596])m.lathe(x,h+d*k,z,[[.17*k,-.034],[.179*k,.032],[0,.032]],ink,'wood',10)
  m.box(x,h-.113*k,z,.047,.207*k,.05,red,'wood')
}
// Two small rooms facing the entrance screen. Keep the paths on both
// sides at ground level so trays need not cross the receiving room.
function anteroom(m,block,meal){
  const b=meal?.21:.18,h=meal?3.19:3.04
  m.box(0,b/2,0,4.28,b,2.688,stone,'stone')
  block(0,0,4.28,2.688,b)
  for(let i=0;i<11;i++)m.box(0,b+.009,-1.162+i*.232,4.13,.018,.226,i%3?elm:0x844d2d)
  for(const s of sides){
    m.box(1.992*s,h/2,0,.163,h,2.491,lime,'lime')
    block(1.992*s,0,.163,2.491,h)
    for(const u of [1.029,1.954]){
      post(m,u*s,b,1.163,h-b)
      block(u*s,1.163,.299,.299,h)
    }
    m.box(1.467*s,.604,1.163,.842,.889,.167,elm)
    block(1.467*s,1.163,.842,.167,h)
    windowBay(m,1.467*s,1.933,1.163,.828,1.744,3)
    lamp(m,1.443*s,h-.129,1.579,.709)
    m.box(1.932*s,1.486,-1.104,.147,2.972,.167,ink)
  }
  m.box(0,h/2,-1.229,4.162,h,.165,lime,'lime')
  block(0,-1.229,4.162,.165,h)
  m.box(0,h-.297,1.163,4.224,.218,.204,elm)
  m.box(0,h-.061,0,4.222,.122,2.682,ink)
  for(let i=-2;i<=2;i++)m.box(i*.939,h-.169,0,.109,.174,3.584,elm)
  rafterEnds(m,4.27,1.329,h,.82,.33,false)
  tiledRoof(m,5.468,4.014,1.101,meal?'slate':'porch',h,0,null,false,0,0,false,meal?719:774)
  block(0,0,5.468,4.014,h+1.101,h-.379)
  return b+.018
}

function receiving(m,block){
  const b=anteroom(m,block,false)
  hanging(m,.544,1.976,-1.09,1.938,1.205,2)
  // Calling cards clipped into a comb, and a brush to enter arrivals.
  const y=table(m,1.095,b,-.157,1.216,.707,true)
  block(1.095,-.157,1.216,.707,y)
  chair(m,block,1.094,b,-.826)
  for(const u of [1.396,1.667])m.box(u,y+.123,-.165,.041,.246,.38,ink)
  for(let i=0;i<6;i++){
    const z=-.33+i*.061
    m.box(1.53,y+.075,z,.251,.152,.022,elm)
    m.box(1.531,y+.149+i*.012,z+.027,.201,.256+i*.018,.012,i%2?paper:0xc8ac7e,'fibrePaper')
    m.box(1.575,y+.239+i*.018,z+.035,.019,.047,.005,ink)
  }
  m.box(.926,y+.012,-.128,.598,.022,.412,paper,'fibrePaper')
  for(let j=0;j<4;j++)m.box(.767+.083*j,y+.028,-.099,.009,.011,.171+.021*j,ink)
  m.beam([1.057,y+.041,-.262],[1.156,y+.041,.082],.023,.024,ink,'wood',true)
  // Transit cases for hanging scrolls brought to the west study.
  m.box(-1.407,.664,-.098,.839,.927,1.63,ink)
  block(-1.407,-.098,.839,1.63,1.188)
  for(const s of sides){
    m.box(-.979,.675,-.098+s*.376,.032,.759,.686,elm)
    m.box(-.951,.739,-.098+s*.081,.036,.158,.068,brass,'gilt')
  }
  for(let i=0;i<4;i++){
    const x=-1.682+i*.181,tint=i%2?jade:red
    wrapped(m,i%2?'peony':'diamond',x,1.211,-.137,.175,.154,1.146,tint)
    for(const z of [-.502,.24])m.box(x,1.211,z,.178,.161,.048,brass)
    m.box(x,1.293,.217,.096,.009,.363,paper,'mulberry')
  }
}

function dining(m,block){
  const b=anteroom(m,block,true)
  serviceRail(m)
  block(.038,-1.036,1.108,.224,2.142,1.085)
  hanging(m,-.981,1.864,-1.09,.786,1.279,1)
  // Leave the inner aisle and the centre of the doorway free for serving.
  const x=-1.121,y=table(m,x,b,0,1.249,.864,true)
  block(x,0,1.249,.864,y)
  for(const s of sides){
    chair(m,block,x,b,s*.769,false)
    const u=x+s*.324
    m.lathe(u,y,.148*s,[[.072,0],[.084,.031],[.167,.112],[.157,.119],[.142,.102],[0,.064]],paper,'glaze',16)
    m.lathe(u,y+.094,.148*s,[[.127,0],[0,.009]],0xc98c43,'glaze',14)
    broth(m,u,y,.148*s)
    for(const t of sides)m.box(x+s*(.527+t*.023),y+.012,.076*s,.012,.021,.348,ink)
    porcelain(m,x+s*.233,y,-s*.259,.062,.096,jade)
  }
  m.lathe(x,y,0,[[.109,0],[.172,.056],[.164,.076],[0,.068]],red,'glaze',18)
  buns(m,x,y)
  // Separate plating table with covered dishes and three serving trays.
  const top=table(m,1.387,b,-.061,.851,1.884)
  block(1.387,-.061,.851,1.884,top)
  teaService(m,1.387,top,.524)
  for(let i=0;i<3;i++){
    const w=.693+i*.021,z=-.391
    m.box(1.387,top+.031+i*.069,z,w,.042,.897,red)
    for(const s of sides){
      m.box(1.387+s*w/2,top+.059+i*.069,z,.046,.066,.924,ink)
      m.box(1.387,top+.059+i*.069,z+s*.445,w,.066,.042,ink)
    }
  }
  for(const s of sides)m.lathe(1.387,top+.191,-.391+.206*s,[[.093,0],[.157,.104],[.156,.119],[.072,.191],[.029,.193],[0,.237]],jade,'glaze',16)
  for(const y of [1.69,2.171]){
    m.box(1.297,y,-.89,1.138,.061,.406,elm)
    for(let i=0;i<4;i++)porcelain(m,.911+i*.254,y+.031,-.91,.106,i%2?.231:.182,i%2?paper:jade)
  }
  for(const u of [.786,1.804])m.box(u,1.944,-1.086,.056,.879,.091,ink)
  block(1.297,-.89,1.138,.406,2.433,1.655)
}

export function panResidence({homes,trees,plants,materials,obstacle,structures}){
  // Train the narrow side towards the study and leave room for gusts.
  const maple=place(trees,plants.tree('maple',145),ox-1.923,.215,67.61,10*Math.PI/9)
  maple.scale.multiply({x:.248,y:.353,z:.248})
  for(const [u,v] of [[2.16,66.92],[3.85,68.06],[5.31,67.35],[-1.84,67.42]]){
    place(trees,plants.tree('understory',41),ox+u,u<0?.31:.112,v,1.71*u).scale.multiplyScalar(.39)
  }
  function room(name,x,z,side,w,d,levels,build){
    const m=meshWriter(materials,1499+side)
    const angle=side*Math.PI/2,c=Math.round(Math.cos(angle)),s=Math.round(Math.sin(angle))
    const block=(u,v,width,depth,h,min=0)=>obstacle(ox+x+c*u+s*v,z-s*u+c*v,s?depth:width,s?width:depth,h,min)
    build(m,block)
    lineResidence(homes,materials,'潘府·'+name,ox+x,z,side)
    const group=place(homes,m.finish('潘府·'+name),ox+x,0,z,angle)
    // World axes relative to the half-turned hall. Leave the whole
    // stairwell open, including the gaps between the treads.
    if(build===hall)bindRoom(group,[materials.timber,materials.lime,materials.paper],
      [-5.4,5.4,upper-.005,7.074,-2.33,3.36],[
        ['z',-1,-1.58,1.58,upper-.005,7.074],
        ['y',-1,3.76,5.4,-2.26,2.43]
      ],true)
    if(w)structures.push({x:ox+x,z,w:s?d:w,d:s?w:d,floors:levels,kind:'hall',sign:'',ward:true})
  }
  room('门房',-4.95,63.24,1,4.28,2.688,1,receiving)
  room('小宴厅',4.95,63.24,3,4.28,2.688,1,dining)
  room('西斋',-4.8,70.54,1,7.82,3.25,1,westStudy)
  room('东茶寮',4.81,72.34,3,5.64,3.18,1,eastTea)
  room('正堂与寝楼',0,80.24,2,11.47,7.27,2,hall)
  room('竹石庭',0,0,0,0,0,0,court)
}
