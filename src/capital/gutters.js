import * as T from 'three'
import {datum} from './relief.js'
import {districtPaths} from './districtCourts.js'
import {trackField} from './districtTracks.js'
import {roadside} from './verges.js'
import {flushInstances,reserveInstances} from './instanceRoom.js'

const addDistrictTracks=trackField(districtPaths)

// A roughly split sill with worn corners. All positions are measured from
// the top face, so the skirt can bury itself even across a terrain crease.
function sill(){
  const ring=[[-.5,-.38],[-.46,-.5],[.42,-.5],[.5,-.31],[.5,.39],[.436,.5],[-.47,.5],[-.5,.29]]
  const pos=[],index=[],uv=[],color=[]
  for(const [y,f] of [[-1,1],[-.105,1],[0,.914]]){
    for(const [x,z] of ring){
      pos.push(x*f,y,z*f)
      // Sample the seamless stone band. Skew the buried skirt so a vertical
      // edge never collapses to a point in the normal map.
      uv.push(.53+.36*x*f+.017*y,.94+.078*z*f+.012*y)
      const wear=y===0?1.12+.21*x-.16*z:y===-1?.36:.81
      color.push(wear,wear,wear*(y===0?.97:.89))
    }
  }
  for(let i=0;i<8;i++){
    const j=(i+1)%8
    for(const k of [0,8])index.push(k+i,k+8+i,k+j,k+j,k+8+i,k+8+j)
    if(i>0&&i<7)index.push(16,17+i,16+i)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

export function gutters(root,field,pages,low,stone){
  const material=new T.MeshStandardMaterial({name:'街渠·散水',roughness:.86,flatShading:true,
    vertexColors:true,map:stone?.map??null,normalMap:stone?.normalMap??null,
    normalScale:new T.Vector2(.56,.56)})
  material.userData.wardSurface=true
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 split=cityPosition.xz+vec2(.25,1.)*cityPosition.y;
      float chip=weatherNoise(split*43.+.37*weatherNoise(split*77.));
      float scuff=weatherNoise(split*5.3+.24*chip);
      float wetStep=step(diffuseColor.r,diffuseColor.b);
      float stain=smoothstep(.28,.79,weatherNoise(split*1.36)+.49*(scuff-.5));
      diffuseColor.rgb*=mix(vec3(1.),vec3(.44,.53,.33),stain*(1.-wetStep)*.9);
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.,.87,.59),wetStep);
      diffuseColor.rgb*=(.49+.62*chip+.42*scuff);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(.91-.22*scuff,.46-.25*climate.x-.12*scuff,wetStep);
    `)
  }
  const mesh=new T.InstancedMesh(sill(),material,low?1024:2048)
  mesh.name='街渠·沟石与过门板'
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.receiveShadow=true
  mesh.layers.set(1)
  mesh.count=0
  root.add(mesh)
  const color=new T.Color(),matrix=new T.Matrix4()
  const palette={cover:0xb8af9e,lip:0x9e9684,grit:0x928167,silt:0x6a6256}
  const cache={}
  let last,model
  return p=>{
    const {x,y:z}=field.center
    const key=x+'/'+z+'/'+(p.y>75)
    if(key===last)return model.plants
    last=key
    const radius=low?49:70
    model=roadside(x,z,pages,p.y>75?0:radius,cache)
    addDistrictTracks(x,z,model.paths)
    field.soil.verges(x,z,model.paths,model.dirtYards)
    mesh.count=0
    reserveInstances(mesh,model.pieces.length)
    for(const part of model.pieces){
      const {x,z,w,d,y,c,s,tint,kind}=part
      const a=w*c,b=w*s,u=-d*s,v=d*c
      // Fit the long and short directions to the same two triangles the
      // player stands on. Use both ends to avoid floating bridge corners.
      const dy=datum(x+a*.5,z+b*.5)-datum(x-a*.5,z-b*.5)
      const dz=datum(x+u*.5,z+v*.5)-datum(x-u*.5,z-v*.5)
      const h=kind==='grit'?.061:.153
      const level=datum(x,z)+y
      matrix.set(a,0,u,x,dy,h,dz,level,b,0,v,z,0,0,0,1)
      color.setHex(palette[kind]).multiplyScalar(.67+.51*tint)
      mesh.setMatrixAt(mesh.count,matrix)
      mesh.setColorAt(mesh.count++,color)
    }
    mesh.visible=!!mesh.count
    if(mesh.visible){
      flushInstances(mesh)
      mesh.computeBoundingSphere()
    }
    return model.plants
  }
}
