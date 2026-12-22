// A repair selected during normal play and an explicit --repair request share
// the same trusted goal, candidate format and before/after comparison.
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {lookup,repairPrompt,selection} from './catalog.mjs'
import {filesBySystem} from './experiments.mjs'
import {generateCandidate,finishRound,save,saveReport} from './model.mjs'
import {runScenario,scenarioDirectory} from './evolve.mjs'

export async function replayRepair(out,report,input){
  const {choices,samples,evidence}=report
  const {scenario,reason}=selection(input,choices,samples)
  Object.assign(report,{scenario,reason})
  assert.ok(typeof input.candidate==='string'&&input.candidate.trim(),'缺少修复候选')
  const candidate=join(out,'candidate.js')
  save(out,'goal.json',scenario)
  save(out,'selection.json',{reason,choices,evidence})
  writeFileSync(candidate,input.candidate)
  console.log('选题',scenario.title,reason)
  await runScenario(out,report,{candidate})
}

export async function repairOnly(choices){
  const report={status:'skipped',choices,samples:[]}
  if(!choices.length){
    console.log('采集手记、听风与观象界面')
    const scan={}
    report.evidence=scenarioDirectory()
    await runScenario(report.evidence,scan,{discover:true})
    saveReport(report.evidence,scan)
    assert.equal(scan.status,'explored','无法采集修复样本 '+report.evidence)
    report.samples=scan.stages[0].observation.samples
  }
  const read=path=>readFileSync(path,'utf8')
  const files=choices.length?choices.map(({id})=>[id,lookup(id).file]):Object.entries(filesBySystem)
  const sources=Object.fromEntries(files.map(([id,file])=>[id,{file,code:read(file)}]))
  const prompt=repairPrompt(read('evolution/VISION.md')+'\n'+read('evolution/RULES.md'),choices,report.samples,sources)
  mkdirSync('artifacts/evolution',{recursive:true})
  const out=mkdtempSync('artifacts/evolution/repair-')
  console.log('Evidence:',out)
  const temp=mkdtempSync(join(tmpdir(),'openkfc-repair-'))
  let answer
  try{
    answer=generateCandidate(temp,prompt,join(temp,'answer.json'),{out})
  }finally{rmSync(temp,{recursive:true,force:true})}
  report.generated=true
  try{
    const input=JSON.parse(answer)
    if(input!==null)await replayRepair(out,report,input)
    else console.log('本轮没有值得修改的目标')
    return report.status
  }catch(error){
    report.status='unverified'
    report.error=error.message
    throw error
  }finally{
    await finishRound(out,report)
  }
}
