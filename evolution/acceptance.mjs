// Select from the host's test inventory. A proposed file list, an Issue, or
// a previous report can never supply test commands or narrow the selection.
import assert from 'node:assert/strict'
import {lstatSync,readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {buildSync} from 'esbuild'
import {geographyProfile,geographyScope} from './geography.mjs'
import {changedSystems} from './impact.mjs'
import {sha} from './iteration.mjs'
import {patchFiles} from './playPlan.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const hostTests=['iteration.test.mjs','world-play.test.mjs']

// Read the unmodified graph, including transitive and literal dynamic imports.
// A candidate which removes an import must still run its previous consumers.
function consumers(tests){
  const {inputs}=buildSync({absWorkingDir:root,entryPoints:tests.map(f=>'tests/'+f),
    bundle:true,treeShaking:false,platform:'node',format:'esm',packages:'external',
    outdir:'out',metafile:true,write:false,logLevel:'silent'}).metafile
  const bySource=new Map()
  for(const test of tests){
    const seen=new Set()
    function visit(path){
      if(seen.has(path))return
      seen.add(path)
      const file=path.split('?')[0]
      if(!bySource.has(file))bySource.set(file,new Set())
      bySource.get(file).add(test)
      for(const dep of inputs[path].imports)if(!dep.external)visit(dep.path)
    }
    visit('tests/'+test)
  }
  return bySource
}

// Runtime wiring, styles and persisted state need checks beyond static imports.
function related(files,patch){
  const {routes,save,rewards,time,movement}=changedSystems(files,patch)
  const tests=[]
  if(save)tests.push('game-session')
  if(rewards)tests.push('game-errand','game-inventory')
  if(time)tests.push('game-clock','game-time-wheel')
  if(movement)tests.push('roaming')
  const scope=geographyScope(files,patch)?.scope
  if(scope?.sail)tests.push('bianTravel','bianPassenger')
  if(scope?.bridges.length)tests.push('bridge-deck')
  if(routes.includes('map')||files.some(f=>geographyProfile([f])==='map'))tests.push('atlas-camera','roaming')
  for(const file of files){
    if(/^src\/game\/pastimes\//.test(file))tests.push('pastime')
    if(/^src\/architecture\/(?:commissions|joinery|mesh|finishes)\.js$/.test(file))tests.push('street-finish')
  }
  return tests.map(name=>name+'.test.mjs')
}

export function acceptancePlan(report,patch=''){
  const files=patchFiles(report)
  assert.ok(files.length,'缺少基础验收改动范围')
  const tests=readdirSync(join(root,'tests')).filter(f=>f.endsWith('.test.mjs')&&!hostTests.includes(f)).sort()
  assert.ok(tests.length,'缺少基础验收测试')
  // Standalone activities cannot import the game. Their local score, inventory
  // or clock belong to the activity and are exercised by their own replay.
  const standalone=report.plan&&report.plan.kind!=='world'
  const selected=new Set(related(files,standalone?'':patch))
  for(const test of selected)assert.ok(tests.includes(test),'缺少对应测试 '+test)
  if(standalone){
    assert.deepEqual([...selected],['pastime.test.mjs'],'独立玩法验收范围不符')
    return {tests:[...selected]}
  }
  let graph
  try{graph=consumers(tests)}catch{return {tests,fallback:'无法解析测试依赖'}}
  for(const file of files){
    const direct=graph.get(file)
    // Assess each path separately: a known file cannot hide an unknown one.
    if(!direct&&!related([file],'').length)return {tests,fallback:'未覆盖的文件 '+file}
    for(const test of direct??[])selected.add(test)
  }
  assert.ok(selected.size,'没有匹配的基础验收')
  return {tests:[...selected].sort()}
}

export function acceptanceRecord(dir,plan){
  const logs={}
  for(const name of plan.tests){
    const path=join(dir,name+'.log')
    assert.ok(lstatSync(path).isFile(),'基础验收日志必须是普通文件')
    const data=readFileSync(path)
    const summary=data.toString().match(/^# tests ([1-9]\d*)\n# suites \d+\n# pass \1\n# fail 0\n# cancelled 0\n# skipped 0\n# todo 0$/gm)
    assert.equal(summary?.length,1,'基础验收未完整通过 '+name)
    logs[name]=sha(data)
  }
  return {...plan,logs}
}

export function verifyAcceptance(report,out,patch){
  function check(dir,record,diff){
    const plan=acceptancePlan(report,diff)
    assert.deepEqual(record?.tests,plan.tests,'基础验收选测范围不符')
    assert.deepEqual(record,acceptanceRecord(dir,plan),'基础验收日志已改变')
  }
  if(report.scenario){
    // The original observation runs before the candidate is generated.
    for(const {stage,observation} of report.stages)
      check(join(out,stage),observation.acceptance,stage==='before'?'':patch)
  }else check(out,report.acceptance,patch)
}
