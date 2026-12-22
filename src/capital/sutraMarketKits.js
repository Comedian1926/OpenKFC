import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {screen,corbel} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table} from '../architecture/shops.js'
import {volumes} from '../architecture/sanctuary.js'
import {scroll} from './zhouPaper.js'

const signs=[-1,1],floor=.16,deck=3.56
const dark=0x482d23,elm=0x915838,red=0x873927,green=0x365752,blue=0x415971
const stone=0xa39780,lime=0xd9caaf,paper=0xead4a1,ink=0x303133,gold=0xc59955

// Book cases have deep dividers and labelled cloth wrappers. Keep their
// contents in the close pass, with the carcass visible from the other court.
function shelves(m,n,block,x,y,z,count,rows){
  const width=count*.86+.1
  m.box(x,y+rows*.29,z-.28,width,rows*.58,.09,dark)
  for(let i=0;i<=count;i++)m.box(x+(i-count/2)*.86,y+rows*.29,z,.088,rows*.58,.61,elm)
  for(let j=0;j<=rows;j++){
    const h=y+j*.58
    m.box(x,h+.055,z,width,.11,.64,elm)
    if(j===rows)break
    for(let i=0;i<count;i++){
      const a=x+(i-(count-1)/2)*.86
      const color=[blue,green,red,0x987849][(i+3*j)%4]
      if((i+j)%3===0)volumes(n,a,h+.11,z,3,color)
      else{
        n.box(a,h+.28,z,.7,.34,.51,color,'loom')
        n.box(a-.18,h+.28,z+.259,.105,.264,.014,paper,'paper')
        for(const s of signs)n.box(a+s*.27,h+.284,z,.025,.355,.536,gold)
      }
    }
  }
  block(x,z,width,.64,y+rows*.58+.11,y)
}

// A sheet pulled from a relief block sits beside the inked master. The
// two columns of the folded leaf share a gutter and registration marks.
function proof(n,x,y,z,negative){
  const fg=negative?elm:ink
  n.box(x,y+.017,z,1.18,.034,.76,negative?ink:paper,negative?'wood':'paper')
  for(const s of signs){
    n.box(x,y+.036,z+s*.32,1.08,.007,.013,fg)
    n.box(x+s*.54,y+.036,z,.013,.007,.65,fg)
    for(let i=0;i<6;i++){
      const a=x+s*(.088+.073*i)
      n.box(a,y+.036,z-.061,.028,.006,.43,fg)
      n.box(a,y+.036,z+.178,.028,.006,.093+(i%3)*.038,fg)
    }
  }
  n.box(x+.427,y+.041,z+.19,.102,.009,.11,red)
}

function sampleBoard(m,n,block,x,z,w){
  const h=table(m,x,floor,z,w,1.08)
  block(x,z,w,1.08,h+.32,floor)
  return h
}

function workshop(m,n,block,{use,w,d}){
  const a=w/3,b=d/2
  for(const s of signs){
    const x=s*a
    if(use==='proof'){
      // Printing at the open windows, pinned comparisons on a transverse
      // screen. The paper beater rests across the dark charge of ink.
      const h=sampleBoard(m,n,block,x,.83,3.37)
      proof(n,x-.77,h,.83,true)
      proof(n,x+.77,h,.83,false)
      n.box(x-.77,h+.079,.85,.19,.084,.63,dark)
      n.box(x-.77,h+.18,.85,.075,.13,.36,elm)
      m.box(x,1.55,-1.85,3.21,2.35,.12,green)
      for(const t of signs){
        m.box(x+1.58*t,1.56,-1.85,.12,2.8,.2,elm)
        m.box(x+1.58*t,.23,-1.85,.21,.14,.85,dark)
        scroll(n,x+t*.73,-1.75,1.56,1.26,1.92,t===1?0:2)
      }
      block(x,-1.85,3.36,.85,2.96,floor)
    }else if(use==='gather'){
      // Opposed sorting bins face the central aisle. Each projecting stack
      // is supported by a shelf and stopped by its own divider.
      for(const t of signs){
        const z=t*1.78,h=sampleBoard(m,n,block,x,z,2.95)
        for(let i=-1;i<=1;i++){
          const u=x+i*.87
          m.box(u,h+.24,z-.36,.84,.48,.08,elm)
          n.box(u,h+.107,z,.78,.214,.49,paper,'paper')
          n.box(u,h+.218,z,.069,.022,.5,i?green:red)
          for(const k of signs)m.box(u+k*.41,h+.17,z,.046,.34,.72,dark)
        }
        block(x,z-.36,2.61,.08,h+.48,h)
      }
    }else if(use==='fold'){
      const h=sampleBoard(m,n,block,x,0,3.08)
      // Continuous concertina folds, with hard creases and a cover at
      // either end. Individual double-sided leaves meet at the valleys.
      for(let i=0;i<14;i++){
        const u=x+(i-7)*.173,v=u+.173,l=h+(i%2?.247:.008),r=h+(i%2?.008:.247)
        const A=[u,l,-.37],B=[v,r,-.37],C=[v,r,.37],D=[u,l,.37]
        n.quad('paper',paper,A,D,C,B)
        n.quad('paper',paper,A,B,C,D)
        n.beam([u+.0865,h+.132,-.29],[u+.0865,h+.132,.29],.028,.009,ink)
      }
      for(const t of signs)n.box(x+t*1.32,h+.046,0,.21,.092,.81,green)
      shelves(m,n,block,x,floor,-b+.54,3,2)
    }else{
      const h=sampleBoard(m,n,block,x,-.45,1.89)
      // Present stitched samples vertically above the flat packs, hung
      // by the same ochre cords that close the cases below.
      m.box(x,2.86,-1.94,1.96,.095,.39,elm)
      for(let j=0;j<3;j++){
        const u=x+(j-1)*.55,color=[blue,red,green][j]
        const top=2.68-.18*(j%2)
        m.box(u,(top+2.86)/2,-1.8,.032,2.86-top,.035,gold)
        m.box(u,top-.397,-1.8,.46,.8,.08,color,'loom')
        n.box(u+.112,top-.28,-1.754,.084,.39,.025,paper,'paper')
        for(const k of signs)n.box(u,top-.397+k*.26,-1.8,.48,.039,.11,gold)
        n.box(u,h+.14,-.47,.48,.28,.69,color,'loom')
        n.box(u,h+.285,-.47,.075,.017,.72,gold)
        for(const t of signs)n.box(u+t*.16,h+.15,-.111,.044,.16,.049,paper)
      }
      block(x,-1.8,1.62,.12,2.91,1.7)
    }
  }
}

