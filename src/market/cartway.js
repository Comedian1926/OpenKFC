import * as T from 'three'
import {viewSelections} from '../capital/passBounds.js'
import {rng} from '../craft.js'
import {pavingWeather} from '../paving.js'

// A low crown of rammed earth over the stone foundation. Expose individual
// stones at the ragged shoulders, the quay crossing and the northern end.
// The wheel gauge and slow drift are shared by the relief and its pigment.
export function wagonLine(z){
  return .16*Math.sin(z*.24)+.094*Math.sin(z*.59)
}

// Derive a tangent normal from the same pebbles used by the colour pass.
// Central differences wrap across the texture edges and leave the large
// wheel grooves to the geometric normals.
function dirtNormal(mask){
  const {data,width,height}=mask.image
  const bytes=new Uint8ClampedArray(data.length)
  const elevation=(x,y)=>{
    const i=4*((y+height)%height*width+(x+width)%width)
    return data[i+1]*.24+data[i+2]*.88+data[i+3]*.69
  }
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const i=4*(y*width+x)
    const du=(elevation(x-1,y)-elevation(x+1,y))*.008
    const dv=(elevation(x,y-1)-elevation(x,y+1))*.008
    const scale=127/Math.sqrt(du*du+dv*dv+1)
    bytes[i]=128+du*scale
    bytes[i+1]=128+dv*scale
    bytes[i+2]=128+scale
    bytes[i+3]=255
  }
  const tex=new T.DataTexture(new Uint8Array(bytes.buffer),width,height)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.magFilter=T.LinearFilter
  tex.anisotropy=4
  tex.generateMipmaps=true
  tex.needsUpdate=true
  return tex
}

export function cartway(road){
  const material=road.clone()
  material.name='御街·夯土车道'
  const mask=pavingWeather.get(road.map)
  material.aoMap=material.roughnessMap=null
  material.normalMap=mask?dirtNormal(mask):null
  material.normalScale.setScalar(.92)
  material.roughness=.95
  const nx=216,nz=480
  const geo=new T.PlaneGeometry(9,86,nx,nz).rotateX(-Math.PI/2)
  const position=geo.attributes.position,uv=geo.attributes.uv
  const random=rng(832),smooth=T.MathUtils.smoothstep
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i)+68
    const width=3.75+.28*Math.sin(z*.53)+.12*Math.sin(z*2.1)+.24*(random()-.5)
    const margin=1-smooth(Math.abs(x),width-.42,width+.41)
    const end=smooth(z,25,32)*(1-smooth(z,104,111))
    const axle=Math.abs(Math.abs(x+wagonLine(z))-.84)
    const rim=Math.min(axle,Math.abs(axle-.19))
    const rut=(1-smooth(rim,0,.092))*(.86+.14*Math.sin(z*4.6+x))
    const lip=(1-smooth(Math.abs(rim-.082),0,.041))*.005
    const crown=.025+.009*(1-x*x/20)+.003*Math.sin(x*7+z*.3)+.004*(random()-.5)
    const height=(crown-.019*rut+lip+.007)*margin*end-.007
    position.setXYZ(i,x,height,z-68)
    uv.setXY(i,x*.317,z*.317)
  }
  geo.computeVertexNormals()
  // Retain the source UVs, normals and edge vertices at distance. Store
  // all three row layouts in one immutable element buffer, so the mirror
  // can select a different range without changing the main pass binding.
  const full=geo.index.count,mid=full+full/16
  const combined=new Uint32Array(mid+full/4)
  combined.set(geo.index.array)
  let offset=full
  for(const skip of [4,2])for(let j=0;j<nz;j+=skip)for(let i=0;i<nx;i+=skip){
    const a=j*(nx+1)+i,b=a+skip*(nx+1)
    combined[offset++]=a
    combined[offset++]=b
    combined[offset++]=a+skip
    combined[offset++]=b
    combined[offset++]=b+skip
    combined[offset++]=a+skip
  }
  geo.setIndex(new T.BufferAttribute(combined,1))
  const box=new T.Box3(new T.Vector3(-4.5,-.1,25),new T.Vector3(4.5,.1,111))
  const eye=new T.Vector3()
  const mesh=new T.Mesh(geo,material)
  mesh.position.z=68
  mesh.receiveShadow=true
  mesh.name=material.name
  // Index rows run from local z=-43 to +43. Intersect all six half
  // spaces with the full road width and a padded envelope of its relief.
  // Each pass has a different camera, including the oblique river mirror.
  const clip=new T.Matrix4(),frustum=new T.Frustum()
  viewSelections.add(mesh)
  mesh.onBeforeRender=function(_renderer,_scene,camera){
    geo.setDrawRange(0,full)
    if(!camera||camera.isArrayCamera)return
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(this.matrixWorld)
    frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
    let lo=-43,hi=43
    for(const {normal:{x,y,z},constant} of frustum.planes){
      const edge=-(constant+4.5*Math.abs(x)+.1*Math.abs(y)+.02)
      if(z>0)lo=Math.max(lo,edge/z)
      else if(z<0)hi=Math.min(hi,edge/z)
      else if(edge>0)hi=-Infinity
    }
    if(hi<lo){geo.setDrawRange(0,0);return}
    const start=Math.max(0,Math.floor((lo+43)*nz/86)-1)
    const end=Math.min(nz,Math.ceil((hi+43)*nz/86)+1)
    eye.setFromMatrixPosition(camera.matrixWorld)
    const zoom=Math.max(1,camera.projectionMatrix.elements[5]/1.96)
    const range=box.distanceToPoint(eye)/zoom
    // Keep the wheel tracks detailed under a high, steeply pitched camera.
    eye.y=0
    const skip=range>85?4:box.distanceToPoint(eye)>55*zoom?2:1
    if(skip>1){
      const first=Math.floor(start/skip),last=Math.ceil(end/skip)
      geo.setDrawRange((skip===4?full:mid)+first*(nx/skip)*6,(last-first)*(nx/skip)*6)
    }else geo.setDrawRange(start*nx*6,(end-start)*nx*6)
  }
  mesh.onAfterRender=()=>geo.setDrawRange(0,Infinity)
  return mesh
}
