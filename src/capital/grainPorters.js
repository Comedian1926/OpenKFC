import {Group,InstancedMesh,Matrix4,MathUtils,DynamicDrawUsage} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {wheel} from '../architecture/landmarks.js'
import {sack} from './quayRooms.js'
import {datum} from './relief.js'
import {bindShoes} from '../footing.js'
import {citizenFactory,disposeCitizens} from '../market/residentPool.js'
import {shiftActor} from '../market/grainShiftsPose.js'
import {grainScales} from '../market/grainShifts.js'
import {grainShift,yardShift} from './grainPortersPlan.js'

const {hypot}=Math
const {smoothstep:ease}=MathUtils

// A single cart visits both districts. Use the same architectural timber
// and sack profile as the parked wagons and the boat's instanced load.
function equipment(group,art){
  const cart=meshWriter(art),rim=meshWriter(art),oak=0x522d20,elm=0x935731
  cart.box(0,.38,0,.12,.12,1.69,oak)
  for(let i=-3;i<=3;i++)cart.box(.269*i,.698,0,.264,.084,1.27,i%2?elm:0xaa7647)
  for(const s of [-1,1]){
    cart.box(0,.574,s*.46,1.94,.18,.11,oak)
    cart.box(s*.941,.815,0,.062,.23,1.32,elm)
    cart.beam([0,.51,s*.46],[-1.36,.99,s*.26],.076,.079,elm)
    cart.box(-1.36,.99,s*.26,.24,.064,.062,oak)
    for(const x of [-.84,.84])cart.beam([x,.65,s*.45],[0,.38,s*.56],.07,.07,oak)
  }
  wheel(rim,[0,0,0],.349,.062,false,10)
  rim.box(0,0,0,.135,.135,.21,elm)
  const body=cart.finish('转运仓·双辕车'),tyre=rim.finish('转运仓·辐轮')
  const wheels=[tyre,tyre.clone()]
  body.add(...wheels)
  group.add(body)
  function instances(label,n,draw){
    const m=meshWriter(art)
    draw(m)
    const o=new InstancedMesh(m.finish(label).children[0].geometry,art.reed,n)
    o.name=label
    o.frustumCulled=false
    o.instanceMatrix.setUsage(DynamicDrawUsage)
    group.add(o)
    return o
  }
  const bags=instances('转运仓·交割粮袋',6,m=>sack(m,0,0,0,false))
  const trays=instances('转运仓·落兜',3,m=>{
    m.box(0,.034,0,1.53,.068,.766,0x7e4930)
    for(const side of [-1,1])m.box(0,.083,side*.36,1.47,.029,.033,0xe0bc77)
  })
  group.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true}})
  const matrix=new Matrix4()
  function put(mesh,x,y,z){
    matrix.makeScale(.77,.77,.77).setPosition(x,y,z)
    mesh.setMatrixAt(mesh.count++,matrix)
  }
  function place(p){
    body.position.set(p.x,p.y,p.z)
    body.rotation.y=p.yaw
    wheels.forEach((w,i)=>{
      const z=i?.715:-.715
      w.position.set(0,.38,z)
      w.rotation.z=-(p.distance+z*p.turn)/.38
    })
  }
  return {body,bags,trays,put,place}
}

const names=['接粮脚夫','推车脚夫','交割脚夫','验斛人']
const looks=[6,12,7,5],dyes=[2,0,4,7]

