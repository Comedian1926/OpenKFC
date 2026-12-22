import * as T from 'three'

const {sin,cos,PI,abs,exp}=Math
const {smoothstep,clamp}=T.MathUtils
// Eye centres and dorsal profiles measured in the four models' rest poses.
// Crest samples run from the withers to the poll at 10 cm intervals.
const horses={
  'brown-horse':{eye:[.090,1.738,.834],crest:[1.425,1.524,1.648,1.756,1.834,1.871,1.892],tail:[-.93,-.974,1.22,.24,.099]},
  'saddled-riding-horse':{eye:[.100,1.724,.872],crest:[1.48,1.60,1.67,1.736,1.815,1.855,1.88],tail:[-.963,-1.01,1.27,.19,.076]},
  'draft-horse':{eye:[.105,1.766,.916],crest:[1.522,1.617,1.738,1.81,1.894,1.926,1.952],tail:[-1.01,-1.058,1.29,.22,.093]},
  horse:{eye:[.106,1.584,.874],crest:[1.353,1.423,1.49,1.557,1.628,1.697,1.737],tail:[-.938,-1.024,1.248,.49,.076]}
}
// A convex corneal cap over a shaded iris with a horizontal pupil. Scene
// illumination and the existing sky PMREM provide the moving reflections.
function eyes(root,head,id){
  const [x,y,z]=horses[id].eye
  const g=new T.SphereGeometry(1,40,24)
  const p=g.attributes.position,rgb=[]
  const iris=new T.Color(0x512d16),black=new T.Color(0x0f0c0b)
  for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=p.getY(i),r=Math.hypot(u,v)
    const pupil=smoothstep(Math.hypot(u,v*2.23),.53,.68)
    const rim=1-smoothstep(r,.66,.95)
    const c=black.clone().lerp(iris,pupil*rim*(.69-.24*v+.1*sin(Math.atan2(u,v)*44)))
    // Narrow the canthi and tuck the wet surface under the upper lid.
    p.setY(i,v*(1-.32*u*u))
    c.multiplyScalar(1-.49*smoothstep(v,.2,.81))
    rgb.push(c.r,c.g,c.b)
  }
  g.computeVertexNormals()
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const wet=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.195,clearcoat:1,clearcoatRoughness:.08,ior:1.38,envMapIntensity:1.25})
  // Preserve the bright, narrow sky reflection lost to the rough PMREM
  // levels. The lobe follows the reflection vector and fades in low light.
  wet.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 skyRay=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
      float rimLight=smoothstep(.14,.58,skyRay.y);
      float glint=pow(max(0.,dot(skyRay,normalize(vec3(.25,.9,-.28)))),48.);
      float skyPower=clamp(dot(irradiance,vec3(.09)),0.,1.);
      outgoingLight+=skyPower*(vec3(.08,.12,.16)*rimLight+vec3(1.35,1.48,1.58)*glint);
      #include <opaque_fragment>`)
  }
  const pair=new T.Group()
  pair.name='corneas'
  for(const side of [-1,1]){
    const eye=new T.Mesh(g,wet)
    const rig=id==='horse'
    eye.position.set(side*x-(rig?.012:0),y,z+(rig?side*.004:0))
    eye.rotation.set(rig?0:id==='brown-horse'?.24:.1,side*(rig?1.23:.958),-side*.13,'YXZ')
    eye.translateZ(rig?-.0007:-.0036)
    eye.scale.set(.026,.0155,.0095)
    eye.receiveShadow=true
    pair.add(eye)
  }
  root.add(pair)
  head.attach(pair)
  return pair
}

