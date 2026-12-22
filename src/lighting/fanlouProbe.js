import * as T from 'three'
import {expand,unpack} from '../loading/archive.js'

// PMREMGenerator's 64-pixel faces and its six extra roughness levels are
// stored as a Three CubeUV atlas. Only one time slot needs a GPU allocation.
const width=336,height=256,channels=4
const stride=width*height*channels
export function decodeFanlouProbe(compressed){
  const bytes=unpack(compressed)
  if(bytes.byteLength!==4*stride*2)throw new Error('Bad Fanlou reflection atlas size')
  const data=new Uint16Array(bytes.buffer,bytes.byteOffset,4*stride)
  const texture=new T.DataTexture(data.subarray(0,stride),width,height,T.RGBAFormat,T.HalfFloatType)
  texture.name='樊楼·檐下反射'
  texture.minFilter=texture.magFilter=T.LinearFilter
  texture.mapping=T.CubeUVReflectionMapping
  texture.needsUpdate=true
  let active=0
  return {texture,set(phase){
    if(!Number.isInteger(phase)||phase<0||phase>=4)throw new RangeError('Invalid reflection phase')
    if(active===phase)return
    texture.image.data=data.subarray(phase*stride,(phase+1)*stride)
    texture.needsUpdate=true
    active=phase
  }}
}

export async function loadFanlouProbe(){
  const response=await fetch(new URL('./fanlou-probe.bin',import.meta.url))
  if(!response.ok)throw new Error('Could not load the Fanlou reflection atlas')
  return decodeFanlouProbe(await expand(response))
}

// Average in linear light before filtering rough reflections. One invalid
// subpixel on a grazing trim would otherwise spread through the GGX pyramid.
// A direction with no measured radiance is an error, never a black texel.
export function resolveFace(input,size,samples){
  const output=new Uint16Array(size*size*4)
  const span=size*samples
  if(input.length!==span*span*4)throw Error('Bad probe face size')
  let rejected=0
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    let r=0,g=0,b=0,count=0
    for(let v=0;v<samples;v++)for(let u=0;u<samples;u++){
      const i=4*((y*samples+v)*span+x*samples+u)
      const red=T.DataUtils.fromHalfFloat(input[i]),green=T.DataUtils.fromHalfFloat(input[i+1]),blue=T.DataUtils.fromHalfFloat(input[i+2])
      if(!Number.isFinite(red+green+blue)){rejected++;continue}
      r+=red;g+=green;b+=blue;count++
    }
    if(!count)throw Error('Unresolved reflection direction at '+x+','+y)
    // Three flips world X when sampling an uploaded cube vs a render target.
    // Exchange the +/-X faces below and reverse U on all six faces.
    const out=4*(y*size+size-1-x)
    output[out]=T.DataUtils.toHalfFloat(r/count)
    output[out+1]=T.DataUtils.toHalfFloat(g/count)
    output[out+2]=T.DataUtils.toHalfFloat(b/count)
    output[out+3]=0x3c00
  }
  if(rejected>span*span*.01)throw Error('Unstable reflection face')
  return {output,rejected}
}

export function captureFanlouProbe(scene,renderer){
  const size=64,samples=3,span=size*samples
  // A nested planar reflection restores a target without its cube-face
  // index. Capture to a flat buffer so water cannot overwrite a prior face.
  const source=new T.WebGLRenderTarget(span,span,{type:T.HalfFloatType})
  const camera=new T.PerspectiveCamera(-90,1,.12,320)
  camera.position.set(-20,2.71,-23.37)
  const last=renderer.getRenderTarget()
  const aim=new T.Vector3()
  const gen=new T.PMREMGenerator(renderer)
  const faces=[]
  let cube,probe
  try{
    const raw=new Uint16Array(span*span*4)
    let dropped=0
    for(let i=0;i<6;i++){
      aim.copy(camera.position)
      const axis=i>>1
      aim.setComponent(axis,aim.getComponent(axis)+(i%2?-1:1))
      if(axis===1)camera.up.set(0,0,i===2?-1:1)
      else camera.up.set(0,1,0)
      camera.lookAt(aim)
      renderer.setRenderTarget(source)
      renderer.render(scene,camera)
      renderer.readRenderTargetPixels(source,0,0,span,span,raw)
      const {output,rejected}=resolveFace(raw,size,samples)
      dropped+=rejected
      faces[i<2?1-i:i]=new T.DataTexture(output,size,size,T.RGBAFormat,T.HalfFloatType)
    }
    console.info('Fanlou reflection samples rejected',dropped,'of',6*span*span)
    cube=new T.CubeTexture(faces)
    cube.type=T.HalfFloatType
    cube.generateMipmaps=false
    cube.minFilter=T.LinearFilter
    cube.needsUpdate=true
    probe=gen.fromCubemap(cube)
    if(probe.width!==width||probe.height!==height)throw Error('Unexpected PMREM layout')
    const pixels=new Uint16Array(stride)
    renderer.readRenderTargetPixels(probe,0,0,width,height,pixels)
    return new Uint8Array(pixels.buffer)
  }finally{
    renderer.setRenderTarget(last)
    source.dispose()
    cube?.dispose()
    for(const face of faces)face.dispose()
    probe?.dispose()
    gen.dispose()
  }
}
