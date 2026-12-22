import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {improved,scenarios} from './catalog.mjs'

export const sha=data=>createHash('sha256').update(data).digest('hex')
export const maxAttempts=3

// Project only trusted fields. An issue cannot supply a path, instruction or test.
export function selectIssue(issues,id){
  const pool=issues.filter(i=>!i.pull_request&&i.state==='open'&&i.title.startsWith('['+id+']')&&
    Number.isSafeInteger(i.number)&&i.number>0)
  const labels=i=>i.labels.map(l=>l.name)
  if(pool.some(i=>labels(i).some(l=>['ai-paused','ai-working'].includes(l))))
    throw Error('该场景已暂停或有人处理')
  const ranked=pool.map(i=>({number:i.number,priority:labels(i).includes('ai-ready')?1:0,
    votes:i.reactions?.['+1']??0}))
  return ranked.sort((a,b)=>b.priority-a.priority||b.votes-a.votes||a.number-b.number)[0]??null
}

// Player reports only prioritize observed failures. No raw issue content
// crosses this boundary. Local runs can choose between observed findings.
export function shortlist(results,issues=[],history=[],pending=[]){
  const blocked=[],choices=[]
  for(const {id} of scenarios){
    const r=results[id]
    assert.ok(r?.samples>0&&Number.isSafeInteger(r.failures)&&r.failures>=0&&r.failures<=r.samples,'缺少扫描结果 '+id)
    const prefix='['+id+']'
    const matching=issues.filter(i=>i.state==='open'&&i.title.startsWith(prefix))
    if(pending.includes(id)||matching.some(i=>i.pull_request||i.labels.some(l=>['ai-working','ai-paused'].includes(l.name)))){
      blocked.push(id)
      continue
    }
    if(!r.failures)continue
    const issue=selectIssue(matching,id)
    const age=history.findIndex(row=>row.scenario===id)
    choices.push({id,issue,age:age===-1?history.length:age,observation:r})
  }
  choices.sort((a,b)=>Number(!!b.issue)-Number(!!a.issue)||
    (a.issue&&b.issue?(b.issue.priority-a.issue.priority||b.issue.votes-a.issue.votes||a.issue.number-b.issue.number):0)||b.age-a.age)
  return {choices,blocked}
}

export function canStart(history,base,now){
  const last=history[0]
  if(last&&['develop','review'].includes(last.status)&&now-last.started<7200000)
    throw Error('上一轮仍在处理')
  if(history.slice(0,3).filter(r=>['failed','develop','review'].includes(r.status)).length===3)
    throw Error('连续三轮失败或中断，暂停并人工排查')
  if(history.some(r=>r.base===base&&['ready','published'].includes(r.status)))
    throw Error('同一基线已有待审提案')
}

export function checkComparison(report,scenario,base,candidate){
  assert.equal(report.status,'review')
  assert.deepEqual(report.scenario,scenario)
  assert.equal(report.base,base,'基线不匹配')
  assert.equal(report.candidate,sha(candidate),'候选已变化')
  assert.notEqual(report.base,report.candidate)
  assert.deepEqual(report.stages.map(s=>s.stage),['before','attempt-1'])
  const [before,after]=report.stages.map(s=>s.observation)
  assert.ok(improved(scenario,before,after),'目标未改善或其他场景退化')
  assert.equal(after.tower.action,'查看巡街图')
  assert.equal(after.ground.action,'交付药包')
  assert.equal(after.signed.inventory.coins,20)
  assert.deepEqual(after.restored.inventory,after.signed.inventory)
  return {before,after}
}

export function reviewDecision(review,candidate,attempt){
  assert.equal(review.candidate,candidate,'复核对象不匹配')
  assert.ok(typeof review.reason==='string'&&review.reason.trim(),'缺少复核理由')
  assert.ok(['approve','reject'].includes(review.verdict),'缺少独立复核结论')
  if(review.verdict==='reject')return attempt<maxAttempts?'develop':'failed'
  for(const check of ['scope','screenshots','regression'])assert.equal(review[check],true,check)
  return 'ready'
}
