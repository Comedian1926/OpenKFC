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
import {families,roofAt,height,ledge,loftForms,loftHeight} from './roofPlan.js'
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

export function skyline(root,visit,low,facade){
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
  const instances=[...families,null,null].map((f,type)=>{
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
  for(const mesh of instances)mesh.userData.skylineBatch=true
  const upper=instances[families.length],wall=instances[families.length+1]
  const rotations=new Map()
  const scale=new T.Vector3(),frame=new T.Matrix4(),tint=new T.Color(),wash=new T.Color()
  // The skyline archive is immutable. Cache transforms only for houses
  // that have entered the view, and retain their original draw order.
  const pages=new Map()
  function build(row){
    const {x,z,type,side,bearing}=row,finish=row.edgeOrigin??row.northOrigin??row
    if(!rotations.has(bearing))
      rotations.set(bearing,[0,1,2,3].map(n=>new T.Matrix4().makeRotationY(n*Math.PI/2-bearing)))
    const yaw=rotations.get(bearing),y=datum(x,z)
    const roof=roofAt(roofs[type],type,finish.x,finish.z)
    const mesh=instances[roof.family]
    const l=roof.tier,ring=l&&rings[l.style]
    const parts=l?[ring,upper,wall,mesh]:[wall,mesh]
    const values=new Float32Array(parts.length*19)
    let offset=0
    function write(target){
      frame.toArray(values,offset)
      const color=target===wall||target===upper?wash:tint
      color.toArray(values,offset+16)
      offset+=19
    }
    addressTint(tint,finish.x,finish.z)
    addressTint(wash,finish.x,finish.z,true)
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
