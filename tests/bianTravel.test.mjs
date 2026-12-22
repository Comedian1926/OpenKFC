import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshBasicMaterial,PerspectiveCamera} from 'three'
import {createTravel,ground} from '../src/travel.js'
import {passengerService,passengerStops,voyageDuration} from '../src/capital/bianPassenger.js'
import {eastLandings} from '../src/capital/eastLandings.js'
import {crossing,ferryService} from '../src/capital/westFerry.js'
import {puntSize,rainbowFerry} from '../src/capital/rainbowFerry.js'

// Keep the actual raised eastern deck, piles and rails. The terrain alone
// puts the passenger in the river immediately after the first walking tick.
const solids=[]
eastLandings(new Group(),{
  wood:new MeshBasicMaterial(),stone:new MeshBasicMaterial(),reed:new MeshBasicMaterial()
},true,solids)
const [west,middle,east]=[...passengerStops].sort((a,b)=>a.x-b.x)
function setup(){
  const bianPassenger=passengerService(),ferry=ferryService(),passage=rainbowFerry()
  const travel=createTravel(solids,null,[],{at:()=>[],bianPassenger,ferry,rainbowFerry:passage})
  assert.equal(travel.passenger,bianPassenger)
  return {travel,ferry,passage}
}
function walk(travel,key,frames){
  travel.keys.add(key)
  for(let i=0;i<frames;i++)travel.move(1/60)
  travel.keys.delete(key)
}
function ashore(travel,stop){
  const {state:{p},passenger}=travel
  assert.equal(passenger.occupied,false)
  assert.equal(travel.state.onPunt,false)
  assert.equal(travel.state.swimming,false)
  assert.equal(travel.state.air,false)
  assert.equal(travel.pier(),stop)
  assert.ok(Math.abs(p.y-travel.height(p.x,p.z,p.y))<.01)
}

test('walk from the street, pass under Zhou Bridge, wait on deck and walk off before returning',()=>{
  const {travel}=setup()
  const {state,passenger,keys,pad}=travel,{p}=state
  p.set(-45,0,-19)
  state.yaw=Math.PI
  assert.equal(travel.pier(),undefined)
  assert.equal(travel.board(middle),false)
  walk(travel,'KeyW',80)
  ashore(travel,west)
  assert.equal(travel.board(west),false)
  assert.equal(travel.board(middle),true)
  assert.equal(travel.board(east),false)
  assert.equal(passenger.from,west)
  assert.equal(passenger.to,middle)
  assert.equal(travel.disembark(),false)
  keys.add('KeyW')
  pad.x=1
  travel.leap()
  travel.fly()
  travel.ride()
  const camera=new PerspectiveCamera()
  let underBridge=false
  for(let i=0;i<30*60&&!passenger.arrived;i++){
    travel.move(1/60)
    assert.equal(state.onPunt,true)
    assert.equal(state.air||state.flight||state.swimming,false)
    assert.ok(!state.ride)
    if(Math.abs(p.x)<1){
      underBridge=true
      assert.ok(ground(p.x,p.z)>2)
      travel.aim(camera)
      assert.ok(state.worldY<0&&camera.position.y>0&&camera.position.y<ground(p.x,p.z))
      const before=p.clone()
      travel.resolveContact(before,1,0,{x:1,z:0})
      assert.deepEqual(p,before)
    }
  }
  assert.ok(underBridge)
  assert.equal(passenger.arrived,true)
  assert.equal(state.ferry,middle.name)
  assert.equal(passenger.remaining,0)
  const berth=p.clone()
  for(let i=0;i<300;i++)travel.move(1/60)
  assert.ok(p.distanceTo(berth)<.1)
  assert.equal(passenger.occupied,true)
  assert.equal(travel.disembark(),true)
  assert.equal(travel.disembark(),false)
  assert.equal(keys.size,0)
  assert.deepEqual(pad,{x:0,y:0})
  const landing=p.clone()
  travel.move(.2)
  assert.ok(p.distanceTo(landing)<.01)
  ashore(travel,middle)
  walk(travel,'KeyW',72)
  assert.ok(p.z<landing.z-5)
  assert.equal(travel.board(west),false)
  walk(travel,'KeyS',76)
  assert.equal(travel.board(west),true)
  travel.dock()
  assert.equal(passenger.arrived,true)
  assert.equal(travel.disembark(),true)
  ashore(travel,west)
  travel.leap()
  assert.equal(state.air,true)
})

