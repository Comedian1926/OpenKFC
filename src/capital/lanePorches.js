import {meshWriter} from '../architecture/mesh.js'
import {lanePorchPage,laneTypes,porchNames,porchGrid,porchFrame} from './lanePorchesPlan.js'

const elm=0x995f39,oak=0x532f21,cedar=0x774830
const finish={贴柱:oak,横梁:oak,地栿:oak,护壁:cedar,承托:elm,托木:elm,挑头:elm,椽头:elm,
  脊头:elm,短棂:elm,山板:0x695141,披板:0x695141,檐板:0x695141}

export function lanePorchModel(art,type,style){
  const m=meshWriter(art),grid=porchGrid(type)
  m.face(0,0,grid.b)
  for(const {kind,box,beam} of porchFrame(grid,style)){
    const wood=finish[kind]??cedar
    if(box)m.box(...box,wood)
    else m.beam(...beam,wood,'wood',true)
  }
  return m.finish('巷宅·'+porchNames[style]+'·'+type)
}

// Build before packWards takes its candidate snapshot. Reuse the current
// house transform, contact datum and tint. No per-lot mesh, no extra pass.
export function lanePorchKits(art,batch,search=globalThis.location?.search){
  if(new URLSearchParams(search).get('lanePorches')==='0')return ()=>{}
  const kits=new Map(),pages=new WeakMap()
  for(const type of laneTypes)
    kits.set(type,porchNames.map((_,style)=>{
      const model=lanePorchModel(art,type,style)
      // A temporary frame must not leave a second, stale shadow in the
      // cached sun pass. Reuse the same vertices and material on both paths.
      return {fixed:batch(model,64,true),temporary:batch(model,1,false,false)}
    }))
  return (lots,lot,place,tint,temporary=false)=>{
    if(lot.group!=='terrace'||!kits.has(lot.type))return
    let row=pages.get(lots)
    if(!row)pages.set(lots,row=lanePorchPage(lots))
    const style=row.get(lot)
    if(style!==undefined){
      const frame=kits.get(lot.type)[style]
      place(temporary?frame.temporary:frame.fixed,tint)
    }
  }
}
