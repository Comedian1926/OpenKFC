import test from 'node:test'
import assert from 'node:assert/strict'
import {commission,trimBay} from '../src/architecture/commissions.js'
import {lettering} from '../src/architecture/lettering.js'
import {meshWriter} from '../src/architecture/mesh.js'
import {commissions,planPlot} from '../src/capital/plots.js'
import {checkMeshes,materials} from './architecture-probe.mjs'

test('沿街铺面的专用图样和侧间能在同一地块生成有效网格',()=>{
  const art=lettering(()=>null),slots=materials()
  assert.ok(Object.keys(commissions).length)
  for(const key of Object.keys(commissions)){
    const id=Number(key)
    const design=planPlot({id,w:9,d:7,f:1,shop:true,seed:1})
    const m=meshWriter(slots,id)
    commission(m,art,{id,design})
    checkMeshes(m.finish(design.name))
    const side=meshWriter(slots,id)
    trimBay(side,design.room)
    checkMeshes(side.finish(design.room))
  }
})
