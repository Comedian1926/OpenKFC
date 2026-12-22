import {relief} from '../lighting/surfaceWeather.js'

// The walls share the original PBR maps with bridge masonry. Only the
// ramparts receive this exposure pattern; channels, stairs and shops keep
// their own finishes. Coordinates survive merging and skew wall segments.
// Reserved archive material names identify the shared wall page meshes.
// Attached defences keep the same shader and texture without claiming a page.
export function rampartStone(brick,carved=false,name){
  const stone=brick.clone()
  const shaderKey=carved?'城垣·残垛与条石':'城垣·旧砌'
  stone.name=name??shaderKey
  stone.vertexColors=carved
  stone.customProgramCacheKey=()=>shaderKey
  stone.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float altitude=cityPosition.y;
      vec2 wallUV=vec2(cityPosition.x+.863*cityPosition.z,altitude);
      float grit=texture2D(map,wallUV*vec2(.317,.26)+.23).g;
      float sand=texture2D(map,wallUV*vec2(.94,.77)).r;
      float roughStone=clamp(2.9*grit+1.6*sand-.27,0.,1.);
      float wash=weatherNoise(wallUV*.183+roughStone*.088);
      float fleck=weatherNoise(wallUV*1.62+wash*.68);
      float line=weatherNoise(wallUV*vec2(1.77,.128)+.08*fleck);
      float stain=weatherNoise(wallUV*vec2(.478,.091)+.11*line);
      float drip=smoothstep(.47,.84,.41*stain+.39*line+.2*roughStone+.11*fleck);
      float runoff=drip*smoothstep(1.1,8.7,altitude+2.8*stain);
      float basin=1.-smoothstep(.24,2.32,altitude+1.58*(wash-.44)+.57*(fleck-.5));
      float damp=clamp(basin*.83+drip*.21+runoff*.67,0.,1.);
      float lichen=smoothstep(.46,.77,.34*wash+.19*fleck+.13*roughStone+.36*basin+.145*runoff);
      float scab=smoothstep(.58,.74,.54*wash+.26*fleck+.20*roughStone);
      float salt=smoothstep(.63,.83,.39*line+.39*fleck+.22*roughStone)*(1.-basin);
      vec3 stoneBase=diffuseColor.rgb;
      float luminosity=dot(stoneBase,vec3(.27,.63,.10));
      diffuseColor.rgb*=.78+.41*wash+.27*roughStone;
      diffuseColor.rgb=mix(diffuseColor.rgb,luminosity*vec3(1.43,.92,.57),scab*.62);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.36,.375,.347),damp);
      diffuseColor.rgb=mix(diffuseColor.rgb,luminosity*vec3(.315,.418,.153)*(.62+roughStone),lichen*.86);
      diffuseColor.rgb+=vec3(.061,.053,.037)*salt*(1.-.82*damp);
      diffuseColor.rgb*=1.-.45*(1.-smoothstep(.01,.42,altitude));
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+.14*scab-.19*damp,.45,.99);
    `).replace('#include <normal_fragment_maps>',relief('(.012*roughStone+.017*scab+.009*lichen)'))
  }
  return stone
}
