import {workshopCamera} from './capital/workshopCamera.js'
import {westCornerBody} from './capital/westCornerHome.js'
import {workshopSupport} from './capital/workshopBeds.js'
import {workshopCellarGround} from './capital/workshopCellar.js'
import {sectionHeight} from './capital/workshopRoofs.js'
import {fixedContactIndex} from './capital/fixedContactIndex.js'
import {crossing,rampLevel} from './capital/westFerry.js'
import {passengerStops} from './capital/bianPassenger.js'
import {lakeCrossing} from './capital/jinmingPlan.js'
import {occupiedHome,garrisonAt} from './capital/garrisonRoomsPlan.js'
import {inMoat,onGateBridge} from './capital/moatPlan.js'
import {freightLevel} from './freightLanding.js'
import {courtBlend} from './capital/stoneMarketPlan.js'
import {canalHeight} from './capital/canalProfile.js'
import {gardensAt} from './capital/gardenPlan.js'
import {datum} from './capital/relief.js'
import {pierDeck,boardingHeight,rainbow} from './capital/bridgeMarket.js'
import {waterAnchor} from './swimWake.js'
import {bankHeight} from './capital/bankPlan.js'
import {frontageHeight} from './capital/joinery.js'
import {forms,span} from './capital/compounds.js'
import {shopVolumes} from './capital/lintels.js'
import {endLanding,skirtHeight} from './capital/roofPlan.js'
import {createRiding} from './riding.js'
import {bounds,nearWater,lake} from './capital/plan.js'
import {ridgeLift} from './architecture/rooflines.js'
import {Frustum,Matrix4,Sphere,Vector3,MathUtils} from 'three'
import {nearBridge,bridges,deckY,BANK,destinations} from './layout.js'

const {clamp}=MathUtils
const opening=x=>Math.abs(x+45)<8.5||Math.abs(x-30)<7.5
const dock=x=>Math.abs(x+45)<6||Math.abs(x-30)<6
// Saved camera poses, controls and tours use clearance above the local
// terrain. "worldY" and "worldHeight" are the corresponding physical
// coordinates in the renderer. A roof is level at its own foundation.
export function ground(x,z){
  const cellar=workshopCellarGround(x,z)
  if(cellar!==undefined)return cellar
  const bridge=nearBridge(x,z)
  if(bridge)return deckY(bridge,z)
  if(inMoat(x,z))return onGateBridge(x,z)?0:waterAnchor
  if(pierDeck(x,z))return 0
  const boarding=boardingHeight(x,z)
  if(boarding!==undefined)return boarding
  if(Math.abs(x-crossing.x)<2){
    const ramp=rampLevel(x,z)
    if(ramp!==undefined)return ramp
  }
  const span=lakeCrossing(x,z)
  if(span!==undefined)return span
  if(Math.abs(x-lake.x)<10&&Math.abs(z-lake.z)<10)return .07
  if(Math.abs(x)>139||z>118||z< -118)return canalHeight(x,z)??(nearWater(x,z)?bankHeight(x,z):0)
  if(z< -7&&z> -12&&x>29&&x<32){
    const deck=freightLevel(x,z)
    if(deck!==undefined)return deck
  }
  if(Math.abs(z)<BANK)return dock(x)&&Math.abs(z)>10.9?-.064:waterAnchor
  if(x>-32&&x<-8&&z>-42&&z<-26.69)return .24
  return 0
}

