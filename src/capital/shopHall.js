import {silkLamp} from '../architecture/silkLamp.js'
// metres from the street edge. Only u scales with the building width.
// The customer turns left behind the display and can approach the rear bench.
export const hallDepth=5.08
const dark=0x42291f,oak=0x815036,linen=0xc9ad80
export function hallShell(m,w,z,h,loft=false,through=false){
  m.face(0,0,z)
  const k=w/10
  m.box(0,.12,-2.42,w+.08,.24,5.32,0x877a6a,'stone')
  m.box(0,.068,.45,2.39*k,.136,.43,0x867969,'stone')
  m.box(0,.246,.085,2.58*k,.054,.17,oak)
  if(!loft)m.box(0,(h+2.88)/2,-2.5,w,h-2.88,5.12,dark)
  m.box(0,2.77,-.46,w,.22,1.1,dark)
  if(!through)m.box(0,1.56,-5,w,2.86,.14,0xc6ad8b,'lime')
  for(const v of [-1.45,-3.18,-4.8])m.box(loft?-w*.25:0,2.81,v,loft?w/2:w,.19,.19,oak)
  for(const s of [-1,1]){
    const u=s*3.15*k
    m.box(s*(w/2-.08),h/2,-2.53,.16,h,5.06,0xb8a285,'lime')
    m.box(s*(w/2-.18),.47,-2.53,.08,.49,5.01,dark)
    m.box(u,1.48,-1.51,3.54*k,2.86,.148,dark)
    m.panel('paper',u,1.822,-1.415,2.64*k,1.43,0x976644,[0,.008,1,.241])
    m.box(s*1.42*k,1.49,-.76,.14*k,2.76,1.55,dark)
    m.box(u,.62,-.271,3.25*k,.762,.544,0x714733)
    m.box(u,1.027,-.237,3.38*k,.077,.692,oak)
    for(const a of [1.45,4.84])m.box(s*a*k,1.52,0,.202*k,2.66,.203,dark)
    m.box(s*1.42*k,1.52,-1.54,.17,2.66,.21,oak)
    m.box(s*1.34*k,1.52,-4.83,.19,2.66,.18,oak)
    m.box(s*1.28*k,1.46,-.76,.145,2.37,1.28,0x613125)
    for(const y of [.48,1.49,2.46])m.box(s*1.19*k,y,-.76,.055,.095,1.26,oak)
  }
  m.face(0)
}

