import assert from 'node:assert/strict'
import {MeshStandardMaterial} from 'three'

// Supply one untextured material per slot. Use the actual geometry writers
// without a canvas, texture loading or a renderer.
export function materials(){
  return new Proxy({},{get:(slots,key)=>slots[key]??=new MeshStandardMaterial()})
}

export function checkMeshes(group){
  let count=0
  group.traverse(object=>{
    if(!object.isMesh)return
    const {attributes,index}=object.geometry
    const n=attributes.position.count
    assert.ok(n>0&&index.count>0&&index.count%3===0&&index.array.every(i=>i<n),object.name)
    for(const key of ['position','uv','color']){
      const attr=attributes[key]
      assert.ok(attr.count===n&&attr.array.every(Number.isFinite),group.name+' '+key)
    }
    count++
  })
  assert.ok(count>0,group.name+' 没有生成网格')
}
