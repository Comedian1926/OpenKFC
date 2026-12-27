import {datum} from '../capital/relief.js'
import {guestSites} from './sites.js'
import {guestEffects} from './effects.js'

// Keep the original shop floors, stairs and doorways. Only add contacts
// where the matching Blender base bundle really loaded. The four groups
// are surveyed against the same world Y as the curbs and the furnaces.
export function guestStreet(scene,landmarks,solid){
  const installed={}
  for(const [id,site] of Object.entries(guestSites)){
    function add(x,z,w,d,h,min=0,roof=null,axis){
      solid.push({x,z,w:w/2,d:d/2,h,min,roof,...(axis?{axis}:{}),shift:-datum(x,z),owner:'guest/'+id})
    }
    if(landmarks?.place(site.key,scene,add,site.x,0,site.z))installed[id]=true
  }
  if(!Object.keys(installed).length)return
  return {installed,update:guestEffects(scene,installed,landmarks)}
}
