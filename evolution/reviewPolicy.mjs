// Classify the patch the host actually checked. A proposal, an Issue or the
// reviewing model cannot opt into a lower tier by labelling its own work.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {reviewDecision,sha} from './iteration.mjs'

export const maxReviewRetries=3
export const retryFile='review-retries.json'

export function retryState(row,report){
  const path=join(row.out,retryFile)
  if(!existsSync(path))return {attempts:0,history:[]}
  const {attempts,history}=JSON.parse(readFileSync(path,'utf8'))
  assert.ok(Number.isInteger(attempts)&&attempts>=0&&attempts<=maxReviewRetries&&
    Array.isArray(history)&&history.length>0&&history.length<=attempts+1,'补测记录无效')
  for(const [i,entry] of history.entries()){
    assert.ok(entry.verdict==='retry'&&entry.risk==='high'&&entry.patch===row.data.patch&&
      entry.candidate===report.candidate&&entry.reason?.trim()&&Number.isInteger(entry.retries)&&
      (i===0?entry.retries===0:entry.retries>history[i-1].retries)&&entry.retries<=attempts,'补测记录与候选不符')
    assert.deepEqual(entry.request,row.data.request,'补测期间授权记录已改变')
  }
  return {attempts,history}
}

const scenery=/^src\/(?:(?:architecture|capital|lighting|surfaces|trees|market|workshops)\/|(?:architecture|autumn|city|flagstones|footing|groundcover|horizon|lamplight|layout|market|paving|ridges|setDressing|trees|walks|simulation\/spatial)\.js$)/
const spatial=/contact|collision|collider|obstacle|passage|footing|walk|road|paving|layout|spatial|plan\.|boundary|blocker/i
const core=/inventory|(?:save|load|export|import)Game|save(?:Data|State)|session|coins|reward|payment|economy|wallet|transaction|purchase|gameSeconds|localStorage|sessionStorage|indexedDB|\/game\//i
const privileged=/\b(?:globalThis|window|document|navigator|location|fetch|XMLHttpRequest|WebSocket|Worker|eval|Function|__blade|innerHTML|constructor|__proto__|sendBeacon|postMessage)\b|\bimport\s*\(|https?:|@import|\\u[\da-fA-F{]/

export function reviewRisk({report,files,input}){
  if(report.scenario||report.plan?.kind!=='world'||!files.length)return 'high'
  if(files.some(file=>!file.endsWith('.css')&&(!scenery.test(file)||core.test(file)||/\/save\./i.test(file))))return 'high'
  // Look at removals too. Unchanged hunk context often contains nearby logic.
  const edits=input.split('\n').filter(line=>/^[+-]/.test(line)&&!/^(---|\+\+\+) /.test(line)).join('\n')
  if(!edits||core.test(edits)||privileged.test(edits))return 'high'
  return !report.plan.frame||files.some(file=>spatial.test(file))||spatial.test(edits)?'medium':'low'
}

// Keep mechanical acceptance separate from a model's judgement of intent.
// Re-evaluate eligibility at publication and when recovering a lost receipt.
export function checkApproval({report,files,input},audit){
  if(audit.method==='checks'){
    const risk=reviewRisk({report,files,input})
    assert.ok(risk!=='high'&&risk===audit.risk,'补丁不符合自动放行范围')
    assert.ok(report.status==='review'&&audit.verdict==='approve'&&audit.candidate===report.candidate&&
      audit.patch===report.patch&&audit.patch===sha(input),'自动验收对象不匹配')
    assert.ok(audit.retries===0&&audit.report&&audit.replay&&Object.keys(audit.images).length>=2,'缺少自动验收记录')
  }else{
    assert.equal(reviewDecision(audit,report.candidate,1),'ready','缺少批准')
    assert.ok(typeof audit.extra==='string'&&audit.extra.trim()&&audit.extra.length<=1500,'缺少独立复验观察')
    if(report.request)assert.equal(audit.requestMet,true,'审核未确认达成 Issue 目标')
  }
  if(report.request)assert.deepEqual(audit.request,report.request,'Issue 授权记录已改变')
}