test('eastbound and westbound crossings follow the river and carry a third-person camera below the low bridge',()=>{
  const {travel}=setup()
  const {state,passenger}=travel,{p}=state
  const camera=new PerspectiveCamera(54,16/9,.06,2400)
  travel.visitPier(west)
  state.thirdPerson=true
  for(const stop of [east,west]){
    assert.equal(travel.board(stop),true)
    state.yaw+=.2
    let low=false,bend=false,open=false,previousReach
    for(let i=0;i<120*30&&!passenger.arrived;i++){
      const prev=p.clone(),remaining=passenger.remaining
      travel.move(1/30)
      assert.ok(passenger.remaining<=remaining)
      assert.ok(p.distanceTo(prev)<1,'the boat skipped a section of the channel')
      const {x,z,u,v}=passenger.pose
      assert.ok(Math.hypot(p.x-x,p.z-z)<.05)
      const heading=Math.atan2(u,-v)
      assert.ok(Math.cos(state.yaw-heading-.2)>.999,'look offset changed in a bend')
      assert.ok(Math.abs(state.worldY-passenger.pose.y)<.05)
      assert.ok(state.onPunt&&!state.swimming)
      if(p.z>90&&p.z<110&&Math.abs(p.x-224)<12)bend=true
      if(i%3===0){
        travel.aim(camera)
        if(previousReach!==undefined){
          assert.ok(Math.abs(state.cameraDistance-previousReach)<.5,'camera snapped at a bridge')
        }
        previousReach=state.cameraDistance
        assert.ok(camera.position.distanceTo(p)<7)
        if(Math.abs(p.x-82)<1){
          low=true
          assert.ok(camera.position.y<2)
          assert.ok(state.cameraDistance<4)
        }
        if(p.x>105&&p.x<130&&state.cameraDistance>3.5)open=true
      }
    }
    assert.ok(low,'route missed the low bridge')
    assert.ok(bend,'route missed the north-south section')
    assert.ok(open,'camera stayed too close on open water')
    assert.equal(passenger.arrived,true)
    assert.equal(travel.disembark(),true)
    travel.move(1/60)
    ashore(travel,stop)
    if(stop===east){
      assert.ok(ground(p.x,p.z)<-1)
      assert.ok(Math.abs(p.y-.1)<.01)
      const landing=p.clone()
      walk(travel,'KeyW',72)
      assert.ok(p.distanceTo(landing)>5&&!state.swimming)
      walk(travel,'KeyS',76)
      ashore(travel,east)
    }
  }
})

test('boarding checks current movement state and permits retry after recovery',()=>{
  const {travel}=setup()
  const {state,passenger}=travel
  for(const action of ['leap','fly','ride','ragdoll','swim']){
    travel.visitPier(west)
    if(action==='ragdoll')state.ragdoll=true
    else if(action==='swim'){
      walk(travel,'KeyW',49)
      assert.ok(state.swimming)
    }else travel[action]()
    assert.equal(travel.pier(),undefined,action)
    assert.equal(travel.board(east),false,action)
    assert.equal(passenger.occupied,false)
  }
  travel.visitPier(west)
  assert.equal(travel.board(east),true)
})

test('a map jump releases the passenger and does not pull the player back at arrival',()=>{
  const {travel}=setup()
  const {state,passenger}=travel,{p}=state
  const start=p.clone()
  travel.visitPier(middle)
  assert.equal(travel.board(east),true)
  travel.move(1)
  travel.reset()
  const before=p.clone(),remaining=passenger.remaining
  travel.move(0)
  assert.deepEqual(p,before)
  assert.equal(passenger.remaining,remaining)
  travel.move(.5)
  assert.ok(passenger.remaining<remaining)
  travel.go(0)
  assert.equal(passenger.occupied,false)
  assert.equal(state.onPunt,false)
  assert.equal(travel.disembark(),false)
  travel.move(voyageDuration(middle,east)+1)
  assert.deepEqual(p,start)
  travel.visitPier(east)
  assert.equal(travel.board(west),true)
  assert.equal(travel.visitPier(middle),false)
  assert.equal(passenger.to,west)
})

test('a blocked landing keeps control on board until an alternate dry spot opens',()=>{
  const {travel}=setup()
  const {state:{p},passenger}=travel
  travel.visitPier(middle)
  assert.equal(travel.board(east),true)
  travel.dock()
  const berth=p.clone()
  travel.setOccupancy(()=>true)
  assert.equal(travel.disembark(),false)
  travel.move(.5)
  assert.equal(passenger.arrived,true)
  assert.equal(passenger.occupied,true)
  assert.deepEqual(p,berth)
  const blocked=(x,z)=>Math.hypot(x-east.x,z-east.z)<.55
  travel.setOccupancy(blocked)
  assert.equal(travel.disembark(),true)
  travel.move(.1)
  assert.ok(!blocked(p.x,p.z))
  assert.ok(Math.abs(p.y-.1)<.01)
  ashore(travel,east)
})

test('bridge pedestrians and the two existing walk-on ferries retain their own support',()=>{
  const {travel,ferry,passage}=setup()
  const {state,passenger}=travel
  travel.go(1)
  walk(travel,'KeyW',90)
  assert.ok(state.p.y>3)
  assert.equal(state.p.y,ground(state.p.x,state.p.z))
  travel.go(0)
  state.p.set(crossing.x,crossing.deck,crossing.z-crossing.stop-1)
  state.yaw=Math.PI
  walk(travel,'KeyW',36)
  assert.equal(ferry.occupied,true)
  assert.equal(passenger.occupied,false)
  travel.go(0)
  state.p.set(passage.pose.x-1,puntSize.deck,passage.pose.z)
  state.yaw=Math.PI/2
  walk(travel,'KeyW',36)
  assert.equal(passage.occupied,true)
  assert.equal(passenger.occupied,false)
})
