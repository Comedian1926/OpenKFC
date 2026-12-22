import {lotusClock,reportDesk} from './timekeeping.js'
// Built in the local courtyard frame. Use the same nosings for the rendered
// flight and travel. Both the instrument deck and the duty room are usable.
const red=0x963422,ox=0x6d291e,elm=0x99603c,ink=0x3d2720,green=0x325950
const gold=0xc29754,stone=0xc3b69f,ash=0x897d70,cream=0xdfcea9
const sides=[-1,1]
function flight(m,block,x,z,h,n,stoneSteps=false){
  const half=.86,run=stoneSteps?.302:.273,layer=stoneSteps?'stone':'wood'
  const tread=h/n
  for(let i=0;i<n;i++){
    const b=z+(n-i-.5)*run,y=(i+1)*tread
    block(x,b,half*2,run,y)
    const col=stoneSteps?ash:ox
    m.panel(layer,x,y-tread/2,b+run/2,half*2,tread,col)
    for(const a of sides){
      const u=x+a*half,v=b+a*run/2,t=b-a*run/2
      m.quad(layer,col,[u,0,v],[u,0,t],[u,y,t],[u,y,v],[0,0,run,y])
    }
    m.box(x,y-.032,b+.017,half*2+.08,.064,run+.036,stoneSteps?stone:elm,layer)
    if(!stoneSteps)m.box(x,y-.019,b+run/2+.036,half*2,.031,.009,gold,'gilt')
  }
  m.quad(layer,stoneSteps?ash:ox,[x+half,0,z],[x-half,0,z],[x-half,h,z],[x+half,h,z])
  for(const s of sides){
    const a=x+s*half
    block(a,z+run*n/2,.131,run*n,h+.94)
    for(const y of [.27,.956])m.beam([a,h+y,z],[a,y,z+run*n],.133,.126,stoneSteps?stone:red,layer,true)
    for(let j=0;j<=n;j+=2){
      const b=z+j*run,y=h-j*tread,w=j%4?.057:.115
      m.beam([a,y,b],[a,y+.963,b],w,w,stoneSteps?stone:elm,layer)
    }
  }
}
function bench(m,block,x,y,z,width){
  m.box(x,y+.436,z,width,.096,.48,elm)
  for(const s of sides)m.box(x+s*(width/2-.15),y+.194,z,.117,.388,.413,ox)
  block(x,z,width,.484,y+.484,y)
}
export function watchPlatform({m,block},s){
  const h=2.315
  block(0,0,6,6,h)
  block(0,0,7.35,7.35,9.52,6.16,{eave:6.74,hw:3.675,hd:3.675,rise:2.78,hip:1})
  flight(m,block,0,3,h,12,true)
  block(0,-2.4,4.94,.27,h+.96,h)
  for(const a of sides){
    block(a*2.4,0,.32,4.8,h+.96,h)
    block(a*1.584,2.4,1.736,.35,h+.96,h)
    for(const b of sides)block(a*.8,b*2.4,.38,.38,6.74,h)
  }
  bench(m,block,0,h,-1.825,3)
  const x=s*1.57
  m.box(x,h+.66,0,.148,1.32,2.06,red)
  m.box(x,h+1.31,0,.224,.088,2.29,gold,'gilt')
  for(let j=-2;j<=2;j++){
    const z=j*.374
    m.box(x,h+1.129,z,.066,2.258,.081,ink)
    m.box(x,h+2.082,z,.033,.247,.198,s>0?red:green)
    m.box(x,h+2.31,z,.095,.102,.095,gold,'gilt')
  }
  block(x,0,.26,2.29,h+2.36,h)
}

