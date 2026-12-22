import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {screen,corbel,rafterEnds,apron} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {printFlight} from './printMarketPlan.js'
import {printFittings,festivalSheet} from './printMarketRooms.js'

const beam=0x543021,elm=0x95613f,lime=0xd2c5a9,stone=0x948677,paper=0xeed7ab
const pine=0x35574f,lacquer=0x883d2c,signs=[-1,1],base=.16,deck=3.36

function loft(m,n,far,block,l){
  const {a,b,run,turn,hand,cross}=printFlight(l)
  // Rotate the entire cut, deck and rails together, including contacts.
  if(cross){m.face(1);n.face(1)}
  function part(x,z,w,d,lo,hi,tint,slot){
    m.box(x,(hi+lo)/2,z,w,hi-lo,d,tint,slot)
    block(...turn(x,z),cross?d:w,cross?w:d,hi,lo)
  }
  for(const t of signs){
    part(0,t*(b+2.4)/2,2*a,b-2.4,deck-.2,deck,elm)
    const edge=run+t*.95,span=a-t*edge
    part(edge+t*span/2,0,span,4.8,deck-.2,deck,elm)
    part(edge,0,.12,4.8,base,deck,beam)
    part(edge,0,.12,4.8,deck+.91,deck+1.03,beam)
    for(let i=-5;i<=5;i++)n.box(edge,deck+.46,i*.47,.08,.95,.08,elm)
    block(...turn(edge,0),cross?4.8:.12,cross ? .12 : 4.8,deck+1,deck)
  }
  const foot=hand*2.4
  part(run,foot,1.9,.13,deck+.91,deck+1.03,beam)
  for(let i=-2;i<=2;i++)n.box(run+i*.38,deck+.46,foot,.08,.94,.08,elm)
  block(...turn(run,foot),cross ? .13 : 1.9,cross?1.9:.13,deck+1,deck)
  for(let i=0;i<16;i++){
    const z=hand*(2.25-.3*i),top=base+.2*(i+1)
    part(run,z,1.9,.3,base,top,elm)
    n.box(run,top-.03,z+.12*hand,1.9,.06,.06,beam)
  }
  m.face(0);n.face(0)
  for(const t of signs){
    const z=t*l.d/2
    for(const out of [m,n])out.face(t>0?0:2)
    m.box(0,deck-.18,l.d/2,l.w+.28,.34,.38,lacquer)
    block(0,z,l.w,.38,deck,deck-.35)
    // Project the register gallery on joists pegged through the front
    // posts. Keep the approach below it open between the two counters.
    const ledge=l.use==='register'&&t===1?1.12:0
    if(ledge){
      const mid=z+ledge/2
      for(const out of [m,far])out.box(0,deck-.1,mid,l.w,.2,ledge,elm)
      block(0,mid,l.w,ledge,deck,deck-.2)
      for(let i=0;i<=l.bays;i++){
        const x=i*l.pitch-l.w/2
        m.box(x,deck-.28,mid,.16,.18,ledge+.2,beam)
        m.box(x,deck+.54,z+ledge,.16,1.08,.16,lacquer)
        n.beam([x,deck-.78,z],[x,deck-.35,z+.78],.107,.11,beam)
      }
      for(const s of signs){
        const x=s*l.w/2
        m.box(x,deck+.91,mid,.19,.13,ledge,beam)
        n.box(x,deck+.46,mid,.09,.91,.089,elm)
        block(x,mid,.19,ledge,deck+.98,deck)
      }
      far.box(0,deck+.91,z+ledge,l.w,.15,.17,beam)
    }
    // The archive is screened on the north, the drawing room has two
    // screened end bays and the open sales gallery overlooks the street.
    for(let i=0;i<l.bays;i++){
      const x=(i+.5)*l.pitch-l.w/2,v=l.d/2+ledge
      const closed=l.use==='archive'&&t<0||l.use==='design'&&(i===0||i===l.bays-1)
      const top=closed?l.eave-.34:deck+.98
      m.box(x,deck+.91,v,l.pitch,.13,.2,beam)
      if(closed){
        m.box(x,(top+deck)/2,v,l.pitch,top-deck,.12,paper,'paper')
        screen(n,x,(deck+top)/2,v+.068,l.pitch-.2,top-deck,5,1)
      }else{
        m.box(x,deck+.18,v,l.pitch,.17,.16,elm)
        for(let j=-2;j<=2;j++)n.box(x+j*l.pitch/6,deck+.57,v,.067,.82,.075,elm)
      }
      block(t*x,t*v,l.pitch,.19,top,deck)
    }
  }
  m.face(0);n.face(0)
}

