import {skipHiddenStreet} from '../market/castMotionBudget.js'
import {streetFormation} from './streetFormation.js'
import {cityStreets,manner,modelURL} from './cityStreets.js'
import {streetLod} from './motion/streetLod.js'
import {residentMotion,residentBank} from './motion/streetLife.js'
import {MathUtils,DataTexture,Group,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {datum} from '../capital/relief.js'
import {ground} from '../travel.js'
import {loadLibraryModel,releaseLibraryModel} from '../market/libraryImages.js'
import {markResident} from '../market/cityLibrary.js'

const brocade=[
  ['行脚客',modelURL('行脚客'),1.84],
  ['布庄掌柜',modelURL('布庄掌柜'),1.86],
  ['茶坊娘子',modelURL('茶坊娘子'),1.71]
]

// The fourth column selects the parent rig, not the actor's route.
const market=[
  ['采药人',modelURL('采药人'),1.82,0],
  ['书肆先生',modelURL('书肆先生'),1.84,1],
  ['绣娘',modelURL('绣娘'),1.69,2],
  ['酒坊伙计',modelURL('酒坊伙计'),1.79,0],
  ['画师',modelURL('画师'),1.88,1],
  ['采莲女',modelURL('采莲女'),1.73,2]
]

export function faceResidents(travel,camera,cast='brocade'){
  travel.go(4)
  const {cx,cz,span}=squares[cast]
  const distance=Math.max(cast==='brocade'?3.1:4.7,span/(camera.aspect*Math.tan(camera.fov*Math.PI/360)))
  const z=cz+distance
  travel.state.p.set(cx,ground(cx,z),z)
  Object.assign(travel.state,{thirdPerson:false,yaw:0,pitch:-Math.atan2(.8,distance)})
}

function contactShadow(){
  const data=new Uint8Array(64*64*4)
  for(let i=0;i<4096;i++){
    const u=(i%64-31.5)/32,v=(Math.floor(i/64)-31.5)/32
    data[i*4+3]=145*Math.max(0,1-u*u-v*v)**2
  }
  const map=new DataTexture(data,64,64)
  map.needsUpdate=true
  const shadow=new Mesh(new PlaneGeometry(1.2,.82),new MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  shadow.rotation.x=-Math.PI/2
  return shadow
}

// Short circuits on the paved stretch between the bridge and the shops.
// Coordinates are relative to the original three meeting places.
const originalRoutes=[
  [[-1.04,.06,'greet',3.2,1],[-1.04,.06,'talk',3.7,1],[-2.7,2.58,'look',2.6],[-3.2,-2.5,'look',2.4],[-1.6,-3.8,'cuff',3.3]],
  [[0,-.1,'talk',4.5,0],[0,-.1,'present',3.6,2],[0,2.1,'greet',3.8],[.2,-3.2,'cuff',4.1]],
  [[1.04,.06,'cuff',3.6],[1.04,.06,'talk',3.7,1],[2.55,-2.9,'present',3.2],[3.1,1.15,'greet',3.6],[1.9,2.5,'look',2.7]]
]
// Three pairs between the two stalls. Keep the central lane open and
// stagger departures so the baskets and book chest have room to turn.
const marketRoutes=[
  [[-3.1,-.32,'talk',6.6,1],[-3.86,2.9,'look',3],[-4,-2.8,'cuff',3.6]],
  [[-2.03,.04,'present',8,0],[-2.38,-3.6,'look',2.8],[-2.5,2.2,'greet',3.5]],
  [[-.66,-.56,'cuff',4.3],[-.66,-.56,'talk',4.9,3],[-1.1,3.2,'look',3.5],[-.96,-3.1,'greet',2.8]],
  [[.66,-.49,'greet',3.6,2],[.66,-.49,'talk',3.5,2],[.95,-3.4,'cuff',3],[.83,2.6,'look',3]],
  [[2.04,.12,'talk',7.5,5],[2.36,3.2,'greet',3.8],[2.63,-3.35,'look',4]],
  [[3.15,-.18,'look',4.2],[3.15,-.18,'talk',4,4],[3.95,-2.73,'present',3],[3.87,2.45,'cuff',3]]
]
// Each guard uses the male r0 motion bank. Keep the flag on the outer
// flank and leave a passage through the middle of the formation.
const guards=[
  ['巡城刀手',modelURL('巡城刀手'),1.81,0],
  ['赤缨枪兵',modelURL('赤缨枪兵'),1.86,0],
  ['城门盾卫',modelURL('城门盾卫'),1.85,0],
  ['步弓手',modelURL('步弓手'),1.80,0],
  ['掌旗兵',modelURL('掌旗兵'),1.83,0],
  ['禁军都头',modelURL('禁军都头'),1.89,0]
]
const guardRoutes=[
  [[3.42,-.45,'look',7],[3.75,3.6,'idle',3],[3.75,-3.6,'look',4]],
  [[-2.14,-.12,'idle',10],[-2.3,3.1,'look',4],[-2.3,-3.4,'idle',4]],
  [[2.14,-.12,'idle',12],[2.24,3.1,'look',3],[2.24,-3.4,'idle',5]],
  [[-.95,.04,'look',9],[-.96,2.5,'idle',4],[-.96,-2.8,'look',3]],
  [[-3.47,-.45,'idle',14],[-3.75,3.6,'look',4],[-3.75,-3.6,'idle',5]],
  [[.95,.32,'look',11],[.96,2.8,'idle',4],[.96,-2.8,'look',4]]
]
// Shared street animation banks, indexed by the original bind skeleton.
// Leave clearance for the minister's headdress and the back-mounted pipa.
const court=[
  ['驿使',modelURL('驿使'),1.82,0],
  ['紫袍大臣',modelURL('紫袍大臣'),1.86,1],
  ['宫中女官',modelURL('宫中女官'),1.74,2],
  ['捕快',modelURL('捕快'),1.86,0],
  ['录事',modelURL('录事'),1.81,1],
  ['琵琶乐师',modelURL('琵琶乐师'),1.70,2]
]
const courtRoutes=[
  [[-3.42,-.26,'greet',2.9],[-3.88,2.85,'look',2.3],[-3.63,-3.1,'idle',2.8]],
  [[-2.07,.02,'talk',4.5,2],[-2.32,2.55,'look',2.8],[-2.13,-2.6,'cuff',3.2]],
  [[-.82,.08,'cuff',3.8],[-.88,2.3,'talk',3,1],[-.92,-3,'look',2.8]],
  [[.82,-.14,'look',3.2],[.94,3.08,'idle',2.5],[.88,-2.91,'look',3.3]],
  [[2.08,.05,'present',4,5],[2.32,2.48,'talk',2.5,5],[2.28,-2.7,'look',3.2]],
  [[3.42,-.28,'talk',3.5,4],[3.84,2.68,'look',2.8],[3.65,-2.84,'greet',3.1]]
]
// Age and occupation are independent of the source skeleton.
const styles={
  皇帝:'official',
  青年男子:'young',青年女子:'young',中年男子:'middle',中年妇人:'middle',
  老年男子:'elder',老年妇人:'elder',紫袍大臣:'official',录事:'official',宫中女官:'official'
}
const neighbors=[
  ['青年男子',modelURL('青年男子'),1.82,0],
  ['中年男子',modelURL('中年男子'),1.84,1],
  ['老年男子',modelURL('老年男子'),1.77,1,.88],
  ['青年女子',modelURL('青年女子'),1.70,2],
  ['中年妇人',modelURL('中年妇人'),1.68,2],
  ['老年妇人',modelURL('老年妇人'),1.62,2,.82]
]
const neighborRoutes=[
  [[-3.42,-.22,'nod',2,3],[-3.96,2.7,'idle',3],[-3.28,-2.8,'cuff',2.8]],
  [[-.88,.1,'talk',3.5,4],[-1,2.25,'look',3.7],[-.9,-3.1,'greet',4]],
  [[2.16,.02,'look',2.8],[2.42,2.55,'talk',3.6,5],[2.18,-2.42,'idle',4.2]],
  [[-2.14,-.1,'look',3.1],[-2.28,2.44,'talk',3,0],[-2.2,-3.25,'greet',2.6]],
  [[.9,.05,'present',3,1],[.94,2.76,'cuff',2.7],[.86,-2.8,'look',3.2]],
  [[3.42,-.22,'talk',2.8,2],[3.77,2.16,'look',4.2],[3.65,-2.62,'idle',4]]
]
const artisans=[
  ['木匠',modelURL('木匠'),1.84,0],
  ['竹编匠',modelURL('竹编匠'),1.80,1],
  ['卖饼人',modelURL('卖饼人'),1.83,1],
  ['花贩',modelURL('花贩'),1.69,2],
  ['染坊女工',modelURL('染坊女工'),1.72,2],
  ['针线娘',modelURL('针线娘'),1.68,2]
]
// Leave the center clear and separate the basket carriers during turns.
const artisanRoutes=[
  [[-3.44,-.24,'nod',2.5,1],[-3.83,2.55,'look',3.4],[-3.35,-2.9,'idle',3]],
  [[-2.14,.08,'look',3.3],[-2.28,2.45,'idle',3.1],[-2.18,-2.55,'talk',3,0]],
  [[-.84,-.17,'talk',3.6,3],[-.92,2.48,'idle',3.7],[-.9,-2.75,'look',2.9]],
  [[.84,.07,'nod',2.6,2],[.96,2.7,'look',3],[.89,-2.63,'idle',3.2]],
  [[2.15,-.19,'look',3.5],[2.29,2.48,'idle',3.3],[2.2,-2.8,'nod',2.4,5]],
  [[3.43,.04,'talk',2.75,4],[3.74,2.26,'idle',1.75],[3.32,-2.65,'look',3.6]]
]
// The lion and the puppet frame need room to turn on the outer lanes.
const troupe=[
  ['腰鼓手',modelURL('腰鼓手'),1.79,0],
  ['说书人',modelURL('说书人'),1.83,1],
  ['扇舞伎',modelURL('扇舞伎'),1.71,2],
  ['舞狮人',modelURL('舞狮人'),1.82,0,.87],
  ['傀儡师',modelURL('傀儡师'),1.80,1,.95],
  ['灯彩艺人',modelURL('灯彩艺人'),1.68,2]
]
const troupeRoutes=[
  [[-2.15,.02,'nod',2.3,1],[-2.39,2.8,'look',3.2],[-2.2,-2.65,'idle',3.5]],
  [[-.84,-.14,'talk',3.5,2],[-.96,2.42,'look',2.8],[-.85,-2.89,'present',3.4,2]],
  [[.86,.06,'present',3,1],[.94,2.63,'idle',2.8],[.9,-2.53,'talk',3.2,1]],
  [[-3.55,-.32,'look',2.6],[-3.88,2.43,'idle',3.4],[-3.65,-2.88,'nod',2.7,0]],
  [[3.51,-.24,'look',3.5],[3.84,2.74,'idle',2.9],[3.5,-2.58,'talk',3,5]],
  [[2.17,-.06,'nod',2.7,4],[2.37,2.39,'look',3.6],[2.21,-2.92,'idle',3.4]]
]
const squares={
  emperor:{cx:0,cz:-1378,span:1.9,name:'宣德门外',residents:[['皇帝',modelURL('皇帝'),1.88,1,.8]],
    routes:[[[0,0,'look',5],[1.3,1.5,'idle',4],[-1.3,1.5,'nod',4]]]},
  singer:{cx:0,cz:-142,span:1.9,name:'御街教坊',residents:[['歌姬',modelURL('歌姬'),1.75,2,.92]],
    routes:[[[0,0,'nod',4],[-1.3,1.5,'look',3],[1.3,1.5,'idle',4]]]},
  troupe:{cx:0,cz:-128,span:4.65,name:'御街百戏',residents:troupe,routes:troupeRoutes},
  artisans:{cx:0,cz:-114,span:4.5,name:'御街匠贩',residents:artisans,routes:artisanRoutes},
  neighbors:{cx:0,cz:-100,span:4.44,name:'御街街坊',residents:neighbors,routes:neighborRoutes},
  court:{cx:0,cz:-85,span:4.44,name:'御街府衙与教坊',residents:court,routes:courtRoutes},
  guards:{cx:0,cz:-69,span:4.55,name:'御街巡卫',residents:guards,routes:guardRoutes},
  brocade:{cx:1.65,cz:-35.1,span:1.8,name:'御街居民',residents:brocade,routes:originalRoutes},
  market:{cx:0,cz:-50.5,span:4.05,name:'御街市集',residents:market,routes:marketRoutes}
}
Object.assign(squares,cityStreets)
export const allStreetCasts=Object.keys(squares)
// Review rows resolve the exact same asset and height as street instances.
const library=new Map(Object.values(squares).flatMap(({residents})=>
  residents.map(([name,url,height])=>[name,{url,height}])))
export function streetModel(name){
  const model=library.get(name)
  if(!model)throw new Error('角色库缺少 '+name)
  return model
}
const floor=(x,z)=>datum(x,z)+ground(x,z)
const angle=t=>Math.atan2(Math.sin(t),Math.cos(t))
const {clamp,damp,smoothstep}=MathUtils

export function streetResidents(scene,height=floor,cast='brocade',inspect=false){
  const square=squares[cast]
  const {cx,cz,name,residents}=square
  const {routes,yaw}=inspect?square:streetFormation(cast,square)
  const group=new Group(),people=[]
  group.name=name
  skipHiddenStreet(group)
  let batch,prepare,lastX,lastZ,pvx=0,pvz=0,retryAt=0
  async function load(owner){
    const loader=new GLTFLoader(),{signal}=owner.controller
    async function model(url){
      const asset=await loadLibraryModel(loader,url.href,{signal})
      if(signal.aborted){releaseLibraryModel(asset);signal.throwIfAborted()}
      owner.assets.push(asset)
      return asset
    }
    const models=await Promise.all(residents.map(([,url,,rig],i)=>Promise.all([model(url),residentBank(rig??i)])))
    if(batch!==owner)return
    const shadow=owner.shadow=contactShadow()
    models.forEach(([{scene:root,animations},bank],i)=>{
      const [name,,scale,rig=i,pace=1]=residents[i]
      const x=cx+routes[i][0][0],z=cz+routes[i][0][1]
      root.name=name
      root.position.set(x,floor(x,z),z)
      root.scale.setScalar(scale)
      root.rotation.y=yaw?.[i]??-Math.PI/2+(cast==='brocade'?(1-i)*.19:cast==='market'?(i%2?-1:1)*.24:(cx-x)*.04)
      markResident(root,name)
      const shade=shadow.clone()
      shade.position.copy(root.position).y+=.012
      group.add(root,shade)
      const style=cast==='guards'?'guard':styles[name]??manner(cast,name)
      const motion=residentMotion(root,animations,bank,rig,height,style,i)
      // A paused frame or a late GLB can be drawn before the first positive
      // simulation step. Plant the feet and sample idle before publishing it.
      motion(0,0,0,'idle',0,0)
      people.push({root,shade,rig,pace,style,animate:streetLod(root,shade,motion,i),
        route:routes[i],index:0,time:-.55-i*.18,waiting:true,speed:0,blocked:0})
    })
    prepare?.(group)
    scene.add(group)
  }
  function release(){
    if(!batch)return
    const {controller,assets,shadow}=batch
    batch=undefined
    controller.abort()
    group.visible=false
    group.removeFromParent()
    group.clear()
    people.length=0
    lastX=undefined
    for(const asset of assets)releaseLibraryModel(asset)
    if(shadow){
      shadow.geometry.dispose()
      shadow.material.map.dispose()
      shadow.material.dispose()
    }
  }
  function ready(){
    if(batch)return batch.promise
    const owner=batch={controller:new AbortController(),assets:[]}
    return owner.promise=load(owner).catch(error=>{
      // A previous visit can finish after leaving and returning to this street.
      if(batch!==owner)return
      release()
      retryAt=performance.now()+5000
      throw error
    })
  }
  function tick(actor,i,player,dt,worldY){
    const {root,route}=actor,p=root.position
    const [x,z,key,seconds,partner]=route[actor.index]
    const dx=cx+x-p.x,dz=cz+z-p.z,dist=Math.hypot(dx,dz)
    let vx=0,vz=0,look=0,activity='idle',progress=0,listen=0
    const px=player.x-p.x,pz=player.z-p.z
    const near=Math.abs(worldY-p.y)<1.8?Math.hypot(px,pz):Infinity
    let yaw=root.rotation.y
    if(actor.waiting){
      actor.time+=dt
      progress=clamp(actor.time/seconds,0,1)
      // A speaker can address a neighbour who is between lines.
      const peer=people[partner]??people.find(a=>a.waiting&&a.route[a.index][4]===i&&a.time>0)
      const other=peer?.root.position
      const target=other&&other.distanceTo(p)<2.5?other:near<3.1?player:null
      // Pick a gesture once. A partner crossing the attention radius must
      // never swap a raised arm for an idle pose halfway through a clip.
      if(actor.time<=dt){
        actor.gesture=partner!==undefined&&!target?'look':key
        actor.greeting=undefined
      }
      activity=actor.gesture
      if(target&&actor.time>0){
        const delta=angle(Math.atan2(p.z-target.z,target.x-p.x)-yaw)
        // Release the gaze before a passerby crosses the rear hemisphere.
        look=clamp(delta,-1.05,1.05)*(1-smoothstep(Math.abs(delta),1.72,2.64))
        if(partner!==undefined)look*=1-smoothstep(progress,.76,1)
        // Turn taking is tied to the speaker's line, not to the listener's
        // loop. Yield a simultaneous line to the first speaker.
        if(target===other&&peer.waiting&&peer.time>0){
          const line=peer.route[peer.index]
          if(line[4]===i&&(line[2]==='talk'||line[2]==='present')&&
            (key!=='talk'&&key!=='present'||i>partner)){
            const u=peer.time/line[3]
            listen=smoothstep(u,.12,.35)*(1-smoothstep(u,.55,.84))
          }
        }
        if(key==='idle'&&target===player&&near<2.6&&Math.abs(delta)<1.45&&
          actor.greeting===undefined&&seconds-actor.time>1.05)actor.greeting=actor.time
      }
      if(actor.greeting!==undefined&&actor.time-actor.greeting<1){
        activity='nod'
        progress=actor.time-actor.greeting
      }
      if(actor.time>=seconds){
        actor.index=(actor.index+1)%route.length
        actor.waiting=false
      }
    }else if(dist<.14||(Math.hypot(pvx,pvz)<.3&&near<1.6&&dist<1.5&&Math.hypot(cx+x-player.x,cz+z-player.z)<.95)){
      actor.waiting=true
      actor.time=-.32
    }else{
      vx=dx/dist;vz=dz/dist
    }
    // Give the player priority. Deflect the path before contact, and
    // take a short step away even if approached while standing still.
    function yieldTo(point,d,radius,buffer){
      if(d>=buffer)return
      const nx=d>.001?(p.x-point.x)/d:i===0?-1:1,nz=d>.001?(p.z-point.z)/d:0
      const closing=Math.max(0,-vx*nx-vz*nz)
      const force=(1-smoothstep(d,radius,buffer))*closing
      const push=clamp((radius-d)*4,0,1)
      const side=(nx*vz-nz*vx<-.02?-1:1)*force
      vx+=nx*(push+force)-nz*side
      vz+=nz*(push+force)+nx*side
    }
    // Brake before crossing the player's path, without turning to follow them.
    const speed=Math.hypot(pvx,pvz)
    const crossing=speed>.3?-(px*pvx+pz*pvz)/(speed*speed):Infinity
    if(near<3&&crossing>-.42&&crossing<2.35){
      const offset=(px*pvz-pz*pvx)/speed
      const side=Math.sign(offset)||1
      const nx=-pvz*side/speed,nz=pvx*side/speed
      // Slow along the route. Subtracting just the normal component
      // leaves a tiny lateral velocity that can trigger a full pivot.
      const closing=-vx*nx-vz*nz
      if(Math.abs(offset)<.82&&crossing>0){
        vx=nx;vz=nz
      }else if(closing>0){
        const fraction=clamp((Math.abs(offset)-1.04)*3/closing,0,1)
        vx*=fraction
        vz*=fraction
      }
    }else if(speed<=.3||crossing>=0)yieldTo(player,near,1.02,1.65)
    for(const b of people)if(b!==actor){
      const q=b.root.position
      yieldTo(q,Math.hypot(q.x-p.x,q.z-p.z),.83,1.23)
    }
    const wish=Math.hypot(vx,vz)
    if(wish>.08)yaw=Math.atan2(-vz,vx)
    const delta=angle(yaw-root.rotation.y)
    // Round a corner with a forward stride. Standing gestures and
    // glances never rotate the feet or trigger a turn-in-place clip.
    const turn=wish>.08?clamp(delta*5,-2.45,2.45):0
    root.rotation.y+=turn*dt
    const goal=[1.09,.88,.96][actor.rig]*actor.pace*Math.min(1,wish)*(1-.53*smoothstep(Math.abs(delta),.35,1.65))
    const response=actor.style==='elder'?.74:actor.style==='young'?1.12:1
    actor.speed=damp(actor.speed,goal,(goal>actor.speed?5:10)*response,dt)
    if(actor.speed<.03)actor.speed=0
    if(actor.speed){
      const distance=dt*actor.speed
      const tx=p.x+Math.cos(root.rotation.y)*distance,tz=p.z-Math.sin(root.rotation.y)*distance
      const ty=height(tx,tz,p.y,.32,1.87)
      if(Math.abs(ty-p.y)<.18&&Math.abs(tx-cx)<4.6&&Math.abs(tz-cz)<5){
        p.set(tx,ty,tz)
        actor.blocked=0
      }else{
        actor.speed=0
        actor.blocked+=dt
        if(actor.blocked>.55){actor.index=(actor.index+1)%route.length;actor.waiting=false;actor.blocked=0}
      }
    }
    actor.shade.position.copy(p).y+=.012
    actor.animate(dt,actor.speed,turn,activity,progress,look,listen,Math.hypot(player.x-p.x,worldY-p.y,player.z-p.z))
  }
  function update(p,dt){
    const d2=(p.x-cx)**2+(p.z-cz)**2
    if(d2>42**2){release();return}
    if(!batch&&d2<30**2&&performance.now()>=retryAt)ready().catch(error=>console.warn('御街居民加载失败',error))
    // Allow for the full route radius before culling the whole group.
    group.visible=d2<27**2
    if(!group.visible||dt<=0){lastX=undefined;return}
    const moving=lastX!==undefined&&Math.hypot(p.x-lastX,p.z-lastZ)<8*dt
    pvx=moving?(p.x-lastX)/dt:0
    pvz=moving?(p.z-lastZ)/dt:0
    lastX=p.x
    lastZ=p.z
    const worldY=p.y+datum(p.x,p.z)
    const time=Math.min(dt,.25),steps=Math.ceil(time*30)
    for(let j=0;j<steps;j++)people.forEach((a,i)=>tick(a,i,p,time/steps,worldY))
  }
  return {cast,ready,update,dispose:release,
    idle:()=>batch?.promise,
    prepare(fn){prepare=fn;if(people.length)fn(group)},
    get count(){return people.length}}
}
