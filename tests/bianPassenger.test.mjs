import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,MeshBasicMaterial} from 'three'
import {atX,transitPose} from '../src/capital/bianCourse.js'
import {nearWater,bridges} from '../src/capital/survey.js'
import {deckY} from '../src/layout.js'
import {passengerService,passengerStops,voyageDistance,voyageDuration} from '../src/capital/bianPassenger.js'
import {bianTraffic,grainCarrier} from '../src/capital/bianTraffic.js'

const [west,middle,east]=passengerStops
const legs=[[west,middle],[middle,east],[west,east]]

test('all six trips reverse the same course and stay occupied until released',()=>{
  for(const [a,b] of legs){
    const distance=voyageDistance(a,b),seconds=voyageDuration(a,b)
    assert.equal(voyageDistance(b,a),distance)
    assert.equal(voyageDuration(b,a),seconds)
    assert.ok(b===middle?distance>50&&distance<75:distance>460&&distance<550)
    for(const fraction of [0,.02,.25,.5,.98,1]){
      const out=passengerService(),back=passengerService()
      assert.ok(out.start(a,b)&&back.start(b,a))
      out.step(seconds*fraction)
      back.step(seconds*(1-fraction))
      const p=out.pose,q=back.pose
      assert.ok(Math.hypot(p.x-q.x,p.z-q.z,p.u+q.u,p.v+q.v)<1e-8)
      assert.ok(Math.abs(out.remaining+back.remaining-distance)<1e-8)
      assert.equal(out.arrived,fraction===1)
      assert.equal(out.occupied,true)
      assert.equal(out.start(b,a),false)
      out.release()
      assert.ok(out.start(b,a))
    }
  }
})

test('invalid starts, pause, interruption and skipping a trip leave no stale movement',()=>{
  const boat=passengerService()
  assert.equal(boat.start(west,west),false)
  assert.equal(boat.start(west,{}),false)
  boat.start(west,middle)
  boat.step(2)
  const pose={...boat.pose}
  boat.step(0)
  assert.deepEqual(boat.pose,pose)
  boat.release()
  boat.finish()
  boat.step(60)
  assert.equal(boat.occupied,false)
  assert.equal(boat.arrived,false)
  assert.equal(boat.to,null)
  assert.equal(boat.from,null)
  assert.equal(boat.remaining,0)
  boat.start(east,west)
  boat.finish()
  const docked={...boat.pose}
  boat.step(60)
  assert.deepEqual(boat.pose,docked)
  assert.equal(boat.throttle,0)
  assert.equal(boat.remaining,0)
  const returnTrip=passengerService()
  returnTrip.start(east,west)
  returnTrip.step(voyageDuration(east,west))
  assert.deepEqual(returnTrip.pose,docked)
})

// Include the flared gunwales. Test both hulls' local axes so a long
// carrier can meet the passenger boat anywhere, even across a bend.
const half=2.48,beam=1.11
function separated(p,c){
  const dx=p.x-c.x,dz=p.z-c.z
  const dot=Math.abs(p.u*c.u+p.v*c.v),cross=Math.abs(p.u*c.v-p.v*c.u)
  return Math.abs(dx*p.u+dz*p.v)>half+c.w*dot+c.d*cross||
    Math.abs(dx*p.v-dz*p.u)>beam+c.d*dot+c.w*cross||
    Math.abs(dx*c.u+dz*c.v)>c.w+half*dot+beam*cross||
    Math.abs(dx*c.v-dz*c.u)>c.d+beam*dot+half*cross
}

test('the punt clears the banks, moorings, convoy and bridge timbers along each leg',()=>{
  const moored=[
    [-44.5,-7.72,6.24,2,0],[-20,-8,4.2,1.18,.21],[30,-8.1,6.5,1.85,-.075],
    [53,-10.25,6.5,1.85,.038],[110,-7,6.5,1.85,0]
  ].map(([x,z,w,d,yaw])=>({x,z,w,d,u:Math.cos(yaw),v:-Math.sin(yaw)}))
  const convoy=[],end=atX(367)
  for(let s=atX(-45);s<end;s+=.5)convoy.push({...transitPose(s),w:5.64,d:1.24})
  for(const [a,b] of legs){
    const boat=passengerService()
    boat.start(a,b)
    const p=boat.pose
    for(let frame=0;frame<90*30;frame++){
      const {x,y,z,u,v}=p
      assert.ok(Math.abs(Math.hypot(u,v)-1)<1e-8)
      for(const l of [-half,half])for(const w of [-beam,beam]){
        const px=x+l*u-w*v,pz=z+l*v+w*u
        assert.ok(nearWater(px,pz))
        for(const bridge of bridges){
          if(Math.abs(bridge.x-px)<bridge.width/2+.5&&Math.abs(bridge.z-pz)<bridge.run){
            assert.ok(y+1.85<deckY(bridge,pz)-1)
          }
        }
      }
      for(const ship of moored)assert.ok(separated(p,ship))
      for(const ship of convoy){
        if(Math.abs(x-ship.x)<10&&Math.abs(z-ship.z)<10)assert.ok(separated(p,ship))
      }
      if(boat.arrived)break
      boat.step(1/30)
      assert.ok(Math.hypot(x-p.x,z-p.z)<.3)
      assert.ok(Math.abs(u*p.v-v*p.u)<.04)
    }
    assert.ok(boat.arrived)
  }
})

test('traffic draws the occupied punt at the player pose and returns its wake slot when docked',()=>{
  const scene=new Group(),mat=new MeshBasicMaterial()
  const art=new Proxy({},{get:()=>mat})
  const traffic=bianTraffic(scene,{heightAt:()=>-1},[new Group(),grainCarrier(art),new Group(),new Group()],true)
  const {passenger,tracks}=traffic,hull=scene.getObjectByName('汴河·州桥客船')
  assert.ok(!hull.visible&&hull.getObjectByName('汴河·艉橹'))
  traffic.setHour(3)
  passenger.start(west,middle)
  passenger.step(4)
  const p=passenger.pose
  traffic.update(10,p)
  assert.ok(hull.visible)
  assert.deepEqual(hull.position.toArray(),[p.x,p.y,p.z])
  assert.deepEqual(tracks[1].toArray(),[p.x,p.z,p.u,p.v])
  passenger.finish()
  traffic.update(11,p)
  assert.ok(hull.visible)
  assert.notEqual(tracks[1].x,p.x)
  passenger.release()
  traffic.update(12,p)
  assert.equal(hull.visible,false)
})
