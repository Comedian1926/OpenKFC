import {Group} from 'three'
import {bake,place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {facing,yawOf} from './bearing.js'
import {datum} from './relief.js'
import {roomKit} from './households.js'
import {wardCourtKit,wardDoorsteps} from './wardCourt.js'
import {wardCourtTypes} from './wardCourtPlan.js'
import {rainbowTradeKit} from './rainbowWardKits.js'
import {rainbowWardCourts} from './rainbowWardPlan.js'

const oak=0x563327,ash=0x84796a,lime=0xd6c3a2

export function rainbowWardKit(art,lot){
  const {use,w,d,h,name,through,width}=lot
  const build=lot.half?rainbowTradeKit:wardCourtTypes[use]?wardCourtKit:roomKit
  const {body,detail,contacts}=build(art,lot)
  // Both thresholds on the new trading halls span the actual opening.
  if(lot.half){
    const m=meshWriter(art)
    for(const z of [-d/2-.55,d/2+.55]){
      m.box(0,.01,z,width,.14,.56,ash,'stone')
      contacts.push([0,z,width,.56,.08,-.06])
    }
    body.add(m.finish('踏石'))
  }else{
    const step=wardDoorsteps(art,lot)
    body.add(step.body)
    contacts.push(...step.contacts)
  }
  const roof=contacts.find(o=>o[6])[6]
  const far=meshWriter(art)
  // Keep the lane visible through the building at long range, too.
  if(through){
    for(const s of [-1,1]){
      const x=s*(w+width)/4
      if(use==='timber'){
        for(const z of [-d/2,d/2])far.box(x,h/2,z,.37,h,.37,oak)
        far.box(x,1.23,0,2.34,2.46,d-.8,oak)
      }else far.box(x,h/2,0,(w-width)/2,h,d,lime,'lime')
    }
    far.box(0,(h+2.98)/2,0,width,h-2.98,d,oak)
  }else far.box(0,h/2,0,w,h,d,lime,'lime')
  for(const s of [-1,1]){
    far.box(0,h-.29,s*d/2,w+.21,.49,.32,oak)
    if(lot.levels===2)far.box(0,3.55,s*d/2,w+.16,.41,.28,oak)
  }
  tiledRoof(far,roof.hw*2,roof.hd*2,roof.rise,'house',h,0,null,false,0,0,false,0,
    {...roof,gable:null,hip:roof.hip||.09})
  return {body,detail,shell:far.finish(name+'·远景'),contacts}
}

function walls(art,court,main,shell,solid){
  const m=meshWriter(art),far=meshWriter(art)
  for(const [x,z,a,b] of court.walls){
    const u=(x+a)/2,v=(z+b)/2,y=datum(u,v),len=Math.hypot(x-a,z-b)
    for(const out of [m,far]){
      out.face(x===a?1:0,u,v)
      out.box(0,y+.93,0,len,2.04,.32,lime,'lime')
      out.box(0,y+2,0,len+.11,.16,.48,0x626363,'stone')
    }
    m.box(0,y+.21,0,len,.57,.41,ash,'stone')
    const bays=Math.ceil(len/5)
    for(let j=0;j<=bays;j++)m.box(len*(j/bays-.5),y+1,0,.19,2,.39,oak)
    for(const s of [-1,1])m.beam([0,y+2.05,s*.32],[0,y+2.21,0],len+.14,.11,0x666760,'tiles',true)
    solid.push({x:u,z:v,w:x===a?.23:len/2,d:x===a?len/2:.23,h:2.26,min:0})
  }
  main.add(m.finish('夹巷墙'))
  shell.add(far.finish('夹巷墙·远景'))
}

export function rainbowWard(scene,art,low,solid){
  const kits=new Map()
  const groups=rainbowWardCourts.map(court=>{
    const body=new Group(),detail=new Group(),distant=new Group(),lamps=[]
    const {lots,id,name}=court
    for(const lot of lots){
      const {x,z,use}=lot,y=datum(x,z),[c,s]=facing(lot)
      if(!kits.has(use))kits.set(use,rainbowWardKit(art,lot))
      const kit=kits.get(use)
      for(const [group,part] of [[body,kit.body],[detail,kit.detail],[distant,kit.shell]]){
        place(group,part.clone(),x,y,z,yawOf(lot))
        for(const [u,h,v,size] of part.userData.lamps??[])lamps.push([x+c*u+s*v,y+h,z-s*u+c*v,size])
      }
      for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
        const a=x+c*u+s*v,b=z-s*u+c*v
        solid.push({x:a,z:b,w:(s?d:w)/2,d:(s?w:d)/2,h,min,shift:y-datum(a,b),
          roof:roof&&{...roof,side:!!s}})
      }
    }
    walls(art,court,body,distant,solid)
    // One static group per court and LOD, assembled using the city's
    // in-memory material combiner. No change to the streamed parcel cache.
    const main=bake(body,5120),fine=bake(detail,5120),shell=bake(distant,5120)
    main.name=name
    main.userData={id,lots:lots.map(l=>l.id),lamps}
    fine.name=name+'·近景'
    shell.name=name+'·远景'
    for(const mesh of fine.children){mesh.layers.set(1);mesh.castShadow=false}
    for(const mesh of shell.children)mesh.castShadow=false
    scene.add(main,fine,shell)
    const x=lots.reduce((t,l)=>t+l.x,0)/lots.length,z=lots.reduce((t,l)=>t+l.z,0)/lots.length
    const radius=Math.max(...lots.map(l=>Math.hypot(l.x-x,l.z-z)))
    return {main,fine,shell,x,z,radius}
  })
  return (p,zoom=1)=>{
    const scale=Math.max(.85,Math.min(zoom,2))
    for(const {main,fine,shell,x,z,radius} of groups){
      const d=Math.hypot(p.x-x,p.z-z,(p.y??0)-3)-radius
      main.visible=d<(low?72:110)*scale+(main.visible?8:0)
      fine.visible=main.visible&&d<(low?36:56)*scale+(fine.visible?6:0)
      shell.visible=!main.visible&&d<(low?420:640)*scale+Math.max(0,(p.y??0)-30)
    }
  }
}
