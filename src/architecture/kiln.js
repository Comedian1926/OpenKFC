// The address follows the object through batching and reflection passes.
// Keep a single seed for all vertices, including the separate roll meshes.
export function kilnAddress(shader,roll=false){
  shader.vertexShader='varying vec2 kilnBatch;\n'+shader.vertexShader.replace('#include <batching_vertex>',`
    #include <batching_vertex>
    vec2 kilnOrigin=modelMatrix[3].xz${roll?'':'+kilnOffset'};
    #ifdef USE_BATCHING
      kilnOrigin+=batchingMatrix[3].xz;
    #elif defined(USE_INSTANCING)
      kilnOrigin+=instanceMatrix[3].xz;
    #endif
    kilnBatch=floor(127.*fract(kilnOrigin*vec2(.173,.139)));
  `)
  shader.fragmentShader='varying vec2 kilnBatch;\n'+shader.fragmentShader
  if(!roll){
    shader.vertexShader='attribute vec2 kilnOffset;\n'+shader.vertexShader
    return
  }
  shader.vertexShader='attribute vec3 rollSlot; varying vec2 rollCourse;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    rollCourse=vec2(rollSlot.x,rollSlot.y/256.);
    // Every face of a barrel and its lip has the same slot. Its end cap
    // belongs to the first barrel so a broken eave leaves no floating disk.
    vec3 key=vec3(rollSlot.x,rollSlot.z,kilnBatch.x)+vec3(kilnBatch.y,kilnBatch.x,kilnBatch.y);
    vec3 hash=fract(key*vec3(.1231,.103,.0973));
    hash+=dot(hash,hash.yzx+33.33);
    float fracture=fract((hash.x+hash.y)*hash.z);
    if(fracture<(mod(rollSlot.z,32.)<1.5?.038:.009))transformed=vec3(0.);
  `)
  shader.fragmentShader='varying vec2 rollCourse;\n'+shader.fragmentShader
}

// Units are 24 cm courses, measured across and up each pitch. Repairs
// follow whole channels with staggered, irregular ends. Filter the course
// edges away once their width falls below a pixel.
export const kilnWear=`
  vec3 kilnSeed=fract(vec3(kilnBatch.xyx)*vec3(.3271,.7813,.513)+vec3(.37,.69,.29));
  kilnSeed=fract(kilnSeed+dot(kilnSeed,kilnSeed.yzx+5.91));
  float kilnAge=.19+.76*kilnSeed.x;
  float kilnWidth=2.+floor(5.*kilnSeed.z);
  vec2 kilnCentre=floor(vec2((kilnSeed.y-.5)*34.,3.+12.*fract(kilnSeed.z*3.1)));
  vec2 kilnDelta=units-kilnCentre;
  float kilnEnd=fract((floor(units.x+.5)+kilnBatch.x)*.618);
  kilnEnd=mix(kilnEnd,.5,smoothstep(.37,1.,detailAA));
  float kilnSide=abs(kilnDelta.x)-kilnWidth;
  float kilnReach=abs(kilnDelta.y+3.*(kilnEnd-.5))-(2.+kilnEnd*2.);
  float patchEdge=max(kilnSide,kilnReach);
  float patchMask=(1.-smoothstep(-.32-detailAA,.32+detailAA,patchEdge))*smoothstep(.16,.35,kilnSeed.y);
  // Rain exposure differs on opposite sides even with matching pitch UVs.
  patchMask*=smoothstep(.11,.54,weatherNoise(cityPosition.xz*.23+kilnBatch*.12));
  vec3 oldKiln=mix(vec3(.59,.69,.76),vec3(1.25,1.08,.89),kilnSeed.z);
  oldKiln*=1.15-.39*kilnAge;
  vec3 replacement=mix(vec3(.25,.40,.56),vec3(.80,.55,.36),step(.74,kilnSeed.x));
  vec3 kilnTone=mix(oldKiln,replacement,patchMask*.86);
`

export function rollMaterial(stone){
  const mat=stone.clone(),before=stone.onBeforeCompile
  mat.name='木作·覆瓦'
  mat.customProgramCacheKey=()=> 'ward-barrel-v2'
  mat.onBeforeCompile=(shader,renderer)=>{
    before.call(mat,shader,renderer)
    kilnAddress(shader,true)
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 units=rollCourse;
      float detailAA=.18;
      ${kilnWear}
      vec2 abrasion=cityPosition.xz+cityPosition.y*vec2(.69,-.73);
      float rollFade=1.-smoothstep(.011,.072,length(fwidth(abrasion)));
      float rollGrit=mix(.5,weatherNoise(abrasion*29.),rollFade);
      float runnels=weatherNoise(abrasion*5.8+kilnBatch*.17);
      diffuseColor.rgb*=kilnTone*(.71+.33*rollGrit+.24*runnels);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(.53+.21*kilnAge,.46,patchMask)+.16*(rollGrit-.5);
    `)
  }
  return mat
}
