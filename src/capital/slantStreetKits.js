import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {meshWriter} from '../architecture/mesh.js'
import {screen,corbel,rafterEnds} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {tiledRoof} from '../architecture/roof.js'
import {slantTrades} from './slantStreetTrades.js'

const oak=0x542e21,elm=0x905830,red=0x913923,stone=0x978c7c,lime=0xd9c9ac
const paper=0xe3cca1,jade=0x396860,both=[-1,1]

// A full 16 risers, with a 1.7 m turning landing at each end. At the
// listening house the second flight runs back down the opposite wall.
function flight(m,n,block,a,b,floor){
  const sign=floor===1?1:-1,x=sign*(a-1.29),y=.14+floor*3.2
  function deck(l,r,p,q){
    m.box((l+r)/2,y-.11,(p+q)/2,r-l,.22,q-p,elm)
    block((l+r)/2,(p+q)/2,r-l,q-p,y,y-.22)
  }
  deck(-a,a,-b,-2.4)
  deck(-a,a,2.4,b)
  deck(-a,x-.94,-2.4,2.4)
  deck(x+.94,a,-2.4,2.4)
  for(let i=0;i<16;i++){
    const v=sign*(2.25-i*.3),h=.2*(i+1)
    m.box(x,y-3.2+h/2,v,1.88,h,.3,elm)
    n.box(x,y-3.23+h,v+sign*.12,1.88,.06,.06,oak)
    block(x,v,1.88,.3,y-3.2+h,y-3.2)
  }
  for(const k of both){
    const u=x+k*.94
    m.box(u,y-1.6,0,.126,3.2,4.8,lime,'lime')
    m.box(u,y+.93,0,.126,.12,4.85,oak)
    for(let j=0;j<=10;j++)m.box(u,y+.45,j*.48-2.4,.078,.9,.078,elm)
    block(u,0,.13,4.8,y+1,y-3.2)
  }
  m.box(x,y+.93,sign*2.4,1.88,.12,.126,oak)
  for(let j=-2;j<=2;j++)n.box(x+j*.34,y+.45,sign*2.4,.074,.9,.074,elm)
  block(x,sign*2.4,1.88,.13,y+1,y)
}

// Keep wind-bound lamps separate. Several timber and far-shell layers
// share one material and can also share a draw on the fallback renderer.
function finish(writer,name){
  const group=writer.finish(name),slots=new Map()
  for(const mesh of group.children){
    const {windBind,drop}=mesh.geometry.attributes
    if(windBind||drop)continue
    if(!slots.has(mesh.material))slots.set(mesh.material,[])
    slots.get(mesh.material).push(mesh)
  }
  for(const [first,...rest] of slots.values())if(rest.length){
    first.geometry=mergeGeometries([first,...rest].map(m=>m.geometry))
    group.remove(...rest)
  }
  return group
}

