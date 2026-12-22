import * as T from 'three/webgpu'
import {diffuseColor,normalWorld,smoothstep,Fn,attribute,cameraViewMatrix,cameraWorldMatrix,cameraProjectionMatrix,textureLoad,positionGeometry,vec2,vec3,vec4,ivec2,varying,mat3,screenSize,uv,uniform} from 'three/tsl'

// The capture has baked light. Modulate it in linear space before the city
// applies its existing exposure adaptation and ACES transform.
export function roomLighting(){
  const daylight=new T.Color(),lantern=new T.Color(),bounce=new T.Color()
  const beam=new T.Color()
  const cloudTint=new T.Color(0xc7dbeb)
  function update(phase,sun,climate,power){
    const direct=sun.intensity/5.21
    const ambient=phase.fill/1.48*(1+.16*climate.w+.19*climate.y-.32*climate.x)
    const day=1-T.MathUtils.smoothstep(power,.275,.659)
    daylight.set(phase.sky).lerp(cloudTint,.55*climate.w)
      .multiplyScalar(ambient*(.07+.31*day))
      .add(beam.copy(sun.color).multiplyScalar(.16*direct*day))
    lantern.setRGB(1,.46,.18).multiplyScalar(power)
    bounce.copy(daylight).multiplyScalar(1.2).add(lantern)
  }
  return {daylight,lantern,bounce,update}
}

// Teahouse SPZ v3, SH0, 12 fractional bits. Each row contains 1024 records.
// Store the six independent terms of R diag(scale²) Rᵀ once per Gaussian.
export function decodeRoom(bytes){
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),n=v.getUint32(8,true)
  if(v.getUint32(0,true)!==0x5053474e||v.getUint32(4,true)!==3||bytes[12]||bytes[13]!==12||bytes.length!==16+20*n)throw Error('听雨楼 SPZ 格式错误')
  const data=new Float32Array(Math.ceil(n/1024)*16384)
  const coord=i=>(v.getUint32(i,true)<<8>>8)*14.5/4096
  const scale=i=>Math.exp(bytes[i]/16-10)*14.5
  const color=i=>Math.max(0,Math.min(1,(bytes[i]/255-.5)*(.28209479/.15)+.5))**2.2
  const q=[0,0,0,0],rotation=new T.Quaternion(),m=new T.Matrix4(),s=new T.Vector3()
  for(let i=0;i<n;i++){
    const j=i*16,p=16+9*i,c=16+10*n+3*i,k=c+3*n
    data[j]=-32+coord(p)
    data[j+1]=1.87-coord(p+3)
    data[j+2]=25.4-coord(p+6)
    const edge=data[j+2]<25.7&&data[j+1]<.44
    data[j+3]=edge?0:bytes[16+9*n+i]/255
    let bits=v.getUint32(16+16*n+4*i,true),major=bits>>>30,sum=0
    for(let a=3;a>=0;a--)if(a!==major){
      const f=(bits&511)*Math.SQRT1_2/511
      q[a]=bits&512?-f:f
      sum+=f*f
      bits>>>=10
    }
    q[major]=Math.sqrt(Math.max(0,1-sum))
    const r=m.makeRotationFromQuaternion(rotation.fromArray(q)).scale(s.set(scale(k),scale(k+1),scale(k+2))).elements
    const dot=(a,b)=>r[a]*r[b]+r[a+4]*r[b+4]+r[a+8]*r[b+8]
    // World transform is a half-turn about X (building yaw plus scan roll).
    data[j+4]=dot(0,0);data[j+5]=-dot(0,1);data[j+6]=-dot(0,2)
    data[j+8]=dot(1,1);data[j+9]=dot(1,2);data[j+10]=dot(2,2)
    data[j+12]=color(c);data[j+13]=color(c+1);data[j+14]=color(c+2)
    // Reuse the padding lanes for spatial light weights. The doorway faces
    // north, with lattice windows along the sides and lights by the gallery.
    const x=Math.abs(data[j]+32),y=data[j+1],z=data[j+2]-25
    const entry=Math.max(0,1-z/6)*Math.max(0,1-x/3.8)
    const side=T.MathUtils.smoothstep(x,2.4,5.8)
    data[j+7]=.74+.6*entry+.32*side
    const lampDistance=(x-3.45)**2+(y-2.85)**2+(z-3.5)**2
    data[j+11]=.15+.85/(1+.55*lampDistance)+.26*T.MathUtils.smoothstep(z,4,7)
    data[j+15]=T.MathUtils.smoothstep(data[j+13],.42,.82)*T.MathUtils.smoothstep(y,2,2.6)
      *(1-T.MathUtils.smoothstep(y,3.6,4.4))*(1-T.MathUtils.smoothstep(x,4,5))
  }
  return {n,data}
}

