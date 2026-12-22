import {openCourt,teaSteps} from './marketStudy.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {datum} from './relief.js'

const ink=0x422b23,elm=0x975b39,red=0x843b29,brass=0xc09551
const steps=[0xaca697,0x928980,0xb7ab97,0x99928a]

// A double-sided timber sign faces both approaches. Hang it on the
// outer jamb, clear of the main fascia when looking in from the gate.
export function teaStandard(m,art,x,y,z,half,block){
  const u=half-.083,v=1.32,h=y+3.17
  m.box(u,y+3.32,.23,.127,1.49,.131,red)
  m.beam([u,y+3.27,.24],[u,y+3.89,.97],.084,.107,elm)
  m.box(u,y+3.91,1,.107,.132,1.79,ink)
  for(const k of [3.51,3.79,4.02])m.box(u,y+k,.23,.148,.038,.151,brass)
  m.box(u,y+3.91,1.88,.123,.146,.088,brass)
  for(const s of [-1,1])m.box(u,y+3.73,v+s*.217,.034,.286,.036,brass)
  m.box(u,h,v,.119,.886,.838,ink)
  const text=art.label('茶','松月茶寮')
  for(const s of [-1,1]){
    const edge=u+.063*s,left=v+.344*s,right=v-.344*s
    m.quad('plaque',0xffffff,[edge,h-.344,left],[edge,h-.344,right],
      [edge,h+.344,right],[edge,h+.344,left],text)
    m.box(u,h+.37*s,v,.149,.047,.803,brass)
    m.box(u,h,v+.37*s,.149,.738,.047,brass)
    m.lathe(u,h-.44,v+s*.291,[[.014,-.26],[.036,-.094],[.019,-.043],[.022,0]],red)
  }
  block(x-u,z-.98,.12,.94,4.08,2.45,y)
}

// Reuse the existing soft contact map for objects sitting on a level ledge.
export function contact(m,x,y,z,w,d){
  m.quad('contact',0xffffff,[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d])
}

// The front lip ends outside the drain. The back of the landing stops
// before the customer's path behind the table.
export function teaLanding(m,x,y,z,half,block){
  const width=half*1.92
  const stairs=teaSteps(openCourt)
  for(const [i,back,front,h] of stairs){
    const w=width+i*.13,v=(front+back)/2
    const joints=i%2?[0,.21,.49,.79,1]:[0,.32,.68,1]
    for(let j=1;j<joints.length;j++){
      const a=joints[j-1],b=joints[j],u=w*((a+b)/2-.5)
      const stone=steps[(i+j)%4]
      m.box(u,y+h/2-.023,v,w*(b-a)-.008,h-.014,front-back-.012,0x665c52,'stone')
      m.box(u,y+h-.023,v+.009,w*(b-a)-.006,.046,front-back+.012,stone,'stone')
    }
    block(x,z-v,w/2,(front-back)/2,h,0,y)
  }
  return stairs[0][3]
}

// Shelves stand proud of a warm paper screen. Two sliding leaves collect
// at one jamb, exposing a deeper, darker hollow behind the other half.
export function screenWall(m,y,half,tea){
  const end=half-.08,back=tea?-1.46:-1.91
  const h=tea?2.26:2.36
  for(const s of [-1,1]){
    const cx=s*end*.5
    m.panel('paper',cx,y+1.51,back,end,1.56,s===1?0xffdfa1:0xc0ac86,[0,0,1,1])
    m.box(cx,y+.4,back,end,.75,.085,ink)
    m.box(cx,y+.63,back+.055,end-.108,.042,.04,elm)
    for(const t of [-1,1])m.box(cx+t*(end*.5-.042),y+1.43,back+.042,.079,2.75,.097,red)
    for(const v of [.78,h,2.57])m.box(cx,y+v,back+.042,end,.085,.113,ink)
    for(let j=-2;j<=2;j++){
      const u=cx+end*j/6
      m.box(u,y+h-.19,back+.069,.027,.37,.045,elm)
    }
    m.box(cx,y+h-.34,back+.062,end,.041,.058,elm)
  }
  if(!tea){
    for(let i=0;i<4;i++){
      const u=-end+.16+i*.29,depth=back+.14+.039*i
      m.box(u,y+1.36,depth,.279,2.56,.065,i%2?elm:red)
      for(const k of [.28,1.79,2.45])m.box(u,y+k,depth+.04,.276,.066,.035,ink)
    }
  }
}