// A rear work surface, a framed hanging in the axial view, and shelving
// at the end of the left aisle. All heights include the stone floor.
export function hallStock(m,style,loft=false,through=false){
  const art=style==='stage'
  const top=1.059
  // Keep the centre sightline free. The two small pendants hang beside
  // the open leaves, with their cords resting on the first crossbeam.
  for(const sign of [-1,1])silkLamp(m,sign*1.02,2.73,-1.05,.55)
  // Low presentation shelf incorporated into the back screen.
  m.box(0,.71,-4.72,2.38,.09,.43,oak)
  for(const side of [-1,1])m.box(side*.96,.49,-4.71,.11,.46,.31,dark)
  if(art){
    for(let i=0;i<6;i++){
      const x=-.92+i*.153
      m.lathe(x,.756,-4.69,[[.068,0],[.068,.62+i%3*.132],[.034,.65+i%3*.132],[0,.65+i%3*.132]],i%2?linen:0x697458,'wood')
      m.box(x,.991,-4.69,.14,.068,.142,dark)
    }
    for(let i=0;i<4;i++){
      m.box(.66,.794+i*.081,-4.69,.66,.075,.32,linen,'paper')
      m.box(.66,.83+i*.081,-4.69,.69,.018,.34,0x44544c)
    }
  }else if(style==='herbs'){
    for(let j=0;j<4;j++)for(let i=-2;i<=2;i++){
      m.box(i*.426,.94+j*.36,-4.685,.408,.34,.254,oak)
      m.box(i*.426,.985+j*.36,-4.55,.179,.083,.027,linen,'paper')
      m.box(i*.426,.87+j*.36,-4.51,.082,.052,.076,0x937442)
    }
  }else if(style==='silk'){
    for(let j=-2;j<=2;j++){
      m.box(j*.42,2.47,-4.64,.418,.071,.12,oak)
      m.panel('loom',j*.42,1.77+j*.053,-4.6,.398,1.36-j*.106,
        [0xae6141,0x618778,0xc59054,0x7a3b32,0xd9b67b][j+2])
    }
  }else{
    for(let i=-1;i<=1;i++)m.lathe(i*.65,.755,-4.72,
      [[.131,0],[.195,.27],[.114,.39],[.132,.47],[0,.47]],i?0x7d5540:0x8eac99,'glaze',10)
  }
  for(const i of [-1,1])m.box(i*1.17,1.64,-4.83,.097,2.13,.13,oak)
  if(through)m.face(1,-.044,-6.15)
  for(const i of [-1,1])m.box(-2.95+i*1.22,1.37,-4.54,.105,2.25,.61,dark)
  for(const y of [.43,1.09,1.76,2.44])m.box(-2.95,y,-4.54,2.55,.079,.64,oak)
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
    const x=-3.79+i*.557,y=.47+j*.665
    if(art){
      for(let n=0;n<2+(j+i)%3;n++){
        m.box(x,y+.051+n*.104,-4.51,.48,.089,.36,linen,'paper')
        m.box(x,y+.094+n*.104,-4.51,.49,.018,.38,j%2?0x415249:dark)
      }
    }else if(['herbs','wine','feast'].includes(style)){
      m.lathe(x,y,-4.54,[[.125,0],[.21,.26],[.12,.37],[.146,.43],[0,.43]],i%2?0x867653:0x516459,'glaze',8)
    }else{
      m.box(x,y+.227,-4.51,.51,.454,.44,j%2?0x476264:0x975737,'loom')
      m.box(x,y+.23,-4.51,.072,.464,.46,linen)
    }
  }
  if(through)m.face(0)
  for(const y of [.61,2.65])m.box(0,y,-4.79,2.31,.085,.09,dark)
  m.panel(art?'scroll':'paper',0,1.63,-4.84,2.2,2.01,0xffe1b8,art?[.008,.674,.992,.992]:[0,.25,2,.49])
  if(!art)for(let j=-4;j<=4;j++)m.box(j*.237,1.63,-4.78,.033,2,.055,oak)
  if(loft)return
  m.box(2.92,.633,-2.27,2.79,.793,.9,dark)
  m.box(2.92,top-.04,-2.197,2.82,.08,.9,oak)
  if(!art)return
  // Mounting table with a stretched sheet, two paperweights and a brush stand.
  m.box(2.92,top+.012,-2.18,1.73,.024,.72,0xf1ddab,'wood')
  for(let j=0;j<5;j++)m.box(2.94+j*.009,top+.027,-2.41+j*.083,.91-j*.062,.004,.007,0x9d7350)
  for(const i of [-1,1]){
    m.box(2.92+i*.72,top+.051,-2.18,.084,.061,.59,dark)
    m.box(2.92+i*1.28,1.64,-3.77,.116,2.79,.13,oak)
  }
  for(let i=0;i<3;i++){
    const x=2.92+.79*(i-1)
    m.panel('scroll',x,1.71,-3.76,.714,1.64,0xffe1bd,[.01,.005+i/3,.99,(i+1)/3-.005])
    for(const y of [.88,2.54])m.box(x,y,-3.74,.81,.06,.075,dark)
  }
  m.box(2.92,2.67,-3.76,2.68,.12,.15,oak)
  m.lathe(4.02,top,-2.11,[[.114,0],[.103,.24],[.123,.26],[0,.26]],0x607970,'glaze')
  for(let i=-2;i<=2;i++)m.beam([4.02,1.3,-2.11],[4.02+i*.066,1.68-i*i*.016,-2.11+i*.027],.021,.019,oak)
}
