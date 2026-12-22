import {stoneRange} from './capital/waterSight.js'
import * as T from 'three'
import {rng} from './craft.js'

export const pavingWeather=new WeakMap()
// Noise in world coordinates controls the extent of damp patches. The lamp
// pools and tile relief are independent of the patch size and camera pose.
export function rainMask(){
  const random=rng(63), size=512, signal=new Float32Array(size*size)
  for(let step=4;step<=256;step*=2){
    const field=Float32Array.from({length:step*step},()=>random()-.5)
    const sample=(x,z)=>field[(z%step)*step+x%step]
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const x=i/size*step,z=j/size*step, u=Math.floor(x),v=Math.floor(z)
      const fade=t=>t*t*(3-2*t)
      const a=fade(x-u),b=fade(z-v)
      const value=(1-b)*((1-a)*sample(u,v)+a*sample(u+1,v))+b*((1-a)*sample(u,v+1)+a*sample(u+1,v+1))
      signal[j*size+i]+=value*(4/step)**.54
    }
  }
  // The red channel is the original rain field. Pack independent grain,
  // gravel and compacted earth into the remaining channels of its sampler.
  const pixels=new Uint8ClampedArray(size*size*4)
  for(let i=0;i<signal.length;i++){
    pixels[4*i]=126+183*signal[i]
    pixels[4*i+1]=128+98*(random()+random()-1)
    pixels[4*i+2]=128
    pixels[4*i+3]=128+106*signal[i]+31*(random()-.5)
  }
  // Elliptical grit with a small recess around each pebble. Wrap both
  // axes so a stone can straddle the edge of the repeated 3 m patch.
  for(let i=0;i<4600;i++){
    const x=random()*size,z=random()*size,r=.65+3.8*random()**4
    const skip=Math.ceil(r*1.35),value=92+random()*112
    for(let j=-skip;j<=skip;j++)for(let k=-skip;k<=skip;k++){
      const u=Math.floor(x)+j,v=Math.floor(z)+k
      const d=((u-x)**2+1.6*(v-z)**2)/(r*r)
      if(d<1.44)pixels[4*(((v+size)%size)*size+(u+size)%size)+2]=d>1?85:value+26*(1-d)
    }
  }
  const mask=new T.DataTexture(new Uint8Array(pixels.buffer),size,size)
  mask.wrapS=mask.wrapT=T.RepeatWrapping
  mask.minFilter=T.LinearMipmapLinearFilter
  mask.magFilter=T.LinearFilter
  mask.generateMipmaps=true;mask.needsUpdate=true
  return mask
}

