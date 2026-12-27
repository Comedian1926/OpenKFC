import {BoxGeometry,Float32BufferAttribute,Matrix4,Mesh,MeshStandardMaterial} from 'three'
import {nearPool} from '../loading/nearPool.js'
import {appendWard} from './instanceUpdate.js'
import {decodeWard} from './wardDetails.js'
import {districts} from './p8-assets/index.js'

const address=(x,z)=>Math.round(x*100)*2097152+Math.round(z*100)
const maxZoom=1.6

// A 48 m cell belongs to exactly one 144 m page. Even at the maximum zoom
// only this many cells can intersect a level's visible square. Reserve the
// instance slots before shader conversion, independent of the city size.
function slots(batch,base,painted,radius,level){
  const side=Math.ceil(2*maxZoom*radius/48)+1
  const meshes=Array.from({length:side*side},(_,i)=>{
    const model=new Mesh(base,painted)
    model.name='坊巷·'+level+'·'+i
    model.castShadow=!!level
    return batch(model,1,!!level,false)[0][0]
  })
  let used=0
  function bind(mesh,g){
    if(mesh.geometry===g)return
    mesh.geometry=g
    mesh.boundingBox=mesh.boundingSphere=null
  }
  return {
    start(){used=0},
    draw(g,pose){
      const mesh=meshes[used++]
      bind(mesh,g)
      appendWard(mesh,pose)
    },
    // Drop references to evicted geometry even if the player teleported.
    finish(){for(let k=used;k<meshes.length;k++)bind(meshes[k],base)}
  }
}

function distanceSquared(points,p){
  let min=Infinity
  for(let k=0;k<points.length;k+=2){
    min=Math.min(min,(points[k]-p.x)**2+(points[k+1]-p.z)**2)
  }
  return min
}

export function neighborhoods(batch,createWorker,low,holdMetres=68){
  const pool=nearPool({spares:0,concurrency:2})
  const reach=low?[94,33]:[138,51]
  const painted=new MeshStandardMaterial({name:'坊巷·近景',vertexColors:true,roughness:.91})
  const base=new BoxGeometry(.01,.01,.01)
  base.setAttribute('color',new Float32BufferAttribute(new Float32Array(base.attributes.position.count*3),3))
  const levels=reach.map((r,k)=>slots(batch,base,painted,r,k))
  const homes=new Map()
  let dirty=false
  const pages=districts.map(([i,j,residential,cells,mid,near])=>{
    const x=i*144,z=j*144
    const blocks=cells.map(([id,...coords])=>{
      const pose=new Matrix4().makeTranslation(x+24+id%3*48,0,z+24+Math.floor(id/3)*48)
      const block={key:'b'+id,pose,points:[],active:false}
      for(let k=0;k<coords.length;k+=residential?3:2){
        const u=x+coords[k]/100,v=z+coords[k+1]/100
        block.points.push(u,v)
        if(residential)homes.set(address(u,v),{block,type:coords[k+2]})
      }
      return block
    })
    const geometry=[null,null],page={x,z,blocks,geometry,fresh:false}
    const jobs=[mid,near].map((url,level)=>pool.track(async(signal,commit)=>{
      const result=await decodeWard(url,signal,createWorker,painted,blocks)
      if(!result||!commit(result.bytes))return
      geometry[level]=result.geometries
      if(level)page.fresh=true
      dirty=true
    },()=>{
      for(const g of geometry[level])g.dispose()
      geometry[level]=null
      dirty=true
    },e=>console.warn('坊巷保留原貌',i,j,level,e.message)))
    page.jobs=jobs
    return page
  })

  return {
    update(p,zoom){
      const scale=Math.min(maxZoom,zoom),dy=Math.max(0,p.y-12)
      // Prefetch just outside display range. nearPool adds a second,
      // wider exit threshold. Never request the fine archive for a
      // distant corner merely because its page borders the player.
      const mid=(reach[0]+16)*scale,near=(reach[1]+12)*scale
      for(const page of pages){
        const dx=Math.max(page.x-p.x,p.x-page.x-144,0)
        const dz=Math.max(page.z-p.z,p.z-page.z-144,0)
        let d=Infinity
        if(dx*dx+dz*dz+dy*dy<4*mid*mid){
          for(const b of page.blocks)d=Math.min(d,distanceSquared(b.points,p))
          d=Math.sqrt(d+dy*dy)
        }
        page.jobs[0].update(1.44*d/mid)
        // A loaded fine page can outlive a quick turn across an alley.
        // Never expand the request radius or pin a pending/failed job.
        const hold=page.geometry[1]&&d<holdMetres
        page.jobs[1].update(hold?0:1.44*d/near)
      }
      pool.update()
      const changed=dirty
      dirty=false
      return changed
    },
    stamp(p,zoom){
      const scale=Math.min(maxZoom,zoom),dy=(p.y-3)**2
      let shadow=false
      for(const level of levels)level.start()
      for(const page of pages){
        const [mid,near]=page.geometry
        for(const [k,b] of page.blocks.entries()){
          b.active=false
          if(!mid&&!near)continue
          const d=Math.sqrt(distanceSquared(b.points,p)+dy)/scale
          if(d>=reach[0])continue
          const level=Number(!!near&&d<reach[1])
          const g=page.geometry[level]?.[k]
          if(!g)continue
          if(page.fresh&&level&&d*scale<23)shadow=true
          levels[level].draw(g,b.pose)
          b.active=true
        }
        page.fresh=false
      }
      for(const level of levels)level.finish()
      return shadow
    },
    planned(o){
      return o.group==='terrace'&&homes.get(address(o.x,o.z))?.type===o.type
    },
    replaced(o){
      if(o.group!=='terrace')return false
      const entry=homes.get(address(o.x,o.z))
      return !!entry&&entry.type===o.type&&entry.block.active
    },
    stats:pool.stats,
    ready:()=>Promise.all(pages.flatMap(page=>page.jobs.map(job=>job.ready()))),
    dispose:pool.dispose
  }
}
