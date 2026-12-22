import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {candidateFile,designPrompt,patchFiles,playPlan} from '../evolution/playPlan.mjs'
import {gameChecks} from '../evolution/verification.mjs'
import {gamePath} from '../evolution/worldPlan.mjs'
import {originals,worldChanges,worldPrompt,applyWorld,worldPatch} from '../evolution/worldCandidate.mjs'
import {mismatch,verifyWorld} from '../evolution/worldReplay.mjs'
import {cityViews,compareFrames,verifyView} from '../evolution/viewReplay.mjs'
import {sha} from '../evolution/iteration.mjs'
import {worldDecision} from '../evolution/worldDecision.mjs'
import {resumePlay,replayBuild,routeDigest} from '../evolution/playRun.mjs'
import {saveReport} from '../evolution/model.mjs'

const files=['src/controls.js','src/game/fishing.js','src/game/fishing.css','index.html']
const places={zhouqiao:'州桥'}
const plan={kind:'world',id:'river-fishing',place:'zhouqiao',title:'临河垂钓',
  goal:'在桥边钓鱼，随时可以收竿离开',rules:'按 Z 选择钓位，确认后原地持竿，取消后可步行。',files,
  play:[{key:'z'},{click:'抛竿'},{hold:['w',1300],expect:{motion:'still',text:'等鱼上钩'}}],
  control:[{key:'z'},{key:'Escape'},{hold:['w',1300],expect:{motion:'moving',dialog:false}}]}
const validate=changes=>playPlan({...plan,...changes},places,[])

test('排队和复验使用相同的补丁范围，旧提案保留原文件名',()=>{
  const legacy={id:'old-game'}
  assert.equal(candidateFile(legacy),'candidate.js')
  assert.deepEqual(patchFiles({plan:legacy}),['src/game/pastimes/old-game.js'])
  assert.equal(candidateFile(plan),'candidate.json')
  assert.deepEqual(patchFiles({plan,files:['src/controls.js']}),['src/controls.js'])
  assert.deepEqual(patchFiles({scenario:{file:'src/game/almanac.js'}}),['src/game/almanac.js'])
})