export function weatherStone(road,water){
  const mask=rainMask()
  pavingWeather.set(road.map,mask)
  const mirror=water.mesh.material.uniforms
  // Water and damp stones share one reflected view. The road is excluded
  // from the reflection camera to avoid sampling an active framebuffer.
  water.mesh.renderOrder=-5
  // AO and roughness occupy R and G in the same ARM image with identical
  // UVs. Binding both Three.js slots would exceed 16 samplers with PMREM.
  road.roughnessMap=null
  road.userData.streetPaving=true
  road.customProgramCacheKey=()=>'quay-paving'
  road.onBeforeCompile=shader=>{
    shader.uniforms.weatherMap={value:mask}
    shader.uniforms.mirrorView=mirror.reflectedVP
    shader.uniforms.mirrorLight=mirror.tDiffuse
    shader.fragmentShader=`
      #ifdef STREET_PAVING
      uniform highp sampler2DArray frontageMaps;
      // Look back from the opposite row. A ray toward the west side uses
      // an east-side capture, which sees the full height of the facade.
      vec3 facadeAt(vec3 point, float centreZ, float index, float side, float lod){
        vec3 d=normalize(point-vec3(-side*8.24,1.65,centreZ));
        vec2 uv=.5+vec2(atan(d.z,d.x+1.e-7)*.15915494,asin(clamp(d.y,-1.,1.))*.31830989);
        return textureLod(frontageMaps,vec3(uv,index+step(side,0.)),lod).rgb;
      }
      #endif
      uniform sampler2D weatherMap,mirrorLight;
      uniform mat4 mirrorView;
      // A new impulse per cell and period. Width follows the pixel footprint
      // so small rings disappear smoothly down the street.
      vec2 ripple(vec2 p,float time,float width){
        vec2 cell=floor(p);
        float epoch=time+weatherNoise(cell+vec2(.2,.9));
        vec2 key=cell+floor(epoch);
        vec2 d=fract(p)-.29-.42*vec2(weatherNoise(key),weatherNoise(key+13.));
        float r=length(d),t=fract(epoch);
        float x=(r-.33*t)/(.016+width);
        return d/max(.001,r)*x*exp(-x*x)*sin(3.14159*t);
      }
      `+shader.fragmentShader
      .replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 ground=cityPosition.xz;
        vec2 grainUV=mat2(.79,.613,-.613,.79)*ground;
        float mask=texture2D(weatherMap,grainUV/8.7).r;
        float crust=texture2D(weatherMap,ground/2.73).r;
        float lane=abs(ground.x+.14*sin(ground.y*.23)+.11*(mask-.5));
        float rut=(1.-smoothstep(.044,.19,abs(lane-1.32+.049*(crust-.5))))*smoothstep(24.,31.,abs(ground.y));
        vec2 pavingARM=texture2D(aoMap,vAoMapUv).rg;
        float grout=1.-pavingARM.r;
        // The raised road crown sheds water. Runoff stays in wheel ruts,
        // the two verge gutters and the chipped joints of the market street.
        float street=smoothstep(26.,35.,ground.y)*(1.-smoothstep(5.,6.,lane));
        float gutter=smoothstep(3.42,4.94,lane);
        float waterline=.74*mask+.265*crust+.48*grout+.127*rut;
        waterline+=street*(.107*gutter+.042*rut-.128);
        // Travel polishes two narrow paths. Much of the visible dampness
        // follows joints rather than turning the whole lane into a mirror.
        float verges=street*smoothstep(3.6,5.05,abs(ground.x)+.54*(crust-.5));
        float grit=texture2D(weatherMap,grainUV/.62).r;
        float silt=verges*smoothstep(.29,.72,.39*crust+.41*grit+.2*mask);
        waterline+=street*(.145*(grit-.53)-.05+.092*gutter*grout);
        float foot=texture2D(lightField,vec2(.5)+ground*vec2(1.,-1.)/256.).g;
        foot*=1.-smoothstep(120.,128.,max(abs(ground.x),abs(ground.y)));
        float drift=foot*(.64+.51*crust+.28*grit);
        float soil=smoothstep(.13,.85,drift+.16*grout);
        waterline+=.07*foot-.34*soil;
        // Short scuffs sit on top of the broad, older damp patches. Use
        // the existing noise map so mobile paving needs no extra sampler.
        float flecks=texture2D(weatherMap,ground*vec2(4.1,3.3)).r;
        float haul=texture2D(weatherMap,ground*vec2(.97,.071)).r;
        float track=rut*smoothstep(.18,.73,.57*haul+.27*grit+.16*flecks);
        float pits=smoothstep(.61,.83,.31*crust+.32*grit+.37*flecks+.16*grout);
        float margin=max(smoothstep(.22,.87,foot),verges);
        float deposit=smoothstep(.52,.79,.36*mask+.21*crust+.24*grit+.19*flecks+.22*margin+.29*grout);
        waterline+=.104*track+.104*pits;
        float rainfall=climate.x*openSky(cityPosition);
        waterline+=rainfall*(.39+.17*mask-.19*soil);
        float wet=smoothstep(.427,.761,waterline);
        float puddle=smoothstep(.632,.762,waterline);
        vec3 earth=vec3(.93,.761,.51);
        diffuseColor.rgb*=mix(vec3(.93,1.,1.035),earth,smoothstep(.5,.97,crust)*.8+.15*rut);
        diffuseColor.rgb*=mix(1.16,.49,wet);
        float lichens=smoothstep(.46,.73,crust+.26*grout)*gutter;
        vec3 mud=mix(vec3(.112,.074,.042),vec3(.252,.178,.088),grit);
        diffuseColor.rgb=mix(diffuseColor.rgb,mud*(1.-.45*wet),silt*.66);
        vec3 moss=mix(vec3(.039,.051,.016),vec3(.172,.183,.069),grit);
        float green=smoothstep(.36,.64,.44*mask+.29*grit+.27*crust+.13*grout);
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(mud*.67,moss,green),soil*.91);
        diffuseColor.rgb*=1.-.59*foot;
        float stain=smoothstep(.41,.73,.46*mask+.29*crust+.25*grit);
        diffuseColor.rgb*=1.-.19*verges-.18*track-.36*pits;
        diffuseColor.rgb*=mix(vec3(1.08,1.05,1.01),vec3(.76,.80,.77),stain);
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(mud,moss,green*.67)*(.71-.26*wet),deposit*(.35+.41*margin));
        diffuseColor.rgb+=vec3(.03,.027,.019)*track*(1.-wet);
        diffuseColor.rgb*=mix(vec3(1.),mix(vec3(1.34,1.36,1.38),vec3(.69,.78,.42),lichens),street);
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(mix(mix(roughnessFactor*pavingARM.g,.34,wet*.74),.96,soil)+.085*pits-.13*track,.22,.99);
      `)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 worldUp=vec3(0.,1.,0.);
        vec3 N=normal*mat3(viewMatrix);
        // Thin triangles at grazing angles can have a singular tangent frame.
        // Revert to the pavement plane before computing reflected coordinates.
        if(!(dot(N,N)>.01) || any(isinf(N)))N=worldUp;
        N=normalize(mix(N,worldUp,puddle*.86));
        float footprintRain=length(fwidth(ground));
        if(rainfall>.001&&footprintRain<.084){
          vec2 rings=ripple(ground*2.11,weatherSeconds*1.73,footprintRain)
                    +ripple(ground*3.67+.514,weatherSeconds*2.17,footprintRain);
          float strength=rainfall*(1.-smoothstep(.012,.084,footprintRain))*(.46+.54*puddle);
          N=normalize(N+vec3(rings.x,0.,rings.y)*.294*strength);
          diffuseColor.rgb+=vec3(.088,.106,.132)*length(rings)*strength;
        }
        normal=mat3(viewMatrix)*N;
      `)
      .replace('#include <opaque_fragment>',`
        vec3 eye=normalize(cameraPosition-cityPosition);
        vec3 R=reflect(-eye,normalize(mix(worldUp,N,.175)));
        float f=.07+.69*pow(1.-clamp(dot(N,eye),0.,1.),3.);
        float amount=f*(.055+.37*wet+.53*puddle)*smoothstep(.59,.91,N.y);
        vec3 colour;
        #ifdef STREET_PAVING
        if(ground.y>35. && abs(ground.x)<9.25){
          // The river camera can be culled or contain a previous viewpoint.
          // Wet South Street stones instead use the current hour's probes.
          float side=R.x<0.?-1.:1.;
          float stepX=(9.43-side*ground.x)/max(.001,abs(R.x));
          vec3 point=cityPosition+R*min(19.,stepX);
          float z=point.z;
          float first=z<57.?44.:(z<71.?57.:71.);
          float last=z<57.?57.:(z<71.?71.:88.);
          float offset=z<57.?0.:(z<71.?2.:4.);
          float lod=3.67-2.2*puddle-.45*wet;
          vec3 a=facadeAt(point,first,offset,side,lod);
          vec3 b=facadeAt(point,last,offset+2.,side,lod);
          colour=mix(a,b,smoothstep(first,last,z));
          // Rain joins small puddles across the road crown. Where the ray
          // runs parallel to the street both sides see the same 19 m point.
          // Blend their radiance through zero instead of flipping an atlas ID.
          if(rainfall>.0 && abs(R.x)<.22){
            vec3 otherA=facadeAt(point,first,offset,-side,lod);
            vec3 otherB=facadeAt(point,last,offset+2.,-side,lod);
            float crossfade=.5*(1.-smoothstep(.0,.22,abs(R.x)))*smoothstep(.0,.24,rainfall);
            colour=mix(colour,mix(otherA,otherB,smoothstep(first,last,z)),crossfade);
          }
          float alley=smoothstep(35.,40.,ground.y)*(1.-smoothstep(90.,96.,ground.y));
          amount=alley*smoothstep(.18,.86,wet)*min(.62,(f+.12*puddle)*(.52+.58*puddle))
            *(1.-rainfall*(.19+.19*grit))
            *smoothstep(.5,.93,N.y);
        }else
        #endif
        {
          vec4 proj=mirrorView*vec4(cityPosition+R*(3.42/max(.04,R.y)),1.);
          vec2 q=.5+.5*proj.xy/max(.01,proj.w);
          vec2 edge=min(q,1.-q);
          q=clamp(q,vec2(0.),vec2(1.));
          amount*=smoothstep(.0,.07,min(edge.x,edge.y));
          amount*=1.-smoothstep(85.,${stoneRange}.,distance(cameraPosition,cityPosition));
          float spread=.005+.011*(1.-puddle);
          colour=texture2D(mirrorLight,q).rgb*.40;
          for(int j=1;j<=3;j++){
            vec2 offset=vec2(.002,float(j)*spread);
            colour+=.1*(texture2D(mirrorLight,q-offset).rgb+texture2D(mirrorLight,q+offset).rgb);
          }
        }
        amount*=1.-.93*frost;
        colour*=mix(vec3(1.),vec3(.53,.657,.77),climate.w*.75);
        if(amount>0. && !any(isnan(colour)) && !any(isinf(colour)))
          outgoingLight=mix(outgoingLight,colour,amount);
        #include <opaque_fragment>
      `)
  }
}