// Relative morph deltas are applied before skinning. Use a separate lateral
// contraction for each shoulder and haunch, and a shared expanding rib cage.
function muscles(skin,rig){
  const g=skin.geometry,p=g.attributes.position
  const maps=Array.from({length:5},()=>new Float32Array(p.count*3))
  const unit=rig?38.12:1
  const bell=(a,b)=>exp(-a*a-b*b)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)*unit,y=rig?p.getZ(i)*unit:p.getY(i)
    const z=rig?(-p.getY(i)-.006)*unit:p.getZ(i)
    const side=x<0?0:1,k=i*3
    const gain=smoothstep(abs(x),.055,.18)*Math.sign(x)/unit
    maps[side][k]=gain*.022*bell((y-.991)/.222,(z-.22+.24*(y-1))/.171)
    maps[side+2][k]=gain*.023*bell((y-1.04)/.243,(z+.69-.26*(y-1))/.172)
    const ribs=bell((y-.948)/.219,(z+.23)/.373)
    maps[4][k]=gain*.015*ribs
    maps[4][k+(rig?2:1)]=-.009*ribs/unit
  }
  g.morphTargetsRelative=true
  g.morphAttributes.position=maps.map(a=>new T.BufferAttribute(a,3))
  skin.updateMorphTargets()
  return skin.morphTargetInfluences
}

let fibreMap
function fibres(){
  if(fibreMap)return fibreMap
  const w=64,h=128,data=new Uint8Array(w*h*4)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const t=y/h,u=x/w
    const s=x+1.7*sin(5*t+3*u)+sin(11*t+u)
    const strand=.5+.29*sin(2.84*s)+.21*sin(1.143*s)
    const dye=144+110*strand,i=4*(x+w*y)
    data[i]=data[i+1]=data[i+2]=dye
    data[i+3]=255*smoothstep(Math.min(u,1-u),0,.1)*smoothstep(strand,t*.38-.09,t*.38+.15)
  }
  fibreMap=new T.DataTexture(data,w,h)
  fibreMap.generateMipmaps=true
  fibreMap.minFilter=T.LinearMipmapLinearFilter
  fibreMap.magFilter=T.LinearFilter
  fibreMap.needsUpdate=true
  return fibreMap
}

