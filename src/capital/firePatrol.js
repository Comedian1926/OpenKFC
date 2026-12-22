import {Group} from 'three'
import {place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel,screen} from '../architecture/joinery.js'
import {table} from '../architecture/shops.js'
import {volumes} from '../architecture/sanctuary.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {facing,yawOf} from './bearing.js'
import {datum} from './relief.js'
import {coil} from './fireRoom.js'
import {firePatrolCourts,firePatrolDaylight,patrolFloor as floor} from './firePatrolPlan.js'
import {fireTower} from './firePatrolTowers.js'

const oak=0x885132,ink=0x47281b,red=0x883826,ash=0x9f9281,lime=0xd3c09f,iron=0x474441
const sides=[-1,1]

function watchDesk({m,n,block},a,b){
  // The sleeping bench sits behind the left screen. The clerk can see
  // both the street and the entrance to the equipment yard.
  for(const s of sides){
    const x=s*(a+1.36)/2,w=a-1.36
    m.box(x,.61,b,w,.9,.21,lime,'lime')
    m.box(x,1.97,b,w,1.82,.07,0xe3c388,'paper')
    screen(n,x,1.97,b+.051,w-.16,1.82,7,2)
    for(const y of [1.06,2.88])m.box(x,y,b,w,.14,.24,ink)
    block(x,b,w,.24,3.28,floor)
    silkLamp(n,s*1.63,3.41,b+.51,.95)
  }
  const y=table(m,2.42,floor,.4,2.02,.93)
  volumes(n,2.98,y,.4,3,red)
  n.box(2.03,y+.012,.4,.77,.024,.59,0xe8ce9d,'fibrePaper')
  for(let i=0;i<6;i++)n.box(1.78+.1*i,y+.026,.41,.012,.006,.4,ink)
  n.beam([1.98,y+.05,.23],[2.44,y+.05,.57],.029,.031,red,'wood',true)
  block(2.42,.4,2.02,.93,y+.28,floor)
  m.box(-2.6,.42,-.49,1.46,.52,2.44,oak)
  m.box(-2.6,.73,-.49,1.4,.1,2.35,0xbd965b,'loom')
  n.box(-2.6,.89,-1.36,.67,.22,.31,0xb9b28b,'loom')
  block(-2.6,-.49,1.46,2.44,1,floor)
  // Shift tallies hang on individual pins over the bench.
  m.box(-2.57,2.35,-b+.14,1.92,.18,.14,ink)
  for(let i=0;i<5;i++){
    const x=-3.29+i*.36
    n.box(x,2.35,-b+.26,.06,.06,.22,oak)
    n.box(x,2.1,-b+.31,.18,.56,.059,i===3?red:0xbd8a51)
    n.box(x,2.04,-b+.35,.05,.16,.025,ink)
  }
}

function ladderStore({m,n,block}){
  // Two trestles support a pair of ladders reaching clear of the ground.
  // Pegged lines and long iron hooks occupy the opposite bay.
  for(const z of [-1.17,1.17]){
    for(const s of sides)m.box(-2.52+s*.65,.75,z,.12,1.18,.14,ink)
    for(const y of [.54,1.27])m.box(-2.52,y,z,1.5,.13,.17,oak)
  }
  for(const y of [.665,1.395]){
    for(const s of sides)m.box(-2.52+s*.43,y,0,.117,.12,3.3,0xb98146)
    for(let i=-4;i<=4;i++)m.box(-2.52,y,i*.348,.86,.08,.079,oak)
  }
  block(-2.52,0,1.51,3.3,1.46,floor)
  for(const x of [1.72,3.21])m.box(x,1.23,.18,.13,2.14,.19,ink)
  for(const y of [.41,1.56,2.28])m.box(2.46,y,.18,1.84,.12,.22,oak)
  for(const x of [1.93,2.47,3.01]){
    n.face(0,0,.26)
    coil(n,x,2.29,.21,1.02,4,.039)
    n.face(0)
    m.box(x,1.48,-.05,.067,2.62,.07,oak)
    m.beam([x,2.79,-.05],[x+.16,2.92,-.05],.053,.061,iron,'iron')
    m.beam([x+.16,2.92,-.05],[x+.22,2.69,-.05],.051,.06,iron,'iron',true)
  }
  block(2.48,.19,1.86,.81,2.93,floor)
}

