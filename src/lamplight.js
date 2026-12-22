import {windowLight} from './lighting/rooms.js'
import {wardPlaster} from './capital/plaster.js'
import {applyWardBounce} from './lighting/wardBounce.js'
import {wardGLSL,gradeGLSL} from './lighting/wardField.js'
import {shelter} from './weather.js'
import {surfaceWeather} from './lighting/surfaceWeather.js'
import {foundations} from './lighting/foundations.js'
import {reflectStreet} from './lighting/shopProbes.js'
import {shadeStreet} from './lighting/streetShadows.js'
import {ageing} from './lighting/wear.js'
import {illuminate} from './lighting/irradiance.js'
import {lanternVolume,sampleLamps} from './lanternVolume.js'
import * as T from 'three'

// Broad pools on streets and quays complement the directional light volume.
function paintPools(c,paper,solid){
  c.fillStyle='black';c.fillRect(0,0,1024,1024)
  c.translate(512,512);c.scale(4,4)
  c.globalCompositeOperation='lighter'
  function pool(x,z,r,p){
    const grad=c.createRadialGradient(x,z,0,x,z,r)
    grad.addColorStop(0,'rgba(255,255,255,'+p+')')
    grad.addColorStop(.55,'rgba(255,255,255,'+p*.41+')')
    grad.addColorStop(1,'rgba(255,255,255,0)')
    c.fillStyle=grad;c.fillRect(x-r,z-r,r*2,r*2)
  }
  for(const x of [8,20,32,45,56])
    for(const z of [16,19.5,22.7])pool(x+.5,z,6.9,.46)
  for(const x of [10,15,24,27,38,42,48,53,68])pool(x,22,4.2,.56)
  for(const x of [-66,-51,-33,-11,14,26,34,66])pool(x,-22,5.4,.74)
  for(const z of [-39,-51,-56,-60,46,55])for(const x of [-5,0,5])pool(x,z,6.75,.65)
  for(const s of [-1,1]){
    for(let z=-18;z<=18;z+=9)pool(4.43*s,z,7.3,.94)
    for(const z of [-78,-65,-50,37,52,64,-27,30])pool(5.5*s,z,6,.56)
    for(const x of [-103,-79,-61,-41,-28,-17,0,16,27,40,52,65,93])pool(x,25.5*s,7,.33)
  }
  for(const x of [-28,-20,-12])for(const z of [-36,-27])pool(x,z,9,.78)
  for(const [x,z] of [[47,-38],[-63,-39],[-63,-55],[0,-101],[0,100],[47,-46],[59,19]])pool(x,z,9,.78)

  for(const [x,z] of [[30,15.6],[-26,-16.6],[9,-98],[41,55]])pool(x,z,5.65,.78)
  pool(-5.026,64,4.85,.83)
  pool(4.88,80.86,3.08,.42)
  pool(-7.6,57,5.7,.89)
  pool(-25.1,35.4,3.78,.72)
  pool(-32,23,4.8,.58)
  for(const [x,z] of [[-18.08,76.69],[-18.08,82.31],[-25.8,77.18],[18.46,78.14],[23.73,81.14]])pool(x,z,4.3,.67)
  const pixels=c.getImageData(0,0,paper.width,paper.height)
  foundations(pixels.data,paper.width,solid)
  const bakedGround=shelter(pixels.data,paper.width,solid)
  c.putImageData(pixels,0,0)
  return bakedGround
}

