import {relief} from '../architecture/relief.js'
import {corbel,screen} from '../architecture/joinery.js'
import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table} from '../architecture/shops.js'
import {volumes} from '../architecture/sanctuary.js'
import {scroll} from './zhouPaper.js'
import {bambooPillow} from './household.js'

const sides=[-1,1],floor=.16,loft=3.58
const oak=0x865036,ink=0x442e24,red=0x823829,blue=0x405f69,jade=0x3e6456
const ash=0xaaa08d,lime=0xdbccad,flax=0xe8d1a0,brass=0xc49a52,bronze=0x736039

function pillar(m,block,x,z,h,large){
  const r=large?.224:.146
  m.lathe(x,floor,z,[[r*1.52,0],[r*1.52,.1],[r*1.19,.18],[r*1.12,.25],[0,.25]],ash,'stone',10)
  m.lathe(x,floor+.24,z,[[r,0],[r*.92,h-floor-.51]],large?red:oak,'wood',12)
  m.box(x,h-.48,z,r*2.7,.24,.52,ink)
  block(x,z,r*2.5,r*2.5,h,floor)
}

function lattice(m,n,block,x,z,w,h){
  const low=1.01,high=h-.71
  m.box(x,(low+floor)/2,z,w,low-floor,.18,lime,'lime')
  m.box(x,(high+low)/2,z,w,high-low,.064,flax,'paper')
  for(const y of [low,high])m.box(x,y,z,w,.13,.25,ink)
  for(const s of sides)m.box(x+s*w*.33,(high+low)/2,z,.075,high-low,.14,oak)
  screen(n,x,(high+low)/2,z+.064,w-.24,high-low,8,1)
  block(x,z,w,.21,h,floor)
}

function frame(m,n,block,lot){
  const {w,d,bays,use,eave:h,side,hip,rise,wing}=lot
  const hall=use==='gallery',gate=use==='register',open=use==='sighting'||use==='lending'
  const a=w/2,b=d/2,pitch=w/bays,over=hall?1.32:open?1.02:.84
  const form={hw:a+over,hd:b+over,side:!!(side%2),eave:h,rise,hip,wing,
    tint:hall?0x586f6b:open?0x697d81:gate?0x747d72:0x7b7c78}
  if(hall)Object.assign(form,{sweep:.55,crown:true})
  if(use==='lending')form.cap=2.08
  if(!hip)form.gable='round'
  tiledRoof(m,w+2*over,d+2*over,rise,hall?'jade':'slate',h,0,null,false,0,0,false,0,form,over)
  block(0,0,w+2*over,d+2*over,h+rise,h-.57,form)
  m.box(0,.03,0,w+.6,.26,d+.6,ash,'stone')
  block(0,0,w+.6,d+.6,floor)
  for(const s of sides){
    m.box(0,h-.39,s*b,w+.6,.51,.39,hall||gate?jade:oak)
    m.box(0,h-.71,s*b,w+.5,.17,.31,ink)
    m.box(s*a,h-.39,0,.34,.51,d+.56,ink)
    if(!open&&use!=='notices'){
      m.box(s*a,(h+floor-.4)/2,0,.2,h-floor-.4,d,lime,'lime')
      block(s*a,0,.2,d,h,floor)
    }
    if(hall){
      for(const z of [-2.7,0,2.7])pillar(m,block,s*a,z,h,true)
      m.box(s*a,loft-.22,0,.32,.39,d,red)
    }
    if(s<0&&!gate&&!hall&&!open){
      m.box(0,(h+floor-.5)/2,-b,w,h-floor-.5,.2,lime,'lime')
      block(0,-b,w,.2,h,floor)
    }
    for(let j=0;j<=bays;j++){
      const x=j*pitch-a
      pillar(m,block,x,s*b,h,hall)
      n.face(s<0?2:0)
      corbel(n,s*x,h-.19,b,hall,false)
      n.face(0)
      if(s>0)m.box(x,h-.36,0,hall?.32:.22,.38,d+1.35,ink)
      if(j===bays)continue
      const u=x+pitch/2,door=j===(bays-1)/2
      if(hall){
        if(s<0){
          const low=door?3.15:floor
          m.box(u,(low+h-.52)/2,-b,pitch,h-.52-low,.18,lime,'lime')
          block(u,-b,pitch,.18,h,low)
          if(!door)scroll(n,u,-b+.13,4.67,1.56,3.28,j%3)
        }else if(Math.abs(u)>pitch*1.5)lattice(m,n,block,u,b,pitch,loft)
      }else if(s>0&&!door&&!gate&&!open&&use!=='notices')lattice(m,n,block,u,b,pitch,h)
      if(gate&&!door&&s<0){
        m.box(u,1.04,-b,pitch,1.76,.15,red)
        m.box(u,1.95,-b,pitch,.13,.24,ink)
        block(u,-b,pitch,.24,2.02,floor)
      }
    }
  }
  if(use==='reading')m.box(0,h-.41,0,w,.22,.22,ink)
  if(!hall)return
  // Raised inner frames stop short of the hips. The open centre exposes the
  // stacked beams and king posts from the lower aisle and the reading rail.
  for(const x of [-4.92,-1.64,1.64,4.92]){
    for(const s of sides){
      m.beam([x,h-.34,s*b],[x,h+1.16,s*2.32],.21,.24,oak)
      m.box(x,h+.34,s*2.32,.27,1.42,.29,red)
      n.beam([x,h+1.02,s*2.32],[x,h+2.81,0],.18,.22,ink)
    }
    m.box(x,h+1.01,0,.28,.28,5.15,ink)
    m.box(x,h+1.91,0,.24,1.85,.28,red)
  }
  m.box(0,h+2.82,0,10.18,.31,.31,ink)
  // The ridge and intermediate purlins are carried above the ties.
  for(const x of [-1.64,1.64])m.box(x,h+3.17,0,.25,.62,.29,red)
  m.box(0,h+3.48,0,7.78,.3,.28,oak)
  for(const s of sides){
    for(const x of [-4.92,-1.64,1.64,4.92])m.box(x,h+1.53,s*2.32,.22,.62,.23,red)
    m.box(0,h+1.8,s*2.32,10.46,.26,.25,oak)
  }
  for(const s of sides)m.box(0,h+1.18,s*2.32,10.82,.27,.27,oak)
}

