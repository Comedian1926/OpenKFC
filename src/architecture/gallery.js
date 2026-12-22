// South Street upper rooms. Wall plane z=0, gallery lip z=.86, deck y=4.2335.
// The three bays share a load path with the eaves but have different spans.
import {balconyGarden} from './trailingGarden.js'
import {silkLamp} from './silkLamp.js'
import {porcelain} from './shops.js'

const {PI,sin,cos}=Math
const iron=0x44322d, cedar=0x835539, tea=0x3d6258, brass=0xd2a467, fir=0x613b2b
const slim='detail:wood'
const rooms={
  noodles:{jambs:[-4.425,-.87,1.24,4.425],color:0x70513d,accent:0xba8c58,windows:['ajar','open','paper']},
  silk:{jambs:[-4.425,-2.04,.93,4.425],color:0x603232,accent:0xad7851,windows:['paper','open','ajar']},
  stage:{jambs:[-4.425,-2.27,2.27,4.425],color:0x8b3020,accent:0xd19849,windows:['paper','open','paper']},
  inn:{jambs:[-4.425,-1.82,1.34,4.425],color:0x50382a,accent:0x7e8c76,windows:['ajar','paper','moon']}
}

// Horizontal courses, a recessed centre and separate moulded caps. Leave
// the top of each rail below the shutters, including the corner returns.
function rail(m,left,right,kind,{color,accent}){
  const w=right-left,mid=(left+right)*.5,z=.735
  const n=Math.max(2,Math.round(w/(kind==='noodles'?1.05:1.46)))
  for(const [h,d,c] of [[4.36,.103,color],[5.017,.091,color],[5.075,.046,accent]]){
    m.box(mid,h,z,w,d,d+.043,c)
  }
  for(let i=0;i<n;i++){
    const step=w/n,x=left+(i+.5)*step,a=step/2-.057
    if(i)m.lathe(x-step/2,4.228,z,[[.059,0],[.059,.74],[.086,.791],[.078,.896],[.046,.942],[0,.958]],color,'wood',8)
    const stick=(p,q,r=.042,tone=color)=>m.beam([x+p[0],p[1],z],[x+q[0],q[1],z],r,r+.009,tone,slim)
    if(kind==='inn'){
      m.box(x,4.525,z,step-.065,.315,.08,0x485348)
      m.box(x,4.532,z+.049,step-.166,.216,.034,cedar,slim)
      for(const k of [-2,-1,0,1,2])stick([k*a/2.45,4.68],[k*a/2.45,4.977],.054)
    }else if(kind==='stage'){
      // A fan of turned spindles with a gilded arc.
      for(let j=0;j<=8;j++){
        const point=k=>[-a*cos(k*PI/8),4.412+.48*sin(k*PI/8)]
        stick([0,4.396],point(j),.031,j%2?accent:color)
        if(j)stick(point(j-1),point(j),.042,accent)
      }
      m.box(x,4.421,z,step,.062,.094,accent,slim)
    }else if(kind==='silk'){
      for(const s of [-1,1]){
        stick([s*a,4.41],[s*a*.48,4.956])
        stick([s*a*.48,4.956],[0,4.41])
        stick([s*a*.92,4.95],[s*a*.46,4.412],.03,accent)
      }
    }else{
      m.box(x,4.8,z,step,.064,.087,cedar)
      for(let k=-1;k<=1;k++)stick([k*a*.59,4.4],[k*a*.59,4.788],.05)
    }
  }
}

function lattice(m,x,y,z,w,h,lit,col){
  m.panel('paper',x,y,z,w,h,lit,[0,.752,1,.998])
  for(const s of [-1,1]){
    m.box(x+s*w*.5,y,z+.025,.074,h+.06,.084,col)
    m.box(x,y+s*h*.5,z+.026,w,.087,.09,col)
  }
  for(let j=1;j<4;j++)m.box(x+w*(j/4-.5),y,z+.038,.042,h,.054,col,slim)
}

// Form a real circular opening by fanning strips to the square perimeter.
// The lantern-lit paper and its woven grille sit behind the plaster reveal.
function roundWindow(m,x,w){
  const y=5.802,r=.883,n=48
  const ring=(j,d,z)=>[x+d*cos(j*2*PI/n),y+d*sin(j*2*PI/n),z]
  const corner=j=>{
    const a=j*2*PI/n,k=1/Math.max(Math.abs(sin(a)),Math.abs(cos(a)))
    return [x+w*.5*cos(a)*k,y+1.583*sin(a)*k,-.044]
  }
  for(let j=0;j<n;j++){
    const k=j+1
    const reveal=[ring(j,r,-.044),corner(j),corner(k),ring(k,r,-.044)]
    m.quad('lime',0xe6dbc2,...reveal,reveal.flatMap(([u,v])=>[u/1.8,v/1.8]))
    for(const [d,e,z,t,col] of [[r,r-.064,-.044,.027,fir],[r-.064,r-.101,.027,.023,cedar],[r-.101,r-.101,.023,-.196,iron]]){
      m.quad('wood',col,ring(j,e,t),ring(j,d,z),ring(k,d,z),ring(k,e,t))
    }
  }
  lattice(m,x,y,-.207,r*2,r*2,0xeac99b,iron)
  for(let j=-3;j<=3;j++){
    const u=j*.203,len=2*Math.sqrt((r-.085)**2-u*u)
    m.box(x+u,y,-.12,.032,len,.042,cedar,slim)
    if(j%2)m.box(x,y+u,-.113,len,.032,.04,cedar,slim)
  }
}

