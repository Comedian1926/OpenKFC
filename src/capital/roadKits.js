import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {wheel} from '../architecture/landmarks.js'
import {screen} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table,teaService} from '../architecture/shops.js'

const oak=0x53331f,elm=0x94643d,ash=0x968b79,white=0xc9b08b,umber=0x803e29,iron=0x534d45
const sides=[-1,1]
export function roadKit(art,{name,w,d,h,use}){
  const m=meshWriter(art),n=meshWriter(art),contacts=[]
  const a=w/2,b=d/2,y=.117
  const hit=(...part)=>contacts.push(part)
  function wall(x,z,w,d,top,base=y,col=white,layer='lime'){
    m.box(x,(top+base)/2,z,w,top-base,d,col,layer)
    hit(x,z,w,d,top,base)
  }
  function post(x,z,top=h){
    wall(x,z,.27,.27,top,y,oak,'wood')
    n.box(x,.33,z,.42,.44,.42,ash,'stone')
    m.box(x,top-.43,z,.56,.24,.49,elm)
  }
  function cover(z,depth,rise,eave,hip,tint){
    const roof={eave,rise,hw:a+1.09,hd:depth/2,hip,tint,wing:hip?.64:0,
      local:true,gable:hip?null:'brick'}
    tiledRoof(m,2*roof.hw,depth,rise,'slate',eave,0,null,false,z,0,false,0,roof,1.09)
    hit(0,z,roof.hw*2,depth,eave+rise,eave-.39,roof)
  }
  wall(0,0,w+.72,d+.69,y,-.31,ash,'stone')
  if(use==='wain'){
    // A drive-through bay for a loaded cart, transverse repair benches,
    // and a rack of unmounted wheels beside the axle stock.
    for(const s of sides){
      wall(s*a,0,.22,d,2.08)
      for(const z of [-b,0,b]){
        post(s*a,z)
        post(s*2.61,z)
        m.box(s*6.08,h-.37,z,7.35,.42,.29,oak)
        for(const t of sides)n.beam([s*2.61,h-1.42,z],[s*2.61+t*1.23,h-.34,z],.19,.18,elm)
      }
      m.box(0,h-.24,s*b,w+.72,.33,.43,elm)
      m.box(s*2.61,h-.22,0,.27,.39,d+1.6,oak)
      const u=s*6
      for(const z of [-3.57,2.68]){
        for(const x of [-1.94,1.94])m.box(u+x,.55,z,.24,.97,1.22,oak)
        m.box(u,1.04,z,4.65,.23,1.52,elm)
        hit(u,z,4.65,1.52,1.16)
      }
      for(let j=0;j<6;j++)n.box(u,1.23+Math.floor(j/3)*.19,-3.91+j%3*.34,4.34,.18,.27,j%2?oak:elm)
      for(const t of sides){
        const x=u+t*1.12
        wheel(m,[x,2.057,2.68],.86,.094,false,12)
        m.box(x,2.057,2.68,.24,.24,.44,iron)
      }
      hit(u,2.68,4.25,.47,3.03,1.05)
      hit(u,-3.57,4.51,1.45,1.57,1.05)
    }
    cover(0,d+2.41,2.26,h,0,0x756f66)
  }else if(use==='press'){
    // A low grinding hall with two stone mills opens into a taller,
    // independently roofed rear room with a pair of timber lever presses.
    const seam=.52
    for(const s of sides){
      wall(s*a,0,.22,d,h-.97)
      for(const z of [-b,seam,b])post(s*a,z,z===b?h-1:h)
      const x=s*3.91
      m.lathe(x,y,2.78,[[1.35,0],[1.35,.45],[1.2,.51],[1.18,.69],[1.07,.76],[1.05,.94],[.11,.95],[0,.95]],ash,'stone',18)
      n.lathe(x,1.06,2.78,[[.115,0],[.1,.71],[0,.71]],oak,'wood',8)
      m.box(x,1.26,2.78,.18,.18,2.96,elm)
      hit(x,2.78,2.76,2.99,1.39)
      wall(x,-2.55,3.84,1.9,.59,y,oak,'wood')
      for(const t of sides){
        post(x+t*1.32,-2.55,3.63)
        n.box(x+t*1.32,2.81,-2.55,.39,.15,.35,iron)
      }
      m.box(x,3.34,-2.55,3.42,.33,.47,oak)
      m.beam([x-s*1.6,2.24,-2.55],[x+s*1.9,1.47,-2.55],.38,.49,elm,'wood',true)
      m.lathe(x,.59,-2.55,[[.79,0],[.89,.83],[.9,.92],[0,.92]],0xb08750,'reed',14)
      hit(x,-2.55,3.84,1.9,3.66)
      post(s*1.85,seam)
      post(s*1.85,b,h-1)
    }
    m.box(0,h-.31,-b,w+.56,.39,.28,elm)
    wall(0,-b,w,.24,h-.18)
    m.box(0,h-1.26,b,w+.54,.39,.33,oak)
    m.box(0,h-.48,seam,w,1.1,.21,white,'lime')
    cover(-2.94,6.99,2.43,h,.32,0x6e7369)
    cover(3.53,5.94,1.67,h-1,.57,0x868073)
  }else{
    // The street veranda and the communal hearth occupy separate bays.
    // Three sleeping cubicles open to a passage behind the dining benches.
    wall(0,-b,w,.23,h)
    for(const s of sides){
      wall(s*a,-1.09,.24,d-2.19,h)
      for(const x of [a,5.43,1.85]){
        post(s*x,b)
        post(s*x,b-2.29)
        m.box(s*x,h-.31,0,.21,.38,d+1.53,oak)
      }
      wall(s*5.32,b-2.29,6.98,.21,1.26)
      m.box(s*5.32,2.39,b-2.29,6.98,2.19,.09,0xc69b6e,'paper')
      n.face(0)
      for(const u of [3.65,7.1])screen(n,s*u,2.39,b-2.22,3.22,2.19,8,1)
      hit(s*5.32,b-2.29,6.98,.21,3.52,1.26)
      silkLamp(n,s*2.41,h-.41,b+.36,1.21)
      const x=s*4.48
      const top=table(m,x,y,.86,3.24,1.03,true)
      hit(x,.86,3.24,1.03,top+.25)
      teaService(n,x,top,.86)
      for(const z of [-.19,1.86])wall(x,z,2.87,.36,.57,y,elm,'wood')
    }
    for(let j=0;j<=3;j++){
      const x=-a+4.01*j
      if(j)wall(x,-3.74,.2,3.35,3.35)
      if(j===3)break
      wall(x+1.96,-4.44,3.34,1.55,.66,y,elm,'wood')
      n.box(x+1.96,.72,-4.44,3.28,.12,1.48,j%2?0x75795b:0x4d6963,'loom')
      m.box(x+1.97,3.11,-2.13,4.04,.55,.14,umber)
    }
    wall(6.15,-3.98,4.49,2.18,1.16,y,ash,'stone')
    for(const x of [5.14,7.12])n.lathe(x,1.11,-3.98,[[.33,0],[.81,.36],[.76,.39],[0,.26]],iron,'gilt',16)
    m.box(0,h-.38,b,w+.83,.44,.41,umber)
    m.box(0,h-.36,b-2.29,w+.35,.46,.33,oak)
    cover(0,d+2.43,3.39,h,.74,0x656966)
  }
  return {body:m.finish(name),detail:n.finish(name+'·近景'),contacts}
}
