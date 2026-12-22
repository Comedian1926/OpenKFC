import {Vector3} from 'three'

// Autumn is the authored palette, including the golden ginkgo and ripe
// grain. A single scene-local vector reaches the crops and both passes.
export const seasons={
  spring:['春',1,0,0],summer:['夏',0,1,0],autumn:['秋',0,0,0],winter:['冬',0,0,1]
}

export function growingYear(){
  const weights=new Vector3(),initial=new Vector3(),target=new Vector3()
  const groups=new Map()
  let key='autumn',time=1,revision=0
  function visible(kind){
    if(kind==='summergreen')return weights.z<.55
    return kind==='flower'?weights.x>.54:1-weights.x-weights.y-weights.z>.46
  }
  function publish(){
    for(const [material,kind] of groups)
      material.visible=visible(kind)
    revision++
  }
  return {weights,get key(){return key},get revision(){return revision},
    bind(material,kind){
      groups.set(material,kind)
      material.visible=visible(kind)
    },
    set(name,instant=false){
      if(!Object.hasOwn(seasons,name))return false
      key=name
      initial.copy(weights)
      target.fromArray(seasons[name],1)
      time=instant?1:0
      if(instant){weights.copy(target);publish()}
      return true
    },
    advance(dt){
      if(time===1||dt<=0)return
      time=Math.min(1,time+dt/1.8)
      weights.lerpVectors(initial,target,time*time*(3-2*time))
      publish()
    }
  }
}
