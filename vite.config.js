import {homeActivity} from './scripts/home-activity.mjs'
import {districtAssets} from './scripts/pack-districts.mjs'
import {defineConfig} from 'vite'

// Regenerate from the same bridge and terrain functions as the controller.
// Development and unbundled Node tools sample the terrain directly.
export default defineConfig(async ({command})=>{
  // Both Vite game backends use the node materials. Raw GLSL tools still
  // need the two normal channels from the original relief maps.
  const define={__BLADE_NODE_SURFACES__:true}
  if(command!=='build')return {define,plugins:[homeActivity()]}
  const {bakeShelter}=await import(new URL('./scripts/bake-shelter.mjs',import.meta.url).href)
  return {plugins:[districtAssets()],define:{...define,__BLADE_SHELTER__:JSON.stringify(bakeShelter())}}
})
