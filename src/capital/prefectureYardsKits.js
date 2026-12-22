import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel,screen} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table} from '../architecture/shops.js'
import {volumes} from '../architecture/sanctuary.js'
import {prefectureFloor as floor,prefectureDeck as deck} from './prefectureYardsPlan.js'

const both=[-1,1],red=0x883421,elm=0x905637,dark=0x472d23,gold=0xc39954
const pine=0x315956,indigo=0x3d5161,lime=0xd8c7ab,stone=0x998775,paper=0xe6d09d,ink=0x312924

// Marks on the paper suggest columns, a blank margin and a seal. No
// invented names, readable official documents or copies of the stele.
function sheet(n,x,y,z,w,d,seal){
  n.box(x,y+.016,z,w,.032,d,paper,'paper')
  for(let i=0;i<7;i++){
    const length=d*(.39+.089*((i+1)%4))
    n.box(x+w*(i-3)*.115,y+.035,z-d*.36+length/2,.022,.006,length,ink)
  }
  if(seal)n.box(x-w*.28,y+.041,z+d*.26,.124,.013,.116,red)
}

function desk(m,n,block,x,z,w,y=floor){
  const h=table(m,x,y,z,w,1.08)
  sheet(n,x-.18,h,z,.83,.87,true)
  n.box(x+.54,h+.04,z-.12,.31,.08,.5,ink,'stone')
  n.box(x+.54,h+.081,z-.12,.21,.012,.38,0x181614,'stone')
  n.beam([x+.81,h+.02,z+.35],[x+.31,h+.11,z-.08],.037,.037,gold)
  block(x,z,w,1.08,h+.14,y)
  return h
}

function bench(m,block,x,z,w){
  m.box(x,floor+.416,z,w,.103,.46,elm)
  for(const k of both){
    m.box(x+k*w*.37,floor+.19,z,.15,.38,.37,dark)
    m.box(x,floor+.31,z+k*.16,w-.08,.12,.049,red)
  }
  block(x,z,w,.46,floor+.468,floor)
}

// Recessed notice boards flank the through passage. The outriggers and
// vertical battens are also the stops for the rolled-back gate leaves.
function notices(m,n,block,x,z,w){
  m.box(x,1.63,z,w,1.86,.14,pine)
  for(const s of both){
    m.box(x+s*w/2,1.48,z,.14,2.64,.23,elm)
    m.box(x+s*w/2,.23,z,.24,.14,.73,dark)
    m.box(x,1.63+s*.94,z,w+.35,.13,.26,red)
    n.face(s>0?0:2)
    for(let i=-1;i<=1;i++){
      const a=s*x+i*w*.29,b=s*z+.084
      n.box(a,1.65,b,w*.237,1.34,.023,paper,'paper')
      for(let j=-2;j<=2;j++)n.box(a+j*.082,1.76,b+.015,.028,.82-.06*((j+2)%3),.012,ink)
      n.box(a-.12,1.15,b+.017,.118,.123,.017,red)
    }
    n.face(0)
  }
  block(x,z,w+.26,.73,2.8,floor)
}

