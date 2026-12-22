import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {residentModels} from './residentModels.js'
import {loadLibraryModel,releaseLibraryModel} from './libraryImages.js'
import {neighbours} from './addresses.js'

const visitors={
  'han-citizen':'朴素妇人','han-basket':'农妇','han-healer':'坐堂郎中','han-minister':'开封府官员',
  'han-fisherman':'船夫','chinese-ventor':'异乡商人','rice-farmer-in-conical-hat':'农夫',
  'fisherman-with-fishing-net':'鱼贩','martial-arts-monk-character':'行脚僧',
  'wuxia-fighter':'女侠','young-priestess':'女冠'
}
export const addresses=[
  {name:'州桥·粉衫客',kind:'woman',library:'邻家少女',point:{x:19.37,z:17.58,yaw:-1}},
  {name:'松月·青衫客',kind:'woman',library:'茶坊娘子',point:{x:-40.87,z:-21.95,yaw:-.56}},
  ...neighbours.map(spec=>({...spec,library:visitors[spec.id]}))
]
const posts={clerk:'药铺伙计',watchman:'巡城刀手'}
const fixed={禁卫:'亲卫',内侍:'内侍',宫人:'宫女',接粮脚夫:'脚夫',推车脚夫:'车夫',交割脚夫:'脚夫',验斛人:'货栈掌柜'}
const pools={
  woman:['青年女子','素衣女子','年轻妇人','朴素妇人'],
  man:['青年男子','短褐青年','中年男子','布衣青年','赶路青年'],
  vendors:['卖饼人','果贩','布庄掌柜'],women:['卖糕点娘','花贩','茶坊娘子']
}
export function cityLook(role,kind,index){
  if(fixed[role])return fixed[role]
  const list=role==='摊主'?(kind==='woman'?pools.women:pools.vendors):pools[kind]
  return list?.[index%list.length]
}

// Leave fixed camera studies and cast portraits clear unless they request people.
export function crowdEnabled(params,hash,links){
  if(params.has('people'))return params.get('people')==='1'
  if(hash.startsWith('#people-'))return true
  if(params.has('cast')||params.has('tingyu'))return false
  return !hash||Object.hasOwn(links,hash.slice(1))||
    /^#(stone-market|market-court|south|fanlou|yu|tea|walk-\d+|bian-voyage(?:-\d+)?)$/.test(hash)
}

// Quest actors and boat crews can also load independently of the street crowd.
export async function loadCityLibrary(crowd,loader=new GLTFLoader(),{withPosts=true,boats=false}={}){
  const names=new Set(withPosts?Object.values(posts):[])
  if(boats)names.add('船夫')
  if(crowd){
    for(const name of [...Object.values(fixed),...Object.values(pools).flat(),...addresses.map(a=>a.library)])names.add(name)
  }
  const library=new Map()
  for(const name of names)if(!name)throw new Error('未指定街坊模型')
  const queue=[...names],controller=new AbortController()
  async function model(name,signal){
    const url=new URL(`./library/${name}.glb`,import.meta.url)
    const asset=await loadLibraryModel(loader,url.href,{signal})
    markResident(asset.scene,name)
    return asset
  }
  async function load(){
    while(queue.length){
      const name=queue.shift()
      let asset
      try{asset=await model(name,controller.signal)}
      catch(error){
        if(name!=='船夫'||controller.signal.aborted)throw error
        console.warn('未能载入船夫，船位和对应街坊暂空',error)
        continue
      }
      if(controller.signal.aborted){releaseLibraryModel(asset);return}
      library.set(name,asset)
    }
  }
  const roster=residentModels(library,model,releaseLibraryModel)
  try{
    await Promise.all(Array.from({length:Math.min(4,names.size)},load))
  }catch(error){
    controller.abort()
    roster.dispose()
    throw error
  }
  Object.defineProperty(library,'roster',{value:roster})
  return library
}

export function markResident(root,name){
  root.userData.library=name
  root.traverse(o=>{
    if(!o.isMesh)return
    o.receiveShadow=true
    for(const material of [o.material].flat())Object.assign(material.userData,{resident:true,wardSurface:true})
  })
}
export function postLook(id){return posts[id]}

// SkeletonUtils clones once per primitive. Restore the GLB's shared skin
// within one actor, keeping bone transforms independent between actors.
export function cloneCitizen(asset,handsBusy=false){
  const root=clone(asset.scene)
  const skins=new Map()
  root.traverse(o=>{
    if(handsBusy&&o.name.endsWith('随身物件'))o.visible=false
    if(!o.isSkinnedMesh)return
    const key=o.skeleton.boneInverses
    const skin=skins.get(key)
    if(skin&&skin.bones.every((bone,i)=>bone===o.skeleton.bones[i]))o.skeleton=skin
    else skins.set(key,o.skeleton)
  })
  return root
}
