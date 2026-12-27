import {wardShadows} from './wardShadows.js'
import {farTrim} from './rowHousesArt.js'
import {lampLineKits} from './rowLights.js'
import {goodsKits} from './rowGoods.js'
import {washMaterial} from './southwestWash.js'
import {rowEdgeKits} from './rowEdges.js'
import {rowGardenKits} from './rowGardens.js'
import {awningKits,basketShade} from './rowShades.js'
import {passageModel,passageRoof} from './rowPassages.js'
import {streetBody} from './rowVolumes.js'
import {courtFrame,mergeCourtFrames} from '../gpu/courtPatina.js'
import {westCornerBody,cornerForm} from './westCornerHome.js'
import {cornerKits} from './westCornerHomeKits.js'
import {cornerStations} from './westCornerHomeRooms.js'
import {nearMarsh} from './marshPlan.js'
import {growingYear} from '../seasons.js'
import {serviceTypes,yardShop,loadingHood} from './yardPassage.js'
import {occupiedHome,garrisonAt} from './garrisonRoomsPlan.js'
import {garrisonKits} from './garrisonRoomsKits.js'
import {homeStations,homeTypes,homeLamps} from './familyRooms.js'
import {stationKits} from './homeKits.js'
import {drawGallery,galleryTypes,openGallery} from './tradeGallery.js'
import {yardDetails} from './livedYards.js'
import {wardPrep} from './wardPrep.js'
import {setShopWindow} from '../gpu/shopWindow.js'
import {shopRise} from './tradeLoft.js'
import {neighborhoods as createNeighborhoods} from './neighborhoods.js'
import {courtDetails as createCourtDetails} from './courtDetails.js'
import {shopDetails as createShopDetails} from './shopDetails.js'
import {terraceDetails} from './terraceDetails.js'
import {streetDetails} from './streetDetails.js'
import {homeCourtKits} from './homeCourtsArt.js'
import {lanePorchKits} from './lanePorches.js'
import {homeRangeKits} from './homeRangesArt.js'
import {shopRowKits} from './shopRowModels.js'
import {shopRangeKits} from './shopRanges.js'
import {shopView} from './shopView.js'
import {canalMaterials} from '../architecture/canalMaterials.js'
import {wardCell,wardSelection} from './wardCell.js'
import {middleLeaves,middleBark} from '../trees/crownLod.js'
import {streetScholar,fitScholar} from './streetScholars.js'
import {marketShop,shopInteriors} from './shopInterior.js'
import {parcelContacts} from './parcelContacts.js'
import {courtTree,marketTrees,marketZ,onMarket,inCourt} from './stoneMarketPlan.js'
import {fixedLayout} from './fixedLayout.js'
import {guardHouse} from './fengqiu.js'
import {nearestPond} from './poolBeds.js'
import {gardenKits} from './gardenKits.js'
import {divider} from './workyard.js'
import {cornfields} from './crops.js'
import {gutters} from './gutters.js'
import {datum} from './relief.js'
import {landingKits} from './landingKits.js'
import {moorings} from './moorings.js'
import {yawOf,facing} from './bearing.js'
import {addressKey,addressTint} from './trades.js'
import {appendWard,contactPlanes,publishAppended} from './instanceUpdate.js'
import {linkWardParts,streamedRigid} from './instanceRoom.js'
import {reedBeds} from './reedBeds.js'
import {gateOutline,returnOutline} from './yardHorizon.js'
import {bower,contents} from './bower.js'
import {plotField} from '../lighting/plotField.js'
import {facade,facadeMaterial} from './facadeAtlas.js'
import {gardenWall as wall,wallKits} from './gardenWall.js'
import {stoopKits} from './stoops.js'
import {alleys} from './alleys.js'
import {lintelKits,lintelPlan,sampleOffset,projection} from './lintels.js'
import {packWards} from './wardBatches.js'
import {joineryKits} from './joinery.js'
import {meadow} from './meadow.js'
import {groveKits,groveTier,byBank} from './grove.js'
import {kerbKits} from './kerbKits.js'
import {showRolls,visibleRolls,wardRoofKits} from './wardRoofs.js'
import {loftModel} from './lofts.js'
import {newFronts,courtHouse} from './marketStudy.js'
import {roofAt,halfWidth,halfDepth,height,loftHeight,loftForms} from './roofPlan.js'
import {yardKits,sideEaves,houseFront} from './yardKits.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {shopTypes} from './trades.js'
import {shopKits,marketStock} from './streetLife.js'
import {wardField} from '../lighting/wardField.js'
import {visitOuter,copsePages} from './copse.js'
import {skyline,skylineRange} from './skyline.js'
import {wardView} from './wardView.js'
import {paint} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {span,forms,roofs,pageLots} from './compounds.js'
export {pageLots}

export function pageCache(capacity=160,workshopAt){
  const cache=new Map()
  function insert(i,j,lots){
    // Worker-prefetched lots do not inherit the document's study URL.
    if(newFronts&&i===-4&&j===3)for(const lot of lots){
      const {type,x,z}=lot
      const house=courtHouse(type,x,z)
      if(!house)continue
      lot.house=house
      lot.roof={...roofAt(roofs[type],type,x,z),side:false}
      lot.h=lot.roof.eave+lot.roof.rise
    }
    if(cache.size>=capacity)cache.delete(cache.keys().next().value)
    cache.set(i+','+j,lots)
  }
  function get(i,j){
    const key=i+','+j
    if(!cache.has(key))insert(i,j,pageLots(i,j))
    const lots=cache.get(key)
    // Neighbours prefetched along a long route must not evict a hot page.
    cache.delete(key)
    cache.set(key,lots)
    return lots
  }
  return {get,insert,peek:(i,j)=>cache.get(i+','+j),contacts:parcelContacts(workshopAt),has:(i,j)=>cache.has(i+','+j),alleys,moored:(x,z)=>moorings(Math.floor(x/span),Math.floor(z/span)).solids,at:(x,z)=>get(Math.floor(x/span),Math.floor(z/span)),get size(){return cache.size}}
}

