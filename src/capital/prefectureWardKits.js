import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel,rafterEnds,screen,apron} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {prefectureStair} from './prefectureWardPlan.js'
import {prefectureRooms} from './prefectureWardRooms.js'

const both=[-1,1],stone=0x918c80,oak=0x533226,cedar=0x8b5134,red=0x8e3427
const green=0x325954,lime=0xd6c8ae,ochre=0xc5924c,paper=0xe7dabc

function pitch({m,far,block},r,x=0,over=0){
  const {hw,hd,eave,rise}=r
  for(const out of [m,far]){
    const profile=out===m?r:{...r,hip:r.hip||.03,gable:null,crown:false}
    tiledRoof(out,2*hw,2*hd,rise,out===m?'slate':'house',eave,x,null,false,0,0,false,0,profile,over)
    out.face(0)
  }
  block(x,0,2*hw,2*hd,eave+rise,eave-.28,r)
}

function post({m,n,far,block},x,z,h,rich){
  const color=rich?red:oak
  m.lathe(x,.16,z,[[.216,0],[.219,.13],[.16,.198],[.164,.257]],stone,'stone',10)
  m.lathe(x,.416,z,[[.161,0],[.135,h-.62]],color,'wood',10)
  far.box(x,h/2,z,.29,h,.29,color)
  n.lathe(x,.448,z,[[.163,0],[.165,.068]],ochre,'wood',10)
  block(x,z,.4,.4,h)
}

// Three independent ridge lines. The tall central frame straddles the
// road, with a lower roof on each staff and drum bay.
function gateway(kit,l){
  const {m,n,far,block}=kit,a=l.w/2,b=l.d/2,k=l.door/2
  pitch(kit,{...l.roof,hw:k+.79})
  for(const t of both){
    const end=a+l.over,hw=(end-k)/2,x=t*(k+hw)
    pitch(kit,{hw,hd:b+.57,eave:3.86,rise:1.39,hip:.45,wing:.36,tint:0x586966},x)
    for(const out of [m,far]){
      out.box(t*k,4.68,0,.18,2.04,l.d,lime,'lime')
      out.box(t*k,l.h-.27,0,.31,.43,l.d+.25,red)
      out.box(t*a,1.95,0,.19,3.8,l.d,lime,'lime')
      out.box(t*a,.48,0,.29,.66,l.d,stone,'stone')
    }
    block(t*a,0,.3,l.d,3.86)
    block(t*k,0,.21,l.d,l.h,3.66)
    for(const s of both){
      post(kit,t*k,s*b,l.h,true)
      post(kit,t*a,s*b,3.86,true)
      // The studded leaves retract against the inside of the tall bay.
      m.box(t*(k+.09),1.87,s*(b-.68),.146,3.4,1.36,red)
      block(t*(k+.09),s*(b-.68),.15,1.36,3.57)
      for(let j=0;j<5;j++)for(let i=0;i<3;i++)
        n.box(t*(k-.012),.57+j*.64,s*(b-.27-i*.4),.077,.078,.078,ochre,'stone')
    }
    for(const out of [m,far]){
      out.box(0,l.h-.36,t*b,l.door+.4,.64,.32,red)
      out.box(0,4.45,t*b,l.door,.97,.19,green)
      for(const s of both)out.box(s*(a+k)/2,3.58,t*b,a-k,.48,.33,red)
    }
    block(0,t*b,l.w,.35,l.h,3.34)
    n.face(t===1?0:2)
    for(const s of both){
      corbel(n,s*k,l.h-.3,b-.34,true,false)
      silkLamp(n,s*k,3.95,b+.35,.96)
    }
    rafterEnds(n,l.door,b,l.h,.79,.69,true)
    for(let i=-4;i<=4;i++)n.box(i*.36,4.47,b+.12,.091,1.01,.088,ochre)
    n.face(0)
  }
}

