// Each candidate is tested in a fresh copy. Never copy local model settings,
// historical evidence or Git metadata into the game under test.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {cpSync,readdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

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
  const testArgs=[...permissions,'--experimental-test-isolation=none','--test']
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
    world(){
      // Graphics suites configure module-level flags, so run each in a fresh process.
      const files=tests().filter(name=>!['iteration.test.mjs','world-play.test.mjs'].includes(name))
      assert.ok(files.length,'缺少城市测试')
      for(const file of files)run(file,[...testArgs,'tests/'+file])
    },
    survey(candidate){
      const scan=JSON.parse(run('probe',[...permissions,'evolution/probe.mjs']))
      if(candidate)run('variations',[...testArgs,'evolution/variations.mjs'])
      return scan.results
    }
  }
}
