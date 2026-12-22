import {Group} from 'three'
import {crossing,rampLevel} from './westFerry.js'
import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {scullingKit} from './boatman.js'

const signs=[-1,1],dark=0x462f25,oak=0x865235,elm=0xb07a49,pine=0x445853
const {x,z,deck,half,beam,stop}=crossing
const nose=stop+half

export function punt(art){
  const m=meshWriter(art)
  // A broad, shallow hull with twin cutwaters, plank seams, open bows
  // and side benches. Both ends must align with the fixed shore ramps.
  const stations=[-half,-3.14,-2.38,0,2.38,3.14,half]
  for(const s of signs){
    const frame=(v,f)=>{
      const stem=Math.max(0,Math.abs(v)-2.38)/(half-2.38)
      return [s*(beam-.43*(1-f)-.64*stem*stem),(1-f)*(-1.21+.43*stem),v]
    }
    for(let j=1;j<stations.length;j++){
      const a=stations[j-1],b=stations[j]
      for(let i=0;i<5;i++){
        const l=s<0?a:b,r=s<0?b:a
        m.quad('wood',[dark,dark,oak,pine,oak][i],frame(l,i/5),frame(r,i/5),frame(r,(i+1)/5),frame(l,(i+1)/5))
      }
      m.beam(frame(a,.95),frame(b,.95),.138,.164,dark)
    }
    m.box(0,-.392,s*(half-.059),2.85,.72,.13,dark)
    m.box(0,-.061,s*(half-.037),2.89,.126,.09,elm)
    for(const v of [-2.98,-2.07,-1.28,1.28,2.07,2.98]){
      m.box(s*1.888,.404,v,.113,.912,.124,dark)
      m.box(s*1.888,.878,v,.152,.072,.157,oak)
    }
    for(const v of [-2.09,2.09]){
      for(const h of [.36,.79])m.box(s*1.885,h,v,.136,.12,2.08,oak)
      m.box(s*1.652,.41,v,.47,.125,1.98,elm)
      for(const t of signs)m.box(s*1.67,.179,v+.73*t,.32,.376,.116,dark)
    }
    for(const v of [-2.9,2.9]){
      m.lathe(s*1.34,0,v,[[.12,0],[.116,.27],[.181,.34],[.159,.41],[0,.41]],dark,'wood',10)
      for(let j=0;j<4;j++)m.lathe(s*1.34,.074+j*.05,v,[[.147,0],[.157,.019],[.149,.05]],0xb49055,'reed',10)
    }
  }
  for(let i=0;i<26;i++){
    const v=half*((i+.5)/13-1),a=Math.max(0,Math.abs(v)-2.38)/(half-2.38)
    m.box(0,-.066,v,2*beam-1.28*a*a,.132,half/13-.009,i%3===0?oak:0xa26942)
  }
  // Shelter the forward side bench, leaving the horse lane overhead open.
  for(const v of [-2.78,2.78]){
    m.box(1.79,1.28,v,.11,2.56,.11,oak)
    m.beam([1.79,2.558,v],[.994,2.317,v],.072,.086,dark)
    m.beam([1.79,1.986,v],[1.33,2.402,v],.054,.062,elm)
  }
  for(let j=0;j<13;j++){
    const v=(j-6)*.462
    m.beam([1.925,2.614,v],[.99,2.33,v],.47,.053,j%3?pine:0x52665e,'loom')
  }
  return m.finish('西郊·双头渡船')
}

export function westLanding(scene,art,solid,boat){
  const dock=new Group(),arms=[]
  dock.name='西郊·南北渡埠'
  dock.position.set(x,0,z)
  scene.add(dock)
  const m=meshWriter(art)
  for(const s of signs){
    for(let i=0;i<20;i++){
      const v=s*(nose+(i+.5)*.304)
      const h=rampLevel(x,z+v)
      m.box(0,h-.073,v,3.68,.146,.298,i%4?oak:elm)
    }
    for(const t of signs){
      const u=1.76*t
      let last
      for(const d of [nose+.317,12.97,15.31,16.67]){
        const v=s*d,h=rampLevel(x,z+v),top=d>16?3.46:h+1.19
        m.lathe(u,-1.86,v,[[.164,0],[.162,top+1.86],[0,top+1.86]],dark,'wood',10)
        solid.push({x:x+u,z:z+v,w:.16,d:.16,h:top,min:-1.86})
        if(last)for(const dy of [-.25,.52,1.04]){
          m.beam([u,h+dy,v],[u,last.h+dy,last.v],.112,.115,dy<0?dark:elm)
          if(dy===.52)solid.push({x:x+u,z:z+(v+last.v)/2,w:.075,d:Math.abs(v-last.v)/2,h:h+1.09,min:-.43})
        }
        if(d>16){
          m.box(u+.29*t,3.288,v,1.086,.091,.097,oak)
          silkLamp(m,u+.697*t,3.256,v,1.18)
        }
        last={h,v}
      }
    }
    const b=meshWriter(art)
    b.box(1.76,0,0,3.48,.144,.138,oak)
    for(let j=0;j<8;j++)b.box(.19+.447*j,0,0,.124,.155,.151,0xd1ab64)
    const bar=b.finish('西郊·渡口横木')
    bar.position.set(-1.76,.74,s*(nose+.32))
    dock.add(bar)
    arms.push([bar,s])
  }
  dock.add(m.finish('西郊·落水跳板'))
  const hull=punt(art),crew=new Group()
  crew.position.set(1.56,-.77,0)
  hull.add(crew)
  const row=scullingKit(false,0x45535e)(crew)
  dock.add(hull)
  return p=>{
    dock.visible=Math.abs(p.x-x)<538&&Math.abs(p.z-z)<538
    if(!dock.visible)return
    hull.position.set(0,deck,boat.offset)
    for(const [bar,s] of arms)bar.rotation.z=boat.offset*s>stop-.001?Math.PI/2:0
    row(boat.stroke)
  }
}
