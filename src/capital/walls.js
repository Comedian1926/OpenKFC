import {xuandePitch} from './xuandeCrownPlan.js'
import {wallRun,patrols} from './patrolPlan.js'
import {patrolDuty} from './patrolBench.js'
import {gateStores} from './gateStores.js'
import {gateStair} from './gateStair.js'
import {imperialFront,imperialPiers,pierWidth} from './imperialGate.js'
import {datum} from './relief.js'
import {rampartStone} from './masonry.js'
import * as T from 'three'
import {box,slab,place,mat} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {signboard} from '../architecture/signboard.js'
import {walls} from './plan.js'

export function ramparts({root,kit,architecture,solid,structures,market,wallAssets,court,gateRooms,xuande=false}){
  // Shared lodge and stair meshes stay out of the large rampart merges.
  const stairs=new Map()
  const coping=mat(0x958472),red=mat(0x953622),timber=mat(0x552c1e),brass=mat(0xd3ae67)
  const brick=rampartStone(kit.brick),dressed=rampartStone(kit.brick,true)
  const imperial=new Map(court?.replace)
  if(court){
    const plaster=red.clone()
    plaster.map=court.wall
    plaster.userData.courtFinish='wall'
    imperial.set(red,plaster)
    for(const src of [brick,dressed]){
      const facing=src.clone()
      facing.map=court.road.map
      facing.userData.courtFinish='stone'
      facing.normalMap=court.road.normalMap
      facing.aoMap=facing.roughnessMap=null
      imperial.set(src,facing)
    }
  }
  let cursor=0,post=0
  const boards=new Map()
  function panel(name){
    if(!boards.has(name)){
      const m=meshWriter(architecture.materials)
      const span=name.length>3?3.94:3.46
      signboard(m,architecture.materials,name,0,0,0,span,.99)
      boards.set(name,m.finish(name))
    }
    return boards.get(name).clone()
  }
  for(const {x,z,len,point,u,v,yaw,ring,edge,portals} of walls){
    const first=root.children.length
    const linked=k=>ring<2&&patrols[ring][edge].links.has(k)
    const royal=ring===2,h=royal?7.5:9,d=royal?4:8.5
    // Split long walls into local frames. The same rotation is used by
    // the controller, including both jambs of each skew outer gateway.
    function block(k,w,depth,top,base=0,roof=null){
      const [a,b]=point(k)
      const part={x:a,z:b,w:w/2,d:depth/2,h:top,min:base,roof,axis:[u,v]}
      solid.push(part)
      return part
    }
    function frame(k){
      const [x,z]=point(k)
      return place(root,new T.Group(),x,datum(x,z),z,yaw)
    }
    // The five single-storey lodges are wider than their passages. The
    // wall continues under each room, but its tile cap and raised ridge
    // ends must stop at the outer face. Xuande sits above this roofline.
    function capInset(t){
      const gate=portals.find(p=>Math.abs(Math.abs(t-p.k)-p.w/2)<1e-5)
      if(!gate||gate.name==='宣德门'||gate.name==='角门')return 0
      return Math.max(0,(13-gate.w)/2+.25)
    }
    function stretch(left,right){
      if(right<=left)return
      const run=wallRun(left,right)
      for(const [i,{k,w,post:station}] of run.entries()){
        const g=frame(k)
        // Neighbouring stretches meet at a common cap. A gatehouse
        // remains level and supplies the height of both of its jambs.
        const lip=t=>{
          const gate=portals.find(p=>Math.abs(Math.abs(t-p.k)-p.w/2)<1e-5)
          return datum(...point(gate?.k??t))
        }
        const a=lip(k-w/2),b=lip(k+w/2)
        const slope=(b-a)/w,shift=(a+b)/2-g.position.y
        g.position.y+=shift
        if(wallAssets){
          const section=wallAssets[cursor++]
          if(!section||Math.abs(section.width-w)>.001)throw Error('城垣与城门位置不匹配')
          const body=new T.Mesh(section.geo,dressed)
          body.userData.ownBatch=true
          body.matrixAutoUpdate=false
          body.matrix.elements[1]=slope
          g.add(body)
        }else{
          // The headless layout tools do not load the display meshes.
          slab(g,brick,0,(h-1.6)/2,0,w,h+1.6,d,4.5)
        }
        Object.assign(block(k,w,d,h),{slope,shift})
        // Widen the collision footprint only below the splayed base.
        if(!royal)Object.assign(block(k,w,d+.86,2.16),{slope,shift})
        if(royal){
          for(const s of [-1,1])box(g,red,0,h*.55,s*d/2,w,h*.84,.13)
          const l=i===0?capInset(left):0,r=i===run.length-1?capInset(right):0
          const length=w-l-r,offset=(l-r)/2
          // Overlap by 4 cm at ordinary seams only. The ridge ornament
          // projects 23.4 cm beyond the nominal end at the gate.
          const a=l?0:.04,b=r?0:.04
          place(g,architecture.roof(length+a+b,d+1,1.05),offset+(b-a)/2,h,0)
          block(k+offset,length,d+1,h+1.05,h-.1)
        }
        if(!royal&&station){
          // Align the watch house and its landing on one horizontal cap,
          // above both parapets. Terrain still slopes along the wall below.
          const [px,pz]=point(k),top=h+1.42
          const name=(ring?'内':'外')+'城'+'北东南西'[edge]+'垣巡铺'+(++post)
          const room=place(gateRooms??root,new T.Group(),px,datum(px,pz),pz,yaw)
          room.name=name
          place(room,architecture.building({kind:'tower',w:9,d:7.8,floors:1,seed:41}),0,top,0)
          const roof={hw:5.96,hd:5.36,rise:7.8*.292,eave:top+3.85,hip:.72}
          const duty=patrolDuty(k,portals,ring)
          const link=linked(k),key=duty+":"+link,shared=stairs.get(key)
          const stair=gateStair({x:px,z:pz,name,duty,link},[u,v],9,7.8,1,top,roof,solid,shared?null:architecture.materials)
          if(stair)stairs.set(key,stair)
          room.add(shared?shared.clone():stair)
          slab(room,brick,0,h+.648,0,9.84,1.544,8.67,4)
          block(k,9.84,8.67,top,h-.124)
          structures.push({x:px,z:pz,w:9,d:7.8,angle:yaw,floors:1,kind:'tower',sign:name,duty,plinth:top+.24})
          if(!wallAssets)slab(g,brick,0,4,-d/2,11.5,9.96,3.4,4)
          const [a,b]=point(k)
          solid.push({x:a+v*d/2,z:b-u*d/2,w:5.75,d:1.7,h:8.98,min:0,axis:[u,v]})
        }
      }
    }
    let start=0
    for(const p of portals){
      const {k,w,water,name}=p
      stretch(start,k-w/2)
      start=k+w/2
      const g=frame(k),main=['宣德门','朱雀门','南薰门','新宋门','顺天门','新封丘门','景龙门'].includes(name)
      const mainCourt=name==='宣德门'
      const top=mainCourt?10.6:h
      const clearance=mainCourt?7.55:water?6.2:royal?5.45:6.4
      slab(g,brick,0,(top+clearance)/2,0,w,top-clearance,d,4.5)
      block(k,w,d,top,clearance)
      const bays=mainCourt?imperialPiers.length+1:name==='景龙门'?3:1
      const piers=mainCourt?imperialPiers:bays===3?[-w/6,w/6]:[]
      for(const shift of piers){
        const width=mainCourt?pierWidth:1.12
        slab(g,brick,shift,clearance/2,0,width,clearance,d+.1,3)
        block(k+shift,width,d+.1,clearance)
      }
      if(mainCourt){
        g.add(imperialFront(architecture.materials,w,d,top,clearance))
        for(const side of [-1,1]){
          const shoulder=side*(w/2+1)
          slab(g,brick,shoulder,(top+h)/2,0,2,top-h,d+.08,4.5)
          block(k+shoulder,2,d+.08,top,h)
          place(g,panel(name),0,clearance+1.04,side*(d/2+.31),side<0?Math.PI:0)
        }
      }else for(const s of [-1,1]){
        const front=s*(d/2+.12)
        box(g,timber,0,clearance,front,w+.4,.37,.37)
        box(g,brass,0,clearance+.22,front,w+.45,.081,.41)
        for(let i=0;i<=bays;i++){
          const a=w*(i/bays-.5)
          box(g,red,a,clearance/2,front,.38,clearance,.38)
          box(g,coping,a,.443,front,.56,.885,.56)
          box(g,red,a,clearance-.33,front,.91,.25,.48)
        }
        for(const side of [-1,1])place(g,market.lantern(0),side*(w/2-.67),clearance-.26,front+s*.51).scale.setScalar(1.28)
        if(name!=='角门')place(g,panel(name),0,(top+clearance)/2+.076,front,s<0?Math.PI:0)
      }
      if(name==='角门')continue
      const width=Math.min(name==='宣德门'?29:main?21:water?11:13,w+11)
      const depth=royal?6.2:7.8
      const levels=main?2:1
      const customCrown=mainCourt&&xuande
      const lodge=architecture.building({kind:'tower',w:width,d:depth,floors:levels,seed:41,customCrown})
      const eave=top+(main?7.85:3.85),scale=main?.885:1,over=main?1.915:1.46
      const roof=customCrown?{...xuandePitch}:{hw:width*scale/2+over,hd:depth*scale/2+over,rise:depth*scale*.292,eave,hip:.72}
      const link=linked(k),key=[width,depth,levels,top,water?w:0,link].join(',')
      const shared=stairs.get(key)
      const stair=gateStair({...p,link},[u,v],width,depth,levels,top,roof,solid,shared?null:architecture.materials)
      if(stair)stairs.set(key,stair)
      const room=!royal&&gateRooms?place(gateRooms,new T.Group(),p.x,datum(p.x,p.z),p.z,yaw):g
      place(room,lodge,0,top,0)
      if(royal&&!mainCourt){
        // Place the handover stores against the desk end wall. Keep them
        // separate from the shared lodge and stair prototypes.
        const {mesh,height}=gateStores(name,architecture.materials)
        const a=-5.847,b=-1.379,floor=top+.24
        place(room,mesh,a,floor,b,Math.PI/2)
        const x=p.x+u*a-v*b,z=p.z+v*a+u*b
        solid.push({x,z,w:.355,d:1.09,min:floor,h:floor+height,axis:[u,v],
          shift:datum(p.x,p.z)-datum(x,z)})
      }
      room.add(shared?shared.clone():stair)
      structures.push({x:p.x,z:p.z,w:width,d:depth,angle:yaw,floors:levels,kind:'tower',sign:name})
      if(water&&w>17)for(const dir of [-1,1]){
        place(g,architecture.roof(w/2-6.42,8.4,1.36),dir*(w/4+3.21),h+2.8,0)
        for(let i=6.87;i<w/2;i+=2.4)for(const s of [-1,1])box(g,red,dir*i,h+1.4,s*3,.2,2.8,.2)
      }
    }
    stretch(start,len)
    // Cap both parapets before starting the floor. The return flight runs
    // parallel to this edge, inside the bend and clear of the next wall.
    const name=['外城','内城','宫城'][ring]+['西北','东北','东南','西南'][edge]+'角楼'
    const top=h+1.42,base=datum(x,z),axis=[u,v]
    const cap=frame(0)
    slab(cap,brick,0,h/2-.5,0,9,h+1,9,5)
    slab(cap,brick,0,h+.685,0,14.65,1.47,8.67,4)
    solid.push({x,z,w:4.5,d:4.5,h,min:0,axis},{x,z,w:7.325,d:4.335,h:top,min:h-.05,axis})
    const corner=place(gateRooms??root,new T.Group(),x,base,z,yaw)
    corner.name=name
    place(corner,architecture.building({kind:'tower',w:14,d:7.8,floors:2,seed:41}),0,top,0)
    const key='corner-'+ring,shared=stairs.get(key)
    const roof={hw:8.11,hd:5.367,rise:2.016,eave:top+7.85,hip:.72}
    const stair=gateStair({x,z,name},axis,14,7.8,2,top,roof,solid,shared?null:architecture.materials)
    if(stair)stairs.set(key,stair)
    corner.add(shared?shared.clone():stair)
    structures.push({x,z,w:14,d:7.8,angle:yaw,floors:2,kind:'tower',sign:name})
    if(royal&&court)for(let j=first;j<root.children.length;j++){
      root.children[j].traverse(o=>{
        const replacement=imperial.get(o.material)
        if(replacement)o.material=replacement
      })
    }
  }
  if(wallAssets&&cursor!==wallAssets.length)throw Error('未用完的城墙网格')
}
