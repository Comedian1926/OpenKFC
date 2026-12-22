import {courtFrame,courtKit,frameEnd} from '../gpu/courtPatina.js'
import {meshWriter} from '../architecture/mesh.js'
import {screen,rafterEnds,corbel} from '../architecture/joinery.js'
import {table,teaService,porcelain} from '../architecture/shops.js'
import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {northWardKit} from './northWardRooms.js'
import {roomKit} from './households.js'
import {wardCourtKit,wardDoorsteps} from './wardCourt.js'
import {wardCourtTypes} from './wardCourtPlan.js'

const oak=0x512d22,elm=0x906040,lime=0xd7c4a3,stone=0x958574,base=.16,floor=3.36
const signs=[-1,1]
const caps={
  hearth:{rise:1.78,hip:.24,wing:.31,tint:0x737778},
  turn:{rise:2.17,hip:.56,wing:.59,tint:0x687577,sweep:.13},
  gallery:{rise:2.92,hip:.68,wing:.72,tint:0x67767a,sweep:.19},
  pair:{rise:1.21,hip:0,wing:0,gable:'brick',local:true,lined:true,tint:0x878379}
}

function furnishings(m,n,block,use){
  function cot(x,y,z,wide){
    const w=wide?2.06:1.29,d=2.43
    for(const s of signs)m.box(x,y+.24,z+s*1.03,w-.1,.48,.18,oak)
    m.box(x,y+.49,z,w,.16,d,elm)
    m.box(x,y+.64,z,w-.08,.14,d-.08,0x768a82,'loom')
    n.box(x,y+.81,z-.78,w*.63,.2,.36,0xceb180,'loom')
    block(x,z,w,d,y+.91,y)
  }
  function bench(x,z,w){
    m.box(x,.56,z,w,.12,.4,elm)
    for(const s of signs)m.box(x+s*(w/2-.15),.34,z,.14,.36,.36,oak)
    block(x,z,w,.4,.62,base)
  }
  function dinner(x,z,w){
    const top=table(m,x,base,z,w,.9)
    teaService(n,x,top,z)
    block(x,z,w,.9,top+.26,base)
    for(const s of signs)bench(x,z+s*.91,w-.24)
  }
  if(use==='pair'){
    m.box(0,1.57,0,.16,2.82,3.8,lime,'lime')
    block(0,0,.16,3.8,2.98,base)
    for(const s of signs){
      cot(2.88*s,base,-.37,false)
      m.box(1.33*s,.46,-1.39,1.46,.6,.66,elm)
      n.box(1.33*s,.76,-1.39,1.55,.09,.73,oak)
      porcelain(n,1.58*s,.805,-1.39,.15,.32,0x719185)
      block(1.33*s,-1.39,1.55,.73,1.125,base)
    }
  }else if(use==='hearth'){
    dinner(2.78,-.27,2.04)
    m.box(-2.85,.67,-1.12,2.03,1.02,1.46,stone,'stone')
    m.box(-2.82,.56,-.37,.76,.56,.09,0x30261f)
    n.lathe(-2.85,1.18,-1.12,[[.36,0],[.62,.19],[.61,.25],[.53,.19],[0,.13]],0x53473c,'stone',16)
    block(-2.85,-1.08,2.03,1.54,1.43,base)
    bench(-2.85,.86,1.98)
    silkLamp(n,-1.4,3.47,2.57,.82)
  }else if(use==='turn'){
    dinner(-3.42,0,1.92)
    // A raised reading platform with an open shelf and a low writing table.
    m.box(3.54,.29,0,2.14,.26,3.88,elm)
    m.box(3.54,.431,0,2.03,.022,3.72,0xc4a373,'loom')
    block(3.54,0,2.14,3.88,.442,base)
    m.box(3.4,.7,.65,1.52,.52,.72,oak)
    block(3.4,.65,1.52,.72,.96,.442)
    for(let j=0;j<4;j++)n.box(3.26,.98+.044*j,.67,.6,.044,.34,j%2?0xbfa677:0x53656a,'paper')
    for(const z of [-1.74,-.45])m.box(4.36,1.46,z,.56,2.06,.09,oak)
    for(let j=0;j<4;j++)m.box(4.36,.62+j*.61,-1.1,.56,.085,1.32,elm)
    block(4.36,-1.1,.56,1.4,2.5,.442)
    for(const s of signs)silkLamp(n,s*2.4,4.02,2.86,.96)
  }else{
    dinner(-4.24,.42,2.58)
    cot(-4.91,floor,-1.89,true)
    m.box(-3.25,floor+1.68,-2.21,.16,3.36,3.96,lime,'lime')
    block(-3.25,-2.21,.16,3.96,floor+3.36,floor)
    const y=table(m,1.94,floor,1.25,2.17,.92)
    teaService(n,1.94,y,1.25)
    block(1.94,1.25,2.17,.92,y+.24,floor)
    for(const s of signs)silkLamp(n,s*3.9,6.76,4.54,1.04)
  }
}

