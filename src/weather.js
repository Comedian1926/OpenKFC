import {growingYear} from './seasons.js'
import * as T from 'three'
import {top,ground} from './travel.js'
import {gradeGLSL} from './lighting/wardField.js'
import {rng} from './craft.js'
import {writeShelterBase} from './lighting/shelterBase.js'

const shelterBase=typeof __BLADE_SHELTER__==='undefined'?null:__BLADE_SHELTER__

// Channels shared by the sky, reflected river, foliage, stone, air and sound.
// Rain, snow, valley mist and optical cloud cover are independent weights.
export const forecasts={
  clear:['晴和',0,0,0,0],drizzle:['疏雨',.34,0,.105,.37],
  rain:['骤雨',1,0,.26,.94],fog:['江雾',0,0,1,.58],snow:['初雪',0,1,.26,.77]
}
export function weatherState(year=growingYear()){
  const value=new T.Vector4(0,0,0,0),start=value.clone(),end=value.clone()
  let elapsed=2,key='clear'
  const windTravel={value:0},clock={value:0},climate={value}
  function set(name,instant=false){
    if(!Object.hasOwn(forecasts,name))return false
    key=name
    start.copy(value)
    end.fromArray(forecasts[key],1)
    elapsed=instant?2:0
    if(instant)value.copy(end)
    return true
  }
  return {clock,windTravel,climate,set,year,get key(){return key},
    advance(dt,t,forecast){
      year.advance(dt)
      clock.value=t
      windTravel.value+=dt*(.75+1.88*value.x)
      // The gameplay clock owns the blend even on the first frame after load.
      // Preview mode retains the original interruptible real-time fade.
      if(forecast){
        key=forecast.key
        elapsed=forecast.blendSeconds
        start.fromArray(forecasts[forecast.from],1)
        end.fromArray(forecasts[key],1)
      }else{
        if(elapsed>=2)return
        elapsed=Math.min(2,elapsed+dt)
      }
      if(elapsed===2)value.copy(end)
      else value.lerpVectors(start,end,T.MathUtils.smoothstep(elapsed,0,2))
    }}
}

// Bake the upper envelope, including the eaves rather than just the wall
// footprint, into the unused blue lamp channel. Five levels per metre.
export function shelter(data,size,solid,base=shelterBase){
  const scale=size/256,mid=size*.5
  const baked=size===1024&&writeShelterBase(data,size,base)
  if(!baked){
    for(let z=0;z<size;z++)for(let x=0;x<size;x++){
      const y=ground((x+.5-mid)/scale,(z+.5-mid)/scale)
      data[4*(z*size+x)+2]=Math.round(5*(y+2))
    }
  }
  for(const o of solid){
    const r=o.roof
    // Trunks have a narrow, tall walk blocker, not a flat canopy.
    if(!r&&o.w<=.27&&o.d<=.27&&o.h===4.7)continue
    const w=r?(r.side?r.hd:r.hw):o.w,d=r?(r.side?r.hw:r.hd):o.d
    const left=Math.max(0,Math.floor(mid+(o.x-w)*scale))
    const right=Math.min(size,Math.ceil(mid+(o.x+w)*scale))
    const bottom=Math.min(size,Math.ceil(mid+(o.z+d)*scale))
    for(let j=Math.max(0,Math.floor(mid+(o.z-d)*scale));j<bottom;j++){
      for(let i=left;i<right;i++){
        const y=top(o,(i+.5-mid)/scale,(j+.5-mid)/scale)
        const k=4*(j*size+i)+2
        data[k]=Math.min(255,Math.max(data[k],Math.round(5*(y+2))))
      }
    }
  }
  return baked
}

