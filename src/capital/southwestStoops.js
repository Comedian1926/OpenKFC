import {northDisplays} from './northWork.js'
import {meshWriter} from '../architecture/mesh.js'
import {climber} from './southwestVine.js'
import {silkLamp} from '../architecture/silkLamp.js'

const oak=0x62412c,dark=0x453128,elm=0x906040,straw=0xbc9053,iron=0x453f39
const signs=[-1,1],turn=Math.PI*2

function trestle(m,x,w,d,top,fine){
  for(const s of signs){
    const u=x+s*(w/2-.123)
    for(const k of signs){
      m.box(u,(top-.07)/2,k*(d/2-.105),.089,top-.07,.092,oak)
      if(fine)m.beam([u,top-.294,k*(d/2-.102)],[u-s*.246,top-.061,k*(d/2-.102)],.053,.063,elm)
    }
    m.box(u,.123,0,.091,.082,d-.106,oak)
    m.box(x,top-.105,s*(d/2-.105),w-.14,.104,.069,dark)
  }
  const n=fine?3:1
  for(let i=0;i<n;i++)m.box(x,top-.038,d*((i+.5)/n-.5),w,.076,d/n-.006,i===1?elm:0x7b5034)
}

// The coarse and fine stages share the same vessel profile. Matte earthenware
// uses the stone finish, leaving just the little dipping cup glazed.
function vessel(m,x,y,z,r,h,tint,fine,layer='stone'){
  const profile=fine?[[.58,0],[.625,.025],[.625,.071],[.61,.085],[.659,.13],[.829,.31],
    [.936,.456],[1,.606],[.996,.674],[.967,.744],[.89,.821],[.68,.926],
    [.672,.951],[.74,.963],[.735,.996],[.696,1],[.601,.992],[.58,.91],[.72,.768],[0,.69]]:
    [[.59,0],[.72,.2],[1,.63],[.9,.821],[.69,1],[0,.91]]
  const pigment={}
  // Darken the hollow and the clay above the foot without changing the
  // glaze or wall material shared by the rest of the neighbourhood.
  function fire(i,a,c){
    const [,v]=profile[i],inner=i>=(fine?16:5)
    const light=(inner?.37:v<.097?.67:v>.949?1.18:1)+.05*Math.sin(a*5+x*17+v)+.044*Math.cos(a*3-v)
    pigment.r=c.r*light
    pigment.g=c.g*light
    pigment.b=c.b*light
    return pigment
  }
  m.lathe(x,y,z,profile.map(([u,v])=>[u*r,v*h,.012*u]),tint,layer,fine?24:10,fire)
}

function frame(m,x,y,z,w,h,n,color){
  for(let j=0;j<n;j++){
    const point=k=>[x+w*Math.cos(turn*k/n),y+h*Math.sin(turn*k/n),z]
    m.beam(point(j),point(j+1),.022,.031,color)
  }
}

function herb(m,x,y,z,h,fine){
  const steps=fine?5:2
  for(let j=0;j<19;j+=fine?1:2){
    const a=j*2.399,r=h*(.21+.33*(j%4)/3),bend=.56+.16*(j%5)
    const col=[0x707c36,0x6c8439,0x4e6428,0x979644][j%4]
    function at(t,edge){
      const angle=a+.38*t*Math.cos(j),width=(fine?.031:.048)*(.28+.72*Math.sin(Math.PI*t))
      const w=width*edge
      return [x+r*t*Math.cos(angle)-w*Math.sin(angle),y+h*t*(1.38-bend*t)-.34*Math.abs(w),
        z+r*t*Math.sin(angle)+w*Math.cos(angle)]
    }
    for(let i=0;i<steps;i++){
      const t=i/steps,u=(i+1)/steps,tip=at(u,0)
      for(const side of signs)m.quad('leaf',col,at(t,0),at(t,side),u===1?tip:at(u,side),tip,undefined,.64+.36*u)
    }
  }
}

