import {millrace,applyMillrace} from './millrace.js'
import {ditches,digField,irrigationTile,bankDistance} from './irrigationPlan.js'
import {imperialPools} from './royalGardenPlan.js'
import {viewSelections} from './passBounds.js'
import {poolReflection} from './poolReflection.js'
import {pondAt,ponds,dig} from './poolBeds.js'
// Shallow pools in closed contours of the generated plain. Perimeters
// have positive freeboard at every terrain vertex, including diagonals.
// All six sites miss houses and roads. Leave the submerged ground walkable.
import * as T from 'three'
import {rng} from '../craft.js'
import {datum,pitch,plainDatum} from './relief.js'
import {addressKey} from './trades.js'

export const hollows=[
  [2840,3800,60,-2.0252],[1320,3780,60,-2.4437],[-1700,3300,60,-1.2591],
  [-780,3240,40,-1.3475],[-260,3520,80,-1.1234],[-1560,3480,40,-1.7006]
].map(([x,z,r,level])=>({x,z,r,level}))

export function poolDepth(x,z,y){
  const tile=irrigationTile(x,z)
  if(tile&&bankDistance(tile.farm,x,z)<1)return digField(tile,plainDatum).level-(y??datum(x,z))
  if(z<3200){
    const pond=pondAt(x,z)
    return pond?dig(pond,plainDatum).level-(y??datum(x,z)):-1
  }
  if(z>3860)return -1
  for(const h of hollows)if(Math.max(Math.abs(x-h.x),Math.abs(z-h.z))<h.r)
    return h.level-(y??datum(x,z))
  return -1
}

export function markHollows(ctx){
  ctx.fillStyle='#0000ce'
  for(const {x,z,r,level} of hollows)
    for(let i=x-r;i<x+r;i+=3)for(let j=z-r;j<z+r;j+=3){
      if(datum(i+1.5,j+1.5)<level+.031)ctx.fillRect(i,j,3,3)
    }
}

export function sedges({x,z,r,level}){
  const random=rng(addressKey(x,z)),clumps=[]
  for(let j=z-r;j<z+r;j+=.91)for(let i=x-r;i<x+r;i+=.91){
    const a=i+.81*random(),b=j+.81*random()
    const h=datum(a,b)-level
    if(h<-.037||h>.041)continue
    const patch=.52+.29*Math.sin(.57*a+.47*b)+.31*Math.cos(.73*b-.14*a)
    if(random()>patch*.59)continue
    clumps.push({x:a,z:b,angle:6.28*random(),scale:(.62+.64*random())*(.62+.41*patch)})
  }
  return clumps
}

export function poolMaterial(image=null,wheel=null){
  const material=new T.MeshStandardMaterial({name:'陂泽·风纹',color:0x425349,roughness:.17,
    // The depth buffer alone loses centimetres at an oblique viewing
    // angle. Bias by a single depth unit and clip on the bed below.
    polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-1})
  // Only the eight millraces have wheel uniforms. Garden mirrors and
  // unpowered ditches must never inherit another material's shader.
  material.customProgramCacheKey=()=>wheel?'pond-wheel':image?'pond-garden':'pond'
  if(wheel)material.userData.wheel=wheel
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float depthOfBed; varying float pondDepth;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pondDepth=depthOfBed;')
    shader.fragmentShader='varying float pondDepth;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 shore=cityPosition.xz;
      float gust=weatherSeconds*.47;
      float chop=weatherNoise(shore*vec2(3.,8.)+vec2(gust,.41*gust));
      float ripple=weatherNoise(shore*vec2(8.,2.)-vec2(.8*gust,gust));
      float lip=pondDepth+.007*(weatherNoise(shore*.52)-.5)+.002*(chop-.5);
      if(lip<=.001)discard;
      float depth=smoothstep(.001,.048,lip);
      float haze=smoothstep(.008,.19,lip);
      float silt=weatherNoise(shore*1.49+vec2(chop*.49,ripple*.37));
      vec3 marl=mix(vec3(.096,.085,.039),vec3(.23,.193,.09),silt)*(.43+.74*chop);
      diffuseColor.rgb=mix(marl,diffuseColor.rgb*vec3(.59,.77,.71),haze);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 d=vec3(chop-.5,0.,ripple-.5)*(.081+climate.x*.109);
      if(climate.x>.001){
        vec2 cell=shore*2.1,local=fract(cell)-.5;
        float size=length(local);
        float age=fract(weatherSeconds*1.8+weatherNoise(floor(cell))*9.);
        float drum=sin((size-.37*age)*107.)*smoothstep(.11,.83,age)*(1.-age)
          *(1.-smoothstep(.018,.098,abs(size-.37*age)));
        d.xz+=climate.x*.4*drum*local/max(.001,size);
      }
      normal=normalize(normal+d*mat3(viewMatrix));
      roughnessFactor=mix(.36,.078+.055*climate.x,depth);
    `).replace('#include <opaque_fragment>',`
      float glint=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
      outgoingLight+=diffuseColor.rgb*glint*(.69+.72*chop)*depth*(1.-.98*lampPower);
      outgoingLight=mix(outgoingLight*vec3(.76,.77,.64),outgoingLight,depth);
      #include <opaque_fragment>
    `)
    if(!material.userData.moat){
      // Keep large wind streaks over the field when the smaller crests
      // fall below a pixel. A warmer bed shows through the shallow lip.
      shader.fragmentShader=shader.fragmentShader.replace('float lip=pondDepth',`
        float resolveCrests=1.-smoothstep(.04,.24,length(fwidth(shore)));
        vec2 reachUV=mat2(.91,.414,-.414,.91)*shore;
        float broadWind=weatherNoise(reachUV*vec2(.23,.79)-gust*vec2(.26,.33));
        float longWave=sin(.72*shore.x+.31*shore.y+gust*.79+broadWind*2.4);
        chop=.5+.23*(broadWind-.5)+.13*longWave+.67*resolveCrests*(chop-.5);
        ripple=.5+.49*(broadWind-.5)+.63*resolveCrests*(ripple-.5);
        float lip=pondDepth`).replace('.078+.055*climate.x','.118+.058*climate.x+.094*(1.-resolveCrests)')
        .replace('#include <opaque_fragment>',`
          vec3 openSkyTone=vec3(.108,.169,.188)*(.87+.26*broadWind);
          outgoingLight+=openSkyTone*glint*depth*(1.-.975*lampPower);
          #include <opaque_fragment>`)
      if(wheel)applyMillrace(shader,wheel)
    }else{
      // Filter the two short wave trains before they alias in a gate view.
      // Broad wind patches carry moving highlights past the fine-wave cutoff.
      shader.fragmentShader=shader.fragmentShader.replace('float gust=weatherSeconds*.47;',`
        float gust=weatherSeconds*.47;
        float fine=1.-smoothstep(.043,.26,length(fwidth(shore)));
        vec2 fetch=mat2(.79,.613,-.613,.79)*shore;
        float bend=weatherNoise(fetch*.31+vec2(.3*gust,0.));
        float drift=weatherNoise(fetch*vec2(.18,.59)-vec2(.16*gust,.28*gust));
        shore=fetch+vec2(drift,bend)*.53;
      `).replace('float lip=pondDepth',`
        chop=.5+.39*(bend-.5)+fine*.71*(chop-.5);
        ripple=.5+.36*(drift-.5)+fine*.72*(ripple-.5);
        float lip=pondDepth`).replace('.078+.055*climate.x','.128+.055*climate.x+.084*(1.-fine)')
    }
    image?.apply(shader)
  }
  return material
}

