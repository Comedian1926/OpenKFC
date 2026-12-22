import {SurfaceLoader} from '../loading/surfaceLoader.js'
import {sharedSurface} from './sharedSurfaces.js'
import {relief} from '../lighting/surfaceWeather.js'
import * as T from 'three'

// The three linear channels carry luma, occlusion and roughness. Retain the
// shop's own stain colour rather than baking one pigment into every beam.
export function streetFinishes(){
  const loader=new SurfaceLoader()
  function data(url){
    if(typeof document==='undefined')return null
    const map=loader.load(url.href)
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=4
    return map
  }
  const timber=new T.MeshStandardMaterial({
    name:'街铺·髹木',vertexColors:true,
    map:data(new URL('../surfaces/rough_wood-wear.webp',import.meta.url)),
    normalMap:data(new URL('../surfaces/rough_wood-normal.webp',import.meta.url)),
    normalScale:new T.Vector2(.68,.68)
  })
  const lime=new T.MeshStandardMaterial({
    name:'街铺·灰泥',vertexColors:true,
    map:data(new URL('../surfaces/worn_cracked_plaster-wear.webp',import.meta.url)),
    normalMap:data(new URL('../surfaces/worn_cracked_plaster-normal.webp',import.meta.url)),
    normalScale:new T.Vector2(.86,.86)
  })
  const weather=typeof document==='undefined'?null:sharedSurface('wear')
  for(const [mat,wood] of [[timber,true],[lime,false]]){
    mat.customProgramCacheKey=()=>wood?'shop-timber':'shop-lime'
    mat.onBeforeCompile=shader=>{
      shader.uniforms.erosionMap={value:weather}
      if(wood){
        shader.vertexShader='attribute vec4 cut; varying vec4 vCut;\n'+shader.vertexShader
          .replace('#include <begin_vertex>','#include <begin_vertex>\nvCut=cut;')
      }
      shader.fragmentShader=(wood?'varying vec4 vCut;\n':'')+'uniform sampler2D erosionMap;\n'+shader.fragmentShader
        .replace('#include <map_fragment>',`
          vec3 materialData=texture2D(map,vMapUv).rgb;
          // Runoff follows gravity on both street-facing and side walls.
          vec2 wall=vec2(cityPosition.x+cityPosition.z,cityPosition.y);
          vec2 flowWall=wall;
          #ifdef WARD_PLASTER
            if(wardMix.z>0.){
              vec2 runoff=wall*vec2(.46,.28)+wardMix.xy*23.;
              flowWall.x+=.81*weatherNoise(runoff)+.13*weatherNoise(3.8*runoff);
              flowWall.y+=.63*weatherNoise(.73*runoff.yx)+.073*weatherNoise(6.3*runoff);
            }
          #endif
          vec3 rain=texture2D(erosionMap,flowWall*vec2(.77,.339)).rgb;
          vec3 fleck=texture2D(erosionMap,wall*vec2(2.73,1.71)+.27).rgb;
          float base=1.-smoothstep(.21,1.13,cityPosition.y+.43*(rain.g-.3));
          ${wood?`
            vec2 gaps=vCut.zw-abs(vCut.xy);
            float corner=min(gaps.x,gaps.y);
            float nearEdge=1.-smoothstep(.002,.021,corner);
            float polish=1.-smoothstep(.13,.67,abs(cityPosition.y-1.17));
            float splits=1.-smoothstep(.19,.383,materialData.r);
            float scar=smoothstep(.41,.542,rain.r*.42+fleck.g*.41+nearEdge*.24+splits*.14+polish*.046);
            // Grain-scale chips and a wider, uneven band of rubbed lacquer.
            float pore=texture2D(erosionMap,vMapUv*vec2(4.3,1.25)).r;
            float worn=polish*smoothstep(.17,.53,pore+.23*nearEdge);
            scar=max(scar,smoothstep(.53,.74,pore*.56+rain.g*.42+nearEdge*.24));
            // Pore channels run with the individual board. Fine fractures
            // expose a warmer undercoat along the split, not across the panel.
            vec2 fibreUV=vMapUv*vec2(3.55,1.17);
            fibreUV.x+=.033*rain.r;
            vec3 fibre=texture2D(map,fibreUV).rgb;
            float groove=(1.-smoothstep(.22,.422,fibre.r))*(.25+.75*rain.g);
            float torn=smoothstep(.42,.67,pore*.57+fleck.b*.42+nearEdge*.195);
            float lift=clamp((materialData.r-.375)*2.28+.772,.25,1.46);
            diffuseColor.rgb*=lift*(.49+.65*materialData.g)*(.81+.49*rain.g);
            diffuseColor.rgb*=mix(vec3(1.),vec3(.53,.59,.58),base);
          `:`
            float cracks=1.-smoothstep(.24,.411,materialData.r);
            vec3 dash=texture2D(erosionMap,flowWall*vec2(1.24,.102)+.57).rgb;
            float mortarLine=min(abs(cityPosition.y-.807),abs(cityPosition.y-4.12));
            float capillary=1.-smoothstep(.024,.69,mortarLine+.59*(rain.r-.345)+.12*fleck.b);
            float seam=1.-smoothstep(.014,.173,abs(fract(flowWall.x*.84+.055*rain.r)-.5));
            float seep=smoothstep(.286,.491,dash.g*.46+rain.r*.23+fleck.g*.133+.076*cracks+.13*seam);
            seep*=.57+.43*smoothstep(.62,2.24,cityPosition.y);
            float grime=clamp(.47*seep+capillary*.85+.26*base,0.,1.);
            // Intact plaster survives between drainage channels. Reserve deep
            // spalling for the sill, damp base and patches of earlier repair.
            float weathered=smoothstep(.17,.64,.57*grime+.52*base+.24*dash.g+.21*rain.g);
            cracks*=.28+.72*weathered;
            float repairMask=smoothstep(.299,.51,.58*rain.g+.31*dash.b+.127*fleck.r);
            vec3 grit=texture2D(erosionMap,wall*vec2(5.3,5.8)).rgb;
            float chalk=smoothstep(.372,.531,rain.g*.49+grit.r*.34+dash.g*.17);
            float spall=weathered*smoothstep(.43,.87,cracks*.69+dash.g*.38+grit.r*.36);
            vec3 lime=mix(vec3(.86,.803,.696),vec3(.54,.432,.311),repairMask);
            lime=mix(lime,vec3(.314,.24,.171),cracks*(.145+.37*grime));
            lime*=mix(vec3(.931,.89,.806),vec3(1.118,1.095,1.085),chalk);
            lime=mix(lime,vec3(.41,.338,.263),spall*.59);
            diffuseColor.rgb*=lime*clamp(.64+.71*materialData.r,.56,1.13);
            diffuseColor.rgb*=mix(vec3(1.),vec3(.276,.318,.202),grime);
          `}
        `)
        .replace('#include <color_fragment>',`
          #include <color_fragment>
          ${wood?`
            vec3 exposedFir=vec3(.33,.174,.077)*lift;
            diffuseColor.rgb=mix(diffuseColor.rgb,exposedFir,.71*scar);
            diffuseColor.rgb*=vec3(1.,1.+.065*worn,1.+.102*worn)*(1.+.092*nearEdge);
            diffuseColor.rgb*=clamp(.64+fibre.r*.78,.68,1.34)*(1.-.31*splits-.58*groove);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.38,.199,.083),torn*(.39+.39*nearEdge));
            diffuseColor.rgb*=vec3(1.04,.943,.882);
          `:''}
        `)
        .replace('#include <normal_fragment_maps>',relief(wood?
          '.0031*fibre.r-.0041*groove+.0016*torn+.0009*fleck.b':
          '.0037*grit.r+.0027*chalk-.0063*spall-.0031*cracks+.00086*fleck.r'))
        .replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          ${wood?`
            roughnessFactor=clamp(.131+.78*materialData.b+.18*scar+.21*groove-.193*worn-.14*nearEdge-.047*fibre.g,.24,.92);
          `:`
            roughnessFactor=clamp(materialData.b+.13*cracks-.16*base,.61,.99);
          `}
        `)
    }
  }
  timber.userData.streetReflection=true
  return {timber,lime}
}