function room(m,x,w,mode,color,kind){
  if(mode==='moon')return roundWindow(m,x,w)
  if(mode!=='open'){
    m.box(x,4.665,-.115,w,.875,.172,color)
    m.box(x,5.135,-.075,w,.121,.289,cedar)
    m.box(x,6.995,-.093,w,.511,.167,color)
  }
  if(mode==='paper'){
    lattice(m,x,5.966,-.131,w-.195,1.529,0xe2ccaa,color)
    return
  }
  if(mode!=='open')lattice(m,x,5.864,-.208,w-.21,2.296,0xe1bf91,color)
  if(mode==='ajar'){
    // Hinged awning window and paired stays, open above the gallery rail.
    const a=[x-w*.455,6.732,-.029],b=[x+w*.455,6.732,-.029]
    const c=[b[0],6.057,.514],d=[a[0],6.057,.514]
    m.quad('reed',0xd3b990,d,c,b,a,[0,0,w*.43,1.16])
    for(const [u,v] of [[a,b],[b,c],[c,d],[d,a]])m.beam(u,v,.072,.073,fir)
    for(const s of [-1,1]){
      const px=x+w*s*.385
      m.beam([px,5.155,.018],[px,6.066,.507],.036,.039,cedar)
    }
    m.box(x,5.573,-.1,w-.16,.732,.067,iron)
    for(let i=0;i<4;i++)m.box(x,5.29+i*.177,-.048,w-.177,.156,.063,color)
  }else{
    for(const s of [-1,1]){
      m.box(x+s*(w/2-.174),5.51,-.397,.156,2.58,.815,cedar)
      for(const y of [4.438,5.136,6.657])m.box(x+s*(w/2-.161),y,-.387,.19,.092,.887,iron)
    }
    silkLamp(m,x+.17,6.916,-.889,kind==='stage'?1.192:.84)
    m.box(x,6.948,-.866,w,.142,.19,color)
  }
}

function dryingRack(m){
  for(const x of [-4.05,-1.233])m.beam([x,6.801,.473],[x,6.801,1.042],.053,.057,iron)
  m.box(-2.62,6.79,1.018,3.257,.079,.075,cedar)
  // Braids of garlic, tied at uneven intervals to the eaves of the kitchen.
  for(let i=0;i<6;i++){
    const x=-3.92+i*.252
    const drop=.293+.086*(i%3)
    m.box(x,6.77-drop/2,1.016,.019,drop,.021,brass,slim)
    for(let j=0;j<12;j++){
      const a=j*2.4+i
      m.lathe(x+.054*sin(a),6.754-drop-j*.039,1.017+.054*cos(a),[[.019,0],[.051,.026],[.047,.059],[.015,.083],[0,.129]],j%3?0xdfbf8a:0xb3946a,'detail:dough',6)
    }
  }
}

export function upperGallery(m,kind){
  const design=rooms[kind]
  if(!design)throw Error('Missing gallery for '+kind)
  const {jambs,windows,color,accent}=design
  for(let i=0;i<3;i++){
    const l=jambs[i],r=jambs[i+1]
    room(m,(l+r)/2,r-l,windows[i],color,kind)
    rail(m,l,r,kind,design)
  }
  m.box(0,7.046,-.084,8.898,.586,.246,color)
  m.box(0,7.458,.148,9.134,.286,1.349,iron)
  m.box(0,7.186,.487,9.171,.298,.268,color)
  m.box(0,7.393,.776,9.462,.158,.192,accent)
  if(kind==='stage'||kind==='silk')m.panel('beamPaint',0,7.188,.627,8.998,.232,0xe5cea2,[0,0,6,1])
  m.box(0,4.185,.846,10.529,.085,.063,color)
  for(const x of jambs){
    m.lathe(x,4.227,.48,[[.194,0],[.182,.104],[.128,.179],[.122,2.663],[.15,2.859]],color,'wood',14)
    m.box(x,5.715,-.006,.168,3.01,.175,color)
    for(const h of [4.384,6.819,6.895])m.lathe(x,h,.48,[[.133,0],[.135,.031]],accent,slim,14)
    m.box(x,6.954,.49,.356,.227,.349,color)
    m.box(x,7.078,.698,.214,.158,.976,cedar)
    m.box(x,7.217,.991,.858,.135,.184,kind==='stage'?tea:color)
    for(const s of [-1,1]){
      m.beam([x,6.734,.492],[x+.523*s,7.077,.509],.095,.125,color)
      m.box(x+.297*s,7.308,.996,.161,.138,.193,accent)
    }
    m.box(x,4.657,.734,.131,.911,.136,color)
    m.lathe(x,5.104,.734,[[.09,0],[.086,.054],[.055,.08],[0,.136]],accent,slim,8)
  }
  for(const s of [-1,1]){
    m.box(s*4.763,5.034,.735,.726,.089,.111,color)
    m.box(s*4.763,4.344,.735,.726,.086,.092,color)
    for(let i=1;i<=4;i++)m.box(s*(4.425+.173*i),4.69,.735,.059,.683,.064,color)
  }
  if(kind==='noodles'){
    dryingRack(m)
    for(const [i,x] of [1.839,2.46,3.35,3.78].entries())porcelain(m,x,4.231,.322,.175,.35+.122*i,i%2?tea:0x845434)
  }
  if(kind==='inn'||kind==='noodles'){
    const x=kind==='inn'?2.76:-1.767
    m.box(x,5.135,.801,1.79,.083,.419,fir)
    for(const s of [-1,1])m.beam([x+s*.657,4.78,.736],[x+s*.657,5.118,.961],.056,.064,cedar)
    balconyGarden(m,x,kind==='noodles')
  }
}