test('共享验证限制测试读取范围，并保留巡检和构建失败的具体日志',t=>{
  const out=mkdtempSync(join(tmpdir(),'openkfc-checks-'))
  t.after(()=>rmSync(out,{recursive:true,force:true}))
  const work=join(out,'copy')
  for(const path of ['tests','evolution'])mkdirSync(join(work,path),{recursive:true})
  writeFileSync(join(out,'outside.txt'),'outside')
  writeFileSync(join(work,'tests/game-fixture.test.mjs'),`
    import assert from 'node:assert/strict'
    import {readFileSync} from 'node:fs'
    assert.equal(process.env.HOME,process.cwd())
    assert.ok(!process.env.OPENKFC_MODEL_COMMAND)
    assert.throws(()=>readFileSync('../outside.txt'),{code:'ERR_ACCESS_DENIED'})
  `)
  const checks=gameChecks(work,out,'forecast')
  checks.gameplay()
  assert.match(readFileSync(join(out,'tests.log'),'utf8'),/# fail 0/)
  writeFileSync(join(work,'evolution/probe.mjs'),"console.log(JSON.stringify({results:process.env.OPENKFC_SCENARIO}))")
  assert.equal(checks.survey(false),'forecast')
  assert.ok(!existsSync(join(out,'variations.log')))
  writeFileSync(join(work,'evolution/probe.mjs'),'process.exit(7)')
  assert.throws(()=>checks.survey(false),e=>e.checkFailed===true&&/probe\.log.*\nexit 7/.test(e.message))
  const bin=join(work,'node_modules/vite/bin')
  mkdirSync(bin,{recursive:true})
  writeFileSync(join(bin,'vite.js'),"console.error('fixture build failed'); process.exit(2)")
  assert.throws(()=>checks.build('before-build'),e=>e.checkFailed===true&&/before-build\.log/.test(e.message))
  assert.match(readFileSync(join(out,'before-build.log'),'utf8'),/fixture build failed/)
})

test('开放世界选题不需要回合、独立模块或胜负，开发提示不含验收路线',()=>{
  assert.deepEqual(validate({}),plan)
  const prompt=designPrompt('愿景',places,[],[],files)
  assert.match(prompt,/kind:"world"/)
  assert.match(prompt,/kind:"pastime"/)
  const task=worldPrompt(plan,{'src/controls.js':'existing controller'})
  assert.match(task,/existing controller/)
  assert.doesNotMatch(task,/1300|等鱼上钩|Escape/)
  assert.throws(()=>playPlan(plan,places,[],[{title:plan.title}]))
  for(const change of [{kind:'other'},{place:'unknown'},{files:[]},{files:[...files,files[0]]},
    {control:plan.play},{play:plan.play.slice(0,2)}])assert.throws(()=>validate(change))
})

const scene={kind:'world',id:'eaves',place:'cinema-5',title:'御街檐下',
  goal:'檐下细节可辨',reason:'实景显示檐下细节丢失，影响沿街辨认店面。',rules:'不改变相机和通行。',
  files:['src/style.css'],frame:[10,30,100,50]}

test('固定机位覆盖游戏图库，场景可以单改样式或数据，无需添加玩法',()=>{
  const views=cityViews()
  const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8')
  const groups=main.match(/const routes=\{([^}]+)\}/)[1].split(',').map(x=>x.split(':')[0])
  assert.deepEqual([...new Set(Object.keys(views).map(k=>k.split('-')[0]))].sort(),groups.sort())
  assert.match(views[scene.place],/御街/)
  const make=updates=>playPlan({...scene,...updates},places,[],[],views)
  assert.deepEqual(make({}),scene)
  assert.equal(make({place:'zhouqiao'}).place,'zhouqiao')
  assert.throws(()=>playPlan({...plan,place:scene.place},places,[],[],views))
  for(const patch of [{kind:'pastime'},{place:'cinema-0'},{reason:' '},{play:plan.play},{control:plan.control}])
    assert.throws(()=>make(patch))
  for(const frame of [null,[],[0,1,2],[0,0,0,9],[-1,0,8,9],[1,0,960,540],[0,1,960,540],[0,0,1.2,3]])
    assert.throws(()=>make({frame}))
  const path='src/capital/roofs.json'
  assert.deepEqual(make({files:[path]}).files,[path])
  const edit=(path,find,replace)=>worldChanges({[path]:find},{edits:[{path,find,replace}]})
  assert.deepEqual(edit(path,'[1]','[2]'),{[path]:'[2]'})
  assert.throws(()=>edit(path,'[1]','[];alert()'))
  assert.equal(edit('src/style.css','a{}','b{}')['src/style.css'],'b{}')
})

test('画面变化只进入待审，同机位、截图、额外核查和补丁缺一不可',()=>{
  const before={place:scene.place,camera:[1,2,3,0,0,0,1,54,1,16/9],digest:sha('before')}
  const after={...before,digest:sha('after'),difference:{changed:50,total:5000}}
  const report={plan:scene,status:'review',candidate:sha('edits'),patch:sha('patch'),before,after}
  const review={candidate:report.candidate,patch:report.patch,verdict:'approve',scope:true,regression:true,
    screenshots:true,reason:'檐下细节可辨',extra:'实走御街，核查沿街店面与通行'}
  assert.equal(worldDecision(report,review,1).status,'ready')
  for(const change of [{place:'other'},{camera:[]},{camera:after.camera.toReversed()},{digest:before.digest},
    {difference:{changed:0,total:5000}},{difference:{changed:300,total:300}}])
    assert.throws(()=>verifyView({...report,after:{...after,...change}}))
  for(const change of [{screenshots:false},{extra:''},{patch:sha('other')}])
    assert.throws(()=>worldDecision(report,{...review,...change},1))
})

test('回放拒绝可执行断言、任意选择器、越界操作和单纯文案',()=>{
  for(const step of [{eval:'true'},{selector:'#goal'},{key:';exit'},{move:0},{wait:12100},
    {hold:['q',-1]},{click:''},{key:'x',tap:'钓鱼'},{move:50,expect:{code:'a'}},
    {key:'x',expect:{motion:'still'}},{move:1,expect:{at:[0,0,5000]}}]){
    assert.throws(()=>validate({play:[step,...plan.play]}))
  }
  assert.throws(()=>validate({play:[{key:'z'},{tap:'抛竿',expect:{text:'等鱼上钩'}}]}))
  assert.doesNotThrow(()=>validate({play:[{tap:'垂钓'},{wait:100,expect:{at:[0,8,1],ride:false}}]}))
})

