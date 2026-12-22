import * as T from 'three'

// A second, unlit shadow caster shares the sun's direction. The first
// directional light owns all direct energy. The far map also feeds the air pass.
export function streetShadows(scene,renderer,sun,low){
  const anchor=new T.Group()
  const close=new T.DirectionalLight(0xffffff,0)
  close.name='檐下细影'
  close.castShadow=true
  anchor.add(close,close.target)
  scene.add(anchor)
  const half=19
  const shadow=close.shadow
  shadow.mapSize.setScalar(low?2048:3072)
  Object.assign(shadow.camera,{left:-half,right:half,bottom:-half,top:half,near:.5,far:128})
  shadow.camera.updateProjectionMatrix()
  shadow.normalBias=low?.012:.008
  shadow.bias=-.000042
  shadow.radius=low?1.9:2.6
  sun.shadow.autoUpdate=shadow.autoUpdate=false
  function mark(map){
    map.needsUpdate=true
    renderer.shadowMap.needsUpdate=true
  }
  function set(direction){
    close.position.copy(direction).multiplyScalar(68)
    mark(sun.shadow)
    mark(shadow)
  }
  function follow(p){
    if(p.distanceToSquared(anchor.position)<64)return
    // The light-space grid stays fixed between updates. Round the new origin
    // in light coordinates to keep texel centres stationary across a step.
    const basis=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(close.position,new T.Vector3(),close.up))
    const step=2*half/shadow.mapSize.x
    const point=anchor.position.copy(p).applyQuaternion(basis.clone().invert())
    point.x=Math.round(point.x/step)*step
    point.y=Math.round(point.y/step)*step
    point.applyQuaternion(basis)
    mark(shadow)
  }
  return {set,follow,anchor,close}
}

// Override only the city receivers. The renderer continues to manage shadow
// targets, normals, depth packing, alpha-tested foliage and instanced draws.
const fragment=T.ShaderChunk.lights_fragment_begin.replace(
  /(directLight\.color \*= [^;]*getShadow\( directionalShadowMap\[ i \][^;]*;)(\s*#endif\s*)(RE_Direct\([^;]+;)/,
  `
  #if NUM_DIR_LIGHT_SHADOWS == 2
    #if UNROLLED_LOOP_INDEX == 0
      // Both diffuse and specular irradiance are zero on a back-facing
      // normal. A separate clearcoat normal would require its own test.
      bool litFace=true;
      #ifndef USE_CLEARCOAT
        litFace=dot(geometryNormal,directLight.direction)>0.;
      #endif
      if (litFace && receiveShadow && directLight.visible) {
        vec3 coord = vDirectionalShadowCoord[1].xyz / vDirectionalShadowCoord[1].w;
        vec3 edgeDist = min(coord, 1.-coord);
        float nearWeight = streetShadowMix*smoothstep(.016,.14,min(edgeDist.x,min(edgeDist.y,edgeDist.z)));
        float localShade=1., farShade=1.;
        if(nearWeight<1.)farShade=getShadow(directionalShadowMap[0],directionalLightShadow.shadowMapSize,
          directionalLightShadow.shadowIntensity,directionalLightShadow.shadowBias,
          directionalLightShadow.shadowRadius,vDirectionalShadowCoord[0]);
        if(nearWeight>0.){
          DirectionalLightShadow nearSun=directionalLightShadows[1];
          localShade=getShadow(directionalShadowMap[1],nearSun.shadowMapSize,nearSun.shadowIntensity,
              nearSun.shadowBias,nearSun.shadowRadius,vDirectionalShadowCoord[1]);
        }
        directLight.color *= mix(farShade,localShade,nearWeight);
      }
    #endif
  #else
    $1
  #endif
  $2
  // The second light is a zero-energy anchor for the local shadow map.
  // Its shadow was sampled above. Only the sun needs a BRDF evaluation.
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 2
    #if UNROLLED_LOOP_INDEX == 0
      if(litFace){$3}
    #elif UNROLLED_LOOP_INDEX > 1
      $3
    #endif
  #else
    $3
  #endif`)
export function shadeStreet(shader,mix){
  shader.uniforms.streetShadowMix=mix
  shader.fragmentShader='uniform float streetShadowMix;\n'+shader.fragmentShader.replace('#include <lights_fragment_begin>',fragment)
}
