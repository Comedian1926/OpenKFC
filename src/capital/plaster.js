// Offset all plaster layers together. Derive a continuous wear pattern across
// bays but vary plaster mix, patch shape and moisture by instance address.
export function wardPlaster(shader){
  shader.vertexShader='varying vec3 wardMix;\n'+shader.vertexShader.replace('#include <batching_vertex>',`
    #include <batching_vertex>
    wardMix=vec3(0.);
    #if defined(USE_INSTANCING) || defined(USE_BATCHING)
      #ifdef USE_BATCHING
        vec2 loc=batchingMatrix[3].xz;
      #else
        vec2 loc=instanceMatrix[3].xz;
      #endif
      if(max(abs(loc.x),abs(loc.y))>300.){
        vec3 hash=fract(loc.xyx*vec3(.1031,.1030,.0973));
        hash+=dot(hash,hash.yzx+33.33);
        wardMix=fract((hash.xxy+hash.yzz)*hash.zyx);
        wardMix.z=.01+.99*wardMix.z;
        vMapUv+=wardMix.xy;
        vNormalMapUv+=wardMix.xy;
      }
    #endif
  `)
  shader.fragmentShader='#define WARD_PLASTER\nvarying vec3 wardMix;\n'+shader.fragmentShader
    .replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    float flakeDepth=0.;
    if(wardMix.z>0.){
      // Break up repeating runoff with broad and fine patches. A broken
      // edge reveals staggered masonry beneath the whitewash at foot level.
      vec2 w=wall+wardMix.xy*18.;
      vec3 spread=texture2D(erosionMap,w*vec2(.148,.214)).rgb;
      float chalkMix=smoothstep(.21,.78,wardMix.x+.35*(spread.b-.5));
      vec3 wash=mix(vec3(.84,.744,.63),vec3(.91,1.037,1.175),chalkMix);
      float run=smoothstep(.16,.62,spread.g*.59+spread.r*.23+fleck.g*.17+.11*wardMix.y);
      diffuseColor.rgb*=wash*(.86+.35*wardMix.z)*(.76+.58*run);
      float peel=spread.r*.63+rain.g*.23+grit.r*.13+cracks*.23+wardMix.y*.16;
      float heightMask=1.-smoothstep(.64,1.81,wall.y);
      float chip=peel+.17*heightMask+.08*(dash.g-.31)+.075*(grit.b-.3);
      float loss=smoothstep(.55,.612,chip)*heightMask;
      float rim=smoothstep(.514,.56,chip)*(1.-smoothstep(.56,.595,chip))*heightMask;
      vec2 courses=w*vec2(3.41,10.5)+.042*grit.rg;
      vec2 aa=min(fwidth(courses),vec2(.28));
      courses.x+=.5*mod(floor(courses.y),2.);
      vec2 edge=abs(fract(courses)-.5);
      vec2 mortar=smoothstep(vec2(.455,.414)-aa,vec2(.48,.475)+aa,edge);
      float joint=max(mortar.x,mortar.y);
      float kilned=fract(52.982*fract(dot(floor(courses),vec2(.06711,.005837))));
      vec3 brick=vec3(.073,.077,.074)*(.57+kilned*.71+grit.g*.45);
      brick=mix(brick,vec3(.152,.137,.111),joint*.8);
      float resolve=1.-smoothstep(12.,31.,length(vViewPosition));
      float moss=(1.-smoothstep(.55,1.13,wall.y+.53*(rain.r-.31)))
        *smoothstep(.295,.44,spread.g*.34+grit.g*.27+dash.r*.25+.14*fleck.b);
      diffuseColor.rgb=mix(diffuseColor.rgb,brick,loss*(.31+.69*resolve));
      diffuseColor.rgb*=mix(vec3(1.),vec3(.43,.55,.21),moss)*(1.-.33*rim*resolve);
      flakeDepth=(.0014*rim-loss*(.006+.004*joint+.002*kilned))*resolve;
      roughnessFactor=mix(roughnessFactor,.94,loss);
    }
  `)
    .replace('float reliefHeight=', 'float reliefHeight=flakeDepth+')
}