export function winePorch(m,goods,x,y,z,half,block){
  screenWall(m,y,half,false)
  block(x,z+1.83,half-.06,.17,2.79,0,y)
  // A deep horizontal beam, hooked brackets and a pair of pendant lamps
  // frame the open side without blocking the tavern door next to it.
  m.box(0,y+3.91,.32,2*half+.25,.217,.23,red)
  m.panel('beamPaint',0,y+3.91,.441,2*half+.14,.161,0xc2aa7e,[0,0,2,.93])
  for(const s of [-1,1]){
    const a=s*(half-.083)
    m.box(a,y+3.67,.23,.158,1.89,.168,red)
    m.beam([a,y+3.18,.23],[a-s*.61,y+3.82,.23],.107,.124,elm)
    m.beam([a,y+3.33,.26],[a,y+3.89,1.11],.089,.095,ink)
    m.box(a,y+3.96,.66,.122,.129,1.28,elm)
    m.box(a,y+3.96,1.29,.142,.154,.064,brass)
    silkLamp(goods,a,y+3.9,1.19,.88)
    block(x-a,z-.71,.16,.58,4.08,2.62,y)
  }
  block(x,z-.32,half+.12,.123,4.03,3.79,y)
  contact(m,0,y+.022,-.052,1.86,.91)
  // Wine crocks sealed with cloth, arranged in two staggered sizes.
  for(const [j,u]of [-1.15,-.64,.99,1.4].entries()){
    const r=j%2?.205:.267,h=r*2.48
    contact(m,u,y+.019,-.89,r*1.62,r*1.36)
    goods.lathe(u,y+.016,-.89,[[.62*r,0],[r,h*.55],[r*.95,h*.79],[.51*r,h*.93],[.61*r,h],[0,h]],
      j%2?0x69402c:0x443731,'glaze',14)
    goods.lathe(u,y+.016+h,-.89,[[.86*r,-.062],[.62*r,.021],[0,.032]],j%2?0xa9472c:0xc18947,'loom',12)
    goods.lathe(u,y+.016+h,-.89,[[.72*r,-.022],[.69*r,-.008]],brass,'wood',12)
  }
  block(x+.91,z+.89,.54,.28,.73,0,y)
  block(x-1.18,z+.89,.47,.28,.73,0,y)
}

// Bridge the north gutter with a shallow two-sided delivery ramp. Each
// collision slice samples the same deck line. The cart wheels stay on soil.
export function loadingRamp(m,x,z,block){
  const y=datum(x,z)
  m.face(0,x,z)
  const spans=[[.57,.04],[1.01,.088],[1.49,.088],[1.96,.045]]
  for(let j=1;j<spans.length;j++){
    const [a,h]=spans[j-1],[b,k]=spans[j]
    const top=(u,v)=>[u,y+h+(k-h)*(v-a)/(b-a),v]
    for(let i=-3;i<=3;i++){
      const u=i*.218
      const l=u-.106,r=u+.106
      m.quad('wood',i%2?0x996c48:0x81583b,top(l,b),top(r,b),top(r,a),top(l,a),[0,0,.16,.61])
      for(const q of [a,b]){
        if(q!==spans[0][0]&&q!==spans.at(-1)[0])continue
        const [p,t]=q===a?[r,l]:[l,r]
        m.quad('wood',ink,[p,y-.01,q],[t,y-.01,q],top(t,q),top(p,q))
      }
    }
    for(const s of [-1,1]){
      const u=s*.76
      const [p,t]=s>0?[b,a]:[a,b]
      m.quad('wood',ink,[u,y-.01,p],[u,y-.01,t],top(u,t),top(u,p))
      m.beam(top(s*.735,a),top(s*.735,b),.053,.03,elm,'wood',true)
    }
    for(let i=0;i<4;i++){
      const v=a+(b-a)*(i+.5)/4
      block(x,z+v,.76,(b-a)/8,top(0,v)[1]-y,0,y)
    }
  }
}

// A broken U of reused sill stones protects the roots. Leave the rear
// open to the side lane and the front path clear for passing customers.
export function treeSeat(m,{x,z},block){
  const y=datum(x,z)
  m.face(0,x,z)
  contact(m,0,y+.024,-.23,1.36,1.27)
  for(const [i,u] of [-.74,0,.74].entries()){
    const h=[.32,.34,.309][i]
    m.box(u,y+h/2-.045,-.93,.727,h,.34,0x64594e,'stone')
    m.box(u,y+h-.028,-.93,.736,.071,.403,steps[i],'stone')
    block(x+u,z-.93,.37,.202,h,0,y)
  }
  for(const s of [-1,1]){
    const a=s*.98,len=s<0?1.48:1.08
    for(let j=0;j<2;j++){
      const v=-.72+(j+.5)*len/2
      m.box(a,y+.083,v,.259,.237,len/2-.012,steps[j+1],'stone')
    }
    block(x+a,z-.72+len/2,.13,len/2,.201,0,y)
  }
  // Two worn boards turn the broader west end into a seat.
  for(const u of [-.91,-.12])m.box(u,y+.37,-.93,.082,.069,.376,ink)
  for(const v of [-1.031,-.831])m.box(-.52,y+.428,v,1.138,.062,.189,elm)
  block(x-.52,z-.93,.57,.196,.459,.341,y)
}