function office(m,n,block,{use,key,w,d,bays}){
  const pitch=w/bays
  for(const s of both){
    const x=pitch*s
    if(use==='pass'){
      notices(m,n,block,x,0,pitch-.61)
      for(const k of both){
        m.box(s*1.45,1.57,k*.64,.13,2.82,1.18,red)
        n.box(s*1.36,1.57,k*.84,.052,.18,.34,gold)
      }
      block(s*1.45,0,.2,2.46,2.98,floor)
    }else if(use==='gallery'){
      for(const t of both){
        const z=t*(d/2-.47)
        if(key==='return'&&t<0)notices(m,n,block,x,z,pitch-.62)
        else bench(m,block,x,z,pitch-.62)
      }
    }else if(use==='receive'){
      // One low service window per side. Pairs of split tallies hang
      // from the rail above the writing ledge, clear of the centre bay.
      const h=desk(m,n,block,x,1.65,pitch-.24)
      m.box(x,h+.14,2.14,pitch-.24,.28,.094,red)
      m.box(x,2.65,2.1,pitch-.24,.14,.19,dark)
      for(const k of both)m.box(x+k*(pitch/2-.19),1.78,2.1,.107,1.76,.15,elm)
      for(let i=-3;i<=3;i++){
        const a=x+i*.29
        n.box(a,2.5,2.1,.026,.27,.032,gold)
        n.box(a,2.21,2.1,.153,.41,.058,i%2?elm:gold)
        n.box(a,2.13,2.1,.172,.054,.071,i%3?red:pine)
      }
      block(x,2.1,pitch-.23,.19,2.72,h)
      bench(m,block,x,-1.78,pitch-.54)
    }else if(use==='scribe'){
      desk(m,n,block,x,-.37,2.04)
      bench(m,block,x,-1.48,1.57)
      // Drying rail with suspended sheets beyond the stool.
      for(const k of both)m.box(x+k*.93,1.33,-2.36,.098,2.34,.12,dark)
      m.box(x,2.49,-2.36,2.14,.091,.11,elm)
      for(const k of both){
        n.box(x+k*.44,1.87,-2.29,.72,1.24,.031,paper,'paper')
        n.box(x+k*.44,2.47,-2.26,.12,.17,.09,red)
        n.box(x+k*.44,1.26,-2.29,.82,.061,.08,elm)
      }
      block(x,-2.34,2.14,.28,2.54,floor)
    }else if(use==='ledger'){
      // Paired runs of sliding register drawers with a transverse aisle
      // between the stacks and the comparison tables.
      const a=1.5*x,h=desk(m,n,block,a,1.39,4.74)
      volumes(n,a-1.56,h,1.39,3,pine)
      volumes(n,a+1.47,h,1.39,2,indigo)
      block(a,1.39,4.74,1.08,h+.28,h)
      for(let j=0;j<=6;j++)m.box(a+(j-3)*.844,1.56,-2.59,.086,2.8,.83,dark)
      for(let j=0;j<=4;j++)m.box(a,floor+j*.69+.05,-2.59,5.2,.1,.86,elm)
      m.box(a,1.6,-2.99,5.09,2.84,.077,dark)
      for(let i=0;i<6;i++)for(let j=0;j<4;j++){
        const u=a+(i-2.5)*.844,y=floor+.1+j*.69
        if((i+2*j+s)%4===0)volumes(n,u,y,-2.53,j+1,j%2?indigo:pine)
        else{
          m.box(u,y+.28,-2.54,.73,.56,.72,j%2?red:elm)
          n.box(u,y+.35,-2.168,.36,.15,.028,paper,'paper')
          n.box(u,y+.17,-2.14,.17,.05,.088,gold)
        }
      }
      block(a,-2.57,5.2,.97,3.02,floor)
    }
  }
}

// A suspended bronze gong, dished in section, with a thick rolled rim.
function gong(m,n,block){
  const z=.18,y=deck+1.8
  for(const k of both){
    m.box(k*1.25,deck+1.56,z,.15,3.12,.2,elm)
    m.box(k*1.25,deck+.1,z,.32,.2,1.22,dark)
    m.beam([k*1.25,deck+.94,z],[k*1.25,deck+.15,z+.56],.12,.12,red)
    m.beam([k*.57,deck+3.08,z],[k*.4,y+.82,z],.045,.045,dark)
  }
  m.box(0,deck+3.1,z,3.06,.18,.24,red)
  const point=(i,r,d)=>[r*Math.cos(i*Math.PI/14),y+r*Math.sin(i*Math.PI/14),z+d]
  for(let i=0;i<28;i++){
    for(const k of both){
      const j=k>0?i:i+1,l=k>0?i+1:i
      for(const [r,d,a,b,c] of [[.94,0,.94,.12,0x754b28],[.94,.12,.86,.12,gold],
        [.86,.12,.79,.046,0x81532d],[.79,.046,.29,.073,0xb88648],[.29,.073,.2,.16,gold]]){
        m.quad('stone',c,point(j,r,d*k),point(l,r,d*k),point(l,a,b*k),point(j,a,b*k))
      }
      const centre=point(0,0,.2*k)
      m.quad('stone',gold,point(j,.2,.16*k),point(l,.2,.16*k),centre,centre)
    }
  }
  n.beam([1.26,deck+.35,z+.21],[1.26,deck+1.73,z+.28],.07,.07,dark)
  n.lathe(1.26,deck+1.53,z+.28,[[.14,0],[.18,.19],[.13,.34],[0,.34]],red,'loom',10)
  block(0,z,2.86,1.22,deck+3.19,deck)
}

