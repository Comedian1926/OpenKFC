import {courtKit,frameEnd} from '../gpu/courtPatina.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {screen} from '../architecture/joinery.js'
import {lakeHamletKit} from './lakeHamletKits.js'
import {exchange,nursery,reeling,family} from './sericultureGoods.js'

const oak=0x503428,elm=0x896044,stone=0x918372,clay=0xc8ac86,reed=0xb69457
const sides=[-1,1],work={exchange,nursery,reel:reeling,home:family}
function kit(art,name){
  const m=meshWriter(art),n=meshWriter(art),f=meshWriter(art),contacts=[]
  const block=(...p)=>contacts.push(p)
  const finish=()=>({body:m.finish(name),detail:n.finish(name+'·细部'),shell:f.finish(name+'·远景'),contacts})
  return {m,n,f,block,finish}
}

export function sericultureKit(art,lot){
  const {use,w,d,h,name,half,rise,hip,tint,through,setback}=lot
  if(!half)return lakeHamletKit(art,lot)
  const {m,n,f,block,finish}=kit(art,name),a=w/2,b=d/2
  const open=use==='exchange',house=use==='home'
  m.box(0,-.052,0,w+.54,.424,d+.54,stone,'stone')
  block(0,0,w+.54,d+.54,.16,-.26)
  function plaster(x,z,width,depth,top){
    m.box(x,(.16+top)/2,z,width,top-.16,depth,clay,'lime')
    m.box(x,.42,z,width+.028,.52,depth+.028,stone,'stone')
    block(x,z,width,depth,top,.16)
  }
  if(!through){
    plaster(0,-b,w,.22,h-.23)
    f.box(0,h/2,-b,w,h,.22,clay)
  }
  for(const s of sides){
    for(const out of [m,f]){
      out.box(0,h-.28,s*b,w+.55,.34,.31,oak)
      for(const u of [-a,-half,half,a])out.box(u,h/2,s*b,.26,h,.26,elm)
      for(const u of [a,half])out.box(s*u,h-.29,0,.27,.32,d+.74,oak)
    }
    for(const u of [-a,-half,half,a]){
      block(u,s*b,.36,.36,h)
      m.box(u,.3,s*b,.38,.33,.38,stone,'stone')
      n.beam([u,h-.97,s*b],[u-.62*Math.sign(u),h-.34,s*b],.117,.132,elm)
      n.box(u,h-.52,s*b,.49,.14,.67,oak)
    }
    for(const t of sides)n.beam([s*half,h-.31,t*b],[s*half,h+rise-.36,0],.16,.18,elm)
    if(!open){
      // Perforated high side wall on the tray house. Keep the vents
      // open through the wall, with the sill above the top tray.
      const top=house?h-.22:use==='nursery'?2.91:1.13
      plaster(s*a,0,.21,d,top)
      f.box(s*a,top/2,0,.22,top,d,clay)
      if(!house){
        m.box(s*a,top,0,.27,.14,d,elm)
        for(let i=-8;i<=8;i++)n.box(s*a,(top+h-.22)/2,i*d/18,.112,h-.22-top,.089,oak)
      }
      const span=a-half,x=s*(a+half)/2
      for(const t of through?sides:[1]){
        const z=t*(b-setback)
        plaster(x,z,span,.16,1.04)
        for(const y of [1.08,h-.58])m.box(x,y,z,span,.14,.23,elm)
        if(house){
          m.box(x,(h+.5)/2,z,span,h-1.65,.09,0xd6c495,'paper')
          screen(n,x,(h+.5)/2,z+.085,span-.14,h-1.65,11,1)
        }else{
          // Rolled reed blinds over the drying and winding bays.
          m.box(x,h-.88,z,span,.52,.18,reed,'reed')
          for(const j of sides)n.box(x+j*span*.32,h-.88,z,.063,.58,.22,oak)
        }
        f.box(x,house?h/2:.57,z,span,house?h:1.14,.17,clay)
      }
    }else f.box(s*3.2,1.14,0,1.48,1.92,3.61,reed)
  }
  if(house){
    m.box(0,h-.51,b-setback,w,.4,.24,oak)
    block(0,b-setback,w,.24,h-.31,h-.71)
  }
  const limits=frameEnd(m)
  work[use](m,n,block)
  const roof={hw:a+.88,hd:b+.91,eave:h,rise,hip,wing:open?.17:.31,tint}
  const r=roof.hw-hip*roof.hd
  m.box(0,h+rise-.28,0,2*r,.21,.23,oak)
  tiledRoof(m,2*roof.hw,2*roof.hd,rise,'house',h,0,null,false,0,0,false,0,roof)
  block(0,0,2*roof.hw,2*roof.hd,h+rise,h-.48,roof)
  for(const s of sides){
    const end=[s*r,h+rise,0],corner=[s*roof.hw,h,s*roof.hd]
    f.quad('tiles',tint,[-s*roof.hw,h,s*roof.hd],corner,end,[-s*r,h+rise,0])
    f.quad('tiles',tint,corner,[s*roof.hw,h,-s*roof.hd],end,end)
  }
  return courtKit(finish(),h,limits)
}