export async function loadTingyu(hero){
  const response=await fetch(new URL('../architecture/tingyu-spz.bin',import.meta.url))
  if(!response.ok)throw Error('听雨楼 SPZ 加载失败')
  const stream=response.body.pipeThrough(new DecompressionStream('gzip'))
  const {n,data}=decodeRoom(new Uint8Array(await new Response(stream).arrayBuffer()))
  const map=new T.DataTexture(data,4096,data.length/16384,T.RGBAFormat,T.FloatType)
  map.needsUpdate=true
  const order=new T.InstancedBufferAttribute(new Float32Array(n),1).setUsage(T.DynamicDrawUsage)
  const geo=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(2,2)
  geo.setIndex(quad.index)
  geo.setAttribute('position',quad.attributes.position)
  geo.setAttribute('uv',quad.attributes.uv)
  geo.setAttribute('splatId',order)
  geo.instanceCount=n
  const material=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,fog:false})
  const id=attribute('splatId','float').toInt()
  const at=i=>textureLoad(map,ivec2(id.mod(1024).mul(4).add(i),id.div(1024)))
  const center=at(0),a=at(1),b=at(2),rgb=at(3).rgb
  const lighting=roomLighting()
  const daylight=uniform(lighting.daylight),lantern=uniform(lighting.lantern)
  const feet=uniform(new T.Vector3())
  // Warm light from the entry and gallery, restricted to the player near the hall.
  const local=feet.xz.sub(vec2(-32,27)).length()
  const bounce=smoothstep(6,10,local).oneMinus().mul(normalWorld.dot(vec3(.54,.65,-.53)).mul(.55).add(.65))
  const lit=new Set()
  hero?.traverse(o=>{
    const m=o.material
    if(!o.isSkinnedMesh||!m?.emissiveNode||lit.has(m))return
    lit.add(m)
    m.emissiveNode=m.emissiveNode.add(diffuseColor.rgb.mul(uniform(lighting.bounce)).mul(bounce))
  })
  const light=daylight.mul(a.w).add(lantern.mul(b.w))
  const luminous=lantern.mul(at(3).w).mul(1.65)
  const tint=varying(vec4(rgb.mul(light).add(luminous),center.w))
  const world=varying(center.xyz)
  material.positionNode=Fn(()=>{
    const cov=mat3(a.xyz,vec3(a.y,b.x,b.y),vec3(a.z,b.y,b.z))
    const p=cameraViewMatrix.mul(vec4(center.xyz,1)).xyz
    const d=p.z.negate().max(.05)
    // Perspective Jacobian in the camera tangent plane. Factor the projected
    // ellipse with Cholesky, including a subpixel low-pass footprint.
    const axis=cameraWorldMatrix
    // Reject offscreen centers before projecting their covariance. At grazing
    // angles x/z and y/z otherwise turn a splat beside the eye into a wall.
    const slope=p.xy.div(d)
    const visible=p.z.lessThan(-.12).and(slope.x.abs().lessThan(1.55)).and(slope.y.abs().lessThan(1.25))
    const u=axis[0].xyz.add(axis[2].xyz.mul(slope.x.clamp(-1.55,1.55)))
    const v=axis[1].xyz.add(axis[2].xyz.mul(slope.y.clamp(-1.25,1.25)))
    const blur=d.div(cameraProjectionMatrix[1].y.mul(screenSize.y)).pow(2)
    const l=u.dot(cov.mul(u)).add(blur).sqrt().max(.00001)
    const h=v.dot(cov.mul(u)).div(l)
    const w=v.dot(cov.mul(v)).add(blur).sub(h.mul(h)).max(0).sqrt()
    const offset=vec2(l.mul(positionGeometry.x),h.mul(positionGeometry.x).add(w.mul(positionGeometry.y))).mul(2.85).clamp(d.mul(-.22),d.mul(.22)).mul(visible.select(1,0))
    return center.xyz.add(axis[0].xyz.mul(offset.x)).add(axis[1].xyz.mul(offset.y))
  })()
  const foot=world.xz.sub(feet.xz)
  const shade=foot.dot(foot).mul(-4.8).exp().mul(world.y.sub(feet.y).abs().mul(-6).exp()).mul(.65)
  material.colorNode=tint.rgb.mul(shade.oneMinus())
  const r=uv().sub(.5).mul(5.7)
  material.opacityNode=tint.w.mul(r.dot(r).mul(-.5).exp())
  const mesh=new T.Mesh(geo,material)
  mesh.name='听雨楼 · 高斯大堂'
  mesh.frustumCulled=false
  mesh.renderOrder=-10
  const dir=new T.Vector3(),prev=new T.Vector3(),bins=new Uint32Array(8192),keys=new Uint16Array(n)
  function update(camera,state,phase,sun,climate,power){
    lighting.update(phase,sun,climate,power)
    feet.value.copy(state.p)
    mesh.visible=Math.abs(camera.position.x+32)<21&&Math.abs(camera.position.z-29.5)<22
    if(!mesh.visible)return
    camera.getWorldDirection(dir)
    // Translating the camera changes every view depth by the same constant.
    if(dir.dot(prev)>.9997)return
    prev.copy(dir)
    bins.fill(0)
    for(let i=0;i<n;i++){
      const j=i*16
      const z=(data[j]+32)*dir.x+(data[j+1]-3)*dir.y+(data[j+2]-29.5)*dir.z
      const key=4096-Math.round(z*350)
      bins[key]++
      keys[i]=key
    }
    let total=0
    for(let i=0;i<bins.length;i++){const count=bins[i];bins[i]=total;total+=count}
    for(let i=0;i<n;i++)order.array[bins[keys[i]]++]=i
    order.needsUpdate=true
  }
  return {mesh,update}
}