// A reader can cross either arcade in both directions. Book stalls and
// hanging proofs occupy only the four corners, leaving the centre free.
function arcade(m,n,block,{w,d,key}){
  for(const s of signs)for(const t of signs){
    const x=s*w/3,z=t*(d/2-.57)
    if(key==='books'){
      if(t<0)shelves(m,n,block,x,floor,z,3,3)
      else{
        const h=table(m,x,floor,z,2.79,.78)
        block(x,z,2.79,.78,h+.37,floor)
        for(let j=-1;j<=1;j++)volumes(n,x+j*.83,h,z,j+2,j===0?red:blue)
      }
    }else{
      for(const k of signs)m.box(x+k*.87,1.53,z,.084,2.74,.13,elm)
      m.box(x,2.83,z,1.91,.093,.12,dark)
      m.box(x,.42,z,1.86,.13,.14,dark)
      block(x,z,1.85,.16,2.9,floor)
      n.face(t>0?0:2)
      scroll(n,t*x,Math.abs(z),1.78,1.44,2.1,s===t?1:2)
      n.face(0)
    }
  }
}

// Raised reading ring around a central void. The eastern stair occupies
// its own opening. Floors and rails stop short of both stair landings.
function library(m,n,block,a,b){
  function slab(l,r,p,q){
    const x=(l+r)/2,z=(p+q)/2
    m.box(x,deck-.12,z,r-l,.24,q-p,elm)
    block(x,z,r-l,q-p,deck,deck-.24)
  }
  function rail(x,z,w,d){
    for(const h of [.16,.96])m.box(x,deck+h,z,w+.12,.119,d+.12,red)
    const count=Math.ceil((w+d)/.42)
    for(let j=0;j<=count;j++){
      const t=j/count-.5
      n.box(x+t*w,deck+.55,z+t*d,.074,.83,.074,elm)
    }
    block(x,z,w+.12,d+.12,deck+1.02,deck)
  }
  slab(-a,a,-b,-2.72)
  slab(-a,a,2.72,b)
  slab(-a,-1.8,-2.72,2.72)
  slab(1.8,5.3,-2.72,2.72)
  slab(7.6,a,-2.72,2.72)
  for(const s of signs){
    slab(-1.8,1.8,s<0?-2.72:1.6,s<0?-1.6:2.72)
    rail(0,s*1.6,3.6,0)
    rail(s*1.8,0,0,3.2)
    rail(0,s*b,2*a,0)
    m.box(0,deck-.19,s*b,2*a+.4,.42,.46,red)
    block(0,s*b,2*a+.4,.46,deck+.02,deck-.4)
    const x=6.45+s*1.15
    rail(x,0,0,5.44)
    m.beam([x,floor+.98,2.72],[x,deck+.98,-2.72],.105,.12,elm)
    for(let i=0;i<9;i++)m.box(x,.82+i*.39,2.56-i*.64,.11,1.01,.11,dark)
    block(x,0,.135,5.44,deck,floor)
  }
  for(let i=0;i<17;i++){
    const h=floor+(i+1)*.2,z=2.72-(i+.5)*.32
    m.box(6.45,h/2,z,2.3,h,.32,elm)
    n.box(6.45,h-.031,z+.133,2.3,.062,.065,dark)
    block(6.45,z,2.3,.32,h)
  }
  for(const y of [floor,deck]){
    shelves(m,n,block,-5.3,y,-1.92,5,4)
    shelves(m,n,block,3,y,-1.92,2,4)
    const h=table(m,-5.58,y,1.33,3.64,1.17,true)
    block(-5.58,1.33,3.64,1.17,h+.34,y)
    volumes(n,-6.73,h,1.33,3,green)
    proof(n,-5.36,h+.007,1.33,false)
  }
}

