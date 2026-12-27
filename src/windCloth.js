import * as T from 'three'

// One periodic strip of fabric in metres. Columns share wind pressure across
// neighbouring panels. The top row never participates in integration.
const cols=24, rows=12, step=1/60, spacing=1/rows
export function clothField(){
  const count=cols*(rows+1)
  const y=new Float32Array(count),z=new Float32Array(count)
  for(let i=0;i<count;i++)y[i]=-Math.floor(i/cols)*spacing
  const lastY=y.slice(),lastZ=z.slice()
  const data=new Uint16Array(count*4)
  const map=new T.DataTexture(data,cols,rows+1,T.RGBAFormat,T.HalfFloatType)
  map.wrapS=T.RepeatWrapping
  map.magFilter=map.minFilter=T.LinearFilter
  let time=0,pending=0
  function tick(strength){
    time+=step
    for(let i=cols;i<count;i++){
      const phase=(i%cols)*2*Math.PI/cols
      const down=Math.floor(i/cols)*spacing
      const pressure=1.08+1.66*Math.sin(time*1.54-phase)+.78*Math.sin(time*3.19-2*phase-down*1.5)
        +.65*Math.sin(7*time+5*phase-5*down)
      const a=y[i],b=z[i]
      // Transverse tension, damping and Verlet integration.
      const left=i%cols===0?i+cols-1:i-1
      const right=i%cols===cols-1?i-cols+1:i+1
      y[i]+=(a-lastY[i])*.96-9.81*step*step
      z[i]+=(b-lastZ[i])*.96+step*step*(pressure*strength+36*(z[left]+z[right]-2*b))
      lastY[i]=a
      lastZ[i]=b
    }
    // Project warp lengths, visiting both ends to limit stretch at the rail.
    for(let k=0;k<8;k++)for(let j=cols;j<count;j++){
      const i=k%2?count-1-j+cols:j,up=i-cols
      const dy=y[i]-y[up],dz=z[i]-z[up]
      const correction=(1-spacing/Math.max(1e-6,Math.sqrt(dy*dy+dz*dz)))*(up<cols?1:.5)
      y[i]-=dy*correction
      z[i]-=dz*correction
      if(up>=cols){
        y[up]+=dy*correction
        z[up]+=dz*correction
      }
    }
  }
  function advance(dt,strength=1){
    pending+=Math.max(0,Math.min(.1,dt))
    if(pending+1e-9<step)return
    while(pending+1e-9>=step){tick(strength);pending-=step}
    let reach=0
    for(let i=0;i<count;i++){
      const down=Math.floor(i/cols)*spacing
      reach=Math.max(reach,Math.abs(z[i]),y[i]+down)
      data[4*i]=T.DataUtils.toHalfFloat(z[i])
      data[4*i+1]=T.DataUtils.toHalfFloat(Math.max(0,y[i]+down))
      data[4*i+2]=T.DataUtils.toHalfFloat(i<cols?0:(z[i]-z[i-cols])/spacing)
    }
    map.userData.stripReach=reach
    map.needsUpdate=true
  }
  map.needsUpdate=true
  return {map,advance}
}

// x = pinned-to-free weight, y = effective length (negative for a rigid
// pendant), zw = horizontal offset from its pivot. Zero is static.
export function bindCloth(geometry,weight,length){
  const {position,uv}=geometry.attributes
  const a=new Float32Array(position.count*4)
  for(let i=0;i<position.count;i++){
    a[i*4]=Math.max(0,weight(uv.getX(i),uv.getY(i),position.getY(i)))
    a[i*4+1]=length
  }
  geometry.setAttribute('windBind',new T.BufferAttribute(a,4))
  return geometry
}

// Apply the linear part of a baked transform to pivot offsets too.
export function bakeWind(geometry,matrix){
  const a=geometry.attributes.windBind
  if(!a)return geometry
  const e=matrix.elements
  for(let i=0;i<a.count;i++){
    const x=a.getZ(i),z=a.getW(i)
    a.setY(i,a.getY(i)*Math.hypot(e[4],e[5],e[6]))
    a.setZ(i,e[0]*x+e[8]*z)
    a.setW(i,e[2]*x+e[10]*z)
  }
  return geometry
}

