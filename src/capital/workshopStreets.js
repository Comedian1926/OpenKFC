// A street owns both the fitted roof meshes and their projections into
// the lane. If a file fails to load, the original street remains playable.
import {MeshStandardMaterial} from 'three'
import {readBuildings} from '../architecture/buildingArchive.js'
import {expand} from '../loading/archive.js'
import {SurfaceLoader} from '../loading/surfaceLoader.js'
import {workshopSoil} from '../lighting/workshopSoil.js'
import {wardStreetPlans} from './wardStreetPlans.js'

const slots=Object.fromEntries(['wash','timber','iron','linen','room','fired','stucco','glaze','lamp','leaf'].map(name=>[name,{name}]))
const address=(x,z)=>x*2000000+z
const tuple=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite)
function validRange(a,n){
  return tuple(a,2)&&a.every(i=>i%3===0)&&a[0]>=0&&a[1]>0&&a[0]+a[1]<=n
}

const validBoxes=boxes=>Array.isArray(boxes)&&boxes.length&&
  boxes.every(b=>tuple(b,6)&&b[0]<b[1]&&b[2]<b[3]&&b[4]<b[5])
function validShelter(grid){
  if(!grid)return false
  const {x,z,w,d,heights}=grid
  return [x,z,w,d].every(Number.isSafeInteger)&&w>0&&d>0&&w<=40&&d<=40&&
    Array.isArray(heights)&&heights.length===w*d&&heights.every(h=>Number.isInteger(h)&&h>=0&&h<256)
}
function validGallery({boxes,floor,ceiling,outline}){
  return Number.isFinite(floor)&&Number.isFinite(ceiling)&&floor>0&&ceiling>floor+1.87&&ceiling<outline[6]&&
    boxes.some(b=>b[5]===floor)&&boxes.some(b=>b[4]===ceiling)
}
function planFor(group,area,key){
  const tile=group?.children.find(p=>p.material===slots.fired)
  const spec=tile?.userData.workshop
  if(!spec||spec.models?.workshop!==area||spec.models.roof!==key+'-roof'||spec.models.house!==key+'-yard'||
      ![spec.x,spec.z,spec.side,spec.style,spec.mass,spec.bay].every(Number.isSafeInteger)||
      ![2,5].includes(spec.type)||spec.group!=='terrace'||!tile.userData.cover||!tile.userData.crest||
      !validShelter(spec.shelter)||!tuple(spec.outline,8)||!spec.ridges?.length||
      !spec.ridges.every(r=>tuple(r,4)&&(r[0]===0||r[0]===1)&&r[1]<r[2])||
      (spec.ridges.length===2?!tuple(spec.wing,6):spec.ridges.length!==1||spec.wing!==undefined)||
      !validBoxes(spec.boxes)||
      ((spec.floor!==undefined||spec.ceiling!==undefined)&&!validGallery(spec)))
    throw Error('Invalid workshop plan '+key)
  return spec
}

function checkGeometry(group,key){
  for(const {geometry:g,userData:{cover,crest}} of group.children){
    const n=g.attributes.position.count,far=g.userData.farIndex
    if(!n||!['normal','color','uv'].every(a=>g.attributes[a]?.count===n)||
        ![g.index,...(far?[far]:[])].every(a=>a?.count&&a.count%3===0&&a.array.every(i=>i<n))||
        cover&&!validRange(cover,g.index.count)||crest&&(!far||!validRange(crest,far.count)||!crest[0]||crest[0]+crest[1]!==far.count))
      throw Error('Invalid workshop mesh '+key)
  }
}

