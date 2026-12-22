import {finishBankWall} from './bankFinish.js'
import {districtLots,districtPaths} from './districtCourts.js'
import {northWardPaths,northWardLots} from './northWardPlan.js'
import {rainbowWardPaths,rainbowWardLots} from './rainbowWardPlan.js'
import {eastLandingPaths} from './eastLandingPlan.js'
import {lectureLots,lecturePaths} from './lecturePlan.js'
import {washeLots,washePaths} from './washePlan.js'
import {wardCourtPaths,wardCourtLots} from './wardCourtPlan.js'
import {cornerAprons} from './cornerPlan.js'
import {eastWharfLots,eastWharfPaths} from './eastWharf.js'
import {physicLots,physicPaths} from './physicPlan.js'
import {southFairLots,southFairPaths} from './southFair.js'
import {loadingLanes} from './deliveryLanes.js'
import {westLots,westLanes} from './westPort.js'
import {musterLots,musterPaths} from './musterPlan.js'
import {lakePaths,lakeLots} from './jinmingPlan.js'
import {lakeRows} from './jinmingPlan.js'
import {ditches,fieldLanes} from './irrigationPlan.js'
import {eastGateLanes,eastGateLots} from './eastGatePlan.js'
import {embankments} from './moatPlan.js'
import {watchLanes} from './scarp.js'
import {precinctLanes,precinctLots} from './precinctPlan.js'
import {villageLanes,villageLots} from './roadVillages.js'
import {gatePaths,gateTowers} from './xuandePlan.js'
import {postLanes,postLots} from './postRoadPlan.js'
import {householdLanes,householdRooms} from './householdPlan.js'
import {crossStreets} from './crossMarkets.js'
import {islandRails} from './lakeCourt.js'
import {streets} from './course.js'
import {shallowPools,markHollows} from './hollows.js'
import {tilthGLSL} from './tilth.js'
import {courtPaths,enclosures,wings} from './courtPlan.js'
import {courtOffset} from './scale.js'
import {ferryRoads,rainbow} from './bridgeMarket.js'
import {bankParts,bankInset} from './bankPlan.js'
import {soilGLSL} from '../lighting/plotField.js'
import {alleys} from './alleys.js'
import {size,metres,north,west} from './copse.js'
import {gardenGround} from './meadow.js'
import {aggregate} from '../lighting/yardGround.js'
import {groundMesh} from './groundMesh.js'
import {relief} from '../lighting/surfaceWeather.js'
import * as T from 'three'
import {paint,place,slab,box,mat} from '../craft.js'
import {waters,holes,circuit,lake,walls} from './plan.js'

