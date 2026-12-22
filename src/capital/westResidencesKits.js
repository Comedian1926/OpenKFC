import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel,rafterEnds,screen} from '../architecture/joinery.js'
import {waterGateGoods} from './waterGateWardGoods.js'
import {westFlight} from './westResidencesPlan.js'
import {mergeRigid} from './mergeRigid.js'

const oak=0x523022,elm=0x95603b,jade=0x42635a,lime=0xdecbaa,stone=0x978e7e
const red=0x8b3729,paper=0xefdcb6,both=[-1,1]

function stair(m,n,block,l){
  const {outer,inner,half,width,landing,dir}=westFlight(l)
  const {stair:s,deck:[base,top]}=l,a=l.w/2,b=l.d/2
  const edge=inner-s*width/2,turn=(base+top)/2
  function slab(x,z,w,d,h){
    m.box(x,h-.105,z,w,.21,d,elm)
    block(x,z,w,d,h,h-.21)
  }
  // The well also cuts through the half landing. Keep a full clear strip
  // in front of both flights to enter, leave and cross the upper floor.
  slab((edge-s*a)/2,0,a+s*edge,l.d,top)
  slab((edge+s*a)/2,dir*(b+half)/2,a-s*edge,b-half,top)
  slab((outer+inner)/2,-dir*(b+half)/2,2*width,b-half,turn)
  function rail(x,z,w,d){
    for(const y of [.14,.92])m.box(x,top+y,z,w+.09,.094,d+.09,red)
    const count=Math.ceil((w+d)/.32)
    for(let i=0;i<=count;i++)n.box(x+w*(i/count-.5),top+.51,z+d*(i/count-.5),.063,.81,.063,oak)
    block(x,z,w+.12,d+.12,top+.98,top)
  }
  rail(edge,dir*(half-b)/2,0,half+b)
  rail(outer,dir*half,width,0)
  for(const sign of both){
    const x=sign<0?outer:inner,y=sign<0?base:turn
    for(let j=0;j<8;j++){
      const z=dir*sign*half*((j+.5)/4-1),h=y+.2*(j+1),run=half/4
      m.box(x,h-.1,z,width,.2,run,elm)
      n.box(x,h-.021,z-dir*sign*run*.43,width,.042,.057,oak)
      block(x,z,width,run,h,h-.2)
    }
    for(const t of both){
      const u=x+t*width/2
      m.beam([u,y+.04,-dir*sign*half],[u,y+1.64,dir*sign*half],.104,.16,oak)
      m.beam([u,y+.94,-dir*sign*half],[u,y+2.54,dir*sign*half],.083,.09,red)
      for(let j=0;j<=4;j++)n.box(u,y+.51+.4*j,dir*sign*half*(j/2-1),.063,.92,.063,oak)
    }
  }
  for(const x of [edge,(outer+inner)/2]){
    m.box(x,turn/2,0,.104,turn,half*2,oak)
    block(x,0,.13,half*2,top,base)
  }
  block(edge,-dir*(b+half)/2,.14,b-half,top,base)
  for(const u of [inner,outer])m.box(u,turn/2,-landing,.16,turn,.16,oak)
}

function elevation(m,n,far,block,l,sign){
  const {w,h,posts,deck,stair,roof}=l,b=l.d/2,z=sign*b,colour=stair?red:oak
  const row=sign>0?l.front:l.rear
  n.face(sign>0?0:2)
  rafterEnds(n,w,b,h,l.over,roof.wing,false)
  for(const x of posts){
    m.box(x,h/2,z,.24,h,.24,colour)
    m.box(x,.28,z,.34,.28,.34,stone,'stone')
    n.box(x*sign,h-.51,b,.37,.14,.36,elm)
    if(stair||l.use==='weigh')corbel(n,x*sign,h-.21,b-.3,false,false)
    block(x,z,.3,.3,h)
  }
  for(const [floor,y] of deck.entries()){
    const top=deck[floor+1]??h,lintel=top-(stair&&!floor ? .32 : .48)
    const face=floor?l.upper:row
    m.box(0,(top+lintel)/2,z,w+.32,top-lintel,.35,colour)
    n.box(0,lintel+.087,b+.184,w+.32,.083,.073,stair?jade:elm)
    block(0,z,w+.32,.35,top,lintel)
    for(let j=0;j<face.length;j++){
      const x=(posts[j]+posts[j+1])/2,span=posts[j+1]-posts[j]-.22,kind=face[j]
      if(kind==='D'){
        m.box(x,.028,sign*(b+.415),span,.084,.43,stone,'stone')
        block(x,sign*(b+.415),span,.43,.07,-.014)
        for(const t of both){
          const u=x+t*(span/2-.05)
          m.box(u,(lintel+y)/2,sign*(b-.21),.09,lintel-y,.44,elm)
          n.box(sign*u,lintel-.22,b-.21,.14,.11,.46,oak)
          block(u,sign*(b-.21),.12,.45,lintel,y)
        }
        continue
      }
      const rail=kind==='R',counter=kind==='C',sill=kind==='B'?lintel:y+(counter?.8:.96)
      if(rail){
        for(const dy of [.16,.93])m.box(x,y+dy,z,span,.11,.15,red)
        for(let k=1;k<8;k++)n.box(sign*(x+span*(k/8-.5)),y+.54,b,.064,.76,.064,elm)
      }else{
        m.box(x,(y+sill)/2,z,span,sill-y,.154,lime,'lime')
        if(kind!=='B')m.box(x,sill,z,span,.12,counter?.56:.24,oak)
        if(kind==='W'){
          m.box(x,(lintel+sill)/2,z,span,lintel-sill,.085,paper,'paper')
          screen(n,sign*x,(lintel+sill)/2,b+.066,span-.13,lintel-sill,6,1)
        }
        if(counter){
          m.beam([x,lintel-.04,z],[x,lintel-.22,z+sign*.55],span,.09,elm,'wood',true)
          block(x,z+sign*.26,span,.57,lintel,lintel-.28)
        }
      }
      block(x,z,span,counter?.56:.24,counter||rail?sill+.06:lintel,y)
    }
  }
  n.face(0)
  // Keep door reveals at skyline distance. A single colour stream is
  // sufficient for wall, sill, floor band and roof in this tier.
  far.box(0,h-.26,z,w+.24,.52,.34,colour,'stone')
  for(let i=0;i<row.length;i++){
    const x=(posts[i]+posts[i+1])/2,span=posts[i+1]-posts[i]
    if(row[i]!=='D')far.box(x,(deck[1]??h)/2,z,span,deck[1]??h,.18,lime,'stone')
    if(stair){
      const height=l.upper[i]==='R'?1.08:h-deck[1]
      far.box(x,deck[1]+height/2,z,span,height,.17,lime,'stone')
    }
  }
  if(stair)far.box(0,deck[1]-.18,z,w+.22,.36,.36,red,'stone')
}