function elevation(m,n,far,block,l,t){
  const {use,w,d,eave:h,pitch,bays,over,wing,stair}=l,b=d/2
  const front=t===1,row=front?l.front:l.rear
  const head=stair?2.94:h-.48,post=stair?lacquer:beam
  const festival=use==='horse'||use==='colour'||use==='air'
  for(const out of [m,n,far])out.face(front?0:2)
  for(const out of [m,far]){
    out.box(0,h-.25,b,w+.32,.37,.38,stair?pine:beam)
    if(stair)out.box(0,3.06,b,w+.22,.23,.39,beam)
  }
  block(0,t*b,w,.38,stair?3.2:h,head)
  rafterEnds(n,w,b,h,over,wing,!!stair)
  for(let i=0;i<=bays;i++){
    const u=i*pitch-w/2,x=t*u
    m.box(x,h/2,b,.24,h,.24,post)
    block(u,t*b,.24,.24,h)
    n.box(x,.31,b,.36,.31,.36,stone,'stone')
    if(stair||use==='horse')corbel(n,x,h-.2,b-.18,!!stair,false)
    if(i===bays)continue
    const v=u+pitch/2,k=t*v,style=row[i]
    if(style==='D'){
      const step=b+.48
      m.box(k,.01,step,l.width,.14,.46,stone,'stone')
      block(v,t*step,l.width,.46,.08,-.06)
      if(front&&(stair||use==='horse'||use==='proof'))silkLamp(n,k-pitch/2,head+.12,b+.38,.79)
      continue
    }
    const counter=style==='C',sill=counter ? .98:style==='W'?1.14:head
    const span=pitch-.2
    m.box(k,(base+sill)/2,b,span,sill-base,.17,style==='B'?beam:elm)
    m.box(k,sill,b,span,.115,counter ? .64 : .24,beam)
    block(v,t*b,span,counter ? .64 : .24,counter?sill+.07:head,base)
    if(counter){
      apron(n,k,.62,b+.093,span-.1,festival)
      if(festival&&front){
        m.box(k,head-.17,b+.32,span,.083,.092,elm)
        for(const s of signs)m.box(k+s*(span/2-.07),head-.17,b+.14,.077,.1,.41,beam)
        const count=use==='air'?2:1,printWidth=use==='horse'?1.5:use==='air' ? .81 : 1.09
        for(let j=0;j<count;j++)festivalSheet(m,n,k+(j-(count-1)/2)*.93,head-.2,b+.32,
          printWidth,use==='colour'?i%3:2)
        block(v,t*(b+.32),span,.12,head,head-.2-printWidth*1.2)
      }
    }else if(style==='W'){
      m.box(k,(head+sill)/2,b,span,head-sill,.085,paper,'paper')
      screen(n,k,(head+sill)/2,b+.05,span,head-sill,6,stair?2:1)
    }else for(let j=1;j<5;j++)n.box(k+span*(j/5-.5),head/2,b+.09,.038,head,.045,elm)
    far.box(k,h/2,b,pitch,h,.16,counter?elm:lime,counter?'wood':'lime')
  }
  for(const out of [m,n,far])out.face(0)
}

export function printMarketKit(art,l){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...p)=>contacts.push(p)
  const {name,w,d,eave:h,rise,hip,wing,over,stair,use}=l
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing,tint:stair?0x566969:0x787970}
  if(!hip)Object.assign(roof,{gable:use==='archive'?'brick':use==='roll'?'round':'loft',local:true,lined:true})
  else if(stair)roof.sweep=.21
  tiledRoof(m,2*roof.hw,2*roof.hd,rise,stair?'slate':'house',h,0,null,false,0,0,false,0,roof,over)
  tiledRoof(far,2*roof.hw,2*roof.hd,rise,'house',h,0,null,false,0,0,false,0,
    {...roof,hip:hip||.06,gable:null,sweep:0})
  block(0,0,2*roof.hw,2*roof.hd,h+rise,h-.38,roof)
  m.box(0,0,0,w+.5,.32,d+.5,stone,'stone')
  block(0,0,w+.5,d+.5,base)
  for(const t of signs){
    elevation(m,n,far,block,l,t)
    const x=t*w/2
    m.box(x,.45,0,.24,.58,d,stone,'stone')
    const open=use==='air'||use==='wash'||use==='pack'
    if(open){
      for(const y of [.86,h-.46])m.box(x,y,0,.18,.19,d,elm)
      for(let j=-2;j<=2;j++)n.box(x,.55,j*d/6,.09,.66,.11,beam)
    }else m.box(x,(h+.74)/2,0,.18,h-.74,d,lime,'lime')
    block(x,0,.24,d,open ? .96 : h)
    far.box(x,h/2,0,.17,h,d,lime,'lime')
  }
  for(let i=0;i<=l.bays;i++)m.box(i*l.pitch-w/2,h-.27,0,.19,.32,d+.78,beam)
  if(stair)loft(m,n,far,block,l)
  printFittings(m,n,block,l)
  return {body:m.finish(name),detail:n.finish(name+'·细作'),shell:far.finish(name+'·屋影'),contacts}
}