// The five water surfaces share a single reflection camera. UV.y is a signed
// cross-section coordinate, so the shallow band follows bends in the quays.
export function waterways(mesh,low){
  const vertices=[],uv=[],index=[],boxes=[],sections=[],margins=[],currents=[]
  function strip(channel,a,b,c,d,rows,cols){
    const start=vertices.length/3,bounds=new T.Box3(),offset=index.length
    // Two signed metric distances interpolate independently. Taking the
    // minimum in the shader keeps the thalweg off-centre on unequal banks.
    // The reverse edge of the polygon starts at d, not b.
    const left=bankParts(a),right=bankParts(d)
    const lenA=Math.hypot(c[0]-a[0],c[1]-a[1]),lenB=Math.hypot(d[0]-b[0],d[1]-b[1])
    const normalDistance=(x,z,p,q,length)=>Math.abs((x-p[0])*(q[1]-p[1])-(z-p[1])*(q[0]-p[0]))/length
    const axis=waters[channel]?.path
    const along=j=>{
      if(!axis)return [0,0]
      const [x,z]=axis[Math.max(0,j-1)],[a,b]=axis[Math.min(axis.length-1,j+1)]
      const speed=(channel===0?1:.71)/Math.hypot(a-x,b-z)
      return [(a-x)*speed,(b-z)*speed]
    }
    const j0=axis?waters[channel].sections.findIndex(([p])=>p===a):0
    const first=along(j0),last=along(j0+1)
    // The silt widths were surveyed at two-metre intervals. Preserve
    // that pitch on both edges without tessellating the masonry reaches.
    if(left||right)rows=Math.max(rows,Math.ceil(Math.max(lenA,lenB)/2))
    let insetA,insetB
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const t=i/cols,s=j/rows
      const mix=k=>((1-t)*a[k]+t*b[k])*(1-s)+((1-t)*c[k]+t*d[k])*s
      const x=mix(0),z=mix(1)
      if(!i){
        insetA=bankInset(left,lenA*s)
        insetB=bankInset(right,lenB*(1-s))
      }
      margins.push(normalDistance(x,z,a,c,lenA)-insetA,normalDistance(x,z,b,d,lenB)-insetB)
      currents.push(first[0]+s*(last[0]-first[0]),first[1]+s*(last[1]-first[1]))
      vertices.push(x,-z,0)
      uv.push(s,t)
      bounds.expandByPoint(new T.Vector3(x,-1.09,z))
      if(j&&i){
        const l=start+j*(cols+1)+i,h=l-cols-1
        index.push(h-1,h,l-1,h,l,l-1)
      }
    }
    boxes.push(bounds.expandByScalar(.4))
    // Consecutive strips share the seam row. Keep the original triangle
    // order and bound the entire displaced surface, including wave crests.
    const point=new T.Vector3()
    const stride=cols===6?3:16
    for(let j=0;j<rows;j+=stride){
      const end=Math.min(j+stride,rows),box=new T.Box3()
      for(let k=start+j*(cols+1);k<start+(end+1)*(cols+1);k++)
        box.expandByPoint(point.set(vertices[k*3],-1.09,-vertices[k*3+1]))
      sections.push({channel,box:box.expandByScalar(.4),first:offset+j*cols*6,end:offset+end*cols*6})
    }
  }
  for(const [channel,{sections,path,w}] of waters.entries())for(let j=1;j<sections.length;j++){
    const [x,z]=path[j], [u,v]=path[j-1]
    const close=Math.max(Math.abs(x),Math.abs(u),Math.abs(z),Math.abs(v))<=345
    // Resolve the loaded hulls and the bank lip only beside the bridge.
    // Keep six matching intervals on the adjoining rural channel edges.
    const ferry=waters[channel].name==='汴河'&&Math.min(x,u)<rainbow.x+160&&Math.max(x,u)>rainbow.x-165
    const pitch=close?(low?.95:.54):ferry?(low?1.42:.85):8
    const cols=close?(w>10?30:10):ferry?(low?12:24):6
    strip(channel,...sections[j-1],...sections[j],Math.ceil(Math.hypot(x-u,z-v)/pitch),cols)
  }
  for(let i=1;i<lakeRows.length;i++){
    const [x,a,b]=lakeRows[i-1],[u,c,d]=lakeRows[i]
    const pitch=x>=-4055&&u<=-3940?(low?1.36:.8):(low?4:2)
    strip(waters.length,[x,a],[x,b],[u,c],[u,d],Math.ceil((u-x)/pitch),low?32:64)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('riverCurrent',new T.Float32BufferAttribute(currents,2))
  g.setAttribute('riverMargin',new T.Float32BufferAttribute(margins,2))
  if(mesh.material?.isShaderMaterial)mesh.material.defines.RIVER_MARGIN=1
  g.setIndex(index)
  g.computeVertexNormals()
  mesh.geometry.dispose()
  mesh.geometry=g
  mesh.userData.reaches=boxes
  mesh.userData.waterSections=sections
}

