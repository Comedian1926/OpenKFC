// One handoff per build. A partial replay report or an early visual finding
// cannot consume a retry before the other route and independent review finish.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {maxAttempts,reviewDecision,sha} from './iteration.mjs'
import {verifyWorld} from './worldReplay.mjs'
import {verifyView} from './viewReplay.mjs'

// The same replay invariants apply to an automatic pass and a human decision.
export function worldEvidence(report){
  assert.equal(report.plan.kind,'world')
  assert.ok(report.status==='review'||(report.status==='unverified'&&report.error),'回放尚未结束')
  const failures=[]
  const visual=!!report.plan.frame
  if(visual)verifyView(report)
  else assert.equal(report.before?.passed,false,'缺少原版对照')
  for(const path of visual?[]:['play','control']){
    const run=report[path]
    assert.equal(typeof run?.passed,'boolean','缺少回放 '+path)
    const failed=run.trace.filter(row=>row.failed)
    if(run.passed){
      assert.equal(run.trace.length,report.plan[path].length,'回放不完整 '+path)
      assert.equal(failed.length,0)
    }else{
      assert.ok(failed.length,'缺少失败记录')
      for(const {step,failed:field} of failed)failures.push({path,step,field})
    }
  }
  if(report.status==='review'){
    if(!visual)verifyWorld(report)
    assert.ok(report.patch,'缺少补丁摘要')
  }else{
    // Build errors, crashes and invalid comparisons are not gameplay feedback.
    assert.ok(failures.length,'没有可复核的操作差异')
  }
  return failures
}

export function worldDecision(report,review,attempt){
  assert.ok(Number.isInteger(attempt)&&attempt>=1&&attempt<=maxAttempts,'无效的开发次数')
  const failures=worldEvidence(report)
  assert.ok(review?.screenshots===true&&review.extra?.trim(),'须先完成截图复核和独立试玩')
  if(report.status==='review')assert.equal(review.patch,report.patch,'补丁复核对象不匹配')
  else assert.equal(review.verdict,'reject','未通过回放，不能批准')
  const status=reviewDecision(review,report.candidate,attempt)
  return {status,attempt,candidate:report.candidate,patch:report.patch??null,failures,reason:review.reason,extra:review.extra}
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [dir,attempt]=process.argv.slice(2)
  const read=name=>readFileSync(join(dir,name),'utf8')
  const report=JSON.parse(read('report.json'))
  assert.equal(sha(read('candidate.json')),report.candidate,'候选已改变')
  if(report.plan.frame)for(const key of ['before','after'])
    assert.equal(sha(readFileSync(join(dir,key+'.png'))),report[key].digest,'对照图已改变')
  if(report.patch)assert.equal(sha(read('review.patch')),report.patch,'补丁已改变')
  const result=worldDecision(report,JSON.parse(read('review.json')),Number(attempt))
  writeFileSync(join(dir,'decision.json'),JSON.stringify(result,null,2)+'\n')
  console.log(result.status)
}