export function slantStreetKit(art,lot){
  const {name,use,w,d,h,over,rise,wing,hip,front,bays,width,levels}=lot
  const a=w/2,b=d/2,pitch=w/bays,high=levels>1,shed=front==='shed'
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter({...art,wood:art.stone,drip:art.stone,lime:art.stone})
  const contacts=[],block=(...part)=>contacts.push(part)
  const roof={hw:a+over,hd:b+over,eave:h,rise,wing,hip,tint:high?0x54686a:shed?0x86796c:0x727979}
  if(!hip)Object.assign(roof,{gable:use==='paint'||use==='plane'?'loft':'round',lined:true,local:true})
  else if(high)roof.sweep=levels===3?.37:.2
  tiledRoof(m,w+2*over,d+2*over,rise,high?'slate':'house',h,0,null,false,0,0,false,0,roof,over)
  tiledRoof(far,w+2*over,d+2*over,rise,'house',h,0,null,false,0,0,false,0,{...roof,gable:null,hip:hip||.04})
  block(0,0,w+2*over,d+2*over,h+rise,h-.46,roof)
  m.box(0,-.08,0,w+.46,.44,d+.46,stone,'stone')
  block(0,0,w+.46,d+.46,.14)
  const beam=high?3.12:h-.41
  for(let i=0;i<=bays;i++)m.box(i*pitch-a,h-.24,0,.21,.31,d+.86,oak)
  for(const k of both){
    const z=k*b
    n.face(k===1?0:2)
    if(shed){
      // Knee braces take the roof load at the open ends of each bay.
      for(let i=0;i<=bays;i++){
        const u=i*pitch-a
        m.beam([u,h-.97,z],[u,h-.33,z-k*.78],.117,.135,oak)
      }
    }else{
      for(const out of [m,far])out.box(k*a,h/2,0,.19,h,d,lime,'lime')
      m.box(k*a,.42,0,.25,.56,d,stone,'stone')
      block(k*a,0,.25,d,h)
    }
    for(let i=0;i<=bays;i++){
      const u=i*pitch-a
      for(const out of [m,far])out.box(u,h/2,z,.28,h,.28,high?red:elm)
      block(u,z,.28,.28,h)
      n.box(k*u,.28,b,.38,.28,.38,stone,'stone')
      if(high||use==='qin')corbel(n,k*u,h-.18,b-.21,high,false)
    }
    rafterEnds(n,w,b,h,over,wing,high)
    for(const out of [m,far])out.box(0,h-.25,z,w+.38,.39,.37,high?jade:oak)
    block(0,z,w,.38,h,h-.46)
    for(let j=1;j<levels;j++){
      const y=.14+j*3.2
      for(const out of [m,far]){
        out.box(0,y-.09,z,w+.42,.37,.44,red)
        out.box(0,y+.91,z,w,.117,.16,oak)
      }
      for(let i=0;i<bays*6;i++)m.box((i+.5)*pitch/6-a,y+.44,z,.073,.91,.08,elm)
      block(0,z,w,.42,y+1,y-.28)
      if(use==='paper'||use==='paint'){
        for(let i=0;i<bays;i++){
          const u=(i+.5)*pitch-a
          if(i===Math.floor(bays/2))continue
          m.box(u,y+1.87,z,pitch-.23,1.82,.07,paper,'paper')
          screen(n,k*u,y+1.87,b+.065,pitch-.28,1.81,6,1)
          block(u,z,pitch,.15,y+2.78,y+.94)
        }
      }
    }
    if(!shed)for(let i=0;i<bays;i++){
      const u=(i+.5)*pitch-a
      if(Math.abs(u)<.01)continue
      const shutter=k>0&&front==='stall'&&u<0
      const sill=shutter?.89:use==='cure'?1.55:1.06
      for(const out of [m,far])out.box(u,sill/2,z,pitch-.23,sill,.16,lime,'lime')
      m.box(u,sill,z,pitch-.16,.12,shutter?.62:.25,oak)
      block(u,z,pitch-.22,shutter?.62:.23,sill+.06)
      if(shutter){
        // Lifted counter hatch with two short timber stays.
        m.beam([u,beam-.05,b],[u,beam-.27,b+.61],pitch-.27,.082,elm,'wood',true)
        for(const t of both){
          const x=u+t*(pitch/2-.22)
          n.beam([x,beam-.93,b],[x,beam-.27,b+.55],.058,.058,oak)
        }
      }else{
        m.box(u,(sill+beam)/2,z,pitch-.25,beam-sill,.077,paper,'paper')
        screen(n,k*u,(sill+beam)/2,b+.069,pitch-.28,beam-sill,6,use==='qin'?2:1)
        far.box(u,(sill+beam)/2,z,pitch-.25,beam-sill,.1,paper)
        block(u,z,pitch-.24,.14,beam,sill)
      }
    }
    if(use==='tea'||use==='sound'){
      // Project the gallery lip under the open rail with short outriggers.
      for(let j=1;j<levels;j++){
        const y=.14+j*3.2
        m.box(0,y-.07,k*(b+.43),w+.46,.135,.5,elm)
        block(0,k*(b+.43),w+.46,.5,y,y-.14)
        for(let i=0;i<=bays;i++){
          const u=i*pitch-a
          m.beam([u,y-.7,z],[u,y-.14,k*(b+.59)],.17,.17,oak)
        }
      }
    }
    if(k>0&&(high||front==='stall'))silkLamp(n,pitch/2,beam+.13,b+.35,.69)
    n.face(0)
    m.box(0,.002,k*(b+.47),width,.136,.48,stone,'stone')
    block(0,k*(b+.47),width,.48,.07,-.066)
  }
  for(let i=1;i<levels;i++)flight(m,n,block,a,b,i)
  slantTrades(m,n,block,lot)
  return {body:finish(m,name),detail:finish(n,name+'·细部'),shell:finish(far,name+'·远檐'),contacts}
}
