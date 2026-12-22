import {courtKit,frameEnd} from '../gpu/courtPatina.js'
import * as T from 'three'
import {place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {screen} from '../architecture/joinery.js'
import {tiledRoof} from '../architecture/roof.js'
import {table,hanging,teaService} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {gateOutline} from './yardHorizon.js'
import profiles from './portals.json' with {type:'json'}
import {households,householdWalls,householdRooms} from './householdPlan.js'
import {householdRangePrototypes} from './householdRangePlan.js'
import {householdRangeKit} from './householdRange.js'
import {datum} from './relief.js'
import {northWards,northWardTypes,northWardWalls} from './northWardPlan.js'
import {northWardKit} from './northWardRooms.js'
import {serviceKit} from './workyardKits.js'
import {wardCourtKit,wardDoorsteps} from './wardCourt.js'
import {wardCourts,wardCourtWalls,wardCourtTypes} from './wardCourtPlan.js'

const sides=[-1,1],ash=0x998878,lime=0xcfbd99,elm=0x875439,oak=0x492c21,umber=0x783929
const base=.16,floor=3.56
function bed(m,block,x,y,z){
  m.box(x,y+.27,z,2.69,.54,1.58,elm)
  m.box(x,y+.62,z,2.64,.16,1.55,0x516b6b,'loom')
  m.box(x-.9,y+.8,z,.45,.21,1.03,0xb29574,'loom')
  block(x,z,2.69,1.58,y+.91,y)
}
function sleepingLoft(m,n,block,a,b){
  // Straight flight against the back wall. The stair opening, floor and
  // landing share their extents, including the full width of the turn.
  function panel(x1,x2,z1,z2){
    const x=(x1+x2)/2,z=(z1+z2)/2
    m.box(x,floor-.115,z,x2-x1,.23,z2-z1,elm)
    block(x,z,x2-x1,z2-z1,floor,floor-.23)
  }
  panel(-a,a,-1.26,b)
  panel(-a,-4.8,-b,-1.26)
  panel(.64,a,-b,-1.26)
  for(let i=0;i<17;i++){
    const u=-4.8+(i+.5)*.32,top=base+(i+1)*.2
    m.box(u,top/2,-2.46,.32,top,2.22,elm)
    n.box(u,top-.041,-2.46,.352,.082,2.26,oak)
    block(u,-2.46,.32,2.22,top)
  }
  m.beam([-4.8,1.16,-1.37],[.64,4.56,-1.37],.12,.12,elm)
  for(let j=0;j<9;j++)m.box(-4.64+.64*j,.75+.4*j,-1.37,.09,.97,.09,oak)
  for(const [u,v,w] of [[-2.08,-1.29,5.52],[0,b-.1,2*a]]){
    for(const y of [.15,.91])m.box(u,floor+y,v,w,.12,.14,oak)
    const k=Math.ceil(w/.47)
    for(let i=0;i<=k;i++)n.box(u+w*(i/k-.5),floor+.5,v,.061,.84,.072,elm)
    block(u,v,w,.16,floor+1,floor)
  }
  for(const s of sides){
    bed(m,block,s*6.27,floor,.05)
    m.box(s*4.43,floor+1.45,.94,.16,2.9,2.55,lime,'lime')
    block(s*4.43,.94,.16,2.55,floor+2.9,floor)
    silkLamp(n,s*4.92,floor-.22,b-.1,1.06)
  }
  m.box(0,floor-.23,b,2*a+.48,.39,.33,umber)
}
function workshop(m,n,block){
  for(const s of sides){
    const x=2.42*s
    for(const t of sides){
      m.box(x+t*1.07,1.3,-.46,.14,2.44,.23,elm)
      m.beam([x+t*1.07,.24,1.28],[x+t*1.07,2.13,-.46],.097,.13,oak)
    }
    for(const y of [1.12,2.42])m.box(x,y,-.46,2.38,.13,.16,oak)
    hanging(n,x,2.37,-.36,1.8,1.32,s>0?1:3,.038)
    m.box(x,.71,.77,2.31,.15,1.09,elm)
    for(let i=-3;i<=3;i++)n.beam([x+i*.24,1.17,-.36],[x+i*.24,.83,1.12],.04,.052,0xc3ab83)
    block(x,.34,2.32,1.97,2.52)
  }
}
export function roomKit(art,lot){
  const m=meshWriter(art),n=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const {use,w,d,h,bays,name}=lot,a=w/2,b=d/2,pitch=w/bays
  const loft=use==='loft',range=use==='range',loom=use==='loom',timber=loft?umber:elm
  m.box(0,.066,0,w+.54,.188,d+.54,ash,'stone')
  block(0,0,w+.54,d+.54,base)
  function wall(x,z,w,d,y=base,top=h-.2){
    m.box(x,(y+top)/2,z,w,top-y,d,lime,'lime')
    m.box(x,y+.28,z,w+.034,.56,d+.034,ash,'stone')
    block(x,z,w,d,top,y)
  }
  wall(0,-b,w,.21)
  for(const s of sides){
    if(!range)wall(s*a,0,.2,d)
    for(const v of [-b,0,b]){
      m.box(s*a,h/2,v,.25,h,.25,timber)
      block(s*a,v,.25,.25,h)
    }
    m.box(0,h-.32,s*b,w+.64,.37,.36,oak)
    m.box(s*a,h-.32,0,.32,.36,d+.63,oak)
    if(!range)for(const y of loft?[1.94,5.21]:[1.92]){
      n.face(s===1?1:3)
      n.box(0,y,a+.14,2.37,1.37,.112,oak)
      n.box(0,y,a+.2,2.09,1.16,.045,0xb99872,'paper')
      screen(n,0,y,a+.24,2.06,1.15,6,0)
      n.face(0)
    }
  }
  for(let i=1;i<bays;i++){
    const x=-a+i*pitch
    for(const z of range?[-b]:[-b,b]){
      m.box(x,h/2,z,.23,h,.23,timber)
      block(x,z,.23,.23,h)
      n.box(x,h-.41,z,.49,.24,.83,elm)
    }
    m.box(x,h-.23,0,.19,.28,d+.85,oak)
  }
  const limits=frameEnd(m)
  if(range){
    m.box(-1.87,.68,-.91,2.38,1.04,1.74,ash,'stone')
    m.box(-1.87,.58,.005,1.02,.58,.16,0x35291e)
    n.lathe(-1.87,1.19,-.91,[[.32,0],[.75,.22],[.73,.28],[.58,.106],[0,.1]],0x473d32,'gilt',18)
    block(-1.87,-.87,2.38,1.83,1.47)
    table(m,1.96,base,-.73,1.9,1.13)
    block(1.96,-.73,1.9,1.13,1)
  }else{
    const front=b-(loft?1.41:.79)
    for(const y of loft?[base,floor]:[base]){
      const top=y===base&&loft?floor-.23:h-.28
      m.box(0,top-.21,front,w,.42,.26,oak)
      block(0,front,w,.26,top,top-.42)
      for(let j=0;j<bays;j++){
        if(j===(bays-1)/2||loom&&j===2)continue
        const x=-a+(j+.5)*pitch
        m.box(x,y+.51,front,pitch,1.02,.19,timber)
        m.box(x,(y+top+.6)/2,front,pitch,top-y-1.42,.095,0xd1b68b,'paper')
        block(x,front,pitch,.2,top,y)
        screen(n,x,(y+top+.6)/2,front+.084,pitch-.23,top-y-1.42,8,loft?2:0)
        for(const v of [y+1,y+1.33,top-.57])m.box(x,v,front+.078,pitch,.088,.12,oak)
      }
    }
    if(loom)workshop(m,n,block)
    else{
      if(loft)sleepingLoft(m,n,block,a,b)
      else{
        wall(-2.21,-1.23,.17,4.7)
        bed(m,block,-4.57,base,-2.38)
        hanging(n,-2.24,2.67,1.17,1.38,1.42,0,.055)
      }
      const x=loft?5.04:3.65,top=table(m,x,base,.21,2.44,1.14,true)
      teaService(n,x,top,.21)
      block(x,.21,2.44,1.14,top+.2)
      for(const s of sides){
        m.box(x,.39,.21+s*1.03,2.03,.46,.37,elm)
        block(x,.21+s*1.03,2.03,.37,.62)
      }
    }
  }
  const form={hw:a+.84,hd:b+.82,eave:h,hip:loft?.52:loom?0:.23,rise:loft?2.86:range?1.19:loom?1.66:2.07,
    gable:loom?"brick":null,local:loom,wing:loft?.67:loom?0:.24,tint:loft?0x697777:range?0x868175:0x767674}
  tiledRoof(m,form.hw*2,form.hd*2,form.rise,range?'house':'slate',h,0,null,false,0,0,false,0,form,.84)
  block(0,0,2*form.hw,2*form.hd,h+form.rise,h-.43,form)
  return courtKit({body:m.finish(name),detail:n.finish(name+'·细部'),contacts},h,limits)
}

// Compact each gate kit only when a threshold changes. The six geometry
// sets are the same Blender parts already loaded by streamed courtyards.
function gatewayBatches(scene,art,gates){
  const group=new T.Group(),batches=new Map()
  group.name='两坊院门'
  scene.add(group)
  const entries=households.map(({gx,gz,side,variant})=>{
    const matrix=new T.Matrix4().makeRotationY(side*Math.PI/2).setPosition(gx,0,gz)
    for(const level of ['near','far']){
      const key=level+variant
      if(batches.has(key))continue
      const asset=gates?.[key]??gateOutline(art,variant)
      const parts=asset.children.map(o=>{
        const inst=new T.InstancedMesh(o.geometry,gates?.[key]?art[o.name]:o.material,households.length)
        inst.name=key+'·'+o.name
        inst.count=0
        inst.castShadow=o.castShadow
        inst.receiveShadow=true
        group.add(inst)
        return inst
      })
      batches.set(key,parts)
    }
    return {gx,gz,variant,matrix,level:''}
  })
  return (p,zoom=1)=>{
    let dirty=false
    for(const item of entries){
      const d2=(item.gx-p.x)**2+(item.gz-p.z)**2+p.y**2
      const close=35*Math.min(zoom,1.5)+(item.level==='near'?5:0)
      const far=435*Math.min(zoom,1.5)+Math.max(0,p.y-32)*3.38+(item.level?14:0)
      const level=d2<close**2?'near':d2<far**2?'far':''
      if(item.level!==level){dirty=true;item.level=level}
    }
    if(!dirty)return
    for(const inst of group.children)inst.count=0
    for(const {level,variant,matrix} of entries)if(level){
      for(const inst of batches.get(level+variant))inst.setMatrixAt(inst.count++,matrix)
    }
    for(const inst of group.children){
      inst.visible=!!inst.count
      if(inst.visible){
        inst.instanceMatrix.needsUpdate=true
        inst.computeBoundingSphere()
      }
    }
  }
}

// Share heavy joinery within a lane. The regular grid splits neighbouring
// houses across the x=±330 boundary, baking the same screen into many buffers.
// Keep local room ids, tile coverage, layer selection and all wind attributes.
function laneCopy(template,sector){
  const copy=template.clone()
  for(const mesh of copy.children){
    if(mesh.geometry.index.count>=300&&!mesh.geometry.userData.farIndex)
      mesh.userData.sharedCell=sector
  }
  return copy
}

export function buildHouseholds(scene,root,props,art,obstacle,gates){
  const kits=new Map(),steps=new Map(),walls=new Map()
  function buildRoom(lot,court){
    const {x,z,side,use,id}=lot,yaw=side*Math.PI/2
    const sector=court??'li/'+Math.sign(x)+'/'+(z>0?'south':z<-255?'north':'middle')
    const y=court?datum(x,z):0
    const key=householdRangePrototypes[id]??use
    if(!kits.has(key)){
      const make=northWardTypes[use]?northWardKit:wardCourtTypes[use]?wardCourtKit:roomKit
      kits.set(key,key===use?make(art,lot):householdRangeKit(art,lot))
    }
    const {body,detail,contacts}=kits.get(key)
    place(root,laneCopy(body,sector),x,y,z,yaw).name=id
    const near=place(props,laneCopy(detail,sector),x,y,z,yaw)
    if(court)near.name=id+'/detail'
    // The carriage passage already sits at tread height on both sides.
    let volumes=contacts
    if(court&&use!=='receiving'){
      if(!steps.has(use))steps.set(use,wardDoorsteps(art,lot))
      const step=steps.get(use)
      place(root,step.body.clone(),x,y,z,yaw).name=id+'/step'
      volumes=contacts.concat(step.contacts)
    }
    const c=Math.round(Math.cos(yaw)),s=Math.round(Math.sin(yaw))
    for(const [u,v,w,d,h,min=0,roof] of volumes){
      const a=x+c*u+s*v,b=z-s*u+c*v
      // Contacts are relative to the ground under their own centres.
      // Keep both ends of the stairs on the same datum as the floor.
      const lift=court?y-datum(a,b):0
      obstacle(a,b,s?d:w,s?w:d,h+lift,min+lift,roof&&{...roof,side:roof.cross?!s:!!s})
    }
  }
  for(const lot of householdRooms)buildRoom(lot)
  for(const court of wardCourts)for(const lot of court.lots)buildRoom(lot,court.id)
  const rack=serviceKit(art,0,true)
  for(const court of northWards){
    for(const lot of court.lots)buildRoom(lot,court.id)
    for(const {x,z,side,id} of court.racks){
      place(props,laneCopy(rack,court.id),x,datum(x,z),z,side*Math.PI/2).name=id
      obstacle(x,z,side%2?1.56:2.92,side%2?2.92:1.56,2.96)
    }
  }
  function buildWall(line,buried=0){
    const [x,z,a,b]=line
    const len=+Math.hypot(x-a,z-b).toFixed(3)
    const key=len+'/'+buried
    if(!walls.has(key)){
      const m=meshWriter(art)
      m.box(0,1.06,0,len,2.12,.32,lime,'lime')
      m.box(0,.26-buried/2,0,len,.52+buried,.46,ash,'stone')
      m.box(0,2.08,0,len,.15,.43,oak)
      const bays=Math.ceil(len/5)
      for(let i=0;i<=bays;i++)m.box(len*(i/bays-.5),1.06,0,.19,2.12,.43,elm)
      tiledRoof(m,len+.18,.78,.3,'house',2.15)
      walls.set(key,m.finish('坊墙'))
    }
    const u=(x+a)/2,v=(z+b)/2
    const wall=place(root,walls.get(key).clone(),u,buried?datum(u,v):0,v,x===a?Math.PI/2:0)
    if(line.id)wall.name=line.id
    obstacle(u,v,x===a?.46:len+.18,x===a?len+.18:.46,2.45)
  }
  for(const line of householdWalls)buildWall(line)
  for(const line of wardCourtWalls)buildWall(line,.08)
  for(const line of northWardWalls)buildWall(line,.08)
  for(const {gx,gz,variant,side} of households){
    const f=profiles[variant]
    obstacle(gx,gz,2*(f.hd+.12),2*(f.hw+.21),f.eave+f.rise+.15,f.eave-.58,{...f,side:true})
    for(const t of sides)obstacle(gx+(side===1?-.31:.31),gz+t*1.59,1.322,.55,f.eave-.42)
  }
  return gatewayBatches(scene,art,gates)
}
