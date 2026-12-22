import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel,rafterEnds,screen} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {wares} from './wares.js'
import {table,teaService} from '../architecture/shops.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const sides=[-1,1],floor=.14,deck=3.34
const oak=0x522e21,elm=0x935734,red=0x963e2b,iron=0x48413c,reed=0xc89753
const jade=0x3c6560,lime=0xdacbae,stone=0x938879,paper=0xe9d7b5

// Reuse the southern street's existing lettering and palette keys.
const signs={inn:'客店',hall:'腳店',broth:'湯餅',hat:'竹器'}

function seats(m,n,hit,x,y){
  const top=table(m,x,y,0,1.56,.81)
  teaService(n,x,top,0)
  hit(x,0,1.56,.81,top+.28,y)
  for(const s of sides){
    m.box(x,y+.42,s,1.45,.11,.36,elm)
    for(const k of sides)m.box(x+k*.56,y+.19,s,.11,.38,.29,oak)
    hit(x,s,1.45,.36,y+.48,y)
  }
}

function chest(m,n,x,y,z,color){
  m.box(x,y+.32,z,1.28,.64,.79,color)
  m.box(x,y+.68,z,1.34,.09,.83,oak)
  for(const s of sides){
    n.box(x+s*.44,y+.367,z,.065,.745,.85,iron)
    n.box(x+s*.67,y+.43,z,.044,.09,.34,reed)
  }
  n.box(x,y+.59,z+.41,.15,.24,.046,reed)
  n.box(x,y+.54,z+.446,.2,.07,.04,iron)
}

function rainGear(m,n,hit,hat){
  if(hat){
    // The bamboo cap fits over the peg. Leave the smaller bay beside it
    // free for porters, including underneath the overhanging brim.
    for(const u of [-1.94,-.68]){
      m.box(u,1.27,0,.087,2.14,.089,oak)
      for(const y of [.92,1.97]){
        m.lathe(u,y,0,[[.53,0],[.47,.08],[.14,.32],[0,.36]],reed,'wood',12)
        n.lathe(u,y,0,[[.535,-.03],[.535,.016]],oak,'wood',12)
        for(let j=0;j<8;j++){
          const t=j*Math.PI/4
          n.beam([u,y+.368,0],[u+.5*Math.cos(t),y+.051,.5*Math.sin(t)],.022,.022,elm)
        }
      }
    }
    m.box(-1.31,.24,0,2.47,.2,.6,elm)
    hit(-1.31,0,2.47,1.1,2.43,floor)
  }else{
    // The drying umbrella has a shaded underside and separate stays.
    const x=-1.65
    m.box(x,.29,0,.76,.3,.76,stone,'stone')
    m.box(x,1.49,0,.087,2.7,.087,oak)
    m.lathe(x,2.07,0,[[.8,0],[.58,.21],[.11,.49],[0,.55]],red,'paper',12)
    m.lathe(x,2.04,0,[[0,.52],[.11,.49],[.58,.21],[.8,0]],reed,'paper',12)
    for(let j=0;j<12;j++){
      const t=j*Math.PI/6
      n.beam([x,1.68,0],[x+.72*Math.cos(t),2.09,.72*Math.sin(t)],.035,.034,elm)
    }
    hit(x,0,.76,.76,1.66,floor)
    hit(x,0,1.6,1.6,2.84,1.66)
    const y=table(m,1.86,floor,0,1.39,1)
    for(let i=0;i<8;i++)
      n.box(1.86,y+.029,-.38+i*.11,1.32,.057,.042,i%2?elm:reed)
    hit(1.86,0,1.39,1,y+.06,floor)
  }
}

