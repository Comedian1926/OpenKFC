import {Group} from 'three'
import {bake,place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {facing,yawOf} from './bearing.js'
import {sutraMarketLots,sutraMarketWalls} from './sutraMarketPlan.js'
import {sutraMarketKit} from './sutraMarketKits.js'

// Short stretches of plaster wall frame the planted courts. Keep the
// timber lattice open at eye level on the long eastern return.
function gardenWalls(art,body,detail,shell,solid){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art)
  for(const [x,z,u,v] of sutraMarketWalls){
    const a=(x+u)/2,b=(z+v)/2,len=Math.hypot(x-u,z-v),turn=x===u?1:0
    for(const out of [m,n,far])out.face(turn,a,b)
    for(const out of [m,far]){
      out.box(0,.22,0,len,.49,.4,0x958775,'stone')
      out.box(0,2.08,0,len+.09,.15,.5,0x625f57,'stone')
      if(len>10){
        out.box(0,.68,0,len,.46,.25,0xd0c2a4,'lime')
        out.box(0,1.9,0,len,.28,.25,0xd0c2a4,'lime')
        for(const s of [-1,1])out.box(s*(len+3.6)/4,1.34,0,(len-3.6)/2,.88,.25,0xd0c2a4,'lime')
      }else out.box(0,1.24,0,len,1.58,.25,0xd0c2a4,'lime')
    }
    if(len>10)for(let i=-4;i<=4;i++){
      for(const s of [-1,1])n.beam([i*.36-s*.18,.87,0],[i*.36+s*.18,1.8,0],.07,.07,0x764731)
    }
    for(const s of [-1,1]){
      m.beam([0,2.08,s*.33],[0,2.26,0],len+.11,.085,0x585f62,'tiles',true)
      m.box(s*(len/2-.09),1.24,0,.18,1.6,.32,0x725039)
    }
    solid.push({x:a,z:b,w:turn?.2:len/2,d:turn?len/2:.2,h:2.3,min:0})
  }
  body.add(m.finish('东巷院墙'))
  detail.add(n.finish('双树院漏窗'))
  shell.add(far.finish('东巷院墙·远景'))
}

// The core of the old market sits on the flat Zhou Bridge datum. Contacts
// remain in the static field regardless of the camera's current detail tier.
export function sutraMarket(scene,art,low,solid){
  const body=new Group(),detail=new Group(),shell=new Group(),lamps=[]
  for(const lot of sutraMarketLots){
    const kit=sutraMarketKit(art,lot),{x,z}=lot,[c,s]=facing(lot)
    for(const [group,part] of [[body,kit.body],[detail,kit.detail],[shell,kit.shell]]){
      place(group,part,x,0,z,yawOf(lot))
      for(const [u,y,v,size] of part.userData.lamps??[])lamps.push([x+c*u+s*v,y,z-s*u+c*v,size])
    }
    for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
      solid.push({x:x+c*u+s*v,z:z-s*u+c*v,w:(s?d:w)/2,d:(s?w:d)/2,h,min,
        roof:roof&&{...roof,side:!!s}})
    }
  }
  gardenWalls(art,body,detail,shell,solid)
  const main=bake(body,256),fine=bake(detail,256),far=bake(shell,256)
  main.name='寺市东巷'
  main.userData={id:'sutra-market',lots:sutraMarketLots.map(l=>l.id),lamps}
  fine.name=main.name+'·近景'
  far.name=main.name+'·远景'
  for(const mesh of fine.children){mesh.layers.set(1);mesh.castShadow=false}
  for(const mesh of far.children)mesh.castShadow=false
  far.visible=false
  scene.add(main,fine,far)
  return (p,zoom=1)=>{
    const scale=Math.max(.85,Math.min(zoom,2))
    const d=Math.hypot(Math.max(112-p.x,p.x-147,0),Math.max(-109-p.z,p.z+36,0),(p.y??0)-3)
    main.visible=d<(low?67:102)*scale+(main.visible?8:0)
    fine.visible=main.visible&&d<(low?28:46)*scale+(fine.visible?5:0)
    far.visible=!main.visible&&d<(low?420:620)*scale+Math.max(0,(p.y??0)-30)
  }
}
