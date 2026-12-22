import {meshWriter} from '../architecture/mesh.js'
import {roomAt,roomPanel} from '../lighting/rooms.js'
import {garrisonPlans} from './garrisonRoomsPlan.js'
import {garrisonStructure,deck,canopyY} from './garrisonRooms.js'

const red=0x893729,oak=0x804629,ink=0x442921,pine=0x375459
const brass=0xb98b4b,linen=0xd3b784,ash=0x877969,iron=0x696355
const signs=[-1,1]

function fittings(m,kind,x,z,w,d,top){
  const b=(u,y,v,a,h,r,col,layer)=>m.box(x+u,y,z+v,a,h,r,col,layer)
  if(kind==='bunks'){
    b(0,.38,0,w,.48,d,oak)
    b(0,.55,d/2,w,.13,.08,ink)
    for(let j=0;j<4;j++){
      const u=(j-1.5)*w/4
      b(u,.658,0,1.52,.076,2.08,linen,'reed')
      b(u,.794,-.69,.87,.196,.36,0x99693e,'loom')
      b(u,.852,.69,1.32,.314,.57,j%2?pine:0x635348,'loom')
      for(const t of signs)b(u+t*.41,.858,.69,.069,.337,.58,linen,'loom')
    }
  }else if(kind==='spears'){
    for(const s of signs){
      b(s*1.34,.92,0,.13,1.56,.15,oak)
      b(s*1.34,.205,0,.22,.13,d,ink)
    }
    for(const y of [.35,1.5])b(0,y,0,w,.15,.23,ink)
    for(let j=-4;j<=4;j++){
      const u=.305*j
      b(u,1.22,.13,.061,2.16,.061,oak)
      m.lathe(x+u,2.29,z+.13,[[.04,0],[.085,.13],[0,.44]],iron,'wood',6)
      b(u,2.13,.13,.11,.26,.11,j%2?red:pine,'loom')
    }
  }else if(kind==='target'){
    for(const s of signs){
      const u=.73*s
      b(u,1.23,-.3,.118,2.18,.112,oak)
      b(u,.21,0,.18,.14,d,ink)
      m.beam([x+u,.26,z+.65],[x+u,1.29,z-.3],.084,.084,oak)
    }
    for(const s of signs)b(0,1.49+s*.72,-.22,w,.087,.105,ink)
    for(const [j,col] of [linen,pine,linen,red].entries()){
      const side=1.37-.36*j
      b(0,1.49,-.23+.043*j,side,side,.05,col,'loom')
    }
  }else if(kind==='chest'){
    b(0,.53,0,w-.07,.78,d-.05,oak)
    b(0,top-.068,0,w,.136,d,ink)
    for(const s of signs)b(s*.84,.61,0,.105,.87,d,iron)
    b(0,.88,d/2,.19,.23,.045,brass)
  }else{
    for(const s of signs)for(const t of signs)b(s*1.34,.52,t*.35,.13,.76,.13,ink)
    b(0,.9,0,w,.12,d,oak)
    b(0,.975,0,1.24,.026,.64,linen,'paper')
    for(let i=0;i<3;i++){
      b(-1.03,.995+.07*i,.04,.61,.067,.46,i%2?red:pine,'loom')
      b(-1.03,1.002+.07*i,.04,.49,.031,.466,linen,'paper')
      b(.88+.17*i,.985,.05,.09,.05,.63,i===1?brass:ink)
    }
    for(let k=-2;k<=2;k++)b(.17*k,.993,.02,.03,.011,.45,ink)
  }
}

// Keep the same window slots as the ward light map. The drill front has no
// paper panels. Skip the centre of the through gate on both elevations.
function screens(m,{seed,arcade,skipRoom},fine){
  for(let face=0;face<4;face++){
    m.face(face)
    const z=face%2?8:5
    for(let k=0;k<3;k++){
      const room=roomAt(face%2?10:16,seed,face,0,k,arcade)
      if(!room||room.id===skipRoom)continue
      roomPanel(m,room,z+.012)
      if(!fine)continue
      const {x,y,w,h}=room
      m.face((face+2)%4)
      m.panel('wood',-x,y,-z+.205,w+.2,h+.18,ink)
      roomPanel(m,{...room,x:-x},-z+.216)
      m.box(-x,y,-z+.24,.068,h,.052,oak)
      m.box(-x,y-h/2,-z+.26,w+.19,.11,.14,oak)
      m.face(face)
      for(const s of signs){
        m.box(x,y+s*h/2,z+.045,w+.12,.08,.109,ink)
        m.box(x+s*w/2,y,z+.045,.084,h,.1,oak)
      }
      for(let j=-3;j<=3;j++)m.box(x+j*w/8,y,z+.039,.041,h,.048,oak)
      m.box(x,y+h*.21,z+.057,w,.046,.05,ink)
    }
  }
  m.face(0)
}

