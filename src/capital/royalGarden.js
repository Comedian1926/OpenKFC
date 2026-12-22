import {datum} from './relief.js'
import {place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {tiledRoof} from '../architecture/roof.js'
import {volumes} from '../architecture/sanctuary.js'
import {poolBridges} from './royalGardenPlan.js'

const red=0x903823,ink=0x47291d,cedar=0x855336,pine=0x30554a,bronze=0xbf9959
const stone=0xab9d8c,ivory=0xdac7a5,sides=[-1,1]

// An open shelf bay on each side of a double-height reading room.
// The lower apron returns into a real opening in the clerestory.
function stacks(m,n,block,{w,d},floor,eave){
  const a=w/2,b=d/2,back=-b+.34
  function partition(x,z,width,depth){
    m.box(x,(floor+eave)/2,z,width,eave-floor,depth,ivory,'lime')
    m.box(x,floor+.43,z,width+.06,.86,depth+.06,ink)
    block(x,z,width,depth,eave,floor)
  }
  partition(0,back,w,.25)
  for(const s of sides){
    partition(s*(a-.27),-.75,.24,d-1.5)
    const aisle=a*.55
    for(const z of [-b*.46,b*.42]){
      partition(s*a*.42,z,.23,b*.65)
      m.box(s*a*.42,floor+3.45,z,.34,.27,b*.72,red)
    }
    const len=a-2.6
    partition(s*(a+2.6)/2,b-1.62,len,.23)
    for(const t of sides){
      const u=s*(a*.5+1.3+len*.24*t),v=b-1.47
      m.box(u,floor+2.55,v,len*.44,2.68,.14,0xc9985e,'paper')
      for(let j=-5;j<=5;j++)n.box(u+j*len*.04,floor+2.55,v+.09,.067,2.71,.06,ink)
      for(const h of [1.21,1.52,3.58,3.89])m.box(u,floor+h,v+.068,len*.45,.1,.147,ink)
    }
    for(let j=0;j<3;j++){
      const u=s*(2.93+j*(a-5.34)/2),v=back+.75,width=(a-4.1)/3
      for(const t of sides)m.box(u+width*t/2,floor+1.83,v,.17,3.66,.95,ink)
      for(let i=0;i<=5;i++){
        const y=floor+.27+i*.648
        m.box(u,y,v,width,.105,.91,cedar)
        if(i<5)for(const k of [-1,0,1])volumes(n,u+width*.27*k,y+.058,v,2+(i+j+k+3)%3,i%2?pine:0x7c3c2c)
      }
      block(u,v,width+.18,.95,floor+3.66,floor)
    }
    for(const x of [s*3.28,s*(aisle+1.08)]){
      m.box(x,floor+.94,0,2.82,.14,1.18,cedar)
      for(const t of sides)m.box(x+t*1.14,floor+.45,0,.18,.9,1.06,ink)
      block(x,0,2.82,1.18,floor+1.27,floor)
      volumes(n,x+.79,floor+1.02,0,3,pine)
    }
    silkLamp(n,s*2.11,eave-.61,b+.32,1.5)
    for(const z of [-b*.55,b*.55]){
      m.lathe(s*a*.42,floor,z,[[.3,0],[.33,.23],[.22,.42],[.19,eave+2.1-floor]],red,'wood',12)
      block(s*a*.42,z,.49,.49,eave+2.1,floor)
    }
  }
  const hw=a-1.44,hd=b-1.39
  tiledRoof(m,w+3.9,d+3.9,1.48,'jade',eave,0,[hw*2,hd*2])
  for(const s of sides){
    block(s*(a+.255),0,3.39,d+3.9,eave+1.48,eave-.4)
    block(0,s*(b+.28),2*hw,3.34,eave+1.48,eave-.4)
  }
  for(let i=0;i<4;i++){
    m.face(i);n.face(i)
    const len=2*(i%2?hd:hw),v=i%2?hw:hd,bays=Math.ceil(len/2.75)
    m.box(0,eave+1.24,v,len,2.48,.18,red)
    for(let j=0;j<bays;j++){
      const u=len*((j+.5)/bays-.5),pitch=len/bays
      m.box(u,eave+1.92,v+.12,pitch-.18,.69,.08,0xd5b27e,'paper')
      for(let k=-2;k<=2;k++)n.box(u+k*pitch*.16,eave+1.92,v+.18,.06,.7,.065,ink)
      m.box(u-pitch/2,eave+1.21,v+.16,.21,2.45,.26,red)
    }
    m.box(0,eave+2.45,v,len+.25,.32,.41,pine)
    m.box(0,eave+2.28,v+.19,len+.25,.063,.083,bronze,'gilt')
  }
  m.face(0);n.face(0)
  // Beam ceiling closes the attic above every reader without sealing the entry.
  m.box(0,eave-.18,0,w,.24,d,ink)
  block(0,0,w,d,eave+2.5,eave-.3)
  return {hw:hw+1.34,hd:hd+1.34,eave:eave+2.5,rise:4.89,hip:.78,wing:1.06,tint:0x617c74}
}

export function gardenHall(m,n,block,lot,platform,colonnade){
  const {w,d,bays,use}=lot,library=use==='library',drum=use==='drum'
  const floor=library?1.26:drum?.9:.54,eave=library?7.52:drum?5.99:4.71
  platform(m,n,block,w,d,floor,library?4.6:2.78,!library)
  colonnade(m,n,block,w,d,floor,eave,bays)
  let roof
  if(library)roof=stacks(m,n,block,lot,floor,eave)
  else{
    roof={hw:w/2+1.45,hd:d/2+1.45,eave,rise:drum?4.25:2.94,hip:drum?1:.82,
      wing:drum?1.04:.84,tint:drum?0x58776d:0x6b7e79}
    for(const s of sides){
      const x=s*(w/2-.61)
      if(drum){
        // Barrel drums hung between two standards, with an axial passage.
        const u=s*2.45
        for(const t of sides){
          m.box(u+t*1.16,2.36,0,.19,3.01,.26,red)
          m.box(u+t*1.16,1.04,0,.32,.28,2.48,ink)
          m.beam([u+t*1.16,1.13,-1.08],[u+t*1.16,2.29,0],.134,.136,cedar)
        }
        m.box(u,3.94,0,2.86,.24,.34,pine)
        m.lathe(u,1.41,0,[[.79,0],[.83,.13],[.94,.7],[.91,1.15],[.8,1.39],[0,1.39]],red,'wood',24)
        for(const y of [1.56,2.68])n.lathe(u,y,0,[[.86,0],[.86,.06]],bronze,'gilt',24)
        m.lathe(u,2.8,0,[[.8,0],[.8,.051],[0,.051]],ivory,'paper',24)
        for(const t of sides)m.box(u+t*.54,3.32,0,.058,1.06,.056,bronze)
        block(u,0,2.55,2.48,4.06,floor)
      }else{
        // Side benches are set into returning rails, leaving the middle
        // bay clear all the way down to the bridge and the far bank.
        m.box(x,floor+.46,0,.87,.14,d-.66,cedar)
        for(const v of [-1,0,1])m.box(x,floor+.22,v*(d/2-.61),.76,.44,.21,ink)
        m.box(x+s*.36,floor+1.03,0,.14,.13,d,red)
        block(x,0,.91,d-.66,floor+1.09,floor)
        for(const t of sides){
          const len=w/2-1.72,u=s*(w/2-len/2),v=t*d/2
          for(const y of [.19,.94])m.box(u,floor+y,v,len,.12,.18,red)
          const count=Math.ceil(len/.39)
          for(let i=0;i<=count;i++)n.box(u+len*(i/count-.5),floor+.56,v,.064,.72,.072,cedar)
          block(u,v,len,.18,floor+1.02,floor)
          silkLamp(n,s*w*.29,eave-.47,t*(d/2+.33),1.06)
        }
      }
    }
  }
  tiledRoof(m,roof.hw*2,roof.hd*2,roof.rise,drum?'spire':'jade',roof.eave,0,null,false,0,0,false,0,roof)
  block(0,0,2*roof.hw,2*roof.hd,roof.eave+roof.rise,roof.eave-.44,roof)
}

export function gardenBridges(root,props,materials,obstacle){
  const m=meshWriter(materials),n=meshWriter(materials)
  const contacts=[],block=(...args)=>contacts.push(args)
  const plank=.36
  for(let j=-24;j<=24;j++){
    const v=j*plank,y=.18+.72*Math.cos(j*Math.PI/48)**2
    m.box(0,y-.098,v,3.52,.196,plank-.006,j%3?cedar:0x996443)
    block(0,v,3.52,plank,y,-.44)
    for(const s of sides){
      const x=1.68*s
      if(j%4===0){
        m.box(x,(y-.06)/2,v,.202,y+2.06,.22,red)
        n.box(x,y+1.06,v,.29,.096,.31,bronze,'gilt')
      }
      if(j===24)continue
      const next=.18+.72*Math.cos((j+1)*Math.PI/48)**2
      for(const h of [.2,.97,-.22])m.beam([x,y+h,v],[x,next+h,v+plank],.16,.16,h<0?ink:red)
      n.box(x,y+.56,v,.082,.72,.082,pine)
    }
  }
  for(const s of sides)block(1.68*s,0,.22,17.52,1.96,-.49)
  const body=m.finish('后苑·曲梁池桥'),detail=n.finish('后苑·池桥勾栏')
  for(const {x,z} of poolBridges){
    place(root,body.clone(),x,0,z)
    place(props,detail.clone(),x,0,z)
    // The ground drops below water. The planks stay in the shore frame,
    // while the controller stores contact heights above the local bed.
    for(const [u,v,w,d,h,min] of contacts){
      const bed=datum(x+u,z+v)
      obstacle(x+u,z+v,w,d,h-bed,min-bed)
    }
  }
}