const motion=`
  vec3 clothOffset=vec3(0.);
  if(windBind.x>0.){
    mat4 mount=modelMatrix;
    #ifdef USE_INSTANCING
      mount=mount*instanceMatrix;
    #endif
    vec3 wp=(mount*vec4(position,1.)).xyz;
    vec2 flow=normalize(vec2(-1.,-.42));
    float f=windBind.x;
    float size=abs(windBind.y)*length(mount[1].xyz);
    vec3 delta;
    if(windBind.y<0.){
      vec3 arm=mat3(mount)*vec3(windBind.z,0.,windBind.w);
      arm.y=-size*f;
      float phase=dot((wp-arm).xz,flow)*.39;
      float angle=uClothPower*(.033+.054*sin(1.71*uClothClock-phase)+.022*sin(2.91*uClothClock-1.7*phase));
      vec3 axis=vec3(-flow.y,0.,flow.x);
      delta=arm*(cos(angle)-1.)+cross(axis,arm)*sin(angle)+axis*dot(axis,arm)*(1.-cos(angle));
    }else{
      vec2 sampleAt=vec2(dot(wp.xz,flow)*.067+wp.y*.012,(.5+12.*min(f,1.))/13.);
      vec3 cloth=texture2D(uClothField,sampleAt).xyz;
      float wave=sin(dot(wp.xz,vec2(5.1,-4.3))+uClothClock*5.3-4.8*f);
      float reach=min(size,2.45)*.78*(1.+.42*max(f-1.,0.));
      vec2 drift=flow*cloth.x+vec2(-flow.y,flow.x)*wave*.037*f*f*uClothPower;
      delta=reach*vec3(drift.x,cloth.y+.009*wave*f*f,drift.y);
      #ifdef BLADE_CLOTH_NORMAL
        vec3 localFlow=normalize(vec3(flow.x,0.,flow.y)*mat3(mount));
        objectNormal.y+=dot(objectNormal,localFlow)*cloth.z;
      #endif
    }
    mat3 basis=mat3(mount);
    clothOffset=(delta*basis)/max(vec3(.00001),vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2])));
  }
`

// Only this legacy depth hook injects GLSL with onBeforeCompile. Three's
// node renderer never executes it, even when using its WebGL 2 backend.
export const glslClothDepths=new WeakSet(),fabricSurfaces=new WeakSet()
// Classify once per source binding. Keep rigid pendulum data until all
// meshes sharing the attribute dictionary have installed their view hooks.
const rigidBindings=new WeakSet()
export function retireRigidWind(root,prepare){
  const unused=new Set(),needed=new Set()
  root.traverse(o=>{
    prepare(o)
    const attrs=o.geometry?.attributes
    if(!attrs||!rigidBindings.has(attrs.windBind))return
    const m=o.material
    if(!m?.isNodeMaterial||m.positionNode||m.vertexNode||m.geometryNode||
      m.displacementMap||!glslClothDepths.has(o.customDepthMaterial))needed.add(attrs)
    else unused.add(attrs)
  })
  for(const attrs of unused)if(!needed.has(attrs))delete attrs.windBind
}

export function streetCloth(scene){
  const field=clothField()
  const uniforms={uClothField:{value:field.map},uClothPower:{value:1},uClothClock:{value:0}}
  // Only the GLSL compile hook consumes this simulation. Node materials
  // still receive the same clock and wind strength from the city update.
  let sampled=false
  const loose=new Map(),rigid=new Map()
  function attach(mat,source,depth=false){
    mat.defines={...mat.defines,BLADE_SIMULATED:1}
    const compile=source.onBeforeCompile,key=source.customProgramCacheKey()
    mat.customProgramCacheKey=()=>key+'-fabric-v1'
    mat.onBeforeCompile=function(shader,renderer){
      sampled=true
      compile.call(this,shader,renderer)
      Object.assign(shader.uniforms,uniforms)
      const anchor=depth||mat.isMeshBasicMaterial?'#include <begin_vertex>':'#include <defaultnormal_vertex>'
      shader.vertexShader=`attribute vec4 windBind;
        uniform sampler2D uClothField;
        uniform float uClothPower,uClothClock;
        ${depth||mat.isMeshBasicMaterial?'':'#define BLADE_CLOTH_NORMAL'}
        `+shader.vertexShader.replace(anchor,motion+'\n'+anchor)
          .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=clothOffset;')
    }
    return mat
  }
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  attach(depth,depth,true)
  glslClothDepths.add(depth)
  scene.traverse(o=>{
    if(!o.isMesh||!o.geometry.attributes.windBind)return
    const binding=o.geometry.attributes.windBind
    const base=o.material
    // A single base material can occur on both banners and pendulums.
    // Do not make a whole street deform because a different mesh bends.
    let variants=rigid
    if(!rigidBindings.has(binding))for(let i=0;i<binding.count;i++){
      if(binding.getY(i)>0&&binding.getX(i)>0){variants=loose;break}
    }
    // Node fabric reads positive lengths only. Avoid building a half-float
    // copy of an entire street just for the legacy GLSL pendulum hook.
    if(variants===rigid&&typeof __BLADE_NODE_SURFACES__!=='undefined'&&__BLADE_NODE_SURFACES__)
      rigidBindings.add(binding)
    else if(!binding.isFloat16BufferAttribute){
      const packed=new T.Float16BufferAttribute(binding.array.length,4)
      for(let i=0;i<binding.array.length;i++)packed.array[i]=T.DataUtils.toHalfFloat(binding.array[i])
      o.geometry.setAttribute('windBind',packed)
    }
    if(!variants.has(base))variants.set(base,attach(base.clone(),base))
    o.material=variants.get(base)
    o.customDepthMaterial=depth
    if(variants===loose)fabricSurfaces.add(o.material)
  })
  let previous=0
  function simulate(time,climate){
    const strength=1+.72*(climate?.x??0)+.21*(climate?.y??0)-.28*(climate?.z??0)
    uniforms.uClothClock.value=time
    uniforms.uClothPower.value=strength
    if(sampled)field.advance(time-previous,strength)
    previous=time
    return strength
  }
  simulate.useField=()=>{sampled=true;return field.map}
  return simulate
}
