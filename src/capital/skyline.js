import {passageRoof} from './rowPassages.js'
import {streetFittings} from './sampleStreet.js'
import {streetVolume} from './rowVolumes.js'
import {edgeSkyline} from './edgeHomes.js'
import {northYardSkyline} from './northYard.js'
import {cornerSite,cornerX,cornerForm} from './westCornerHome.js'
import {datum} from './relief.js'
import {facadeMaterial,elevationHeight} from './facadeAtlas.js'
import {localPlan} from './alleys.js'
import {addressTint} from './trades.js'
import {flushInstances,reserveInstances} from './instanceRoom.js'
import * as T from 'three'
import {expand,unpack} from '../loading/archive.js'
import {families,streetGables,roofAt,roofProfile,height,ledge,loftForms,loftHeight} from './roofPlan.js'
import {forms,roofs,span} from './compounds.js'
import {meshWriter} from '../architecture/mesh.js'

export async function loadSkyline(){
  const file=await fetch(new URL('./skyline.bin',import.meta.url))
  if(!file.ok)throw Error('街坊远景加载失败 '+file.status)
  return decodeSkyline(await expand(file))
}

export function decodeSkyline(bytes){
  const raw=unpack(bytes),data=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
  if(data.getUint32(0)!==0x4b465301)throw Error('Unsupported skyline pack')
  const pages=new Map()
  for(let k=4;k<raw.length;){
    const i=data.getInt8(k++),j=data.getInt8(k++),count=raw[k++]
    if(!count||k+5*count>raw.length)throw Error('Incomplete skyline page')
    pages.set(i*256+j,{start:k,end:k+5*count})
    k+=5*count
  }
  return function visit(i,j,emit){
    const page=pages.get(i*256+j)
    if(!page)return
    // Reading the immutable frame costs one lookup per page. Avoid
    // duplicating the same angle in every packed address.
    const {bearing}=localPlan(i,j).frame
    for(let k=page.start;k<page.end;k+=5){
      emit(i*span+data.getUint16(k,true)/100,j*span+data.getUint16(k+2,true)/100,raw[k+4]>>2,raw[k+4]&3,bearing)
    }
  }
}

// Keep the same per-address peak without duplicating the footprint
// table. Keep lifted corners within fourteen triangles per roof.
function envelope(f,material,wallColor){
  const m=meshWriter({stone:material})
  for(let side=0;side<4;side++){
    m.face(side)
    const left=[-1,0,1],right=[1,0,1]
    if(!f)m.quad('stone',wallColor,left,right,[1,1,1],[-1,1,1],
      wallColor===0xffffff?[side*2,0,side*2+1,1]:undefined)
    else if(side%2){
      left[1]=right[1]=f.wing/height
      const tip=[0,1+f.sweep/height,f.ratio]
      m.quad('stone',f.skirt===1?f.tint:0x876954,left,right,tip,tip)
    }else{
      const edge=u=>[u,f.wing/height*Math.abs(u)**4.5,1]
      const ridge=u=>[u*f.ratio,1+f.sweep/height*Math.abs(u)**4,0]
      let a=-1
      for(const b of f.wing?[-.61,.61,1]:[1]){
        m.quad('stone',f.tint,edge(a),edge(b),ridge(b),ridge(a),[0,0,1,1],a===-.61?1:.91)
        a=b
      }
    }
  }
  return m.finish('街坊轮廓').children[0].geometry
}

function skirt(material,{ix,iz}){
  const m=meshWriter({stone:material})
  for(let face=0;face<4;face++){
    m.face(face)
    const a=face%2?iz:ix,b=face%2?ix:iz
    m.quad('stone',0x707574,[-1,0,1],[1,0,1],[a,1,b],[-a,1,b])
  }
  return m.finish('重檐').children[0].geometry
}

export function skylineRange(low,y){
  return (low?370:535)+(low?390:620)*T.MathUtils.smoothstep(y,23,123)
}