export function garrisonModel(materials,use,fine){
  const m=meshWriter(materials)
  function part(kind,x,z,w,d,min,h){
    const y=(min+h)/2
    if(kind==='beam'){
      if(fine)m.box(x,y,z,w,h-min,d,ink)
    }else if(kind==='lamp'){
      if(!fine)return
      const base=z>5?2:2.46
      m.box(x,(base+.48+h)/2,z,.044,h-base-.48,.044,ink)
      m.lathe(x,base,z,[[.12,0],[.2,.08],[.2,.46],[.12,.54]],0xf0a453,'lantern',8)
      for(const k of [0,.54])m.box(x,base+k,z,.29,.062,.29,oak)
    }else if(kind==='canopy'){
      // One continuous roof over the stepped collision strips.
      if(z<6)return
      const edge=(x,z,lift=0)=>[x,canopyY(z)+lift,z]
      m.beam(edge(0,4.96),edge(0,6.18),w,.15,0x555859,'tiles',true)
      m.box(0,3,6.1,w,.144,.15,ink)
      if(fine)for(let k=-20;k<=20;k++){
        const a=.4*k
        m.beam(edge(a,4.96,.086),edge(a,6.18,.086),.085,.052,0x6f7068,'tiles',true)
        m.beam(edge(a,4.96,-.08),edge(a,6.14,-.08),.09,.08,oak,'wood',true)
      }
    }else if(kind==='standard'){
      if(!fine)return
      const s=Math.sign(x)
      m.box(x,2.961,z,1.04,.067,.092,ink)
      for(const t of signs)m.box(x+t*.31,3.14,z,.038,.36,.047,oak)
      for(let i=-2;i<=2;i++){
        const drop=.44+.058*Math.abs(i)
        m.box(x+s*.148*i,2.96-drop/2,z,.15,drop,.056,i===0?brass:use==='rest'?pine:red,'loom')
      }
    }else if(kind==='screen'){
      m.box(x,y,z,w,h-min,d,oak)
      if(!fine)return
      const cross=w>d,length=Math.max(w,d)
      const trim=(t,a,b,u,v,col,layer)=>m.box(x+(cross?t:0),a,z+(cross?0:t),cross?u:v,b,cross?v:u,col,layer)
      trim(0,1.95,1.68,length-.16,.21,linen,'paper')
      const n=Math.ceil(length/.32)
      for(let k=1;k<n;k++)trim(length*(k/n-.5),1.95,1.72,.043,.24,ink)
      for(const a of [1.11,2.51,2.82])trim(0,a,.069,length,.25,ink)
    }else if(kind==='wall')m.box(x,y,z,w,h-min,d,0xc5ab88,'lime')
    else if(kind==='stone')m.box(x,y,z,w,h-min,d,ash,'stone')
    else if(kind==='post'){
      m.box(x,y,z,w,h-min,d,red)
      if(fine){
        m.box(x,.295,z,w+.052,.316,d+.054,ash,'stone')
        for(const k of [0,1,2])m.box(x,2.76+.108*k,z,w+.16*k,.108,d+.068*k,k===1?oak:ink)
      }
    }else if(kind==='leaf'){
      m.box(x,y,z,w,h-min,d,red)
      if(fine)for(const a of [.41,1.52,2.59]){
        m.box(x,a,z,.185,.117,d,iron)
        for(let k=-2;k<=2;k++)m.box(x,a,z+.32*k,.215,.063,.063,brass)
      }
    }else m.box(x,y,z,w,h-min,d,kind==='ceiling'?ink:oak)
  }
  garrisonStructure(use,part,(...args)=>{if(fine)fittings(m,...args)})
  screens(m,garrisonPlans[use],fine)
  if(fine&&use==='drill')for(const s of signs){
    m.box(s*2.5,deck+.009,2.16,1.85,.018,.19,linen,'reed')
    for(let k=0;k<5;k++)m.box(s*2.5,deck+.009,1.45-k*.77,.13,.018,.39,0x925432)
  }
  return m.finish(garrisonPlans[use].name+(fine?'':'·远'))
}

export function garrisonKits(materials,batch){
  return Object.fromEntries(Object.keys(garrisonPlans).map(use=>[use,{
    near:batch(garrisonModel(materials,use,true),3,true),
    far:batch(garrisonModel(materials,use,false),3,false)
  }]))
}
