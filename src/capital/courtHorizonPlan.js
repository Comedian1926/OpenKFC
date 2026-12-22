// Fixed addresses only. Do not add any of these to the streamed parcel generator.
import {districtCourts} from './districtCourts.js'
import {southFairLots} from './southFair.js'
import {eastWharfLots} from './eastWharf.js'
import {washeLots} from './washePlan.js'
import {rainbowWardCourts} from './rainbowWardPlan.js'
import {physicLots} from './physicPlan.js'
import {lectureLots} from './lecturePlan.js'
import {wardCourtLots} from './wardCourtPlan.js'
import {northWardLots} from './northWardPlan.js'
import {countryVillages} from './roadVillages.js'
import {westCourtLots} from './westCourtPlan.js'
import {ceremonyLots} from './ceremonyPlan.js'
import {eastPalaceLots,eastPalaceLinks,eastPalaceTurn} from './eastPalacePlan.js'
import {westGalleryCourts} from './westGalleryPlan.js'
import {courtOffset} from './scale.js'
import {datum} from './relief.js'
import {yawOf} from './bearing.js'

const palace=lots=>lots.map(l=>({...l,z:l.z+courtOffset}))
export const fixedCourts=[
  {id:'southFair',batch:39,lots:southFairLots},
  {id:'physic',batch:39,lots:physicLots,page:true},
  {id:'westCourt',batch:40,lots:palace(westCourtLots),page:true},
  {id:'village',batch:40,lots:countryVillages.flatMap(v=>v.lots),page:true},
  {id:'eastWharf',batch:40,lots:eastWharfLots},
  {id:'ward',batch:40,lots:wardCourtLots,page:true},
  {id:'washe',batch:41,lots:washeLots},
  {id:'lecture',batch:41,lots:lectureLots,page:true},
  {id:'ceremony',batch:41,lots:palace(ceremonyLots),page:true},
  {id:'north',batch:41,lots:northWardLots,page:true},
  {id:'rainbow',batch:41,lots:rainbowWardCourts.flatMap(c=>c.lots)},
  ...districtCourts,
  {id:'eastPalace',batch:44,page:true,lots:palace([...eastPalaceLots,
    ...eastPalaceLinks.map(l=>({...l,side:1,w:l.d,d:l.w,open:true})),{...eastPalaceTurn,open:true}])},
  {id:'westGallery',batch:49,lots:westGalleryCourts.flatMap(({items},court)=>
    items.filter(l=>l.kind!=='wall'&&l.kind!=='rank').map(l=>({...l,court,w:l.span,d:l.depth,open:l.kind!=='hall'})))}
]

// Match real roof contacts, including displaced and stacked ones. A level
// platform, loom or drying rack is not evidence for a pitched roof.
export const address=(x,z)=>Math.round(x*100)*2000000+Math.round(z*100)
export function roofSites(solid,start=0,courts=fixedCourts){
  const at=new Map(),byId=new Map(),near=new Map()
  const cell=(x,z)=>Math.floor(x/16)*2048+Math.floor(z/16)
  for(const group of courts)for(const lot of group.lots){
    const {x,z,id}=lot,yaw=lot.yaw??(lot.side==null?lot.dir===-1?Math.PI:0:yawOf(lot))
    const site={lot,group,id,x,z,yaw,c:Math.cos(yaw),s:Math.sin(yaw),roofs:[]}
    at.set(address(x,z),site)
    byId.set(id,site)
    const k=cell(x,z)
    if(!near.has(k))near.set(k,[])
    near.get(k).push(site)
  }
  function containing(x,z){
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const local=near.get(cell(x,z)+i*2048+j)
      if(local)for(const t of local){
        const u=x-t.x,v=z-t.z
        if(Math.abs(u*t.c-v*t.s)<t.lot.w/2&&Math.abs(u*t.s+v*t.c)<t.lot.d/2)return t
      }
    }
  }
  for(let i=start;i<solid.length;i++){
    const {roof:f,x,z,owner}=solid[i]
    if(!f||!(f.rise>0&&f.hw>0&&f.hd>0&&f.eave>0))continue
    const t=byId.get(owner)??at.get(address(x,z))??containing(x,z)
    if(!t)continue
    // Some builders store a quarter-turned collar already in world axes.
    const turn=f.cross||f.collar&&f.side===false&&t.lot.side%2
    t.roofs.push({x,z,f,yaw:t.yaw+(turn?Math.PI/2:0)})
  }
  const flat=new Set(['southFair','eastWharf','washe','westCourt','ceremony','eastPalace','westGallery','sutra','prefecture','wine','pagoda'])
  for(const t of byId.values()){
    t.y=flat.has(t.group.id)?0:datum(t.x,t.z)
    t.roofs.sort((a,b)=>a.f.eave-b.f.eave)
    t.radius=0
    for(const {x,z,f} of t.roofs)t.radius=Math.max(t.radius,Math.hypot(x-t.x,z-t.z)+Math.hypot(f.hw,f.hd,f.eave+f.rise+2))
  }
  return {byId,at}
}