// Fit the upper and lower walls just under the simplified slopes.
// Each slope lists the limits along and across its ridge, eave, peak
// and optional rear eave. Ridge axes and offsets follow the walking mesh.
const outlines={
  'slates/loom':{seat:4.09,main:[-4.65,4.48,-3.50,3.60,3.79,5.76]},
  'slates/garden':{seat:4.08,low:3.55,main:[-4.41,4.41,-3.49,2.09,3.79,5.94],
    wing:[-.21,3.61,-.70,4.24,3.39,5.03]},
  'slates/soy':{seat:4.05,main:[-4.39,4.61,-3.49,3.59,3.77,5.81]},
  'slates/bamboo':{seat:4.34,main:[-3.52,3.83,-4.68,4.59,3.91,7.13]},
  'slates/flower':{seat:3.88,hip:3,main:[-4.675,4.551,-3.548,4.284,3.65,5.17,3.71]},
  'slates/dye':{seat:5.90,low:3.07,main:[-4.54,4.43,-3.39,1.95,5.73,8.15]},
  'slates/cane':{seat:4.01,low:3.36,main:[-4.59,4.61,-3.53,3.71,2.99,5.75,3.79]}
}

// Use the same roof batches as the surrounding wards beyond the outer
// stream radius. A short hip must not turn into a full gable in flight.
function workshopOutline({models,ridges,outline,wing}){
  const [,left,right,,,edge]=outline
  const [,lo,hi]=ridges[0]
  const ratio=(hi-lo)/(right-left)
  const profile=ratio>.95?{rowGable:true,family:models.roof==='paper/01-roof'?1:0}:
    {family:ratio<.59?3:2}
  return {profile,wing,seat:edge+.15,main:outline.slice(1,7)}
}

