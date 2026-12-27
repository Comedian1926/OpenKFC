import {eastRegalia} from './eastRegalia.js'
import {imperialWings} from './imperialWings.js'
import {royalCourtDress} from './royalCourtDress.js'
import {riverGateHorizon} from './riverHorizon.js'
import {gateHorizon} from './gateHorizon.js'
import {privyGarden} from './privyGarden.js'
import {throneJoinery} from './throneJoinery.js'
import {royalSkyline} from './royalSkyline.js'
import {buildWestGallery} from './westGallery.js'
import {buildEastGrove} from './eastGrove.js'
import {buildEastPalace} from './eastPalace.js'
import {buildXuandeCrown} from './xuandeCrown.js'
import {vermilionLights} from './vermilionRooms.js'
import {shopDaylight} from './shopBacks.js'
import {processionalStreet} from './procession.js'
import {halls as palaceHalls,processionalLights} from './courtPlan.js'
import {lakeWillows} from './lakeFringe.js'
import {buildJinming} from './jinming.js'
import {bankTrees} from './jinmingPlan.js'
import {moatWater} from './moat.js'
import {rampartStone} from './masonry.js'
import {dressYards} from './livedYards.js'
import {buildPostRoad} from './postRoad.js'
import {buildHouseholds} from './households.js'
import {buildPrecinctCourts} from './precinctCourts.js'
import {buildBarbicans} from './barbicans.js'
import {buildForecourt} from './forecourt.js'
import {islandRails} from './lakeCourt.js'
import {towerContacts} from '../architecture/towerStair.js'
import {publicPlan,publicContacts,linePublic} from '../architecture/publicHall.js'
import {shopContacts,shopRoom} from './shopRoom.js'
import {linePanlou,panlouContacts} from '../architecture/panlou.js'
import {shangqing} from './shangqing.js'
import {academyQuarter,academyTree} from './taixue.js'
import {daisRails} from './daisRails.js'
import {washCourt} from './washCourt.js'
import {bendSeats} from './bendSeats.js'
import {bendScholar} from './streetScholars.js'
import {courtRelief} from './courtRelief.js'
import {gateLeaves} from './gateLeaves.js'
import {courtVessels} from './courtVessels.js'
import {courtMaterials} from './courtMaterials.js'
import {canalMaterials} from '../architecture/canalMaterials.js'
import {canalBridge} from './canalBridges.js'
import {fixedLayout,distanceGate,deferHiddenTransforms} from './fixedLayout.js'
import {buildingKey} from '../architecture.js'
import {buildNow} from '../loading/schedule.js'
import {courtLamps} from '../lighting/courtOpenings.js'
import {datum} from './relief.js'
import {belts} from './bankPlan.js'
import {packBlocks} from './blockBatches.js'
import {buildPalace} from './palace.js'
import {halls} from './courtPlan.js'
import {roofLevels} from '../quality.js'
import {bayType} from './wares.js'
import {streetLot,frontageFor} from './neighbourhoods.js'
import * as T from 'three'
import {bake,box,place,rng} from '../craft.js'
import {pagoda} from '../architecture/outerWards.js'
import {axis,courtOffset} from './scale.js'
import {crossings,surveyHoles,surveyCircuit,circuit,palace,parcelHoles as holes,roads,contains,distance,walls,lake,portals,surveyPalace,surveyWalls,surveyRoads} from './plan.js'
import {ramparts} from './walls.js'
import {plains} from './terrain.js'

