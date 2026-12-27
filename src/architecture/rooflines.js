// Shared by the rendered pitches and the travel surface. A zero hip is
// a full-length ridge with two pitches and a framed gable at either end.
export const rooflines={
  五味斋:{rise:2.12,hip:0,wing:0,tint:0x92867a,gable:'loft',lantern:{x:1.91,hw:1.53,hd:1.07,wall:.64,rise:.54,hip:.61,wing:.19}},
  张记绸庄:{rise:2.29,hip:.37,wing:.79,sweep:.38,tint:0x7e8887},
  三元楼:{rise:2.92,hip:.67,wing:1.17,sweep:.56,tint:0x627679,crown:true,bell:true},
  清风客栈:{rise:1.75,hip:.24,wing:.4,sweep:.19,lantern:{x:-.53,hw:2.97,hd:1.32,wall:.87,rise:.69,hip:.45,wing:.26},tint:0x787672},
  同春堂:{rise:2.76,hip:0,wing:0,tint:0x747f75,gable:'round'},
  丰乐楼:{rise:3.19,hip:.79,wing:1.08,sweep:.41,tint:0x80867b,crown:true},
  孙羊正店:{rise:1.67,hip:0,wing:0,tint:0x906f5c,gable:'brick'},
  梨香斋:{rise:1.94,hip:.55,wing:.55,sweep:.23,tint:0x9a9080}
}

// Evaluated at the same longitudinal coordinate on both sides of each hip.
export function ridgeLift(profile,x,half,t){
  if(!profile?.sweep||half<=0)return 0
  const q=Math.min(1,Math.abs(x)/half)**2
  return profile.sweep*t*t*(q*(.85+.15*q*q)-.32)
}

export function lanternRoof(l,peak){
  return {...l,eave:peak+l.wall,cap:.179,tint:0x6d7775}
}

const {cos,sin,PI}=Math
const dark=0x452e24,cedar=0x885437,ash=0x585954
function vent(m,y,z,r){
  // Deep straight reveal, annular wooden frame and crossed spokes.
  const ring=(j,rad,d)=>[rad*cos(j*PI/16),y+rad*sin(j*PI/16),z+d]
  for(let j=0;j<32;j++){
    const k=j+1
    m.quad('stone',0x201b16,ring(j,r,.005),ring(k,r,.005),[0,y,z+.005],[0,y,z+.005])
    m.quad('detail:wood',0xaf864d,ring(j,r*.94,.106),ring(j,r*.974,.115),ring(k,r*.974,.115),ring(k,r*.94,.106),[0,0,.021,.105])
    if(j%2===0){
      const boss=ring(j,r*.908,.128)
      for(let i=0;i<4;i++){
        const tip=q=>[boss[0]+.017*cos(q*PI/2),boss[1]+.017*sin(q*PI/2),z+.101]
        m.quad('detail:stone',0xb78c51,tip(i),tip(i+1),boss,boss)
      }
    }
    for(const [a,b,d,e,c] of [[.83,1,.086,.111,cedar],[1,1.12,.111,.062,dark],[1.12,1.12,.062,0,cedar],[.83,.83,.003,.086,dark]]){
      m.quad('wood',c,ring(j,r*a,d),ring(j,r*b,e),ring(k,r*b,e),ring(k,r*a,d),[0,0,.067,.122])
    }
  }
  for(let j=-2;j<=2;j++){
    const x=j*r*.284,l=2*Math.sqrt((.87*r)**2-x*x)
    m.box(x,y,z+.048,.031,l,.046,cedar)
    m.box(0,y+x,z+.052,l,.031,.05,cedar)
  }
}