function windowBay(m,n,block,x,z,w,h){
  const low=1.04,top=h-.62
  m.box(x,(floor+low)/2,z,w,low-floor,.2,lime,'lime')
  m.box(x,(low+top)/2,z,w,top-low,.055,paper,'paper')
  for(const y of [low,top])m.box(x,y,z,w,.11,.24,dark)
  n.face(z>0?0:2)
  screen(n,Math.sign(z)*x,(low+top)/2,Math.abs(z)+.046,w-.22,top-low,7,1)
  n.face(0)
  block(x,z,w,.22,h,floor)
}

export function sutraMarketKit(art,lot){
  const {name,use,w,d,eave:h,over,hip,wing,rise,bays,through,width}=lot
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const a=w/2,b=d/2,pitch=w/bays,open=use==='arcade',high=use==='library'
  const form={hw:a+over,hd:b+over,eave:h,rise,hip,wing,tint:high?0x546c69:open?0x827567:0x707575}
  if(!hip)form.gable=use==='proof'?'round':'loft'
  if(use==='fold')form.local=true
  if(!hip)form.lined=true
  if(high)Object.assign(form,{sweep:.39,crown:true})
  tiledRoof(m,2*form.hw,2*form.hd,rise,high?'jade':'slate',h,0,null,false,0,0,false,0,form,over)
  block(0,0,2*form.hw,2*form.hd,h+rise,h-.48,form)
  m.box(0,.045,0,w+.54,.23,d+.54,stone,'stone')
  block(0,0,w+.54,d+.54,floor)
  // Distant shells retain open centre bays, gallery ends and the upper loggia.
  tiledRoof(far,2*form.hw,2*form.hd,rise,'house',h,0,null,false,0,0,false,0,
    {...form,crown:false,gable:null,hip:hip||.04})
  for(const s of signs){
    if(!open){
      m.box(s*a,(h+floor)/2,0,.21,h-floor,d,lime,'lime')
      block(s*a,0,.21,d,h,floor)
      m.box(s*a,.47,0,.24,.62,d,stone,'stone')
      far.box(s*(w+width)/4,high?deck/2:h/2,0,(w-width)/2,high?deck:h,d,lime,'lime')
    }else for(const t of signs)far.box(s*a,h/2,t*b,.25,h,.25,elm)
    const face=s>0?0:2
    m.box(0,h-.34,s*b,w+.53,.57,.35,high?green:dark)
    far.box(0,h-.31,s*b,w+.36,.49,.34,dark)
    if(high){
      far.box(0,deck,s*b,w,.62,.35,red)
      for(const k of signs){
        far.box(k*a,(deck+h)/2,s*b,.38,h-deck,.38,red)
        const x=k*pitch*1.5
        n.face(face)
        silkLamp(n,x,h-.48,b+.43,.86)
        n.face(0)
      }
    }
    if(!through&&s<0){
      m.box(0,(h+floor)/2,-b,w,h-floor,.18,lime,'lime')
      block(0,-b,w,.18,h,floor)
      far.box(0,h/2,-b,w,.97*h,.18,lime,'lime')
    }
    for(let i=0;i<=bays;i++){
      const x=i*pitch-a
      m.lathe(x,floor,s*b,[[.217,0],[.217,.1],[.168,.22],[0,.22]],stone,'stone',8)
      m.lathe(x,floor+.21,s*b,[[.15,0],[.133,h-floor-.4]],high?red:elm,'wood',10)
      block(x,s*b,.34,.34,h,floor)
      if(s>0)m.box(x,h-.25,0,.22,.28,d+1.13,dark)
      if(i===0||i===bays){
        const dir=i===0?1:-1
        m.beam([x,h-1.31,s*b],[x+dir*.94,h-.56,s*b],.145,.16,high?red:elm)
        if(high)m.beam([x,deck-.77,s*b],[x+dir*.82,deck-.25,s*b],.15,.18,green)
      }
      n.face(face)
      corbel(n,s*x,h-.17,b,high,false)
      n.face(0)
      if(i===bays||i===(bays-1)/2||open||s<0&&!through)continue
      if(use==='cases'||use==='fold'&&s>0||use==='proof'&&s>0)continue
      windowBay(m,n,block,x+pitch/2,s*b,pitch,high?deck+.22:h)
    }
    if(!open&&use!=='cases'){
      const x=s*pitch*.51,y=high?deck-.26:h-.4
      silkLamp(n,x,y,b+.46,.82)
    }
  }
  if(open)arcade(m,n,block,lot)
  else if(high)library(m,n,block,a,b)
  else workshop(m,n,block,lot)
  return {body:m.finish(name),detail:n.finish(name+'·近景'),shell:far.finish(name+'·远景'),contacts}
}
