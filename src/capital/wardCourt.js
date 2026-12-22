import {courtKit,frameEnd} from '../gpu/courtPatina.js'
import {wardScreens} from './wardCourtPlan.js'
import {meshWriter} from '../architecture/mesh.js'
import {screen} from '../architecture/joinery.js'
import {tiledRoof} from '../architecture/roof.js'
import {table,teaService,porcelain} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {bambooPillow} from './household.js'

const cedar=0x8a5538,oak=0x482c22,ash=0x928570,lime=0xd3c3a0
const sides=[-1,1],floor=.16
const profiles={
  teaHall:{rise:1.94,hip:0,wing:0,gable:'round',tint:0x6d7270},
  school:{rise:2.46,hip:.66,wing:.62,sweep:.24,tint:0x627776},
  chamber:{rise:1.36,hip:.28,wing:.19,tint:0x928378}
}

// Tea tables flank a double-ended passage. In the school the same central
// aisle ends at the tutor's desk, with writing benches facing the back wall.
function seats(m,n,block,school){
  function desk(x,z,w,d){
    const y=table(m,x,floor,z,w,d,!school)
    block(x,z,w,d,y+.23,floor)
    if(!school)teaService(n,x,y,z)
    else{
      n.box(x-.16,y+.014,z,.66,.027,.41,0xe7d5ab,'paper')
      n.box(x+.42,y+.03,z,.19,.06,.27,0x373433,'stone')
      for(let j=0;j<3;j++)n.box(x-.36+.12*j,y+.03,z,.025,.008,.23,0x5e4832)
    }
  }
  if(school)desk(0,-2.14,2.49,.94)
  for(const s of sides){
    const x=s*(school?2.52:3.21)
    for(const z of school?[-1.34,.59]:[0]){
      desk(x,z,school?2.04:2.42,school?.67:1.18)
      for(const t of school?[1]:sides){
        const v=z+t*(school?.65:1.06)
        m.box(x,.58,v,1.81,.12,.39,cedar)
        for(const sign of sides)m.box(x+sign*.69,.34,v,.13,.36,.34,oak)
        block(x,v,1.81,.39,.64,floor)
      }
    }
  }
}
function sleepingBay(m,n,block){
  m.box(-1.97,.45,-.63,1.59,.58,2.72,cedar)
  m.box(-1.97,.82,-.63,1.57,.17,2.69,0x617370,'loom')
  bambooPillow(n,-1.97,.905,-1.62)
  block(-1.97,-.63,1.59,2.72,1.02,floor)
  m.box(2.01,.65,-1.36,1.69,.98,.88,oak)
  for(const t of sides){
    n.box(2.01+t*.41,.65,-.902,.77,.88,.05,cedar)
    n.box(2.01+t*.105,.73,-.86,.066,.16,.04,0xbf9759,'gilt')
  }
  porcelain(n,2.25,1.14,-1.37,.19,.48,0x6f9787)
  block(2.01,-1.36,1.69,.88,1.63,floor)
}

export function wardCourtKit(art,{use,w,d,h,name}){
  const m=meshWriter(art),n=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const a=w/2,b=d/2,school=use==='school',tea=use==='teaHall'
  const {half:door,setback}=wardScreens[use]
  const timber=tea?0x843e2e:cedar
  m.box(0,.031,0,w+.54,.258,d+.54,ash,'stone')
  block(0,0,w+.54,d+.54,floor)
  function plaster(x,z,width,depth){
    m.box(x,h/2,z,width,h-.32,depth,lime,'lime')
    m.box(x,.42,z,width+.036,.52,depth+.036,ash,'stone')
    block(x,z,width,depth,h-.16,floor)
  }
  if(!tea)plaster(0,-b,w,.2)
  for(const s of sides){
    plaster(s*a,0,.2,d)
    m.box(0,h-.29,s*b,w+.52,.36,.31,oak)
    m.box(s*a,h-.29,0,.3,.36,d+.48,oak)
    for(const z of [-b,b]){
      m.box(s*a,h/2,z,.26,h,.26,timber)
      block(s*a,z,.26,.26,h)
    }
    // Paired portal columns carry the deep beams across the central aisle.
    for(const z of tea?[-b,b]:[b]){
      m.box(s*door,h/2,z,.23,h,.23,timber)
      block(s*door,z,.23,.23,h)
      n.box(s*door,h-.51,z,.5,.15,.67,cedar)
      n.beam([s*door,h-.99,z],[s*(door+.6),h-.42,z],.13,.16,oak)
    }
    m.box(s*door,h-.28,0,.22,.35,d+.92,oak)
  }
  for(const sign of tea?sides:[1]){
    const z=sign*(b-setback),top=h-.36
    const lintel=school?2.92:top-.31
    m.box(0,lintel+.155,z,w,.31,.22,oak)
    block(0,z,w,.22,top,lintel)
    if(school){
      m.box(0,4.27,z,w,.32,.26,oak)
      m.box(0,3.67,z,w,.88,.12,0xe2cca0,'paper')
      screen(n,0,3.67,z+.09,w,.88,19,0)
      for(const x of [-door,0,door])m.box(x,3.67,z+.11,.115,.94,.09,oak)
    }
    for(const s of sides){
      const x=s*(a+door)/2,span=a-door,sill=tea?.89:1.1
      m.box(x,(sill+floor)/2,z,span,sill-floor,.18,timber)
      m.box(x,(lintel+sill)/2,z,span,lintel-sill,.09,0xd9bd8e,'paper')
      block(x,z,span,.19,lintel,floor)
      for(const y of [sill,lintel-.05])m.box(x,y,z,span,.12,.29,oak)
      // Screens face outward on both elevations of a through hall.
      n.face(sign>0?0:2)
      screen(n,x,(lintel+sill)/2,Math.abs(z)+.09,span-.14,lintel-sill,tea?9:6,school?2:0)
      if(tea)silkLamp(n,s*door,h-.34,b+.26,.91)
      n.face(0)
    }
  }
  const limits=frameEnd(m)
  if(tea||school)seats(m,n,block,school)
  else sleepingBay(m,n,block)
  const roof={hw:a+.78,hd:b+.74,eave:h,...profiles[use]}
  tiledRoof(m,2*roof.hw,2*roof.hd,roof.rise,'slate',h,0,null,false,0,0,false,0,roof,.78)
  block(0,0,2*roof.hw,2*roof.hd,h+roof.rise,h-.48,roof)
  return courtKit({body:m.finish(name),detail:n.finish(name+'·细部'),contacts},h,limits)
}

// A half step against the 16 cm plinth. The tread's back edge meets the
// apron at d/2 + .27. Only the tea halls have an exit on the other side.
export function wardDoorsteps(art,{use,d}){
  const m=meshWriter(art),contacts=[]
  const width=use==='teaHall'?3.26:use==='chamber'?2.04:2.64
  for(const sign of use==='teaHall'?sides:[1]){
    const z=sign*(d/2+.55)
    m.box(0,.01,z,width,.14,.56,ash,'stone')
    contacts.push([0,z,width,.56,.08,-.06])
  }
  return {body:m.finish('入户踏石'),contacts}
}