function goods(m,n,hit,{use,stair}){
  if(use==='hat'||use==='oil')rainGear(m,n,hit,use==='hat')
  if(use==='tea'||use==='broth')seats(m,n,hit,use==='tea'?-1.96:-2.54,floor)
  if(stair)seats(m,n,hit,-.65*stair,floor)
  if(use==='tea'||use==='broth'||stair){
    const x=stair?-.51*stair:use==='tea'?1.94:2.53,z=stair?1.99:1.24
    const y=table(m,x,floor,z,1.58,.67)
    for(let i=-1;i<=1;i++)
      n.lathe(x+i*.48,y,z,[[.076,0],[.19,.13],[.174,.14],[.064,.035],[0,.035]],0x96ada0,'glaze',9)
    hit(x,z,1.58,.67,y+.14,floor)
  }
  if(use==='rack'){
    for(const s of sides){
      const x=s*2.23
      m.box(x,.36,0,1.14,.44,2.82,elm)
      for(const z of [-1.2,1.2])m.box(x+.49*s,1.3,z,.11,2.32,.11,oak)
      m.box(x+.49*s,2.33,0,.12,.11,2.79,oak)
      if(s===-1){
        for(const z of [-.7,.62]){
          m.lathe(x,.58,z,[[.32,0],[.47,.78],[.42,.78],[.33,.59],[0,.59]],reed,'wood',10)
          for(const h of [.17,.66])n.lathe(x,.58+h,z,[[.33+h*.19,0],[.34+h*.19,.053]],oak,'wood',10)
        }
        n.beam([x,1.62,-1.41],[x,1.62,1.41],.098,.083,elm)
        for(const z of [-.7,.62])for(const k of sides)
          n.beam([x,1.62,z],[x+.43*k,1.29,z],.04,.04,oak)
      }
      hit(x,0,1.14,2.82,s<0?1.68:.58,floor)
      hit(x+.49*s,0,.12,2.79,2.46,floor)
    }
  }
  if(use==='stove'){
    m.box(-2.13,.6,0,1.86,.92,2.51,stone,'stone')
    for(const z of [-.59,.59]){
      n.box(-1.19,.54,z,.028,.47,.58,iron,'stone')
      m.lathe(-2.13,1.06,z,[[.39,0],[.5,.19],[.46,.21],[0,.13]],iron,'stone',12)
      if(z>0)n.lathe(-2.13,1.26,z,[[.47,0],[.4,.11],[.08,.14],[.07,.24],[0,.24]],elm,'wood',10)
    }
    hit(-2.13,0,1.89,2.51,1.5,floor)
    const y=table(m,2.14,floor,.16,1.83,1.25)
    n.box(2.14,y+.065,.16,1.69,.13,.14,reed)
    for(let i=0;i<6;i++)n.box(2.14,y+.03,-.39+i*.056,1.28,.051,.032,paper)
    hit(2.14,.16,1.83,1.25,y+.14,floor)
  }
  if(use==='trunk'||use==='bind'){
    for(const z of [-1.48,.04,1.56]){
      if(use==='trunk'){
        chest(m,n,-2.66,floor,z,z<0?jade:red)
        if(z<0)chest(m,n,-2.66,floor+.725,z,elm)
        hit(-2.66,z,1.36,.86,z<0?1.61:.88,floor)
      }else{
        // Partly assembled frame and bent straps on two trestles.
        for(const u of [-3.37,-1.89]){
          m.box(u,.66,z,.12,1.04,.12,oak)
          n.box(u,.23,z,.18,.18,.98,elm)
        }
        m.box(-2.63,1.16,z,1.84,.11,.87,elm)
        for(const s of sides){
          m.box(-2.63+s*.67,1.52,z,.087,.64,.72,reed)
          n.box(-2.63,1.79,z+s*.32,1.42,.087,.086,oak)
        }
        hit(-2.63,z,1.84,.98,1.84,floor)
      }
    }
    const y=table(m,2.68,floor,.48,1.94,.91)
    for(let j=0;j<5;j++)n.box(2.68,y+.044+j*.083,.48,1.13,.079,.57,j%2?paper:jade,'loom')
    hit(2.68,.48,1.94,.91,y+.42,floor)
  }
}

