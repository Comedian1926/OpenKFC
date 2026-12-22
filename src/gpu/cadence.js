import {waterRange} from '../capital/waterSight.js'
import {riverWindow,riverWindows} from './riverWindow.js'
import {Matrix4,Vector3,Vector4,Quaternion,WebGLCoordinateSystem} from 'three'

// Map the virtual camera into hardware depth [0,1] on both backends.
// Its near plane follows the river, so ordinary perspective depth inversion
// would displace reflections at grazing angles.
export function reflectedClip(target,camera){
  target.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  if(camera.coordinateSystem===WebGLCoordinateSystem){
    const e=target.elements
    for(let i=2;i<16;i+=4)e[i]=(e[i]+e[i+1])*.5
  }
  return target
}

// Cache only the reflected image. Wind, fresnel, rain and the wave spectrum
// continue to animate in the main pass, including on a reused frame.
export function reflectionCadence(mirror,camera,water,low,slopeLimit,options){
  const base=mirror.reflector
  // Main-only microdetail is layer 1. The river has a matching low-poly
  // shoreline on layer 2. Preserve layer 4 for the GPU skyline source.
  const reflected=base.getVirtualCamera(camera)
  const window=slopeLimit?riverWindow(options,waterRange):null
  if(window)riverWindows.set(reflected,window)
  reflected.layers.disable(1)
  reflected.layers.enable(2)
  const render=base.updateBefore.bind(base)
  const position=new Vector3(),rotation=new Quaternion(),projection=new Matrix4()
  const clip=new Matrix4(),eye=new Vector4(0,0,-1,0)
  let width=0,height=0,age=Infinity,updates=0,reused=0,reprojected=0,level
  let renderedBank=0
  let skyFrames=0,previousRange=0,maxReuse=low?2:1
  const setReduced=value=>{maxReuse=low||value?2:1}
  const invalidate=()=>{age=Infinity}
  base.updateBefore=frame=>{
    const canvas=frame.renderer.domElement
    const y=water.matrixWorld?.elements[13]??0
    const elevation=camera.position.y-y
    const motion=camera.position.distanceToSquared(position)
    const angle=camera.quaternion.angleTo(rotation)
    const focal=Math.max(projection.elements[0],projection.elements[5])
    // Bound disocclusion at the banks and at the edge of the old view.
    // All limits refer to the most recent *render*, never an intervening use.
    // Distant canals subtend a smaller angle. Bound travel by the
    // closest displaced surface in BOTH views. Zoom narrows the budget.
    const range=water.userData?.nearestWater
    // Once the attachments exist, every fragment beyond the fade uses
    // only the sky. Invalidate the cached eye before a bank reappears.
    if(base.hasOutput&&Number.isFinite(range)&&range>=(options?.mirrorRange?.value??waterRange)&&
       canvas.width===width&&canvas.height===height){
      skyFrames++
      invalidate()
      return
    }
    const distance=Number.isFinite(range)?Math.min(previousRange,range):0
    const distant=Math.max(0,distance-15)/Math.max(1,camera.zoom||1)
    const travel=Math.max(Math.min(.16,Math.max(.015,elevation*.045)),Math.min(.85,distant*.014))
    // A long canal bounds box can touch the eye while only its far end
    // is in the lens. Permit one forward stride if BOTH clipped footprints
    // stay distant and the old depth and wave samples remain in bounds.
    // Several short steps can fit inside the same stride. Both position
    // and heading are still measured against the last rendered mirror.
    const stride=motion<=.56**2&&angle<.005&&renderedBank>=11&&
      Math.abs(camera.position.y-position.y)<.08&&
      (camera.position.x-position.x)*-camera.matrixWorld.elements[8]+
      (camera.position.z-position.z)*-camera.matrixWorld.elements[10]>.96*Math.sqrt(motion)
    const extra=distant<=20&&stride&&age>=maxReuse
    const limit=distant>20||stride?Math.max(maxReuse,3):maxReuse
    const refresh=age>=limit||water.forceUpdate||base.forceUpdate||
      !base.hasOutput||canvas.width!==width||canvas.height!==height||
      !projection.equals(camera.projectionMatrix)||level!==y||elevation<0||
      (motion>travel*travel&&!stride)||angle*focal>.058
    const slope=slopeLimit?.()
    if(!refresh)eye.set(camera.position.x,2*y-camera.position.y,camera.position.z,1).applyMatrix4(clip)
    if(!refresh&&(!window||window.contains(camera,y,slope,clip,eye))&&
       (!extra&&motion<=travel*travel||stride&&window.nearest>=11&&
        Math.sqrt(motion)*Math.max(1,camera.zoom)<=.05*Math.min(renderedBank,window.nearest))){
      age++
      reused++
      if(motion>1e-10||angle>1e-6)reprojected++
      return
    }
    window?.refresh(camera,y,slope)
    if(window&&!window.full&&!window.active.length&&base.hasOutput&&
       canvas.width===width&&canvas.height===height){
      skyFrames++
      invalidate()
      return
    }
    const result=render(frame)
    if(!base.hasOutput){invalidate();return result}
    position.copy(camera.position)
    rotation.copy(camera.quaternion)
    projection.copy(camera.projectionMatrix)
    reflectedClip(clip,reflected)
    // When the eye is unchanged, its clip-space xy and w are exactly zero.
    // This avoids subtracting kilometre-scale world positions in the shader.
    eye.set(0,0,-1,0)
    width=canvas.width
    height=canvas.height
    renderedBank=Number.isFinite(window?.nearest)?window.nearest:0
    previousRange=Number.isFinite(range)?range:0
    level=y
    age=0
    updates++
    water.forceUpdate=false
    return result
  }
  return {clip,eye,invalidate,setReduced,window:window?.stats,get skyFrames(){return skyFrames},get updates(){return updates},get reused(){return reused},get reprojected(){return reprojected}}
}

// Resolve asynchronously and never wait on the GPU in the animation loop.
// An unsupported/disjoint timestamp or a stale reading uses wall time.
export function gpuTimings(renderer){
  let pending=null,frame=0,updated=-100,average=0
  const {backend}=renderer
  const adaptiveTiming=backend.isWebGPUBackend&&backend.trackTimestamp
  // One owner for both query pools. The diagnostic panel consumes the same
  // asynchronous readback as the resolution governor, never a queue fence.
  function resolve(){
    const sent=frame,complete=timer.capture?.takeBatch()
    pending=Promise.allSettled([renderer.resolveTimestampsAsync('render'),renderer.resolveTimestampsAsync('compute')])
      .then(([draw,compute])=>{
        const ok=draw.status==='fulfilled'&&compute.status==='fulfilled'
        complete?.(ok)
        if(!ok){updated=-100;return}
        const ms=draw.value+(compute.value??0)
        if(Number.isFinite(ms)&&ms>.1&&ms<500){
          average=sent-updated>16?ms:average*.68+ms*.32
          updated=sent
        }
      }).finally(()=>{pending=null})
    return pending
  }
  const timer={
    capture:null,
    sample(){
      if(!backend.isWebGPUBackend||!backend.trackTimestamp||++frame%4||pending)return
      resolve()
    },
    async flush(){
      if(pending)await pending
      if(!pending&&timer.capture?.waiting)await resolve()
    },
    get ms(){return adaptiveTiming&&frame-updated<=16?average:0}
  }
  return timer
}