function relay(m,n,far,block,{w,d}){
  const a=w/2,b=d/2,run=3.06,back=-3.35,front=-1.15
  function slab(l,r,p,q){
    m.box((l+r)/2,deck-.12,(p+q)/2,r-l,.24,q-p,elm)
    block((l+r)/2,(p+q)/2,r-l,q-p,deck,deck-.24)
  }
  function rail(x,z,w,d){
    for(const h of [.18,.97])m.box(x,deck+h,z,w+.12,.12,d+.12,red)
    const count=Math.ceil((w+d)/.42)
    for(let i=0;i<=count;i++){
      // The long rails own the corner posts, including the stair head.
      if(d&&(i===0||i===count))continue
      const t=i/count-.5,thick=i%4===0||i===count
      const out=thick?m:n
      out.box(x+t*w,deck+.5,z+t*d,thick?.124:.065,thick?1.11:.91,thick?.124:.065,thick?dark:elm)
    }
    block(x,z,w+.124,d+.124,deck+1.05,deck)
  }
  slab(-a,a,-b,back)
  slab(-a,a,front,b)
  slab(-a,-run,back,front)
  slab(run,a,back,front)
  rail(-run,-2.25,0,2.2)
  for(const z of [back,front]){
    rail(0,z,2*run,0)
    m.box(0,deck-.23,z,2*run+.42,.33,.15,dark)
    m.beam([-run,floor+.97,z],[run,deck+.97,z],.126,.12,elm)
    for(let i=0;i<9;i++)m.box(-run+(2*i+.5)*.34,floor+.7+i*.4,z,.098,1.02,.098,dark)
    block(0,z,2*run,.13,deck,floor)
  }
  for(let i=0;i<18;i++){
    const h=floor+.2*(i+1),x=-run+.34*(i+.5)
    m.box(x,(floor+h)/2,-2.25,.34,h-floor,2.2,elm)
    n.box(x-.142,h-.031,-2.25,.056,.062,2.2,dark)
    block(x,-2.25,.34,2.2,h,floor)
  }
  far.box(0,deck-.12,0,w,.24,d,elm)
  for(const k of both){
    rail(0,k*b,w,0)
    rail(k*a,0,0,d)
    m.box(0,deck-.19,k*b,w+.31,.43,.34,pine)
    far.box(0,deck+.47,k*b,w,1.1,.19,red)
    // Facing dispatch tables, with upright capped message tubes.
    const x=4.99*k,h=desk(m,n,block,x,2.36,4.17)
    for(let j=0;j<4;j++){
      const u=x-1.79+j*.31
      m.lathe(u,h,2.36,[[.122,0],[.122,.68],[.139,.68],[.139,.78],[0,.78]],j%2?red:pine,'wood',9)
      n.box(u,h+.48,2.486,.098,.25,.014,paper,'paper')
    }
    block(x-1.325,2.36,1.21,.28,h+.78,h)
  }
  gong(m,n,block)
}