// Invert the four pitched patches used by architecture/roof.js.
export function top(o,x,z){
  if(o.type===15)o=westCornerBody(o)??o
  const r=o.roof
  if(!r)return o.slope?o.h+o.slope*((x-o.x)*o.axis[0]+(z-o.z)*o.axis[1]):o.h
  if(r.section)return sectionHeight(r,x,z)
  const [u0,v0]=o.axis??[1,0]
  const dx=Math.abs((x-o.x)*u0+(z-o.z)*v0),dz=Math.abs((z-o.z)*u0-(x-o.x)*v0)
  const a=r.side?dz:dx,b=r.side?dx:dz
  // Open four-sided eaves abut the next gallery at a rectangular collar.
  if(r.collar){
    const [u,v]=r.collar
    const t=clamp(Math.min((r.hw-a)/(r.hw-u),(r.hd-b)/(r.hd-v)),0,1)
    const corner=Math.min(1,a/(r.hw-t*(r.hw-u)),b/(r.hd-t*(r.hd-v)))
    return r.eave+r.rise*t*(.53+.47*t)+r.wing*(1-t)**2*corner**4.5+.05
  }
  const l=r.tier
  if(l&&(a>r.hw+1e-7||b>r.hd+1e-7)){
    return skirtHeight(l,a,b)
  }
  const ridge=Math.max(0,r.hw-r.hd*r.hip)
  const u=b/r.hd,v=r.hip===0?0:(a-ridge)/(r.hw-ridge)
  // A half-hip terminates at a vertical cheek. Above it the main
  // pitches run the full ridge length. Keep full hips on the old path.
  const skirt=r.skirt??1
  const t=clamp(Math.min(1-u,v>0?skirt*(1-v):1),0,1)
  const half=r.hw-(r.hw-ridge)*Math.min(1,t/(skirt||1))
  const corner=(r.wing??Math.min(1.08,r.rise*.5))*Math.max(0,1-t/(skirt||1))**2*
    Math.min(1,u/(1.0001-t),a/(half+.0001))**4.5
  const pitch=r.eave+r.rise*(.53*t+.47*t*t)+corner+ridgeLift(r,a,ridge,t)+(t>.976?(r.cap??(r.hip>.5?.293:.219)):.025)
  return r.family===undefined?pitch:Math.max(pitch,endLanding(r,a,b,ridge))
}
function inCollar(o,x,z,radius){
  const [u,v]=o.roof.collar
  return Math.abs(x-o.x)+radius<u&&Math.abs(z-o.z)+radius<v
}
function inside(o,x,z,w,d){
  const a=x-o.x,b=z-o.z
  if(!o.axis)return Math.abs(a)<=w&&Math.abs(b)<=d
  const [u,v]=o.axis
  return Math.abs(a*u+b*v)<=w&&Math.abs(b*u-a*v)<=d
}
export function createTravel(solid,motor,movers=[],districts=null){
  const ferry=districts?.ferry,passage=districts?.rainbowFerry
  const passenger=districts?.bianPassenger
  const aboard=()=>passenger?.occupied||ferry?.occupied||passage?.occupied
  const p=new Vector3(), velocity=new Vector3()
  const state={p,jumpId:0,falling:false,thirdPerson:false,yaw:0,pitch:0,zoom:1,flight:false,air:false,glide:false}
  Object.defineProperty(state,'busyPier',{get:()=>passage?.busyPier})
  Object.defineProperty(state,'worldY',{get:()=>p.y+datum(p.x,p.z)})
  // Keep the surface anchor for terrain queries, saved poses and boat tours.
  Object.defineProperty(state,'swimming',{get:()=>p.y===waterAnchor&&!state.air&&!state.flight&&!state.ride&&!state.ragdoll&&state.lensHeight===undefined})
  state.immersion=state.stroke=state.swimSpeed=0
  const keys=new Set()
  const pad={x:0,y:0}
  let cameraStep=0,lastReach=Infinity,previousReach=Infinity,returnBlend=1
  const empty=[],{sites,query:fixed}=fixedContactIndex(solid)
  function nearby(x,z,radius,px=x,pz=z){
    const lots=districts.at(px,pz)
    return districts.contacts?districts.contacts(lots,x,z,radius):lots
  }
  // A projecting sign can reach beyond its 144 m parcel page. Query the
  // neighbouring strip only near a seam, including the camera probe radius.
  function shopContact(x,z,radius,head,above){
    let bound=above?Infinity:-Infinity
    const pad=1.4+radius
    for(let i=Math.floor((x-pad)/span);i<=Math.floor((x+pad)/span);i++)
      for(let j=Math.floor((z-pad)/span);j<=Math.floor((z+pad)/span);j++)
        for(const lot of nearby(x,z,radius,(i+.5)*span,(j+.5)*span)){
          const home=occupiedHome(lot)||garrisonAt(lot)
          if((!lot.trade&&!lot.guard&&!(above&&home))||!inside(lot,x,z,lot.w+2.45+radius,lot.d+2.45+radius))continue
          const lift=datum(lot.x,lot.z)-datum(x,z)
          for(const part of districts.interior?.(lot)?.overhead??(home?empty:shopVolumes(lot))){
            if(!inside(part,x,z,part.w+radius,part.d+radius))continue
            if(above&&head<part.min+lift)bound=Math.min(bound,part.min+lift)
            if(!above&&head>=part.min+lift)bound=Math.max(bound,part.h+lift)
          }
        }
    return bound
  }
  function height(x,z,y=Infinity,radius=.24,body=1.84,support){
    const base=datum(x,z)
    // The bridge-top height field is one-sided. Keep the camera and
    // feet in the open bay while the passenger is below the arch.
    if(passage?.occupied&&Math.abs(x-rainbow.x)<6&&Math.abs(z-rainbow.z)<8&&y<2.46)
      return passage.support(x,z,radius,body)??waterAnchor
    let value=workshopSupport(x,z,base)??ground(x,z)
    const lift=o=>datum(o.x,o.z)-base+(o.shift??0)
    function surface(o,oneWay=false){
      const h=top(o,x,z)+lift(o)
      if(h>=value&&(!oneWay||y>=h-.45)){
        value=h
        if(support){support.lot=o;support.level=h}
      }
    }
    for(const o of fixed(x,z,radius)){
      let w=o.w,d=o.d
      const r=o.roof?.tier??o.roof
      if(r?.section){
        // Foot support only. Leave rooms and stair clearance to the delivery boxes.
        if(inside(o,x,z,w+radius,d+radius)&&y>=r.eave-.45+lift(o))surface(o,true)
        continue
      }
      if(r?.collar&&inCollar(o,x,z,radius))continue
      if(r&&y>r.eave-.66){
        w=o.roof.side?r.hd:r.hw
        d=o.roof.side?r.hw:r.hd
      }
      if(inside(o,x,z,w+radius,d+radius)&&!(y+body<o.min+lift(o)))surface(o)
    }
    if(districts)for(const g of gardensAt(x,z)){
      if(!inside(g,x,z,g.w+radius,g.d+radius))continue
      for(const part of g.solids){
        if(!inside(part,x,z,part.w+radius,part.d+radius))continue
        const dy=lift(part)
        if(y+body>=part.min+dy)surface(part)
      }
    }
    if(districts?.moored)for(const o of districts.moored(x,z)){
      if(inside(o,x,z,o.w+radius,o.d+radius))value=Math.max(value,o.h)
    }
    if(districts)for(const o of nearby(x,z,radius)){
      if(o.service&&inside(o.service,x,z,o.service.w+radius,o.service.d+radius))surface(o.service)
      if(o.stoops)for(const part of o.stoops){
        if(inside(part,x,z,part.w+radius,part.d+radius))value=Math.max(value,part.h+lift(part))
      }
      if(o.stand)for(const part of o.stand.parts){
        if(inside(part,x,z,part.w+radius,part.d+radius)&&y+body>=part.min+lift(part))value=Math.max(value,part.h+lift(part))
      }
      if(o.yard)for(const part of o.yard){
        if(part.kind==='path'||!inside(part,x,z,part.w+radius,part.d+radius)||y+body<part.min+lift(part))continue
        value=Math.max(value,top(part,x,z)+lift(part))
      }
      const shop=districts.interior?.(o)
      if(shop?.eave&&y<shop.eave-.5+lift(o)){
        const shift=lift(o)
        if(shop.home&&!shop.corner){
          const front=frontageHeight(o,forms,x,z,y+body-shift,radius)
          if(front>0)value=Math.max(value,front+shift)
        }
        for(const part of shop.lower)if(inside(part,x,z,part.w+radius,part.d+radius))
          value=Math.max(value,part.h+shift)
        for(const part of shop.overhead)if(y+body>=part.min+shift&&inside(part,x,z,part.w+radius,part.d+radius))
          value=Math.max(value,part.h+shift)
        continue
      }
      if(shop&&y<2.85+lift(o)){
        // The normal step allowance also applies during a jump. A counter
        // cannot become a landing if the body would intersect the ceiling.
        const shift=lift(o)
        for(const part of shop.lower){
          if(!inside(part,x,z,part.w+radius,part.d+radius))continue
          value=Math.max(value,part.h+shift)
          for(const beam of shop.overhead){
            if(part.h+body>beam.min&&inside(beam,x,z,beam.w+radius,beam.d+radius))
              value=Math.max(value,beam.h+shift)
          }
        }
        continue
      }
      const corner=westCornerBody(o),bodyLot=corner??o
      let {w,d,roof:r}=bodyLot
      if(r&&!corner&&forms[o.type]&&inside(o,x,z,w+1.15+radius,d+1.15+radius)){
        const shift=lift(o),part=frontageHeight(o,forms,x,z,y+body-shift,radius)
        if(part>0)value=Math.max(value,part+shift)
      }
      const edge=r?.tier??r
      if(edge&&y>edge.eave-.66){w=r.side?edge.hd:edge.hw;d=r.side?edge.hw:edge.hd}
      if(inside(bodyLot,x,z,w+radius,d+radius))surface(bodyLot)
    }
    if(districts&&y+body>=2.29)value=Math.max(value,shopContact(x,z,radius,y+body,false))
    // Live oriented boxes cross cell boundaries and are never baked into the map.
    if(ferry&&Math.abs(x-crossing.x)<3&&Math.abs(z-crossing.z)<14){
      const deck=ferry.support(x,z,radius)
      if(deck!==undefined)value=Math.max(value,deck)
    }
    if(passage&&Math.abs(x-rainbow.x)<126&&Math.abs(z-rainbow.z)<14){
      const deck=passage.support(x,z,radius,body)
      if(deck!==undefined)value=Math.max(value,deck)
    }
    if(districts?.transit?.length&&y<1.53)for(const o of districts.transit)
      if(inside(o,x,z,o.w+radius,o.d+radius))value=Math.max(value,o.h)
    if(districts?.racers&&x< -4080&&x> -4270&&z> -54&&z< -6)for(const o of districts.racers)
      if(inside(o,x,z,o.w+radius,o.d+radius))value=Math.max(value,o.h)
    for(const o of movers)if(inside(o,x,z,o.w+radius,o.d+radius))value=Math.max(value,o.h)
    return value
  }
  function worldHeight(x,z,y=Infinity,radius=.24,body=1.84){
    const base=datum(x,z)
    return base+height(x,z,y-base,radius,body)
  }
  // Find the supporting pitch using the same hit as travel. A narrow
  // ridge is a beam, not a stair under one end of the shoe.
  const hit={}
  function ridgeSupport(position){
    const {x,z}=position,y=position.y-datum(x,z)
    if(y<1)return null
    hit.lot=null
    const h=height(x,z,y,.24,1.84,hit)
    const o=hit.lot,r=o?.roof
    if(!r||r.collar||r.ridgeWidth===0||h!==hit.level||Math.abs(h-y)>.04)return null
    const [u,v]=o.axis??[1,0]
    const nx=r.side?u:-v,nz=r.side?v:u
    const across=(x-o.x)*nx+(z-o.z)*nz-(r.ridgeOffset??0)
    const along=(x-o.x)*nz-(z-o.z)*nx
    if(Math.abs(along)>r.hw-r.hd*r.hip-.32||Math.abs(across)>.82)return null
    const width=r.ridgeWidth??.024*r.hd
    return {nx,nz,across,width,crest:Math.abs(across)<width}
  }
  const riding=createRiding(state,height,velocity)
  let occupied
  function setOccupancy(query){
    occupied=query
    riding.setOccupancy(query)
  }
  let jumps=0,ceiling=Infinity
  Object.defineProperty(state,'leapsLeft',{get:()=>3-jumps})
  function go(i){relocate(destinations[i])}
  function relocate({x,z,yaw,pitch,roof},level){
    ferry?.release()
    passage?.release()
    passenger?.release()
    state.boatYaw=undefined
    state.onPunt=false
    state.ferry=''
    cameraStep=0
    lastReach=previousReach=Infinity
    state.cameraDistance=0
    Object.assign(state,{ragdoll:false,hardLanding:false,ride:null,departure:null,yaw,pitch,flight:false,air:false,glide:false,zoom:1})
    velocity.setScalar(0)
    p.set(x,level??(roof?height(x,z):ground(x,z)),z)
    jumps=0
    state.immersion=state.stroke=state.swimSpeed=0
    reset()
  }
  function reset(){keys.clear();pad.x=pad.y=0;state.inputFacing=undefined;state.passivePush=false}
  function pier(){
    if(!passenger||aboard()||state.flight||state.air||state.swimming||state.ride||state.ragdoll)return
    return passengerStops.find(s=>Math.abs(p.y-s.y)<.24&&(p.x-s.x)**2+(p.z-s.z)**2<3.3**2)
  }
  function visitPier(stop){
    if(!passengerStops.includes(stop)||aboard())return false
    return land(stop,false)
  }
  // Stay in the centre of the gangway, clear of the stacked freight.
  // The eastern landing is a raised solid above the water height field.
  function land(stop,leaving){
    for(const back of [0,.8,1.6]){
      const x=stop.x-back*Math.sin(stop.yaw),z=stop.z+back*Math.cos(stop.yaw)
      if(occupied?.(x,z,stop.y,.32))continue
      relocate({x,z,yaw:stop.yaw+(leaving?Math.PI:0),pitch:leaving&&state.thirdPerson?-.32:-.14},stop.y)
      return true
    }
    return false
  }
  // Carry the camera's look offset through bends, independently of the
  // passenger's heading. The hull and feet sample the same water datum.
  function onDeck(){
    const {x,y,z,u,v}=passenger.pose
    p.set(x,y-datum(x,z),z)
    const heading=Math.atan2(u,-v)
    if(state.boatYaw===undefined)state.yaw=heading
    else{
      const turn=heading-state.boatYaw
      state.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))
    }
    state.boatYaw=heading
    state.ferry=passenger.arrived?passenger.to.name:'汴河客船'
  }
  function board(stop){
    const from=pier()
    if(!from||!passenger.start(from,stop))return false
    reset()
    velocity.setScalar(0)
    state.onPunt=true
    state.falling=false
    state.immersion=state.swimSpeed=cameraStep=0
    state.pitch=state.thirdPerson?-.23:-.04
    state.zoom=1
    onDeck()
    return true
  }
  function dock(){
    if(!passenger?.occupied||passenger.arrived)return false
    passenger.finish()
    onDeck()
    return true
  }
  function disembark(){
    if(!passenger?.arrived)return false
    return land(passenger.to,true)
  }
  function leap(){
    if(state.ragdoll||state.swimming||aboard())return
    if(state.ride){
      if(state.ride.mode!=='riding'||state.air)return
      state.air=true
      velocity.y=6.8
      return
    }
    if(state.flight||jumps>=3)return
    velocity.y=jumps===0?12.7:11.7
    jumps++
    state.jumpId++
    state.air=true
  }
  function fly(){
    if(state.ride||state.ragdoll||aboard())return false
    state.flight=!state.flight
    state.air=true
    velocity.y=state.flight?5:0
    return state.flight
  }
  function blocked(x,z){
    if(x<bounds.west||x>bounds.east||z<bounds.north||z>bounds.south)return true
    if(p.y<1.03){
      if(Math.abs(x)<139&&!opening(x)&&Math.abs(z)<14.5&&Math.abs(p.z)>=14.5&&!nearBridge(x,z))return true
    }
    for(const b of bridges){
      if(Math.abs(z-b.z)>b.run||Math.abs(p.x-b.x)>b.width/2)continue
      if(Math.abs(x-b.x)>b.width/2-.37&&p.y<deckY(b,z)+1.06)return true
    }
    // Haul out through a rail gap, onto a dock or at an outer bank.
    if(state.swimming&&(Math.abs(x)>=139||Math.abs(z)>118||opening(x)&&Math.abs(z)>=10.9&&Math.abs(z)<14.5)){
      const edge=ground(x,z)
      if((edge===0||edge===-.064)&&!nearBridge(x,z))return height(x,z,p.y)>edge+.15
    }
    // The height step below allows continuous mud slopes, but rejects a vertical quay.
    if(p.y<-.49&&ground(x,z)>=0)return true
    return height(x,z,p.y,state.ride ? .48 : .24,state.ride?2.65:1.84)>p.y+.45
  }
  function tick(dt,tour){
    const held=(a,b)=>Number(keys.has(a)||keys.has(b))
    const sideways=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+pad.x
    const forward=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+pad.y
    if(ferry&&(ferry.busy||state.ferry||Math.abs(p.x-crossing.x)<3)){
      const walkZ=sideways*Math.sin(state.yaw)-forward*Math.cos(state.yaw)
      if(ferry.step(dt,state,velocity,walkZ))return
    }
    if(passage&&(passage.busy||Math.abs(p.x-rainbow.x)<126)){
      const walkX=sideways*Math.cos(state.yaw)+forward*Math.sin(state.yaw)
      if(passage.step(dt,state,velocity,walkX))return
    }
    if(riding.advance(dt))return
    const mounted=state.ride?.mode==='riding'
    const sprint=held('ShiftLeft','ShiftRight')||(tour&&!!motor&&!state.flight)
    const {flight,yaw,swimming}=state
    const speed=swimming?(sprint?2.85:1.65):mounted?(sprint?13:7):flight?(sprint?24:13):state.glide?11:motor?(sprint?5.5:1.1):sprint?8.5:5
    const magnitude=Math.hypot(sideways,forward)
    // Same convention as contactFacing. A solver push can reverse travel
    // for several frames after the player has released every movement key.
    state.inputFacing=magnitude>.05?-(yaw+Math.atan2(sideways,forward)):undefined
    if(!swimming&&!mounted&&motor&&!flight&&!state.glide){
      motor(dt,p,yaw,sideways,forward,sprint,velocity)
      // Ecctrl normalizes its joystick. Restore the analog speed for touch and tours.
      if(magnitude>0&&magnitude<1){
        const limit=Math.min(1,speed*magnitude/Math.max(.001,Math.hypot(velocity.x,velocity.z)))
        velocity.x*=limit
        velocity.z*=limit
      }
    }else if(mounted){
      // One heading for the horse, saddle, avoidance and collision shapes.
      // Shed speed before a tight turn instead of sliding sideways.
      const r=state.ride
      const old=Math.hypot(velocity.x,velocity.z)
      const head=r.heading??r.yaw??yaw
      const desired=magnitude?yaw+Math.atan2(sideways,forward):head
      const angle=Math.atan2(Math.sin(desired-head),Math.cos(desired-head))
      const limit=dt*(state.air?.85:MathUtils.lerp(4.6,1.32,MathUtils.smoothstep(old,1,13)))
      r.heading=head+clamp(angle,-limit,limit)
      const target=speed*Math.min(1,magnitude)*(1-.80*MathUtils.smoothstep(Math.abs(angle),.3,2.4))
      r.speed=MathUtils.damp(old,target,target>old?5:6.5,dt)
      velocity.x=Math.sin(r.heading)*r.speed
      velocity.z=-Math.cos(r.heading)*r.speed
    }else{
      const c=Math.cos(yaw),s=Math.sin(yaw)
      const f=speed/Math.max(1,magnitude),k=1-Math.exp(-dt*(swimming?4:16))
      velocity.x+=((sideways*c+forward*s)*f-velocity.x)*k
      velocity.z+=((sideways*s-forward*c)*f-velocity.z)*k
    }
    const x=p.x+velocity.x*dt,z=p.z+velocity.z*dt
    const oldBase=datum(p.x,p.z)
    const vx=velocity.x,vz=velocity.z
    if(!blocked(x,p.z))p.x=x
    else velocity.x=0
    if(!blocked(p.x,z))p.z=z
    else velocity.z=0
    if(!mounted&&!flight&&!swimming&&!state.air&&(vx!==velocity.x||vz!==velocity.z)){
      const blockedSpeed=Math.hypot(vx-velocity.x,vz-velocity.z)
      state.pressure=Math.max(state.pressure,blockedSpeed/Math.max(.12,Math.hypot(vx,vz)))
      state.contactFacing=Math.atan2(-vx,-vz)
    }
    if(state.air||flight)p.y+=oldBase-datum(p.x,p.z)
    const land=height(p.x,p.z,p.y)
    state.glide=flight||!mounted&&(velocity.y<0&&keys.has('Space')&&state.air)
    if(flight){
      const rise=held('Space','KeyE')-held('ControlLeft','KeyQ')
      velocity.y+=(rise*10-velocity.y)*(1-Math.exp(-dt*7))
    }else{
      velocity.y=Math.max(velocity.y-dt*20,state.glide?-2.65:-30)
    }
    state.falling=velocity.y<0
    ceiling=157
    for(const o of fixed(p.x,p.z,.24)){
      if(o.min<=p.y||Math.abs(o.x-p.x)>o.w+.24||Math.abs(o.z-p.z)>o.d+.24)continue
      if(o.roof?.section||o.roof?.collar&&inCollar(o,p.x,p.z,.24))continue
      ceiling=Math.min(ceiling,o.min+(o.shift??0)+datum(o.x,o.z)-datum(p.x,p.z)-(mounted?2.65:1.87))
    }
    if(districts&&velocity.y>0&&p.y<12.24){
      const body=mounted?2.65:1.84
      const soffit=shopContact(p.x,p.z,mounted?.48:.24,p.y+body,true)
      ceiling=Math.min(ceiling,soffit-body-.025)
      for(const g of gardensAt(p.x,p.z))for(const part of g.solids){
        if(part.min>p.y&&inside(part,p.x,p.z,part.w+.24,part.d+.24)){
          const y=part.min+datum(part.x,part.z)-datum(p.x,p.z)
          ceiling=Math.min(ceiling,y-body-.025)
        }
      }
    }
    const next=p.y+velocity.y*dt
    if(next>=ceiling)velocity.y=Math.min(0,velocity.y)
    const grounded=next<=land||(!state.air&&!flight&&velocity.y<=0&&next-land<.46)
    if(grounded){
      if(state.air&&!mounted&&!flight&&land!==waterAnchor){
        state.landingSpeed=Math.max(0,-velocity.y)
        if(velocity.y< -24.5)state.hardLanding=true
      }
      if(land===waterAnchor&&!flight&&state.ride)state.ride=null
      p.y=land;velocity.y=Math.max(0,velocity.y)
      jumps=0;state.air=false
    }else{
      p.y=Math.min(next,ceiling);state.air=true
    }
    const wet=state.swimming
    state.immersion=MathUtils.damp(state.immersion,wet?1:0,wet?10:8,dt)
    if(!wet&&state.immersion<.001)state.immersion=0
    state.swimSpeed=MathUtils.damp(state.swimSpeed,wet?Math.min(1,Math.hypot(velocity.x,velocity.z)/2.85):0,7,dt)
    if(wet)state.stroke+=dt*(.5+.65*state.swimSpeed)
  }
  function move(dt,tour=false){
    previousReach=lastReach
    returnBlend=1-Math.exp(-7*dt)
    state.pressure=0
    state.inputFacing=undefined
    state.passivePush=false
    const airborne=state.air
    state.landed=false
    state.landingSpeed=0
    if(state.ragdoll){cameraStep=0;velocity.setScalar(0);return}
    if(passenger?.occupied){
      passenger.step(dt)
      onDeck()
      return
    }
    const before=state.worldY
    const steps=Math.ceil(dt*90)
    for(let j=0;j<steps;j++)tick(dt/steps,tour)
    state.onPunt=!!passage?.occupied
    state.landed=airborne&&!state.air
    // Filter abrupt walkable steps once per simulation frame. aim() can
    // run twice after crowd resolution and must always give the same view.
    if(!state.thirdPerson||state.lensHeight!==undefined||state.ride||state.swimming||state.flight){
      cameraStep=0
    }else{
      const rise=state.worldY-before
      if(!airborne&&!state.air&&Math.abs(rise)>.08&&Math.abs(rise)<=.46)
        cameraStep=clamp(cameraStep-rise,-.46,.46)
      cameraStep*=Math.exp(-9*dt)
      if(Math.abs(cameraStep)<.0001)cameraStep=0
    }
  }
  // Commit a body contact before animation/camera sampling. Keep the
  // wall and shoreline checks authoritative when a shoulder hit slides.
  function resolveContact(start,dx,dz,speed){
    if(passenger?.occupied||passage?.occupied)return
    const desiredX=p.x-start.x,desiredZ=p.z-start.z
    const length=Math.hypot(desiredX,desiredZ)
    // A pedestrian may nudge an idle capsule well after the catch step.
    // Keep the physical separation, without treating it as a new stride.
    state.passivePush=state.inputFacing===undefined&&length<.001
    if(length>.0001){
      const fraction=(desiredX*dx+desiredZ*dz)/(length*length)
      state.pressure=clamp(1-fraction,0,1)
      state.contactFacing=Math.atan2(-desiredX,-desiredZ)
    }
    const altitude=state.worldY
    p.copy(start)
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12))
    for(let i=0;i<n;i++){
      const x=p.x+dx/n,z=p.z+dz/n
      if(blocked(x,z))break
      p.x=x;p.z=z
      p.y=state.air?altitude-datum(x,z):height(x,z,p.y)
    }
    // Keep tangential momentum, but never feed depenetration velocity
    // back into Ecctrl (especially after spawning in a crowd).
    const projection=velocity.x*speed.x+velocity.z*speed.z
    const ratio=projection<=0?0:Math.min(1,projection/(speed.x**2+speed.z**2))
    velocity.x=speed.x*ratio
    velocity.z=speed.z*ratio
  }
  const boom=new Vector3(),view=new Frustum(),clip=new Matrix4(),horseBounds=new Sphere(new Vector3(),2)
  const {screenAt,inside:inWorkshop}=workshopCamera(sites)
  function cameraHeight(x,z,y,r){
    // A bridge's walkable surface is solid from above. A low lens may
    // pass below the beams while the ferry is in the central opening.
    if(passenger?.occupied){
      const bridge=nearBridge(x,z)
      if(bridge&&y+.15<deckY(bridge,z)-1.15)return waterAnchor
    }
    return screenAt(x,z,y,r)?Infinity:worldHeight(x,z,y,r,.3)
  }
  function cameraReach(eye,reach){
    // A near miss should already shorten the boom. Measure the spare
    // lateral clearance around each sample, with a hard core for walls.
    let limit=reach
    for(let d=.1;d<=limit+.1;d+=.1){
      const x=p.x+boom.x*d,z=p.z+boom.z*d,y=eye+boom.y*d-.15
      const slope=.24*Math.min(1,d)
      let low=0,high=Math.max(0,limit-d+.1)
      if(cameraHeight(x,z,y,.15+slope*high)<=y)continue
      if(cameraHeight(x,z,y,.15)>y)return Math.min(limit,d-.1)
      while(high-low>.04){
        const mid=(low+high)/2
        if(cameraHeight(x,z,y,.15+slope*mid)>y)high=mid
        else low=mid
      }
      limit=Math.min(limit,d-.1+low)
    }
    return limit
  }
  function aim(camera){
    camera.position.copy(p)
    const seat=state.ride?.seat??0
    camera.position.y=state.lensHeight??(state.worldY+1.67+.65*seat+(state.thirdPerson?cameraStep:0)-state.immersion*(state.thirdPerson ? .97 : 1.42))
    // Level the boom before it reaches a low arch. Keep the player's
    // requested pitch intact so it returns smoothly on the far side.
    let arch=0
    if(passenger?.occupied&&state.thirdPerson){
      for(const b of bridges){
        if(b.rise>3.3||Math.abs(p.z-b.z)>b.run)continue
        const gap=Math.abs(p.x-b.x)-b.width/2
        arch=Math.max(arch,1-MathUtils.smoothstep(gap,4,13))
      }
    }
    const pitch=MathUtils.lerp(state.pitch,Math.max(-.04,state.pitch),arch)
    camera.rotation.set(pitch,-state.yaw,state.bankAngle??0,'YXZ')
    state.cameraDistance=0
    if(state.thirdPerson){
      boom.set(0,0,1).applyQuaternion(camera.quaternion)
      const court=state.ride||state.flight||state.lensHeight!=null||state.swimming?0:courtBlend(p)
      camera.position.y-=.105*court
      let range=(4.25+1.85*seat-.76*court)/state.zoom
      if(arch){
        const under=3-2*Math.abs(Math.sin(state.yaw-state.boatYaw))
        range=MathUtils.lerp(range,Math.min(range,under),arch)
      }
      if(passenger?.occupied&&boom.y<0)range=Math.min(range,(camera.position.y+.55)/-boom.y)
      const reach=cameraReach(camera.position.y,range)
      // Never ease through a wall. Only damp the return to open space.
      state.cameraDistance=reach>previousReach?MathUtils.lerp(previousReach,reach,returnBlend):reach
      camera.position.addScaledVector(boom,state.cameraDistance)
      // Slide to an over-the-shoulder view as the wall closes in.
      const tight=state.cameraDistance<.9&&!state.ride&&!state.flight&&state.lensHeight==null&&inWorkshop(p.x,p.z,state.worldY)
      const close=tight?1-MathUtils.smoothstep(state.cameraDistance,.28,.9):0
      // At the top landing a full shoulder slide can leave the hero outside
      // the frame. Lower the lens on the cleared side, retaining the pitch.
      if(close&&cameraHeight(camera.position.x,camera.position.z,camera.position.y-.15-.24*close,.15)<=camera.position.y-.15-.24*close)
        camera.position.y-=.24*close
      const shift=.32*(1-close)*(1-MathUtils.smoothstep(state.cameraDistance,.35,1.65))
      if(shift>0){
        const eye=camera.position,dx=Math.cos(state.yaw),dz=Math.sin(state.yaw)
        for(let i=0;i<4;i++){
          const x=eye.x+dx*shift/4,z=eye.z+dz*shift/4
          if(cameraHeight(x,z,eye.y-.15,.15)>eye.y-.15)break
          eye.x=x;eye.z=z
        }
      }
    }
    lastReach=state.thirdPerson?state.cameraDistance:Infinity
    const zoom=state.thirdPerson?1:state.zoom
    if(camera.zoom!==zoom){
      camera.zoom=zoom
      camera.updateProjectionMatrix()
    }
    const horse=state.departure
    if(horse){
      camera.updateMatrixWorld()
      view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
      horseBounds.center.set(horse.x,horse.y+datum(horse.x,horse.z)+1,horse.z)
      horse.offscreen=!view.intersectsSphere(horseBounds)
    }
  }
  go(0)
  return {state,keys,pad,ridgeSupport,setOccupancy,reset,move,go,fly,leap,aim,height,worldHeight,resolveContact,
    passenger,pier,visitPier,board,dock,disembark,
    ride:()=>aboard()?'请在靠岸后上下马':state.swimming?'请先游到岸上':state.ragdoll?'请先起身':riding.toggle()}
}