test('观测值同时检查世界位置、位移、余额和界面反馈',()=>{
  const a={x:30,z:-12.6,onPunt:false,coins:0,text:'州桥东埠 乘船'}
  const b={...a,x:29,onPunt:true,text:'直接靠岸'}
  assert.equal(mismatch({motion:'moving',text:'靠岸',absent:'乘船',onPunt:true,coins:0,at:[29,-12,1]},b,a),undefined)
  assert.equal(mismatch({motion:'still'},a,a),undefined)
  for(const [key,value] of Object.entries({text:'不存在',absent:'靠岸',motion:'still',onPunt:false,at:[30,0,1],coins:1})){
    assert.equal(mismatch({[key]:value},b,a),key)
  }
})

test('对照允许中途取消再完成，禁止换起点、原版已满足、漏掉失败路径',()=>{
  const retry=[{key:'z'},{key:'Escape',expect:{dialog:false}},...plan.play]
  assert.doesNotThrow(()=>validate({control:retry}))
  const origin={x:0,y:3,z:8,onPunt:false,coins:0}
  const before={passed:false,origin},play={passed:true,origin},control={passed:true,origin}
  verifyWorld({before,play,control})
  assert.throws(()=>verifyWorld({before:play,play,control}))
  assert.throws(()=>verifyWorld({before,play,control:before}))
  assert.throws(()=>verifyWorld({before,play:{...play,origin:{...origin,x:50}},control}))
})