// Call after city.update with the same street frame used by residents.
// No colliders or actor assignments are written back to the shared city.
export function grainPorters(scene,fleet,model,clips,maps,low,worldHeight){
  const group=new Group(),actors=[]
  group.name='五丈河·转运班'
  scene.add(group)
  const height=(x,z,y=datum(x,z),radius=.18,body=1.78)=>worldHeight(x,z,y,radius,body)
  const previous=new WeakMap()
  let kit,factory,shoes,last,offset=0,prior
  function update({position,zoom=1},roots=[]){
    const {x,z}=position,clock=fleet.handoff.clock
    const range=(low?27:42)*Math.min(1.5,Math.max(1,zoom))
    const port=x> -657-range&&x< -610+range&&z> -3177-range&&z< -3150+range
    const yard=!port&&x> -583-range&&x< -556+range&&z> -3435-range&&z< -3418+range
    const scale=port?null:grainScales.find(p=>hypot(p.x-x,p.z-z)<range)
    if(!port&&!yard&&!scale){
      if(group.visible){
        group.visible=false
        for(const a of actors)if(a){a.root.visible=a.patch.visible=false;group.remove(a.root,a.patch)}
        last=undefined
      }
      return
    }
    group.visible=true
    kit??=equipment(group,fleet.handoff)
    const {body,bags,trays,place,put}=kit
    body.visible=false
    bags.count=trays.count=0
    const dt=clock-last
    const inRange=p=>hypot(p.x-x,p.z-z)<range
    function draw(i,p){
      let actor=actors[i]
      if(!p||!inRange(p)){
        if(actor){actor.root.visible=actor.patch.visible=false;group.remove(actor.root,actor.patch)}
        return
      }
      if(!actor){
        factory??=citizenFactory(model,clips,maps)
        shoes??=bindShoes(model)
        actor=actors[i]=shiftActor(factory,shoes,height,names[i],dyes[i],looks[i],fleet.handoff)
      }
      if(!actor.root.parent)group.add(actor.root,actor.patch)
      return actor.pose(p,clock)
    }
    const shift=port?grainShift(clock):null
    const driver=shift?.carter??(yard?yardShift(clock):null)
    if(driver){
      const p=driver.cart
      p.y=height(p.x,p.z)
      if(inRange(p)||inRange(driver)){
        body.visible=true
        place(p)
      }
    }
    draw(1,driver)
    const porter=shift?.porter
    if(porter){
      // Only step sideways on the clear part of the towpath. Keep the
      // approaches to the jetty and the axle fixed for both grips.
      const continuous=dt>0&&dt<.22&&prior
      const vx=continuous?(porter.x-prior.x)/dt:0,vz=continuous?(porter.z-prior.z)/dt:0
      prior={x:porter.x,z:porter.z}
      let avoid=0
      const pass=q=>{
        const dx=porter.x-q.x,dz=porter.z-q.z
        if(Math.abs(q.y)>.98||Math.abs(dx)>3||Math.abs(dz)>4)return
        let prev=previous.get(q)
        if(!prev){prev={};previous.set(q,prev)}
        const track=continuous&&prev.at===last
        const u=vx-(track?(q.x-prev.x)/dt:0),v=vz-(track?(q.z-prev.z)/dt:0)
        prev.at=clock;prev.x=q.x;prev.z=q.z
        // Commit to the same side through the crossing. Looking a step
        // ahead avoids reversing the sidestep at the pedestrian's centre.
        const t=MathUtils.clamp(-(dx*u+dz*v)/(u*u+v*v+.001),0,1.15)
        const gap=hypot(dx+t*u,dz+t*v)
        const crossing=Math.abs(u)>.25?MathUtils.clamp(-dx/u,0,2.6):t
        const side=Math.abs(offset)>.19?Math.sign(offset):dz+crossing*v<0?-1:1
        const amount=side*1.12*(1-ease(gap,.28,1.16))
        if(Math.abs(amount)>Math.abs(avoid))avoid=amount
      }
      pass(position)
      for(const root of roots)if(root.visible)pass(root.position)
      if(dt!==0)offset=continuous?offset+MathUtils.clamp(avoid-offset,-1.48*dt,1.48*dt):avoid
      porter.z+=offset*ease(porter.x,-653.4,-652.2)*(1-ease(porter.x,-649.75,-649.06))
    }
    const carried=draw(0,porter),received=draw(2,shift?.receiver)
    const assay=port?{x:-616.5,z:-3153.46,yaw:-Math.PI/2}:scale
    draw(3,assay&&{...assay,activity:'assay',pan:!port,grip:.96})
    if(shift){
      for(const p of shift.trays)if(inRange(p))put(trays,p.x,.039,p.z)
      for(const p of shift.sacks){
        const hand=p.state==='porter'?carried:p.state==='receiver'?received:null
        if(hand)put(bags,hand.x,hand.y,hand.z)
        else if(p.x!==undefined&&inRange(p)){
          const y=p.y??(p.state==='cart'?shift.cart.y+.74:height(p.x,p.z))
          put(bags,p.x,y,p.z)
        }
      }
    }
    for(const mesh of [bags,trays]){
      mesh.visible=mesh.count>0
      if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
    }
    last=clock
  }
  function dispose(){
    group.removeFromParent()
    disposeCitizens(actors)
    const geometry=new Set()
    group.traverse(o=>{
      if(o.geometry)geometry.add(o.geometry)
      if(o.isInstancedMesh)o.dispose()
    })
    for(const g of geometry)g.dispose()
    group.clear()
  }
  return {group,update,dispose}
}
