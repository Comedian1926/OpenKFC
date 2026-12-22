import {ceremonyLots} from './ceremonyPlan.js'
import {ceremonyCourt} from './ceremonyCourts.js'
import {escortOffices} from './escortPlan.js'
import {buildEscort} from './escortTowers.js'
import {ritualGalleries} from './ritualGalleries.js'
import {westCourtLots} from './westCourtPlan.js'
import {westCourt} from './westCourt.js'
import {eastLots,eastGalleries} from './easternPlan.js'
import {musicHall,skyTower} from './palaceTowers.js'
import {royalLots,gardenGalleries} from './royalGardenPlan.js'
import {gardenHall,gardenBridges} from './royalGarden.js'
import {gateTowers,gateGalleries} from './xuandePlan.js'
import {place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {split} from '../architecture/storeyLining.js'
import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {volumes} from '../architecture/sanctuary.js'
import {forecourtLots,forecourtGalleries} from './forecourtPlan.js'
import {courtOffset} from './scale.js'

const red=0x963521,ox=0x6b2c20,ink=0x40251f,cedar=0x875335
const pine=0x32554c,blue=0x3c656a,gold=0xc69a57,stone=0xb6a899,lime=0xd4be9f
const sides=[-1,1]
const stair={x:4.7,z:3.36,dx:0,dz:-1,half:1.02,steps:24,run:.28}

export function colonnade(m,n,block,w,d,base,top,bays){
  const pitch=w/bays
  for(const s of sides){
    const v=s*d/2
    m.box(0,top-.41,v,w+.52,.51,.39,pine)
    m.box(0,top-.72,v,w+.32,.115,.29,ox)
    m.box(0,top-.65,v,w+.34,.055,.42,gold,'gilt')
    n.face(s===1?0:2)
    n.panel('beamPaint',0,top-.4,d/2+.201,w,.39,0xedd9ac,[0,0,bays,1])
    n.face(0)
    for(let i=0;i<=bays;i++){
      const x=i*pitch-w/2
      m.lathe(x,base,v,[[.34,0],[.34,.16],[.27,.22],[.28,.3],[0,.3]],stone,'stone',8)
      m.lathe(x,base+.24,v,[[.203,0],[.215,.33],[.168,top-base-.61]],red,'wood',10)
      block(x,v,.49,.49,top,base)
      m.box(x,top-.75,v,.52,.35,.52,ox)
      for(let j=0;j<3;j++){
        const y=top-.55+.18*j
        m.box(x,y,v+s*(j*.14+.17),.47+.27*j,.17,.4,j===1?blue:ox)
        n.box(x,y+.085,v+s*(j*.11+.2),.18,.109,.61+.29*j,j===1?gold:pine)
      }
      if(s===1){
        if(top===7.17&&Math.abs(x)<5.56){
          // Break the transoms on both sides of the stair opening.
          m.box(x,top-.19,2.96,.29,.37,9.81,ox)
          m.box(x,top-.19,-6.24,.29,.37,3.24,ox)
        }else if(top===4.48&&Math.abs(x-stair.x)<stair.half+.15){
          for(const t of sides)m.box(x,top-.19,t*(d/2-.55),.29,.37,2.82,ox)
        }else m.box(x,top-.19,0,.29,.37,d+1.72,ox)
        for(const t of sides)n.beam([x,top-1.46,t*d/2],[x,top-.37,t*(d/2-1.19)],.155,.18,cedar)
      }
    }
  }
  for(const s of sides){
    m.box(s*w/2,top-.475,0,.41,.61,d,pine)
    for(const z of [-d/6,d/6]){
      m.box(s*w/2,(base+top)/2,z,.32,top-base,.32,red)
      m.box(s*w/2,top-.53,z,1.66,.36,.43,ox)
      block(s*w/2,z,.34,.34,top,base)
    }
  }
}

export function platform(m,n,block,w,d,base,width,through){
  const count=Math.round(base/.18)
  m.box(0,base/2,0,w+.78,base,d+.78,0x87786c,'stone')
  m.box(0,base-.075,0,w+1,.15,d+1,stone,'stone')
  block(0,0,w+1,d+1,base)
  for(const s of sides){
    if(s<0&&!through)continue
    for(let j=1;j<count;j++){
      const v=s*(d/2+.5+(count-j-.5)*.38),h=j*.18
      m.box(0,h/2,v,width,h,.38,stone,'stone')
      n.box(0,h-.031,v+s*.18,width+.04,.062,.07,0xc6b6a6,'stone')
      block(0,v,width,.38,h)
    }
    for(const t of sides){
      const x=t*(width/2+.16)
      m.beam([x,base+.04,s*(d/2+.39)],[x,.174,s*(d/2+.5+(count-1)*.38)],.32,.21,stone,'stone')
      block(x,s*(d/2+.5+(count-1)*.19),.32,(count-1)*.38,base+.13)
    }
  }
}

function railing(m,n,block,w,d,y){
  for(const s of sides){
    for(const h of [.18,.89]){
      m.box(0,y+h,s*d/2,w,.115,.115,red)
      m.box(s*w/2,y+h,0,.115,.115,d,red)
    }
    block(0,s*d/2,w,.15,y+.96,y)
    block(s*w/2,0,.15,d,y+.96,y)
    for(let i=0;i<=36;i++){
      const f=i/36-.5,t=i%6===0?.145:.063
      n.box(w*f,y+.51,s*d/2,t,.94,t,ox)
      if(i<36)n.box(s*w/2,y+.51,d*f,t,.94,t,ox)
    }
  }
}

function watch(m,n,block){
  const y=5.52
  // The cap skirt stays outside the upper rail. It must not span the stair.
  tiledRoof(m,21.6,16.6,1.04,'jade',4.48,0,[14.8,11.4])
  for(const s of sides){
    block(s*9.1,0,3.4,16.6,y,4.22)
    block(0,s*7,14.8,2.6,y,4.22)
  }
  split(14.8,11.4,stair,(x,z,w,d)=>{
    m.box(x,y-.155,z,w,.31,d,cedar)
    block(x,z,w,d,y,y-.31)
  })
  const {x,z,half,steps,run}=stair
  for(let j=0;j<steps;j++){
    const v=z-(j+.5)*run,top=.72+.2*(j+1)
    m.box(x,(top+.72)/2,v,2*half,top-.72,run,cedar)
    n.box(x,top-.038,v+run/2,2*half+.03,.076,.06,ink)
    block(x,v,2*half,run,top)
  }
  for(const s of sides){
    const u=x+s*half
    m.beam([u,.72,z],[u,y,-z],.17,.23,ox)
    m.beam([u,1.71,z],[u,y+.97,-z],.109,.136,red)
    for(let j=0;j<=8;j++)m.box(u,1.18+j*.6,z-j*.84,.089,1.02,.089,ox)
    m.box(u,y+.42,0,.13,.84,2*z,ox)
    block(u,0,.14,2*z,y+.85,y)
  }
  m.box(x,y+.42,z,2*half,.84,.14,red)
  block(x,z,2*half,.14,y+.84,y)
  railing(m,n,block,14.58,11.18,y)
  colonnade(m,n,block,12.8,9.8,y,10.26,5)
  // Drums at the western end leave a full walk around the landing.
  for(const v of [-2.1,2.1]){
    m.box(-4.46,y+.37,v,1.45,.74,1.45,ox)
    m.lathe(-4.46,y+.74,v,[[.73,0],[.86,.49],[.73,.98]],red,'wood',16)
    m.lathe(-4.46,y+1.72,v,[[.75,0],[.75,.071],[0,.071]],0xd8b572,'loom',16)
    block(-4.46,v,1.68,1.68,y+1.79,y)
    silkLamp(n,-4.11,9.59,Math.sign(v)*5.29,1.32)
  }
}

function fittings(m,n,block,lot,base,eave){
  const {w,d,bays,use}=lot,half=w/2,depth=d/2,pitch=w/bays
  const records=use==='register',back=-depth+.34,front=depth-1.49
  const h=eave-base-.39
  function wall(u,v,a,b){
    m.box(u,base+h/2,v,a,h,b,lime,'lime')
    m.box(u,base+.28,v,a+.062,.56,b+.062,ox)
    block(u,v,a,b,eave,base)
  }
  if(records)wall(0,back,w,.21)
  for(const s of sides){
    if(!records)wall(s*(half+2.5)/2,back,half-2.5,.21)
    wall(s*(half-.25),-.59,.21,d-1.66)
    const start=records?1:3
    for(let j=start;j<bays;j+=2){
      const u=s*(j+1)*pitch/2
      wall(u,front,pitch,.14)
      m.box(u,base+h*.52,front+.094,pitch-.18,h*.54,.06,0xd5b581,'paper')
      for(let i=-3;i<=3;i++)n.box(u+i*pitch/8,base+h*.52,front+.139,.051,h*.57,.054,ox)
      for(const r of [.23,.38,.72,.81])m.box(u,base+h*r,front+.12,pitch,.081,.104,ox)
      m.box(u-s*pitch/2,base+h/2,front,.17,h,.36,red)
    }
    const u=s*(records?pitch:1.5*pitch)
    silkLamp(n,u,eave-.68,depth+.39,records?.93:1.36)
    if(records){
      const a=s*(half*.55),b=back+.62,span=half-2
      for(const t of sides)m.box(a+t*span/2,base+1.61,b,.14,3.21,.86,ink)
      for(let j=0;j<4;j++){
        const y=base+.24+j*.77
        m.box(a,y,b,span,.088,.84,cedar)
        const count=Math.floor(span/1.04)
        for(let k=0;k<count;k++)volumes(n,a+span*((k+.5)/count-.5),y+.046,b,2+(j+k)%3,pine)
      }
      block(a,b,span,.86,base+3.22,base)
      m.box(a,base+.85,0,3.26,.126,1.16,cedar)
      for(const r of sides)m.box(a+r*1.33,base+.4,0,.155,.8,1.05,ox)
      volumes(n,a,base+.916,0,3,blue)
      block(a,0,3.26,1.16,base+1.34,base)
    }else{
      // Two stepped waiting benches face the central ceremonial aisle.
      for(let i=0;i<2;i++){
        const a=s*(half*.56),v=back+1.14+i*1.88,len=half-3.91
        m.box(a,base+.49,v,len,.122,.84,cedar)
        for(let k=-1;k<=1;k++)m.box(a+k*(len/2-.32),base+.222,v,.17,.45,.76,ink)
        block(a,v,len,.84,base+.56,base)
        for(let j=0;j<4;j++)n.box(a+len*((j+.5)/4-.5),base+.568,v,len/4-.22,.042,.68,blue,'loom')
      }
      m.box(s*(half-2.21),base+2.37,back+.14,2.42,3.43,.089,red)
      n.panel('courtSilk',s*(half-2.21),base+2.37,back+.191,2.24,3.21,0xceb280)
    }
  }
}

function coveredWalk(root,props,materials,obstacle,posts,z=courtOffset-149){
  const x=(posts[0]+posts.at(-1))/2,w=Math.abs(posts[0]-posts.at(-1))
  const m=meshWriter(materials),n=meshWriter(materials)
  const profile={eave:4.01,rise:1.59,hw:w/2+.86,hd:3.01,wing:.38,hip:.78,tint:0x66766f}
  tiledRoof(m,2*profile.hw,2*profile.hd,profile.rise,'slate',profile.eave,0,null,false,0,0,false,0,profile)
  obstacle(x,z,2*profile.hw,2*profile.hd,5.6,3.36,profile)
  for(const s of sides){
    m.box(0,3.72,s*2,w+.94,.49,.33,pine)
    m.box(0,3.44,s*2,w+.84,.085,.35,gold,'gilt')
    n.face(s>0?0:2)
    n.panel('beamPaint',0,3.72,2.174,w,.35,0xe7c899,[0,0,posts.length-1,1])
    n.face(0)
    for(const [i,u] of posts.entries()){
      const a=u-x
      m.box(a,1.94,s*2,.26,3.86,.26,red)
      m.box(a,.23,s*2,.44,.46,.44,stone,'stone')
      m.box(a,3.45,s*2,.68,.32,.54,ox)
      obstacle(u,z+s*2,.44,.44,3.9)
      for(const t of sides)n.beam([a,2.76,s*2],[a+t*.71,3.48,s*2],.11,.145,cedar)
      if(s>0){
        m.box(a,3.78,0,.2,.22,5.61,red)
        if(i%4===2)silkLamp(n,a,3.62,0,.92)
      }
    }
  }
  const name=(x<0?'西':'东')+(z===courtOffset-149?'班廊':z<courtOffset-700?'苑廊':z===courtOffset-646.4?'乐廊':'阙廊')
  place(root,m.finish(name),x,0,z)
  place(props,n.finish(name+'·彩梁'),x,0,z)
}

export function buildForecourt(root,props,materials,obstacle){
  for(const [z,line] of gateGalleries)coveredWalk(root,props,materials,obstacle,line,z)
  for(const line of forecourtGalleries)coveredWalk(root,props,materials,obstacle,line)
  gardenBridges(root,props,materials,obstacle)
  buildEscort(root,props,materials,obstacle,colonnade)
  ritualGalleries(root,props,materials,obstacle,colonnade,railing)
  for(const [z,line] of [...gardenGalleries,...eastGalleries])coveredWalk(root,props,materials,obstacle,line,z+courtOffset)
  for(const lot of [...forecourtLots,...gateTowers,...royalLots,...eastLots,...westCourtLots,...escortOffices,...ceremonyLots]){
    const {x,z,w,d,side=0,bays,use,name}=lot
    const m=meshWriter(materials),n=meshWriter(materials)
    const worldZ=gateTowers.includes(lot)?z:z+courtOffset
    const c=[1,0,-1,0][side],s=[0,1,0,-1][side]
    function block(u,v,a,b,top,min=0,roof){
      obstacle(x+c*u+s*v,worldZ-s*u+c*v,s?b:a,s?a:b,top,min,s&&roof?{...roof,side:true}:roof)
    }
    if(westCourtLots.includes(lot)||ceremonyLots.includes(lot)){
      if(ceremonyLots.includes(lot))ceremonyCourt(m,n,block,lot,platform,colonnade)
      else westCourt(m,n,block,lot,platform,colonnade,railing)
      place(root,m.finish(name),x,0,worldZ,side*Math.PI/2)
      place(props,n.finish(name+'·内作'),x,0,worldZ,side*Math.PI/2)
      continue
    }
    if(use==='stars'||use==='music'){
      if(use==='stars')skyTower(m,n,block,platform,railing)
      else musicHall(m,n,block,lot,platform,colonnade)
      place(root,m.finish(name),x,0,worldZ)
      place(props,n.finish(name+'·内作'),x,0,worldZ)
      continue
    }
    if(use==='library'||use==='waterside'||use==='drum'){
      gardenHall(m,n,block,lot,platform,colonnade)
      place(root,m.finish(name),x,0,worldZ)
      place(props,n.finish(name+'·内作'),x,0,worldZ)
      continue
    }
    if(use==='que'){
      highGate(m,n,block,w,d,bays)
      place(root,m.finish(name),x,0,worldZ)
      place(props,n.finish(name+'·梁架'),x,0,worldZ)
      continue
    }
    const tower=use==='watch',records=use==='register'
    const base=records?.54:.72,eave=tower?4.48:records?4.89:6.87
    platform(m,n,block,w,d,base,records?3.6:5.2,!records)
    colonnade(m,n,block,w,d,base,eave,bays)
    if(tower)watch(m,n,block)
    else fittings(m,n,block,lot,base,eave)
    const roof={eave:tower?10.26:eave,hw:tower?8.44:w/2+1.68,hd:tower?6.94:d/2+1.68,
      rise:tower?4.69:records?2.64:4.22,hip:tower?.97:records?.37:.73,
      wing:tower?1.08:records?.54:.97,tint:records?0x6b7873:0x67827e,sweep:records?.17:.36}
    tiledRoof(m,2*roof.hw,2*roof.hd,roof.rise,records?'slate':'jade',roof.eave,0,null,false,0,0,false,0,roof)
    block(0,0,2*roof.hw,2*roof.hd,roof.eave+roof.rise,roof.eave-.51,roof)
    place(root,m.finish(name),x,0,worldZ,side*Math.PI/2)
    place(props,n.finish(name+'·陈设'),x,0,worldZ,side*Math.PI/2)
  }
}

// The tower has a full transverse flight between two independent galleries.
// The roof skirt stops at the perimeter of the upper floor. No collision
// surface bridges the stairwell, even at the two end landings.
function highGate(m,n,block,w,d,bays){
  const base=1.8,floor=8.8,eave=7.17
  const f={x:-5.25,z:-3.25,dx:1,dz:0,half:1.22,run:.3,steps:35}
  platform(m,n,block,w,d,base,6.2,true)
  colonnade(m,n,block,w,d,base,eave,bays)
  m.box(0,.51,0,w+1.24,.32,d+1.24,stone,'stone')
  m.box(0,1.39,0,w+1.15,.17,d+1.15,0x8f7f6c,'stone')
  tiledRoof(m,24.32,18.38,floor-eave,'jade',eave,0,[18.4,12.5])
  for(const s of sides){
    block(s*10.68,0,2.96,18.38,floor,eave-.35)
    block(0,s*7.72,18.4,2.94,floor,eave-.35)
    // Open timber lattice behind each end bay frames the central view.
    for(const t of sides){
      const x=8.74*s,z=t*6.47
      m.box(x,base+.63,z,2.76,1.26,.18,ox)
      for(let j=-4;j<=4;j++)m.box(x+j*.297,4.64,z,.098,3.85,.1,red)
      for(const y of [3.11,5.86,6.22])m.box(x,y,z,2.77,.12,.11,pine)
      block(x,z,2.8,.19,eave-.33,base)
      silkLamp(n,s*6.29,eave-.52,t*7.43,1.84)
    }
    m.box(0,floor-.28,s*6.19,18.62,.43,.31,pine)
    m.box(s*9.16,floor-.28,0,.32,.44,12.63,ox)
  }
  split(18.4,12.5,f,(x,z,a,b)=>{
    m.box(x,floor-.185,z,a,.37,b,cedar)
    block(x,z,a,b,floor,floor-.37)
  })
  for(let i=0;i<f.steps;i++){
    const x=f.x+f.run*(i+.5),y=base+.2*(i+1)
    m.box(x,(base+y)/2,f.z,f.run,y-base,f.half*2,cedar)
    n.box(x-.13,y-.044,f.z,.061,.088,f.half*2+.05,ink)
    block(x,f.z,f.run,f.half*2,y)
  }
  for(const s of sides){
    const v=f.z+s*f.half
    m.beam([f.x,base+1.11,v],[-f.x,floor+1.11,v],.122,.146,red)
    for(let i=0;i<=f.steps;i++)m.box(f.x+f.run*i,base+.57+i*.2,v,.087,1.11,.094,ox)
    for(const h of [.16,.98])m.box(0,floor+h,v,10.61,.125,.11,red)
    for(let j=0;j<=25;j++)n.box((j-12.5)*.42,floor+.55,v,.058,.86,.074,pine)
    block(0,v,10.5,.14,floor+1.04,base)
  }
  m.box(f.x,floor+.46,f.z,.145,.92,2.43,red)
  block(f.x,f.z,.145,2.43,floor+.92,floor)
  railing(m,n,block,18.16,12.26,floor)
  colonnade(m,n,block,15.82,10.6,floor,14.56,5)
  for(const s of sides){
    const x=s*7.88
    // Keep the central bay open at eye height for the opposing gate.
    m.box(x,13.58,0,.23,1.37,3.42,ox)
    block(x,0,.25,3.42,14.27,12.89)
    for(const t of sides){
      n.face(t>0?1:3,x,0)
      n.panel('beamPaint',0,13.59,.123,3.32,.81,0xe3bc78,[0,0,2,1])
    }
    n.face(0)
    for(const t of sides)silkLamp(n,s*6.26,13.93,t*5.77,1.64)
  }
  const roof={eave:14.56,rise:5.57,hw:10.07,hd:7.19,hip:.85,wing:1.12,
    tint:0x5f8075,sweep:.43,crown:true}
  tiledRoof(m,2*roof.hw,2*roof.hd,roof.rise,'jade',roof.eave,0,null,false,0,0,false,0,roof)
  block(0,0,2*roof.hw,2*roof.hd,roof.eave+roof.rise,roof.eave-.47,roof)
}