// Four deck panels leave a genuine 1.8 x 4.8 m well. The upper guard
// closes the low end only. The landing beyond the top tread spans the room.
function upstairs(m,n,hit,{stair:x,w,d,use}){
  const a=w/2,b=d/2
  function panel(l,r,p,q){
    m.box((l+r)/2,deck-.1,(p+q)/2,r-l,.2,q-p,elm)
    hit((l+r)/2,(p+q)/2,r-l,q-p,deck,deck-.2)
  }
  panel(-a,a,-b,-2.4)
  panel(-a,a,2.4,b)
  panel(-a,x-.9,-2.4,2.4)
  panel(x+.9,a,-2.4,2.4)
  for(let i=0;i<16;i++){
    const z=2.25-i*.3,h=(i+1)*.2
    m.box(x,floor+h/2,z,1.8,h,.3,elm)
    n.box(x,floor+h-.024,z+.12,1.8,.048,.06,oak)
    hit(x,z,1.8,.3,floor+h,floor)
  }
  for(const sign of sides){
    const u=x+sign*.9
    m.box(u,deck-1.6,0,.13,3.2,4.8,lime,'lime')
    m.box(u,deck+.92,0,.14,.12,4.8,oak)
    for(let j=0;j<=10;j++)n.box(u,deck+.45,j*.48-2.4,.082,.91,.082,elm)
    hit(u,0,.14,4.8,deck+.98,floor)
    m.box(0,deck+.96,sign*b,w,.14,.16,oak)
    for(let j=0;j<28;j++)n.box(w*((j+.5)/28-.5),deck+.46,sign*b,.075,.92,.08,elm)
    hit(0,sign*b,w,.22,deck+1.03,deck)
  }
  m.box(x,deck+.92,2.4,1.8,.12,.14,oak)
  for(let j=-1;j<=1;j++)n.box(x+j*.45,deck+.45,2.4,.082,.91,.082,elm)
  hit(x,2.4,1.8,.14,deck+.98,deck)
  if(use==='hall'){
    seats(m,n,hit,3.12,deck)
    seats(m,n,hit,-1.55,deck)
  }else{
    for(const u of [-4.1,-2.08]){
      m.box(u,deck+.23,0,1.76,.46,3.1,oak)
      m.box(u,deck+.53,0,1.7,.14,3,reed,'loom')
      n.box(u,deck+.7,-1.12,.98,.2,.36,paper,'loom')
      n.box(u,deck+.75,.94,1.64,.31,.81,jade,'loom')
      hit(u,0,1.76,3.1,deck+.91,deck)
      for(const k of sides)m.box(u-.89,deck+1.3,k*1.54,.09,2.6,.1,elm)
      m.box(u-.89,deck+1.83,0,.067,1.53,3.05,paper,'loom')
      hit(u-.89,0,.09,3.18,deck+2.6,deck)
    }
  }
}

// Joinery and tableware can emit multiple layers of the same material.
// Merge rigid layers inside each tier, keeping the silk lamp wind bindings.
function finish(writer,name){
  const group=writer.finish(name),slots=new Map()
  for(const part of group.children){
    if(part.geometry.attributes.windBind||part.geometry.attributes.drop)continue
    if(!slots.has(part.material))slots.set(part.material,[])
    slots.get(part.material).push(part)
  }
  for(const [first,...rest] of slots.values())if(rest.length){
    first.geometry=mergeGeometries([first,...rest].map(p=>p.geometry))
    group.remove(...rest)
  }
  return group
}