// The verge is visible end-on from the lanes. The bakehouse has pinned
// curved windboards, the pharmacy a hanging finial, the tavern a brick upstand.
function verge(m,gable,a,hd,peak){
  const brick=gable==='brick',loft=gable==='loft'
  for(const side of [-1,1]){
    const at=(t,h,z)=>[side*hd*(1-t),peak(t)+h,a+z]
    for(let j=0;j<24;j++){
      const u=j/24,v=(j+1)/24
      const lift=t=>brick?.239+.39*t**5:.095+.219*(1-t)**7+.12*t**8
      const edge=(t,d,z)=>at(t,lift(t)+d,z)
      const c=brick?[0x725e52,0x9c846a,0x806f60][j%3]:loft?0x874326:0x584235
      const low=brick?.63:.226
      m.beam(edge(u,-low/2,.029),edge(v,-low/2,.029),brick?.272:.186,low,c,brick?'stone':'wood',true)
      m.beam(edge(u,.038,.029),edge(v,.038,.029),.32,.104,j%5===1?0x706c65:ash,'stone',true)
      if(brick)continue
      m.beam(edge(u,-.172,.141),edge(v,-.172,.141),.034,.046,0xc09d67,'wood')
      if(j%2===0){
        const [x,y,z]=edge((u+v)/2,-.071,.129)
        m.beam([x,y,z],[x,y,z+.036],.052,.052,0xbe9148,'detail:stone',true)
      }
    }
    if(!brick){
      const d=loft?.67:.92
      m.beam(at(1,-d+.23,.145),at(.86,-.341,.145),.115,.103,cedar,'wood',true)
      m.beam(at(1,-.051,.201),at(.926,-.36,.201),.113,.078,0xc99e59,'wood',true)
      m.beam(at(.926,-.36,.201),at(1,-d+.123,.201),.113,.078,0xb68040,'wood',true)
    }
  }
  if(brick){
    m.box(0,peak(1)+.39,a+.041,.34,.754,.362,0x826652,'stone')
    m.box(0,peak(1)+.796,a+.041,.469,.124,.475,ash,'stone')
    return
  }
  const h=peak(1),z=a+.161,length=loft?.67:.92
  m.box(0,h-length*.5,z,.153,length+.42,.156,dark)
  m.lathe(0,h-length-.35,z,[[0,0],[.096,.115],[.067,.164],[.139,.211],[.103,.355],[.081,.56]],0xaf763a,'wood',8)
  m.lathe(0,h+.12,z,[[.162,0],[.15,.168],[.078,.203],[.119,.31],[0,.501]],0x786649,'stone',8)
}