function railing(m,n,block,left,right,z){
  const length=right-left,count=Math.ceil(length/1.46),x=(right+left)/2
  for(const y of [.19,.92])m.box(x,loft+y,z,length,.115,.15,red)
  for(let j=0;j<=count;j++){
    const u=left+j*length/count
    m.box(u,loft+.52,z,.131,1.04,.13,ink)
    if(j===count)continue
    const a=length/count
    for(const s of sides)n.beam([u+.5*a,loft+.86,z],[u+(.5+.41*s)*a,loft+.25,z],.064,.06,oak)
  }
  block(x,z,length,.16,loft+1.04,loft)
}

function bookcase(m,n,block,x,y,z,w,reverse=false){
  if(reverse){m.face(2,x*2,z*2);n.face(2,x*2,z*2)}
  const count=Math.floor(w/.84)
  m.box(x,y+1.14,z-.31,w,2.28,.072,ink)
  for(const s of sides)m.box(x+s*w/2,y+1.15,z,.1,2.3,.69,red)
  for(let j=0;j<=4;j++){
    const h=y+.1+.54*j
    m.box(x,h,z,w,.08,.66,oak)
    if(j===4)continue
    for(let k=0;k<count;k++){
      const u=x+((k+.5)/count-.5)*w
      volumes(n,u,h+.04,z,2+(k+j)%3,[jade,blue,red][(2*k+j)%3])
      n.box(u,h,z+.338,.24,.062,.018,flax,'fibrePaper')
    }
  }
  if(reverse){m.face(0);n.face(0)}
  block(x,z,w+.11,.71,y+2.31,y)
}