function flowers(m,fine){
  // Pegged spars only cover the sill end.
  for(const x of [-1.291,1.31]){
    m.box(x,1.184,-.237,.094,2.368,.099,oak)
    m.box(x,.114,-.237,.216,.228,.213,0x81776b,'stone')
    m.beam([x,1.903,-.229],[x-Math.sign(x)*.39,2.294,-.229],.073,.089,elm)
  }
  m.box(0,2.312,-.241,2.903,.139,.128,dark)
  m.box(.533,2.322,.361,1.813,.081,.102,oak)
  for(const x of [-.317,.047,.441,.852,1.297])m.box(x,2.397,-.047,.078,.081,.928,elm)
  if(fine){
    for(let i=0;i<5;i++)m.box(-1.224+i*.191,1.518,-.29,.024,1.631,.038,straw)
    for(const y of [.867,1.401,2.106])m.box(-.87,y,-.28,.989,.043,.031,elm)
    silkLamp(m,.764,2.278,.308,.77)
  }else m.lathe(.764,1.631,.308,[[.087,0],[.174,.079],[.172,.408],[.087,.48]],0xffedcf,'lantern',8)
  trestle(m,.228,1.918,.677,.647,fine)
  vessel(m,-.086,.647,-.09,.222,.429,0xb67e50,fine)
  vessel(m,-1.031,.015,.126,.271,.424,0x925438,fine)
  vessel(m,.751,.647,.088,.197,.291,0x846340,fine)
  climber(m,fine)
  herb(m,.751,.902,.088,.548,fine)
  if(fine){
    for(const x of [.301,.398])m.beam([x,.66,.158],[x+.131,.66,-.179],.021,.016,0x3f4136,'wood',true)
  }
}

function jars(m,fine){
  // A single big covered crock, a raised dispensing pot and a used cup.
  m.box(-.576,.082,0,1.003,.164,.948,0x756658,'stone')
  vessel(m,-.577,.164,0,.412,.748,0x664239,fine)
  m.lathe(-.577,.912,0,[[.357,0],[.355,.036],[.083,.123],[0,.124]],0xe3bf8f,'reed',fine?24:8)
  trestle(m,.567,.984,.773,.474,fine)
  vessel(m,.382,.474,-.083,.264,.517,0x6a5236,fine)
  vessel(m,.856,.474,.189,.122,.182,0x92a193,fine,'glaze')
  if(!fine)return
  for(let i=0;i<7;i++){
    const a=i*turn/7
    m.beam([-.577+.351*Math.cos(a),.949,.351*Math.sin(a)],[-.577,1.047,0],.016,.023,oak)
  }
  m.lathe(-.577,.938,0,[[.357,0],[.36,.022]],dark,'wood',18)
  m.lathe(.382,.966,-.083,[[.199,0],[.201,.018],[.193,.029]],0x967658,'wood',24)
  m.beam([.347,.91,-.074],[.718,1.047,-.199],.029,.021,straw,'wood',true)
  m.lathe(.703,1.008,-.194,[[.039,0],[.091,.043],[.063,.046],[0,.017]],elm,'wood',12)
}

// The cream half of the double-sided silk atlas has a small woven border.
// Tight turns around the rail become loose flutes toward the uneven hem.
function drape(m,x,y,z,w,h,col,fine){
  const n=fine?24:6
  const path=[[.23,-.66],[.14,-.14],[.069,.006],[-.022,.034],[-.081,-.048],[-.096,-.42],[-.123,-.76],[-.134,-1]]
  function pt(u,i){
    const [v,k]=path[i],sag=Math.max(0,-k)
    const ripple=.064*Math.sin(u*14.8+1.24*k)+.026*Math.sin(29*u+1.1)
    return [x+w*(u-.5)+sag*.058,y+k*h+sag*(ripple*.36+.091*(u-.39)),z-v+ripple*(.06+sag)]
  }
  const tex=[.004,.303,.375,.424,.48,.676,.86,.997]
  for(let i=1;i<path.length;i++)for(let j=0;j<n;j++){
    const a=j/n,b=(j+1)/n,p=pt(a,i-1),q=pt(b,i-1),r=pt(b,i),s=pt(a,i)
    const tint=fine&&(j===1||j===n-2)?0xe2d4b6:col
    m.quad('damask',tint,p,q,r,s,[a*.482,tex[i-1],b*.482,tex[i]])
  }
}