function facade(kit,l,t){
  const {m,n,far,block}=kit,{use,h,formal,deck}=l,a=l.w/2,b=l.d/2,k=l.door/2
  const z=t*b,paint=formal?red:oak,open=use==='shelter'||use==='relay'||use==='inner'
  const porch=t>0?l.porch:0,face=b-porch
  for(const x of [-a,-k,k,a]){
    post(kit,x,z,h,formal)
    if(porch)post(kit,x,face,h,true)
  }
  for(const out of [m,far]){
    out.box(0,h-.28,z,l.w+.36,.42,.31,paint)
    out.box(0,h-.16,t*(b+.18),l.w+.36,.12,.13,formal?green:cedar)
    if(deck[1])out.box(0,deck[1]-.18,z,l.w+.34,.36,.33,oak)
  }
  block(0,z,l.w+.32,.4,h,h-.49)
  n.face(t===1?0:2)
  rafterEnds(n,l.w,b,h,l.over,l.roof.wing,formal)
  for(const x of [-a,-k,k,a])corbel(n,x,h-.21,b-.36,formal,false)
  if(t>0||l.through)for(const s of both)silkLamp(n,s*k,(deck[1]??h)-.41,b+.35,formal?.9:.69)
  n.face(0)
  for(const [i,y] of deck.entries()){
    const top=deck[i+1]?deck[i+1]-.32:h-.46
    const v=t*(i?b:face),pass=!i&&(t>0||l.through)
    for(const s of [-1,0,1]){
      const x=s*(a+k)/2,w=(s?a-k:l.door)-.216
      if(!s&&pass){
        if(top>3.64){
          m.box(0,3.32,v,w,.19,.29,paint)
          m.box(0,(top+3.39)/2,v,w,top-3.39,.14,green)
          block(0,v,w,.29,top,3.22)
          for(let j=-3;j<=3;j++)n.box(j*w/8,(top+3.39)/2,v+t*.09,.054,top-3.39,.056,ochre)
        }
        continue
      }
      // The west porter receives long cases through the side bay. A low
      // stone sill faces the street with the tall sorting rack behind it.
      if(use==='west'&&s<0&&t>0){
        for(const out of [m,far])out.box(x,.38,v,w,.44,.33,stone,'stone')
        block(x,v,w,.33,.6)
        continue
      }
      if(open&&s){
        // Low parcel ledges on the court side leave the rear carry lane
        // clear. The call bell hangs in a fully open bay at the inner gate.
        if(use==='relay'&&t>0){
          for(const out of [m,far])out.box(x,y+.69,v,w,.12,.44,cedar)
          for(const q of both)m.box(x+q*w*.35,y+.34,v,.11,.68,.14,oak)
          block(x,v,w,.44,y+.75,y)
        }
        continue
      }
      const counter=use==='petition'&&t>0
      const rail=i&&use==='dorm'&&t>0
      const blank=use==='vault'&&!i||t<0&&!i&&!l.through
      const sill=blank?top:y+(counter?.87:rail?1.01:use==='vault'?1.89:1.15)
      const cap=counter||rail?sill:top
      for(const out of [m,far]){
        out.box(x,(sill+y)/2,v,w,sill-y,.174,counter?cedar:lime,counter?'wood':'lime')
        if(!blank)out.box(x,sill,v,w,.12,counter?.54:.26,paint)
        if(cap>sill)out.box(x,(cap+sill)/2,v,w,cap-sill,.084,paper,'paper')
      }
      if(cap>sill)screen(n,x,(cap+sill)/2,v+t*.051,w,cap-sill,8,formal?2:1)
      if(counter)apron(n,x,y+.45,v+.096,w,true)
      block(x,v,w,counter?.54:.26,cap+.06,y)
    }
  }
}

// The archive is loaded vertically through a guarded square well. Leave
// the well open on both the travel surface and the visible upper deck.
function well({m,n,block},y){
  const x=-2.84,z=2.28
  for(const t of both){
    m.box(x+t*.91,y+1.32,z,.15,2.65,.19,red)
    m.box(x,y+.93,z+t*.89,1.94,.13,.14,oak)
    m.box(x+t*.89,y+.93,z,.14,.13,1.78,oak)
    block(x,z+t*.89,1.94,.14,y+1,y)
    block(x+t*.89,z,.18,1.78,y+2.65,y)
    for(let j=-2;j<=2;j++){
      n.box(x+j*.32,y+.45,z+t*.89,.058,.91,.065,cedar)
      n.box(x+t*.89,y+.45,z+j*.32,.065,.91,.058,cedar)
    }
  }
  m.box(x,y+2.64,z,2.2,.22,.22,oak)
  m.beam([x-.86,y+2.28,z],[x+.86,y+2.28,z],.22,.22,cedar,'wood',true)
  for(let i=-4;i<=4;i++)n.box(x+i*.06,y+2.28,z,.043,.275,.275,ochre)
  for(const t of both){
    m.box(x+t*.24,y+.86,z,.039,2.84,.038,ochre)
    n.beam([x+t*.24,y-.54,z],[x+t*.56,y-.97,z],.045,.042,ochre)
  }
  m.box(x,y-1.18,z,1.14,.45,.95,cedar)
  for(let j=-2;j<=2;j++)n.box(x+j*.21,y-.92,z,.17,.18,.82,paper,'paper')
  block(x,z,1.17,.96,y+2.46,y-1.42)
}

