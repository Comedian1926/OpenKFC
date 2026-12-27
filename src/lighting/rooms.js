import {facing} from '../capital/bearing.js'
// The same apertures feed street geometry, reflection proxies and light stamps.
// Slots 0..35 belong to the three storeys, 36..55 to the smaller upper roof.
export function roomAt(width,seed,face,floor,bay,arcade){
  const count=width>8?3:2,pitch=width/count
  const variant=(seed+2*bay+face+floor)%3
  if(!face&&!floor&&(arcade||bay===seed%count))return null
  if(face%2&&variant===1)return null
  return {
    id:floor*12+face*3+bay,x:(bay-(count-1)/2)*pitch,
    y:floor*4+(variant===2?2.09:1.882),
    w:variant===2?1.12:pitch*.65,h:variant===2?.88:1.49,
    row:(seed+floor+bay)%3
  }
}

export function roomPanel(m,room,z,color=0xb89f79){
  const {id,x,y,w,h,row}=room
  // The integer part of U carries the slot. Leave a full unit between
  // quads so that BOTH vertices at the right edge decode the same slot.
  m.panel('room',x,y,z,w,h,color,[id*2,row*.25+.004,id*2+1,row*.25+.246])
}

// Match float32 instance translations, including near integer boundaries.
// Integer arithmetic stays well below the exact float limit over the map.
export function wickSeed(x,z,id){
  const k=(Math.floor(Math.fround(x))*73+Math.floor(Math.fround(z))*157+id*43+2000000)%251
  return ((k*k*17+k*23+11)%251)/251
}
export function wickPower(seed){
  return seed<.31?0:.26+.74*(seed-.31)/.69
}

export function roomPaper(paper,wholeSheet=false){
  const room=paper.clone()
  room.name='里坊·透灯窗纸'
  room.userData.glow=wholeSheet?.76:1
  room.customProgramCacheKey=()=>wholeSheet?'ward-room-fibre':'ward-room-paper'
  room.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 roomUV;\n'+shader.vertexShader.replace('#include <batching_vertex>',`
      #include <batching_vertex>
      vec2 house=vec2(0.);
      #ifdef USE_BATCHING
        house=batchingMatrix[3].xz;
      #elif defined(USE_INSTANCING)
        house=instanceMatrix[3].xz;
      #endif
      float slot=floor(uv.x*.5);
      float key=mod(dot(floor(house),vec2(73.,157.))+slot*43.+2000000.,251.);
      float wick=mod(key*key*17.+key*23.+11.,251.)/251.;
      // Only the lattice atlas stores separate rows for the day colour
      // and the less shaded paper used to filter the light.
      roomUV=vec3(uv.x-slot*2.,${wholeSheet?'uv.y':'fract(uv.y*4.)'},wick);
      vMapUv.x=roomUV.x;
      vEmissiveMapUv=vec2(roomUV.x,roomUV.y*${wholeSheet?'1.':'.25'});
    `)
    shader.fragmentShader='varying vec3 roomUV;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      float wick=roomUV.z;
      float fire=step(.31,wick)*(.26+.74*(wick-.31)/.69);
      float offset=fract(13.61*wick);
      vec2 lampDelta=(roomUV.xy-vec2(.25+.5*offset,.32+.29*fract(wick*7.)))*vec2(1.42,1.);
      float halo=1./(1.+6.2*dot(lampDelta,lampDelta));
      float flutter=.984+.016*sin(weatherSeconds*3.7+wick*86.);
      vec3 warmth=mix(vec3(1.,.64,.39),vec3(1.,1.05,1.28),fract(wick*19.));
      totalEmissiveRadiance*=warmth*fire*(.28+1.46*halo)*flutter;
    `)
  }
  return room
}