export function prefectureYardsKit(art,lot){
  const {name,w,d,bays,eave:h,roof,over,open,through,use,levels,width}=lot
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const high=levels===2,a=w/2,b=d/2,pitch=w/bays,lintel=high?deck:h
  const colour=high||use==='pass'?red:elm
  tiledRoof(m,2*roof.hw,2*roof.hd,roof.rise,high?'jade':'slate',h,0,null,false,0,0,false,0,roof,over)
  tiledRoof(far,2*roof.hw,2*roof.hd,roof.rise,'house',h,0,null,false,0,0,false,0,
    {...roof,crown:false,gable:null,hip:roof.hip||.035})
  block(0,0,2*roof.hw,2*roof.hd,h+roof.rise,h-.48,roof)
  m.box(0,.05,0,w+.54,.22,d+.54,stone,'stone')
  block(0,0,w+.54,d+.54,floor)
  for(const s of both){
    if(!open){
      m.box(s*a,(lintel+floor)/2,0,.21,lintel-floor,d,lime,'lime')
      m.box(s*a,.43,0,.25,.54,d,stone,'stone')
      block(s*a,0,.25,d,lintel,floor)
      far.box(s*(w+width)/4,lintel/2,0,(w-width)/2,lintel,d,lime,'lime')
    }else for(const t of both)far.box(s*a,h/2,t*b,.27,h,.27,elm)
    if(!through&&s<0){
      m.box(0,(lintel+floor)/2,-b,w,lintel-floor,.21,lime,'lime')
      block(0,-b,w,.21,lintel,floor)
      far.box(0,lintel/2,-b,w,lintel,.17,lime,'lime')
    }
    m.box(0,h-.33,s*b,w+.4,.51,.39,high?pine:dark)
    far.box(0,h-.33,s*b,w+.4,.51,.39,dark)
    if(high)for(const t of both){
      for(const x of [a,pitch/2])far.box(t*x,(h+deck)/2,s*b,.32,h-deck,.32,red)
      // Tie the exposed upper columns to the deep fascia above the gong.
      m.beam([t*pitch/2,h-1.21,s*b],[t*(pitch/2+.86),h-.48,s*b],.16,.17,red)
      m.box(t*pitch/2,h-.69,s*b,.43,.21,.43,gold)
    }
    const face=s>0?0:2
    n.face(face)
    for(let i=0;i<=bays;i++){
      const x=-a+pitch*i
      m.lathe(x,floor,s*b,[[.215,0],[.215,.1],[.16,.22],[0,.22]],stone,'stone',8)
      m.lathe(x,floor+.2,s*b,[[.156,0],[.132,h-floor-.39]],colour,'wood',10)
      block(x,s*b,.36,.36,h,floor)
      corbel(n,s*x,h-.17,b,high,false)
      if(s>0)m.box(x,h-.26,0,.19,.29,d+1.13,dark)
      if(i===0||i===bays){
        const dir=i? -1:1
        m.beam([x,h-1.35,s*b],[x+dir,h-.51,s*b],.138,.17,colour)
      }
      if(i===bays||i===(bays-1)/2||open||s<0&&!through)continue
      if(use==='pass'||use==='receive'&&s>0)continue
      const u=x+pitch/2,top=lintel-.55
      m.box(u,.61,s*b,pitch,.9,.2,lime,'lime')
      m.box(u,(1+top)/2,s*b,pitch,top-1,.061,paper,'paper')
      for(const y of [1,top])m.box(u,y,s*b,pitch,.125,.24,elm)
      screen(n,s*u,(1+top)/2,b+.042,pitch-.22,top-1,7,1)
      block(u,s*b,pitch,.24,lintel,floor)
    }
    if(s>0||through)for(const k of both)silkLamp(n,k*pitch*.54,lintel-.36,b+.42,.8)
    if(high)for(const k of both)silkLamp(n,k*pitch*1.5,h-.4,b+.44,.88)
    n.face(0)
  }
  if(high)relay(m,n,far,block,lot)
  else office(m,n,block,lot)
  return {body:m.finish(name),detail:n.finish(name+'·近景'),shell:far.finish(name+'·远景'),contacts}
}