function upperFloor(kit,l){
  const {m,n,block}=kit,[base,y]=l.deck,a=l.w/2,b=l.d/2
  const {z,half,width,steps}=prefectureStair(l)
  function deck(left,right,back,front){
    const x=(left+right)/2,v=(back+front)/2,w=right-left,d=front-back
    m.box(x,y-.108,v,w,.216,d,cedar)
    block(x,v,w,d,y,y-.216)
  }
  const back=z-width/2,front=z+width/2
  deck(-a,a,-b,back)
  deck(-a,-half,back,front)
  deck(half,a,back,front)
  if(l.use==='vault'){
    deck(-a,a,front,1.39)
    deck(-a,-3.73,1.39,3.17)
    deck(-1.95,a,1.39,3.17)
    deck(-a,a,3.17,b)
    well(kit,y)
  }else deck(-a,a,front,b)
  for(const v of [back,front]){
    m.box(0,y+.96,v,half*2,.12,.14,oak)
    m.beam([-half,base,v],[half,y,v],.13,.18,oak)
    for(let j=-6;j<=6;j++)m.box(j*.39,y+.46,v,.072,.94,.072,cedar)
    block(0,v,2*half,.14,y+1.03,base)
  }
  m.box(-half,y+.96,z,.14,.12,width,oak)
  for(let j=-2;j<=2;j++)m.box(-half,y+.46,z+j*.34,.072,.94,.072,cedar)
  block(-half,z,.14,width,y+1.03,y)
  const run=2*half/steps
  for(let i=1;i<=steps;i++){
    const x=-half+(i-.5)*run,h=(y-base)*i/steps
    m.box(x,base+h/2,z,run,h,width,cedar)
    n.box(x-run/2+.02,base+h-.021,z,.052,.042,width,oak)
    block(x,z,run,width,base+h,base)
  }
}

function range(kit,l){
  const {m,n,far,block}=kit,{h,w,d,use}=l
  pitch(kit,l.roof,0,l.over)
  for(const t of both){
    facade(kit,l,t)
    const x=t*w/2,open=use==='shelter'||use==='relay'
    const cap=open?1.04:h-.19
    for(const out of [m,far]){
      out.box(x,(cap+.16)/2,0,.18,cap-.16,d,lime,'lime')
      out.box(x,.34,0,.3,.39,d,stone,'stone')
      out.box(x,cap,0,.25,.14,d,oak)
      out.box(x,h-.24,0,.25,.38,d+.29,oak)
    }
    block(x,0,.3,d,cap+.08)
    for(const u of [x,t*l.door/2])m.box(u,h-.28,0,.22,.39,d+.32,oak)
    if(use==='check'){
      // Return screens isolate the paired tally desk from the shelf aisle.
      const u=t*1.63
      m.box(u,1.28,-1.14,.12,2.24,1.21,cedar)
      m.box(u,2.4,-1.14,.19,.14,1.29,oak)
      block(u,-1.14,.19,1.29,2.47)
    }
    if(open)n.beam([x,h-1,t*d/2],[x,h-.29,t*(d/2-.78)],.13,.15,cedar)
  }
  if(l.levels===2)upperFloor(kit,l)
}

function boundary({m,n,far,block},l){
  const w=l.w
  for(const out of [m,far]){
    out.box(0,.18,0,w,.63,.35,stone,'stone')
    out.box(0,1.27,0,w,1.65,.205,lime,'lime')
    out.box(0,2.12,0,w+.09,.16,.42,oak)
    for(const t of both)out.beam([-w/2,2.23,t*.13],[w/2,2.23,t*.13],.28,.15,0x515e60,'stone',true)
  }
  const count=Math.ceil(w/3.7)
  for(let j=0;j<=count;j++)m.box((j/count-.5)*(w-.22),1.24,0,.21,1.75,.28,cedar)
  for(let i=0;i<w;i+=.24)n.box(i-w/2,2.31,0,.066,.085,.56,0x727474,'stone')
  if(l.basin){
    // Stone water jars flank the signing court, outside the hearing line.
    const z=l.basin
    for(const out of [m,far]){
      out.box(0,.08,z,1.28,.24,1.28,stone,'stone')
      out.lathe(0,.2,z,[[.36,0],[.52,.19],[.57,.72],[.49,.89],[.53,.94],
        [.53,1.02],[.44,1.02],[.43,.88],[0,.86]],0x586563,'stone',16)
    }
    m.lathe(0,1.1,z,[[.43,0],[0,0]],0x385651,'glaze',16)
    for(const x of [-.55,.55])n.box(x,.88,z,.12,.18,.25,ochre,'stone')
    block(0,z,1.28,1.28,1.22)
  }
  if(l.id.endsWith('/board')){
    m.box(0,1.34,-.19,3.68,1.37,.17,oak)
    for(let i=-2;i<=2;i++){
      const x=.66*i
      m.box(x,1.36,-.287,.54,.97,.033,paper,'paper')
      for(let j=-2;j<=2;j++)n.box(x+.079*j,1.39,-.31,.02,.56+.04*j,.016,oak)
      n.box(x-.154,1.03,-.316,.094,.096,.018,red)
    }
  }
  block(0,0,w,.56,2.36)
}

export function prefectureKit(art,l){
  const contacts=[],m=meshWriter(art),n=meshWriter(art),far=meshWriter(art)
  const kit={m,n,far,block:(...part)=>contacts.push(part)}
  if(l.use==='wall')boundary(kit,l)
  else{
    for(const out of [m,far])out.box(0,-.1,0,l.w+.48,.52,l.d+.48,stone,'stone')
    kit.block(0,0,l.w+.48,l.d+.48,.16)
    if(l.use==='gate')gateway(kit,l)
    else range(kit,l)
    prefectureRooms(kit,l)
  }
  return {body:m.finish(l.name),detail:n.finish(l.name+'·细作'),shell:far.finish(l.name+'·远檐'),contacts}
}
