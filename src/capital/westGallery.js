import {Box3,Group} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {distanceGate,deferHiddenTransforms} from './fixedLayout.js'
import {courtOffset} from './scale.js'
import {westGalleryCourts} from './westGalleryPlan.js'
import {furnish} from './westGalleryFittings.js'

const sides=[-1,1],red=0x913424,dark=0x59271f,jade=0x385c55,stone=0x978875,gold=0xc79c54

// Local +Z is the public face. Rotate the roof writer's four local faces
// about the same origin as the ground contacts, without splitting batches.
function frame(m,n,obstacle,low,item){
  const {x,z,side}=item,c=[1,0,-1,0][side],s=[0,1,0,-1][side]
  const face=(i=0)=>m.face((side+i)%4,x,z)
  face()
  n.face(side,x,z)
  function block(u,v,w,d,h,min=0,shape=null){
    obstacle(x+c*u+s*v,z-s*u+c*v,s?d:w,s?w:d,h,min,shape&&{...shape,side:!!s})
  }
  return {m,n,face,block,low,...item}
}

function wall({m,n,block,span:w}){
  m.box(0,.22,0,w,.45,.65,stone,'stone')
  m.box(0,1.39,0,w,1.91,.42,0x983f2c,'lime')
  m.box(0,2.36,0,w,.16,.58,dark)
  for(let i=0,count=Math.ceil(w/6);i<count;i++){
    const u=w*((i+.5)/count-.5)
    m.box(u,1.39,0,.24,1.92,.53,0x773124)
    n.box(u,.48,0,.39,.22,.61,0xb2a28c,'stone')
  }
  for(const s of sides){
    const x=s*w/2,z=s*.43
    m.quad('tiles',0x6a7b70,[-x,2.43,z],[x,2.43,z],[x,2.72,0],[-x,2.72,0],[0,0,w/1.1,.61])
    m.quad('stone',jade,[x,2.43,z],[x,2.43,-z],[x,2.72,0],[x,2.72,0])
    m.box(0,2.396,z*.9,w,.084,.1,0x687269,'stone')
  }
  m.box(0,2.72,0,w+.08,.138,.17,0x827b6b,'stone')
  block(0,0,w,.65,2.79)
}

function roof({m,n,face,block,low,span,depth,kind},eave,rise,wing,hip){
  const hw=span/2,hd=depth/2,turn=kind==='turn',long=kind==='gallery'
  const tint=long?0x687773:turn?0x58746b:0x62817c
  const shape={hw,hd,eave,rise,wing,hip,tint,cap:.18}
  tiledRoof({...m,face},span,depth,rise,'house',eave,0,null,false,0,0,false,0,{...shape,local:!low})
  block(0,0,span,depth,eave+rise,eave-.68,shape)
  // Follow the hip samples of tiledRoof, including its lifted corners.
  const end=hw-hd*hip,rows=low?2:4
  for(const a of sides)for(const b of sides){
    const p=t=>[a*(hw-t*(hw-end)),eave+rise*t*(.53+.47*t)+wing*(1-t)**2+.038,b*hd*(1-t)]
    for(let j=0;j<rows;j++)m.beam(p(j/rows),p((j+1)/rows),.137,.112,0x758379,'stone')
  }
  if(turn){
    m.lathe(0,eave+rise,0,[[.24,0],[.22,.14],[.122,.19],[.154,.36],[0,.68]],gold,'gilt',8)
  }else for(const s of sides){
    const x=s*end,y=eave+rise
    m.beam([x-s*.37,y+.1,0],[x+s*.23,y+.32,0],.235,.165,0x798479,'stone',true)
    if(!long)n.beam([x+s*.18,y+.25,0],[x+s*.24,y+.63,0],.18,.14,gold,'gilt',true)
  }
}

