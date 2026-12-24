import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {academyQuarter} from '../src/capital/taixue.js'
import {checkMeshes,materials} from './architecture-probe.mjs'

test('太学一带的建筑网格、地标基址和碰撞范围一致',()=>{
  const root=new Group(),homes=new Group(),structures=[],blocks=[]
  root.add(homes)
  academyQuarter({root,homes,structures,materials:materials(),trees:new Group(),
    plants:{tree:()=>new Group()},obstacle:(...args)=>blocks.push(args)})
  checkMeshes(root)
  for(const name of ['看街亭','邓枢密宅','刘廉访宅','熟药惠民南局','潘府','望火楼','太学公井']){
    const matches=structures.filter(s=>s.sign===name)
    assert.equal(matches.length,1,name)
    const [{x,z,w,d}]=matches
    const building=root.getObjectByName(name)
    assert.ok(building?.children.length&&building.position.x===x&&building.position.z===z,name)
    assert.ok(blocks.some(([u,v,width,depth])=>Math.abs(u-x)<(w+width)/2&&Math.abs(v-z)<(d+depth)/2),
      name+' 缺少碰撞体')
  }
  for(const [x,z,w,d,h,min=0] of blocks){
    assert.ok([x,z,w,d,h,min].every(Number.isFinite)&&w>0&&d>0&&h>=min,'无效碰撞范围')
  }
})
