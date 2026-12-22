import assert from 'node:assert/strict'
import {verifyWorld} from './worldReplay.mjs'
import {readFileSync} from 'node:fs'
import {transformSync} from 'esbuild'
import {getQuickJS,shouldInterruptAfterDeadline} from 'quickjs-emscripten'

// Neither generated game code nor learned checks are imported into Node.
// A fresh Wasm runtime per example has no host callbacks or module loader.
export async function checkGame(tool,source,plan,replay=null,stage='补测'){
  const code=source===null?'const game=null':transformSync(source,{format:'iife',globalName:'game'}).code
  const js=await getQuickJS()
  let result
  try{
    result=js.evalCode(`${code}\n${tool}\nJSON.stringify(check(game,${JSON.stringify(plan)},${JSON.stringify(replay)}))`,{
      memoryLimitBytes:16*1024*1024,shouldInterrupt:shouldInterruptAfterDeadline(Date.now()+1500)
    })
  }catch(error){
    // QuickJS exports guest exceptions as plain objects.
    throw Error(stage+'失败 '+(error?.message??String(error)),{cause:error})
  }
  assert.ok(typeof result==='string'&&result.length<=4096,'补测结果过大或无效')
  const checks=JSON.parse(result)
  assert.ok(Array.isArray(checks)&&checks.every(x=>typeof x==='string'&&x.trim()),'补测须返回证据字符串数组')
  return checks
}

// A cheap rehearsal uses the submitted paths verbatim. Only Chromium can
// verify the actual game, controls and visible feedback.
export function preflight(source,plan){
  function check(game,plan){
    const paths=[['won',plan.win,'won'],['lost',plan.lose,'lost'],
      ...(plan.extra??[]).map(({steps,expect},i)=>['extra-'+(i+1),steps,expect])]
    return paths.map(([name,steps,expect])=>{
      let state=game.start({round:0,place:'',time:'',weather:''})
      let view=game.view(state)
      for(const [i,key] of steps.entries()){
        const where=name+' 第'+(i+1)+'步操作 '+key
        if(view.status!=='playing'||key>view.actions.length||view.disabled?.includes(key))
          throw Error(where+' 不可用')
        state=game.act(state,key)
        view=game.view(state)
        if(view.status!==(i+1===steps.length?expect:'playing'))
          throw Error(where+' 后为 '+view.status+'，预期第'+steps.length+'步首次 '+expect+'。'+String(view.message??'').slice(0,160))
      }
      return name+' 第'+steps.length+'步 '+expect
    })
  }
  return checkGame(check,source,plan,null,'路径预演')
}

// Mutate one fixture in memory. A syntax error, timeout or accidental
// TypeError is not an assertion, and an old check catching it is not a gain.
function modified(input,probe){
  assert.ok(probe&&typeof probe==='object','工具改进缺少反例')
  const [source,plan,replay]=input
  if(source!==null){
    const {find,replace}=probe
    assert.ok(typeof find==='string'&&find&&find.length<=500&&source.split(find).length===2&&
      typeof replace==='string'&&replace.length<=500&&find!==replace,'回合制玩法反例须替换一处唯一源码')
    return [source.replace(find,()=>replace),plan]
  }
  const {path,step,field,value}=probe
  assert.ok(['play','control'].includes(path)&&Number.isInteger(step)&&typeof field==='string','无效轨迹反例')
  const copy=structuredClone(replay)
  const row=copy[path].trace.find(x=>x.step===step)?.observed
  assert.ok(row&&Object.hasOwn(row,field)&&typeof row[field]===typeof value&&
    (Array.isArray(row[field])?Array.isArray(value)&&value.every(x=>typeof x==='string'):value!==null),
    '反例只能替换一个现有观测值，且类型不变')
  assert.notDeepEqual(row[field],value,'反例没有产生变化')
  row[field]=value
  return [null,plan,copy]
}

// When the reviewer found a real defect, the submitted game is the
// counterexample and the in-memory edit supplies the passing control.
function examples(input,probe){
  const copy=modified(input,probe)
  return probe.fix===true?[copy,input]:[input,copy]
}

async function detected(tool,input){
  try{await checkGame(tool,...input)}catch(error){
    if(error.cause?.name==='Error'&&error.cause.message)return error.cause.message.slice(0,500)
    throw error
  }
}

// Updates must retain checks for both the module and replay contracts.
async function regressionChecks(previous,tool,prior){
  const source=readFileSync(new URL('../src/game/pastimes/jinming-regatta.js',import.meta.url),'utf8')
  const plan={id:'jinming-regatta',limit:8,win:[1,2,3,1,1,2,1,2],lose:[1,2,3,1,1,2,1,1]}
  const game=[source,plan]
  const status='已上船',steps=[{key:'c',expect:{status}}]
  const route={passed:true,trace:[{step:1,observed:{text:status,statuses:[status]}}]}
  const world=[null,{kind:'world',play:steps,control:steps},{before:{passed:false,trace:[]},play:route,control:structuredClone(route)}]
  const cases=[
    [game,{find:'function act(state,choice){',replace:'function act(state,choice){if(choice===0)return {...state,beat:99}'}],
    [game,{find:'const current=Number(flow[beat])',replace:'const current=Number(flow[beat]);state.last=choice'}],
    [world,{path:'play',step:1,field:'statuses',value:[]}],
    ...prior
  ]
  const evidence=[]
  for(const [input,probe] of cases){
    const [good,bad]=examples(input,probe)
    await checkGame(tool,...good)
    if(await detected(previous,bad)){
      const message=await detected(tool,bad)
      assert.ok(message,'新检查漏掉了已有反例')
      evidence.push(message)
    }
  }
  return evidence
}

export async function verifyTool(previous,tool,probe,input,prior=[]){
  const [good,bad]=examples(input,probe)
  const checks=await checkGame(tool,...good)
  assert.ok(checks.length,'新检查没有在正常样本上产生证据')
  await checkGame(previous,...bad)
  const caught=await detected(tool,bad)
  assert.ok(caught,'新检查没有识别反例')
  return {[probe.fix===true?'corrected':'candidate']:checks,probe,caught,retained:await regressionChecks(previous,tool,prior)}
}

// Keep diagnostics even on failed paths. The original decision always runs.
export async function checkWorld(tool,report){
  const {plan,before,play,control}=report
  try{
    report.checks=await checkGame(tool,null,plan,{before,play,control})
  }catch(error){
    report.checkError=error.message
  }
  verifyWorld(report)
  if(report.checkError)throw Error(report.checkError)
}