// Three height bands share the existing half-metre ward atlas. Each texel
// keeps the dominant aperture so opposing lights cannot cancel their vectors.
// RGB stores the offset to the emitter, A its horizontal irradiance.
export function stampWindows(data,n,ox,oz,x,z,side,width,depth,floors,seed,shop,clip,axis,rear=false,gallery=false,skipRoom=-1,lights,upper){
  if(ox<clip.left/2-16||oz<clip.top/2-16||ox>clip.right/2+16||oz>clip.bottom/2+16)return
  for(let face=0;face<4;face++){
    const [c,s]=facing({side,axis},face)
    const w=face%2?depth:width,d=(face%2?width:depth)/2+.039
    for(let j=0;j<floors;j++){
      const slots=(j?upper:lights)?.[face]
      for(let k=0;k<(slots?.length??(w>8?3:2));k++){
        if(rear&&face===2&&!j&&k===(w>8?2:1))continue
        const room=slots?slots[k]:roomAt(w,seed,face,j,k,shop)
        if(!room||room.id===skipRoom||gallery&&room.id===13)continue
        const fire=wickPower(wickSeed(x,z,room.id))
        if(!fire)continue
        const cx=ox+room.x*c+d*s,cz=oz-room.x*s+d*c
        const x0=Math.max(clip.left,Math.floor(2*cx-10)),x1=Math.min(clip.right,Math.ceil(2*cx+10))
        const z0=Math.max(clip.top,Math.floor(2*cz-10)),z1=Math.min(clip.bottom,Math.ceil(2*cz+10))
        const e=fire*Math.min(1,.36*room.w*room.h+.23)
        for(let v=z0;v<z1;v++)for(let u=x0;u<x1;u++){
          const dx=.5*u+.25-cx,dz=.5*v+.25-cz
          const out=s*dx+c*dz
          if(out<-.32||out>4.9)continue
          const across=Math.abs(c*dx-s*dz)
          const t=Math.max(0,across-room.w*.42)
          const r=out*out+2.3*t*t
          if(r>=24)continue
          const flux=Math.round(255*e*(1-r/24)**2/(1+.135*r))
          const p=4*((j+1)*n*n+v*n+u)
          if(data[p+3]>=flux)continue
          data[p]=Math.round(128-25*dx)
          data[p+1]=Math.round(128-25*dz)
          data[p+2]=Math.round((room.y-4*j)*64)
          data[p+3]=flux
        }
      }
    }
  }
}

export const windowLight=`
  // Local direction in metres. Avoid sampling another band at atlas edges.
  vec2 deltaWindow=cityPosition.xz-wardCenter;
  float extentWindow=max(abs(deltaWindow.x),abs(deltaWindow.y));
  if(lampPower>.14&&extentWindow<63.&&(cityPosition.y-groundLevel)<12.){
    float storey=clamp(floor((cityPosition.y-groundLevel)*.25),0.,2.);
    vec2 windowST=.5+deltaWindow/128.;
    windowST.y=(1.+storey+windowST.y)*.25;
    vec4 emitter=wardTexel(windowST);
    if(emitter.a>.003){
      vec2 planar=(emitter.rg*255.-128.)/25.;
      float height=emitter.b*255./64.+4.*storey-(cityPosition.y-groundLevel);
      vec3 ray=vec3(planar.x,height,planar.y);
      vec3 toward=ray*inversesqrt(.11+dot(ray,ray));
      vec3 facing=normal*mat3(viewMatrix);
      float angle=max(0.,dot(facing,toward));
      float loft=1.-smoothstep(1.45,1.99,abs(height));
      if(storey<.5&&height>0.)loft=1.;
      float reach=emitter.a*(1.-smoothstep(47.,63.,extentWindow))*loft;
      float source=reach*smoothstep(.14,.66,lampPower);
      vec3 amber=vec3(1.,.452,.166);
      outgoingLight+=diffuseColor.rgb*amber*source*(.46+1.82*angle);
      // Broaden the reflected patch across the wet stones below a window.
      vec3 sight=normalize(cameraPosition-cityPosition);
      float gleam=max(0.,dot(facing,normalize(sight+toward)));
      float puddle=max(0.,facing.y)*climate.x;
      outgoingLight+=amber*source*angle*pow(gleam,24.)*(.046+.51*puddle);
    }
  }
`
