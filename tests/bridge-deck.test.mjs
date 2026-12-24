import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshStandardMaterial,Raycaster,Vector3} from 'three'
import {makeBridge} from '../src/river.js'
import {bridges,deckY} from '../src/layout.js'

// The six ordinary crossings share makeBridge. Hong Bridge has its own builder.
// Probe actual meshes away from the seams between adjacent deck planks.
for(const x of [0,-82,82,-195,195,316]){
  test('桥面与行走高度相符，栏杆在通道两侧 x='+x,()=>{
    const bridge=bridges.find(b=>b.x===x)
    assert.ok(bridge)
    const root=new Group(),edge=bridge.width/2
    makeBridge(root,bridge,{brick:new MeshStandardMaterial(),plank:new MeshStandardMaterial()},()=>new Group())
    root.updateMatrixWorld(true)
    for(const fraction of [-.93,-.4,.013,.4,.93]){
      const z=bridge.run*fraction,y=deckY(bridge,bridge.z+z)
      for(const lane of [.5-edge,0,edge-.5]){
        const ray=new Raycaster(new Vector3(x+lane,y+2.1,z),new Vector3(0,-1,0),0,3)
        const hit=ray.intersectObject(root)[0]
        assert.ok(hit&&Math.abs(hit.point.y-y)<.04,'桥面缺失或通道被遮挡 z='+z+' lane='+lane)
      }
      for(const side of [-1,1]){
        const ray=new Raycaster(new Vector3(x,y+.92,z),new Vector3(side,0,0),0,edge+.3)
        const hit=ray.intersectObject(root)[0]
        assert.ok(hit&&hit.distance>=edge-.36,'栏杆缺失或侵入通道 z='+z+' side='+side)
      }
    }
  })
}
