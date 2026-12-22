import {lectureLots,lectureWalls} from './lecturePlan.js'
import {lectureHall} from './lectureHall.js'
import {physicLots,physicWalls} from './physicPlan.js'
import {physicHall} from './physicHall.js'
import {musterLots,musterWalls} from './musterPlan.js'
import {muster,barracks,archery} from './muster.js'
import {altar} from './altar.js'
import {datum} from './relief.js'
import {eastGateLots,eastGateWalls} from './eastGatePlan.js'
import {college} from './college.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel,screen} from '../architecture/joinery.js'
import {offering,volumes} from '../architecture/sanctuary.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table,teaService} from '../architecture/shops.js'
import {place} from '../craft.js'
import {wingShell} from './wingRooms.js'
import {precinctLots,precinctWalls} from './precinctPlan.js'

const red=0x873a28,pine=0x395851,ink=0x49261d,elm=0x865437,lime=0xd5c5a5
const stone=0x9d9080,bronze=0x71603c,patina=0x4c5944
const sides=[-1,1]

function bellCourt(m,n,block,h){
  // Four pairs of pillars and two crossing beams support a hollow bell.
  // Its striker hangs independently, leaving a full circuit on the dais.
  m.box(0,.096,0,10.48,.21,10.48,stone,'stone')
  block(0,0,10.48,10.48,.201)
  for(const s of sides){
    m.box(s*1.93,h-.46,0,.31,.6,10.74,ink)
    m.box(0,h-.87,s*.56,4.41,.38,.38,red)
    m.box(s*.29,h-1.68,0,.14,1.68,.14,bronze,'gilt')
    for(const x of [-1.93,1.93]){
      m.lathe(x,.2,s*4.85,[[.381,0],[.38,.18],[.241,.37],[.19,h-.48]],red,'wood',12)
      block(x,s*4.85,.53,.53,h)
      n.beam([x,h-1.81,s*4.85],[x,h-.52,s*3.53],.2,.18,elm)
    }
    m.box(0,h-.36,s*4.85,10.76,.5,.36,pine)
    m.box(s*4.85,h-.36,0,.36,.5,10.76,pine)
    for(const t of sides){
      m.lathe(s*4.85,.2,t*4.85,[[.32,0],[.32,.27],[.225,.31],[.18,h-.52]],red,'wood',12)
      block(s*4.85,t*4.85,.54,.54,h)
      corbel(n,s*4.85,h-.18,t*4.85,true,false)
    }
  }
  const y=1.93
  m.lathe(0,y,0,[[1.16,.04],[1.39,0],[1.41,.17],[1.21,.39],[1.1,1.91],[.98,2.22],[.45,2.52],[0,2.54]],bronze,'gilt',32)
  for(const [r,a] of [[1.39,.14],[1.19,.61],[1.15,1.31],[1.1,1.97]])
    m.lathe(0,y+a,0,[[r,0],[r+.04,.05],[r,.092]],patina,'gilt',32)
  for(let j=0;j<16;j++){
    const a=Math.PI*j/8
    n.beam([1.19*Math.cos(a),2.48,1.19*Math.sin(a)],[1.07*Math.cos(a),3.94,1.07*Math.sin(a)],.061,.055,patina,'gilt')
  }
  block(0,0,2.8,2.8,4.52,y)
  m.beam([1.56,2.47,0],[4.21,2.47,0],.39,.4,elm,'wood',true)
  for(const x of [1.93,3.83]){
    m.box(x,(h+2.2)/2,0,.055,h-2.55,.055,ink)
    m.box(x,2.47,0,.112,.428,.428,bronze,'gilt')
  }
  m.box(3,h-.3,0,3.79,.44,.27,ink)
  block(2.9,0,2.66,.41,h,2.27)
}

function gate(m,n,block,w,h){
  const gap=2.22
  for(const s of sides){
    const u=s*(w/2+gap)/2,l=w/2-gap
    m.box(u,1.75,0,l,3.5,2.91,lime,'lime')
    m.box(u,.39,0,l+.06,.78,3.01,stone,'stone')
    block(u,0,l,3.01,h)
    m.box(s*(gap-.12),1.63,.08,.21,3.26,3.27,red)
    block(s*(gap-.12),0,.24,3.28,3.53)
    for(const t of sides){
      for(const x of [s*gap,s*w/2]){
        m.box(x,h/2,t*1.71,.29,h,.29,red)
        n.box(x,.28,t*1.71,.44,.56,.44,stone,'stone')
        block(x,t*1.71,.36,.36,h)
      }
      m.box(u,1.86,t*1.47,l-.53,1.57,.11,ink)
      for(let j=-2;j<=2;j++)n.box(u+j*(l-.51)/6,1.86,t*1.56,.065,1.57,.08,elm)
    }
    m.box(0,h-.49,s*1.71,w+.62,.64,.41,pine)
    m.box(0,3.39,s*1.71,4.7,.29,.37,ink)
    silkLamp(n,s*(gap+.63),h-.48,2.29,1.26)
  }
  m.box(0,(h+3.49)/2,0,w,h-3.49,3.5,red)
  block(0,0,w,3.76,h,3.24)
}