export function skyline(root,visit,low,facade,fitted=false,workshopAt){
  if(!visit)return ()=>{}
  const material=new T.MeshLambertMaterial({name:'远厢·墙瓦',vertexColors:true})
  // Reuse the mid-distance elevations, with the face encoded in the U
  // coordinate and one byte per house for its atlas row and column.
  const fronts=new T.MeshLambertMaterial({name:'远厢·街面',map:(facade??facadeMaterial()).map,vertexColors:true})
  fronts.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float houseType;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      float faceId=floor(uv.x*.5);
      vec2 cell=vec2(mod(houseType,2.)*4.+faceId,${elevationHeight/128-1}.-floor(houseType*.5));
      vMapUv=(cell*128.+8.+112.*vec2(uv.x-2.*faceId,uv.y))/vec2(1024.,${elevationHeight}.);
    `)
    // The atlas has an eight-pixel gutter. Limit the footprint at grazing
    // angles so another address cannot bleed over a narrow roofline.
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 footprint=fwidth(vMapUv)*vec2(1024.,${elevationHeight}.);
      float lod=clamp(log2(max(1.,max(footprint.x,footprint.y))),0.,4.);
      diffuseColor*=textureLod(map,vMapUv,lod);
    `)
  }
  // A filtered pattern keeps the beam and window rhythm legible from
  // above without adding any geometry or texture reads per bay.
  const walls=new T.MeshLambertMaterial({name:'远厢·梁窗',vertexColors:true})
  walls.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 bayUV;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      bayUV=uv*vec2(1.,max(1.,floor(length(instanceMatrix[1].xyz)/4.+.5)));
    `)
    shader.fragmentShader='varying vec2 bayUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 spanAA=clamp(fwidth(bayUV)*.5,vec2(.001),vec2(.35));
      vec2 bayDist=abs(vec2(abs(bayUV.x-.5)-.265,fract(bayUV.y)-.5));
      vec2 panes=1.-smoothstep(vec2(.15,.21)-spanAA,vec2(.15,.21)+spanAA,bayDist);
      float beam=smoothstep(.36-spanAA.y,.36+spanAA.y,bayDist.y);
      diffuseColor.rgb*=1.-.64*max(beam,panes.x*panes.y);
    `)
  }
  const instances=[...families,null,null,...streetGables].map((f,type)=>{
    const upper=type===families.length
    const mesh=new T.InstancedMesh(envelope(f,material,upper?0xa98162:0xffffff),
      f?material:upper?walls:fronts,f?512:upper?512:2048)
    if(mesh.material===fronts)mesh.geometry.setAttribute('houseType',
      new T.InstancedBufferAttribute(new Uint8Array(mesh.count),1).setUsage(T.DynamicDrawUsage))
    mesh.name='远厢·'+(f?.name??type)
    mesh.layers.set(1)
    mesh.count=0
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    root.add(mesh)
    return mesh
  })
  const rings=loftForms.map(form=>{
    const ring=new T.InstancedMesh(skirt(material,form),material,256)
    ring.name='远厢·重檐·'+form.name
    ring.layers.set(1)
    ring.frustumCulled=false
    ring.instanceMatrix.setUsage(T.DynamicDrawUsage)
    root.add(ring)
    instances.push(ring)
    return ring
  })
  // A low pitch is not another ridge. Preserve its falling edge even
  // when the full street meshes have left the resident wards.
  const shed=meshWriter({stone:material})
  const at=(x,t)=>[x,1-t*(1+.46*(1-t)),2*t-1]
  for(let j=0;j<3;j++){
    const v=j/3,u=(j+1)/3
    shed.quad('stone',0x72746e,at(-1,u),at(1,u),at(1,v),at(-1,v))
  }
  const pitch=new T.InstancedMesh(shed.finish('低披').children[0].geometry,material,128)
  pitch.name='远厢·低披'
  pitch.layers.set(1)
  pitch.frustumCulled=false
  pitch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  pitch.count=0
  root.add(pitch)
  instances.push(pitch)
  for(const mesh of instances)mesh.userData.skylineBatch=true
  const upper=instances[families.length],wall=instances[families.length+1]
  const cap=r=>instances[(r.rowGable?families.length+2:0)+r.family]
  const rotations=new Map()
  const scale=new T.Vector3(),frame=new T.Matrix4(),tint=new T.Color(),wash=new T.Color()
  // The skyline archive is immutable. Cache transforms only for houses
  // that have entered the view, and retain their original draw order.
  const pages=new Map()
  function build(row){
    const {type,side,bearing}=row,finish=row.edgeOrigin??row.northOrigin??row
    if(!rotations.has(bearing))
      rotations.set(bearing,[0,1,2,3].map(n=>new T.Matrix4().makeRotationY(n*Math.PI/2-bearing)))
    const yaw=rotations.get(bearing),rot=yaw[side].elements
    const roof=roofAt(roofs[type],type,finish.x,finish.z)
    const c=rot[0],s=rot[8],back=roof.setback??0
    const x=row.x-s*back,z=row.z-c*back,y=datum(x,z)
    const mesh=cap(roof)
    const l=roof.tier,ring=l&&rings[l.style]
    const workshop=workshopAt?.(type,side,row.x,row.z)
    const spec=workshop||fitted&&type===5&&side===2&&row.x>=2082&&row.x<=2148&&streetFittings.find(s=>
      s.x===Math.round(row.x*100)&&s.z===Math.round(row.z*100))
    const parts=spec?[]:roof.plates?[wall,wall,mesh,roof.lean?pitch:cap(roof.plates[1])]:
      l?[ring,upper,wall,mesh]:[wall,mesh]
    if(!spec&&roof.passage)parts.push(pitch)
    const values=spec?[]:new Float32Array(parts.length*19)
    let offset=0
    function write(target){
      if(spec)parts.push(target)
      frame.toArray(values,offset)
      const color=target===wall||target===upper?wash:tint
      color.toArray(values,offset+16)
      offset+=19
    }
    addressTint(tint,finish.x,finish.z)
    addressTint(wash,finish.x,finish.z,true)
    if(roof.plates||spec){
      const [w,d]=forms[type],a=w/2,b=d/2,h=roof.eave
      const {inset,cut,ceiling,lean}=streetVolume(type,roof.rowStyle,roof.mass,a,b,h)??{}
      function section(target,u,v,sx,sy,sz,base=0,turn=0){
        frame.copy(yaw[(side+turn)%4]).scale(scale.set(sx,sy,sz)).setPosition(x+c*u+s*v,y+base,z-s*u+c*v)
        write(target)
      }
      // At skyline distance retain the authored span, rise, bearing and
      // ridge offset. Only the tile rolls and workbench details disappear.
      const outline=workshop?workshopOutline(workshop):
        spec&&outlines[spec.models.roof]
      if(!roof.plates)section(wall,0,0,a,outline.seat,b)
      else if(roof.mass===2){
        section(wall,(cut-a)/2,-inset/2,(a+cut)/2,workshop?outline.seat:h,b-inset/2)
        section(wall,(cut+a)/2,0,(a-cut)/2,ceiling,b)
      }else{
        const step=inset
        section(wall,0,-step/2,a,outline?.seat??h,b-step/2)
        section(wall,(cut+a)/2,b-step/2,(a-cut)/2,outline?.low??ceiling,step/2)
      }
      if(spec){
        // Shift the shared mesh's ridge relative to its two fixed eaves.
        // On the cane shop a single long slope reaches the low front wall.
        function slope(r,[turn,lo,hi,ridge],[left,right,rear,front,edge,peak,backEdge=edge]){
          const along=(left+right)/2,across=(rear+front)/2,base=(edge+backEdge)/2
          const u=turn?across:along,v=turn?along:across
          const rotation=yaw[(side+turn)%4],top=1+roofProfile(r).sweep/height
          frame.copy(rotation).scale(scale.set((right-left)/2,(peak-base)/top,(front-rear)/2))
            .setPosition(x+c*u+s*v,y+base,z-s*u+c*v)
          // Only the crown moves along the eave for a one-sided hip.
          // A quarter turn reverses the positive along-ridge direction.
          const slide=workshop&&r.family>=2?((lo+hi)/2-along)*(turn?-1:1):0
          frame.elements[4]=(rotation.elements[8]*(ridge-across)+rotation.elements[0]*slide)/top
          frame.elements[6]=(rotation.elements[10]*(ridge-across)+rotation.elements[2]*slide)/top
          frame.elements[9]=(edge-backEdge)/2
          write(cap(r))
        }
        // Length along the eave first, then the signed run from the wall.
        // Rotate the shared pitch so a reversed fall keeps its normals.
        function apron(left,right,head,lip,peak,edge,cross=false){
          const u=(left+right)/2,v=(head+lip)/2
          section(pitch,cross?v:u,cross?u:v,(right-left)/2,
            peak-edge,Math.abs(lip-head)/2,edge,(cross?1:0)+(lip<head?2:0))
        }
        // Reuse the short hip silhouette for the flower stall. Its
        // original parcel has a full-width gable in the fallback pack.
        slope(outline.profile??(outline.hip?{family:outline.hip}:roof),spec.ridges[0],outline.main)
        if(outline.wing)slope(workshop?{rowGable:true,family:0}:roof.plates[1],spec.ridges[1],outline.wing)
        if(spec.models.roof==='pottery/04-roof'){
          // The small kiln's lower chamber and short rear outlet sit
          // beside the house. No firewall or tower rises over the ridge.
          section(upper,-5.38,3.595,.692,1.27,1.42)
          section(upper,-5.365,3.652,.525,.531,.98,1.27)
          section(upper,-5.097,4.675,.38,.919,.288,1.37)
        }
        if(spec.models.roof==='bing/04-roof')apron(-4.298,4.23,1.634,4.564,3.718,2.878)
        if(spec.models.roof==='feast/06-roof')apron(-3.143,3.836,-.463,4.397,3.75,3.104,true)
        if(spec.models.vent){
          section(upper,1.24,0,2.015,1.79,.91,4.78)
          section(instances[1],1.24,0,2.34,.745,1.246,6.57)
        }
        if(spec.models.roof==='slates/loom'){
          section(upper,-4.477,1.097,.443,1.804,1.607,1.046)
          apron(-.65,2.88,-4.036,-5.12,3.54,2.86,true)
        }else if(spec.models.roof==='slates/soy')apron(-.427,3.654,-3.033,-4.678,3.76,3.13)
        else if(spec.models.roof==='slates/dye'){
          apron(-4.345,.876,1.191,3.629,3.707,2.94)
          apron(.876,4.341,1.191,4.626,3.707,3.04)
        }else if(spec.models.roof==='slates/cane'){
          // Keep the recessed approach open between the two staggered posts.
          section(upper,-3.49,4.34,.116,2.49,.116)
          section(upper,-.19,3.92,.116,2.96,.116)
          section(upper,-1.766,4.32,1.854,.44,.089,2.46)
          apron(-3.65,.17,3.363,4.83,3.07,2.87)
        }
        if(roof.passage){
          const p=roof.passage
          section(pitch,p.x,p.z,p.w/2,passageRoof.peak-passageRoof.edge,p.d/2,passageRoof.edge)
        }
      }else{
        for(const r of roof.plates)section(cap(r),r.x,r.z,r.hw,r.rise,r.hd,r.eave,r.side)
        if(lean)section(pitch,lean.x,lean.z,lean.w/2,lean.peak-lean.edge,lean.d/2,lean.edge,lean.side)
      }
      return {parts,values:spec?new Float32Array(values):values}
    }
    if(l){
      const lift=ledge*l.lift/loftHeight,{ix,iz}=loftForms[l.style]
      frame.copy(yaw[side]).scale(scale.set(l.hw,lift,l.hd)).setPosition(x,y+l.eave,z)
      write(ring)
      frame.copy(yaw[side]).scale(scale.set(l.hw*ix,l.lift-lift,l.hd*iz)).setPosition(x,y+l.eave+lift,z)
      write(upper)
    }
    // Keep the packed address for tint, distance and roof selection.
    const corner=cornerSite(x,z,type,side),cx=corner?cornerX:x
    const [width,depth]=corner?cornerForm:forms[type]
    frame.copy(yaw[side]).scale(scale.set(width/2,l?.eave??roof.eave,depth/2)).setPosition(cx,y,z)
    write(wall)
    frame.copy(yaw[side]).scale(scale.set(roof.hw,roof.rise,corner?roof.hd*depth/forms[type][1]:roof.hd)).setPosition(cx,y+roof.eave,z)
    write(mesh)
    if(roof.passage){
      const p=roof.passage
      frame.copy(yaw[side]).scale(scale.set(p.w/2,passageRoof.peak-passageRoof.edge,p.d/2))
        .setPosition(x+c*p.x+s*p.z,y+passageRoof.edge,z-s*p.x+c*p.z)
      write(pitch)
    }
    return {parts,values}
  }
  function page(i,j){
    const key=i*256+j
    let rows=pages.get(key)
    if(rows)pages.delete(key)
    else{
      rows=[]
      visit(i,j,(x,z,type,side,bearing=0)=>rows.push({x,z,type,side,bearing,batch:null}))
      if(i===-25&&j===-40)rows.forEach(northYardSkyline)
      else edgeSkyline(i,j,rows)
      if(pages.size>=320)pages.delete(pages.keys().next().value)
    }
    pages.set(key,rows)
    return rows
  }
  return (p,inner,view)=>{
    const outer=skylineRange(low,p.y)
    for(const mesh of instances)if(mesh)mesh.count=0
    function emit(row){
      const {x,z,type}=row
      const r=Math.hypot(x-p.x,z-p.z)
      if(r<=inner||r>outer||!view.inView(x,z,r))return
      const {parts,values}=row.batch??=build(row)
      let offset=0
      for(const mesh of parts){
        reserveInstances(mesh)
        if(mesh===wall)mesh.geometry.attributes.houseType.setX(mesh.count,type)
        const dst=mesh.instanceMatrix.array,base=mesh.count*16
        for(let k=0;k<16;k++)dst[base+k]=values[offset+k]
        mesh.setColorAt(mesh.count++,tint.fromArray(values,offset+16))
        offset+=19
      }
    }
    for(let i=Math.floor((p.x-outer)/span);i<=Math.floor((p.x+outer)/span);i++)
      for(let j=Math.floor((p.z-outer)/span);j<=Math.floor((p.z+outer)/span);j++){
        const x=(i+.5)*span,z=(j+.5)*span,r=Math.hypot(x-p.x,z-p.z)
        if(r+102>inner&&r-102<outer&&view.inView(x,z,r,120))for(const row of page(i,j))emit(row)
      }
    for(const mesh of instances){
      if(!mesh)continue
      mesh.visible=mesh.count>0
      if(mesh.visible)flushInstances(mesh)
    }
  }
}