export function redbirdLaneKit(art,l){
  const {name,w,d,use,h,rise,over,hip,wing,front,width,stair,back}=l
  const m=meshWriter(art),n=meshWriter(art),contacts=[]
  const far=meshWriter({...art,lime:art.stone,wood:art.stone,drip:art.stone})
  const hit=(...args)=>contacts.push(args)
  const a=w/2,b=d/2,open=use==='hat'||use==='rack',lintel=stair?deck-.36:h-.54
  const roof={hw:a+over,hd:b+over,eave:h,rise,hip,wing,tint:stair?0x54696a:open?0x897f6b:0x717977}
  if(!hip)Object.assign(roof,{gable:use==='bind'?'loft':'brick',local:true,lined:true})
  if(stair)roof.sweep=.21
  tiledRoof(m,2*roof.hw,2*roof.hd,rise,stair?'slate':'house',h,0,null,false,0,0,false,0,roof,over)
  tiledRoof(far,2*roof.hw,2*roof.hd,rise,'house',h,0,null,false,0,0,false,0,
    {...roof,gable:null,hip:hip||.06,sweep:0})
  hit(0,0,2*roof.hw,2*roof.hd,h+rise,h-.45,roof)
  m.box(0,-.06,0,w+.52,.4,d+.52,stone,'stone')
  hit(0,0,w+.52,d+.52,floor)
  const left=front-width/2-.13,right=front+width/2+.13
  const posts=use==='hat'?[-a,left,a]:[-a,left,right,a]
  if(stair)posts.push((left-a)/2,(right+a)/2)
  for(const u of posts)m.box(u,h-.25,0,.19,.31,d+.94,oak)
  for(const s of sides){
    const z=s*b
    if(!open){
      for(const out of [m,far])out.box(s*a,h/2,0,.18,h,d,lime,'lime')
      m.box(s*a,.43,0,.23,.58,d,stone,'stone')
      hit(s*a,0,.23,d,h)
    }
    for(const out of [m,far]){
      out.box(0,h-.32,z,w+.39,.44,.32,stair?jade:oak)
      if(stair)out.box(0,deck-.18,z,w+.4,.36,.43,red)
    }
    hit(0,z,w,.36,stair?deck:h,lintel)
    n.face(s===1?0:2)
    rafterEnds(n,w,b,h,over,wing,!!stair)
    for(const u of posts){
      m.box(u,h/2,z,.26,h,.26,stair?red:elm)
      hit(u,z,.26,.26,h)
      n.box(s*u,.26,b,.35,.24,.35,stone,'stone')
      if(open||stair)far.box(u,h/2,z,.24,h,.24,elm)
      if(stair||use==='trunk')corbel(n,s*u,h-.17,b-.2,!!stair,false)
    }
    if(!open){
      // The noodle counter and chest display have a low shutter below
      // the serving opening. The kitchen and tea room close at the back.
      for(const k of sides){
        const span=a-right,u=k*(a+right)/2
        const counter=s>0&&k<0&&l.counter
        const sill=counter?.85:use==='stove'?1.61:1.08
        for(const out of [m,far])out.box(u,(floor+sill)/2,z,span,sill-floor,.16,lime,'lime')
        m.box(u,sill,z,span,.12,counter?.46:.23,oak)
        if(counter){
          // A raised board doubles as a hood over the serving ledge.
          // Hold it open with a pair of short stays from the jambs.
          const y=lintel-.13
          m.beam([u,y,b],[u,y-.15,b+.56],span-.24,.08,elm,'wood',true)
          for(const k of sides){
            const v=u+k*(span/2-.14)
            n.beam([v,y-.69,b+.08],[v,y-.15,b+.51],.063,.063,oak)
          }
          hit(u,b+.29,span-.24,.58,y+.04,y-.2)
        }else{
          m.box(u,(sill+lintel)/2,z,span,lintel-sill,.076,paper,'paper')
          screen(n,s*u,(sill+lintel)/2,b+.075,span-.23,lintel-sill,stair?10:6,1)
          far.box(u,(sill+lintel)/2,z,span,lintel-sill,.16,lime,'lime')
        }
        hit(u,z,span,counter?.46:.23,counter?sill+.06:lintel,floor)
      }
      if(s<0&&back==null){
        const vent=use==='stove',top=vent?lintel-.73:lintel
        for(const out of [m,far])out.box(0,top/2,z,width,top,.17,elm)
        if(vent)for(let j=1;j<=4;j++)
          m.box(0,top+.15*j,z,width,.061,.24,oak)
        hit(0,z,width,vent?.24:.18,lintel)
      }
      if(use==='inn'){
        for(const out of [m,far])out.box(-3.34,deck+1.95,z,3.66,2,.084,paper,'lime')
        screen(n,-3.34*s,deck+1.95,b+.08,3.66,2,12,1)
        hit(-3.34,z,3.66,.18,deck+2.95,deck+.95)
      }
    }
    if(s===1&&(stair||use==='trunk'||use==='broth'))silkLamp(n,left,lintel+.21,b+.37,.77)
    n.face(0)
    if(s>0||back!=null){
      m.box(front,.01,s*(b+.51),width,.12,.5,stone,'stone')
      hit(front,s*(b+.51),width,.5,.07,-.05)
    }
  }
  const trade=signs[use]
  if(trade){
    const u=use==='hat'?-1.3:0,y=lintel+.09
    for(const k of sides)m.box(u+k*.73,y+.07,b+.2,.082,.24,.44,oak)
    m.box(u,y,b+.38,1.89,.56,.106,oak)
    m.panel('plaque',u,y,b+.436,1.76,.49,0xffffff,art.label(trade,wares[trade][1]))
    hit(u,b+.38,1.89,.12,y+.28,y-.28)
  }
  goods(m,n,hit,l)
  if(stair)upstairs(m,n,hit,l)
  return {body:finish(m,name),detail:finish(n,name+'·细部'),shell:finish(far,name+'·远檐'),contacts}
}

// Short courses follow the slope. Keep the stone base, two pitched coping
// stones and the ridge in one material slot per course.
export function redbirdLaneWallKit(art){
  const m=meshWriter(art),far=meshWriter(art)
  m.box(0,.15,0,1,.58,.43,stone,'stone')
  m.box(0,1.22,0,1,1.56,.31,lime,'lime')
  m.box(0,2,0,1,.13,.48,0x605d54,'stone')
  for(const s of sides)m.beam([0,2.04,s*.29],[0,2.23,0],1,.085,0x787772,'stone',true)
  m.box(0,2.24,0,1,.1,.12,0x636661,'stone')
  far.box(0,.97,0,1,2.2,.32,lime,'stone')
  far.box(0,2.12,0,1,.23,.52,0x646862,'stone')
  return {body:m.finish('里院·压脊粉墙'),shell:far.finish('里院·远墙')}
}