// One skinned draw per horse, with overlapping tapered locks and finer
// flyaways. Use the existing bones but bind the hair in root metres.
function locks(root,skin,id){
  const rig=id==='horse',pale=id==='draft-horse'
  const {crest,tail:[base,end,top,tip,radius]}=horses[id]
  const bones=skin.skeleton.bones
  const bone=name=>{
    const index=bones.findIndex(b=>b.name===name)
    if(index<0)throw Error('Missing hair anchor '+name)
    return index
  }
  const mane=(rig?['Torso3','Neck1','Neck2','Neck3','Head']:['withers','neck']).map(bone)
  const tail=(rig?['Tail3','Tail4','Tail5','Tail6','Tail7']:['withers','tail']).map(bone)
  const positions=[],uv=[],colors=[],weights=[],indices=[],faces=[],gust=[],wave=[]
  let seed=137+id.length
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  function strip(n,width,path,isTail=false){
    const start=positions.length/3,phase=random()*PI*2
    const color=new T.Color(pale?0xd7bf9d:rig?0x3b271c:0x2c211d).multiplyScalar(.49+random()*1.06)
    for(let j=0;j<=n;j++){
      const t=j/n,[x,y,z,wx,wz,mix]=path(t)
      const row=start+j*2,axis=isTail?tail:mane
      const at=clamp(mix,0,1)*(axis.length-1),k=Math.min(axis.length-2,Math.floor(at)),f=at-k
      const r=width*(1-.979*t*t),value=.66+.48*t
      for(const s of [-1,1]){
        uv.push(s>0?1:0,t)
        positions.push(x+s*r*wx,y,z+s*r*wz)
        colors.push(color.r*value,color.g*value,color.b*value)
        indices.push(axis[k],axis[k+1],0,0);weights.push(1-f,f,0,0)
        gust.push((isTail?.055:.026)*t*t,.007*t*t,-.024*t*t)
        wave.push(.019*sin(phase+4*t)*t*t,.005*t*t,.017*cos(phase+3*t)*t*t)
      }
      if(j)faces.push(row-2,row-1,row,row,row-1,row+1)
    }
  }
  for(let i=0;i<220;i++){
    const side=i%2?1:-1,along=rig?.213+.72*random():random(),sample=along*6,j=Math.min(5,Math.floor(sample))
    const z=.1+.6*along,y=T.MathUtils.lerp(crest[j],crest[j+1],sample-j)
    const length=(.138+.151*random())*(1-.38*along)
    const bend=.035+.058*random(),lean=random()*.016
    strip(10,i%4===0?.002:.006+random()*.008,t=>{
      const down=t*length
      const q=z-down*.44-lean*sin(t*PI)
      const h=y-.023+.036*sin(t*PI)-down
      const x=side*(.015+(.08+bend)*sin(t*1.88)+.009*sin(t*6+along*17))
      // Weight from the follicle, not the free end. A grazing horse
      // bends the neck over the withers, but each tuft retains its length.
      const follow=rig?(.24+.56*smoothstep(z,.19,.62)):smoothstep(z/crest[6]+.49*(y/crest[6]-.65),.13,.36)
      return [x,h,q,.21,1,follow]
    })
  }
  for(let i=0;i<105;i++){
    const a=2*PI*i/105,dx=sin(a),dz=cos(a),length=(top-tip)*(.78+.26*random())
    const spread=radius*(.83+.45*random()),curl=.014+random()*.029
    strip(11,i%3===0?.003:.011+random()*.008,t=>{
      const y=top-length*t
      const r=spread*(.42+.66*sin(t*2.74))
      const z=T.MathUtils.lerp(base,end,smoothstep(t,0,.39))+dz*r-curl*sin(t*PI)
      const x=dx*r+.017*sin(t*5+a)+t*t*.039
      const follow=rig?(top-y)/.624:smoothstep(-z/crest[6],.445,.508)*(1-smoothstep(y/crest[6],.49,.69))
      return [x,y,z,dz,-dx,follow]
    },true)
  }
  const g=new T.BufferGeometry()
  for(const [name,values] of Object.entries({position:positions,color:colors,skinWeight:weights}))
    g.setAttribute(name,new T.Float32BufferAttribute(values,name==='skinWeight'?4:3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
  g.setIndex(faces);g.computeVertexNormals()
  g.morphTargetsRelative=true
  g.morphAttributes.position=[gust,wave].map(v=>new T.Float32BufferAttribute(v,3))
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.59,map:fibres(),alphaTest:.32})
  const mesh=new T.SkinnedMesh(g,mat)
  mesh.name='mane-and-tail'
  mesh.frustumCulled=false;mesh.receiveShadow=true
  root.add(mesh)
  mesh.bind(new T.Skeleton(bones),root.matrixWorld)
  return mesh
}

export function dressHorse(root,id){
  const rig=id==='horse'
  root.updateMatrixWorld(true)
  const skin=rig?root.getObjectByProperty('isSkinnedMesh',true):root.getObjectByName(id+'-body')
  const head=skin.skeleton.getBoneByName(rig?'Head':'neck')
  eyes(root,head,id)
  const hair=locks(root,skin,id),flex=muscles(skin,rig)
  function pose(t,phase,walk,wind=1){
    const breath=.5+.5*sin(2.28*t+.18*sin(t*.66))
    flex[4]=breath
    for(let j=0;j<4;j++){
      const load=cos(2*PI*(phase+[.25,.75,0,.5][j]-.31))
      flex[j]=walk*(.5+.5*load)+(1-walk)*(.21+.16*sin(t*1.6+2*j)+.17*breath)
    }
    hair.morphTargetInfluences[0]=(.31*sin(2*t)+.19*sin(3.7*t))*wind+.21*walk*sin(2*PI*phase)
    hair.morphTargetInfluences[1]=.55*sin(t*4.17)*wind
  }
  return {pose}
}