export function precipitation(scene,weather,map,low,ward){
  const rand=rng(1278)
  const count=low?12800:24576
  const geometry=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
  const seeds=Float32Array.from({length:count*4},()=>rand())
  geometry.setAttribute('seed',new T.InstancedBufferAttribute(seeds,4))
  const uniforms={climate:weather.climate,seconds:weather.clock,windTravel:weather.windTravel,roofs:{value:map},tint:{value:new T.Color()}}
  if(ward)Object.assign(uniforms,{wardRoofs:{value:ward.map},wardCenter:{value:ward.center},gradeGrid:{value:ward.grade}})
  const field=new T.Mesh(geometry,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      attribute vec4 seed;
      uniform vec4 climate;
      uniform float seconds,windTravel;
      uniform sampler2D roofs;
      ${ward?'uniform sampler2D wardRoofs;'+gradeGLSL:''}
      varying vec2 st;
      varying float alpha,flake;
      void main(){
        st=position.xy*2.;
        flake=step(.5,fract(seed.w*107.));
        float weight=mix(climate.x,climate.y,flake);
        weight=sqrt(weight)*smoothstep(.0,.28,weight+.24-fract(seed.z*157.));
        float speed=mix(9.+seed.w*5.,.72+seed.w*.91,flake);
        float wind=.75+1.88*climate.x;
        vec3 velocity=vec3(-wind,-speed,-.42*wind);
        vec3 extent=vec3(37.,22.,37.);
        vec3 p=extent*seed.xyz-vec3(windTravel,seconds*speed,.42*windTravel);
        p.xz+=flake*vec2(.66*sin(seconds*1.56+seed.z*53.),.43*cos(seconds*1.82+seed.x*39.));
        // Camera motion only recycles particles beyond the visible radius.
        vec3 eyeOffset=mod(p-cameraPosition+.5*extent,extent)-.5*extent;
        p=cameraPosition+eyeOffset;
        vec2 uv=.5+p.xz*vec2(1.,-1.)/256.;
        float roof=textureLod(roofs,uv,0.).b*51.-2.;
        ${ward?'roof=max(roof,25.5*textureLod(wardRoofs,vec2(.5,.125)+(p.xz-wardCenter)/vec2(128.,512.),0.).b)+cityDatum(p.xz);':''}
        float radius=length(eyeOffset.xz);
        float fade=(1.-smoothstep(13.,18.4,radius))*(1.-smoothstep(8.,11.,abs(eyeOffset.y)));
        if(weight<.002||p.y<roof+.043||fade<=.0){
          gl_Position=vec4(2.,2.,2.,1.);
          alpha=0.;
          return;
        }
        vec4 view=viewMatrix*vec4(p,1.);
        vec2 motion=(mat3(viewMatrix)*velocity).xy;
        vec2 axis=normalize(motion+vec2(.00001));
        float width=mix(.003+.0011*radius,.014+seed.w*.035,flake);
        width=min(width,max(.0,-view.z)*mix(.00143,.014,flake));
        float span=mix(min(min(.21,.048*max(.0,-view.z)),.015*length(motion))*(.69+.45*seed.w),width,flake);
        view.xy+=axis*st.y*span+vec2(-axis.y,axis.x)*st.x*width;
        gl_Position=projectionMatrix*view;
        alpha=fade*weight*smoothstep(.36,1.54,-view.z)*(.46+.54*seed.x);
      }`,
    fragmentShader:`
      varying vec2 st;
      varying float alpha,flake;
      uniform vec3 tint;
      void main(){
        float r=length(st);
        float streak=max(0.,1.-abs(st.x))*(1.-st.y*st.y);
        float petal=1.-smoothstep(.13,.99,r);
        gl_FragColor=vec4(tint,mix(.32*streak,.97*petal,flake)*alpha);
      }`
  }))
  field.name='巷雨与初雪'
  field.frustumCulled=false
  field.layers.set(1)
  field.visible=false
  field.renderOrder=9
  scene.add(field)
  return phase=>{
    const {x,y}=weather.climate.value
    field.visible=x+y>.002
    uniforms.tint.value.set([0xd8e3ed,0xf3faff,0xe5d8d2,0xabc3ea][phase])
    geometry.instanceCount=field.visible?count:0
  }
}
