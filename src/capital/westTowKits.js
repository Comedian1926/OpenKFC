import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {screen,corbel,rafterEnds} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {westTowWork} from './westTowWork.js'
import {stairX} from './westTowPlan.js'

const elm=0x935938,oak=0x522f24,lacquer=0x833824,lime=0xd6c6ab
const granite=0x887e70,paper=0xe5cfa3,green=0x42615c
const hands=[-1,1],base=.14,rise=3.2

// A stair outside the gable shares the main eave, but has no outer
// enclosure. Inside stairs have a plaster cheek and a full end wall.
function flight(m,n,block,lot,i){
  const a=lot.w/2,b=lot.d/2,y=base+rise*i,hand=i===1?1:-1
  const x=stairX(lot,i),outside=lot.outside&&i===1
  const r=.95
  function slab(l,h,p,q){
    m.box((l+h)/2,y-.108,(p+q)/2,h-l,.216,q-p,elm)
    block((l+h)/2,(p+q)/2,h-l,q-p,y,y-.216)
  }
  slab(-a,a,-b,-2.4)
  slab(-a,a,2.4,b)
  slab(-a,x-r,-2.4,2.4)
  slab(x+r,a,-2.4,2.4)
  for(const s of hands){
    const u=x+s*r
    if(outside&&s===1){
      m.beam([u,y-rise+1.09,2.4],[u,y+1.09,-2.4],.118,.115,oak)
      for(let j=0;j<=8;j++)m.box(u,y-rise+j*.4+.54,2.4-.6*j,.094,1.08,.094,elm)
      // Outer balusters prevent a side entry onto the high treads.
      block(u,0,.11,4.8,y+1.15,y-rise)
    }else{
      m.box(u,y-rise/2,0,.128,rise,4.8,lime,'lime')
      m.box(u,y+.94,0,.13,.12,4.8,oak)
      for(let j=0;j<=10;j++)n.box(u,y+.47,j*.48-2.4,.075,.94,.075,elm)
      block(u,0,.13,4.8,y+1,y-rise)
    }
  }
  m.box(x,y+.94,hand*2.4,2*r,.115,.134,oak)
  for(let j=-2;j<=2;j++)m.box(x+j*.4,y+.47,hand*2.4,.086,.94,.086,elm)
  block(x,hand*2.4,2*r,.14,y+1,y)
  for(let j=0;j<16;j++){
    const z=hand*(2.25-j*.3),h=.2*(j+1)
    m.box(x,y-rise+h/2,z,2*r,h,.3,elm)
    n.box(x,y-rise+h-.026,z+hand*.12,2*r,.052,.06,oak)
    block(x,z,2*r,.3,y-rise+h,y-rise)
  }
}

function balustrade(m,n,block,w,z,y){
  m.box(0,y-.13,z,w+.44,.31,.37,lacquer)
  m.box(0,y+.92,z,w,.124,.16,oak)
  m.box(0,y+.23,z,w,.1,.13,elm)
  const count=Math.ceil(w/.44)
  for(let j=0;j<count;j++){
    const x=w*((j+.5)/count-.5)
    n.box(x,y+.47,z,.079,.94,.08,elm)
    if(j%3===1)n.box(x,y+.93,z,.114,.22,.118,green)
  }
  block(0,z,w,.25,y+1,y-.29)
}