function racks(m,n,block,u,v,base,width,arms){
  for(const s of sides)m.box(u+s*width/2,base+1.24,v,.132,2.48,.7,ink)
  const count=Math.floor(width/.85)
  if(arms){
    for(const y of [.25,1.8])m.box(u,base+y,v,width,.145,.38,elm)
    for(let i=0;i<count;i++){
      const x=u+width*((i+.5)/count-.5)
      m.box(x,base+1.4,v+.18,.078,2.54,.078,elm)
      n.lathe(x,base+2.67,v+.18,[[.067,0],[.13,.154],[0,.58]],0x57564c,'gilt',6)
    }
  }else for(let j=0;j<4;j++){
    const y=base+.17+j*.659
    m.box(u,y,v,width,.08,.73,elm)
    for(let i=0;i<count;i++)volumes(n,u+width*((i+.5)/count-.5),y+.041,v,2+(j+i)%3,j%2?red:pine)
  }
  block(u,v,width+.14,.79,base+(arms?3.25:2.51),base)
}

function annex(m,n,block,lot,h){
  const {w,d,bays,use}=lot,half=w/2,front=d/2,pitch=w/bays,base=.54
  const drill=use==='drill',arms=use==='arms'||drill,reading=use==='sutra'||use==='records'
  if(drill){
    m.box(0,.086,0,w+.57,.18,d+.57,stone,'stone')
    block(0,0,w+.57,d+.57,.176)
    m.box(0,h/2,-front,w,h,.21,lime,'lime')
    block(0,-front,w,.21,h)
    for(const s of sides){
      racks(m,n,block,s*4.71,-front+.82,.176,4.41,true)
      for(const v of [-front,0,front]){
        m.box(s*half,h/2,v,.34,h,.34,elm)
        block(s*half,v,.34,.34,h)
      }
      for(let j=0;j<3;j++){
        const x=s*(pitch/2+j*pitch)
        m.box(x,h/2,front,.26,h,.26,red)
        block(x,front,.26,.26,h)
        m.box(x,h-.25,0,.22,.35,d+1.52,ink)
      }
    }
    m.box(0,h-.35,front,w+.62,.44,.34,ink)
    return
  }
  m.box(0,.26,0,w+.71,.56,d+.71,stone,'stone')
  wingShell(m,block,lot,h,red,lime)
  m.box(0,h-.22,0,w+.32,.44,d+.3,ink)
  m.box(0,h-.59,front,w+.45,.48,.32,pine)
  for(let i=0;i<=bays;i++){
    const x=i*pitch-half
    m.box(x,h/2+.24,front,.25,h-.49,.26,red)
    m.box(x,h-.55,front,.49,.36,.63,elm)
    if(i===bays||i===(bays-1)/2)continue
    const u=x+pitch/2
    m.box(u,2.29,front-.84,pitch-.34,1.98,.067,0xd3b88d,'paper')
    screen(n,u,2.29,front-.8,pitch-.32,1.99,6,1)
  }
  for(const s of sides){
    const x=s*half*.55
    if(arms||reading)racks(m,n,block,x,-front+.84,base,half-1.79,arms)
    if(arms)continue
    const top=table(m,x,base,-.14,2.51,.976,true)
    block(x,-.14,2.51,.976,top+.24,base)
    if(use==='lamp')offering(n,x,top,-.14)
    else if(use==='tea')teaService(n,x,top,-.14)
    else if(use==='sample'){
      const v=-front+1.04,l=half-1.22
      m.box(x,1.07,v,l,1.06,1.38,elm)
      block(x,v,l,1.24,1.62,base)
      for(const t of sides){
        m.box(x,1.71,v+t*.64,l,.31,.09,ink)
        m.box(x+t*(l-.09)/2,1.71,v,.09,.31,1.24,ink)
        n.lathe(x+t*.53,top,-.14,[[.17,0],[.24,.25],[.24,.28],[0,.28]],t===1?pine:elm,'wood',10)
      }
      m.box(x,1.65,v,l-.16,.13,1.21,0xcba765,'stone')
    }else volumes(n,x,top,-.14,3,s>0?red:pine)
    if(!reading)silkLamp(n,x,h-.58,.71,.92)
  }
}