function wash(m,fine){
  // A short drying fork leaves standing space behind the tub.
  for(const x of [-1.109,-.197]){
    m.box(x,.733,-.011,.064,1.466,.072,oak)
    m.box(x,.056,0,.136,.112,.687,elm)
    if(fine)m.beam([x,.081,.304],[x,.41,-.01],.05,.05,dark)
  }
  m.box(-.645,1.427,-.017,1.127,.079,.086,elm)
  drape(m,-.671,1.461,-.017,.696,.977,0x7293aa,fine)
  const x=.269
  for(const k of signs)m.box(x+k*.251,.184,0,.169,.368,.72,0x827669,'stone')
  m.lathe(x,.365,0,[[.344,0],[.403,.44],[.419,.465],[.378,.465],[.329,.056],[0,.056]],0x965d34,'wood',fine?20:9)
  for(const y of [.451,.731]){
    const r=.351+(y-.365)*.14
    m.lathe(x,y,0,[[r,0],[r+.007,.05]],iron,'wood',fine?20:9)
  }
  m.lathe(x,.743,0,[[.361,0],[0,0]],0x4b5d56,'glaze',fine?18:9)
  m.beam([x-.231,.846,-.347],[x+.167,.846,.384],.274,.055,0xb6894f,'wood',true)
  if(fine){
    for(let i=0;i<11;i++){
      const t=i/10,u=x-.182+.303*t,v=-.267+.553*t
      m.beam([u-.103,.88,v+.056],[u+.103,.88,v-.056],.023,.019,elm)
    }
    for(let i=0;i<18;i++){
      const t=i*turn/18,p=(r,y)=>[x+r*Math.cos(t),y,r*Math.sin(t)]
      m.beam(p(.348,.389),p(.412,.828),.012,.014,oak)
    }
  }
  vessel(m,.942,.012,-.154,.219,.311,0x905d42,fine)
}

function basket(m,x,y,z,r,h,fine,finished){
  const n=fine?28:8
  const body=finished?0xf7d39c:0xffefd6
  m.lathe(x,y,z,[[.622*r,0],[.736*r,.19*h],[r,h],[r*.91,h],[.621*r,.12*h],[0,.12*h]],body,'reed',n)
  m.lathe(x,y+h-.029,z,[[r,0],[r+.004,.036],[r-.043,.036]],0x9f7242,'wood',n)
  if(fine){
    for(let i=0;i<14;i++){
      const a=i*turn/14,at=(u,t)=>[x+u*r*Math.cos(a),y+h*t,z+u*r*Math.sin(a)]
      m.beam(at(.625,.008),at(.744,.192),.015,.016,straw)
      m.beam(at(.744,.192),at(1.01,.979),.016,.017,straw)
    }
    // A flat split goes over and under successive uprights. Shift the
    // next course by one stake so the weave follows the curved wall.
    const rows=finished?13:7
    for(let j=0;j<rows;j++){
      const start=.19+.748*j/rows
      const point=(k,t)=>{
        const a=k*turn/n
        const u=r*(.674+.326*t)+.006+.007*Math.cos(k*Math.PI/2+j*Math.PI)
        return [x+u*Math.cos(a),y+t*h,z+u*Math.sin(a)]
      }
      const end=start+.671/rows,col=j===1||j===rows-2?0x9e6f42:body
      for(let i=0;i<n;i++)
        m.quad('reed',col,point(i+1,start),point(i,start),point(i,end),point(i+1,end),
          [(i+1)/n,.002+j/36,i/n,.021+j/36])
    }
  }
  const height=finished?.337:.136
  for(let i=0;i<9;i++){
    const p=k=>[x+r*.943*Math.cos(k*Math.PI/9),y+h-.02+height*Math.sin(k*Math.PI/9),z+.101*Math.sin(k*Math.PI/9)]
    if(finished)m.beam(p(i),p(i+1),.041,.033,oak)
    else if(fine){
      const a=turn*i/9
      m.beam([x+r*Math.cos(a),y+h,z+r*Math.sin(a)],[x+1.19*r*Math.cos(a),y+h+height*(.65+.32*Math.cos(4*a)),z+1.19*r*Math.sin(a)],.015,.022,straw)
    }
  }
}