const {PI}=Math
// Use one reservation list for the civic cores and the subsidiary ranges.
// Width and depth are local to the front. Side turns are quarter-turns.
const civic=[
  ['延福宫',-43,-253,24,13,2],['艮岳',64,-251,14,10,2],
  ['开宝寺',174,-193,23,13,2],['繁塔',161,179,19,12,1],
  ['太学',-161,71,21,12,2],['潘楼',69,-131,17,11,3],
  ['广盈仓',162,85,21,12,2],['殿前司',-104,-134,19,11,2],
  ['金明池',lake.x,lake.z,14,11,2],['琼林苑',lake.x+4,53,20,12,2,2]
]
const towers=[['开宝寺铁塔',174,-222,13,1.12,.8],['繁塔',161,155,9,1.03,1.03]]
const edges=holes.flatMap(loop=>loop.map((p,i)=>[...p,...loop[(i+1)%loop.length]]))
const spans=wallList=>wallList.map(w=>[w.x,w.z,...w.point(w.len)])
const layout={boundary:palace,streets:roads,lines:spans(walls),gates:portals}
const survey={water:surveyHoles,banks:surveyHoles.flatMap(loop=>loop.map((p,i)=>[...p,...loop[(i+1)%loop.length]])),boundary:surveyPalace,streets:surveyRoads,lines:spans(surveyWalls),gates:surveyWalls.flatMap(w=>w.portals)}
function free(x,z,r,{boundary,streets,lines,gates,water=holes,banks=edges}=layout){
  return (Math.abs(x)>139||z< -111||z>115)&&contains(surveyCircuit,x,z)
    &&!contains(boundary,x,z)&&!water.some(p=>contains(p,x,z))
    &&lines.every(l=>distance(x,z,l)>r+6)
    &&streets.every(l=>distance(x,z,l)>r+l[4]/2)
    &&banks.every(l=>distance(x,z,l)>r+2)
    &&gates.every(g=>Math.hypot(x-g.x,z-g.z)>r+12)
    &&!(x>121&&x<188&&z< -164&&z> -185)
    &&!(x>115&&x<195&&z< -176&&z> -245)
    &&!(Math.abs(x-161)<29&&Math.abs(z-164)<33)
    &&!(Math.abs(x)<87&&z< -222&&z> -279)
}
export function blocks(){
  const list=[],rand=rng(24018)
  for(const [name,x,z,w,d,f,side=0,h=0] of civic)list.push({name,x,z,w,d,f,side,h})
  for(const s of [-1,1]){
    for(const z of [-246,-263])list.push({name:'',x:-43+s*20,z,w:12,d:7,f:1,side:-s,seed:(s>0?2:0)+(z===-263?1:0)})
    for(const z of [143,166,188])list.push({name:'',x:s*16,z,w:14,d:10,f:z===166?3:2,side:-s,shop:true})
    for(const z of [-215,-195])list.push({name:'',x:174+s*17,z,w:12,d:6,f:1,side:-s,seed:(s>0?2:0)+(z===-215?1:0)})
  }
  const reserved=list.map(({x,z,w,d,side})=>[x,z,...(side%2?[d,w]:[w,d])])
  // Irregular gaps leave courtyard trees, small squares and connected alleys.
  for(let j=0;j<42;j++)for(let i=0;i<43;i++){
    const x=-283+i*13.55+Math.sin(j*.72)*2+rand()*1.9
    const z=-361+j*14.1+Math.sin(i*.37)*1.6+rand()*2.1
    const depot=x>127&&x<237&&z>34&&z<150
    const side=depot?0:Math.floor(rand()*4)
    const w=depot?13:rand()<.52?11:9,d=depot?10:rand()<.5?9:7
    const f=depot?1:rand()<(z< -250?.22:.37)?2:1
    const seed=Math.floor(rand()*3)
    if(!free(x,z,Math.hypot(w,d)*.5,survey)||rand()<.065)continue
    const [a,b]=side%2?[d,w]:[w,d]
    if(reserved.some(([p,q,c,e])=>Math.abs(p-x)<(a+c)/2+2.4&&Math.abs(q-z)<(b+e)/2+2.4))continue
    reserved.push([x,z,a,b])
    list.push({x,z,w,d,f,seed,side,depot})
  }
  // Infill the irregular ends of blocks with low workshops. Keep the
  // axial routes, gate courts, waterfront and both tower precincts open.
  for(let j=0;j<33;j++)for(let i=0;i<31;i++){
    const x=-284+18.65*i+rand()*3,z=-355+j*18.4+rand()*3
    const side=Math.floor(rand()*4),w=8,d=6
    if(!free(x,z,4.9,survey))continue
    const [a,b]=side%2?[d,w]:[w,d]
    if(reserved.some(([p,q,c,e])=>Math.abs(p-x)<(a+c)/2+2.65&&Math.abs(q-z)<(b+e)/2+2.65))continue
    reserved.push([x,z,a,b])
    list.push({x,z,w,d,side,seed:i%3,f:1})
  }
  // Leave the Pan Tower court free. One short row addresses the street
  // south of the old Cao gate approach, tucked inside the existing corner.
  // Preserve the façade commission ID even when a whole row moves.
  const parcels=list.map(lot=>{
    const b=streetLot(lot,surveyRoads)
    // Keep both reservations in the original scatter, but build one
    // purpose-designed residence instead of streaming two generic houses.
    if(b.name===undefined&&b.x> -233&&b.x< -204&&b.z>24&&b.z<47)return {...b,type:'deng'}
    if(b.name==='潘楼')return {...b,x:82,z:-132}
    if(b.name===undefined&&Math.abs(b.x)<12&&b.z< -278)
      return {...b,x:22*Math.sign(b.x),z:b.z+147,addressId:frontageFor(b).id}
    if(b.name!==undefined||b.z> -110||b.z< -200)return b
    const moves={
      '-64,-191':[-85,-191,1],'-91,-192':[-119,-164],'-104,-192':[-107,-192],'-117,-193':[-119,-193],
      '-66,-178':[-85,-178,1],'-93,-179':[-96,-178],
      '-67,-164':[-85,-164,1],'-93,-163':[-96.5,-164],
      '-67,-136':[-85,-136,1],'-66,-121':[-85,-121,1],'-93,-121':[-96,-121],
      '72,-192':[82,-192],'71,-178':[82,-178],'68,-163':[119,-164]
    }
    const moved=moves[[Math.round(b.x),Math.round(b.z)].join(',')]
    if(!moved)return b
    const [x,z,side=b.side]=moved
    return {...b,x,z,side,addressId:frontageFor(b).id}
  })
  for(const [x,z,side,seed] of [[107,-124,0,1],[119,-124,0,0],[119,-136,0,2]])
    parcels.push({x,z,side,seed,w:9,d:7,f:seed===0?2:1,street:true})
  return [...halls.map(h=>({...h})),...parcels]
}