// A second line of eaves breaks up tall frontages. Keep the overhang and
// apron in both levels so the silhouette holds while crossing the LOD radius.
function porch(m,i,fine){
  const [w,d,f]=forms[i],shop=shopTypes.has(i)
  if(!shop&&f<2&&i!==6)return
  const y=f>1?3.56:shop?3.34:2.86,z=d/2,depth=shop?projection:1.17
  const cedar=i===6?0x8a3025:0x593627
  const dye=({7:0x914f3e,9:0x465255,11:0xa68153,16:0x99754e,23:0x736153})[i]
  const a=w/2+.28
  m.face(0)
  for(let n=0;n<4;n++){
    const x=a*(n/2-1),r=x+a/2
    const tip=u=>[u,y+.19*(u/a)**4,z+depth]
    const edge=u=>[u,y+.65,z-.02]
    if(fine&&dye){
      // Fabric stretched over bamboo spars, with a weighted, uneven hem.
      const cloth=(u,t)=>{
        const [,,v]=tip(u),fold=Math.sin(9*u+i)*.028
        return [u,y+.65*(1-t)+.19*(u/a)**4*t-.136*Math.sin(t*Math.PI)+fold*t,z+(v-z)*t]
      }
      for(let k=0;k<6;k++){
        const u=x+k*a/12,v=u+a/12
        for(let j=0;j<3;j++){
          const t=j/3,b=t+1/3
          m.quad('loom',dye,cloth(u,b),cloth(v,b),cloth(v,t),cloth(u,t),[u,b,v,t])
        }
        const hem=q=>[q,cloth(q,1)[1]-.29-.062*Math.cos(4*q+i),z+depth+.028]
        m.quad('loom',dye,hem(u),hem(v),cloth(v,1),cloth(u,1),[u,0,v,.22])
        m.beam(hem(u),hem(v),.028,.024,0xc3a376)
      }
      m.beam(cloth(x,1),cloth(r,1),.082,.085,0x836040)
      for(let j=0;j<3;j++)m.beam(cloth(x,j/3),cloth(x,(j+1)/3),.072,.079,cedar)
      continue
    }
    m.quad(dye?'loom':'tiles',dye||0x686a61,tip(x),tip(r),edge(r),edge(x),[0,0,a/3,1])
    if(!fine)continue
    m.beam(tip(x),tip(r),.12,.15,cedar,'wood',true)
    m.beam(tip(x),edge(x),.11,.12,cedar)
    // Rafter ends set back from the tiled drip edge.
    for(let k=0;k<6;k++){
      const u=x+(k+.5)*a/12
      m.beam([u,tip(u)[1]-.12,z+depth-.03],[u,y+.51,z],.086,.103,0x493327)
    }
  }
  for(const s of [-1,1]){
    const x=s*(w/2-.21)
    m.box(x,y/2,z+depth-.21,.19,y+.28,.19,cedar)
    if(!fine)continue
    m.box(x,.27,z+depth-.21,.34,.54,.34,0x867965,'stone')
    m.beam([x,y-.68,z+depth-.2],[x,y+.37,z+.74],.135,.135,cedar)
    if(shop||i===6){
      const u=s*(w/2-.93)
      m.box(u,y-.17,z+depth-.27,.038,.44,.038,cedar)
      m.lathe(u,y-.96,z+depth-.27,[[.12,0],[.24,.11],[.28,.4],[.21,.59],[.12,.65]],0xd76d36,'lantern',10)
      for(const t of [0,.64])m.box(u,y-.96+t,z+depth-.27,.26,.068,.26,cedar)
    }
  }
  if(f>1){
    m.box(0,4.02,z+.38,w+.12,.16,.85,cedar)
    m.box(0,4.85,z+.77,w,.098,.11,cedar)
    m.box(0,4.19,z+.77,w,.085,.095,cedar)
    const count=Math.ceil(w/(fine?.32:1.45))
    for(let k=0;k<=count;k++){
      const post=k%4===0||k===count||!fine
      const x=(k/count-.5)*(w-.11)
      m.box(x,4.47,z+.77,post?.092:.038,post?.93:.64,post?.101:.05,post?cedar:0x463128)
      if(post&&fine)m.box(x,4.956,z+.77,.133,.072,.134,0x75503a)
    }

  }
}

export function closeModel(architecture,i,gallery=false,home=false,through=false){
  if(i>=24)return divider(architecture.materials,i,true)
  if(!roofs[i])return wall(architecture.materials,i,true)
  const [w,d,floors]=forms[i]
  const house=architecture.building({kind:'house',w,d,floors,seed:i%3,residential:true,
    arcade:shopTypes.has(i)?'hall':false,
    plot:{id:'outlying-'+i+(gallery?'-gallery':home?'-home':'')+(through?'-passage':''),design:{through,profile:roofs[i],separateRoof:true,gallery,home:home?i:undefined}}})
  const m=meshWriter(architecture.materials)
  if(!shopTypes.has(i)){
    sideEaves(m,w,d,floors,i%3)
    houseFront(m,w,d,i,home)
  }
  // Embed a stone footing so a level timber frame meets sloping ground.
  m.box(0,-.298,0,w+.028,.658,d+.028,0x776953,'stone')
  if(through&&floors>1)loadingHood(m,w,d,true)
  if(gallery)drawGallery(m,w,d,true)
  else porch(m,i,true)
  if(i===6||i===10||i===22){
    for(const s of [-1,1]){
      m.face(s===1?0:2)
      m.box(0,roofs[i].eave-.37,d/2+.14,w,.64,.19,0x753627)
      for(let x=-w/2;x<=w/2;x+=w/3)m.box(x,roofs[i].eave/2,d/2+.12,.33,roofs[i].eave,.31,0x933928)
    }
  }
  // Mixed interiors keep all their original elm. The porch is a separate
  // source range even after the meshes are concatenated.
  courtFrame(house,roofs[i].eave,home||shopTypes.has(i)?{'木作·榆木':0}:undefined)
  house.add(courtFrame(m.finish('临街檐廊'),roofs[i].eave))
  return house
}

function silhouette(materials,i,gallery=false,home=false,through=false){
  if(i>=24)return divider(materials,i,false)
  if(!roofs[i])return wall(materials,i,false)
  const m=meshWriter(materials)
  facade(m,i,home,through,gallery)
  m.face(0)
  m.box(0,-.298,0,forms[i][0]+.028,.658,forms[i][1]+.028,0x776953,'stone')
  if(through&&forms[i][2]>1)loadingHood(m,forms[i][0],forms[i][1],false)
  if(gallery)drawGallery(m,forms[i][0],forms[i][1],false)
  else porch(m,i,false)
  return courtFrame(farTrim(m.finish('远坊'),materials),roofs[i].eave)
}
export function wallDetail(r,y,roof,detail){
  return r<detail&&Math.hypot(r,Math.max(0,y-roof.eave))<detail
}