function library(m,n,block){
  // One stair rises along the east wall, with a full-width turning space
  // before the first tread. Keep the landing free of gallery posts.
  const x=-6.8,run=.33,start=-3.84,end=2.1,steps=18
  for(let i=0;i<steps;i++){
    const z=start+(i+.5)*run,y=floor+(loft-floor)*(i+1)/steps
    m.box(x,(floor+y)/2,z,2.16,y-floor,run,oak)
    n.box(x,y-.036,z-run/2,2.18,.061,.041,ink)
    block(x,z,2.16,run,y,floor)
  }
  for(const s of sides){
    const u=x+s*1.08
    m.beam([u,floor+1.06,start],[u,loft+.95,end],.123,.124,red)
    for(let j=0;j<=6;j++){
      const z=start+j*run*3,y=floor+(loft-floor)*j/6
      m.box(u,y+.51,z,.13,1.06,.13,ink)
      block(u,z,.14,run*3,y+1.05,floor)
    }
  }
  m.box(0,loft-.12,3.75,16.4,.24,3.3,oak)
  block(0,3.75,16.4,3.3,loft,loft-.24)
  railing(m,n,block,-5.72,8.15,end)
  // The dropped header stops at the inside stringer, clear of the top tread.
  m.box(1.24,loft-.48,end,13.92,.49,.31,jade)
  block(1.24,end,13.92,.31,loft,loft-.725)
  for(const u of [-4.92,-1.64,1.64,4.92]){
    pillar(m,block,u,end,loft-.12,false)
    m.box(u,loft-.34,4.17,.23,.24,4.84,ink)
    n.beam([u,loft-1.13,5.4],[u,loft-.28,6.34],.16,.14,red)
  }
  m.box(0,loft-.12,5.96,9.84,.24,1.12,oak)
  block(0,5.96,9.84,1.12,loft,loft-.24)
  m.box(0,loft-.29,6.43,10.12,.34,.24,jade)
  railing(m,n,block,-4.92,4.92,6.43)
  for(const s of sides){
    for(const y of [.19,.92])m.box(s*4.92,loft+y,5.92,.15,.115,1.12,red)
    block(s*4.92,5.92,.15,1.12,loft+1.04,loft)
    railing(m,n,block,s<0?-8.2:4.92,s<0?-4.92:8.2,5.4)
    bookcase(m,n,block,s*3.26,loft,4.69,2.74,true)
  }
}

// A teaching model, not a reconstruction of an astronomical instrument.
// Nested bronze hoops, polar shaft and a small glazed sphere on a stepped
// stone foot. The two cradles meet the horizontal circle at its diameter.
function sphere(m,n,block){
  const x=3.34,z=-3.22,y=2.13
  m.lathe(x,floor,z,[[1.26,0],[1.26,.16],[1.16,.24],[1.16,.33],[0,.33]],ash,'stone',20)
  for(const s of sides){
    m.box(x+s*1.12,1.28,z,.19,1.61,.26,ink)
    for(const t of sides)m.beam([x+.97*s,.48,z+.61*t],[x+1.12*s,1.72,z],.14,.14,red)
  }
  function hoop(radius,angle,tilt,tint){
    function point(u,r=radius){
      const a=u*Math.PI/18,i=r*Math.cos(a),j=r*Math.sin(a)
      return [x+i*Math.cos(angle)-j*Math.sin(angle)*Math.sin(tilt),
        y+j*Math.cos(tilt),z+i*Math.sin(angle)+j*Math.cos(angle)*Math.sin(tilt)]
    }
    for(let i=0;i<36;i++){
      m.beam(point(i-.1),point(i+1.1),.084,.079,tint,'gilt')
      n.beam(point(i,radius+.027),point(i,radius+(i%3?.074:.123)),.019,.024,brass,'gilt',true)
    }
  }
  hoop(1.18,0,Math.PI/2,bronze)
  hoop(1.15,0,0,brass)
  hoop(.98,Math.PI/2,.51,bronze)
  hoop(.86,0,-.87,brass)
  m.beam([x,y-.78,z-1.07],[x,y+.78,z+1.07],.089,.089,ink,'wood',true)
  m.lathe(x,y,z,[[0,-.31],[.22,-.22],[.31,0],[.22,.22],[0,.31]],blue,'glaze',16)
  block(x,z,2.54,2.54,3.42,floor)
}