export function buildPrecinctCourts(root,props,materials,obstacle){
  buildCourts(root,props,materials,obstacle,precinctLots,precinctWalls)
  buildCourts(root,props,materials,obstacle,eastGateLots,eastGateWalls,true)
  buildCourts(root,props,materials,obstacle,musterLots,musterWalls,true)
  archery(root,props,materials,obstacle)
  buildCourts(root,props,materials,obstacle,physicLots,physicWalls,true,physicHall)
  buildCourts(root,props,materials,obstacle,lectureLots,lectureWalls,true,lectureHall)
}

function buildCourts(root,props,materials,obstacle,lots,walls,graded=false,custom){
  for(const lot of lots){
    const {name,side,x,z,w,d,use}=lot
    const m=meshWriter(materials),n=meshWriter(materials)
    const yaw=side*Math.PI/2,c=Math.round(Math.cos(yaw)),s=Math.round(Math.sin(yaw))
    const y=graded?datum(x,z):0
    const block=(a,b,width,depth,h,min=0,roof)=>{
      const u=x+c*a+s*b,v=z-s*a+c*b,lift=graded?y-datum(u,v):0
      obstacle(u,v,s?depth:width,s?width:depth,h+lift,min?min+lift:0,roof)
    }
    const special=custom??(use==='altar'?altar:use==='muster'?muster:use==='barracks'?barracks:null)
    if(special){
      special(m,n,block,lot)
      place(root,m.finish(name),x,y,z,yaw)
      place(props,n.finish(name+'·近景'),x,y,z,yaw)
      continue
    }
    const bell=use==='bell',portal=use==='gate',library=use==='sutra'
    const lecture=use==='lecture',study=use==='study',tally=use==='tally'
    const h=bell?6.82:portal?4.52:library?5.31:lecture?6.22:tally?5.41:4.33
    if(bell)bellCourt(m,n,block,h)
    else if(portal)gate(m,n,block,w,h)
    else if(lecture||study||tally)college(m,n,block,lot,h)
    else annex(m,n,block,lot,h)
    const form={hw:w/2+1.05,hd:d/2+1.05,hip:bell?1:library?.66:.48,
      eave:h,rise:bell?4.81:portal?1.93:library?3.02:2.14,side:!!s,
      wing:bell?1.1:portal?.71:library?.91:.52,tint:bell?0x717e72:0x697174}
    if(lecture)Object.assign(form,{hip:.76,wing:1.17,rise:4.31,crown:true,tint:0x667e79})
    if(tally||study)Object.assign(form,{hip:0,gable:tally?'loft':'round',wing:0,rise:tally?2.77:1.81,tint:tally?0x867d72:0x737974})
    tiledRoof(m,2*form.hw,2*form.hd,form.rise,bell?'spire':library||lecture?'jade':'slate',h,0,null,false,0,0,false,0,form)
    block(0,0,2*form.hw,2*form.hd,h+form.rise,h-.5,form)
    place(root,m.finish(name),x,y,z,yaw)
    place(props,n.finish(name+'·近景'),x,y,z,yaw)
  }
  for(const [x,z,a,b] of walls){
    const length=Math.hypot(a-x,b-z),m=meshWriter(materials)
    m.box(0,1.18,0,length,2.36,.37,lime,'lime')
    // Bury the foot of the long school walls below the street's fall.
    const embed=walls===lectureWalls?.1:0
    m.box(0,.24-embed/2,0,length,.48+embed,.51,stone,'stone')
    m.box(0,2.32,0,length,.18,.58,ink)
    const count=Math.ceil(length/5.5)
    for(let i=0;i<=count;i++)m.box(length*(i/count-.5),1.21,0,.26,2.43,.51,elm)
    tiledRoof(m,length+.25,.98,.39,'house',2.42)
    const u=(x+a)/2,v=(z+b)/2
    place(root,m.finish('院墙'),u,graded?datum(u,v):0,v,x===a?Math.PI/2:0)
    obstacle(u,v,x===a?.54:length+.25,x===a?length+.25:.54,2.81)
  }
}
