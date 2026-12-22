import {SurfaceLoader} from '../loading/surfaceLoader.js'
import * as T from 'three'
import means from '../surfaces/cycles/linear.json' with {type:'json'}

export const bakedLayers=new WeakMap()
// Keep the street's painted colours and weather response. The baked albedo
// modulates each stain around its measured mean in linear light.
export function bakedSurfaces({wood,timber,lime,tiles,stone}){
  if(typeof document==='undefined')return
  const loader=new SurfaceLoader()
  function texture(url,space){
    const tex=loader.load(url.href)
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.anisotropy=4
    tex.colorSpace=space
    return tex
  }
  const nodes=typeof __BLADE_NODE_SURFACES__!=='undefined'&&__BLADE_NODE_SURFACES__
  function pair(kind){
    if(nodes)return {
      bakedPigment:{value:texture(new URL(`../surfaces/cycles/${kind}-surface.webp`,import.meta.url),T.SRGBColorSpace)},
      bakedMean:{value:new T.Vector3(...means[kind])}
    }
    return {
      bakedPigment:{value:texture(new URL(/* @vite-ignore */ `../surfaces/cycles/${kind}-color.webp`,import.meta.url),T.SRGBColorSpace)},
      bakedRelief:{value:texture(new URL(/* @vite-ignore */ `../surfaces/cycles/${kind}-relief.webp`,import.meta.url),T.NoColorSpace)},
      bakedMean:{value:new T.Vector3(...means[kind])}
    }
  }
  function coat(mat,maps,uv,tint,depth){
    bakedLayers.set(mat,maps)
    if(nodes)return
    const before=mat.onBeforeCompile
    const key=mat.customProgramCacheKey()
    mat.customProgramCacheKey=()=>key+'-cycles-'+mat.name
    mat.onBeforeCompile=function(shader,renderer){
      before.call(this,shader,renderer)
      Object.assign(shader.uniforms,maps)
      shader.fragmentShader='uniform sampler2D bakedPigment,bakedRelief; uniform vec3 bakedMean;\n'+shader.fragmentShader
        .replace('#include <metalnessmap_fragment>',`
          #include <metalnessmap_fragment>
          vec2 bakedUV=${uv};
          #ifdef WARD_PLASTER
            // The lime atlas contains two large, distinctive worn patches.
            // Address-dependent orientation and a shared deformation for both
            // relief and colour keep the chipped edges in registration.
            vec2 plasterA=wall*vec2(.63,.82)+wardMix.xy*14.;
            float warpA=weatherNoise(plasterA);
            float warpB=weatherNoise(plasterA.yx*1.37+17.58);
            if(wardMix.z>0.){
              float angle=(wardMix.x-.5)*1.32;
              float s=sin(angle),c=cos(angle);
              bakedUV=mat2(c,s,-s,c)*bakedUV*(.53+.27*wardMix.y)
                +.38*vec2(warpA,warpB);
            }
          #endif
          vec3 pigment=texture2D(bakedPigment,bakedUV).rgb;
          vec3 micro=texture2D(bakedRelief,bakedUV).rgb;
          #ifdef WARD_PLASTER
            if(wardMix.z>0.){
              float bare=smoothstep(.29,.74,.59*warpA+.41*warpB);
              pigment=mix(bakedMean,pigment,.19+.81*bare);
              micro.rg=mix(vec2(.5),micro.rg,.56+.44*bare);
            }
          #endif
          diffuseColor.rgb*=mix(vec3(1.),clamp(pigment/bakedMean,vec3(.28),vec3(1.93)),${tint});
          roughnessFactor=mix(roughnessFactor,micro.b,.32);
        `)
        .replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          {
            // Mirrored and rotated cuts need the local frame of the detail UV.
            vec3 a=cross(dFdy(-vViewPosition),normal);
            vec3 b=cross(normal,dFdx(-vViewPosition));
            vec2 u=dFdx(bakedUV),v=dFdy(bakedUV);
            vec3 t=a*u.x+b*v.x, s=a*u.y+b*v.y;
            float inv=inversesqrt(max(1.e-16,max(dot(t,t),dot(s,s))));
            vec2 xy=micro.rg*2.-1.;
            float z=sqrt(max(.12,1.-dot(xy,xy)));
            normal=normalize(normal+(t*xy.x+s*xy.y)*inv*${depth}/z);
          }
        `)
    }
  }
  const elm=pair('elm')
  coat(wood,elm,'vMapUv.yx*vec2(.72,1.31)',.38,.71)
  coat(timber,elm,'vMapUv*vec2(1.18,1.36)',.48,.89)
  coat(lime,pair('lime'),'vMapUv*1.47',.62,.82)
  coat(tiles,pair('clay'),'vMapUv*vec2(1.71,1.32)',.67,.94)
  coat(stone,pair('stone'),'vMapUv*1.13',.68,.78)
}