function carts({m,n,block}){
  for(const x of [-1.91,1.91]){
    m.box(x,.75,-.37,1.96,.13,.14,ink)
    m.box(x,.93,-.37,1.37,.14,2.38,oak)
    for(const s of sides){
      const u=x+s*.84
      const hub=[u,.75,-.37],pt=i=>[u,.75+.553*Math.sin(i*Math.PI/10),-.37+.553*Math.cos(i*Math.PI/10)]
      for(let i=0;i<20;i++){
        m.beam(pt(i),pt(i+1),.107,.088,ink)
        if(i%2===0)n.beam(hub,pt(i),.05,.05,oak)
      }
      m.box(x+s*.49,.8,.48,.13,.13,3.82,oak)
      m.box(x+s*.49,.48,1.49,.11,.64,.12,ink)
      const z=-.37+s*.566
      m.lathe(x,1,z,[[.44,0],[.535,.91],[.489,.91],[.455,.76],[0,.76]],0x986341,'wood',16)
      for(const h of [.14,.74])m.lathe(x,1+h,z,[[.46+h*.1,0],[.465+h*.1,.048]],iron,'iron',16)
      n.lathe(x,1.763,z,[[.455,0],[0,0]],0x5b827f,'glaze',16)
      block(x+s*.49,1.98,.13,.84,.865,floor)
    }
    block(x,-.37,1.96,2.38,1.91,floor)
  }
}

function station(ctx,lot){
  const {m,n,far,block}=ctx,{use,w,d,eave:h,through}=lot,a=w/2,b=d/2
  const cart=use==='cart',duty=use==='duty'
  for(const s of sides){
    m.box(s*a,h/2,0,.19,h,d,lime,'lime')
    m.box(s*a,.41,0,.25,.6,d,ash,'stone')
    block(s*a,0,.25,d,h)
    m.box(0,h-.31,s*b,w+.48,.46,.29,ink)
    block(0,s*b,w,.29,h,h-.54)
    for(const u of cart?[a]:[a,duty?1.36:1.26]){
      const x=u*s
      m.box(x,h-.3,0,.23,.34,d+1.23,oak)
      for(const t of sides){
        m.box(x,h/2,t*b,.24,h,.26,red)
        m.box(x,.32,t*b,.36,.32,.36,ash,'stone')
        block(x,t*b,.3,.3,h)
        n.face(t>0?0:2)
        corbel(n,t*x,h-.2,b,false,false)
        n.face(0)
      }
    }
    // Keep the centre of the through shed open at skyline distance.
    const half=cart?.27:(a-lot.width/2)/2
    far.box(s*(a-half),h/2,0,2*half,h,d,oak)
  }
  if(!through){
    m.box(0,h/2,-b,w,h,.18,lime,'lime')
    block(0,-b,w,.18,h)
    far.box(0,h/2,-b,w,h,.18,oak)
  }
  if(duty)watchDesk(ctx,a,b)
  else if(cart)carts(ctx)
  else ladderStore(ctx)
  const roof={eave:h,hw:a+.81,hd:b+.86,rise:cart?1.84:duty?1.64:1.19,
    hip:through?.24:.53,wing:through?.18:.37,tint:through?0x747a76:0x606e75}
  for(const out of [m,far])tiledRoof(out,2*roof.hw,2*roof.hd,roof.rise,
    out===m?'slate':'house',h,0,null,false,0,0,false,0,roof)
  block(0,0,roof.hw*2,roof.hd*2,h+roof.rise+.22,h-.41,roof)
}

export function firePatrolKit(art,lot){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const {w,d,stairs,name,use}=lot,block=(...args)=>contacts.push(args)
  m.box(0,0,0,w+.5,.32,d+.5,ash,'stone')
  block(0,0,w+.5,d+.5,floor,-.16)
  const ctx={m,n,far,block}
  if(stairs)fireTower(ctx,lot)
  else station(ctx,lot)
  if(use!=='tools'){
    const label={bell:'望火樓',drum:'更鼓樓',cart:'水車庫',duty:'軍巡鋪'}[use]
    const y=stairs?3.11:lot.eave-.49,z=d/2+.21
    if(stairs)for(const s of sides)m.box(s*.79,y,z-.17,.12,.14,.32,oak)
    m.box(0,y,z,2.29,.62,.18,ink)
    n.panel('plaque',0,y,z+.093,2.13,.52,0xffffff,art.label(label,stairs?'vermilion':'blue'))
  }
  return {main:m.finish(name),fine:n.finish(name+'·近景'),shell:far.finish(name+'·远景'),contacts}
}

