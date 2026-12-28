// A completed world path is the smallest restartable unit. Never resume a
// browser session or execute a saved build, command or filesystem path.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync,lstatSync,readFileSync,readdirSync,realpathSync} from 'node:fs'
import {basename,dirname,join,resolve} from 'node:path'
import {sha} from './iteration.mjs'
import {candidateFile} from './playPlan.mjs'

export function resumePlay(dir,root=resolve('artifacts/playtests')){
  const out=resolve(dir)
  assert.ok(dirname(out)===root&&/^run-[\w-]+$/.test(basename(out))&&realpathSync(out)===out,
    '只恢复本机的游玩证据目录')
  const files=readdirSync(out,{withFileTypes:true})
  assert.ok(!files.some(f=>f.isSymbolicLink()),'证据目录不能包含链接')
  const read=file=>readFileSync(join(out,file),'utf8')
  const report=JSON.parse(read('report.json'))
  const reviewOnly=report.generated&&(['review','skipped','unverified'].includes(report.status)||
    report.scenario&&['clear','rejected','stopped','unobserved'].includes(report.status))
  assert.ok((reviewOnly||!report.scenario&&report.status==='running'&&report.candidate)&&!existsSync(join(out,'improvement.json')),'本轮已结束或缺少候选')
  if(report.generated)assert.ok(existsSync(join(out,'trace.json')),'缺少自动制作轨迹')
  if(report.pid){
    try{process.kill(report.pid,0)}catch(error){if(error.code==='ESRCH')delete report.pid}
    assert.ok(!report.pid,'本轮进程仍在运行')
  }
  if(reviewOnly&&!report.candidate)return {out,report,reviewOnly}
  const plan=JSON.parse(read('goal.json'))
  assert.deepEqual(plan,report.scenario??report.plan,'目标发生变化')
  const candidate=join(out,candidateFile(plan))
  assert.equal(sha(readFileSync(candidate)),report.candidate,'候选发生变化')
  return {out,report,candidate,reviewOnly}
}

export function replayBuild(web){
  const hash=createHash('sha256')
  for(const file of ['replay.mjs','worldReplay.mjs','worldPlan.mjs'])
    hash.update(readFileSync(new URL(file,import.meta.url)))
  for(const name of readdirSync(web,{recursive:true}).sort()){
    const file=join(web,name)
    if(lstatSync(file).isFile())hash.update(JSON.stringify([name,sha(readFileSync(file))]))
  }
  return hash.digest('hex')
}

// The signature binds a route to its exact build, plan and captured results.
// Missing screenshots also require a new observation.
export function routeDigest(build,plan,name,result,out){
  const steps=plan[name==='before'?'play':name]
  if(!result?.trace?.length||result.passed&&result.trace.length!==steps.length)return
  const images=[]
  for(const [i,row] of result.trace.entries()){
    if(row.step!==i+1||!steps[i]||!row.observed)return
    if(!steps[i].expect&&!row.failed)continue
    for(const suffix of steps[i].expect?.inputStatus?['-input','']:['']){
      const path=join(out,name+'-'+row.step+suffix+'.jpg')
      if(!existsSync(path))return
      images.push(sha(readFileSync(path)))
    }
  }
  return sha(JSON.stringify([build,plan,name,result,images]))
}