function frame(m,n,far,block,lot){
  const {w,d,h,levels,open,outside,width,over,wing,use}=lot
  const a=w/2,b=d/2,high=levels>1,post=width/2+.14
  const beam=high?2.96:h-.5,posts=[-a,-post,post,a]
  if(high)posts.push(-(post+a)/2,(post+a)/2)
  m.box(0,-.09,0,w+.46,.46,d+.46,granite,'stone')
  block(0,0,w+.46,d+.46,base)
  for(const u of posts)m.box(u,h-.27,0,.196,.31,d+.94,oak)
  for(const s of hands){
    const z=s*b
    if(!open&&!(outside&&s===1)){
      for(const out of [m,far])out.box(s*a,h/2,0,.18,h,d,lime,'lime')
      m.box(s*a,.43,0,.25,.57,d,granite,'stone')
      block(s*a,0,.24,d,h)
    }
    if(high&&(open||outside&&s===1)){
      m.face(s===1?1:3)
      n.face(s===1?1:3)
      for(let i=1;i<levels;i++){
        const y=base+i*rise
        balustrade(m,n,(u,v,w,d,...rest)=>block(s*v,-s*u,d,w,...rest),d,a,y)
      }
      m.face(0)
      n.face(0)
    }
    m.box(0,h-.31,z,w+.42,.42,.36,high?green:oak)
    far.box(0,h-.31,z,w+.42,.42,.36,oak)
    block(0,z,w,.36,high?3.23:h,beam)
    n.face(s===1?0:2)
    rafterEnds(n,w,b,h,over,wing,high)
    for(const u of posts){
      m.box(u,h/2,z,.28,h,.28,high?lacquer:elm)
      n.box(s*u,.27,b,.39,.26,.39,granite,'stone')
      block(u,z,.28,.28,h)
      if(high||use==='meal'||use==='sling')corbel(n,s*u,h-.18,b-.17,high,false)
      if(open||high||Math.abs(u)===post)far.box(u,h/2,z,.25,h,.25,elm)
    }
    if(!open)for(const k of hands){
      const span=a-post,u=k*(a+post)/2
      if(outside&&k===1)continue
      const shop=s===1&&k===-1&&['mat','meal','clogs','case','canopy'].includes(use)
      const sill=shop?.71:use==='parcel'?1.32:.97
      m.box(u,(sill+base)/2,z,span,sill-base,.16,lime,'lime')
      m.box(u,sill,z,span,.11,shop?.46:.24,oak)
      block(u,z,span,shop?.45:.22,shop?sill+.06:beam,base)
      far.box(u,(shop?sill:beam)/2,z,span,shop?sill:beam,.18,lime,'lime')
      if(shop){
        // A propped shutter above the low selling board.
        m.beam([u,beam,z],[u,beam-.31,z+.64],span-.31,.086,elm,'wood',true)
        for(const j of hands){
          const v=u+j*(span/2-.26)
          n.beam([v,beam-.96,z],[v,beam-.33,z+.58],.067,.065,oak)
        }
      }else{
        m.box(u,(sill+beam)/2,z,span,beam-sill,.076,paper,'paper')
        screen(n,s*u,(sill+beam)/2,b+.072,span-.2,beam-sill,high?9:5,high?2:1)
      }
    }
    for(let i=1;i<levels;i++){
      const y=base+rise*i
      n.face(0)
      balustrade(m,n,block,w,z,y)
      n.face(s===1?0:2)
      far.box(0,y+.1,z,w+.33,.66,.4,lacquer)
      if(use==='parcel'||i===2){
        const u=use==='parcel'?-.17*a:.24*a,span=w*.53
        m.box(u,y+1.91,z,span,1.87,.076,paper,'paper')
        screen(n,s*u,y+1.91,b+.073,span,1.87,14,2)
        block(u,z,span,.17,y+2.85,y+.97)
        far.box(u,y+1.61,z,span,2.33,.11,paper,'lime')
      }
    }
    if(s===1&&(high||use==='meal'||use==='rest'))silkLamp(n,-post,beam+.23,b+.36,.77)
    n.face(0)
    m.box(0,0,s*(b+.48),width,.14,.5,granite,'stone')
    block(0,s*(b+.48),width,.5,.07,-.07)
  }
  for(let i=1;i<levels;i++)flight(m,n,block,lot,i)
}

// A single matte material on the skyline. Four pitches meet at the
// same raised corners as the near version. Preserve the gap under the lintel.
function distantRoof(m,{hw,hd,eave,rise,hip,wing,tint,sweep=0}){
  const half=hw-hd*hip,peak=eave+rise+sweep
  for(const side of [0,2]){
    m.face(side)
    const tip=[half,peak,0],end=[hw,eave+wing,hd],back=[hw,eave+wing,-hd]
    for(const s of hands){
      const left=s<0?[-hw,eave+wing,hd]:[0,eave,hd]
      const right=s<0?[0,eave,hd]:end
      m.quad('stone',tint,left,right,s<0?[0,eave+rise,0]:tip,s<0?[-half,peak,0]:[0,eave+rise,0])
    }
    m.quad('stone',hip?tint:lime,end,back,tip,tip)
  }
  m.face(0)
  m.box(0,peak,0,half*2+.19,.21,.25,0x686766,'stone')
}

function finish(writer,name){
  const group=writer.finish(name),slots=new Map()
  for(const mesh of group.children){
    const {windBind,drop}=mesh.geometry.attributes
    if(windBind||drop)continue
    if(!slots.has(mesh.material))slots.set(mesh.material,[])
    slots.get(mesh.material).push(mesh)
  }
  for(const [first,...rest] of slots.values())if(rest.length){
    first.geometry=mergeGeometries([first,...rest].map(p=>p.geometry))
    group.remove(...rest)
  }
  return group
}

export function westTowKit(art,lot){
  const {use,name,w,d,h,rise,over,hip,wing,levels}=lot,high=levels>1
  const m=meshWriter(art),n=meshWriter(art),contacts=[]
  const far=meshWriter({...art,wood:art.stone,lime:art.stone})
  function block(...part){contacts.push(part)}
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing,
    tint:high?0x536667:lot.open?0x887862:0x6b7475}
  if(!hip)Object.assign(roof,{gable:use==='canopy'?'loft':'round',lined:true,local:true})
  else if(high)roof.sweep=levels===3?.26:.14
  tiledRoof(m,2*roof.hw,2*roof.hd,rise,high?'slate':'house',h,0,null,false,0,0,false,0,roof,over)
  block(0,0,w+2*over,d+2*over,h+rise,h-.5,roof)
  distantRoof(far,roof)
  if(levels===3){
    const lip={hw:w/2+.86,hd:d/2+.86,collar:[w/2,d/2],rise:.43,eave:6.1,wing:.16,tint:0x687477}
    tiledRoof(m,w+1.72,d+1.72,lip.rise,'house',lip.eave,0,[w,d],false,0,0,false,0,lip)
    block(0,0,w+1.72,d+1.72,6.53,5.86,lip)
    for(const s of hands)far.box(0,6.26,s*(d/2+.33),w+1.72,.26,1.06,lip.tint,'stone')
  }
  frame(m,n,far,block,lot)
  westTowWork(m,n,block,lot)
  return {body:finish(m,name),detail:finish(n,name+'·细作'),shell:finish(far,name+'·远檐'),contacts}
}