// Compile all wall returns in one local frame. Keep the long runs out
// of the per-building draw list, including in the skyline silhouette.
function yardWalls(art,court,main,shell,solid){
  const m=meshWriter(art),far=meshWriter(art)
  const {x:cx,z:cz}=court.lots[0]
  for(const [x,z,a,b] of court.walls){
    const len=Math.hypot(a-x,b-z),u=(x+a)/2,v=(z+b)/2,h=datum(u,v)
    for(const out of [m,far]){
      out.face(x===a?1:0,u-cx,v-cz)
      out.box(0,h+.93,0,len,2,.29,lime,'lime')
    }
    m.box(0,h+.16,0,len,.62,.39,ash,'stone')
    const bays=Math.ceil(len/4.5)
    for(let i=0;i<=bays;i++)m.box((len-.18)*(i/bays-.5),h+.96,0,.18,1.92,.37,ink)
    for(const s of sides)m.beam([0,h+1.9,s*.29],[0,h+2.09,0],len+.12,.11,0x697173,'tiles',true)
    solid.push({x:u,z:v,w:x===a?.2:len/2,d:x===a?len/2:.2,h:2.14,min:0})
  }
  place(main,m.finish(court.id+'/walls'),cx,0,cz)
  place(shell,far.finish(court.id+'/walls/far'),cx,0,cz)
}

// Call after dressMarketPorches has replayed the archived lettering UVs.
// Pass the same brick slot as academyQuarter. Capture roof and lamp marks
// once from the placed groups, before the first distance switch.
export function buildFirePatrol(scene,art,low,solid,fixtures){
  const kits=new Map(),capture=fixtures?.collect(solid,scene)
  const groups=firePatrolCourts.map(court=>{
    const {id,name,lots}=court
    const main=new Group(),fine=new Group(),shell=new Group()
    main.name=name
    main.userData={id,lots:lots.map(l=>l.id)}
    fine.name=name+'·近景'
    shell.name=name+'·远景'
    for(const lot of lots){
      const {x,z,use,id}=lot,[c,s]=facing(lot),y=datum(x,z)
      if(!kits.has(use))kits.set(use,firePatrolKit(art,lot))
      const kit=kits.get(use)
      for(const [group,part,suffix] of [[main,kit.main,''],[fine,kit.fine,'/detail'],[shell,kit.shell,'/far']]){
        place(group,part.clone(),x,y,z,yawOf(lot)).name=id+suffix
      }
      for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
        const a=x+c*u+s*v,b=z-s*u+c*v
        solid.push({x:a,z:b,w:(s?d:w)/2,d:(s?w:d)/2,h,min,shift:y-datum(a,b),roof:roof&&{...roof,side:!!s}})
      }
    }
    yardWalls(art,court,main,shell,solid)
    fine.traverse(o=>{if(o.isMesh){o.layers.set(1);o.castShadow=false}})
    shell.traverse(o=>{if(o.isMesh)o.castShadow=false})
    main.visible=fine.visible=shell.visible=false
    scene.add(main,fine,shell)
    const x=lots.reduce((a,l)=>a+l.x,0)/lots.length,z=lots.reduce((a,l)=>a+l.z,0)/lots.length
    const radius=Math.max(...lots.map(l=>Math.hypot(l.x-x,l.z-z)+Math.hypot(l.w,l.d)/2))
    return {main,fine,shell,x,z,radius}
  })
  if(fixtures){
    capture()
    firePatrolDaylight(fixtures)
  }
  return (p,zoom=1)=>{
    const scale=Math.max(.85,Math.min(zoom,2))
    for(const {main,fine,shell,x,z,radius} of groups){
      const d=Math.hypot(p.x-x,p.z-z,(p.y??0)-5)-radius
      main.visible=d<(low?76:116)*scale+(main.visible?8:0)
      fine.visible=main.visible&&d<(low?35:54)*scale+(fine.visible?6:0)
      shell.visible=!main.visible&&d<(low?470:730)*scale+Math.max(0,(p.y??0)-30)
    }
  }
}
