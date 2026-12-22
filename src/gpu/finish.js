import {marketWest,marketEast,marketZ} from '../capital/stoneMarketPlan.js'
import {citySubmissions} from './submissions.js'
import {transport} from './transport.js'
import {RenderPipeline} from 'three/webgpu'
import {uniform,pass,vec3,vec4,mix,smoothstep,screenUV,getViewPosition,uv} from 'three/tsl'
import {courtWeight} from './teaCourt.js'
import {smaa} from 'three/addons/tsl/display/SMAANode.js'
import {ao} from 'three/addons/tsl/display/GTAONode.js'

// Reuse the same shaders and targets when automatic quality changes.
// Only filtered light and occlusion are downsampled here, never scene colour.
export function scaleLighting(contact,indirect,low,scale){
  const reduced=low||scale<=.7
  contact.resolutionScale=reduced?.5:scale<=.8?.625:.75
  contact.samples.value=reduced?8:scale<=.8?12:16
  indirect.setResolutionScale(contact.resolutionScale)
}

// Derive normals from the existing depth buffer. Keep the reflection
// camera out of the display pass, and tone map once after compositing.
export function finish(renderer,scene,camera,low,climate,air,sun,weatherMap,antialias=false,fast=false,sharing=null){
  const pipeline=new RenderPipeline(renderer)
  const view=pass(scene,camera)
  pipeline.submissions=citySubmissions(renderer,scene,view,sharing)
  // Keep the grade on the native colour buffer. Avoid creating or
  // executing any of the screen-space lighting passes in performance mode.
  const eye=uniform(camera.position)
  const ends=eye.x.sub((marketWest+marketEast)/2).abs().sub((marketEast-marketWest)/2)
  const street=smoothstep(0,18,ends.max(eye.z.sub(marketZ).abs().sub(6)).max(eye.y.sub(7))).oneMinus()
  const daylight=street.mul(smoothstep(.16,.64,sun.y)).mul(climate.w.oneMinus())
  const worldMatrix=uniform(camera.matrixWorld)
  let lit
  if(fast){
    const distance=view.getViewZNode().negate()
    const mist=smoothstep(39,159,distance).mul(smoothstep(240,450,distance).oneMinus())
    // Sample the street at the end of the boom, including on the approach
    // when the camera is still behind the western edge of the court.
    const focus=worldMatrix.mul(vec4(0,0,-3.5,1)).xyz
    const veil=mix(.245,.068,courtWeight(focus))
    lit=mix(view.getTextureNode('output').rgb,vec3(.53,.59,.66),mist.mul(daylight).mul(veil))
  }else{
    const {color,indirect}=transport(view,camera,low,climate,air,sun,weatherMap)
    const contact=ao(view.getTextureNode('depth'),null,camera)
    pipeline.scaleLighting=scale=>scaleLighting(contact,indirect,low,scale)
    pipeline.scaleLighting(1)
    contact.radius.value=.65
    contact.thickness.value=.7
    const distance=view.getViewZNode().negate()
    const strength=smoothstep(14,58,distance).oneMinus().mul(.49)
    lit=color.mul(mix(1,contact.getTextureNode().r,strength))
  }
  // The broad slate apron returns diffuse skylight into the arcades.
  // Roll it off on directly lit walls, with no additional pass or texture.
  const fill=daylight.mul(smoothstep(.015,.27,lit.g).oneMinus())
  const point=getViewPosition(uv(),view.getTextureNode('depth').r,uniform(camera.projectionMatrixInverse))
  const world=worldMatrix.mul(vec4(point,1)).xyz
  const shelter=smoothstep(3.7,8,world.z.sub(marketZ).abs())
  const localFill=mix(vec3(.008,.010,.014),vec3(.0045,.0042,.004),shelter)
  lit=lit.add(mix(vec3(.009,.013,.023),localFill,courtWeight(world)).mul(fill))
  const luma=lit.dot(vec3(.2126,.7152,.0722))
  const noon=smoothstep(.38,.65,sun.y).mul(climate.w.oneMinus())
  const shade=mix(vec3(.93,.976,1.045),vec3(.93,.967,1.109),noon)
  const grade=mix(shade,vec3(1.045,1.01,.95),smoothstep(.05,.74,luma))
  const edge=smoothstep(.1,.72,screenUV.sub(.5).length())
  const graded=vec4(mix(vec3(luma),lit,noon.mul(-.135).add(.91)).mul(grade).mul(edge.mul(-.18).add(1)),1)
  pipeline.outputNode=antialias?smaa(graded):graded
  return pipeline
}