function baskets(m,fine){
  trestle(m,-.249,2.047,.88,.624,fine)
  basket(m,-.887,.624,.026,.311,.423,fine,true)
  basket(m,-.174,.624,-.081,.239,.299,fine,false)
  // Spare hoops and graded split cane leave one end of the bench clear.
  for(const z of [-.082,-.046])frame(m,.977,.373,z,.346,.363,fine?17:8,elm)
  for(let i=0;i<(fine?13:5);i++){
    const a=i*2.4,r=.035+.069*(i%4)/3,u=.88+r*Math.cos(a),v=-.27+r*Math.sin(a)
    m.beam([u,.02,v],[u+.241,.91+.41*(.5+.5*Math.sin(1.76*i)),v+.196],.029,.033,i%3?straw:elm,'wood',true)
  }
  for(const y of [.21,.727])m.lathe(.88+y*.212,y,-.27+.172*y,[[.132,0],[.131,.046]],dark,'wood',9)
  if(fine){
    for(let i=0;i<9;i++){
      const x=.163+.058*i
      m.beam([x,.638,.334],[x+.078,.645,-.216+.069*Math.cos(i*2.1)],.019,.014,i%2?elm:straw,'wood',true)
    }
    m.beam([-.413,.64,.331],[.144,.644,.295],.037,.02,dark,'wood',true)
  }
}

// On the indoor workbench the weft is complete at the foot. Untrimmed
// splints extend past the last course, visible through the open casement.
export function caneBench(m){
  trestle(m,0,2.327,1.127,.775,true)
  for(const s of signs){
    const x=s*.832
    m.beam([x,.806,.395],[x,1.791,.052],.067,.082,oak,'wood',true)
    m.beam([x,.775,-.308],[x,1.52,.146],.072,.067,elm)
  }
  m.box(0,1.683,.078,1.888,.087,.111,dark)
  for(let i=0;i<24;i++){
    const x=-.742+i*.064
    m.beam([x,.783,.411],[x+.028*Math.sin(i),1.716+.141*Math.sin(i*2.71),.067],.031,.042,i%3?straw:0xb07b3d,'wood',true)
  }
  for(let j=0;j<13;j++){
    const y=.821+.044*j,z=.39-.338*(y-.821)
    m.box(0,y,z+.018,1.59,.039,.029,j<2||j===9?oak:0xc19d58)
  }
  basket(m,-.881,.775,-.26,.241,.292,true,false)
  for(let i=0;i<8;i++){
    const v=-.383+.036*i
    m.beam([-.54,.794,v],[.961+.12*Math.sin(i),.79,v+.043],.027,.017,i%2?oak:straw,'wood',true)
  }
}

const displays={人字门厦:flowers,通檐廊:jars,竹帘半廊:wash,山面窗厦:baskets,...northDisplays}
export function workModel(art,front,fine){
  const m=meshWriter(art)
  displays[front](m,fine)
  return m.finish((fine?'巷业·':'远业·')+front)
}
export function workKits(art,batch){
  return Object.fromEntries(Object.keys(displays).map(front=>[front,[
    batch(workModel(art,front,false),1,false),batch(workModel(art,front,true),1,true)
  ]]))
}