function setup(t){
  const dir=mkdtempSync(join(tmpdir(),'openkfc-world-test-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const root=join(dir,'original'),work=join(dir,'b')
  for(const path of [root,work]){
    mkdirSync(join(path,'src'),{recursive:true})
    writeFileSync(join(path,files[0]),'// start\n// input\n')
    writeFileSync(join(path,'index.html'),'<main></main>\n')
  }
  return {root,work,base:originals(root,files)}
}
const edits=[
  {path:files[0],find:'// start',replace:"import './game/fishing.js'"},
  {path:files[0],find:'// input',replace:'// $& literal'},
  {path:files[1],replace:"import './fishing.css'\n"},
  {path:files[2],replace:'main {color: gold}\n'},
  {path:'index.html',find:'<main>',replace:'<main>垂钓'}
]

test('同一补丁可新增和修改多个文件，工作区不变，基线或候选漂移即停止',t=>{
  const {root,work,base}=setup(t)
  const changes=worldChanges(base,{edits})
  assert.match(changes[files[0]],/\$& literal/)
  applyWorld(work,base,changes)
  const {patch,digest}=worldPatch(root,work,base,changes)
  assert.equal(sha(patch),digest)
  assert.deepEqual(originals(root,files),base)
  assert.ok(!existsSync(join(root,files[1])))
  writeFileSync(join(work,files[0]),'drift')
  assert.throws(()=>worldPatch(root,work,base,changes))
  writeFileSync(join(work,files[0]),changes[files[0]])
  execFileSync('git',['apply','-'],{cwd:root,input:patch})
  for(const path of files)assert.equal(readFileSync(join(root,path),'utf8'),changes[path])
  assert.throws(()=>worldPatch(root,work,base,changes))
})

test('未授权文件、路径穿越、软链接、重复锚点和空修改不能生成补丁',t=>{
  const {root,base}=setup(t)
  for(const path of ['src/../scripts/a.js','src/../../x.js','/src/a.js','src/dir\\a.js','src/node_modules/a.js',
    'tests/a.js','evolution/replay.mjs','package.json','src/package.json','src/dir/tsconfig.json','vite.config.js','__proto__']){
    assert.equal(gamePath(path),false,path)
    assert.throws(()=>validate({files:[...files,path]}))
  }
  symlinkSync(tmpdir(),join(root,'src/escape'))
  symlinkSync('controls.js',join(root,'src/alias.js'))
  for(const file of ['src/escape/bad.js','src/alias.js'])assert.throws(()=>originals(root,[file]))
  const reject=edit=>assert.throws(()=>worldChanges(base,{edits:[edit]}))
  for(const find of ['','//','missing',undefined])reject({path:files[0],find,replace:'x'})
  reject({path:files[0],find:'start',replace:'start'})
  reject({path:'src/main.js',replace:'bad'})
  reject({path:files[1],replace:'no connection'})
})

test('实时结果精确匹配，风险提示与旧结果分开检查，缺失时不能通过',()=>{
  const row={text:'等漂下沉\n早提会空钩',statuses:['等漂下沉']}
  const expect={status:'等漂下沉',statusAbsent:'空钩'}
  assert.equal(mismatch(expect,row),undefined)
  assert.equal(mismatch({absent:'空钩'},row),'absent')
  assert.equal(mismatch({status:'等漂'},row),'status')
  assert.equal(mismatch(expect,{...row,statuses:['等漂下沉','上次空钩']}),'statusAbsent')
  for(const statuses of [[],undefined])assert.equal(mismatch({statusAbsent:'空钩'},{statuses}),'statusAbsent')
  const path=expect=>[{key:'z'},{key:'z',expect}]
  assert.throws(()=>validate({play:path(expect)}))
  for(const status of [1,{},' ','a'.repeat(81)])assert.throws(()=>validate({play:path({status,coins:0})}))
  assert.doesNotThrow(()=>validate({play:path({...expect,coins:0})}))
})

test('两路回放与独立试玩完成后统一返修，未通过的版本不能交付',()=>{
  const candidate=sha('candidate'),patch=sha('patch')
  const failed=field=>({passed:false,trace:[{step:2,failed:field}]})
  const report={plan,status:'unverified',error:'回放失败',candidate,before:failed('text'),
    play:failed('status'),control:failed('absent')}
  const reject={candidate,screenshots:true,verdict:'reject',reason:'触屏布局重叠',extra:'竖屏实测'}
  for(const partial of [{control:undefined},{error:undefined},{play:{passed:true,trace:[]}}]){
    assert.throws(()=>worldDecision({...report,...partial},reject,1))
  }
  for(const partial of [{screenshots:false},{extra:''},{candidate:sha('other')},{verdict:'approve'}]){
    assert.throws(()=>worldDecision(report,{...reject,...partial},1))
  }
  const decision=worldDecision(report,reject,1)
  assert.equal(decision.status,'develop')
  assert.equal(decision.reason,reject.reason)
  assert.deepEqual(decision.failures,[{path:'play',step:2,field:'status'},{path:'control',step:2,field:'absent'}])
  assert.equal(worldDecision(report,reject,3).status,'failed')
  const passed={passed:true,trace:[{},{},{}],origin:{}}
  const ready={plan,status:'review',candidate,patch,before:{passed:false,origin:{}},play:passed,control:passed}
  const approve={...reject,patch,scope:true,regression:true,verdict:'approve'}
  assert.equal(worldDecision(ready,approve,1).status,'ready')
  assert.throws(()=>worldDecision(ready,{...approve,patch:sha('other')},1))
  assert.equal(worldDecision(ready,{...reject,patch},1).status,'develop')
})

async function launch(t){
  const {chromium}=await import('playwright')
  let browser
  try{browser=await chromium.launch()}catch(error){
    if(!error.message.includes("Executable doesn't exist"))throw error
    t.skip('本机没有 Chromium')
    return
  }
  t.after(()=>browser.close())
  return browser
}

test('浏览器解码截图，只计算指定区域内可见的像素差异',async t=>{
  const browser=await launch(t)
  if(!browser)return
  const page=await browser.newPage({viewport:{width:960,height:540}})
  const blank=await browser.newPage()
  const first=await page.screenshot()
  await page.setContent('<div style="position:absolute;top:30px;left:10px;width:12px;height:8px;background:black"></div>')
  const second=await page.screenshot()
  assert.deepEqual(await compareFrames(blank,first,first,scene.frame),{changed:0,total:5000})
  assert.deepEqual(await compareFrames(blank,first,second,scene.frame),{changed:96,total:5000})
  assert.deepEqual(await compareFrames(blank,first,second,[0,0,10,30]),{changed:0,total:300})
  const crop=await page.screenshot({clip:{x:0,y:0,width:20,height:20}})
  await assert.rejects(compareFrames(blank,first,crop,scene.frame),/画面尺寸/)
})

test('离开弹窗后等待 HUD 恢复可见，真正隐藏的状态仍不可用',async t=>{
  const {observeWorld,settleHud}=await import('../evolution/worldReplay.mjs')
  const browser=await launch(t)
  if(!browser)return
  const page=await browser.newPage()
  const css=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8')
  await page.setContent('<html id="blade"><style>'+css('style.css')+css('game/wind.css')+
    '</style><body><div id="hud"><div role="status">已上船</div><div role="status" hidden>旧状态</div></div><dialog open>选站</dialog></body></html>')
  await page.evaluate(()=>{
    window.__blade={travel:{state:{p:{x:0,y:0,z:0}}},game:()=>({inventory:{coins:0},gameSeconds:4140,revision:2,dirty:true})}
    document.getElementById('hud').getBoundingClientRect()
    document.querySelector('dialog').close()
  })
  await page.evaluate(settleHud)
  const {statuses,gameSeconds,revision,dirty}=await page.evaluate(observeWorld)
  assert.deepEqual(statuses,['已上船'])
  assert.deepEqual([gameSeconds,revision,dirty],[4140,2,true])
  await page.evaluate(()=>document.getElementById('hud').style.display='none')
  await page.evaluate(settleHud)
  assert.deepEqual((await page.evaluate(observeWorld)).statuses,[])
})


test('只恢复已中断的原候选，拒绝运行中、已结束、替换目标与软链接',t=>{
  const root=mkdtempSync(join(tmpdir(),'openkfc-resume-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const out=mkdtempSync(join(root,'run-'))
  const report={plan,status:'running',candidate:sha('code')}
  const write=(name,data)=>writeFileSync(join(out,name),data)
  write('goal.json',JSON.stringify(plan))
  write('candidate.json','code')
  saveReport(out,report)
  assert.deepEqual(resumePlay(out,root).report,report)
  assert.throws(()=>resumePlay(out),/本机/)
  saveReport(out,{...report,pid:process.pid})
  assert.throws(()=>resumePlay(out,root),/仍在运行/)
  saveReport(out,{...report,status:'review'})
  assert.throws(()=>resumePlay(out,root),/结束/)
  saveReport(out,report)
  write('candidate.json','changed')
  assert.throws(()=>resumePlay(out,root),/候选/)
  write('candidate.json','code')
  write('goal.json','{}')
  assert.throws(()=>resumePlay(out,root),/目标/)
  symlinkSync(tmpdir(),join(out,'.work'))
  assert.throws(()=>resumePlay(out,root),/链接/)
})

test('自主选中的登记修复在复盘中断后只恢复复盘，仍核对原候选',t=>{
  const root=mkdtempSync(join(tmpdir(),'openkfc-review-repair-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const out=mkdtempSync(join(root,'run-')),scenario={id:'forecast',file:'src/game/almanac.js'}
  writeFileSync(join(out,'trace.json'),'{}')
  writeFileSync(join(out,'goal.json'),JSON.stringify(scenario))
  writeFileSync(join(out,'candidate.js'),'fixed')
  saveReport(out,{scenario,generated:true,status:'review',candidate:sha('fixed')})
  assert.equal(resumePlay(out,root).reviewOnly,true)
  writeFileSync(join(out,'candidate.js'),'different')
  assert.throws(()=>resumePlay(out,root),/候选发生变化/)
  saveReport(out,{scenario,generated:true,status:'rejected'})
  assert.equal(resumePlay(out,root).reviewOnly,true)
})

test('恢复按整条回放复用，构建、操作、截图、实测结果变化或缺失均失效',t=>{
  const out=mkdtempSync(join(tmpdir(),'openkfc-replay-'))
  t.after(()=>rmSync(out,{recursive:true,force:true}))
  const web=join(out,'dist')
  mkdirSync(web)
  const build=contents=>{
    writeFileSync(join(web,'index.html'),contents)
    return replayBuild(web)
  }
  const result={passed:true,trace:plan.play.map((_,i)=>({step:i+1,observed:{text:'OK'}}))}
  const digest=(contents='game',goal=plan,data=result)=>routeDigest(build(contents),goal,'play',data,out)
  assert.equal(digest(),undefined)
  const shot=join(out,'play-3.jpg')
  writeFileSync(shot,'original image')
  const key=digest()
  assert.ok(key)
  assert.equal(digest(),key)
  assert.notEqual(digest('changed'),key)
  assert.notEqual(digest('game',{...plan,title:'changed'}),key)
  assert.equal(digest('game',plan,{passed:true,trace:result.trace.slice(1)}),undefined)
  assert.notEqual(digest('game',plan,{...result,passed:false}),key)
  writeFileSync(shot,'changed')
  assert.notEqual(digest(),key)
})
