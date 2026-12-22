import {meshWriter} from './mesh.js'
import {hanging} from './shops.js'

// At closing, leave the central sight line and the story slip accessible.
// Reuse a single unshadowed group instead of rebuilding the storefront.
export function closing(scene,shops,materials){
  const m=meshWriter(materials)
  const shutters={五味斋:1,张记绸庄:2,同春堂:0,梨香斋:3,孙羊正店:1}
  for(const b of shops){
    if(!b.south||!(b.sign in shutters))continue
    const side=Math.sign(b.x)
    m.face(side<0?1:3,b.x-side*b.w*.5,b.z)
    const x=b.sign==='同春堂'||b.sign==='张记绸庄'?-3:3.07
    hanging(m,x,2.605,.32,1.95,1.25,shutters[b.sign])
    for(const s of [-1,1])m.box(x+s*.88,2.612,.16,.036,.036,.38,0x735236)
  }
  const group=m.finish('打烊·落帘')
  for(const child of group.children){
    child.castShadow=false
    child.layers.set(1)
  }
  scene.add(group)
  return phase=>{group.visible=phase===3}
}
