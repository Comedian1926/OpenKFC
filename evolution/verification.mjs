// Each candidate is tested in a fresh copy. Never copy local model settings,
// historical evidence or Git metadata into the game under test.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {cpSync,lstatSync,readdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {acceptancePlan,acceptanceRecord} from './acceptance.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const inputs=['package.json','index.html','vite.config.js','src','public','scripts','tests','evolution','node_modules']

export function copyGame(work){
  for(const name of inputs)cpSync(join(root,name),join(work,name),{recursive:true,verbatimSymlinks:true})
}

export function gameChecks(work,out,scenario){
  const web=join(work,'dist')
  const env={PATH:process.env.PATH,HOME:work,LANG:'C.UTF-8'}
  if(scenario)env.OPENKFC_SCENARIO=scenario
  const permissions=['--permission','--allow-fs-read='+work]
  const testArgs=[...permissions,'--experimental-test-isolation=none','--test','--test-reporter=tap']
  function run(name,args){
    const log=join(out,name+'.log')
    console.log(name)
    const result=spawnSync(process.execPath,args,{cwd:work,env,encoding:'utf8',timeout:300000,maxBuffer:8*1024*1024})
    writeFileSync(log,(result.stdout||'')+(result.stderr||''))
    if(result.error)throw result.error
    if(result.status!==0){
      const detail=result.stderr||result.stdout||result.signal||'exit '+result.status
      const error=Error(name+' failed, see '+log+'\n'+detail.slice(-1800))
      // A failed assertion can inform a retry. A killed process is inconclusive.
      error.checkFailed=result.status!==null
      throw error
    }
    return result.stdout
  }
  function tests(){
    return readdirSync(join(work,'tests')).filter(name=>name.endsWith('.test.mjs'))
  }
  return {
    web,
    build(name='build'){
      run(name,['node_modules/vite/bin/vite.js','build','--base=./','--outDir',web,'--emptyOutDir'])
    },
    gameplay(){
      const files=tests().filter(name=>name.startsWith('game-'))
      assert.ok(files.length,'缺少游戏测试')
      run(scenario?'tests':'game-tests',[...testArgs,...files.map(name=>'tests/'+name)])
    },
    accept(report,patch){
      const selection=acceptancePlan(report,patch)
      console.log('基础验收',JSON.stringify(selection))
      // Graphics suites configure module-level flags, so run each in a fresh process.
      const logs=[]
      for(const file of selection.tests){
        assert.ok(lstatSync(join(work,'tests',file)).isFile(),'缺少基础验收文件 '+file)
        const log=run(file,[...testArgs,'tests/'+file])
        if(scenario)logs.push(log)
      }
      // The registered repair workflow also seals a combined log.
      if(scenario)writeFileSync(join(out,'tests.log'),logs.join('\n'))
      return acceptanceRecord(out,selection)
    },
    survey(candidate){
      const scan=JSON.parse(run('probe',[...permissions,'evolution/probe.mjs']))
      if(candidate)run('variations',[...testArgs,'evolution/variations.mjs'])
      return scan.results
    }
  }
}