// Use the same three-metre lattice and exterior margin as rootZone.
// The canvas is flipped on upload, so its top edge is the southern edge.
const extent=size*metres,south=north+extent
// Encode the plan once, in world metres. Red is inside the circuit,
// green is a beaten path, blue darkens soil where a building meets it.
function landUse(lots){
  const tex=paint(size,ctx=>{
    ctx.translate(-west/metres,south/metres);ctx.scale(1/metres,-1/metres)
    ctx.fillStyle='#000';ctx.fillRect(west,north,extent,extent)
    ctx.beginPath()
    circuit.forEach(([x,z])=>ctx.lineTo(x,z))
    ctx.closePath();ctx.fillStyle='#f00';ctx.fill()
    ctx.globalCompositeOperation='lighter'
    ctx.strokeStyle='#0f0'
    for(const {base:[x,z,,,w],legs} of streets){
      ctx.beginPath();ctx.moveTo(x,z)
      for(const [,,a,b] of legs)ctx.lineTo(a,b)
      ctx.lineWidth=w;ctx.stroke()
    }
    // Keep the procession axis visible in the ground texture when the
    // stone courses become narrower than a pixel from the air.
    ctx.fillStyle='#00ff00'
    for(const [x,z,w,d] of courtPaths)ctx.fillRect(x-w/2,z+courtOffset-d/2,w,d)
    ctx.lineCap='round'
    ctx.beginPath();ctx.moveTo(-4000,6);ctx.lineTo(-3996,31);ctx.lineTo(-3996,47);ctx.lineWidth=5.8;ctx.stroke()
    for(const [x,z,a,b,w] of [...ferryRoads,...precinctLanes,...musterPaths,...physicPaths,...southFairPaths,...eastWharfPaths,...eastLandingPaths,...washePaths,...lecturePaths,...districtPaths,...loadingLanes,...crossStreets,...householdLanes,...wardCourtPaths,...northWardPaths,...rainbowWardPaths,...postLanes,...westLanes,...villageLanes,...fieldLanes,...gatePaths,...watchLanes,...cornerAprons,...eastGateLanes,...lakePaths]){
      ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(a,b);ctx.lineWidth=w;ctx.stroke()
    }
    ctx.strokeStyle='#00be00'
    for(let i=-35;i<=34;i++)for(let j=-40;j<=29;j++)
      for(const {width,ends:[x,z,a,b]} of alleys(i,j)){
        ctx.beginPath()
        ctx.moveTo(x,z)
        ctx.lineTo(a,b)
        ctx.lineWidth=width
        ctx.stroke()
      }
    ctx.lineCap='butt'
    // Ground tint follows masonry edges, but never crosses open gates.
    // The low blue values under rural banks keep fields back from the
    // water. Preserve the original masonry mask inside the city.
    ctx.save()
    ctx.beginPath()
    ctx.rect(west,north,extent,extent)
    circuit.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z))
    ctx.closePath()
    ctx.clip('evenodd')
    ctx.fillStyle='#0000a0'
    ctx.beginPath()
    for(const loop of embankments){
      ctx.moveTo(...loop[0])
      for(let j=1;j<loop.length;j++)ctx.lineTo(...loop[j])
      ctx.closePath()
    }
    ctx.fill()
    for(const {path,w} of waters){
      ctx.beginPath()
      for(const [x,z] of path)ctx.lineTo(x,z)
      for(const [extra,c] of [[13,'#00002c'],[6,'#000043'],[2,'#000052']]){
        ctx.lineWidth=2*(w+extra)
        ctx.strokeStyle=c
        ctx.stroke()
      }
    }
    ctx.strokeStyle='#0000ae';ctx.lineCap='round'
    for(const {beds} of ditches)for(const [x,z,a,b,r] of beds){
      ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(a,b);ctx.lineWidth=2*r+2.6;ctx.stroke()
    }
    markHollows(ctx)
    ctx.restore()
    ctx.strokeStyle='#000076'
    for(const wall of walls){
      let a=0
      for(const p of [...wall.portals,{k:wall.len,w:0}]){
        const b=p.k-p.w/2
        if(b>a){
          ctx.beginPath();ctx.moveTo(...wall.point(a));ctx.lineTo(...wall.point(b))
          ctx.lineWidth=(wall.ring===2?4:8.5)+2.75
          ctx.stroke()
        }
        a=p.k+p.w/2
      }
    }
    ctx.fillStyle='#00008a'
    for(const {x,z,w,d,side} of wings){
      const [a,b]=side%2?[d,w]:[w,d]
      ctx.fillRect(x-a/2-.6,z+courtOffset-b/2-.6,a+1.2,b+1.2)
    }
    for(const [x,z,w,s] of enclosures)
      ctx.fillRect(x-(s?1:w/2),z+courtOffset-(s?w/2:1),s?2:w,s?w:2)
    for(const {x,z,w,d,side,yaw} of [...precinctLots,...musterLots,...physicLots,...southFairLots,...eastWharfLots,...washeLots,...lectureLots,...districtLots,...eastGateLots,...lakeLots,...householdRooms,...wardCourtLots,...northWardLots,...rainbowWardLots,...postLots,...westLots,...villageLots,...gateTowers]){
      if(yaw!=null){
        ctx.save()
        ctx.translate(x,z)
        ctx.rotate(-yaw)
        ctx.fillRect(-w/2-.44,-d/2-.44,w+.88,d+.88)
        ctx.restore()
        continue
      }
      const [a,b]=side%2?[d,w]:[w,d]
      ctx.fillRect(x-a/2-.44,z-b/2-.44,a+.88,b+.88)
    }
    ctx.fillStyle='#0000b0'
    for(const {x,z,w,d} of lots)ctx.fillRect(x-w/2-.43,z-d/2-.43,w+.86,d+.86)
  })
  tex.colorSpace=T.NoColorSpace
  tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
  return tex
}
// Close the terrain cut even if a distant masonry or silt strip streams out.
// A ray entering below ground cannot travel between separate river openings.
export function channelLining(){
  const position=[],index=[]
  for(const polygon of holes)for(let i=0;i<polygon.length;i++){
    const [x,z]=polygon[i],[u,v]=polygon[(i+1)%polygon.length]
    const a=position.length/3
    position.push(x,-.032,z,u,-.032,v,x,-1.6,z,u,-1.6,v)
    index.push(a,a+2,a+1,a+1,a+2,a+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setIndex(index)
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:0x39382b,side:T.DoubleSide}))
  mesh.name='四水·岸基'
  mesh.layers.set(1)
  return mesh
}
export function plains(scene,root,kit,lots,copse,low=false){
  scene.add(channelLining())
  const surface=new T.MeshStandardMaterial({roughness:.89,name:'郊原与坊巷',map:kit.road.map})
  const plan=landUse(lots),minerals=aggregate()
  surface.userData.landPlan={map:plan,west,north,extent,minerals,roots:copse?.map}
  surface.onBeforeCompile=shader=>{
    shader.uniforms.rootZone={value:copse?.map??null}
    shader.uniforms.landUse={value:plan}
    shader.uniforms.minerals={value:minerals}
    shader.fragmentShader='uniform sampler2D rootZone, landUse, minerals, yardSoil;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 landXZ=cityPosition.xz;
      vec2 planUV=(landXZ-vec2(${west}.,${north}.))/${extent}.;
      vec3 land=texture2D(landUse,planUV).rgb;
      // Let distant bank tint end beyond the walkable boundary, rather
      // than stretching the last texel out to the mountain backdrop.
      vec2 edge=min(planUV,1.-planUV);
      land.b*=smoothstep(0.,.01,min(edge.x,edge.y));
      float ruralBank=land.b*(1.-land.r);
      land.b*=land.r;
      float soilPatch=weatherNoise(landXZ*.31);
      float shale=weatherNoise(landXZ*1.51+.45*soilPatch);
      vec2 uneven=vec2(soilPatch-.5,shale-.5);
      vec3 grit=texture2D(map,landXZ*.29+uneven*vec2(.026,.006)).rgb;
      vec3 grain=texture2D(map,landXZ*.041).rgb;
      vec3 sand=texture2D(minerals,landXZ/3.7).rgb;
      vec3 coarse=texture2D(minerals,mat2(.39,.92,-.92,.39)*landXZ*.126).rgb;
      grit=mix(vec3(.034+.14*sand.b+.18*shale),grit,land.r);
      grain=mix(vec3(.047+.25*coarse.b+.12*soilPatch),grain,land.r);
      float pasture=sin(landXZ.x*.17+sin(landXZ.y*.187))+cos(landXZ.y*.095+landXZ.x*.12);
      ${gardenGround}
      vec2 plot=mat2(.98,-.2,.2,.98)*landXZ/vec2(23.,38.);
      float crop=weatherNoise(plot+.14*uneven);
      float stalk=sin(landXZ.x*7.8+landXZ.y*1.56+crop*3.);
      vec3 grass=mix(vec3(.074,.101,.036),vec3(.365,.268,.092),clamp(.55*crop+.22*pasture+.033*stalk+.33*grain.g,0.,1.));
      grass*=.43+1.55*grit.r+1.4*grain.r;
      float swale=1.-smoothstep(-1.66,-.54,cityPosition.y+.18*soilPatch);
      ${tilthGLSL}
      float marsh=smoothstep(.11,.52,ruralBank+.28*swale+.28*(shale-.5)+.14*(soilPatch-.5));
      grass=mix(grass,vec3(.034,.069,.019)*(.63+1.16*soilPatch+.47*grain.g),marsh*.93);
      float precinct=smoothstep(320.,480.,length(landXZ));
      vec4 groundMark=vec4(0.),section=vec4(0.);
      float plinth=0.,paving=0.;
      #ifdef WARD_SURFACE
        ${soilGLSL}
      #endif
      float wear=mix(.062+.19*sand.r+.11*coarse.b,texture2D(map,landXZ*.7).r,land.r);
      float rut=1.-smoothstep(.04,.25,abs(abs(landXZ.x)-1.04+.084*sin(landXZ.y*.5)));
      rut=mix(rut,section.b*(.44+.74*shale),section.r);
      float bankDirt=section.a*section.r*(1.-smoothstep(.74,.97,section.g));
      vec3 clay=vec3(.354,.238,.13)*(.31+1.74*grit.r+grain.r+wear*.7)*(1.-.37*rut);
      grass*=.76+wear*.9;
      vec3 stone=grit*vec3(.82,.764,.67);
      float road=smoothstep(.07,.93,land.g+.34*(grain.r-.22));
      road=mix(road,smoothstep(.07,.96,section.g+.34*(shale-.5)+.21*(soilPatch-.5)),section.r);
      vec3 city=mix(mix(clay*.68,stone,.51),stone*1.28,road);
      float dust=smoothstep(.48,.84,.43*soilPatch+.27*shale+.21*(1.-road)+.17*wear+.29*land.b);
      float damp=smoothstep(.36,.84,.59*shale+.32*(1.-soilPatch)+.32*land.b);
      vec3 dirt=mix(vec3(.175,.121,.071),vec3(.072,.09,.027),land.b);
      city=mix(city,dirt*(.49+wear*1.46),dust*.68);
      city*=1.095-.34*damp-.21*road*rut+.19*(soilPatch-.5);

      float orchard=smoothstep(.35,.73,weatherNoise(landXZ*.017)+.24*(soilPatch-.5));
      city=mix(city,mix(clay,grass,orchard),precinct*(1.-road)*.72);
      vec3 baseLand=mix(mix(grass,clay,road),city,land.r);
      float sward=smoothstep(.18,.84,meadowWave+.38*(soilPatch-.5)+.25*(shale-.5));
      vec3 mulch=mix(vec3(.183,.122,.058),vec3(.086,.108,.027),sward);
      mulch*=.45+grit.g*1.48+wear*.92+.49*shale;
      baseLand=mix(baseLand,mulch,max(.88*garden,(1.-land.r)*(.55-.48*tilled))*(1.-road));
      // Tree wells and rear walls hold moisture, open ground stays trodden.
      // The same 3 m field seeds the actual tufts at walking distance.
      vec2 basin=planUV+uneven*(1.45/${extent}.);
      float shelter=texture2D(rootZone,basin).r;
      float leafBed=smoothstep(.05,.64,shelter+.18*(sward-.5)+.15*(shale-.5));
      vec3 humus=mix(vec3(.086,.046,.018),vec3(.053,.082,.018),smoothstep(.18,.75,sward+.22*orchard));
      humus*=.38+1.36*grit.g+1.03*wear+.46*shale+.39*grain.r;
      float verge=leafBed*land.r*precinct*(1.-road)*(1.-garden);
      baseLand=mix(baseLand,humus,verge*.93);
      float fleck=sand.g-.27+.51*(coarse.g-.27);
      float patchiness=(coarse.b-.5)*.83+(sand.b-.5)*.67+(shale-.5)*.43;
      float footfall=groundMark.b;
      vec3 track=mix(clay*.74,stone*.97,.42+wear*.26);
      baseLand=mix(baseLand,track,precinct*footfall*.78);
      float organic=max(groundMark.g,plinth);
      float moss=smoothstep(.31,.91,organic+.49*groundMark.r+.99*patchiness-.51*footfall);
      float soil=max(organic,groundMark.r);
      float earth=smoothstep(.04,.78,soil+patchiness*min(1.,soil*3.))*(1.-.95*road);
      vec3 loam=mix(vec3(.116,.077,.043),vec3(.274,.188,.106),clamp(soilPatch*.83+patchiness+.36*footfall,0.,1.));
      vec3 root=mix(vec3(.038,.046,.013),vec3(.135,.148,.047),sand.b);
      loam=mix(loam,root,moss);
      loam*=max(.32,1.+.54*(sand.r-.5)+.44*patchiness);
      loam+=vec3(.164,.15,.117)*fleck;
      diffuseColor.rgb=mix(baseLand,max(loam,vec3(.009)),earth)*(1.-.68*land.b);
      diffuseColor.rgb*=1.+(.14+.31*earth)*(sand.r-.5)+.32*fleck;
      #if NUM_DIR_LIGHTS > 0
        // Beyond the local shadow cameras use the baked 3 m roof heights.
        // Sample world-space offsets, including the low grazing evening sun.
        float aerial=smoothstep(56.,113.,length(cityPosition-cameraPosition))*
          (1.-smoothstep(475.,860.,length(cityPosition-cameraPosition)));
        if(aerial>.001&&precinct>.001){
          vec3 solar=directionalLights[0].direction*mat3(viewMatrix);
          vec2 march=solar.xz/max(.05,length(solar.xz));
          float incline=solar.y/max(.05,length(solar.xz));
          vec2 baseUV=(landXZ-vec2(${west}.,${north}.))/${size*metres}.;
          float shade=0.;
          for(int i=0;i<9;i++){
            float t=float(i);
            float meters=1.5+t*(1.95+t*mix(.52,.064,smoothstep(.13,.84,incline)));
            float obstacles=textureLod(rootZone,baseUV+march*(meters/${size*metres}.),0.).g*25.5;
            float margin=obstacles-incline*meters;
            shade=max(shade,smoothstep(-.2,1.6+.042*meters,margin)*(1.-.009*meters));
          }
          float baseAO=textureLod(rootZone,baseUV,1.).g;
          float shadow=shade*(1.-.88*climate.w)*smoothstep(.2,1.2,length(directionalLights[0].color));
          diffuseColor.rgb*=mix(vec3(1.),vec3(.31,.379,.50),shadow*aerial*precinct);
          diffuseColor.rgb*=1.-.46*aerial*precinct*smoothstep(.021,.28,baseAO);
        }
      #endif
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.249,.219,.181)*(.58+grain.r+grit.r*.76),paving*.88);
      float shoulderWear=section.r*(1.-road)*smoothstep(.09,.81,.51*shale+.4*sand.b+.27*soilPatch+.25*bankDirt);
      vec3 bankClay=mix(vec3(.152,.098,.047),vec3(.044,.063,.018),smoothstep(.34,.78,soilPatch+.26*patchiness));
      bankClay*=max(.29,.81+.37*(sand.r-.5)+.82*patchiness+.33*shale);
      diffuseColor.rgb=mix(diffuseColor.rgb,bankClay,shoulderWear*.83*(1.-paving));
      diffuseColor.rgb*=1.-.54*bankDirt-.22*rut*section.r;
      float farmMask=(1.-road)*(1.-soil);
      diffuseColor.rgb*=1.+farmMask*(.23*(sand.b-.5)+.52*fleck+.17*(coarse.r-.5)+.09*furrow);
      float pool=smoothstep(.51,.68,.10*swale+.5*shale+.41*soilPatch+.11*rut-.11*patchiness-.22*moss+.19*bankDirt+.25*runoff*farmMask);
      float microHeight=(.003*(sand.r-.5)+.011*fleck+.011*patchiness)*(.41+.59*earth)-.024*bankDirt-.013*rut*section.r;
      microHeight+=farmMask*(.029*furrow+.068*ridge-.051*runoff+.013*tilled*(sand.b-.5));
    `).replace('#include <normal_fragment_maps>',relief('microHeight*(1.-climate.x*pool)')+`
      float downpour=climate.x*openSky(cityPosition);
      roughnessFactor=mix(roughnessFactor,.17+.35*(1.-pool),downpour);
      diffuseColor.rgb*=1.-.29*pool*downpour;
      diffuseColor.rgb*=1.-.65*groundMark.a;
    `)
  }
  scene.add(groundMesh(surface))
  shallowPools(scene,true,low)
  const curb=mat(0x827451)
  for(const poly of holes)for(let i=0;i<poly.length;i++){
    const [x,z]=poly[i],[a,b]=poly[(i+1)%poly.length]
    const span=Math.hypot(a-x,b-z)
    if(span<.01)continue
    const parts=bankParts(poly[i])??[{x,z,u:(a-x)/span,v:(b-z)/span,length:span}]
    for(const section of parts){
      if(section.width)continue
      const {x,z,u,v,length}=section
      const group=place(root,new T.Group(),x+u*length/2,0,z+v*length/2,Math.atan2(-v,u))
      finishBankWall(slab(group,kit.brick,0,-.945,0,length+.14,1.823,.3,3),poly[i])
      box(group,curb,0,-.055,0,length+.12,.101,.38)
    }
  }
  slab(root,kit.brick,lake.x,-.93,lake.z,20,2,20,3)
  islandRails(lake.x,lake.z,(x,z,w,d)=>{
    box(root,curb,x,.161,z,w,.182,d)
    box(root,kit.plank,x,.941,z,w,.104,d)
    box(root,kit.plank,x,.393,z,w,.093,d)
    const n=Math.ceil(Math.max(w,d)/1.85)
    for(let i=0;i<=n;i++){
      const t=i/n-.5,a=x+(w>d?t*w:0),b=z+(d>w?t*d:0)
      if(d>w&&(!i||i===n))continue
      box(root,kit.brick,a,.589,b,.203,1.038,.203)
      box(root,curb,a,1.136,b,.245,.068,.245)
    }
  })
}