export function streamWards({scene,fixtures,bendTrees=[],rowBlender,workshops,streetWorker,marketShops=[],brick,architecture,plants,low,fast=false,skylinePages,copse,yardGates,multiDraw=false}){
  const pages=pageCache(160,workshops?.at),root=new T.Group(),transform=new T.Object3D()
  root.name='东京里坊分区'
  scene.add(root)
  const all=[],nonempty=[],view=wardView(),field=wardField(pages,fixtures,workshops)
  field.soil=plotField(field.ground,workshops)
  function batch(model,capacity,shadow,combine=true,instances=null){
    model.updateMatrixWorld(true)
    const meshes=[],parts=new Map()
    model.traverse(o=>{
      if(!o.isMesh)return
      // Only merge static parts with identical attributes and transforms.
      const key=combine?[o.material.uuid,o.castShadow,Object.keys(o.geometry.attributes),o.matrixWorld.elements].join('/'):o.uuid
      if(!parts.has(key))parts.set(key,[])
      parts.get(key).push(o)
    })
    for(const group of parts.values()){
      const o=group[0]
      const geo=group.length===1?o.geometry:mergeGeometries(group.map(part=>part.geometry))
      if(group.length>1)mergeCourtFrames(geo,group)
      const shared=instances?.get(geo)
      if(shared&&shared.material===o.material){
        meshes.push([shared,o.matrixWorld])
        continue
      }
      const mesh=new T.InstancedMesh(geo,o.material,Math.max(16,Math.ceil(capacity/(low?6:4))))
      instances?.set(geo,mesh)
      mesh.name=model.name
      mesh.userData.wash=o.material===architecture.materials.lime||o.material.name==='远坊·梁架灰墙'
      if(combine)mesh.material.userData.wardSurface=true
      mesh.count=0
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      streamedRigid.add(mesh)
      mesh.receiveShadow=true
      mesh.castShadow=shadow&&o.castShadow
      mesh.customDepthMaterial=o.customDepthMaterial
      if(mesh.castShadow&&geo.userData.shadowIndex){
        const full=geo.index,shade=new T.BufferAttribute(geo.userData.shadowIndex,1)
        mesh.onBeforeShadow=()=>geo.setIndex(shade)
        mesh.onAfterShadow=()=>geo.setIndex(full)
      }
      mesh.layers.set(1)
      root.add(mesh)
      meshes.push([mesh,o.matrixWorld])
      all.push(mesh)
    }
    // Adjacent materials often have the same static transform. Share its
    // reference without reordering parts or linking independent market LODs.
    if(!instances){
      for(let i=1;i<meshes.length;i++){
        const prev=meshes[i-1][1],local=meshes[i][1]
        if(local.elements.every((v,k)=>Object.is(v,prev.elements[k])))meshes[i][1]=prev
      }
      if(!multiDraw)linkWardParts(meshes)
    }
    return meshes
  }
  const shade=paint(64,c=>{
    const gradient=c.createRadialGradient(32,32,0,32,32,32)
    gradient.addColorStop(0,'rgba(30,18,9,.91)')
    gradient.addColorStop(.62,'rgba(30,18,9,.49)')
    gradient.addColorStop(1,'rgba(30,18,9,0)')
    c.fillStyle=gradient
    c.fillRect(0,0,64,64)
  })
  const contact=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
  const shadows=batch(contact,5000,false),contactAt=contactPlanes(low,datum)
  const start=all.length
  const close=forms.map((_,i)=>batch(closeModel(architecture,i),384,true))
  const rowWash=washMaterial('row')
  const farMaterials={...architecture.materials,facade:facadeMaterial(),wash:rowWash}
  const distant=forms.map((_,i)=>batch(silhouette(farMaterials,i),2048,false))
  const galleries=new Map(galleryTypes.map(i=>[i,{
    near:batch(closeModel(architecture,i,true),96,true),
    far:batch(silhouette(farMaterials,i,true),384,false)
  }]))
  const returnsToYard=new Map(galleryTypes.map(i=>[i,{
    near:batch(closeModel(architecture,i,true,false,true),48,true),
    far:batch(silhouette(farMaterials,i,true,false,true),192,false)
  }]))
  const passages=new Map(serviceTypes.map(i=>[i,{
    near:batch(closeModel(architecture,i,false,false,true),64,true),
    far:batch(silhouette(farMaterials,i,false,false,true),384,false)
  }]))
  const pendants=forms.map(([w,d,f])=>homeLamps(w,d,f))
  const stations=stationKits(architecture.materials,batch)
  const homes=new Map(homeTypes.map(i=>[i,{
    near:batch(closeModel(architecture,i,false,true),64,true),
    far:batch(silhouette(farMaterials,i,false,true),768,false)
  }]))
  const westHome=cornerKits(architecture.materials,roofs[15].eave,batch)
  const garrison=garrisonKits(architecture.materials,batch)
  const details=streetDetails(streetWorker,low)
  const courts=homeCourtKits(architecture.materials,batch,homes,plants,rowWash,rowBlender,workshops,details)
  const lightLine=lampLineKits(architecture.materials,batch)
  const dressGoods=goodsKits({...architecture.materials,wash:rowWash},batch,contactAt,shadows)
  const ranges=homeRangeKits(architecture.materials,batch,homes)
  const lanePorches=lanePorchKits(architecture.materials,batch)
  const coverings=wardRoofKits(architecture.materials,batch)
  const passagesOfRows=[false,true].map(fine=>batch(passageModel(architecture.materials,fine),4,fine))
  const passagePlants=rowGardenKits(architecture.materials,batch,plants)
  const {basket:basketCovers,flower:paperCovers}=awningKits(architecture.materials,batch)
  const attic=loftForms.map((_,i)=>batch(loftModel(architecture.materials,true,i),192,true))
  const drum=loftForms.map((_,i)=>batch(loftModel(architecture.materials,false,i),1024,false))
  const dressStoops=stoopKits(architecture.materials,batch)
  const dressEdges=rowEdgeKits(architecture.materials,batch,contactAt)
  const dressWall=wallKits(architecture.materials,batch)
  const gates=[0,1,2].map(id=>batch(gateOutline(architecture.materials,id),1024,false))
  const returns=[false,true].map(royal=>batch(returnOutline(architecture.materials,royal),2048,false))
  const plain=batch(wall(architecture.materials,12,true,true),256,true)
  const sheds={}
  for(const kind of Object.keys(contents)){
    sheds[kind]=[true,false].map(near=>batch(bower(architecture.materials,kind,near),near?96:256,near))
  }
  const gardens=gardenKits(architecture.materials,batch)
  const candidates=all.slice(start)
  const grove=groveKits(plants,batch,pages)
  const prep=wardPrep(pages,grove,field.soil)
  const outerTrees=copse&&copsePages(copse)
  const shopInstances=new Map()
  const guards=Object.fromEntries(['drum','rack'].map(k=>[k,batch(guardHouse(architecture.materials,k),1,true,false)]))
  const fitted=new Map(marketShops.map(model=>{
    const near=batch(model,1,true,false,shopInstances)
    const lod=model.userData.lod
    if(!lod)return [model.name,{near,mid:near,far:near}]
    const cover=batch(lod.cover,4,true,false,shopInstances)
    const facade=near.filter((_,i)=>!model.children[i].userData.marketRoof)
    const far=batch(lod.shell,1,true,false)
    return [model.name,{near,mid:facade.concat(cover),far:far.concat(cover)}]
  }))
  const stock=new Map()
  for(const {name} of marketShops){
    stock.set(name,batch(marketStock(architecture.materials,name),1,false,false))
    if(/-(13|14)$/.test(name))
      stock.set(name+'北',batch(marketStock(architecture.materials,name,true),1,false,false))
  }
  const crowns=plants.marketCrowns?.().map(model=>{
    const mid=model.clone()
    mid.name+='·中景'
    for(const mesh of mid.children)
      mesh.geometry=mesh.material.userData.blades?middleLeaves(mesh.geometry):middleBark(mesh.geometry)
    const near=batch(model,16,true,false),branches=batch(mid,16,true,false)
    return {near,mid:branches,inner:branches.filter(([o])=>o.material.userData.blades)}
  })??[]
  const streetCrowns=new Map(crowns.length?marketTrees.map((lot,i)=>[lot,crowns[i%crowns.length]]):[])
  // Mirror only low-poly parts. Share geometry, materials and wind with
  // the source but keep instance counts and bounds local to the river.
  const mirrors=new Map()
  function reflect(parts,tint){
    if(!mirrors.has(parts)){
      mirrors.set(parts,parts.map(([source,local])=>{
        const mesh=new T.InstancedMesh(source.geometry,source.material,64)
        mesh.name='水影·'+source.name
        mesh.layers.set(2)
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
        streamedRigid.add(mesh)
        mesh.count=0
        root.add(mesh)
        all.push(mesh)
        return [mesh,local]
      }))
    }
    place(mirrors.get(parts),tint)
  }
  const landings=landingKits(architecture.materials,batch)
  const shore=reedBeds(root,batch,brick)
  const year=growingYear(),harvest=cornfields(scene,low,pages,year.weights)
  let cropRevision=-1,plantSeason=year.key,flowerStalls=false
  const drains=gutters(root,field,pages,low,canalMaterials(architecture.materials).stone)
  const fields=meadow(scene,low,pages,copse)
  const updateSkyline=skyline(root,skylinePages,low,farMaterials.facade,!!rowBlender,workshops?.sky)
  const yards=yardKits(yardGates,architecture.materials,batch)
  const joineryStart=all.length
  const dress=joineryKits(architecture.materials,forms,batch)
  candidates.push(...all.slice(joineryStart))

  const stands=kerbKits(architecture.materials,batch)
  const shops=shopKits(architecture.materials,batch)
  const lintels=lintelKits(architecture.materials,batch)
  for(const parts of [...shops.labels.values(),...lintels.heads,...lintels.samples.values()])
    for(const [mesh] of parts)candidates.push(mesh)
  const rowAt=shopRowKits(architecture.materials,batch,candidates)
  const rangeAt=shopRangeKits(architecture.materials,batch,shops,candidates)
  const updateShadows=wardShadows(scene)
  // Reuse the city's tile atlas on sloping faces in the painted stream.
  function detailBatch(model,capacity,_shadow,...args){
    model.material.userData.wardTiles=architecture.materials.tiles.map
    return batch(model,capacity,false,...args)
  }
  const terraces=terraceDetails(detailBatch,streetWorker,low)
  const neighborhoods=createNeighborhoods(detailBatch,streetWorker,low)
  const courtDetails=createCourtDetails(detailBatch,streetWorker,low)
  const shopDetails=createShopDetails(detailBatch,streetWorker,low)
  // Streaming changes instance buffers, never the parent mesh transforms.
  fixedLayout(root,true)
  const packed=multiDraw?packWards(root,candidates.filter(mesh=>!details.dynamic.has(mesh))):null
  const wash=new T.Color(),timberTint=new T.Color()
  const tint=new T.Color()
  // Keep all fitted parts at the foundation's height even when the
  // joiner moves the transform to a window, eave or end of a beam.
  function cover(roof,near,mirrored,rolls,p,r,zoom,style){
    const kit=coverings(roof,style)
    transform.scale.set(roof.hw/halfWidth,roof.rise/height,roof.hd/halfDepth)
    transform.updateMatrix()
    place(near?kit.close:kit.distant,tint)
    if(mirrored)reflect(kit.distant,tint)
    if(rolls)place(visibleRolls(kit,roof,p,r,zoom),tint)
  }
  let footingY=null
  function place(parts,color,wallColor){
    const y=footingY??datum(transform.position.x,transform.position.z)
    let previous
    for(const [mesh,local] of parts){
      // setMatrixAt copies the product. Reuse it only within this placement.
      if(local!==previous){
        matrix.multiplyMatrices(transform.matrix,local)
        matrix.elements[13]+=y
        previous=local
      }
      appendWard(mesh,matrix,color&&wallColor&&mesh.userData.wash?wallColor:color)
    }
  }
  function dressStand(stand,dist,trade){
    transform.scale.setScalar(1)
    transform.position.set(stand.x,0,stand.z)
    transform.updateMatrix()
    if(stand.style==='stack'){
      const kind=trade==='竹器'?'bamboo':trade==='米行'?'rice':trade==='糧斛'?'millet':null
      place(stands[kind&&dist>=(low?20:33)?'mid-'+kind:kind??'freight'])
    }else{
      place(stands.trestle)
      if(stand.style!=='plain')place(stands[stand.style])
      place(stands[dist<(low?20:33)?stand.kind:'mid-'+stand.kind])
    }
  }
  const matrix=new T.Matrix4()
  const select=wardSelection(view,span)
  function update(p,zoom=1,camera){
    let opening
    // Never load a new page just to test for an interior. Water reflections
    // can see beyond the opening, so banks retain their original selection.
    if(camera&&pages.has(Math.floor(p.x/span),Math.floor(p.z/span))){
      const local=pages.contacts(pages.at(p.x,p.z),p.x,p.z,0)
      // Offset and parallel doors cannot use the single axial window.
      opening=shopView(local.some(rangeAt)?local.filter(o=>!rangeAt(o)):local,p)
      if(opening&&(byBank(p.x,p.z,115)||nearestPond(p.x,p.z,56)))opening=undefined
    }
    if(camera)setShopWindow(camera,opening)
    // Publish the new silhouettes once, halfway through the colour fade.
    // A static eye anywhere else keeps the existing ward submission.
    const {x:spring,y:summer,z:winter}=year.weights
    const active=year.key==='autumn'?1-spring-summer-winter:
      year.key==='spring'?spring:year.key==='summer'?summer:winter
    const change=plantSeason!==year.key&&active>=.5
    const restock=change&&flowerStalls&&(plantSeason==='winter'||year.key==='winter')
    if(change)plantSeason=year.key
    const cold=plantSeason==='winter'
    const terraceChange=terraces.update(p,zoom)
    const neighborhoodChange=neighborhoods.update(p,zoom)
    const courtChange=courtDetails.update(p,zoom)
    const shopChange=shopDetails.update(p,zoom)
    const refreshed=details.update(p,zoom)||terraceChange||shopChange||courtChange||neighborhoodChange
    const selected=select(p,zoom,camera,opening)||refreshed||
      restock||(change&&((Math.abs(p.x+4040)<427&&Math.abs(p.z+28)<207)||nearMarsh(p)))
    if(selected||cropRevision!==year.revision){
      harvest(p,view)
      cropRevision=year.revision
    }
    if(!selected){
      if(camera&&p.y<15)prep.prepare(p)
      return
    }
    flowerStalls=false
    field.update(p)
    fields(p,view,drains(p))
    // Only the preceding nonempty batches need clearing. This includes
    // detached multi-draw sources. New batches and mirrors start empty.
    for(const mesh of nonempty)mesh.count=0
    nonempty.length=0
    updateShadows(p)
    terraces.stamp(p,zoom)
    shopDetails.stamp(p,zoom)
    courtDetails.stamp(p,zoom)
    neighborhoods.stamp(p,zoom)
    // At pedestrian height the second row is hidden by the shopfronts.
    // Keep the skyline beyond the instanced street and restore full range above the roofs.
    const street=p.y<10&&onMarket(p.x,p.z,12)
    // Keep both street elevations at their normal detail distance. Move
    // blocks beyond the next junction to the same address-based skyline.
    const sheltered=street&&!low&&!!skylinePages&&!!copse&&zoom<=1.1
    const range=(street&&fast?135:sheltered?174:low?270:385)+Math.min(120,Math.max(0,p.y-24))
    updateSkyline(p,range,view)
    const trees=range*.78
    if(outerTrees)visitOuter(outerTrees,p,trees,skylineRange(low,p.y),view,(x,z,kind,variant,space,row)=>{
      if(!row.tree){
        const tree=grove.distant(x,z,kind,variant,space)
        transform.position.set(x,0,z)
        transform.rotation.y=tree.yaw
        transform.scale.set(tree.width,tree.height,tree.width)
        transform.updateMatrix()
        row.tree={parts:tree.parts,tint:tree.tint,y:datum(x,z),matrix:transform.matrix.clone()}
      }
      const tree=row.tree
      transform.matrix.copy(tree.matrix)
      footingY=tree.y
      place(tree.parts,tree.tint)
    })
    footingY=null
    const pool=nearestPond(p.x,p.z,low?42:56)
    const waterRange=byBank(p.x,p.z,low?65:115)?(low?92:156):0
    const fullDetail=(street&&fast?43:low?72:108)*Math.min(1.6,zoom)
    for(const yard of courts.courts){
      const r=Math.hypot(yard.x-p.x,yard.z-p.z,p.y-1)
      if(r>fullDetail||!view.inView(yard.x,yard.z,r,9))continue
      transform.position.set(yard.x,0,yard.z)
      transform.rotation.y=Math.atan2(yard.s,yard.c)
      transform.scale.setScalar(1)
      transform.updateMatrix()
      place(r<(low?25:39)*Math.min(1.6,zoom)?yard.near:yard.mid)
    }
    for(const lot of bendTrees){
      const {x,z}=lot,r=Math.hypot(x-p.x,z-p.z,p.y-4)
      if(r>trees||!view.inView(x,z,r))continue
      const tree=grove.at(lot,3),reach=r/Math.min(1.5,zoom)
      const crown=reach<(low?85:116)&&crowns[lot.crown]
      transform.position.set(x,0,z)
      fitScholar(transform,lot,!!crown)
      place(crown?(reach<(low?43:64)?crown.near:crown.mid):tree.levels[2],tree.tint)
      // The mid mesh carries a quarter of the leaf fans and their twigs.
      // Nest it just inside the branches, keeping trunk shear and wind.
      if(crown){
        transform.matrix.elements[0]*=.84
        transform.matrix.elements[10]*=.85
        place(crown.inner,tree.tint)
      }
      if(z>19&&reach<(low?26:42)){
        transform.position.y=.058
        transform.rotation.y=x< -261?1.38:.27
        transform.scale.set(.32,.46,.32)
        transform.updateMatrix()
        place(grove.carpet,tree.tint)
      }
    }
    for(const lot of marketTrees){
      const {x,z,width,height}=lot,r=Math.hypot(x-p.x,z-p.z,p.y-4)
      if(r>trees||!view.inView(x,z,r))continue
      const tree=grove.at(lot,3)
      transform.position.set(x,0,z)
      transform.rotation.y=tree.yaw
      transform.scale.set(width,height,width)
      transform.updateMatrix()
      const habit=addressKey(x,z)
      transform.matrix.elements[4]=((habit%9)-4)*.018*height
      transform.matrix.elements[6]=Math.sign(marketZ-z)*height*((width>.7?.34:.17)+.018*((habit>>>8)%7))
      const nearCourt=lot===courtTree&&r<18
      const crown=streetCrowns.get(lot)
      if(crown&&r<(low?85:116)){
        // The authored crowns already branch over the lane. Only tilt the
        // upper canopy slightly and preserve the collision centre at y=0.
        transform.scale.set(.74+width*.34,height,.74+width*.34)
        transform.updateMatrix()
        transform.matrix.elements[6]=Math.sign(marketZ-z)*.23*height
        place(r<(low?48:78)?crown.near:crown.mid,tree.tint)
      }else place(tree.levels[nearCourt?0:r<(low?39:62)?1:2],tree.tint)
      if(r<(low?22:38)){
        // Long drifts follow the earth strip. Keep the short axis toward
        // the paving, and leave the fitted seat around the court tree alone.
        if(lot===courtTree)transform.scale.set(.39+.025*(habit%5),.35,.28)
        else{
          transform.rotation.y=(habit&1?Math.PI:0)+((habit>>>3)%7-3)*.045
          transform.position.z+=Math.sign(z-marketZ)*.09
          transform.scale.set(.53+.24*width,.56+.043*((habit>>>7)%6),.298)
        }
        transform.updateMatrix()
        place(grove.carpet,tree.tint)
        if(lot===courtTree){
          for(const side of [-1,1]){
            transform.position.set(x+.51*side,0,z-.53)
            transform.scale.set(.22,side<0?.76:.56,.25)
            transform.rotation.y+=1.27
            transform.updateMatrix()
            place(grove.carpet,tree.tint)
          }
        }
      }
    }
    for(let i=Math.floor((p.x-range)/span);i<=Math.floor((p.x+range)/span);i++)
      for(let j=Math.floor((p.z-range)/span);j<=Math.floor((p.z+range)/span);j++){
        const cx=(i+.5)*span,cz=(j+.5)*span,dist=Math.hypot(cx-p.x,cz-p.z)
        if(dist>range+102||!view.inView(cx,cz,dist,120))continue
        const lots=pages.get(i,j)
        gardens(i,j,p,view,low,zoom,transform,place,pool,reflect,plantSeason)
        yardDetails(i,j,p,view,low,transform,place,yards)
        if(dist<462)landings(moorings(i,j),p,view,low,zoom,waterRange,grove,transform,place,reflect,shadows,stands.freight)
        if(Math.abs(i-wardCell(p.x,span))<=2&&Math.abs(j-wardCell(p.z,span))<=2)
          field.soil.visit(i,j,lots,pages.alleys(i,j))
        for(const lot of lots){
          const corner=westCornerBody(lot)
          const {x,z,type,trade,yard,roof,stand}=corner??streetBody(lot)
          // Classify with the baked centimetre grid to avoid a gap at the seam.
          const grid=type<0?32:100
          const r=Math.hypot(Math.round(lot.x*grid)/grid-p.x,Math.round(lot.z*grid)/grid-p.z)
          if(r>(type<0?trees:range)||!view.inView(x,z,r,yard?31:17))continue
          const mirrored=r<waterRange&&byBank(x,z,48)||pool&&Math.hypot(x-pool.x,z-pool.z)<71
          const shop=type===16&&fitted.get(marketShop(lot))
          const detail=street&&Math.abs(z-marketZ)>17?(fast?22:sheltered?48:fullDetail):fullDetail
          let covered=false,customRoof=false,workshop=false
          const rowShop=trade&&r<detail&&rangeAt(lot)
          const {y:groundY,dx,dz}=contactAt(x,z)
          footingY=groundY
          transform.position.set(x,0,z)
          if(type<0){
            const tree=grove.at(lot),dist=Math.hypot(r,p.y-4)
            transform.rotation.y=tree.yaw
            transform.scale.set(tree.width,tree.height,tree.width)
            transform.updateMatrix()
            const scholar=streetScholar(lot)
            const reach=dist/Math.min(1.5,zoom)
            const model=scholar&&reach<(low?85:116)&&crowns[scholar.crown]
            const crown=model&&(reach<(low?43:64)?model.near:model.mid)
            if(scholar)fitScholar(transform,scholar,!!crown)
            place(crown||tree.levels[groveTier(dist,zoom,low,tree)],tree.tint)
            if(mirrored)reflect(tree.levels[2],tree.tint)
            if(dist<(low?29:48)*tree.threshold){
              transform.scale.setScalar(tree.cover)
              transform.updateMatrix()
              place(grove.carpet,tree.tint)
            }
          }else if(lot.guard&&r<95){
            transform.rotation.y=yawOf(lot)
            transform.scale.setScalar(1)
            transform.updateMatrix()
            place(guards[lot.guard])
          }else if(shop){
            transform.rotation.y=yawOf(lot)
            transform.scale.setScalar(1)
            transform.updateMatrix()
            const distance=Math.hypot(r,p.y-3)/Math.min(1.5,zoom)
            place(distance<48?shop.near:distance<68?shop.mid:shop.far)
            if(distance<32){
              const key=marketShop(lot)
              place((lot.z<0&&stock.get(key+'北'))||stock.get(key))
            }
          }else{
            transform.rotation.y=yawOf(lot)
            transform.scale.setScalar(1)
            transform.updateMatrix()
            const finish=lot.edgeOrigin??lot.northOrigin??corner??lot
            addressTint(tint,finish.x,finish.z)
            // At altitude the roof remains legible longer than the vertical
            // facade. Preserve the roof silhouette and all landing surfaces.
            const nearWall=!roof?r<detail:wallDetail(r,p.y,roof,detail)
            addressTint(wash,finish.x,finish.z,true)
            const model=lot.house==='oven'?23:type
            if(model!==type){
              transform.scale.set(forms[type][0]/forms[model][0],1,forms[type][1]/forms[model][1])
              transform.updateMatrix()
            }
            const home=occupiedHome(lot),hall=garrisonAt(lot)
            const gallery=openGallery(lot)
            const walkout=corner?westHome:hall?garrison[hall.use]:home?(ranges(lot)??courts(lot,cold)??homes.get(model)):yardShop(lot)?(gallery?returnsToYard:passages).get(model):gallery&&galleries.get(model)
            customRoof=!!walkout?.cover
            workshop=!!walkout?.sample?.models.workshop
            covered=workshop||nearWall&&walkout?.sample?.models.awning
            const proxy=walkout?walkout.far:distant[model]
            const middle=walkout?.sample&&r>(low?24:38)*Math.min(zoom,1.6)
            const facade=middle?walkout.mid:rowShop?.near??walkout?.near??close[model]
            place(nearWall?facade:proxy,tint,wash)
            if(home&&nearWall&&!walkout?.front&&!walkout?.row&&!terraces.replaced(lot)&&!neighborhoods.replaced(lot))
              lanePorches(lots,lot,place,tint,terraces.planned(lot)||neighborhoods.planned(lot))
            if(mirrored)reflect(proxy,wash)
            if(home&&nearWall&&r<(low?21:35)*Math.min(zoom,1.53)){
              const [c,s]=facing(lot)
              if(!corner)for(const [u,y,v] of walkout?.lamps??pendants[type]){
                transform.position.set(x+c*u+s*v,y,z-s*u+c*v)
                transform.updateMatrix()
                place(walkout?.row&&walkout.lamps?stations.shade:stations.shades[walkout?.front]??stations.lamp)
              }
              let front=stations.fitted[walkout?.front]
              for(const [kind,u,y,v] of corner?cornerStations:homeStations(lot,forms[type])){
                transform.position.set(x+c*u+s*v,y,z-s*u+c*v)
                transform.updateMatrix()
                place(front??stations[kind],tint)
                front=undefined
              }
              transform.position.set(x,0,z)
            }
            if(type===12&&r<detail)dressWall(Math.hypot(r,p.y-1.5)/Math.min(zoom,1.6),low,transform,place,tint,true)
            // The fitted street already includes its own joinery.
            if(roof&&!walkout?.sample&&!hall&&!corner&&r<detail)dress(lot,Math.hypot(r,p.y-3)/Math.min(1.6,zoom),low,transform,place,tint)
          }
          const [base]=shadows[0]
          transform.position.y=-.018
          const [baseW,baseD]=corner?cornerForm:type<0?[3,3]:forms[type]
          transform.scale.set(baseW*1.85,1,baseD*2.1)
          transform.updateMatrix()
          // Project the soft contact patch onto the local terrain plane.
          const e=transform.matrix.elements
          e[1]=e[0]*dx+e[2]*dz
          e[9]=e[8]*dx+e[10]*dz
          e[13]+=groundY
          appendWard(base,transform.matrix)
          if(roof&&!shop){
            const l=roof.tier
            if(l){
              transform.position.y=l.eave
              transform.scale.set(l.hw/halfWidth,l.lift/loftHeight,l.hd/halfDepth)
              transform.updateMatrix()
              place((r<detail?attic:drum)[l.style],tint,wash)
              if(mirrored)reflect(drum[l.style],wash)
            }
            const awning=!covered&&r<(low?52:87)*Math.min(zoom,1.5)&&basketShade(lot)
            if(awning){
              const [c,s]=facing(lot)
              transform.position.set(x+c*awning.x+s*awning.z,0,z-s*awning.x+c*awning.z)
              transform.scale.set(1,1,awning.d/2)
              transform.updateMatrix()
              place(basketCovers[Number(r<(low?23:36)*Math.min(zoom,1.5))],tint)
              if(mirrored)reflect(basketCovers[0],tint)
              transform.position.set(x,0,z)
            }
            if(roof.passage){
              const part=roof.passage,[c,s]=facing(lot)
              if(!customRoof){
                transform.position.set(x+c*part.x+s*part.z,0,z-s*part.x+c*part.z)
                transform.scale.set(part.w/passageRoof.w,1,part.d/passageRoof.d)
                transform.updateMatrix()
                place(passagesOfRows[Number(r<detail)],tint)
                if(mirrored)reflect(passagesOfRows[0],tint)
                transform.position.set(x,0,z)
              }
              if(r<(part.tree?range:detail)){
                transform.scale.setScalar(1)
                transform.updateMatrix()
                const kits=passagePlants.get(part.garden)
                place(kits[Number(r<(low?36:54)*Math.min(zoom,1.5))])
                if(mirrored)reflect(kits[0])
              }
            }
            if(!customRoof){
              const rolls=showRolls(lot,p,r,low,zoom)
              if(roof.plates){
                const [c,s]=facing(lot)
                for(const plate of roof.plates){
                  transform.position.set(x+c*plate.x+s*plate.z,plate.eave,z-s*plate.x+c*plate.z)
                  transform.rotation.y=yawOf(lot,plate.side)
                  cover(plate,r<detail,mirrored,rolls,p,r,zoom,roof.rowStyle)
                }
              }else{
                transform.position.y=roof.eave
                cover(roof,r<detail,mirrored,rolls,p,r,zoom)
              }
            }
          }
          if(type<0&&Math.hypot(r,p.y-2)<(low?18:35)){
            transform.position.y=0
            transform.scale.setScalar(Math.min(.94,grove.at(lot).width*1.32))
            transform.updateMatrix()
            place(yards.collar)
          }
          footingY=null
          if(lot.service){
            const item=lot.service
            const distance=Math.hypot(item.x-p.x,item.z-p.z,p.y-1.37)/Math.min(zoom,1.6)
            if(distance<(low?74:122)){
              transform.rotation.y=yawOf(item)
              transform.scale.setScalar(1)
              transform.position.set(item.x,0,item.z)
              transform.updateMatrix()
              place(yards.service[item.k][distance<(low?22:38)?0:1])
              transform.rotation.y=yawOf(lot)
            }
          }
          if(yard){
            const outline=r>=(low?132:208)*Math.min(zoom,1.4)
            transform.scale.setScalar(1)
            for(const item of yard){
              if(item.kind==='innerPier'||item.kind==='stem'||item.kind==='seedbed')continue
              if(item.kind==='croft'){
                const distance=Math.hypot(item.x-p.x,item.z-p.z,p.y-2)/Math.min(zoom,1.5)
                if(distance<(low?69:121)){
                  transform.scale.setScalar(1)
                  transform.position.set(item.x,0,item.z)
                  transform.updateMatrix()
                  place(yards.croft[item.k][distance<(low?21:36)?0:1])
                }
                continue
              }
              if(item.kind==='innerHall'){
                const near=Math.hypot(item.x-p.x,item.z-p.z,p.y-2)<(low?26:44)*Math.min(zoom,1.6)
                transform.rotation.y=yawOf(item)
                transform.scale.setScalar(1)
                transform.position.set(item.x,0,item.z)
                transform.updateMatrix()
                place(yards.innerHall[item.k][near?0:1])
                transform.rotation.y=yawOf(lot)
                continue
              }
              if(item.kind==='jamb'||(outline&&item.kind!=='portal'&&item.kind!=='return'))continue
              const distance=Math.hypot(item.x-p.x,item.z-p.z,p.y-2)/Math.min(zoom,1.6)
              let key=item.kind
              if(key==='return'){
                transform.rotation.y=yawOf(lot,item.turn??1)
                transform.scale.set(item.length/9,.918,1)
                transform.position.set(item.x,0,item.z)
                transform.updateMatrix()
                const simple=item.rear?distance>(low?63:104):outline
                const solid=item.solid&&item.wallType===12
                const model=simple?returns[item.wallType-12]:solid?plain:(distance<detail?close:distant)[item.wallType]
                place(model,tint)
                if(!simple&&item.wallType===12&&distance<detail)
                  dressWall(distance,low,transform,place,tint,false,solid)
                transform.rotation.y=yawOf(lot)
                transform.scale.setScalar(1)
                continue
              }
              if(item.rear){
                if(distance>(low?66:108))continue
                const near=distance<(low?21:34)
                transform.rotation.y=yawOf(lot,item.turn)
                transform.scale.setScalar(1)
                transform.position.set(item.x,0,item.z)
                transform.updateMatrix()
                place(sheds[key][near?0:1],tint)
                if(near){
                  if(key==='pots'){
                    transform.translateZ(.216)
                    transform.updateMatrix()
                  }
                  const partial=key==='fuel'&&((item.edgeOrigin?.key??item.northOrigin?.key??addressKey(item.x,item.z))&1)
                  place(yards[partial?'kindling':contents[key]])
                }
                transform.rotation.y=yawOf(lot)
                continue
              }
              if(key==='portal'&&outline){
                transform.position.set(item.x,0,item.z)
                transform.updateMatrix()
                place(gates[item.variant],tint)
                continue
              }
              if(key==='portal')key=(distance<(low?24:37)?'near':'far')+item.variant
              else if(distance>(key==='path'?(low?55:89):(low?30:51)))continue
              if(!yards[key])continue
              transform.scale.z=item.length?item.length/15.84:1
              const footing=key==='rack'||key==='woodpile'||key==='basin'||key==='garden'
              transform.position.set(item.x,footing?-.034:0,item.z)
              transform.updateMatrix()
              place(yards[key])
            }
          }
          if(roof?.rowStyle!==undefined&&r<(low?31:48)*Math.min(zoom,1.52))
            dressEdges(lot,forms[type],transform,place)
          if(lot.strand&&r<(low?54:88)*Math.min(zoom,1.5))
            lightLine(lot.strand,low,r,zoom,transform,place)
          const paper=!workshop&&lot.stoops?.[0]?.parasol
          if(paper&&r<(low?52:87)*Math.min(zoom,1.5)){
            transform.position.set(paper.x,0,paper.z)
            transform.rotation.y=yawOf(lot)
            transform.scale.setScalar(1)
            transform.updateMatrix()
            place(paperCovers[Number(r<(low?21:36)*Math.min(zoom,1.5))])
          }
          if(!workshop&&lot.curb)dressGoods(lot.curb,p,low,zoom,transform,place,cold)
          if(!workshop&&lot.stoops){
            const row=roof?.rowStyle!==undefined
            if(row&&lot.stoops[0]?.id===2)flowerStalls=true
            dressStoops(lot.stoops,p,low,zoom,transform,place,tint,row,cold,lot.workFront)
          }
          if(stand?.detached){
            const dist=Math.hypot(stand.x-p.x,stand.z-p.z,p.y-1.5)/Math.min(zoom,1.6)
            if(dist<(low?48:82)){
              transform.rotation.y=yawOf(stand)
              dressStand(stand,dist,trade)
            }
            continue
          }
          if(!shopTypes.has(type)||r>=detail)continue
          const [w,d]=forms[type]
          const [style,,kind]=shops.wares[trade]
          const distance=Math.hypot(r,p.y-2)/Math.min(zoom,1.6)
          if(distance>(low?48:82))continue
          if(stand){
            const dist=Math.hypot(stand.x-p.x,stand.z-p.z,p.y-1.5)/Math.min(zoom,1.6)
            dressStand(stand,dist,trade)
          }
          if(shop)continue
          footingY=groundY
          const [c,s]=facing(lot)
          transform.position.set(x+s*d/2,0,z+c*d/2)
          const row=!rowShop&&rowAt(lot)
          if(row){
            transform.scale.setScalar(1)
            transform.updateMatrix()
            place(row,tint)
          }
          transform.scale.set(w/10,1,1)
          transform.updateMatrix()
          place(shops.flags.get(trade))
          if(distance<(low?23:40))place(rowShop?.frame??(style==='inn'&&inCourt(lot)?shops.courtFrame:shops.frames.get(style)))
          if(distance<(low?16:30)){
            place(rowShop?.goods??shops.goods.get(kind))
            const floors=forms[type][2]
            const service=yardShop(lot)
            const stock=floors>1?(service?shops.supply:shops.lower):(service?shops.passing:shops.benches)
            place(rowShop?.stock??stock.get(style))
            for(let floor=1;floor<floors;floor++){
              transform.position.y=shopRise*floor
              transform.updateMatrix()
              place(shops.upper.get(style))
            }
          }
          const plan=lintelPlan(lot)
          transform.position.set(x+s*(d/2+plan.reach),plan.y,z+c*(d/2+plan.reach))
          transform.scale.x=plan.scale
          transform.updateMatrix()
          const age=.8+plan.tone*.043
          timberTint.setRGB(age,.86+age*.14,1.24-age*.28)
          place(lintels.heads[plan.id],timberTint)
          place(shops.labels.get(trade))
          if(distance<(low?26:46)){
            const offset=plan.side*w*sampleOffset
            transform.scale.x=w/10
            transform.position.x+=offset*c
            transform.position.z-=offset*s
            transform.updateMatrix()
            place(lintels.samples.get(plan.sample))
          }
          footingY=null
        }
      }
    shore(p,view,low,zoom,grove,transform,place,reflect,shadows)
    field.soil.flush()
    packed?.flush()
    for(const mesh of all){
      const visible=mesh.count>0
      if(mesh.visible!==visible)mesh.visible=visible
      if(!visible)continue
      nonempty.push(mesh)
      if(mesh.parent)publishAppended(mesh)
    }
  }
  function visibleCount(prefix){
    let n=0
    for(const m of all)if(m.visible&&m.name.startsWith(prefix))n++
    return n
  }
  return {update,pages,year,details,terraces,shopDetails,courtDetails,neighborhoods,contacts:pages.contacts,interior:shopInteriors(fitted,rangeAt,!!rowBlender,workshops?.at),at:pages.at,moored:pages.moored,field,visibleCount,packed,preparation:prep.stats}
}