export function timeTower({m,block},w,top,s){
  const r=w/2,h=.24,deck=top*.51+.13,landing=-r+1.086,outer=-r-1.001
  const bell=s<0,brass=0x917143
  m.face(0)
  m.box(0,.12,0,w+.29,.24,w+.29,ash,'stone')
  m.box(0,.052,r+.416,2.24,.104,.56,stone,'stone')
  block(0,0,w+.29,w+.29,h)
  block(0,r+.416,2.24,.56,.104)
  m.box(0,deck-.13,0,w+.24,.26,w+.24,green)
  m.box(0,deck-.031,0,w+.24,.062,w+.24,elm)
  block(0,0,w+.24,w+.24,deck,deck-.26)
  block(0,0,w+1.83,w+1.83,top+w*.52,top-.63,{eave:top,hw:r+.915,hd:r+.915,rise:w*.52,hip:1})
  for(const a of sides)for(const b of sides)block(a*r,b*r,.451,.451,top,h)
  const lintel=2.77
  function wall(x,z,u,v){
    block(x,z,u,v,deck,h)
    m.box(x,(deck+h-.26)/2,z,u,deck-h-.26,v,ox)
  }
  for(const a of sides){
    wall(a*(r-.09),0,.171,w)
    wall(a*(r+1)*.5,r-.09,r-1,.171)
    for(const b of [-.86,0,.86])m.box(a*(r-.19),deck/2,b*(r-.17),.096,deck-.33,.124,red)
    m.box(a*1.02,1.463,r-.186,.124,2.446,.257,red)
    m.box(a*1.085,1.471,r-.647,.103,2.399,1.02,elm)
    for(const y of [.54,2.19])m.box(a*1.085,y,r-.647,.121,.088,1.03,gold,'gilt')
  }
  wall(0,-r+.09,w,.171)
  m.box(0,(deck+lintel-.26)*.5,r-.09,2,deck-.26-lintel,.171,ox)
  m.box(0,lintel,r-.165,w,.19,.36,green)
  block(0,r-.09,2,.19,deck,lintel-.095)
  // Rear clock stand. A stepped water vessel and a graduated staff on one
  // side, folded records and beaters on the other.
  const z=-r+.862
  m.box(0,h+.795,z,2.55,.113,.846,elm)
  for(const a of sides)for(const b of sides)m.box(a*1.106,h+.368,z+b*.332,.118,.736,.12,ox)
  const y=h+.851
  if(w>6){
    if(bell)lotusClock(m,y,z)
    else reportDesk(m,y,z)
  }else{
    m.lathe(-.649,y,z,[[.256,0],[.312,.12],[.352,.62],[.32,.62],[.29,.53],[0,.53]],brass,'gilt',18)
    m.lathe(-.649,y+.552,z,[[.298,0],[0,0]],0x425a54,'gilt',18)
    m.box(-.649,y+1.053,z,.048,1.052,.036,cream,'stone')
    for(let j=0;j<12;j++)m.box(-.649,y+.683+j*.076,z+.019,.04,.018,.009,ink)
    for(let j=0;j<4;j++)m.box(.52,y+.046+j*.09,z,.847,.089,.483,j%2?red:cream)
    for(const a of sides)m.beam([.04,y+.405,z+a*.089],[1.036,y+.405,z+a*.136],.06,.065,ink,'wood',true)
  }
  block(0,z,2.55,.846,y+1.58,h)
  bench(m,block,r-.797,h,.19,.72)
  // West flight terminates on an independently supported landing.
  m.box(outer,deck-.128,landing,2.01,.256,1.68,elm)
  block(outer,landing,2.01,1.68,deck)
  for(const t of sides)m.box(outer-.815,(deck-.256)/2,landing+t*.667,.174,deck-.256,.174,red)
  flight(m,block,outer,landing+.84,deck,Math.ceil(deck/.21))
  function rail(x,z,u,v){
    for(const j of [.15,.927])m.box(x,deck+j,z,u,.099,v,red)
    const n=Math.ceil(Math.max(u,v)/.364)
    for(let k=0;k<=n;k++){
      const t=k/n-.5
      const a=x+(u>v?u*t:0),b=z+(v>u?v*t:0)
      m.beam([a,deck+.151,b],[a,deck+.931,b],.073,.073,ox)
    }
    block(x,z,u,v,deck+.98,deck)
  }
  for(const a of sides)rail(0,a*r,w,.132)
  rail(r,0,.132,w)
  rail(-r,(landing+.84+r)/2,.132,r-landing-.84)
  rail(outer,landing-.84,2.01,.132)
  rail(outer-.91,landing,.132,1.68)
  const x=w*.124,b=w*.046
  if(bell){
    m.beam([x,top-.12,b],[x,deck+top*.275,b],.129,.129,ink)
    m.lathe(x,deck+.713,b,[[.198*w,0],[.194*w,.18],[.152*w,top*.162],[.104*w,top*.193],[0,top*.197]],brass,'gilt',24)
    for(const j of [.055,.188])m.lathe(x,deck+.713+j,b,[[.204*w,0],[.204*w,.057]],gold,'gilt',24)
    m.beam([x-.65,deck+1.13,b-w*.185],[x+.65,deck+1.13,b-w*.185],.138,.14,elm,'wood',true)
    for(const a of sides)m.box(x+.487*a,(top+deck+1.13)/2,b-w*.185,.028,top-deck-1.13,.028,ink)
  }else{
    m.lathe(x,deck,b,[[w*.169,0],[w*.212,top*.101],[w*.169,top*.211],[0,top*.211]],red,'wood',22)
    m.lathe(x,deck+top*.21,b,[[w*.176,0],[w*.176,.06],[0,.061]],cream,'stone',22)
    for(let k=0;k<24;k++){
      const t=k*Math.PI/12
      m.box(x+w*.174*Math.cos(t),deck+top*.203,b+w*.174*Math.sin(t),.058,.064,.058,gold,'gilt')
    }
    for(const a of sides)m.beam([x+a*.17,deck+top*.21+.09,b-.27],[x+a*.32,deck+top*.21+.09,b+.33],.057,.058,elm,'wood',true)
  }
  block(x,b,w*.427,w*.427,top-.36,deck)
}