function post({m,n,block,low},u,v,h,r){
  const foot=r*2.9
  m.box(u,.12,v,foot,.24,foot,stone,'stone')
  m.lathe(u,.23,v,[[r*1.24,0],[r*1.24,.09],[r,.16],[r*.91,h-.53]],red,'wood',low?6:10)
  m.box(u,h-.47,v,r*2.46,.29,r*2.56,dark)
  m.box(u,h-.24,v,r*4.31,.19,r*3.87,jade)
  n.box(u,h-.12,v,r*2.1,.16,r*7.1,red)
  if(!low){
    n.box(u,h-.352,v,r*3.95,.057,r*3.32,gold,'gilt')
    n.lathe(u,.39,v,[[r*1.04,0],[r*1.04,.061]],gold,'gilt',10)
  }
  block(u,v,foot,foot,h)
}

// Walkable post grid. A taller, open square roof covers the junction
// between the lower gallery roofs at each turn.
function frameRoof(ctx,a,b,bays,h,r){
  const {m,n,face,block,low,kind,span,depth}=ctx
  for(let i=0;i<=bays;i++){
    const u=a*(2*i/bays-1)
    m.box(u,h-.16,0,.19,.25,depth-.34,dark)
    for(const s of sides)post(ctx,u,s*b,h,r)
  }
  for(const s of sides){
    m.box(0,h-.39,s*b,2*a+.35,.39,.228,jade)
    m.box(0,h-.09,s*b,2*a+.56,.22,.36,red)
    if(!low||kind!=='gallery'){
      face(s===1?0:2)
      m.panel('beamPaint',0,h-.397,b+.117,2*a,.256,0xe9c592,[0,0,bays,1])
      face()
    }
    if(kind==='turn'||kind==='hall')m.box(s*a,h-.394,0,.24,.383,2*b,dark)
    if(!low)n.box(0,h-.586,s*b,2*a+.16,.055,.252,gold,'gilt')
  }
  // Close the roof space above the lintels, also visible from the floor.
  m.box(0,h-.015,0,span-.83,.253,depth-.8,0x62352a)
  block(0,0,2*a+.35,2*b+.32,h,h-.63)
}

function gate(ctx){
  const {m,n,block,low}=ctx
  frameRoof(ctx,2.44,1.36,1,4.96,.228)
  for(const s of sides){
    // Cheeks meet the returning wall. The leaves fold against the piers,
    // with the brass straps and studs on the face seen from the saddle.
    m.box(s*3.035,1.97,0,1.13,3.94,.59,red,'lime')
    m.box(s*3.035,.26,0,1.13,.52,.76,stone,'stone')
    m.box(s*3.035,4.18,0,1.13,.56,.67,jade)
    block(s*3.035,0,1.13,.76,4.46)
    const x=s*2.29
    m.box(x,2.17,0,.17,4.19,2.37,0x832517)
    block(x,0,.21,2.37,4.27)
    for(let i=0;i<=4;i++){
      const y=.32+.92*i
      m.box(x,y,0,.205,.099,2.39,dark)
      if(!low)for(let j=-2;j<=2;j++)n.box(x-s*.112,y,j*.432,.065,.077,.082,gold,'gilt')
    }
    m.box(s*2.82,4.55,0,.91,.54,2.99,dark)
    for(const t of sides){
      m.beam([s*2.44,3.49,t*1.36],[s*1.51,4.44,t*1.36],.174,.196,red)
      n.box(s*2.44,4.73,t*1.71,.85,.19,.51,jade)
    }
  }
  roof(ctx,4.96,1.75,.48,.64)
}