// A stylised dipper above the back door gives the gallery a sightline
// over the lecturer's model. Pins stand proud of the painted panel.
function skyChart(m,n){
  m.box(0,4.92,-5.23,2.79,2.92,.19,ink)
  m.box(0,4.92,-5.12,2.61,2.74,.05,0x253f4d)
  const point=i=>[1.18*Math.cos(i*Math.PI/20),4.92+1.18*Math.sin(i*Math.PI/20),-5.07]
  for(let j=0;j<40;j++)n.beam(point(j),point(j+1),.032,.034,brass,'gilt')
  const stars=[[-.94,5.32],[-.57,5.26],[-.33,4.98],[.06,4.9],[.4,4.41],[.92,4.61],[.73,5.13]]
  for(const [i,[x,y]] of stars.entries()){
    const [a,b]=stars[i===6?3:i+1]
    m.beam([x,y,-5.066],[a,b,-5.066],.031,.027,brass,'gilt')
    m.beam([x,y,-5.09],[x,y,-5.014],.12,.12,flax,'gilt',true)
  }
}

function desk(m,n,block,x,z,width,rods=false){
  const top=table(m,x,floor,z,width,.88)
  block(x,z,width,.88,top+.19,floor)
  if(rods){
    n.box(x,top+.018,z,width-.25,.036,.74,0xb7905d)
    for(let j=-2;j<=2;j++){
      const u=x+j*.46
      for(let i=0;i<3+(j+2)%3;i++){
        const v=(i-1.5)*.064
        n.box(u+(j%2?v:0),top+.056,z+(j%2?0:v),j%2?.028:.32,.039,j%2?.32:.028,j>0?ink:red)
      }
    }
  }else{
    n.box(x,top+.014,z,1.18,.028,.62,flax,'fibrePaper')
    n.quad('scroll',0xead8b6,[x-.48,top+.03,z+.26],[x+.48,top+.03,z+.26],
      [x+.48,top+.03,z-.26],[x-.48,top+.03,z-.26],[.04,.34,.96,.657])
    for(const s of sides)n.beam([x+s*.55,top+.065,z-.35],[x+s*.55,top+.065,z+.35],.067,.079,oak,'wood',true)
    n.box(x-.8,top+.036,z,.21,.072,.31,0x454038,'stone')
    n.beam([x+.76,top+.019,z-.27],[x+.84,top+.019,z+.31],.023,.024,ink,'wood',true)
    if(width>2.8)volumes(n,x+1.26,top,z,2,blue)
  }
}

function seat(m,block,x,z,w){
  for(const s of sides)m.box(x+s*(w/2-.19),floor+.2,z,.11,.4,.34,ink)
  m.box(x,floor+.42,z,w,.12,.41,oak)
  block(x,z,w,.41,floor+.48,floor)
}

function gate(m,n,block){
  // The street turns just before the entry. Read the plaque right to left.
  m.box(0,3.34,1.82,3.3,.92,.23,ink)
  m.box(0,3.34,1.95,3.17,.81,.05,jade)
  for(const s of sides){
    n.box(0,3.34+.38*s,1.982,3.13,.034,.026,brass,'gilt')
    silkLamp(n,s*2.45,3.86,2.31,1.09)
  }
  for(const [i,letter] of [...'院書德明'].entries())relief(n,letter,(i-1.5)*.735,3.34,1.976,.72,.78)
  block(0,1.84,3.3,.3,3.81,2.88)
  desk(m,n,block,-3.76,.16,3.31)
  seat(m,block,-3.76,-.82,1.34)
  seat(m,block,3.76,-.97,2.89)
  scroll(n,3.76,-1.68,1.24,1.18,1.1,1)
}

function beds(m,n,block){
  // Four sleeping bays face an uninterrupted aisle under the front windows.
  for(const s of sides){
    const divider=s*3.72
    m.box(divider,1.29,-.83,.11,2.26,3.06,oak)
    m.box(divider,2.46,-.83,.19,.14,3.06,ink)
    block(divider,-.83,.17,3.06,2.53,floor)
    for(const k of [1,2]){
      const x=s*k*2.48
      for(const t of sides)for(const u of sides)m.box(x+t*.62,.39,-.86+u*1.13,.13,.46,.13,ink)
      m.box(x,.64,-.86,1.49,.17,2.45,oak)
      m.box(x,.76,-.86,1.41,.09,2.39,flax,'loom')
      bambooPillow(n,x,.805,-1.71)
      m.box(x,.88,-.45,1.35,.15,1.43,s>0?blue:jade,'loom')
      n.box(x,.977,-.99,1.36,.05,.29,0xa49878,'loom')
      block(x,-.86,1.49,2.45,.997,floor)
    }
  }
}

