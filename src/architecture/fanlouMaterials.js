import {SurfaceLoader} from '../loading/surfaceLoader.js'
import {sharedSurface} from './sharedSurfaces.js'
import * as T from 'three'

// The colours in the GLB distinguish vermilion, malachite and soot lacquer.
// Surface detail follows each part's own grain coordinates in the blend.
export function fanlouMaterials(shared,reflection){
  const fetchMap=url=>{
    if(typeof document==='undefined')return null
    const map=new SurfaceLoader().load(url.href)
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=8
    return map
  }
  const glaze=typeof document==='undefined'?null:sharedSurface('tile')
  const woodMap=typeof document==='undefined'?null:sharedSurface('lacquer')
  const weather=typeof document==='undefined'?null:sharedSurface('pigment')
  const relief=fetchMap(new URL('../surfaces/baoxiang.webp',import.meta.url))
  const result={...shared}
  // The prefiltered entrance probe supplies specular light only. Three's
  // hemisphere and the baked city field already account for diffuse sky.
  function finish(slot,name,map,bumpScale,roughness,metalness,gain){
    const m=new T.MeshStandardMaterial({name,vertexColors:true,map,bumpMap:map,
      bumpScale,roughness,metalness,envMap:reflection?.texture??null,envMapIntensity:gain})
    m.customProgramCacheKey=()=>'fanlou-'+slot
    m.onBeforeCompile=shader=>{
      shader.uniforms.foxing={value:weather}
      shader.fragmentShader='uniform sampler2D foxing;\n'+shader.fragmentShader
        .replace('#include <map_fragment>', surface[slot])
        .replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          roughnessFactor=clamp(roughnessFactor+grainRoughness,.215,.98);`)
        .replace('#include <metalnessmap_fragment>',`
          #include <metalnessmap_fragment>
          metalnessFactor*=metalCoverage;`)
        .replace('#include <lights_fragment_maps>',`
          #include <lights_fragment_maps>
          #if defined( USE_ENVMAP ) && defined( STANDARD )
            iblIrradiance *= .09;
          #endif`)
    }
    result[slot]=m
  }
  finish('roll','樊楼·覆瓦',glaze,.38,.62,0,.48)
  finish('wood','樊楼·髹漆',woodMap,.319,.475,0,.86)
  finish('carving','樊楼·雕漆贴金',relief,.364,.54,.62,1.25)
  finish('gilt','匾额·贴金',weather,.129,.56,.52,.82)
  result.gilt.userData.fanlouLod=result.wood.userData.fanlouLod=true
  result.gilt.color.setHex(0xdcccb4)
  // Only the two raised characters face the bright entrance apron. Keep
  // the weathered brass fittings, bells and trim on their regular material.
  const letters=result.inscription=result.gilt.clone()
  letters.name='樊楼·旧金题字'
  letters.userData={fanlouLetters:true}
  letters.bumpScale=.026
  return result
}

const surface={
  roll:`
    vec3 pan=texture2D(map,vMapUv).rgb;
    vec2 coord=cityPosition.xz*.197+cityPosition.yy*vec2(.034,.076);
    float weathered=smoothstep(.021,.14,texture2D(foxing,coord).g);
    float variegation=texture2D(foxing,coord*3.7).r;
    float rim=1.-smoothstep(.008,.029,fract(vMapUv.y/.102)*.102);
    diffuseColor.rgb*=pan*mix(vec3(.54,.649,.76),vec3(1.027,1.1,1.09),weathered)
                      *(.85+1.66*variegation)*(1.-rim*.253);
    float grainRoughness=.19*weathered-.107;
    float metalCoverage=0.;`,
  wood:`
    vec3 lacquer=texture2D(map,vMapUv).rgb;
    vec3 timber=texture2D(foxing,vMapUv*vec2(1.33,2.472)).rgb;
    float tone=dot(lacquer,vec3(.489,.413,.098));
    float pores=smoothstep(.023,.156,timber.r);
    float strips=texture2D(foxing,cityPosition.xz*.41+cityPosition.xy*vec2(.21,.284)).g;
    float exposure=1.-smoothstep(.12,1.5,cityPosition.y);
    float erosion=smoothstep(.105,.239,tone*.48+timber.g*.67+strips*.35+.028*exposure);
    diffuseColor.rgb*=mix(vec3(clamp(.255+6.33*tone,.29,1.65)),vec3(1.42,1.86,2.23),erosion*.73);
    diffuseColor.rgb*=mix(.893,1.18,pores)*(1.-.27*exposure);
    float grainRoughness=.29*erosion+.138*pores-.054;
    float metalCoverage=0.;`,
  carving:`
    vec3 relief=texture2D(map,vMapUv).rgb;
    float raised=smoothstep(.038,.29,relief.r)*smoothstep(.012,.15,relief.g);
    diffuseColor.rgb*=relief*1.29;
    float grainRoughness=.17-.383*raised;
    float metalCoverage=raised;`,
  gilt:`
    vec2 plane=cityPosition.xy+cityPosition.z*vec2(.813,.169);
    vec3 dust=texture2D(foxing,plane*.884).rgb;
    float stain=smoothstep(.015,.148,dust.g);
    float fleck=texture2D(foxing,plane*5.23).r;
    float rolled=clamp(.46+stain*.693+fleck*1.51,.395,1.57);
    diffuseColor.rgb*=rolled*vec3(1.,.941,.881);
    float grainRoughness=.228*(1.-stain)-fleck*.63;
    float metalCoverage=.704+.296*stain;`
}