// The sheltered bench faces the open yard. Leave the opposite row of
// columns unfilled for the approaches from the gate and the work rooms.
function benches({m,n,block,span,bays,side,x,low}){
  const pitch=(span-1.4)/bays,s=side&&x!==-247?-1:1
  for(let i=0;i<bays;i++){
    if(i%3===1)continue
    const u=(i+.5-bays/2)*pitch,v=s*1.29
    m.box(u,.45,v,pitch-.29,.116,.415,dark)
    m.box(u,.927,s*1.39,pitch-.24,.082,.108,red)
    for(const t of sides){
      m.box(u+t*(pitch/2-.42),.203,v,.124,.405,.294,red)
      if(!low)n.box(u+t*pitch*.26,.698,s*1.39,.079,.399,.09,jade)
    }
    block(u,v,pitch-.29,.415,.97)
  }
}

function range(ctx){
  const {m,n,block,kind,span,depth,bays,use}=ctx
  if(kind==='gallery'){
    frameRoof(ctx,span/2-.7,1.36,bays,3.78,.143)
    benches(ctx)
    roof(ctx,3.78,1,.21,.44)
  }else if(kind==='turn'){
    frameRoof(ctx,1.98,1.98,1,5.55,.194)
    roof(ctx,5.55,2.04,.62,1)
  }else{
    const a=span/2-.94,b=depth/2-1,h=use==='fans'?5.95:use==='drums'?5.36:4.98
    frameRoof(ctx,a,b,bays,h,.19)
    roof(ctx,h,use==='fans'?2.93:2.23,.56,use==='register'?.89:.53)
    // Leave the centre clear through both facades of the drum house.
    for(const s of sides){
      m.box(s*a,(h-.28)/2,0,.183,h-.28,2*b,0xe0caa2,'lime')
      block(s*a,0,.19,2*b,h)
      const w=a-(use==='drums'?a/bays:0),x=s*(a-w/2)
      m.box(x,(h-.28)/2,-b,w,h-.28,.18,0xcdb591,'lime')
      block(x,-b,w,.18,h)
      // Open lattice above a solid sill at the ends of the front row.
      if(use==='cases'&&s<0)continue // entry from the transverse gallery
      const u=s*(a-a/bays),bay=2*a/bays
      m.box(u,.49,b,bay,.98,.19,red)
      for(const y of [1,3.24,h-.81])m.box(u,y,b,bay,.124,.236,dark)
      for(let i=1;i<10;i++)(i%3?n:m).box(u+bay*(i/10-.5),2.12,b,.053,2.19,.076,jade)
      block(u,b,bay,.24,h)
    }
    furnish(ctx)
  }
}

// Paving uses the same world phase as the adjacent palace runs, with all
// courtyard geometry owned here rather than in the palace archive.
export function buildWestGallery(scene,court,obstacle,low=false){
  const root=new Group(),entries=[]
  root.name='皇城西廊'
  scene.add(root)
  function attach(mesh,radius){
    mesh.traverse(o=>o.layers.set(1))
    entries.push({mesh,radius,bounds:new Box3().setFromObject(mesh)})
    mesh.visible=false
    root.add(mesh)
  }
  for(const {name,items,paths} of westGalleryCourts){
    const m=meshWriter(court.library),n=meshWriter(court.library),floor=meshWriter(court)
    for(const item of items){
      const ctx=frame(m,n,obstacle,low,item)
      if(item.kind==='wall')wall(ctx)
      else if(item.kind==='gate')gate(ctx)
      else if(item.kind==='rank')furnish(ctx)
      else range(ctx)
    }
    for(const [x,z,w,d] of paths){
      const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,y=.016
      floor.quad('road',0xffffff,[l,y,b],[r,y,b],[r,y,a],[l,y,a],
        [l/3.4,(b-courtOffset)/3.4,r/3.4,(a-courtOffset)/3.4])
    }
    const body=m.finish(name),paving=floor.finish(name+'·甬道')
    for(const mesh of paving.children)mesh.castShadow=false
    body.add(...paving.children)
    attach(body,low?184:292)
    attach(n.finish(name+'·细作'),low?47:82)
  }
  deferHiddenTransforms(root)
  const update=distanceGate(entries,6,true)
  return (p,zoom=1)=>update(p,Math.min(zoom,1.75))
}
