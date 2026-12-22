import {createElement as h,createRef,Suspense,useEffect} from 'react'
import {createRoot,extend} from '@react-three/fiber'
import {Physics,RigidBody,CuboidCollider,useRapier} from '@react-three/rapier'
import {Ecctrl} from 'ecctrl'
import {Vector3,Object3D,Group} from 'three'

// Run only the controller in Fiber. Positive physics priority steps Rapier
// after Ecctrl and leaves all drawing to the city's existing film pipeline.
export async function createMotor(renderer){
  extend({Object3D,Group})
  const root=createRoot(renderer.domElement)
  await root.configure({gl:renderer,frameloop:'never',dpr:renderer.getPixelRatio(),
    size:{width:innerWidth,height:innerHeight,top:0,left:0}})
  const ref=createRef()
  let ready
  const mounted=new Promise(resolve=>{ready=resolve})
  function Ready(){
    const {rapier}=useRapier()
    useEffect(()=>{ready(rapier)},[rapier])
    return null
  }
  // A flat support plane isolates horizontal acceleration and braking from
  // the city's analytic bridge/roof heights and multi-jump vertical motion.
  const store=root.render(h(Suspense,{fallback:null},
    h(Physics,{timeStep:'vary',interpolate:false,updatePriority:1},
      h(RigidBody,{type:'fixed',colliders:false},
        h(CuboidCollider,{args:[8,.5,8],position:[0,-.5,0]})),
      h(Ecctrl,{ref,position:[0,.8,0],useCustomForward:true,enableToggleRun:false,
        maxWalkVel:1.1,maxRunVel:5.5,autoBalance:false,lockRotations:true,
        accDeltaTime:.55,decDeltaTime:.72,airDragFactor:1,canSleep:false}),
      h(Ready))))
  const rapier=await mounted
  const forward=new Vector3()
  let clock=0
  function step(dt,_p,yaw,x,y,run,velocity){
    const controller=ref.current,body=controller.body
    const pos=body.translation(),v=body.linvel()
    // This isolated simulation supplies horizontal velocity only. Keep its
    // ground probe local so braking also works kilometres from Zhou Bridge.
    // Travel owns world position, terrain and collisions.
    body.setTranslation({x:0,y:pos.y,z:0},true)
    body.setLinvel({x:velocity.x,y:v.y,z:velocity.z},true)
    controller.setForwardDir(forward.set(Math.sin(yaw),0,-Math.cos(yaw)))
    controller.setMovement({joystick:{x,y},run:!!run})
    store.getState().advance(clock+=dt,false)
    const next=body.linvel()
    velocity.x=next.x
    velocity.z=next.z
  }
  step.rapier=rapier
  return step
}
