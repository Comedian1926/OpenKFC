import {sharedSurface} from '../architecture/sharedSurfaces.js'
import * as T from 'three'

// World-space rain tracks continue across adjacent pieces of a timber or
// plinth. UV-scale relief on each piece remains independent of the stains.
export function ageing(){
  const mask=sharedSurface('wear')
  function weather(material,type){
    const before=material.onBeforeCompile
    const key=material.customProgramCacheKey()
    material.customProgramCacheKey=()=>key+'-exposure-'+type
    material.onBeforeCompile=function(shader,renderer){
      before.call(this,shader,renderer)
      shader.uniforms.rainTracks={value:mask}
      shader.fragmentShader='uniform sampler2D rainTracks;\n'+shader.fragmentShader
        .replace('#include <color_fragment>',`
          #include <color_fragment>
          vec2 run=vec2(cityPosition.x+cityPosition.z*.792,cityPosition.y+.245*cityPosition.z);
          vec3 chips=texture2D(rainTracks,run*vec2(.92,.54)).rgb;
          float dry=texture2D(rainTracks,cityPosition.xz*.116+run*vec2(.247,.157)).g;
          float aboveFoot=cityPosition.y;
          #ifdef WARD_SURFACE
            aboveFoot-=groundLevel;
          #endif
          float foot=1.-smoothstep(-.08,.97,aboveFoot+.36*(dry-.43));
          float pit=smoothstep(.331,.46,chips.g);
          ${type==='wood'?`
            float worn=smoothstep(.346,.479,chips.r*.66+dry*.34+.058*foot);
            vec3 rawWood=vec3(.206,.125,.064)*(.42+chips.g*1.17);
            diffuseColor.rgb=mix(diffuseColor.rgb,rawWood,worn*.47);
            diffuseColor.rgb*=clamp(.614+.78*dry+.45*chips.r,.48,1.5)*(1.-.31*foot);
          `:type==='stone'?`
            float moss=smoothstep(.31,.66,(1.-chips.r)*.59+foot*.23-dry*.135);
            diffuseColor.rgb*=mix(vec3(.99,.963,.898),vec3(.375,.427,.246),moss);
            diffuseColor.rgb*=clamp(.72+.63*chips.g+.41*dry,.48,1.31);
          `:`
            vec2 poles=cityPosition.xz*.44+vec2(cityPosition.y*.118,cityPosition.y*.171);
            float streaks=texture2D(rainTracks,poles).g;
            diffuseColor.rgb*=mix(vec3(.65,.71,.64),vec3(1.17,1.09,.96),smoothstep(.18,.415,streaks));
            diffuseColor.rgb*=1.-.28*pit*(1.-dry);
          `}
        `)
        .replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          #ifdef STANDARD
            roughnessFactor=clamp(roughnessFactor+pit*.23-.17*dry-.135*foot,.37,.98);
          #endif
        `)
    }
  }
  return weather
}
