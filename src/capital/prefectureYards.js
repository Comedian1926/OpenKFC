import {Group} from 'three'
import {bake,place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {facing,yawOf} from './bearing.js'
import {prefectureYardsLots,prefectureYardsWalls} from './prefectureYardsPlan.js'
import {prefectureYardsKit} from './prefectureYardsKits.js'

function returns(art,body,detail,shell,solid){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art)
  for(const [x,z,u,v] of prefectureYardsWalls){
    const turn=x===u?1:0,a=(x+u)/2,b=(z+v)/2,len=Math.hypot(x-u,z-v)
    for(const out of [m,n,far])out.face(turn,a,b)
    m.box(0,.25,0,len,.54,.38,0x897961,'stone')
    m.box(0,1.24,0,len,1.44,.24,0xd7c9ae,'lime')
    far.box(0,.98,0,len,1.96,.26,0xd7c9ae,'lime')
    for(const out of [m,far])out.box(0,2,0,len+.1,.14,.48,0x545b60,'stone')
    for(const s of [-1,1]){
      m.beam([0,2,s*.31],[0,2.19,0],len+.12,.081,0x64676a,'tiles',true)
      m.box(s*(len/2-.095),1.24,0,.19,1.48,.31,0x683b29)
    }
    // Repeated timber studs and a dark stringcourse on the long returns.
    const bays=Math.ceil(len/3.5)
    for(let i=1;i<bays;i++)n.box(len*(i/bays-.5),1.24,0,.137,1.46,.29,0x744432)
    n.box(0,.62,0,len,.085,.3,0x55382a)
    solid.push({x:a,z:b,w:turn?.19:len/2,d:turn?len/2:.19,h:2.22,min:0})
  }
  body.add(m.finish('府西院·夹墙'))
  detail.add(n.finish('府西院·墙枋'))
  shell.add(far.finish('府西院·远墙'))
}

// Same static-builder contract as the temple market. Keep lamp positions
// and contact planes independent of both visibility and camera layers.
export function prefectureYards(scene,art,low,solid){
  const body=new Group(),detail=new Group(),shell=new Group(),lamps=[]
  for(const lot of prefectureYardsLots){
    const {x,z}=lot,[c,s]=facing(lot),kit=prefectureYardsKit(art,lot)
    for(const [group,part] of [[body,kit.body],[detail,kit.detail],[shell,kit.shell]]){
      place(group,part,x,0,z,yawOf(lot))
      for(const [u,y,v,size] of part.userData.lamps??[])lamps.push([x+c*u+s*v,y,z-s*u+c*v,size])
    }
    for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
      solid.push({x:x+c*u+s*v,z:z-s*u+c*v,w:(s?d:w)/2,d:(s?w:d)/2,h,min,
        roof:roof&&{...roof,side:!!s}})
    }
  }
  returns(art,body,detail,shell,solid)
  const main=bake(body,256),fine=bake(detail,256),far=bake(shell,256)
  main.name='府西院'
  main.userData={id:'prefecture-yards',lots:prefectureYardsLots.map(l=>l.id),lamps}
  fine.name=main.name+'·近景'
  far.name=main.name+'·远景'
  for(const mesh of fine.children){mesh.layers.set(1);mesh.castShadow=false}
  for(const mesh of far.children)mesh.castShadow=false
  far.visible=false
  scene.add(main,fine,far)
  return (p,zoom=1)=>{
    const scale=Math.max(.85,Math.min(zoom,2))
    const d=Math.hypot(Math.max(-174-p.x,p.x+120,0),Math.max(-101-p.z,p.z+30,0),(p.y??0)-3)
    main.visible=d<(low?67:102)*scale+(main.visible?8:0)
    fine.visible=main.visible&&d<(low?28:46)*scale+(fine.visible?5:0)
    far.visible=!main.visible&&d<(low?420:620)*scale+Math.max(0,(p.y??0)-30)
  }
}