export async function readWorkshop(area,data){
  const archive=await readBuildings(data)
  const {houses,courts:yards}=wardStreetPlans[area]??{}
  if(archive.size!==houses+yards)throw Error('Incomplete workshop street '+area)
  // Validate the whole street before replacing its walls and terrain
  // contacts. A second renderer can ask for its own unsplit index runs.
  const plans=new Map(),courts=new Map()
  for(let i=1;i<=houses;i++){
    const key=area+'/'+String(i).padStart(2,'0')
    const model=archive.get(key,slots)
    const spec=planFor(model,area,key)
    checkGeometry(model,key)
    plans.set(spec,{key,model})
  }
  for(let i=1;i<=yards;i++){
    const key=area+'/court-'+i
    const model=archive.get(key,slots),info=model?.children[0]?.userData.court
    if(info?.area!==area||![info.x,info.z,info.c,info.s].every(Number.isFinite)||
        Math.abs(Math.hypot(info.c,info.s)-1)>.00001||!validBoxes(info.boxes)||
        info.shelter!==undefined&&!validShelter(info.shelter))throw Error('Invalid yard '+key)
    checkGeometry(model,key)
    courts.set(info,{key,model})
  }
  return {plans,courts,get(spec,art){
    const item=plans.get(spec)??courts.get(spec)
    if(!item.model)return archive.get(item.key,art)
    const group=item.model
    item.model=null
    for(const part of group.children){
      part.material=art[part.material.name]
      part.name=part.material.name
    }
    return group
  }}
}

export function workshopIndex(streets){
  const byAddress=new Map(),sources=new Map()
  for(const street of streets)if(street)for(const spec of street.plans.keys()){
    const id=address(spec.x,spec.z)
    if(byAddress.has(id))throw Error('Duplicate workshop '+spec.name)
    byAddress.set(id,spec)
    sources.set(spec,street)
  }
  if(!sources.size)return
  function sky(type,side,x,z){
    if(type!==2&&type!==5)return
    const p=byAddress.get(address(Math.round(x*100),Math.round(z*100)))
    if(p&&p.type===type&&p.side===side)return p
  }
  function at(lot){
    if(lot.group!=='terrace'||lot.annexes||lot.trade||lot.roof?.rowStyle===undefined)return
    const p=sky(lot.type,lot.side,lot.x,lot.z)
    if(p&&p.style===lot.roof.rowStyle&&p.mass===lot.roof.mass&&p.bay===lot.courtBay)return p
  }
  const sites=[...sources.keys()],courts=[]
  for(const street of streets)if(street)for(const site of street.courts.keys()){
    sources.set(site,street)
    courts.push(site)
  }
  return {at,sky,sites,courts,soil:workshopSoil(courts),
    get:(spec,art)=>sources.get(spec).get(spec,art)}
}

export async function loadWorkshops(){
  const files={
    paper:new URL('./ward-blender/paper.bin',import.meta.url),
    pottery:new URL('./ward-blender/pottery.bin',import.meta.url),
    wright:new URL('./ward-blender/wright.bin',import.meta.url),
    grain:new URL('./ward-blender/grain.bin',import.meta.url),
    lantern:new URL('./ward-blender/lantern.bin',import.meta.url),
    herbs:new URL('./ward-blender/herbs.bin',import.meta.url),
    grove:new URL('./ward-blender/grove.bin',import.meta.url),
    keel:new URL('./ward-blender/keel.bin',import.meta.url),
    tea:new URL('./ward-blender/tea.bin',import.meta.url),
    catch:new URL('./ward-blender/catch.bin',import.meta.url),
    bing:new URL('./ward-blender/bing.bin',import.meta.url),
    feast:new URL('./ward-blender/feast.bin',import.meta.url)
  }
  const streets=await Promise.all(Object.entries(files).map(async([area,url])=>{
    try{
      const response=await fetch(url)
      if(!response.ok)throw Error('HTTP '+response.status)
      return await readWorkshop(area,await expand(response))
    }catch(e){console.warn('Using original fronts in '+area,e)}
  }))
  return workshopIndex(streets)
}

// Per-roof variation in linear light on top of the individual firing
// colours in the geometry. Each cell includes the pitch and ridge ends.
export function workshopClay(){
  let map=null
  if(typeof document!=='undefined'){
    map=new SurfaceLoader().load(new URL('../surfaces/ward-clay.webp',import.meta.url).href)
    map.anisotropy=4
  }
  return new MeshStandardMaterial({name:'作坊·烟青瓦',vertexColors:true,map,roughness:.91,bumpMap:map,bumpScale:.0026})
}