// Flight runs away from the street, unlike the older transverse sleeping
// loft. The long stringer guards the cutout. Both end landings are level.
function gallery(m,n,block){
  function slab(x,z,w,d){
    m.box(x,floor-.1,z,w,.2,d,elm)
    block(x,z,w,d,floor,floor-.2)
  }
  slab(-1.26,0,10.48,8.6)
  slab(5.24,3.15,2.52,2.3)
  slab(5.24,-3.55,2.52,1.5)
  for(let i=0;i<16;i++){
    const z=1.85-i*.3,h=base+.2*(i+1)
    m.box(5.24,(base+h)/2,z,2.52,h-base,.3,elm)
    n.box(5.24,h-.036,z,2.52,.072,.326,oak)
    block(5.24,z,2.52,.3,h,base)
  }
  m.beam([4,1.23,2],[4,4.43,-2.8],.12,.12,oak)
  for(let i=0;i<=8;i++)m.box(4,.74+i*.4,2-i*.6,.11,1,.11,elm)
  for(const [x,z,w,d] of [[3.98,-.4,.15,4.8],[5.24,2,2.52,.15],[0,4.21,13,.15]]){
    for(const y of [.12,.94])m.box(x,floor+y,z,w,.115,d,oak)
    const k=Math.ceil(Math.max(w,d)/.44)
    for(let i=0;i<=k;i++)n.box(x+(w>d?w*(i/k-.5):0),floor+.53,z+(w>d?0:d*(i/k-.5)),.067,.85,.067,elm)
    block(x,z,w,d,floor+1,floor)
  }
  // A full side panel keeps ground traffic out of the exposed stair flank.
  m.box(3.98,1.66,-.4,.15,3,4.8,lime,'lime')
  block(3.98,-.4,.15,4.8,floor,base)
}

