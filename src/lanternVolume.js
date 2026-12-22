import * as T from 'three'

// The first 26 slices retain the original Royal Street sampling. Eight
// additional slices share the same sampler across the wider city. Clamp
// both Z coordinates to texel centres so the two volumes never bleed.
export const sampleLamps=`
  vec4 cityLamps(highp sampler3D field,vec3 p){
    float edge=max(abs(p.x),abs(p.z));
    vec4 light=vec4(0.);
    if(edge<128.){
      float h=1.+1.5*p.y;
      light=texture(field,vec3(.5+p.xz/256.,clamp(h,.5,25.5)/34.))*(1.-smoothstep(.88,1.,h/26.));
    }
    if(edge>119.){
      float h=.5+p.y;
      vec4 outer=texture(field,vec3(.5+p.xz/768.,(26.+clamp(h,.5,7.5))/34.));
      light=mix(light,outer*(1.-smoothstep(6.,8.,h)),smoothstep(119.,128.,edge));
    }
    return light;
  }
`

// Bake direct and bounced illumination from actual lamp meshes once. Accumulate
// a local direction as well as intensity so beams above and below the same
// lantern light up on opposite faces. Lanterns on moving boats are omitted.
export function lanternVolume(scene,grid=384,intensityOnly=false){
  // The node renderer reads only intensity in the central 26 layers.
  // Keep the full direction field for the GLSL and Linan renderers.
  const width=grid,depth=intensityOnly?26:34,stride=intensityOnly?1:4
  const voxels=new Uint8Array(stride*width*width*depth)
  const lampCentres=[], p=new T.Vector3(), inst=new T.Matrix4(), frame=new T.Matrix4()
  function lampsIn(geometry,transform){
    const data=geometry.attributes.position
    let start=0
    while(start<data.count){
      // Vertices of an individual shade are contiguous after mesh baking.
      const mean=new T.Vector3()
      let end=start
      while(end<data.count){
        p.fromBufferAttribute(data,end).applyMatrix4(transform)
        if(end!==start&&mean.distanceToSquared(p)>.73)break
        mean.lerp(p,1/(end-start+1))
        end++
      }
      lampCentres.push(mean)
      start=end
    }
  }
  for(const group of scene.children){
    if(!['汴京','市集','汴京百业'].includes(group.name))continue
    group.updateMatrixWorld(true)
    group.traverse(o=>{
      if(!(o.material?.userData.glow>1))return
      if(o.userData.lampMounts){
        for(const mount of o.userData.lampMounts)lampsIn(o.geometry,frame.multiplyMatrices(o.matrixWorld,mount))
      }else if(!o.isInstancedMesh)lampsIn(o.geometry,o.matrixWorld)
      else for(let n=0;n<o.count;n++){
        o.getMatrixAt(n,inst)
        lampsIn(o.geometry,frame.multiplyMatrices(o.matrixWorld,inst))
      }
    })
  }
  function stamp(lamp,offset,height,span,vertical){
    const scale=width/span
    const x=lamp.x*scale+width/2-.5,z=lamp.z*scale+width/2-.5,y=lamp.y*vertical+(offset?0:.5)
    for(let k=Math.max(0,Math.floor(y)-7);k<=Math.min(height-1,y+7);k++)
      for(let j=Math.max(0,Math.floor(z)-7);j<=Math.min(width-1,z+7);j++)
        for(let i=Math.max(0,Math.floor(x)-7);i<=Math.min(width-1,x+7);i++){
          const dx=(x-i)*1.5/scale,dy=(y-k)*1.5/vertical,dz=(z-j)*1.5/scale
          const d2=dx*dx+dy*dy+dz*dz
          if(d2>=49)continue
          const idx=stride*(i+width*(j+width*(offset+k))),flux=220*(1-d2/49)**2/(1+d2*.48)
          if(intensityOnly){
            voxels[idx]=Math.min(255,Math.round(voxels[idx]+flux))
            continue
          }
          const inv=flux/Math.sqrt(.3+d2)
          // Premultiply by radiance for trilinear interpolation through dark cells.
          const clamp=n=>Math.max(0,Math.min(255,Math.round(n)))
          voxels[idx]=clamp(voxels[idx]+.5*(flux+dx*inv))
          voxels[idx+1]=clamp(voxels[idx+1]+.5*(flux+dy*inv))
          voxels[idx+2]=clamp(voxels[idx+2]+.5*(flux+dz*inv))
          voxels[idx+3]=clamp(voxels[idx+3]+flux)
        }
  }
  for(const lamp of lampCentres){
    const edge=Math.max(Math.abs(lamp.x),Math.abs(lamp.z))
    if(edge<134)stamp(lamp,0,26,256,1.5)
    if(!intensityOnly&&edge>112)stamp(lamp,26,8,768,1)
  }
  return lampTexture(voxels,width,intensityOnly)
}

export function lampTexture(voxels,width,intensityOnly=true){
  const depth=intensityOnly?26:34
  if(voxels.length!==width*width*depth*(intensityOnly?1:4))throw Error('Invalid lamp volume')
  const map=new T.Data3DTexture(voxels,width,width,depth)
  if(intensityOnly)map.format=T.RedFormat
  map.minFilter=map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}