export const gableBoard={offset:.016,lift:.021,width:.176,depth:.213}
export function gableEnd(m,shape,y,a,hd,over){
  const {rise,gable}=shape,z=a-over+.063
  const peak=t=>y+rise*t*(.53+.47*t)+(shape.rowGable?
    shape.wing*(1-t)**2+ridgeLift(shape,a,a,t):0)
  const finish=gable==='brick'?'stone':'lime'
  const tint=gable==='round'?0xe3d8bd:gable==='brick'?0x8e7964:0xc7ae8a
  if(shape.local){
    // A simpler timber verge for the secondary lanes, following the exact tile courses.
    for(const s of [-1,1])for(let i=0;i<8;i++){
      const end=t=>[s*hd*(1-t),peak(t)+gableBoard.lift,a+gableBoard.offset]
      m.beam(end(i/8),end((i+1)/8),gableBoard.width,gableBoard.depth,gable==='brick'?ash:cedar,gable==='brick'?'stone':'wood',true)
    }
  }else verge(m,gable,a,hd,peak)
  const u=hd-over
  const post=(x,w)=>{
    const top=peak(1-Math.abs(x)/hd)-.239
    m.box(x,(top+y)/2,z+.045,w,top-y,.106,dark)
  }
  const point=(s,t,d,h)=>[s*hd*(1-t),peak(t)+h,d]
  // Close each cheek against the underside. The verge follows exactly
  // the same curved pitch, outboard of the plaster and exposed truss.
  for(const s of [-1,1]){
    const left=s<0
    for(let j=0;j<8;j++){
      const l=left?j/8:(j+1)/8,r=left?(j+1)/8:j/8
      const A=point(s,l,z,-.12),B=point(s,r,z,-.12)
      m.quad(finish,tint,[A[0],y-.24,z],[B[0],y-.24,z],B,A,
        [A[0]/2,0,B[0]/2,0,B[0]/2,(B[1]-y+.24)/2,A[0]/2,(A[1]-y+.24)/2])
      if(shape.lined){
        const back=z-.143
        m.quad(finish,tint,[B[0],y-.16,back],[A[0],y-.16,back],[A[0],A[1],back],[B[0],B[1],back],
          [B[0]/2,0,A[0]/2,0,A[0]/2,(A[1]-y+.16)/2,B[0]/2,(B[1]-y+.16)/2])
      }
      for(const [d,h,w,k,col,material] of [[z+.042,-.256,.141,.126,dark,'wood'],[a-.04,-.116,.177,.21,cedar,'wood'],[a+.041,-.192,.038,.038,0xc28b52,'detail:wood'],[a-.01,.033,.187,.118,ash,'stone']]){
        m.beam(point(s,l,d,h),point(s,r,d,h),w,k,col,material,true)
      }
    }
    for(const t of [.21,.45,.71]){
      const px=s*hd*(1-t),h=peak(t)-.329
      m.box(px,h,(a+z)/2, .141,.149,a-z+.21,dark)
      m.box(px,h,a+.102,.121,.111,.036,0xad8451,'detail:wood')
      const foot=Math.max(y-.083,h-.376)
      m.beam([px,foot,z],[px,h-.04,a-.148],.076,.087,cedar)
      m.box(px,foot,z+.043,.174,.114,.112,dark)
      if(t===.71)post(px,.12)
    }
    post(s*hd*.55,.147)
    m.beam([s*u*.69,y-.043,z+.046],[s*hd*.29,peak(.71)-.605,z+.046],.094,.105,cedar)
  }
  m.box(0,y-.075,z+.052,u*2+.48,.192,.168,dark)
  m.box(0,y+.041,z+.064,u*2+.19,.057,.186,cedar)
  const center=y+.335*rise
  if(gable==='round'){
    vent(m,center,z,.588)
    for(const s of [-1,1]){
      post(s*.86,.094)
      m.box(s*1.22,center,z+.047,.713,.126,.124,cedar)
      m.beam([s*.86,center-.445,z+.044],[s*1.348,center,z+.044],.097,.096,dark)
    }
  }else{
    const w=gable==='loft'?2.09:1.36,h=rise*.434
    m.box(0,center,z+.018,w,h,.048,0x291d16)
    for(const s of [-1,1]){
      m.box(s*w*.5,center,z+.048,.094,h+.129,.131,dark)
      m.box(0,center+s*h*.5,z+.048,w+.16,.072,.138,cedar)
    }
    if(gable==='loft'){
      for(let j=-4;j<=4;j++)m.box(j*.214,center,z+.079,.064,h,.093,cedar)
      m.box(0,center,z+.112,w,.044,.062,dark)
    }else for(let j=-2;j<=2;j++)m.box(0,center+.125*j,z+.066,w,.06,.089,cedar)
  }
  const crownBase=gable==='round'?center+.637:center+rise*.22
  m.box(0,(y+rise-.236+crownBase)/2,z+.038,.135,y+rise-.236-crownBase,.142,dark)
  m.box(0,y+rise-.312,(z+a)/2,.185,.184,a-z+.15,dark)
}

// Vary the height above the last window and shorten the ridge on the
// steeper houses. Keep the same key in both the renderer and travel mesh.
export function houseRoof(w,d,floors,seed){
  const i=Math.round(seed+2*w+d+floors)%4
  return {eave:floors*4+[-.52,-.24,.16,-.34][i],
    hw:w*.5+[.53,.69,.57,.48][i],hd:d*.5+[.68,.51,.77,.61][i],
    rise:d*[.206,.286,.237,.314][i],hip:[.19,.54,.35,.72][i],
    wing:[.18,.55,.32,.46][i],tint:[0x847764,0x687072,0x73776e,0x6c6562][i],cap:.179}
}
