import {datum} from '../capital/relief.js'
import {lotusSites} from './sites.js'
import {lotusEffects} from './effects.js'

// Keep the original shop floors, stairs and doorways. Only add contacts
// where the matching Blender base bundle really loaded. The three groups
// are surveyed against the same world Y as the curbs and the furnaces.
export function lotusStreet(scene,landmarks,solid){
  const installed={}
  for(const [id,site] of Object.entries(lotusSites)){
    function add(x,z,w,d,h,min=0,roof=null,axis){
      solid.push({x,z,w:w/2,d:d/2,h,min,roof,...(axis?{axis}:{}),shift:-datum(x,z),owner:'lotus/'+id})
    }
    if(landmarks?.place(site.key,scene,add,site.x,0,site.z))installed[id]=true
  }
  if(!Object.keys(installed).length)return
  return {installed,update:lotusEffects(scene,installed,landmarks)}
}
