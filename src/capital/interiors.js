import {expand} from '../loading/archive.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {records} from '../market/song.js'
import {place} from '../craft.js'

export async function loadCourtProps(){
  const response=await fetch(new URL('./court-props.bin',import.meta.url))
  if(!response.ok)throw Error('宫廷陈设读取失败 '+response.status)
  return parseCourtProps(await expand(response))
}

export async function parseCourtProps(bytes){
  const loader=new GLTFLoader(new T.LoadingManager())
  const library=new Map()
  for(const [key,data] of records(bytes)){
    const {scene}=await loader.parseAsync(data,'')
    const bounds=new T.Box3().setFromObject(scene),size=bounds.getSize(new T.Vector3())
    const center=bounds.getCenter(new T.Vector3())
    scene.position.set(-center.x,-bounds.min.y,-center.z)
    scene.traverse(o=>{
      if(!o.isMesh)return
      o.castShadow=o.receiveShadow=true
      o.material.map.anisotropy=4
      if(key==='ceramic_vase_01')o.material.color.setHex(0x8ac7ad)
      if(key==='antique_ceramic_vase_01')o.material.color.setHex(0xded5b9)
      o.material.roughness=Math.max(.57,o.material.roughness)
    })
    const group=new T.Group()
    group.name=key
    group.add(scene)
    library.set(key,{group,size})
  }
  return library
}

// Layout dimensions are independent of texture loading so the headless
// travel model and the offline build agree on the furniture footprint.
export function furnishHall(hall,block,root,library){
  const {x,z,w,d,h,side,type,name}=hall
  const formal=['state','audience','ritual'].includes(type)
  if(!formal&&!['council','collection','reserve','attendance','residence','study','banquet','library','office'].includes(type))return false
  const chamber=()=>library?place(root,new T.Group(),x,h,z,side*Math.PI/2):null
  let room=chamber()
  function set(id,u,v,height,width,depth,yaw=0,base=0){
    if(library){
      const {group,size}=library.get(id)
      const obj=place(room,group.clone(),u,base,v,yaw)
      obj.scale.setScalar(height/size.y)
    }
    if(!base)block(u,v,width,depth,h+height)
  }
  const back=-d/2+.73
  if(formal){
    // Independent distance gates for the two wings. Leave the central
    // procession route and all three doors of the state hall unobstructed.
    for(const s of [-1,1]){
      if(s>0)room=chamber()
      const yaw=-s*Math.PI/2,edge=s*(w/2-1.17),rear=s*w*.37
      set('chinese_console_table',rear,back+.26,.92,2.42,.49)
      set('antique_ceramic_vase_01',rear+s*.75,back+.26,.58,.34,.34,0,.92)
      set('chinese_commode',edge,0,.89,.53,2.02,yaw)
      set('ceramic_vase_01',edge,s*.64,.51,.27,.27,yaw,.89)
      for(const t of [-1,1]){
        set('chinese_screen_panels',s*(w/2-1.79),t*d*.325,2.52,1.25,2.32,yaw-t*s*.29)
      }
      // Side seats face inwards, tucked behind the inner row of posts.
      if(w>25){
        const u=s*(w/2-1.77)
        for(const t of [-1,1])set('chinese_armchair',u,t*1.72,1.18,.71,.77,yaw+t*s*.16)
      }
    }
  }else if(type==='reserve'){
    for(const sign of [-1,1])
      set('chinese_screen_panels',sign*(w/2-1.4),-.6,2.22,1.07,2.26,sign*Math.PI/2)
  }else if(type==='attendance'||type==='collection'){
    set('chinese_console_table',0,back+.17,.86,2.26,.46)
    for(const sign of [-1,1]){
      set('chinese_commode',sign*(w/2-1.04),-1.73,.89,.53,2.02,-sign*Math.PI/2)
      set('chinese_stool',sign*8.89,-1.82,.45,.44,.38)
    }
  }else if(type==='residence'){
    for(const sign of [-1,1]){
      set('chinese_screen_panels',sign*w*.31,back+.26,2.14,1.77,.77,-sign*.22)
      set('chinese_tea_table',sign*w*.31,.45,.53,.89,.89)
      set('ceramic_vase_01',sign*w*.31,.45,.35,.2,.2,0,.53)
    }
    set('chinese_console_table',0,back,.8,2.1,.42)
    for(const sign of [-1,1])set('antique_ceramic_vase_01',sign*.72,back,.51,.32,.32,0,.8)
  }else if(type==='banquet'){
    for(const sign of [-1,1])for(const row of [-1,1]){
      const u=sign*w*.28,v=row*1.16
      set('chinese_tea_table',u,v,.57,.96,.96)
      set('chinese_stool',u+sign*.93,v,.45,.44,.38)
      set('ceramic_vase_01',u,v,.32,.16,.16,0,.57)
    }
  }else{
    for(const sign of [-1,1]){
      set('chinese_cabinet',sign*(w/2-1.08),back,2.38,1.06,.48)
      if(w>8)set('chinese_stool',sign*2,.36,.51,.5,.44)
    }
    const top=type==='office'?.76:.86
    set('chinese_console_table',0,back+.17,top,top*2.62,.46)
    if(type!=='office')set(name==='学士院'?'ceramic_vase_01':'antique_ceramic_vase_01',-.69,back+.17,.51,.31,.31,0,top)
    if(w>10)set('chinese_screen_panels',w*.27,back+1.25,1.96,1.64,.82,-.32)
  }
  return true
}
