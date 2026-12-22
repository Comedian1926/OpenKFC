import {Group} from 'three'
import {bake,place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {facing,yawOf} from './bearing.js'
import {pagodaCourtLots,pagodaCourtWalls} from './pagodaCourtPlan.js'
import {pagodaCourtKit} from './pagodaCourtKits.js'

function enclosure(art,body,detail,shell,solid){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art)
  for(const [x,z,u,v] of pagodaCourtWalls){
    const a=(x+u)/2,b=(z+v)/2,len=Math.hypot(x-u,z-v),turn=x===u?1:0
    for(const out of [m,n,far])out.face(turn,a,b)
    for(const out of [m,far]){
      out.box(0,.19,0,len,.46,.4,0x948771,'stone')
      out.box(0,1.12,0,len,1.42,.25,0xdacaae,'lime')
      out.box(0,1.91,0,len+.07,.17,.49,0x66685e,'stone')
    }
    for(const s of [-1,1]){
      m.beam([0,1.94,s*.31],[0,2.12,0],len+.08,.081,0x63676a,'tiles',true)
      m.box(s*(len/2-.12),1.14,0,.24,1.49,.34,0xac9675,'stone')
      for(let i=0;i<Math.floor(len/3);i++){
        const x=(i+.5)*len/Math.floor(len/3)-len/2
        for(const t of [-1,1])n.beam([x,1.56,s*.14],[x+t*.51,1.14,s*.14],.056,.061,0x957954)
        for(const t of [-1,1])n.beam([x,.72,s*.14],[x+t*.51,1.14,s*.14],.056,.061,0x957954)
      }
    }
    solid.push({x:a,z:b,w:turn?.2:len/2,d:turn?len/2:.2,h:2.16,min:0})
  }
  body.add(m.finish('铁塔东院·短墙'))
  detail.add(n.finish('铁塔东院·菱纹'))
  shell.add(far.finish('铁塔东院·远墙'))
}

// Travel and the fixed-light field both test a collar in world XZ.
// Rotating the four-sided apron amounts to exchanging its two axes.
function profile(roof,turn){
  if(!roof)return
  if(turn&&roof.collar)return {...roof,side:false,hw:roof.hd,hd:roof.hw,collar:[...roof.collar].reverse()}
  return {...roof,side:turn}
}

export function pagodaCourt(scene,art,low,solid){
  const body=new Group(),detail=new Group(),shell=new Group(),lamps=[]
  for(const lot of pagodaCourtLots){
    const {x,z}=lot,[c,s]=facing(lot),kit=pagodaCourtKit(art,lot)
    for(const [target,part] of [[body,kit.body],[detail,kit.detail],[shell,kit.shell]]){
      place(target,part,x,0,z,yawOf(lot))
      for(const [u,y,v,size] of part.userData.lamps??[])lamps.push([x+c*u+s*v,y,z-s*u+c*v,size])
    }
    for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
      solid.push({x:x+c*u+s*v,z:z-s*u+c*v,w:(s?d:w)/2,d:(s?w:d)/2,h,min,roof:profile(roof,!!s)})
    }
  }
  enclosure(art,body,detail,shell,solid)
  const main=bake(body,384),fine=bake(detail,384),far=bake(shell,384)
  main.name='开宝寺铁塔东院'
  main.userData={id:'pagoda-court',lots:pagodaCourtLots.map(p=>p.id),lamps}
  fine.name=main.name+'·近景'
  far.name=main.name+'·远景'
  for(const m of fine.children){m.layers.set(1);m.castShadow=false}
  for(const m of far.children)m.castShadow=false
  far.visible=false
  scene.add(main,fine,far)
  return (p,zoom=1)=>{
    const scale=Math.max(.85,Math.min(zoom,2))
    const d=Math.hypot(Math.max(191-p.x,p.x-223,0),Math.max(-322-p.z,p.z+216,0),(p.y??0)-4)
    main.visible=d<(low?68:105)*scale+(main.visible?8:0)
    fine.visible=main.visible&&d<(low?28:48)*scale+(fine.visible?5:0)
    far.visible=!main.visible&&d<(low?440:640)*scale+Math.max(0,(p.y??0)-30)
  }
}