function poles(m,n,block){
  // Two different sighting heights and suspended plumb lines. The floor
  // rule joins the feet of the poles, leaving the opposite bay for records.
  const x=3.64
  m.box(x,.24,0,1.25,.16,5.31,ash,'stone')
  m.box(x,.337,0,.28,.034,4.61,bronze,'gilt')
  block(x,0,1.25,5.31,.354,floor)
  for(let j=-20;j<=20;j++)n.box(x,.362,.11*j,j%5?.13:.26,.018,.024,brass,'gilt')
  for(const s of sides){
    const z=2.24*s,h=s<0?3.86:2.39
    m.box(x,(h+.32)/2,z,.16,h-.32,.16,red)
    m.box(x,h,z,1.24,.13,.18,ink)
    n.box(x-.51,(h+.6)/2,z,.023,h-.6,.023,flax)
    n.lathe(x-.51,.39,z,[[0,0],[.087,.13],[.031,.24]],bronze,'gilt',8)
    for(let i=1;i<=(h-.4)*5;i++)n.box(x,.32+i*.2,z,.18,.027,.18,brass,'gilt')
    block(x,z,1.25,.21,h+.07,.32)
  }
  desk(m,n,block,-3.64,0,3.27)
  seat(m,block,-3.64,-1.03,2.43)
}

export function lectureHall(m,n,block,lot){
  frame(m,n,block,lot)
  const {use,w,eave}=lot
  if(use==='notices'){
    // Five public notices are readable from the open colonnade. A narrow
    // bench at either end faces the street without closing the cross aisle.
    for(let j=-2;j<=2;j++){
      const x=j*w/5
      m.box(x,1.8,-2.03,2.53,1.87,.13,red)
      n.box(x,1.8,-1.95,2.39,1.74,.04,flax,'fibrePaper')
      for(let k=0;k<3;k++)n.panel('scroll',x+(k-1)*.74,1.8,-1.926,.68,1.49,0xf0dfbf,
        [.04,k/3+.024,.96,(k+1)/3-.024])
      for(const s of sides)m.box(x,1.8+s*.95,-1.99,2.68,.11,.24,ink)
    }
    for(const s of sides)seat(m,block,s*6.22,-.33,2.74)
    return
  }
  if(use==='lending'){
    for(const s of sides){
      desk(m,n,block,s*2.67,1.87,3.12)
      bookcase(m,n,block,s*2.67,floor,-2.59,2.51)
      m.box(s*4.2,1.16,0,.18,2,8.4,jade)
      block(s*4.2,0,.18,8.4,2.16,floor)
      pillar(m,block,s*4.2,0,eave,false)
      seat(m,block,s*2.67,.71,1.36)
    }
    return
  }
  if(use==='register')return gate(m,n,block)
  if(use==='gallery'){
    library(m,n,block)
    sphere(m,n,block)
    skyChart(m,n)
    for(const s of sides){
      desk(m,n,block,s*3.29,.06,3.21)
      seat(m,block,s*3.29,1,2.71)
      silkLamp(n,s*1.64,loft-.54,5.91,.86)
    }
    return
  }
  if(use==='dormitory')return beds(m,n,block)
  if(use==='sighting')return poles(m,n,block)
  const study=use==='reading',rods=use==='reckoning'
  for(const s of sides){
    const x=s*w/3
    if(study)bookcase(m,n,block,x,floor,-1.83,2.83)
    else scroll(n,x,.14-lot.d/2,2.04,1.16,1.83,s>0?0:2)
    desk(m,n,block,x,study?.14:-.64,rods?3.36:2.08,rods)
    seat(m,block,x,study?1.02:.34,rods?2.84:1.45)
    if(study)silkLamp(n,x,eave-.49,.47,1.02)
  }
}
