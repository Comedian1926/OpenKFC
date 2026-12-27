import {wardShadowLayer} from './capital/wardShadows.js'
import {clay,newFronts} from './capital/marketStudy.js'
import {courtBlend} from './capital/stoneMarketPlan.js'
import {sunCoverage,sunDistance} from './lighting/sunCoverage.js'
import {centralLamps} from './riverFlow.js'
import {weatherState} from './weather.js'
import {streetShadows} from './lighting/streetShadows.js'
import {skyLights} from './carp.js'
import {ridges} from './ridges.js'
import * as T from 'three'
import {rng, v} from './craft.js'
import {createWuxiaEnvironment} from './environment.mjs'

// Calibrated for the size of this city, in the order used by the time dial.
export const times=[
 {name:'晨雾',hour:'卯时',base:'mist',sun:[-.525,.366,-.767],fog:0xb6cbd3,density:.0096,
   high:0x7998ab, cloud:0xffebd9,low:0xffe1bf,light:0xffe4bc,sky:0xd5e4f5,ground:0xc4b4ae,direct:3.14,fill:1.58,gain:.97,lamps:.42,river:0x47645f},
 {name:'晴昼',hour:'午时',base:'day',sun:[.62,.832,.68],fog:0x91aed1,density:.00465,
   high:0x4276b1,cloud:0xfffaf1,low:0xb7d2f1,light:0xfff1e4,sky:0xc1d4f4,ground:0xaf9f96,direct:5.21,fill:1.48,gain:1.035,lamps:.065,river:0x294556},
 {name:'斜阳',hour:'酉时',base:'dusk',sun:[.893,.143,-.442],fog:0x636782,density:.00485,
   high:0x6485a0,cloud:0xf7c194,low:0xee9868,light:0xffb468,sky:0xb7cefa,ground:0xafa7aa,direct:5.15,fill:1.49,gain:1.08,lamps:.63,river:0x182738},
 {name:'灯夜',hour:'戌时',base:'dusk',sun:[.91,.184,-.398],fog:0x364c70,density:.0063,
   high:0x101b36,cloud:0x727998,low:0x8d7483,light:0xb7d6ff,sky:0x94aadf,ground:0x9c7b75,direct:1.25,fill:1.37,gain:1.04,lamps:1.64,river:0x0d2334}
]
// Same exposure as noon. Light the south steps from across the street.
// Change the preset before the sky, shadow culling and streaming read it.
if(clay==='sun'||newFronts)Object.assign(times[1],{
  sun:[.68,.90,-.76],light:0xffebcf,sky:0xb8d5ff,ground:0xbab3a8,
  direct:5.78,fill:1.36,fog:0xc0d4e9,density:.0086
})
function makeSky(scene,weather){
  const loader=new T.TextureLoader()
  const day=loader.load(new URL('./surfaces/kloofendal_48d_partly_cloudy_puresky.webp',import.meta.url).href)
  const evening=loader.load(new URL('./surfaces/table_mountain_1_puresky.webp',import.meta.url).href)
  day.wrapS=evening.wrapS=T.RepeatWrapping
  const u={climate:weather.climate,air:{value:scene.fog.color},seconds:{value:0},sun:{value:v(1,0,0)},day:{value:day},evening:{value:evening},
    probe:{value:0},high:{value:new T.Color()},low:{value:new T.Color()},cloud:{value:new T.Color()},night:{value:0},phase:{value:2}}
  const sky=new T.Mesh(new T.SphereGeometry(540,48,24),new T.ShaderMaterial({
    uniforms:u,side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 dir;
      void main(){
        dir=position;
        vec4 screen=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=screen.xyww;
      }`,
    fragmentShader:`
      varying vec3 dir;
      uniform vec3 high,low,cloud,sun,air;
      uniform vec4 climate;
      uniform float seconds,night,phase,probe;
      uniform sampler2D day,evening;
      void main(){
        vec3 d=normalize(dir);
        float h=max(0.,d.y),pitch=asin(h);
        float cosine=clamp(dot(d,sun),0.,1.);
        float arc=length(d-sun);
        float bearing=(atan(d.x,-d.z)-atan(sun.x,-sun.z))/6.283185;
        float drift=.011*sin(.017*seconds)*(1.-pow(cosine,10.));
        float daylight=1.-step(.1,abs(1.-phase));
        float sunPitch=mix(.227,.835,daylight);
        float elev=pitch+(sunPitch-asin(sun.y))*smoothstep(0.,.11,h)*(1.-smoothstep(.96,1.56,h));
        vec2 st=vec2(mix(.6372,.5947,daylight)+bearing+drift,.5+elev/3.14159);
        // atan jumps by a full revolution when looking south. Repeat
        // wrapping fixes the sample position, but the implicit derivative
        // still picked the coarsest mip on a vertical stripe of pixels.
        vec2 gx=dFdx(st),gy=dFdy(st);
        gx.x-=floor(gx.x+.5);
        gy.x-=floor(gy.x+.5);
        vec3 sky=daylight>.5?textureGrad(day,st,gx,gy).rgb:textureGrad(evening,st,gx,gy).rgb;
        // The local sky textures store linear HDR radiance compressed with gamma 0.29.
        sky=pow(max(vec3(0.),sky),vec3(1./.29))*10.;
        float sunward=pow(cosine,6.);
        if(phase==2.){
          sky=min(sky,vec3(1.62))*mix(vec3(.149,.224,.44),vec3(.72,.245,.122),sunward*.72+.1);
          sky+=vec3(1.,.211,.036)*.55*pow(cosine,36.);
          sky+=vec3(.61,.156,.091)*sunward*exp(-h*3.);
        }else if(phase==1.){
          float billow=smoothstep(.28,1.6,sky.r);
          sky=mix(vec3(.067,.267,.61),sky*(.93+.22*billow),.37+.63*billow);
        }else if(phase==0.)sky=sky*.64+vec3(.26,.29,.37);
        else if(phase==3.)sky=min(sky,vec3(1.6))*.163*vec3(.27,.59,1.);
        float dusk=float(phase==2.);
        vec3 horizon=low*mix(night>.5?.43:1.17,.68+.44*sunward,dusk);
        sky=mix(horizon,sky,smoothstep(.0,.156,h));
        sky+=dusk*vec3(1.,.28,.043)*exp(-arc*10.)*1.42;
        vec3 disc=mix(vec3(1.,.63,.31),vec3(.64,.82,1.),night);
        if(night>.5){
          // Resolve the lunar disc and its silver lining at sky resolution.
          vec3 right=normalize(cross(sun,vec3(0.,1.,0.)));
          vec2 p=vec2(dot(d,right),dot(d,cross(right,sun)))/.032;
          vec3 wisp=textureGrad(evening,st+vec2(.099,.038),gx,gy).rgb;
          float veil=smoothstep(.27,.79,wisp.r);
          sky+=vec3(.039,.096,.184)*exp(-arc*4.4)*(.42+1.9*veil);
          sky+=vec3(.31,.48,.69)*exp(-arc*20.);
          if(arc<.035){
            float maria=texture2D(day,vec2(.8,.716)+p*.186).r;
            float rim=sqrt(max(0.,1.-dot(p,p)));
            vec3 moon=vec3(.84,.975,1.1)*(.41+rim*.58+.62*smoothstep(.34,.61,maria));
            sky=mix(sky,moon,1.-smoothstep(.031,.032,arc));
          }
        }else sky+=disc*(1.-smoothstep(.020,.0215,arc))*9.;
        sky+=disc*mix(.59,.074,night)*pow(cosine,100.);
        vec2 cell=floor(d.xz/(h+.06)*690.);
        float star=fract(sin(dot(cell,vec2(131.25,276.31)))*49351.);
        sky+=night*smoothstep(.9986,1.,star)*smoothstep(.16,.39,h)*.66;
        if(probe<.5 && climate.w>0.){
          // Two moving cloud layers break up the zenith. Meet the actual
          // distance fog at the horizon, including the reflected camera.
          vec2 flow=vec2(seconds*.0013,0.);
          float cover=textureGrad(day,st+flow+.24,gx,gy).r*.61+textureGrad(evening,st-flow*.64,gx,gy).g*.39;
          float crest=smoothstep(.26,.71,cover);
          vec3 bank=air*mix(vec3(.42,.47,.56),vec3(1.32,1.31,1.29),crest);
          bank+=air*(.46*pow(cosine,8.)+.22*climate.y);
          bank=mix(air,bank,smoothstep(.0,.33,h));
          sky=mix(sky,bank,clamp(climate.w+.31*climate.z+.085*climate.y,0.,1.));
        }
        if(probe>.5){
          // Indirect light in the alleys comes from a narrow span of visible
          // sky and the warm bounce off the timber below the horizon.
          vec3 groundLight=mix(vec3(.084,.068,.061),vec3(.033,.026,.024),night);
          sky=mix(groundLight,min(sky,vec3(2.7)),smoothstep(-.2,.42,d.y));
        }else{
          // At altitude the plain ends at the camera clip plane, long before
          // the distant mountains. Continue the same fog colour below them.
          sky=mix(air,sky,smoothstep(0.,.049,d.y));
        }
        gl_FragColor=vec4(sky,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  sky.name='薄云'
  sky.frustumCulled=false
  sky.renderOrder=100
  scene.add(sky)
  return u
}

function flock(scene,rand){
  const count=26,geo=new T.BufferGeometry()
  const pos=new T.BufferAttribute(new Float32Array(count*6*3),3)
  geo.setAttribute('position',pos)
  const birds=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x382e2c,side:T.DoubleSide}))
  birds.frustumCulled=false
  scene.add(birds)
  const roots=Array.from({length:count},(_,i)=>[rand()*25+(i>12?53:10),rand()*6+21,rand()*20-(i>12?49:3),rand()*12])
  return t=>{
    roots.forEach(([x,y,z,s],i)=>{
      const p=i*6,w=t*.052+s*.13,cy=y+Math.sin(w*4+s),cx=x+Math.sin(w)*27,cz=z+Math.cos(w)*22
      const wing=Math.cos(s+t*3.5)*.37
      for(let k=0;k<2;k++){
        pos.setXYZ(p+3*k,cx-.18,cy,cz)
        pos.setXYZ(p+3*k+1,cx-.12,cy+wing,cz+(k===0?.78:-.78))
        pos.setXYZ(p+3*k+2,cx+.31,cy+.093,cz)
      }
    })
    pos.needsUpdate=true
  }
}

export function createHorizon(scene,renderer,water,low,weather=weatherState()){
  const rand=rng(330), env=createWuxiaEnvironment(T,scene)
  const sky=makeSky(scene,weather), birds=flock(scene,rand), lights=skyLights(scene)
  ridges(scene,sky)
  const sun=env.sun
  sun.castShadow=true
  // The river can be the first view to request sunlight. Keep layer 1
  // casters (roofs, carved wood and streamed houses) in the shared atlas
  // even though the reflected camera uses a simplified shoreline on layer 2.
  if(renderer.isWebGPURenderer)sun.shadow.camera.layers.enable(1)
  sun.shadow.camera.layers.enable(wardShadowLayer)
  sun.shadow.mapSize.setScalar(low?2048:4096)
  Object.assign(sun.shadow.camera,sunCoverage)
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=low?.049:.036
  sun.shadow.bias=low?-.00023:-.000145
  sun.shadow.radius=2.2
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  const close=streetShadows(scene,renderer,sun,low)
  if(renderer.isWebGPURenderer)close.close.castShadow=false
  const warm=new T.Color()
  const focus=v(0,0,0)
  // Only the sky is drawn into the probe. Cache its roughness mip levels for
  // each hour instead of rendering another six faces on every animation frame.
  const reflections=new Map()
  const dome=new T.Scene()
  dome.add(scene.getObjectByName('薄云').clone(false))
  const pmrem=!renderer.isWebGPURenderer&&!low&&renderer.extensions.has('EXT_color_buffer_float')?new T.PMREMGenerator(renderer):null
  function indirect(idx){
    if(!pmrem||!sky.day.value.image||!sky.evening.value.image)return
    if(!reflections.has(idx)){
      sky.probe.value=1
      try{reflections.set(idx,pmrem.fromScene(dome,0,.1,1000,{size:64}))}
      finally{sky.probe.value=0}
    }
    scene.environment=reflections.get(idx).texture
    scene.environmentIntensity=[.15,.14,.23,.42][idx]
  }
  function set(idx){
    const l=times[idx], night=idx===3
    const dir=v(...l.sun).normalize()
    sky.sun.value.copy(dir)
    close.set(dir)
    sky.phase.value=idx
    sky.high.value.set(l.high)
    sky.low.value.set(l.low)
    sky.cloud.value.set(l.cloud)
    sky.night.value=night?1:0
    indirect(idx)
    sun.position.copy(dir).multiplyScalar(sunDistance)
    sun.color.set(l.light);sun.intensity=l.direct
    env.fill.color.set(l.sky);env.fill.groundColor.set(l.ground)
    env.fill.intensity=l.fill*(scene.environment ? .93 : 1)
    scene.fog.color.set(l.fog);scene.fog.density=l.density
    renderer.toneMappingExposure=l.gain
    renderer.shadowMap.needsUpdate=true
    const u=water.mesh.material.uniforms
    u.daylight.value=[.64,1,.53,.043][idx]
    u.body.value.set(l.river);u.sky.value.set(l.fog).multiplyScalar(night?.4:.7)
    u.sunset.value.copy(dir);u.gleam.value=night?.2:1

    warm.set(0xffa253)
    scene.traverse(o=>{
      const m=o.material
      if(m?.userData?.glow && m.emissive) m.emissiveIntensity=m.userData.glow*l.lamps
    })
    water.setLights(centralLamps.map(point=>({
      position:v(...point),color:warm,power:21*l.lamps,radius:.232
    })).concat([-1,1].map(s=>({
      position:v(-11.65,.55,2+s*.98),color:warm,power:3.8*l.lamps,radius:.143
    }))))
  }
  const weatherAir=[0xbfcdd0,0xa5b4bd,0x727d90,0x384c69].map(c=>new T.Color(c))
  const overcast=new T.Color(0xc7dbeb)
  function relight(){
    const idx=sky.phase.value,l=times[idx],v=weather.climate.value
    const cloud=v.w,night=idx===3
    sun.intensity=l.direct*(1-.91*cloud)
    sun.color.set(l.light).lerp(overcast,.68*cloud)
    env.fill.color.set(l.sky).lerp(overcast,cloud*(night?.11:.67))
    env.fill.intensity=l.fill*(scene.environment?.93:1)*(1+.16*cloud+.19*v.y-.32*v.x)
    env.fill.groundColor.set(l.ground).lerp(overcast,.69*v.y)
    scene.fog.color.set(l.fog).lerp(weatherAir[idx],cloud)
      .multiplyScalar(1-.52*v.x+.17*v.y+.13*v.z)
    // The snow preset already carries valley mist. Count the overlap
    // once, keeping the stronger extinction when fading into actual fog.
    scene.fog.density=l.density+.006*v.x+.021*Math.max(0,v.z-.26*v.y)+.003*v.y
    const u=water.mesh.material.uniforms
    u.gleam.value=(night?.2:1)*(1-.95*cloud)
    u.sky.value.copy(scene.fog.color).multiplyScalar(night?.4:.7)
    water.setWeather(.34+v.x*.91+v.y*.16-.19*v.z,v.x)
  }
  return {sun,set,close,focus,update(t,position){
    relight()
    scene.fog.density*=1-.62*T.MathUtils.smoothstep(position.y,23,123)
    // Keep another roof line legible through the market gate at midday.
    // Leave fog banks and precipitation at their authored extinction.
    if(sky.phase.value===1){
      const v=weather.climate.value
      scene.fog.density-=times[1].density*.29*courtBlend(position)*(1-Math.max(v.x,v.y,v.z,v.w))
    }
    const {color,density}=scene.fog
    water.mesh.material.uniforms.riverAir.value.set(color.r,color.g,color.b,density)
    close.follow(position)
    sky.seconds.value=t; birds(t); lights(t,sky.phase.value)
    if(Math.hypot(position.x-focus.x,position.z-focus.z)>47){
      focus.set(Math.round(position.x/36)*36,0,Math.round(position.z/36)*36)
      env.group.position.copy(focus)
      sun.shadow.needsUpdate=true
      renderer.shadowMap.needsUpdate=true
    }
  }}
}