function house(art,lot){
  const {name,w,d,h,bays,use,front,back}=lot,a=w/2,b=d/2,pitch=w/bays
  const m=meshWriter(art),n=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const high=use==='gallery',poor=use==='pair'
  m.box(0,.02,0,w+.54,.28,d+.54,stone,'stone')
  block(0,0,w+.54,d+.54,base)
  function wall(x,z,w,d){
    m.box(x,h/2,z,w,h-.32,d,lime,'lime')
    m.box(x,.41,z,w+.034,.5,d+.034,stone,'stone')
    block(x,z,w,d,h-.16,base)
  }
  for(const sign of signs){
    wall(sign*a,0,.21,d)
    m.box(sign*a,h-.29,0,.34,.38,d+.54,oak)
    m.box(0,h-.29,sign*b,w+.46,.38,.34,oak)
  }
  if(!back)wall(0,-b,w,.21)
  for(let j=0;j<=bays;j++){
    const u=-a+j*pitch
    m.box(u,h-.27,0,.19,.31,d+.98,oak)
    for(const sign of signs){
      const z=sign*b
      m.box(u,h/2,z,.24,h,.24,elm)
      block(u,z,.24,.24,h)
      if(!poor){
        n.box(u,h-.52,z,.53,.17,.49,oak)
        n.box(u,h-.41,z,.4,.16,.89,elm)
        n.box(u,.29,z,.32,.29,.32,stone,'stone')
      }
    }
  }
  function facade(sign,doors,y,top){
    const z=sign*(b-doors[0][2]),lintel=top-.33
    m.box(0,top-.165,z,w,.33,.24,oak)
    block(0,z,w,.24,top,lintel)
    for(let j=0;j<bays;j++){
      const x=-a+(j+.5)*pitch
      if(doors.some(([u])=>Math.abs(u-x)<.01))continue
      const sill=y+(poor?1.31:.93)
      m.box(x,(y+sill)/2,z,pitch,sill-y,.18,elm)
      m.box(x,(sill+lintel)/2,z,pitch,lintel-sill,.09,0xdac596,'paper')
      for(const h of [sill,lintel-.08])m.box(x,h,z,pitch,.12,.27,oak)
      n.face(sign===1?0:2)
      screen(n,sign*x,(sill+lintel)/2,Math.abs(z)+.075,pitch-.12,lintel-sill,poor?4:7,high?2:0)
      n.face(0)
      block(x,z,pitch,.2,lintel,y)
    }
    for(const [u,width] of doors){
      for(const s of signs){
        const x=u+s*(width/2+.06)
        m.box(x,(y+lintel)/2,z,.12,lintel-y,.23,oak)
        block(x,z,.12,.23,lintel,y)
      }
      if(y!==base)continue
      const v=sign*(b+.55)
      m.box(u,.01,v,width,.14,.56,stone,'stone')
      block(u,v,width,.56,.08,-.06)
    }
  }
  facade(1,front,base,high?floor-.2:h-.23)
  if(back)facade(-1,back,base,h-.23)
  if(high){
    gallery(m,n,block)
    facade(1,[[0,2.36,1.44]],floor,h-.23)
    m.box(0,floor-.19,b,w+.34,.37,.36,oak)
  }
  const limits=frameEnd(m)
  furnishings(m,n,block,use)
  const over=poor?.62:.76,roof={hw:a+over,hd:b+over,eave:h,...caps[use]}
  for(const sign of signs){
    n.face(sign>0?0:2)
    rafterEnds(n,w,b,h,over,roof.wing,high)
    if(high||use==='turn')for(let j=1;j<bays;j++)corbel(n,-a+j*pitch,h-.16,b-.14,high,false)
  }
  n.face(0)
  tiledRoof(m,2*roof.hw,2*roof.hd,roof.rise,poor?'house':'slate',h,0,null,false,0,0,false,0,roof,over)
  block(0,0,2*roof.hw,2*roof.hd,h+roof.rise,h-.43,roof)
  return courtKit({body:m.finish(name),detail:n.finish(name+'·细部'),contacts},h,limits)
}

export function lanternWardKit(art,lot){
  const {use,w,d,h,name,front,back}=lot
  const make=caps[use]?house:use==='receiving'?northWardKit:wardCourtTypes[use]?wardCourtKit:roomKit
  const kit=make(art,lot)
  if(make!==house&&make!==northWardKit){
    const step=wardDoorsteps(art,lot)
    kit.body.add(step.body)
    kit.contacts.push(...step.contacts)
  }
  const roof=kit.contacts.find(o=>o[6])[6],m=meshWriter(art)
  // Keep both openings and the displaced sight line at distance. Use
  // separate thin returns so the distant hall is never a sealed block.
  for(const sign of signs){
    m.box(sign*w/2,h/2,0,.19,h,d,lime,'lime')
    const z=sign*d/2
    const doors=sign===1?front:back
    let left=-w/2
    for(const [u,span] of doors??[]){
      const right=u-span/2
      m.box((left+right)/2,1.26,z,right-left,2.52,.2,lime,'lime')
      left=u+span/2
    }
    m.box((left+w/2)/2,1.26,z,w/2-left,2.52,.2,lime,'lime')
    m.box(0,(h+2.52)/2,z,w,h-2.52,.26,oak)
  }
  const shell=frameEnd(m)
  tiledRoof(m,roof.hw*2,roof.hd*2,roof.rise,'house',h,0,null,false,0,0,false,0,
    {...roof,gable:null,hip:roof.hip||.1})
  kit.shell=courtFrame(m.finish(name+'·远景'),h,shell)
  return kit
}

export function lanternWardWallKit(art){
  const m=meshWriter(art),far=meshWriter(art)
  for(const out of [m,far]){
    out.box(0,.94,0,1,2.12,.32,lime,'lime')
    out.box(0,2.03,0,1,.16,.52,0x666765,'stone')
  }
  m.box(0,.17,0,1,.58,.43,stone,'stone')
  m.box(0,1.15,0,.046,1.7,.39,elm)
  for(const s of signs)m.beam([0,2.1,s*.31],[0,2.26,0],1,.1,0x757876,'tiles',true)
  return {body:m.finish('夹道粉墙'),shell:far.finish('夹道粉墙·远景')}
}
