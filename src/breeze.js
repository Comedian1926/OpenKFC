import * as T from 'three'

// One deterministic, world-space field. Baked geometry may carry its world
// transform in position, modelMatrix, or instanceMatrix.
export const streetGust=`
  vec4 plant=vec4(position,1.);
  #ifdef USE_INSTANCING
    plant=instanceMatrix*plant;
  #endif
  vec3 windPoint=(modelMatrix*plant).xyz;
  float phase=dot(windPoint.xz,vec2(-.24,-.13));
  float t=uBladeWindTime;
  float gust=sin(t*1.35+phase)*.72+sin(t*2.65+phase*1.79)*.28;
`

// Flag and braid vertices share a drop coordinate at their seam. The same
// coordinate stays zero on the suspension line and grows beyond the hem.
export function windMaterials(plaque,loom=plaque){
  const windTime={value:0},windStrength={value:1}
  const windCloth=loom.clone()
  windCloth.name='市集·垂锦'
  const bannerSilk=plaque.clone()
  bannerSilk.name='招幌·题字'
  const bannerCord=new T.MeshStandardMaterial({name:'招幌·穗线',vertexColors:true,roughness:.83})
  const vine=new T.MeshStandardMaterial({name:'窗台·藤叶',vertexColors:true,side:T.DoubleSide,roughness:.69})
  for(const mat of [windCloth,bannerSilk,bannerCord,vine]){
    const leaf=mat===vine
    mat.customProgramCacheKey=()=>leaf?'vine-breeze':'sign-breeze'
    mat.onBeforeCompile=shader=>{
      shader.uniforms.uBladeWindTime=windTime
      shader.uniforms.uVinePower=windStrength
      shader.vertexShader='uniform float uBladeWindTime,uVinePower;\n'+(leaf?'':'attribute float drop;\n')+
        shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          ${streetGust}
          ${leaf?`
            float flex=uv.y*uv.y*uVinePower;
            float sway=(.024*gust+.007*sin(4.9*t+windPoint.y*5.+phase))*flex;
            vec3 delta=vec3(sway,.52*sway,.42*sway);
          `:`
            float flex=drop*drop;
            float billow=sin(2.65*t+phase-3.4*drop);
            float swing=flex*(.145*gust+.057*billow);
            float flap=sin(6.3*windPoint.x-4.1*t+phase)*.023*flex;
            vec3 delta=vec3(.36*swing,.87*swing*swing+.36*flap,swing+flap);
          `}
          // All street assemblies have unit scale and may face either side.
          #ifndef BLADE_SIMULATED
            transformed+=delta*mat3(modelMatrix);
          #endif
        `)
      if(leaf)shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
          float back=max(0.,-dot(normal,directionalLights[0].direction));
          reflectedLight.indirectDiffuse+=diffuseColor.rgb*directionalLights[0].color*
            vec3(1.,.91,.55)*(.023+.081*back);
        #endif
      `)
    }
  }
  return {windCloth,bannerSilk,bannerCord,vine,windTime,windStrength}
}