export function residentialPlans(lots){
  return lots.filter(lot=>!lot.type&&lot.name===undefined).map(lot=>{
    const {x,z,w,d,h=0,side,f,seed}=lot,plot=frontageFor(lot)
    const key=buildingKey({w,d,floors:f,kind:'house',seed,residential:true,plot,arcade:bayType(plot.trade)})
    return [key,x,h,z,side*PI/2]
  })
}

export function buildCapital(context){return buildNow(capitalRecipe(context))}

export function* capitalRecipe(context){
  const {scene,kit,architecture,market,plants,structures,obstacle,solid,low}=context
  const root=new T.Group(),homes=new T.Group(),props=new T.Group(),trees=new T.Group()
  const rand=rng(33871),start=structures.length
  yield '城垣与津渡'
  const lots=context.archive?.lots??blocks()
  const court=courtMaterials(architecture.materials,kit)
  const gateRooms=new T.Group()
  gateRooms.name='内外城值舍'
  const xuande=context.archive?.landmarks?.place('xuande',scene,obstacle,0,0,axis.宣德门)
  ramparts({...context,root,court,gateRooms,xuande})
  const updateGates=distanceGate(gateRooms.children.map(mesh=>({
    mesh,bounds:new T.Box3().setFromObject(mesh),radius:low?270:435
  })),5)
  scene.add(gateRooms)
  deferHiddenTransforms(gateRooms)
  gateLeaves(props,architecture.materials,solid,low)
  const addGateLights=context.fixtures?.collect(solid,root,props)
  buildBarbicans(root,props,architecture.materials,kit.brick,solid)
  addGateLights?.()
  moatWater(scene,root,{...architecture.materials,masonry:rampartStone(kit.brick,true,'城濠·护岸')})
  // Furniture is only visible through a few doorways at eye level.
  // Keep the rooms separate from the citywide reflection/shadow batches.
  const furnishings=new T.Group()
  yield '宫城殿宇'
  const state=palaceHalls.find(h=>h.type==='state')
  const daqing=context.archive?.landmarks?.place('daqing',scene,obstacle,state.x,0,state.z)
  buildPalace({...context,root,court,props:furnishings,daqing})
  for(const [x,z,height,size] of processionalLights)
    context.fixtures?.lamp(x,z+courtOffset,height,size)
  const addCourtLights=context.fixtures?.collect(solid,root,props)
  buildForecourt(root,props,court.library,obstacle)
  buildEastPalace(root,props,court.library,obstacle,low)
  const updateEastGrove=buildEastGrove(scene,court,obstacle,low)
  const updateWestGallery=buildWestGallery(scene,court,obstacle,low)
  const throne=throneJoinery(scene,court,low,solid)
  const innerCourts=privyGarden(scene,court,low,solid)
  const regalia=eastRegalia(scene,court,low,solid)
  const gateWings=imperialWings(scene,court,low,solid)
  const ceremonial=royalCourtDress(scene,court,low,solid)
  const royalAxis=royalSkyline(scene,court,low,solid,xuande,daqing)
  buildXuandeCrown(root,props,court.library,obstacle,low,xuande)
  buildPrecinctCourts(root,props,architecture.materials,obstacle)
  const updateHouseholds=buildHouseholds(scene,root,props,architecture.materials,obstacle,context.yardGates)
  if(context.fixtures)courtLamps(context.fixtures,datum,innerCourts,regalia)
  addCourtLights?.()
  courtVessels(props,court.library,obstacle,low)
  courtRelief(props,court.library)
  daisRails(props,court.library,obstacle,low)
  const rooms=furnishings.children.map(o=>{
    o.traverse(mesh=>mesh.layers.set(1))
    return {mesh:o,radius:o.userData.passage?(low?46:70):low?16:24,bounds:new T.Box3().setFromObject(o)}
  })
  furnishings.name='禁中陈设'
  scene.add(furnishings)
  deferHiddenTransforms(furnishings)
  yield '外城里坊'
  const addWardRoofs=context.fixtures?.collect(solid)
  for(const {name,x,z,w,d,f,side,h=0,seed=0,shop,depot,street,type,addressId} of lots){
    if(type)continue
    yield
    const house=name===undefined
    const turn=!!(side%2),[width,depth]=turn?[d,w]:[w,d]
    const kind=house?'house':shop?'shop':'hall'
    const frontage=house||shop?frontageFor({x,z,w,d,f,side,seed,shop,street,depot,addressId}):null
    const room=shop&&shopRoom(frontage)
    const customCrown=name==='金明池'&&context.archive?.landmarks?.place('jinming',scene,obstacle,x,h,z)
    const obj=architecture.building({w,d,floors:f,kind,sign:name,seed,customCrown,residential:house,plot:frontage,arcade:room?'shop-backed':frontage&&bayType(frontage.trade)})
    const hall=publicPlan(name,kind,w,d,f,seed)
    if(hall)linePublic(obj,architecture.materials,hall,side===2?-1:1,turn?side:0)
    if(name==='潘楼')linePanlou(obj,architecture.materials)
    place(house?homes:root,obj,x,h,z,side*PI/2)
    structures.push({x,z,w:width,d:depth,floors:f,kind,sign:name||'',ward:true,frontage})
    const shrink=.885**(f-1),over=(shop?.91:1.46)+(f>1?.455:0)
    const roof=frontage?.design.profile??{eave:f*4-.15+h,hw:w*shrink/2+over,hd:d*shrink/2+over,
      rise:Math.min(4.49,d*shrink*(shop?.24:.292)),hip:shop?.49:.72}
    if(hall)publicContacts(hall,x,z,customCrown?null:{...roof,side:turn},obstacle,side===2?-1:1,turn?side:0)
    else if(name==='潘楼')panlouContacts(x,z,roof,obstacle)
    else if(room)shopContacts(frontage,{...roof,side:turn},obstacle)
    else obstacle(x,z,width,depth,roof.eave+roof.rise,0,{...roof,side:turn})
    if(room&&context.fixtures){
      shopDaylight(context.fixtures,frontage,room)
      if(frontage.ward==='朱雀门外')vermilionLights(context.fixtures,frontage)
    }
    if(depot){
      for(let i=-1;i<=1;i++)box(props,kit.plank,x+3*i,.63,z+d/2+.64,1.57,1.26,1.18)
      obstacle(x,z+d/2+.64,7.6,1.19,1.26)
    }
    if(shop){
      const a=Math.sign(x)
      // Keep the lantern pair and the noodle rack readable from the street.
      const craft=frontage.design.type
      // Offset itinerant vendors beside the main door and clear the bridge path.
      const stallZ=z+(craft==='tea'?-3.74:craft==='noodles'?4.98:-a*Math.sign(frontage.design.shift)*4.28)
      const goods=craft==='tea'||craft==='noodles'?1:(f+(a>0?2:0))%5
      place(props,market.stall(goods,side+f),a*9,0,stallZ,-a*PI/2)
      obstacle(a*9,stallZ,2.1,3.3,2.9)
    }
  }
  for(const [name,x,z,n,scale,vertical] of towers){
    if(!context.archive?.landmarks?.place(n===13?'iron':'fan',scene,obstacle,x,0,z)){
      const tower=place(root,pagoda(architecture.materials,n,true),x,0,z)
      tower.scale.set(scale,vertical,scale)
      const h=new T.Box3().setFromObject(tower).max.y
      towerContacts(n,x,z,scale,h,obstacle,vertical)
    }
    structures.push({x,z,w:13,d:13,floors:n,kind:'pagoda',sign:name,ward:true})
  }
  // Preserve the deterministic tree sequence outside the replacement site.
  addWardRoofs?.()
  const treePlots=structures.concat(lots.filter(o=>o.type==='deng'))
  const occupied=(x,z)=>treePlots.some(l=>Math.abs(l.x-x)<l.w/2+1.34&&Math.abs(l.z-z)<l.d/2+1.34)
  function plant(x,z,size=1,kind='far'){
    if(kind==='far'&&x>-190&&x< -175&&z>57&&z<85)[x,z]=academyTree(x,z)
    // Move the existing tree beside the storehouse, clear of its loading
    // axis. Keep the seed, size, collider and all later plantings in sync.
    if(kind==='far'&&Math.hypot(x+50.09,z+298.69)<.01){
      x=-46.05
      z=-297.1
    }
    const seed=Math.floor(rand()*500)
    // Deng owns its courtyard planting. Consume the seed before skipping the plot.
    if(kind==='far'&&x> -232&&x< -201&&z>25&&z<47)return
    const shade=context.bendTrees&&kind==='far'&&bendScholar(x,z)
    if(shade)context.bendTrees.push({...shade,x,z})
    else{
      const tree=place(trees,plants.tree(kind,seed),x,datum(x,z)-.07,z)
      tree.scale.multiplyScalar(size)
    }
    obstacle(x,z,.56*size,.56*size,4.8*size)
  }
  yield '郊野林木'
  for(let i=0;i<2140;i++){
    const x=rand()*620-310,z=rand()*640-385
    if(!free(x,z,.66)||occupied(x,z)||Math.hypot(145-x,-168-z)<7)continue
    plant(x,z,.79+rand()*.53)
  }
  for(const s of [-1,1]){
    for(const z of [-354,-282,-227,-138])plant(54*s,z+courtOffset,.97,z===-138?'ginkgo':'scholar')
    for(let j=0;j<7;j++)plant(...bankTrees[s<0?0:1][j],.92,j%3===0?'willow':'far')
    for(let i=0;i<9;i++)plant(9*s,235+i*14,.8+rand()*.6)
  }
  for(const [x,z] of [[-210,-740],[-195,-742],[-193,-727],[-213,-728],[114,-228],[70,-229],[73,-205],[104,-205],[-79,-632],[-156,-641]])plant(x,z+courtOffset,.79,'ginkgo')
  // Sample the legacy survey first so the new water boundary cannot
  // change the number of RNG calls in the remaining countryside.
  const paddock=[[-4242,29],[-4236,32],[-4229,29],[-4217,34],[-4233,39],[-4246,37]]
  const grove=[[-4186,30],[-4180,34],[-4174,27],[-4167,31],[-4162,35],[-4156,29]]
  for(let k=0;k<132;k++){
    const a=rand()*Math.PI*2,r=4180+rand()*522
    const x=r*Math.cos(a),z=r*Math.sin(a)-53
    if(contains(circuit,x,z))continue
    for(let j=0;j<6;j++){
      const p=x+rand()*23,q=z+rand()*18
      if(roads.some(l=>distance(p,q,l)<l[4]/2+3)||edges.some(l=>distance(p,q,l)<4)||holes.some(h=>contains(h,p,q))||occupied(p,q))continue
      const target=p> -4242&&p< -4210&&q>43&&q<74?paddock:
        p> -4200&&p< -4160&&q> -12&&q<18?grove:null
      const [u,v]=target?.pop()??[p,q]
      plant(u,v,.68+rand()*.96)
    }
  }
  // The old 3 m grid clipped both floors of the peak pavilion. Keep
  // the same number of planted trees and the RNG order of later streets.
  const peakGarden=[
    [[37.9,-247.4],[40.2,-252.6],[43.7,-247.8],[43.1,-258.7],[49.3,-251.6],[51.2,-257.2],[47.8,-262.6]],
    [[53.4,-265.1],[59.3,-267.2],[64.5,-264.5],[69.1,-268.6],[75.2,-264.3],[78.6,-257.1],[76.4,-249.8]]
  ]
  for(const s of [-1,1]){
    // Irregular groups of young willows on the river bends and in the gardens.
    for(const [x,z] of [[301,182],[333,181],[298,217],[348,219],[279,151],[290,174],
      [-190,-59],[-180,-23],[16,-279],[49,-276],[71,-279],[60,-294],[-38,118],[43,135]]){
      const a=x+s*2.47,b=z+s*1.25
      if(!occupied(a,b)&&!holes.some(p=>contains(p,a,b))&&roads.every(l=>distance(a,b,l)>l[4]/2+1.1))
        plant(a,b,.86+rand()*.32,s>0?'willow':'far')
    }
    for(const z of [168,176,222,230]){
      const x=316+s*9.5
      place(props,market.stall((z/2)%5,z),x,0,z,-s*PI/2)
      obstacle(x,z,2.26,3.3,3)
    }
    for(let i=0;i<7;i++){
      const [x,z]=peakGarden[s<0?0:1][i]
      plant(x,z,.78+rand()*.37,i===4?'ginkgo':'far')
    }
  }
  for(const [x,z] of lakeWillows)plant(x,z,.76+rand()*.46,'willow')
  if(context.bendTrees?.length){
    props.add(bendSeats(context.bendTrees,architecture.materials,obstacle))
    const north=context.bendTrees.find(t=>t.z<19)
    if(north)props.add(washCourt(north,architecture.materials,obstacle))
  }
  canalLanding(props,market,obstacle)
  for(const belt of belts)for(const t of belt.trees)obstacle(t.x,t.z,.51*t.scale,.51*t.scale,3.8*t.scale)
  yield '河岸与原野'
  dressYards(trees,props,plants,market,obstacle)
  const addRoadLights=context.fixtures?.collect(solid,root,props)
  processionalStreet(root,props,trees,architecture.materials,plants,solid)
  buildPostRoad(root,props,trees,architecture.materials,plants,solid)
  buildJinming(root,props,architecture.materials,solid)
  addRoadLights?.()
  plains(scene,root,kit,structures.slice(start),context.copse,low)
  islandRails(lake.x,lake.z,(x,z,w,d)=>obstacle(x,z,w,d,1.01))
  const bridgeFinishes=canalMaterials(architecture.materials)
  for(const site of crossings)canalBridge(root,bridgeFinishes,site,obstacle)
  shangqing({root,homes,trees,plants,materials:architecture.materials,structures,obstacle})
  academyQuarter({root,homes,trees,plants,materials:{...architecture.materials,brick:kit.brick},obstacle,structures})
  yield '整合街区'
  const pages=[],tileLevels=[]
  for(const [source,name,size,limit,reflect] of [[root,'三重城垣',89,435,true],[homes,'外城街坊',76,270,true],[trees,'四郊林野',92,260,false],[props,'仓廪与市集',55,112,false]]){
    yield
    const group=bake(source,size,source===root?context.archive?.palace:undefined)
    if(source===root)context.wallAssets?.attach?.(group)
    if(source===homes)context.archive?.cells?.attach(group,architecture.materials)
    group.name=name
    tileLevels.push(roofLevels(group,low))
    for(const o of group.children){
      // Palace paving samples the river mirror. Keep it in the main
      // camera only, before packBlocks groups geometry by layer.
      if(!reflect||o.material===kit.road||o.material.userData.courtStone)o.layers.set(1)
      const box=new T.Box3().setFromObject(o)
      // Each tile panel has a tight frustum sphere, but the entire original
      // pitch crosses the distance threshold as one, including hysteresis.
      const coverage=o.userData.roofCoverage
      if(coverage)box.min.fromArray(coverage),box.max.fromArray(coverage,3)
      if(o.material===kit.road||o.material.userData.courtStone)context.paving?.push(box)
      pages.push({mesh:o,box,limit})
    }
    fixedLayout(group)
    scene.add(group)
  }
  context.horizon?.pages(pages,[...gateHorizon(pages,court.library,solid,innerCourts,royalAxis,regalia),
    ...riverGateHorizon(pages,gateRooms,solid)])
  packBlocks(pages,!!context.multiDraw)
  const updatePages=pageVisibility(pages,low)
  const updateRooms=distanceGate(rooms.filter(r=>!r.mesh.userData.loft),3)
  const updateLofts=distanceGate(rooms.filter(r=>r.mesh.userData.loft),3)
  return (p,zoom,camera)=>{
    royalAxis.cull(p,zoom,camera)
    throne.cull(p,zoom,camera)
    innerCourts.cull(p,zoom,camera)
    regalia.cull(p,zoom,camera)
    gateWings.cull(p,zoom,camera)
    ceremonial.cull(p,zoom,camera)
    updateHouseholds(p,zoom)
    updateEastGrove(p,zoom)
    updateWestGallery(p,zoom)
    updateGates(p,Math.min(1.75,zoom))
    updateLofts(p,Math.min(1.75,zoom))
    updateRooms(p,Math.min(1.75,zoom),p.y<10?0:-Infinity)
    for(const update of tileLevels)update(p,zoom)
    updatePages(p,zoom)
  }
}

// Keep the baked limits and coverage boxes together. Reuse a stationary
// distance decision even when the frustum turns. The renderer still culls
// the resulting meshes against the current camera and shadow frusta.
export function pageVisibility(pages,low){
  const update=distanceGate(pages.map(({mesh,box,limit})=>({
    mesh,bounds:box,radius:limit*(low?.83:1)
  })),14,true)
  let x,y,z,scale
  return (p,zoom)=>{
    const next=Math.min(1.5,zoom)
    if(x===p.x&&y===p.y&&z===p.z&&scale===next)return
    x=p.x;y=p.y;z=p.z;scale=next
    update(p,scale,Math.max(0,y-32)*3.38)
  }
}

export function canalLanding(props,market,obstacle){
  // North landing of the Five Zhang canal. Keep both the full 14 m
  // carriageway and the towpath between the stall and quay open.
  place(props,market.stall(1,3),-9.6,0,-297.8,PI/2)
  obstacle(-9.6,-297.8,2.1,3.3,2.9)
  place(props,market.cart(0),8.8,0,-296.8,-.17)
  obstacle(8.8,-296.8,1.77,2.63,1.31)
}