export function westResidenceKit(art,l){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art)
  const {w,d,h,rise,roof,deck}=l,contacts=[],block=(...p)=>contacts.push(p)
  tiledRoof(m,2*roof.hw,2*roof.hd,rise,'house',h,0,null,false,0,0,false,0,roof,l.over)
  tiledRoof(far,2*roof.hw,2*roof.hd,rise,'house',h,0,null,false,0,0,false,0,
    {...roof,hip:roof.hip||.05,gable:null,local:false})
  block(0,0,2*roof.hw,2*roof.hd,h+rise,h-.46,roof)
  m.box(0,-.08,0,w+.4,.44,d+.4,stone,'stone')
  block(0,0,w+.4,d+.4,deck[0])
  for(const x of l.posts)m.box(x,h-.17,0,.18,.25,d+.81,oak)
  for(const s of both){
    for(const out of [m,far])out.box(s*w/2,h/2,0,.17,h,d,lime,'lime')
    m.box(s*w/2,.34,0,.23,.41,d,stone,'stone')
    block(s*w/2,0,.23,d,h)
    elevation(m,n,far,block,l,s)
  }
  if(l.stair){
    stair(m,n,block,l)
    // The sleeping platform is sheltered from the landing by a slatted
    // end screen. The clerk has shelves of bundled slips instead.
    const u=-l.stair*(w/2-1.32),y=deck[1]
    if(l.use==='ledger'){
      for(const t of both)m.box(u+t*.92,y+1.08,-2.31,.11,2.16,.61,oak)
      for(let j=0;j<4;j++){
        const at=y+.09+.65*j
        m.box(u,at,-2.31,1.89,.083,.65,elm)
        if(j===3)break
        for(const t of both){
          m.box(u+t*.43,at+.19,-2.32,.71,.29,.48,paper,'paper')
          n.box(u+t*.43,at+.2,-2.32,.06,.309,.51,j%2?jade:red)
        }
      }
      block(u,-2.31,2,.68,y+2.16,y)
    }else{
      const z=westFlight(l).dir*1.66
      for(const h of [.15,1.83])m.box(u,y+h,z,2.08,.13,.11,oak)
      for(let j=-4;j<=4;j++)m.box(u+.239*j,y+1,z,.08,1.97,.084,elm)
      n.box(u,y+1,z+.046,1.8,1.42,.025,paper,'paper')
      block(u,z,2.08,.14,y+1.99,y)
    }
    // The ledger house carries a second tiled eyebrow over the loading
    // bays. Brace it off the same posts that frame the account gallery.
    if(l.use==='ledger'){
      const b=d/2
      for(const out of [m,far]){
        out.beam([0,y+.28,b],[0,y+.035,b+.69],w+.68,.13,0x627172,'tiles',true)
        out.box(0,y-.056,b+.63,w+.68,.09,.13,oak)
      }
      for(const u of l.posts)m.beam([u,y-.34,b],[u,y-.08,b+.58],.112,.095,elm)
      block(0,b+.35,w+.68,.71,y+.35,y-.13)
    }
  }
  waterGateGoods(m,n,block,l)
  const shell=far.finish(l.name+'·远檐')
  const mesh=shell.children.find(o=>o.material===art.stone)
  mesh.geometry=mergeRigid(shell.children)
  shell.clear().add(mesh)
  const detail=n.finish(l.name+'·细作')
  const timber=detail.children.filter(p=>p.material===art.wood)
  if(timber.length>1){
    timber[0].geometry=mergeRigid(timber)
    detail.remove(...timber.slice(1))
  }
  if(l.use==='tea'||l.use==='ledger'){
    const lamps=meshWriter(art)
    const h=l.stair?3.06:l.h-.38
    silkLamp(lamps,l.posts[2],h,d/2+.34,.68)
    const group=lamps.finish('门灯')
    detail.userData.lamps=group.userData.lamps
    detail.add(...group.children)
  }
  return {body:m.finish(l.name),detail,shell,contacts}
}