export function lamplight(scene,grid,probes,solid,weather,field,nodes=false,baked=null){
  const paper=document.createElement('canvas')
  paper.width=paper.height=1024
  const c=paper.getContext('2d',{willReadFrequently:true})
  let bakedGround
  if(baked){
    const {buffer,byteOffset,byteLength}=baked.pools
    const rgba=new Uint8ClampedArray(buffer,byteOffset,byteLength)
    c.putImageData(new ImageData(rgba,1024,1024),0,0)
    bakedGround=true
  }else bakedGround=paintPools(c,paper,solid)
  const map=new T.CanvasTexture(paper),power={value:0}
  const lanterns=grid?(baked?.lanterns??lanternVolume(scene,grid,nodes)):null
  if(nodes)return {map,power,lanterns,bakedGround,prebaked:!!baked,set(idx){probes.set(idx);power.value=[.17,.108,.275,.659][idx]}}
  const decorate=ageing()
  const finishes={'木作·榆木':'wood','木作·石灰':'stone','木作·筒瓦':'clay','木作·覆瓦':'stone','岸石':'stone','桥木':'wood'}
  probes.nearShadow={value:1}
  const decorated=new Set()
  function decorateSurface(mat){
    if(!(mat?.isMeshStandardMaterial||mat?.isMeshLambertMaterial)||mat.alphaTest||mat.fog===false||decorated.has(mat))return
    decorated.add(mat)
    if(finishes[mat.name])decorate(mat,finishes[mat.name])
    const compile=mat.onBeforeCompile
    const key=mat.customProgramCacheKey()
    const local=(mat.userData.streetReflection||mat.userData.streetPaving)&&probes.reflections
    const ward=field&&(mat.userData.wardSurface||mat.name==='郊原与坊巷')
    const finish=[!!ward,mat.name==='木作·筒瓦',mat.name==='木作·覆瓦',mat.name==='街铺·髹木',mat.name==='街铺·灰泥'||mat.name==='木作·石灰',!!mat.userData.streetPaving,!!mat.userData.glow,mat.transparent].join('/')
    const variant=key+finish+(local?'-lamp-street':'-lamp')+(probes.compact?'-atlas':'')
    const marker=probes.recovery?.watch(mat,variant)??''
    mat.customProgramCacheKey=()=>variant
    mat.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer)
      shadeStreet(shader,probes.nearShadow)
      illuminate(shader,probes)
      if(local&&mat.userData.streetPaving){
        shader.uniforms.frontageMaps={value:local.map}
        shader.fragmentShader='#define STREET_PAVING\n'+shader.fragmentShader
      }else if(local)reflectStreet(shader,local)
      surfaceWeather(shader,mat,weather)
      if(ward){
        if(mat.name==='街铺·灰泥')wardPlaster(shader)
        if(probes.wardBounce)applyWardBounce(shader,probes.wardBounce,probes.compact)
        shader.uniforms.wardMap={value:probes.compact?.ward??field.map}
        if(mat.name==='郊原与坊巷')shader.uniforms.yardSoil={value:field.soil.map}
        shader.uniforms.wardCenter={value:field.center}
        shader.uniforms.gradeGrid={value:field.grade}
        shader.vertexShader=gradeGLSL+'varying float groundLevel;\n'+shader.vertexShader
        shader.fragmentShader=(probes.compact?'#define COMPACT_WARD\n':'')+'#define WARD_SURFACE\n'+wardGLSL+shader.fragmentShader
      }
      shader.uniforms.lightField={value:map}
      shader.uniforms.lampPower=power
      shader.uniforms.lanterns={value:lanterns}
      shader.vertexShader='varying vec3 cityPosition;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        cityPosition=(vec4(mvPosition.xyz,1.)*mat4(mat3(viewMatrix))).xyz+cameraPosition;
        ${ward?(mat.name==='郊原与坊巷'?'groundLevel=cityPosition.y+.032;':'groundLevel=cityDatum(cityPosition.xz);'):''}
      `)
      shader.fragmentShader=marker+'varying vec3 cityPosition; uniform sampler2D lightField; uniform float lampPower; uniform highp sampler3D lanterns;\n'+sampleLamps+
        shader.fragmentShader.replace('#include <opaque_fragment>',`
          #ifdef WARD_SURFACE
            vec4 wardData=sampleWard(cityPosition);
            float contact=wardData.g*(1.-smoothstep(.03,1.45,cityPosition.y-groundLevel));
            float underEave=wardData.a*(1.-smoothstep(2.45,3.52,cityPosition.y-groundLevel));
            outgoingLight*=1.-.36*contact-.22*underEave;
            float residualFill=underEave;
            #ifdef WARD_BOUNCE
              residualFill*=1.-wardWeight;
            #endif
            outgoingLight+=diffuseColor.rgb*vec3(.127,.101,.074)*residualFill*(1.-lampPower);
            float shelter=smoothstep(.035,.12,wardData.b)
              *(1.-smoothstep(-.83,-.18,cityPosition.y-groundLevel-25.5*wardData.b));
            float eaveReturn=(1.-smoothstep(.03,.91,(normal*mat3(viewMatrix)).y))
              *(1.-smoothstep(.18,.54,lampPower));
            outgoingLight+=diffuseColor.rgb*vec3(.172,.143,.109)*shelter*eaveReturn;
            outgoingLight+=diffuseColor.rgb*vec3(.37,.311,.239)*shelter*underEave*(1.-smoothstep(.18,.54,lampPower));
            float lampFlux=wardData.r*(1.-smoothstep(2.4,4.9,cityPosition.y-groundLevel));
            outgoingLight+=diffuseColor.rgb*vec3(1.,.43,.14)*lampPower*lampFlux*(1.14+.96*underEave);
            ${windowLight}
          #endif
          float localLight=texture2D(lightField,vec2(.5)+cityPosition.xz*vec2(1.,-1.)/256.).r;
          float falloff=1.-smoothstep(3.,9.,cityPosition.y);
          float bounce=(.68+.32*abs((vec4(normal,0.)*viewMatrix).y))*falloff;
          vec4 volume=cityLamps(lanterns,cityPosition);
          vec3 lampNormal=normal*mat3(viewMatrix);
          vec3 direction=(2.*volume.rgb-volume.a);
          float directLamp=max(0.,dot(lampNormal,direction))+.19*volume.a;
          // Reserve the warmest pool for the storytelling table, not the
          // upper balustrade. A shaded opening faces the seats across the bay.
          vec3 stageDelta=(cityPosition-vec3(-10.48,1.86,57.))*vec3(.48,.68,.41);
          float stageFocus=1.-smoothstep(.09,1.37,length(stageDelta));
          outgoingLight+=diffuseColor.rgb*lampPower*vec3(1.08,.697,.312)
            *stageFocus*(.48+.52*max(0.,lampNormal.y));
          directLamp*=1.-.31*smoothstep(3.1,6.3,cityPosition.y);
          outgoingLight+=diffuseColor.rgb*vec3(1.,.448,.196)*lampPower*entryAO*(.20*localLight*bounce+3.66*directLamp);
          vec3 eyeRay=normalize(cameraPosition-cityPosition);
          vec3 h=normalize(eyeRay+direction/(volume.a+.001));
          float lampPolish=.33;
          #ifdef STANDARD
            lampPolish=1.-clamp(roughnessFactor,0.,1.);
          #endif
          float spec=pow(max(0.,dot(lampNormal,h)),mix(13.,68.,lampPolish))*(.28+1.65*lampPolish);
          outgoingLight+=vec3(1.,.49,.19)*lampPower*directLamp*spec*.224;
          // Invalid derivatives on subpixel bevels must not poison the
          // filtered HDR mirror or glare mip chain. Fall back to diffuse.
          if(any(isnan(outgoingLight))||any(isinf(outgoingLight)))outgoingLight=diffuseColor.rgb*.23;
          #include <opaque_fragment>
        `)
    }
  }
  scene.traverse(o=>{
    // The body has separate head and garment groups. Decorate each shared
    // material once, leaving unrelated imported multi-material assets alone.
    if(Array.isArray(o.material)){
      for(const mat of o.material)if(mat?.userData.resident)decorateSurface(mat)
    }else decorateSurface(o.material)
  })
  return {lanterns,map,set(idx){probes.set(idx);power.value=[.17,.108,.275,.659][idx]}}
}
