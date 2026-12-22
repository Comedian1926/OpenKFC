import {Group} from 'three'
import {bake,place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {facing,yawOf} from './bearing.js'
import {wineStreetLots,wineStreetWalls} from './wineStreetPlan.js'
import {wineStreetKit} from './wineStreetKits.js'

function yard(art,body,shell,solid){
  const m=meshWriter(art),far=meshWriter(art)
  for(const [x,z,u,v] of wineStreetWalls){
    const a=(x+u)/2,b=(z+v)/2,turn=x===u?1:0,len=Math.hypot(x-u,z-v)
    for(const out of [m,far]){
      out.face(turn,a,b)
      out.box(0,.27,0,len,.6,.38,0x938273,'stone')
      out.box(0,1.23,0,len,1.32,.23,0xd4c6a7,'lime')
      out.box(0,1.96,0,len+.12,.16,.47,0x61605a,'stone')
    }
    for(const s of [-1,1]){
      m.beam([0,1.96,s*.31],[0,2.15,0],len+.13,.08,0x59605e,'tiles',true)
      m.box(s*(len/2-.11),1.22,0,.21,1.34,.32,0x6e4131)
    }
    solid.push({x:a,z:b,w:turn?.19:len/2,d:turn?len/2:.19,h:2.18,min:0})
  }
  body.add(m.finish('卸瓮院·门墙'))
  shell.add(far.finish('卸瓮院·门墙远景'))
}

// The streets cross the z=-144 page seam on the flat centre-city datum.
// Keep contacts and lamp anchors independent of the active display tier.
export function wineStreet(scene,art,low,solid){
  const body=new Group(),detail=new Group(),shell=new Group(),lamps=[]
  for(const lot of wineStreetLots){
    const {x,z}=lot,[c,s]=facing(lot),kit=wineStreetKit(art,lot)
    for(const [group,part] of [[body,kit.body],[detail,kit.detail],[shell,kit.shell]]){
      place(group,part,x,0,z,yawOf(lot))
      for(const [u,h,v,r] of part.userData.lamps??[])lamps.push([x+c*u+s*v,h,z-s*u+c*v,r])
    }
    for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
      solid.push({x:x+c*u+s*v,z:z-s*u+c*v,w:(s?d:w)/2,d:(s?w:d)/2,h,min,
        roof:roof&&{...roof,side:!!s}})
    }
  }
  yard(art,body,shell,solid)
  const main=bake(body,256),fine=bake(detail,256),far=bake(shell,256)
  main.name='樊楼西行'
  main.userData={id:'wine-street',lots:wineStreetLots.map(l=>l.id),lamps}
  fine.name=main.name+'·近景'
  far.name=main.name+'·远景'
  for(const m of fine.children){m.layers.set(1);m.castShadow=false}
  for(const m of far.children)m.castShadow=false
  far.visible=false
  scene.add(main,fine,far)
  return (p,zoom=1)=>{
    const scale=Math.max(.85,Math.min(zoom,2))
    const d=Math.hypot(Math.max(-209-p.x,p.x+155,0),Math.max(-167-p.z,p.z+111,0),(p.y??0)-3)
    main.visible=d<(low?67:102)*scale+(main.visible?8:0)
    fine.visible=main.visible&&d<(low?28:46)*scale+(fine.visible?5:0)
    far.visible=!main.visible&&d<(low?420:620)*scale+Math.max(0,(p.y??0)-30)
  }
}
