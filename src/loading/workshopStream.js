import {Group} from 'three'
import {decodeWorkshop,workshopFrame} from './workshops.js'
import {workshopResources} from './workshopStreamResources.js'

const levels=['model.glb','lod1.glb','lod2.glb']
const reviewedDelivery=record=>record?.approved===true&&record.received===true

// A manifest is supplied explicitly by the host. Candidate addresses, the
// production task list and the blockout archive are never runtime inputs.
export function workshopBatch(scene,{sites=[],models=new Map(),materials=new Map(),
  read,decode=(bytes,lot)=>decodeWorkshop(bytes,lot),report=console.warn,concurrency=2}={}){
  if(!Number.isSafeInteger(concurrency)||concurrency<1)throw Error('Invalid workshop concurrency')
  const root=new Group(),contacts=[],entrances=new Map(),entries=[],pages=new Map()
  const stats={active:0,peak:0,resident:0,failed:0,stale:0}
  const {bind,refs}=workshopResources()
  let closed=false
  for(const site of sites){
    if(site?.approved!==true)continue
    const lot={...site.lot},id=lot.id,key=site.model??id,model=models.get(key)
    if(!reviewedDelivery(model))continue
    try{
      if(!id||!key||entrances.has(id)||typeof read!=='function'||
        ![lot.w,lot.d].every(v=>Number.isFinite(v)&&v>0)||model.w!==lot.w||model.d!==lot.d)
        throw Error('Invalid workshop site or model')
      const slots=new Map()
      for(const [name,id] of model.slots??[]){
        const material=materials.get(id)
        if(!name||!reviewedDelivery(material)||typeof material.load!=='function')
          throw Error('Missing reviewed workshop material '+id)
        slots.set(name,{id,load:material.load})
      }
      const frame=workshopFrame(lot,model.collision)
      const page=Math.floor(lot.x/144)+','+Math.floor(lot.z/144)
      const [x,z]=frame.entry
      entrances.set(id,{x,y:frame.y+lot.entry[1],z,yaw:frame.yaw,page})
      contacts.push(...frame.contacts)
      entries.push({lot,key,frame,page,slots,wanted:-1,current:null})
    }catch(error){report(id,error)}
  }
  root.name='外协作坊'
  if(entries.length)scene.add(root)

  function evict(e){
    if(!e.current)return
    e.current.dispose()
    e.current=null
    stats.resident--
    const group=pages.get(e.page)
    if(!group.children.length){
      group.removeFromParent()
      pages.delete(e.page)
    }
  }

  async function load(e,level,signal){
    const {lot,frame}=e,name=levels[level]
    try{
      let bytes=await read(e.key,name,signal)
      if(signal.aborted)return
      const model=await decode(bytes,lot,level)
      // Do not pin the expanded GLB across asynchronous texture bindings.
      bytes=null
      const dispose=await bind(model,e.slots,signal)
      if(signal.aborted){dispose();return}
      model.position.set(lot.x,frame.y,lot.z)
      model.rotation.y=frame.yaw
      model.name=lot.id+'/'+name
      let group=pages.get(e.page)
      if(!group){
        group=new Group()
        group.name=e.page
        pages.set(e.page,group)
        root.add(group)
      }
      group.add(model)
      evict(e)
      e.current={level,dispose}
      stats.resident++
    }catch(error){
      if(!signal.aborted){
        stats.failed++
        report(lot.id,error)
      }
    }finally{
      if(signal.aborted)stats.stale++
      if(e.request?.signal===signal)e.request=null
      stats.active--
      flush()
    }
  }

  // One pending bit per site. Reversals replace the target in place, even
  // while earlier reads that ignore cancellation still occupy both slots.
  function flush(){
    while(!closed&&stats.active<concurrency){
      let next,missing
      for(const e of entries){
        if(!e.pending)continue
        if(!next||e.distance<next.distance)next=e
        if(e.wanted===0&&!e.current&&(!missing||e.distance<missing.distance))missing=e
      }
      if(!next)return
      // Start the closest upgrade first. Before spending both slots on
      // replacements, cover a near site that has no visible model at all.
      if(missing&&next.wanted===0&&next.current&&entries.some(e=>
        e.wanted===0&&e.current&&e.request&&!e.request.signal.aborted))next=missing
      next.pending=false
      next.request=new AbortController()
      stats.active++
      stats.peak=Math.max(stats.peak,stats.active)
      load(next,next.wanted,next.request.signal)
    }
  }
  function update(p,zoom=1,activePages){
    if(closed)return
    for(const e of entries){
      const {lot,frame,wanted}=e
      const d=activePages&&!activePages.has(e.page)?Infinity:
        Math.hypot(p.x-lot.x,p.y-frame.y,p.z-lot.z)/Math.min(zoom,1.5)
      e.distance=d
      const level=d<(wanted===0?39:33)?0:d<(wanted===1?111:98)?1:d<(wanted===2?462:435)?2:-1
      if(level===wanted)continue
      e.request?.abort()
      e.wanted=level
      e.pending=level>=0&&level!==e.current?.level
      if(level<0)evict(e)
    }
    flush()
  }
  function dispose(){
    if(closed)return
    closed=true
    for(const e of entries){
      e.request?.abort()
      evict(e)
    }
    root.removeFromParent()
  }
  return {root,contacts,entrances,update,dispose,stats,refs}
}
