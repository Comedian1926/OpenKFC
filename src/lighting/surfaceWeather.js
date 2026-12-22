// Camera-space surface gradients avoid tangents on bevels, tiled hips and
// mirrored timbers. Suppress the gradient on edge-on subpixel triangles.
export function relief(height){
  return `
    #include <normal_fragment_maps>
    {
      vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
      vec3 across=cross(dy,normal),along=cross(normal,dx);
      float area=dot(dx,across);
      float reliefHeight=${height};
      vec3 slope=across*dFdx(reliefHeight)+along*dFdy(reliefHeight);
      float fade=1.-smoothstep(5.,17.,length(vViewPosition));
      normal=normalize(normal-sign(area)*slope*fade/max(abs(area),length(slope)*1.65+.000000001));
    }
  `
}

export function surfaceWeather(shader,material,weather){
  shader.uniforms.climate=weather.climate
  shader.uniforms.weatherSeconds=weather.clock
  const roof=material.name==='木作·筒瓦'
  const barrel=material.name==='木作·覆瓦'
  const paving=material.userData.streetPaving
  const timber=material.name==='街铺·髹木'
  const porous=material.name==='街铺·灰泥'||material.name==='木作·石灰'
  const receive=material.isMeshStandardMaterial&&!material.userData.glow&&!material.transparent
  shader.fragmentShader=`uniform vec4 climate; uniform float weatherSeconds;
    float openSky(vec3 p){
      vec2 coord=.5+p.xz*vec2(1.,-1.)/256.;
      float y=textureLod(lightField,coord,0.).b*51.-2.;
      float edge=max(abs(p.x),abs(p.z));
      float sky=max(smoothstep(127.,128.,edge),smoothstep(-.83,-.18,p.y-y));
      #ifdef WARD_SURFACE
        sky*=smoothstep(-.83,-.18,p.y-groundLevel-25.5*sampleWard(p).b);
      #endif
      return sky;
    }
    float weatherNoise(vec2 p){
      vec2 i=floor(p),a=fract(p);
      a=a*a*(3.-2.*a);
      vec4 n=fract((i.x+vec4(0,1,0,1))*.1031+(i.y+vec4(0,0,1,1))*.3197);
      n=fract((n+13.19)*n*(n+6.13));
      return mix(mix(n.x,n.y,a.x),mix(n.z,n.w,a.x),a.y);
    }
    `+shader.fragmentShader
  if(!receive)return
  // Both the tessellated tiles over the shops and the separate ward
  // cylinders use the same view-dependent film of water. Keep the channels
  // dark and catch reflected daylight only on exposed upper shoulders.
  if(roof||barrel)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    #ifdef USE_FOG
    if(climate.x>.001){
      float shoulder=clamp((normal*mat3(viewMatrix)).y,0.,1.);
      vec3 clayR=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float topLight=smoothstep(-.11,.64,clayR.y);
      float glisten=(.016+.098*topLight)*smoothstep(.18,.88,shoulder);
      float film=climate.x*(1.-frost)*openSky(cityPosition+vec3(0.,.12,0.));
      outgoingLight+=fogColor*film*glisten*(1.-roughnessFactor)
        *${roof?'(.95-.52*oxide-.38*bed+.43*clayGrain)':'(.78+.34*rollGrit)'};
    }
    #endif
    #include <opaque_fragment>
  `)
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    float frost=0.;
    if(climate.x+climate.y>.001){
      vec3 surface=normal*mat3(viewMatrix);
      float up=clamp(surface.y,0.,1.);
      float skyAccess=openSky(cityPosition+surface*.11);
      float wash=climate.x*(skyAccess*(.49+.51*up)+.14*(1.-up));
      diffuseColor.rgb*=1.-wash*${porous?'.39':'.285'};
      // Pits, end grain and course joints retain roughness even in rain.
      roughnessFactor=mix(roughnessFactor,${porous?'(.46+.19*roughnessFactor)':
        roof?'clamp(.295+.15*oxide+.085*kilnAge-.065*patchMask-.057*channel+.09*bed+.12*scaleChip+.32*clayGrain+.055*(1.-tileDetail),.19,.8)':
        barrel?'(.288+.102*kilnAge-.061*patchMask+.112*rollGrit)':
        timber?'clamp(.25+.21*groove+.13*torn+.17*scar-.062*worn,.19,.71)':
        paving?'clamp(.32+.21*soil+.18*pits-.137*puddle-.055*track,.15,.74)':
        '(.212+.139*roughnessFactor)'},wash*.92);
      if(climate.y>.001){
        vec2 p=cityPosition.xz;
        float grains=weatherNoise(p*6.3)*.21+weatherNoise(p*1.23)*.31+weatherNoise(p*.46)*.48;
        float settled=smoothstep(.29,.82,up+.42*(grains-.5));
        ${paving?`
          // Melt along the wheel tracks and worn centre of the avenue.
          // Accumulation thins toward a roof edge. Slightly offset the
          // projected test so the snow never follows an exact texel boundary.
          vec2 driftDir=vec2(.74,.51);
          vec3 driftPoint=cityPosition+vec3(driftDir.x,0.,driftDir.y)*(.61*(grains-.5)+.32*(crust-.5));
          vec3 ceiling=vec3(driftPoint.x,0.,driftPoint.z);
          float shelterEdge=openSky(ceiling+vec3(.39,0.,.14))
            +openSky(ceiling-vec3(.39,0.,.14))
            +openSky(ceiling+vec3(.14,0.,-.39))
            +openSky(ceiling-vec3(.14,0.,-.39));
          skyAccess=mix(.25*shelterEdge,openSky(driftPoint),.44);
          skyAccess=smoothstep(.12,.9,skyAccess+.4*(grains-.5));
          float track=(1.-smoothstep(.075,.285,abs(abs(p.x)-1.31+.073*grit)))*street;
          settled*=smoothstep(.31,.81,grains*.51+.34*grit+.21*crust+.07*gutter+.17*foot-.28*track-.063*street);
        `:''}
        ${material.name==='郊原与坊巷'?`
          settled*=smoothstep(.15,.62,grains+.21*sand.b-.34*footfall-.25*road+.07*moss);
        `:''}
        frost=climate.y*skyAccess*settled;
        vec3 powder=vec3(.722,.795,.848)*(.74+.32*grains);
        diffuseColor.rgb=mix(diffuseColor.rgb,powder,frost*.97);
        roughnessFactor=mix(roughnessFactor,.94,frost);
        normal=normalize(mix(normal,vec3(0.,1.,0.)*mat3(viewMatrix),.26*frost));
      }
    }
  `)
}
