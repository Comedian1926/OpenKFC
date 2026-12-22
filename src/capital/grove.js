import {onEmbankment} from './scarp.js'
import {gardensAt} from './gardenPlan.js'
import {facing,flat} from './bearing.js'
import {Color} from 'three'
import {addressKey,shopTypes} from './trades.js'
import {channels,contains,distance,palace,circuit} from './plan.js'

const rivers=channels.flatMap(([,width,path])=>path.slice(1).map((b,i)=>[...path[i],...b,width/2]))
export function byBank(x,z,margin){
  if(x> -4314-margin&&x< -3767+margin&&z> -60-margin&&z<4+margin)return true
  return rivers.some(l=>Math.abs(x-l[0])<=Math.abs(l[2]-l[0])+margin+l[4]&&
    Math.abs(z-l[1])<=Math.abs(l[3]-l[1])+margin+l[4]&&distance(x,z,l)<l[4]+margin)
}
function shoreline(x,z){
  if(x> -4330&&x< -3751&&z> -79&&z<23)return true
  return rivers.some(l=>x>=Math.min(l[0],l[2])-32&&x<=Math.max(l[0],l[2])+32&&
    z>=Math.min(l[1],l[3])-32&&z<=Math.max(l[1],l[3])+32&&distance(x,z,l)<l[4]+24)
}

// An address keeps its species, habit, hue and orientation at every distance.
// Nearby trees share a bias, not a perfect row of identical clones.
export function planting(x,z){
  const key=addressKey(x,z),district=addressKey(Math.floor(x/52),Math.floor(z/52))%100
  const wet=shoreline(x,z)||onEmbankment(x,z)||z>600&&gardensAt(x,z).some(g=>g.kind===3&&Math.hypot(x-g.x,z-g.z)<19),court=contains(palace,x,z),rural=!contains(circuit,x,z)
  const gold=court?56:rural?9:5+district*.095
  const kind=wet&&key%100<90?'willow':(key>>>9)%100<gold?'ginkgo':'scholar'
  return {...habit(x,z,key),kind,variant:1+(key>>>31),cover:wet?1.13:court||rural?.93:.69}
}
function habit(x,z,key){
  const variation=addressKey(z,-x)
  const h=.81+.37*((variation>>>12)&255)/255
  const amber=(key>>>16&255)/255
  const tint=new Color().setRGB(.8+.4*amber,.86+.17*((key>>>24)/255),1.07-.39*amber)
  return {yaw:(key>>>1)*Math.PI/1073741824,
    height:h,width:h*(.86+.21*((variation>>>20)&255)/255),
    threshold:.87+.26*(variation&255)/255,tint}
}

export function groveTier(distance,zoom,low,tree){
  const d=distance/(tree.threshold*Math.min(1.5,zoom))
  return d<(low?17:28)?0:d<(low?45:76)?1:2
}

// Fit a circular envelope to the three canopy tiers at any rotation.
// Consult the adjacent page at a seam, even when that page is off camera.
export function canFit(pages,{x,z}){
  for(let j=Math.floor((z-9)/144);j<=Math.floor((z+9)/144);j++)
    for(let i=Math.floor((x-9)/144);i<=Math.floor((x+9)/144);i++)
      if(!pages.get(i,j))return false
  return true
}

export function clearance(pages,x,z){
  let room=9
  function check(o,margin){
    const [c,s]=o.axis??flat,a=x-o.x,b=z-o.z
    const dx=Math.max(0,Math.abs(a*c+b*s)-o.w-margin)
    const dz=Math.max(0,Math.abs(b*c-a*s)-o.d-margin)
    room=Math.min(room,Math.sqrt(dx*dx+dz*dz))
  }
  for(let j=Math.floor((z-9)/144);j<=Math.floor((z+9)/144);j++)
    for(let i=Math.floor((x-9)/144);i<=Math.floor((x+9)/144);i++)
      for(const o of pages.get(i,j)){
        if(o.type<0)continue
        check(o,o.roof?1.12:.1)
        if(o.roof){
          const depth=shopTypes.has(o.type)?2.1:1.22
          const side=o.side%2,[c,s]=facing(o)
          check({x:o.x+s*depth/2,z:o.z+c*depth/2,axis:o.axis,
            w:o.w+side*depth/2,d:o.d+(1-side)*depth/2},.12)
        }
        for(const part of o.yard||[])if(part.kind!=='path')check(part,.1)
        for(const part of o.stoops||[])check(part,.1)
        for(const part of o.stand?.parts||[])check(part,.1)
      }
  for(const g of gardensAt(x,z))for(const o of g.solids)if(o.roof)check(o,.24)
  return Math.max(.4,room-.22)
}

export function groveKits(plants,batch,pages){
  const kits=new Map(),cache=new WeakMap()
  for(const kind of ['scholar','willow','ginkgo'])for(const variant of [1,2]){
    let extent=0,top=0
    const levels=[0,1,2,3].map(tier=>{
      const plant=plants.tree(kind,variant,tier)
      plant.traverse(o=>{
        if(!o.isMesh)return
        const a=o.geometry.attributes.position
        for(let n=0;n<a.count;n++){
          const radius=Math.hypot(a.getX(n),a.getZ(n)),y=a.getY(n)
          if(!tier){
            extent=Math.max(extent,radius)
            top=Math.max(top,y)
          }else{
            // An enlarged far spray must not grow beyond this tree's crown.
            if(radius>extent){
              a.setX(n,a.getX(n)*extent/radius)
              a.setZ(n,a.getZ(n)*extent/radius)
            }
            if(y>top)a.setY(n,top)
          }
        }
      })
      return batch(plant,[96,384,1536,4096][tier],tier<2,false)
    })
    kits.set(kind+variant,{levels,extent})
  }
  const carpet=batch(plants.tree('understory',1,0),384,false,false)
  function at(lot,room,source=pages){
    if(!cache.has(lot)){
      const t=planting(lot.x,lot.z)
      const {levels,extent}=kits.get(t.kind+t.variant)
      const space=room??clearance(source,lot.x,lot.z)
      t.width=Math.min(t.width,space/extent)
      t.height=Math.min(t.height,.59+.65*t.width)
      t.cover=Math.min(t.cover*t.threshold,space/3.45)
      t.levels=levels
      cache.set(lot,t)
    }
    return cache.get(lot)
  }
  function distant(x,z,kind,variant,space){
    const t=habit(x,z,addressKey(x,z)),kit=kits.get(kind+variant)
    t.width=Math.min(t.width,space/kit.extent)
    t.height=Math.min(t.height,.59+.65*t.width)
    t.parts=kit.levels[3]
    return t
  }
  return {at,carpet,distant,canFit,has:lot=>cache.has(lot)}
}