export function shallowPools(scene,gardens=false,low=false){
  if(gardens)fieldPools(scene)
  const image=gardens?poolReflection(low):null
  const material=poolMaterial(image)
  material.userData.pond=true
  const bodies=gardens?hollows.concat([...ponds.values(),...imperialPools].map(pond=>({...dig(pond,plainDatum),r:10,step:1}))):hollows
  for(const {x,z,r,level,step=pitch} of bodies){
    const g=new T.BufferGeometry(),n=r*2/step,vertices=[],depth=[],ids=[]
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
      const u=x-r+i*step,v=z-r+j*step,a=depth.length
      vertices.push(u,level-.032,v)
      depth.push(level-datum(u,v))
      if(i<n&&j<n)ids.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)
    }
    if(step===1){
      // Skip the dry triangles beyond the reed line.
      let m=0
      for(let k=0;k<ids.length;k+=3){
        const a=ids[k],b=ids[k+1],c=ids[k+2]
        if(Math.max(depth[a],depth[b],depth[c])<-.006)continue
        ids[m++]=a;ids[m++]=b;ids[m++]=c
      }
      ids.length=m
    }
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setAttribute('depthOfBed',new T.Float32BufferAttribute(depth,1))
    g.setIndex(ids)
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,material)
    mesh.name=step===1?'里坊·园池':'南郊·陂塘'
    mesh.receiveShadow=true
    mesh.layers.set(1)
    // Only draw within the radius of the exact terrain triangulation.
    viewSelections.add(mesh)
    mesh.onBeforeRender=(renderer,scene,camera)=>{
      const d=Math.hypot(camera.position.x-x,camera.position.z-z)
      if(step===1&&d<48)image.reflect(renderer,scene,camera,x,z)
      g.setDrawRange(0,d>655?0:ids.length)
    }
    mesh.onAfterRender=()=>g.setDrawRange(0,ids.length)
    scene.add(mesh)
  }
}

// One draw per connected irrigation network. Reuse the very same bed
// vertices as terrain and travel, including the diagonal at each bank.
// Compact away all dry vertices without allocating a new reflection pass.
function fieldPools(scene){
  const shared=poolMaterial()
  for(const farm of ditches){
    const wheel=millrace(farm)
    const material=wheel?poolMaterial(null,wheel):shared
    material.userData.irrigation=true
    const positions=[],depths=[],indices=[]
    for(const tile of farm.tiles){
      const {x,z,heights,level}=digField(tile,plainDatum)
      const remap=new Map()
      function corner(k){
        if(remap.has(k))return remap.get(k)
        const u=x-10+k%21,v=z-10+Math.floor(k/21)
        const i=depths.length
        positions.push(u,level-.032,v)
        depths.push(level-heights[k])
        remap.set(k,i)
        return i
      }
      function face(a,b,c){
        if(Math.min(heights[a],heights[b],heights[c])>=level)return
        if(bankDistance(farm,x-10+a%21,z-10+Math.floor(a/21))>2.5)return
        indices.push(corner(a),corner(b),corner(c))
      }
      for(let j=0;j<20;j++)for(let i=0;i<20;i++){
        const k=j*21+i
        face(k,k+21,k+1)
        face(k+1,k+21,k+22)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('depthOfBed',new T.Float32BufferAttribute(depths,1))
    g.setIndex(indices)
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,material)
    mesh.name='郊野·塘渠/'+farm.id
    mesh.receiveShadow=true
    mesh.layers.set(1)
    viewSelections.add(mesh)
    mesh.onBeforeRender=(renderer,scene,camera)=>{
      const d=Math.hypot(camera.position.x-farm.x,camera.position.z-farm.z)
      g.setDrawRange(0,d>640?0:indices.length)
    }
    mesh.onAfterRender=()=>g.setDrawRange(0,indices.length)
    scene.add(mesh)
  }
}