// One span per short terrace. Longitudinal scales vary with the survey,
// but the coping depth and the height of the sill stay constant.
export function sericultureWallKit(art,earth){
  const {m,n,f,finish}=kit(art,earth?'夯土瓦墙':'编竹矮篱')
  if(earth){
    m.box(0,.11,0,1,.59,.44,stone,'stone')
    m.box(0,1.09,0,1,1.39,.34,clay,'lime')
    m.box(0,1.81,0,1,.13,.53,0x68615a,'tiles')
    f.box(0,.86,0,1,1.94,.42,clay)
    for(const s of sides){
      n.box(.468*s,1.07,0,.062,1.46,.39,0xaf8c65,'lime')
      n.beam([0,1.91,0],[.5*s,1.91,0],.17,.12,0x635951,'tiles',true)
    }
    for(let i=-4;i<=4;i++)n.box(i/9,1.874,0,.037,.062,.55,0x817972,'tiles')
  }else{
    f.box(0,.61,0,1,.99,.11,elm)
    for(const s of sides){
      m.box(.47*s,.49,0,.06,1.54,.118,oak)
      m.box(0,.67+s*.36,0,1,.083,.123,elm)
      n.beam([s*.46,.26,.067],[0,1.03,.067],.041,.056,oak)
    }
    for(let j=-5;j<=5;j++)m.box(j*.082,.62,.045,.044,1.08+.11*Math.cos(j*4),.048,reed,'reed')
  }
  return finish()
}

export function crossingKit(art,{width,span}){
  const {m,n,f,block,finish}=kit(art,'濠上担桥'),b=width/2-.13
  for(const out of [m,f]){
    out.box(0,-.04,0,span,.28,width,elm)
    for(const s of sides){
      for(const y of [.44,1.15])out.box(0,y,s*b,span,.13,.15,oak)
      for(let i=-3;i<=3;i++)out.box(i*(span-.28)/6,.55,s*b,.21,1.45,.21,elm)
    }
  }
  block(0,0,span,width,.135,-.18)
  for(const s of sides){
    block(0,s*b,span,.21,1.27)
    m.box(0,-.25,s*1.52,span,.28,.29,oak)
    m.box(s*6.6,-.69,0,1.42,1.22,width+.3,stone,'stone')
    m.box(s*2.6,-.47,0,.33,.24,width+.18,elm)
    for(const t of sides){
      m.box(s*2.6,-1.42,t*1.55,.35,2.03,.35,oak)
      n.beam([s*2.6,-1.23,t*1.55],[s*1.28,-.34,t*1.55],.18,.18,elm)
    }
  }
  for(let i=0;i<40;i++)n.box(span*((i+.5)/40-.5),.117,0,span/40-.014,.036,width,i%3?0x95693f:0x825134)
  return finish()
}
