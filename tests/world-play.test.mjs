import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {cpSync,existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {buildSync} from 'esbuild'
import {candidateFile,designPrompt,patchFiles,playPlan} from '../evolution/playPlan.mjs'
import {gameChecks} from '../evolution/verification.mjs'
import {acceptancePlan,verifyAcceptance} from '../evolution/acceptance.mjs'
import {gamePath} from '../evolution/worldPlan.mjs'
import {originals,worldChanges,worldPrompt,applyWorld,worldPatch} from '../evolution/worldCandidate.mjs'
import {drawWorld,mismatch,observeWorld,trackPlace,verifyBaseline,verifyWorld,worldReplay} from '../evolution/worldReplay.mjs'
import {checkRail,checkSail,checkWalk,crossings,geoFile,geoImage,geoViews,geographyImages,geographyProfile,
  geographyScope,geographySummary,streets,verifyGeography} from '../evolution/geography.mjs'
import {frameSample,presentedView,stableFrame} from '../evolution/geographyReplay.mjs'
import {cityViews,compareFrames,verifyView} from '../evolution/viewReplay.mjs'
import {sha} from '../evolution/iteration.mjs'
import {worldDecision} from '../evolution/worldDecision.mjs'
import {resumePlay,replayBuild,routeDigest} from '../evolution/playRun.mjs'
import {reviewImages} from '../evolution/agentReview.mjs'
import {saveReport} from '../evolution/model.mjs'

const files=['src/controls.js','src/game/fishing.js','src/game/fishing.css','index.html']
const places={zhouqiao:'州桥'}
const plan={kind:'world',id:'river-fishing',place:'zhouqiao',title:'临河垂钓',
  goal:'在桥边钓鱼，随时可以收竿离开',rules:'按 Z 选择钓位，确认后原地持竿，取消后可步行。',files,
  play:[{key:'z'},{click:'抛竿'},{hold:['w',1300],expect:{motion:'still',text:'等鱼上钩'}}],
  control:[{key:'z'},{key:'Escape'},{hold:['w',1300],expect:{motion:'moving',dialog:false}}]}
const validate=changes=>playPlan({...plan,...changes},places,[])

test('地图操作仅可校准基本朝向、按地名追踪，必须另查实际状态',()=>{
  const play=[{face:'北'},{key:'m'},{track:'御街',expect:{tracking:'御街'}},
    {hold:['w',500],expect:{at:[0,7.5,1],location:'州桥',tracking:false}}]
  assert.deepEqual(validate({play}).play,play)
  for(const bad of [{face:'西北'},{face:0},{track:''},{track:['御街']},{track:'州桥',key:'m'},
    {key:'m',expect:{location:false}},{key:'m',expect:{tracking:true}}])
    assert.throws(()=>validate({play:[bad,...play]}))
  assert.throws(()=>validate({play:play.slice(0,-1)}),/世界状态/)
  assert.equal(mismatch({location:'御街'},{location:'景龙门',text:'御街'}),'location')
  assert.equal(mismatch({tracking:false},{tracking:null}),'tracking')
})

test('地图与桥梁回放由实际补丁选择，旧画面计划不能省略专项证据',()=>{
  const report={plan:{...plan,frame:[0,0,40,40]},files:['src/river.js']}
  assert.equal(geographyProfile(report.files),'bridge')
  assert.equal(geographyProfile(['src/architecture/bianRail.js']),'bridge')
  assert.equal(geographyProfile(['src/freightLanding.js']),'bridge')
  assert.equal(geographyProfile(['src/game/atlasView.js','src/capital/survey.js']),'bridge')
  assert.equal(geographyProfile(['src/capital/visitLinks.json']),'map')
  assert.equal(geographyProfile(['src/architecture/commissions.js']),undefined)
  assert.deepEqual(geographyImages({...report,files:['src/capital/hall.js']}),[])
  assert.ok(geographyImages(report).includes('geo-before-east.jpg'))
  assert.ok(geographyImages(report).includes('geo-after-under.jpg'))
  assert.ok(!geographyImages(report).includes('geo-after-decks.jpg'))
  assert.throws(()=>verifyGeography(report,'.'),/缺少对应/)
  const shared={...report,files:['src/main.js']}
  assert.ok(geographyImages(shared,['bridge']).includes('geo-after-decks.jpg'))
  assert.throws(()=>verifyGeography(shared,'.',['bridge']),/缺少对应/)
})

test('局部专项只回放受影响的线路，共用数据、混改和补测保留完整对照',()=>{
  const rail=['src/architecture/zhouRail.js'],boat=['src/game/boatPanel.js']
  const all=geographyScope(['src/layout.js'])
  assert.deepEqual(all.scope,{streets:[0,1,2,3],bridges:[0,1,2,3,4,5,6],sail:true,legacy:true})
  assert.deepEqual(geographyScope(rail).scope,{streets:[0],bridges:[0],sail:true,legacy:false})
  assert.deepEqual(geographyScope(boat).scope,{streets:[],bridges:[],sail:true,legacy:false})
  assert.deepEqual(geographyScope(boat,'-nearBridge(x,z)'),all)
  assert.deepEqual(geographyImages({plan,files:boat}),['geo-before-under.jpg','geo-after-under.jpg'])
  assert.deepEqual(geographyScope(['src/atlas.js']).scope,{streets:[0],bridges:[],sail:false,legacy:false})
  assert.deepEqual(geographyScope(['src/river.js']).scope,{...all.scope,streets:[0],legacy:false})
  assert.deepEqual(geographyScope(rail,'',['bridge']),all)
  assert.deepEqual(geographyScope([...rail,'src/atlas.js']),all)
  assert.deepEqual(geographyScope(rail,'-saveGame()'),all)
  assert.deepEqual(geographyScope(['src/main.js'],'-nearBridge(x,z)'),all)
  assert.equal(geographyScope(['src/main.js'],' nearBridge(x,z)\n--- a/src/river.js'),undefined)
})

test('基础选测取真实改动、依赖和增删行的并集，未改文件和提案文字不能指定测试',()=>{
  const rail='src/architecture/zhouRail.js',save='src/game/save.js'
  const base={[rail]:'old',[save]:'existing'}
  const changes=worldChanges(base,{edits:[{path:rail,find:'old',replace:'new'}]})
  const report={plan:{...plan,goal:'saveGame',files:[rail,save],tests:['anything']},files:Object.keys(changes)}
  const bridge=acceptancePlan(report,'--- a/saveGame\n+++ b/inventory\n createClock()')
  assert.deepEqual(bridge,{tests:['bianPassenger.test.mjs','bianTravel.test.mjs','bridge-deck.test.mjs']})
  const mixed=acceptancePlan(report,'-saveGame()\n+trackPlace()')
  for(const name of ['atlas-camera','bridge-deck','game-clock','game-session','game-inventory','roaming'])
    assert.ok(mixed.tests.includes(name+'.test.mjs'),name)
  assert.deepEqual(mixed.tests,[...new Set(mixed.tests)].sort())
  const shared=acceptancePlan({plan,files:['src/capital/survey.js']})
  assert.ok(shared.tests.includes('cast150.test.mjs')&&shared.tests.includes('city-library.test.mjs'))
  assert.ok(!shared.fallback)
  const unknown=acceptancePlan({plan,files:[rail,'src/unknown.js']},'+makeBridge()')
  assert.match(unknown.fallback,/unknown/)
  assert.ok(unknown.tests.includes('pastime.test.mjs')&&!unknown.tests.includes('iteration.test.mjs'))
  assert.ok(!unknown.tests.includes('world-play.test.mjs'))
  assert.throws(()=>acceptancePlan({plan}),/缺少基础验收改动范围/)
})

test('独立玩法和登记修复选自己的测试，修复代码碰及读档时追加存档验证',()=>{
  assert.deepEqual(acceptancePlan({plan:{id:'board'}},'+score=coins'),{tests:['pastime.test.mjs']})
  const report={scenario:{file:'src/game/almanac.js'}}
  assert.deepEqual(acceptancePlan(report).tests,['game-clock.test.mjs','game-time-wheel.test.mjs'])
  assert.ok(acceptancePlan(report,'-loadGame()').tests.includes('game-session.test.mjs'))
})

test('依赖分析只读取原版，保留多级和动态导入，解析失败时回退且不执行测试代码',async t=>{
  const root=mkdtempSync(join(tmpdir(),'openkfc-graph-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  cpSync(new URL('../evolution',import.meta.url),join(root,'evolution'),{recursive:true})
  symlinkSync(new URL('../node_modules',import.meta.url),join(root,'node_modules'),'dir')
  const tests=join(root,'tests'),src=join(root,'src')
  mkdirSync(tests)
  mkdirSync(src)
  writeFileSync(join(src,'leaf.js'),'export const x=1')
  writeFileSync(join(src,'entry.js'),"import('./leaf.js?off')")
  writeFileSync(join(tests,'selected.test.mjs'),"import '../src/entry.js';throw Error('不得执行')")
  writeFileSync(join(tests,'other.test.mjs'),'')
  const {acceptancePlan:choose}=await import(join(root,'evolution/acceptance.mjs'))
  const report={plan,files:['src/leaf.js']}
  assert.deepEqual(choose(report),{tests:['selected.test.mjs']})
  writeFileSync(join(src,'entry.js'),"import './absent.js'")
  assert.deepEqual(choose(report),{tests:['other.test.mjs','selected.test.mjs'],fallback:'无法解析测试依赖'})
})

test('宿主固定检查点与游戏中七座桥的基址及两座城门相符',async()=>{
  const {bridges,nearBridge,deckY}=await import('../src/layout.js')
  const {portals}=await import('../src/capital/plan.js')
  for(const [name,x,z,run,width,rise] of crossings){
    const bridge=bridges.find(b=>b.x===x&&b.z===z)
    assert.ok(bridge,name)
    assert.deepEqual([bridge.name??name,bridge.run,bridge.width,deckY(bridge,z)],[name,run,width,rise])
    for(const side of [-1,1])assert.equal(nearBridge(x+side*(width/2-.5),z),bridge)
  }
  for(const [x,,stops] of streets)for(const [z,name] of stops){
    if(name?.endsWith('门'))assert.ok(portals.some(p=>p.name===name&&p.x===x&&p.z===z),name)
  }
})

test('步行记录必须连续且有桥面承托，侧栏必须挡住侧移',()=>{
  const span=crossings[0]
  const points=Array.from({length:401},(_,i)=>{
    const z=20-i/10
    return [4,4.2*Math.max(0,1-(z/18)**2),z,false,0]
  })
  const walk=p=>checkWalk({points:p,key:'w'},4,20,-20,span)
  assert.equal(walk(points),4.2)
  for(const bad of [[4,0,0,false],[4,4.2,0,true],[4,4.2,5,false],[5,4.2,0,false],[4,4.2,null,false]])
    assert.throws(()=>walk(points.with(200,bad)))
  assert.throws(()=>walk(points.slice(0,-2)),/终点/)
  assert.throws(()=>walk([...points.slice(0,200),...Array(61).fill(points[200]),...points.slice(201)]),/一秒未前进/)
  const rail=Array.from({length:120},(_,i)=>[Math.min(4.12,(i+1)*.1),4.2,0,false,1])
  assert.equal(checkRail({points:rail,key:'d'},span,1),4.12)
  for(const bad of [[4.4,4.2,0,false,1],[4.12,4.2,0,false,0]])
    assert.throws(()=>checkRail({points:rail.with(-1,bad),key:'d'},span,1))
})

test('通航须有连续桥下净空和干燥落点，不能直接靠岸或中途跳船',()=>{
  const points=Array.from({length:491},(_,i)=>{
    const x=i/10-32.5,z=-8.8*Math.max(0,Math.min(1,(Math.abs(x)-4.5)/10))
    return [x,-.5,z,49-i/10,true,1.17,4.2]
  })
  const ramp=Array.from({length:55},(_,i)=>[31.4,0,-12.6-i/10,false])
  const turn=Array.from({length:15},(_,i)=>[30+i/10,0,-12.6,false])
  const ashore={offPier:true,returned:'州桥东埠',away:{points:ramp,key:'w'},back:{points:ramp.toReversed(),key:'s'},
    out:{points:turn,key:'d'},home:{points:turn.toReversed(),key:'a'}}
  const run={from:'州桥西埠',to:'州桥东埠',points,ashore,landed:{pier:'州桥东埠',x:30,z:-12.6,dry:true}}
  assert.deepEqual(checkSail(run,1).under,[0,0,1.17,4.2])
  const edge=points.map(([x,...rest])=>[x-.002,...rest.slice(0,5),Math.abs(x-.002)>=4.14?-1.06:4.2])
  const sample=checkSail({...run,points:edge},1)
  assert.deepEqual(JSON.parse(JSON.stringify(sample)),sample)
  for(const change of [{points:[points[0],points.at(-1)]},{points:points.slice(100)},{landed:{...run.landed,dry:false}},
    {ashore:{...ashore,returned:null}},{ashore:{...ashore,out:ashore.home}},{ashore:{...ashore,offPier:false}},
    {points:points.with(325,[0,-.5,0,16.5,false,1.17,4.2])},
    {points:points.with(325,[0,-.5,0,16.5,true,4.5,4.2])}])
    assert.throws(()=>checkSail({...run,...change},1))
})

function mapObservations(label){
  const road=[]
  for(const [x,z,stops] of streets){
    let start=z
    for(const [end,expected] of [...stops,...stops.slice(0,-1).reverse(),[z]]){
      const n=Math.abs(end-start)*10
      const points=Array.from({length:n+1},(_,i)=>[x,0,start+(end-start)*i/n,false])
      road.push({key:end<start?'w':'s',points,at:[x,end],location:expected??label,tracking:road.length?false:'御街'})
      start=end
    }
  }
  const targets=[
    ['太学公井','西',167,[9,58]],['东埠桥','东南',367,[86,71]],['朱雀门','南',612,[50,92]],['御街','北',54,[50,10]]
  ].map(([tracking,bearing,distance,pointer])=>({x:0,z:22,tracking,bearing,distance,pointer}))
  return {profile:'map',road,atlas:{pin:[480,270],panX:384,homeX:480,scale:1.5,zoom:2,
    names:['州桥','御街','朱雀门','东埠桥','太学公井'],markers:['州桥'],targets},
    legacy:{appearance:'traveler',seconds:975,coins:0,x:-164,z:52,dry:true,location:'太学公井',met:['clerk','watchman']}}
}

test('地名与实测坐标绑定，拒绝漏走返程、传送代替追踪和旧存档丢失',()=>{
  for(const change of [
    r=>r.road.pop(),r=>r.road[2].at[1]=0,r=>r.road[4].location='景龙门',
    r=>r.atlas.targets[3].z=-32,r=>r.atlas.targets[3].pointer[1]=70,r=>r.atlas.markers=[],
    r=>r.atlas.targets.shift(),r=>r.atlas.targets[0].pointer=[85,50],r=>r.atlas.targets[1].bearing='东北',
    r=>r.atlas.targets[2].tracking='州桥',r=>r.atlas.targets[3].distance=22,
    r=>r.legacy.met.pop(),r=>r.legacy.seconds=81.25,r=>r.legacy.dry=false
  ]){
    const raw=mapObservations('御街')
    change(raw)
    assert.throws(()=>geographySummary(raw))
  }
})

test('原版误报可修正，独立轨迹、机位、版本、照片和报告必须互相吻合',t=>{
  const out=mkdtempSync(join(tmpdir(),'openkfc-geography-'))
  t.after(()=>rmSync(out,{recursive:true,force:true}))
  const files=['src/capital/walls.js']
  const report={files,base:sha('original'),candidate:sha('candidate'),geography:geographyScope(files)}
  function record(stage,label,edit=()=>{}){
    const raw={...mapObservations(label),stage,base:report.base,candidate:report.candidate,build:sha(stage),views:{}}
    for(const view of geoViews('map')){
      const file=geoImage(stage,view)
      writeFileSync(join(out,file),file)
      raw.views[view]={camera:Array(10).fill(1),hash:sha(file),delta:1,drift:0}
    }
    edit(raw)
    const data=JSON.stringify(raw)
    writeFileSync(join(out,geoFile(stage)),data)
    report.geography[stage]={build:raw.build,digest:sha(data),summary:geographySummary(raw)}
  }
  const check=()=>verifyGeography(JSON.parse(JSON.stringify(report)),out)
  record('before','景龙门')
  record('after','御街')
  check()
  assert.throws(()=>verifyGeography({...report,files:['src/atlas.js']},out),/专项复验范围/)
  const shared={...report,files:['src/main.js']}
  verifyGeography(shared,out,['map'])
  assert.throws(()=>verifyGeography(shared,out,['bridge']),/缺少对应/)
  record('after','御街',r=>delete r.views.street.drift)
  assert.throws(()=>verifyGeography(shared,out,['map']),/机位未稳定/)
  check() // A regular recheck still accepts the original evidence format.
  report.geography.after.summary.imperial='其它地标'
  assert.throws(check,/观测与报告/)
  record('before','御街')
  record('after','景龙门')
  assert.throws(check,/地名回归/)
  record('after','御街',r=>r.candidate=sha('other'))
  assert.throws(check,/版本不符/)
  record('after','御街',r=>r.views.street.camera[0]++)
  assert.throws(check,/机位不一致/)
  record('after','御街',r=>delete r.views.street.delta)
  assert.throws(check,/当前渲染帧不符/)
  record('after','御街')
  writeFileSync(join(out,geoImage('after','street')),'changed')
  assert.throws(check,/截图已改变/)
  writeFileSync(join(out,geoFile('after')),'{}')
  assert.throws(check,/轨迹已改变/)
})

test('排队和复验使用相同的补丁范围，旧提案保留原文件名',()=>{
  const legacy={id:'old-game'}
  assert.equal(candidateFile(legacy),'candidate.js')
  assert.deepEqual(patchFiles({plan:legacy}),['src/game/pastimes/old-game.js'])
  assert.equal(candidateFile(plan),'candidate.json')
  assert.deepEqual(patchFiles({plan,files:['src/controls.js']}),['src/controls.js'])
  assert.deepEqual(patchFiles({scenario:{file:'src/game/almanac.js'}}),['src/game/almanac.js'])
})

test('实际只执行入选文件，拒绝空跑、失败、删减清单和更改日志',t=>{
  const out=mkdtempSync(join(tmpdir(),'openkfc-selection-'))
  t.after(()=>rmSync(out,{recursive:true,force:true}))
  const work=join(out,'copy'),tests=join(work,'tests')
  mkdirSync(tests,{recursive:true})
  const file=join(tests,'pastime.test.mjs')
  writeFileSync(join(tests,'game-errand.test.mjs'),'throw Error("不应执行")')
  writeFileSync(file,"import test from 'node:test';test('passed',()=>{})")
  const checks=gameChecks(work,out),report={plan:{id:'board'}}
  report.acceptance=checks.accept(report)
  assert.ok(!existsSync(join(out,'game-errand.test.mjs.log')))
  verifyAcceptance(report,out,'')
  assert.throws(()=>verifyAcceptance({...report,acceptance:{tests:[]}},out,''),/选测范围/)
  const log=join(out,'pastime.test.mjs.log')
  writeFileSync(log,readFileSync(log,'utf8')+'changed')
  assert.throws(()=>verifyAcceptance(report,out,''),/日志已改变/)
  writeFileSync(file,"import test from 'node:test';test.skip('skip',()=>{})")
  assert.throws(()=>checks.accept(report),/未完整通过/)
  writeFileSync(file,"throw Error('selected failure')")
  assert.throws(()=>checks.accept(report),e=>e.checkFailed===true&&/selected failure/.test(e.message))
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

test('整帧预检按路径逐次取整，计入每次移动，列出首次超限和完整分项',()=>{
  const end={move:500,expect:{motion:'still'}}
  const exact=[{wait:101},{wait:11600},{hold:['w',20]},end]
  assert.doesNotThrow(()=>validate({play:exact,control:[{wait:11900},{move:1,expect:{coins:0}}]}))
  for(const path of ['play','control']){
    const over=[{wait:101},{wait:11601},{hold:['w',50]},end,{wait:300,expect:{coins:0}}]
    assert.throws(()=>validate({[path]:over}),error=>{
      assert.match(error.message,new RegExp(path+' 第4步 move.*121.*124.*120'))
      const detail=error.replayError
      assert.deepEqual([detail.kind,detail.path,detail.step,detail.limit,detail.frames],['budget',path,4,120,124])
      assert.deepEqual(detail.charges.map(c=>[c.action,c.frames,c.total]),[
        ['wait',2,2],['wait',117,119],['hold',1,120],['move',1,121],['wait',3,124]])
      return true
    })
  }
  assert.throws(()=>validate({play:[{wait:1,expect:{coins:0}},{key:'z'}]}),/play 第2步缺少终点检查/)
  assert.throws(()=>validate({control:[{key:'z'},{key:'x',expect:{dialog:false,touring:false}}]}),/control 缺少世界状态/)
  assert.throws(()=>validate({play:[{key:'z'},{wait:12001,expect:{coins:0}}]}),/play 第2步 wait.*121/)
  const holds=Array.from({length:9},()=>({hold:['a',500],expect:{motion:'moving'}}))
  const over=[{wait:11900},...holds]
  assert.throws(()=>validate({control:over}),/control 第3步 hold.*121.*128.*120/)
  assert.equal(over[0].wait,11900)
  assert.equal(over.length,10)
})

test('预检区分菜单、游览与手动控制，不把未观测的接手当成事实',()=>{
  const start={key:'g',expect:{dialog:false,touring:true}}
  const take={key:'w',expect:{dialog:false,touring:false}}
  const walk={hold:['w',1000],expect:{motion:'moving'}}
  const coast={move:200,expect:{motion:'still'}}
  assert.doesNotThrow(()=>validate({play:[start,{wait:500,expect:{touring:true}},take,walk,coast]}))
  assert.throws(()=>validate({play:[start,coast]}),/play 第2步 move.*游览/)
  assert.throws(()=>validate({control:[start,{face:'北'},walk]}),/control 第2步 face.*游览/)
  assert.throws(()=>validate({play:[{key:'m',expect:{dialog:true}},coast]}),/菜单仍打开/)
  for(const tourSearch of ['','  ','路\n亭','x'.repeat(81),false,{}])
    assert.throws(()=>validate({play:[{tourSearch},walk]}),/检索词/)
  assert.throws(()=>validate({play:[{key:'m',expect:{touring:1}},walk]}),/touring/)
  assert.throws(()=>validate({play:[{wait:20,expect:{inputStatus:'出发'}},walk]}),/inputStatus/)
  assert.throws(()=>validate({play:[{key:'g'},{key:'g',expect:{inputStatus:'出发'}}]}),/世界状态/)
})

test('新生成方案预先绑定原版差异，方向键须查运动，旧计划的内容保持原样',()=>{
  const fresh=changes=>playPlan({...plan,...changes},places,[],[],{},{generated:true})
  assert.throws(()=>fresh({}),/difference/)
  assert.deepEqual(validate({}),plan)
  const difference={step:3,field:'text'}
  assert.deepEqual(fresh({difference}),{...plan,difference})
  assert.doesNotThrow(()=>fresh({difference:{step:2,field:'button'}}))
  for(const bad of [null,{step:0,field:'text'},{step:4,field:'motion'},{step:1,field:'button'},
    {step:2,field:'track'},{step:3,field:'text',extra:true},{step:3,field:'unknown'}])
    assert.throws(()=>fresh({difference:bad}),/原版差异/)
  const label={step:2,field:'location'}
  const hold=expect=>({hold:['ArrowUp',600],expect})
  assert.throws(()=>fresh({play:[{key:'c'},hold({location:'河岸',motion:'moving'})],difference:label}),/at/)
  assert.throws(()=>fresh({play:[{key:'c'},hold({location:'河岸',at:[1,2,1]})],difference:label}),/motion/)
  assert.throws(()=>fresh({control:[{hold:['d',900]},...plan.control],difference}),/control 第1步.*motion/)
  assert.doesNotThrow(()=>fresh({control:[{hold:['Space',600]},...plan.control],difference}))
  assert.throws(()=>validate({...scene,place:'zhouqiao',play:undefined,control:undefined,difference}),/画面对照/)
})

test('仅在到达目标且其他条件满足时认可原版差异，复验重算三路检查点',()=>{
  const proposal=validate({difference:{step:2,field:'location'},
    play:[{face:'北',expect:{at:[0,4,.2]}},
      {hold:['w',1500],expect:{location:'北岸',at:[0,2,.2],motion:'moving',flight:false}},
      {hold:['s',1500],expect:{motion:'moving',at:[0,4,.2]}}],
    control:[{face:'东'},{hold:['w',1500],expect:{motion:'moving',at:[2,4,.2]}}]})
  const origin={x:0,y:0,z:4,flight:false,touring:false}
  const row=(step,patch={},failed)=>({step,frames:step-1,observed:{...origin,...patch},failed})
  const before={passed:false,origin,trace:[row(1),row(2,{z:2,location:'旧名'},'location')]}
  const play={passed:true,origin,trace:[row(1),row(2,{z:2,location:'北岸'}),row(3)]}
  const control={passed:true,origin,trace:[row(1),row(2,{x:2})]}
  const report={plan:proposal,before,play,control}
  verifyBaseline(proposal,before)
  verifyWorld(report)
  for(const corrupt of [
    r=>r.before.trace[0].observed.z=10,
    r=>r.before.trace[1].observed.z=4,
    r=>r.before.trace[1].observed.flight=true,
    r=>r.before.trace[1].observed.location='北岸',
    r=>delete r.before.trace[1].observed.location,
    r=>r.before.trace[1].failed='at',
    r=>r.before.trace[1].fault={},
    r=>r.before.trace[1].frames=0,
    r=>r.play.trace[1].observed.y=null,
    r=>r.play.trace[1].observed.location='旧名',
    r=>r.play.trace.pop(),
    r=>r.control.trace[1].observed.x=0,
    r=>r.control.trace[0].frames=1,
    r=>r.control.origin={...origin,touring:true}
  ]){
    const copy=structuredClone(report)
    corrupt(copy)
    assert.throws(()=>verifyWorld(copy))
  }
  const stopped={...row(1,{z:3.9},'at'),stall:{fromMs:0,toMs:1000}}
  assert.throws(()=>verifyBaseline(proposal,{...before,trace:[stopped]}),/before 第1步 at.*3.90.*停滞.*第2步 location/)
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

// Like launch() above, only a missing local browser may skip a fixture.
// The actual acceptance runner always requires Chromium.
function browserScenario(name,run){
  test(name,async t=>{
    try{await run(t)}
    catch(error){
      if(!error.message.startsWith("browserType.launch: Executable doesn't exist"))throw error
      t.skip('本机没有 Chromium')
    }
  })
}

// The real search UI, two synthetic routes and an instrumented controller.
// No saved proposal, public Issue, production build or queue is involved.
function tourFixture(t,first='茶舍至雨亭'){
  const dir=mkdtempSync(join(tmpdir(),'openkfc-tour-ui-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const source=fileURLToPath(new URL('../src/tourMenu.js',import.meta.url))
  const menu=buildSync({entryPoints:[source],bundle:true,write:false,format:'iife',globalName:'Tours'})
  writeFileSync(join(dir,'menu.js'),menu.outputFiles[0].contents)
  writeFileSync(join(dir,'index.html'),'<!doctype html><meta charset="utf-8">'+
    '<style>body{overflow:hidden}#guide{height:140px;overflow:auto}#walks{margin-top:160px}</style>'+
    '<div id="note" role="status"></div>'+
    '<div id="location">茶舍</div><dialog id="guide"><details id="tourGuide" open>'+
    '<summary>游线</summary><div id="walks"></div></details></dialog><script src="menu.js"></script>'+
    '<script>('+function(name){
      const guide=document.querySelector('#guide'),p={x:0,y:0,z:0},walk={active:false}
      const note=document.querySelector('#note')
      const state={p,flight:false,air:false}
      let held=false,time=0
      Tours.mountTourMenu(document.querySelector('#walks'),[{name},{name:'南园至小渡'}],i=>{
        guide.close()
        walk.active=true
        p.x=i+1
        note.textContent='出发去'+(i?'小渡':'雨亭')
        note.style.opacity='1'
      })
      document.addEventListener('keydown',e=>{
        if(e.key==='m')guide.showModal()
        if(e.key==='w'){walk.active=false;held=true}
      })
      document.addEventListener('keyup',e=>{if(e.key==='w')held=false})
      window.__blade={walk,travel:{state,move(dt){
        if(walk.active||guide.open)throw Error('越权推进')
        if(held)p.z=Math.max(-2,p.z-dt)
      }},navigationPending:()=>false,game:()=>({inventory:{coins:0}}),frame(now){
        note.style.opacity='0'
        if(now-time>100)throw Error('单帧时长越界')
        if(walk.active)p.z-=(now-time)/1000
        time=now
      }}
    }.toString()+')('+JSON.stringify(first)+')</script>')
  return dir
}

const chooseTour=[{key:'m'},{tourSearch:'南园',expect:{text:'南园至小渡',absent:'茶舍至雨亭'}},
  {tourSearch:'雨亭',expect:{text:'茶舍至雨亭',absent:'南园至小渡'}},
  {key:'Enter',expect:{inputStatus:'出发去雨亭',dialog:false,touring:true,at:[1,0,.01]}}]

browserScenario('游线用可见检索框替换中文，完整帧随行，真实按键接手后手动前进',async t=>{
  const dir=tourFixture(t),original=tourFixture(t,'茶舍沿岸去雨亭')
  const play=[...chooseTour,{wait:250,expect:{motion:'moving',touring:true,at:[1,-.25,.01]}},
    {key:'w',expect:{dialog:false,touring:false}},{hold:['w',500],expect:{motion:'moving',at:[1,-.75,.01]}},
    {move:100,expect:{motion:'still',touring:false}}]
  const control=[{key:'m'},{tourSearch:'2',expect:{text:'南园至小渡'}},
    {key:'Enter',expect:{touring:true,at:[2,0,.01]}},{wait:100,expect:{touring:true,at:[2,-.1,.01]}}]
  const proposal=validate({play,control,difference:{step:3,field:'text'}})
  const before=await worldReplay(original,dir,proposal,'before',play)
  verifyBaseline(proposal,before)
  const run=await worldReplay(dir,dir,proposal,'play',play)
  const other=await worldReplay(dir,dir,proposal,'control',control)
  verifyWorld({plan:proposal,before,play:run,control:other})
  assert.equal(run.passed,true)
  assert.deepEqual(run.trace.map(r=>r.frames),[0,0,0,0,3,3,4,5])
  assert.deepEqual(run.trace.map(r=>r.observed.touring),[false,false,false,true,true,false,false,false])
  assert.ok(run.trace[2].observed.visibleText.includes('茶舍至雨亭'))
  const started=run.trace[3].observed
  assert.deepEqual(started.inputStatuses,['出发去雨亭'])
  assert.deepEqual(started.statuses,[])
  assert.equal(mismatch({status:'出发去雨亭'},started),'status')
  assert.equal(mismatch({inputStatus:'雨亭'},started),'inputStatus')
  const report={plan:proposal,before,play:run,control:other}
  assert.deepEqual(reviewImages(report).filter(s=>s.endsWith('-input.jpg')),['play-4-input.jpg'])
  assert.ok(reviewImages(report).includes('play-4.jpg'))
  const signature=()=>routeDigest('ui',proposal,'play',run,dir)
  const valid=signature(),photo=join(dir,'play-4-input.jpg')
  assert.ok(valid&&readFileSync(photo).length>100)
  writeFileSync(photo,'changed')
  assert.notEqual(signature(),valid)
  rmSync(photo)
  assert.equal(signature(),undefined)
  delete run.trace[3].observed.inputStatuses
  assert.throws(()=>verifyWorld(report),/即时提示/)
  delete before.trace[2].observed.visibleText
  assert.throws(()=>verifyBaseline(proposal,before),/可见文字/)
})

browserScenario('菜单、游览或检索入口错误中断取证，不能当成原版未达目标',async t=>{
  const dir=tourFixture(t)
  const choose=[{key:'m'},{tourSearch:'2'},{key:'Enter'}]
  for(const [steps,reason] of [
    [[{key:'m'},{move:50}],/菜单仍打开/],
    [[...choose,{move:500}],/游览仍在进行/],
    [[...choose,{face:'东'}],/游览期间/],
    [[...choose,{hold:['Shift',500]}],/游览仍在进行/],
    [[{tourSearch:'小渡'}],/查找导览框/]
  ]){
    await assert.rejects(worldReplay(dir,dir,plan,'before',steps),e=>{
      if(!e.replayError)throw e
      assert.match(e.message,reason)
      const row=JSON.parse(readFileSync(join(dir,'steps.jsonl'),'utf8').trim().split('\n').at(-1))
      assert.deepEqual(row.fault,e.replayError)
      assert.equal(row.fault.kind,'execution')
      assert.equal(row.fault.path,'before')
      assert.equal(row.fault.step,steps.length)
      assert.equal(row.failed,undefined)
      assert.equal(row.observed,undefined)
      return true
    })
  }
})

browserScenario('方向键持续受阻时记录首个停滞区间，保留原断言且不自动越障',async t=>{
  const dir=tourFixture(t)
  const play=[{hold:['w',4000],expect:{motion:'moving'}},{hold:['w',1200],expect:{motion:'moving'}},
    {move:200,expect:{at:[0,-5,.5],location:'小渡'}}]
  const proposal=validate({play,difference:{step:3,field:'location'}})
  const run=await worldReplay(dir,dir,proposal,'before',play)
  assert.equal(run.passed,false)
  assert.equal(run.trace.length,2)
  const [first,stopped]=run.trace
  assert.equal(first.stall.z,-2)
  assert.ok(first.stall.fromMs>=1900&&first.stall.toMs<=3100)
  assert.equal(stopped.failed,'motion')
  assert.equal(stopped.observed.z,-2)
  assert.ok(existsSync(join(dir,'before-2.jpg')))
  assert.throws(()=>verifyBaseline(proposal,run),/before 第2步 motion.*第1步.*停滞/)
})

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

test('专项截图须匹配当前渲染帧，机位更新后仍显示上一幅画面时不能通过',async t=>{
  const browser=await launch(t)
  if(!browser)return
  const page=await browser.newPage({viewport:{width:960,height:540}})
  await page.setContent('<canvas width="960" height="540" style="position:fixed;inset:0"></canvas>')
  await page.evaluate(()=>{
    const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
    window.__blade={renderer:{domElement:canvas},frame(){ctx.fillStyle='#325789';ctx.fillRect(0,0,960,540)}}
  })
  const reference=await page.evaluate(frameSample)
  assert.ok((await presentedView(page,reference)).delta<2)
  await page.evaluate(()=>document.querySelector('canvas').getContext('2d').clearRect(0,0,960,540))
  await assert.rejects(presentedView(page,reference),/渲染帧不符/)
})

test('补测拒绝画布和截图同时滞留的旧帧，连续不稳定时停止取证',async t=>{
  const browser=await launch(t)
  if(!browser)return
  const page=await browser.newPage({viewport:{width:960,height:540}})
  await page.setContent('<canvas width="960" height="540" style="position:fixed;inset:0"></canvas>')
  await page.evaluate(()=>{
    const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
    let n=0
    window.__blade={renderer:{domElement:canvas},frame(now){
      if(now!==0)throw Error('补测推进了时间')
      ctx.fillStyle=(window.unstable?n++%2:n++===0)?'#202020':'#e0e0e0'
      ctx.fillRect(0,0,960,540)
    }}
  })
  const stale=await page.evaluate(frameSample)
  assert.ok((await presentedView(page,stale)).delta<2)
  const {sample,drift}=await stableFrame(page,stale)
  assert.notDeepEqual(sample,stale)
  assert.equal(drift,0)
  assert.ok((await presentedView(page,sample)).delta<2)
  await page.evaluate(()=>{window.unstable=true})
  await assert.rejects(stableFrame(page,await page.evaluate(frameSample)),/机位未稳定/)
})

test('传送先等异步落地再推进手动帧，不能把加载超时当作原版差异',async t=>{
  const browser=await launch(t)
  if(!browser)return
  const page=await browser.newPage()
  await page.setContent('<strong id="location">州桥</strong>')
  await page.evaluate(()=>{
    const p={x:0,y:0,z:8}
    window.pending=true
    window.drawTimes=[]
    window.__blade={
      travel:{state:{p}},game:()=>({inventory:{coins:0}}),
      navigationPending(){window.checked=true;return window.pending},
      frame(now){
        window.drawTimes.push(now)
        document.getElementById('location').textContent=p.x===-20?'樊楼':'州桥'
      }
    }
  })
  const drawing=drawWorld(page,200,1000)
  await page.waitForFunction(()=>window.checked)
  assert.deepEqual(await page.evaluate(()=>window.drawTimes),[])
  await page.evaluate(()=>{
    Object.assign(window.__blade.travel.state.p,{x:-20,z:-17.5})
    window.pending=false
  })
  assert.equal(await drawing,1200)
  const now=await page.evaluate(observeWorld)
  assert.equal(mismatch({location:'樊楼',at:[-20,-17.5,.8]},now),undefined)
  assert.equal(mismatch({location:'州桥'},now),'location')
  assert.equal(await drawWorld(page,1200),1200)
  await page.evaluate(()=>{window.pending=true})
  page.setDefaultTimeout(200)
  await assert.rejects(drawWorld(page,1200,100),/等待目的地加载超时/)
  assert.deepEqual(await page.evaluate(()=>window.drawTimes),[300,400,500,600,700,800,900,1000,1100,1200,1200])
})

test('当前位置和追踪仅读取可见 HUD，地名选择不匹配说明或隐藏目标',async t=>{
  const browser=await launch(t)
  if(!browser)return
  const page=await browser.newPage()
  await page.setContent(`<div id="hud"><h1 id="location">御街</h1><button id="listenWind"><span>听风</span></button></div>
    <p>州桥</p><dialog id="travel"><button>追踪</button>
    <select aria-label="按地名追踪"><option value="">按地名追踪</option>
    <option value="0">州桥西埠 · 州桥</option><option value="1">州桥 · 御街汴水</option></select></dialog>`)
  await page.evaluate(()=>{
    window.__blade={travel:{state:{p:{x:0,y:0,z:0}}},game:()=>({inventory:{coins:0}})}
    const wind=document.querySelector('#listenWind'),panel=document.querySelector('dialog')
    panel.querySelector('select').onchange=e=>{
      wind.setAttribute('data-follow','')
      wind.querySelector('span').innerText=e.target.selectedOptions[0].text.split(' · ')[0]
      panel.close()
    }
  })
  const here=()=>page.evaluate(observeWorld)
  assert.equal((await here()).location,'御街')
  assert.equal((await here()).tracking,false)
  assert.equal(await trackPlace(page,'州桥'),false)
  await page.evaluate(()=>document.querySelector('dialog').showModal())
  assert.equal((await here()).location,null)
  assert.equal(await trackPlace(page,'御街汴水'),false)
  assert.equal(await trackPlace(page,'州桥'),true)
  assert.equal((await here()).tracking,'州桥')
  await page.locator('#hud').evaluate(el=>el.hidden=true)
  assert.equal((await here()).tracking,null)
  assert.equal((await here()).location,null)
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

test('视口外、滚动裁剪和透明的文字不能充当可见证据，固定界面可以',async t=>{
  const browser=await launch(t)
  if(!browser)return
  const page=await browser.newPage()
  await page.setContent(`<!doctype html><style>body{margin:0;overflow:hidden}
    #hud{position:fixed;inset:0}section{height:54px;overflow:auto}</style>
    <div id="hud"><div id="location">东岸</div>
      <section><div style="height:140px">岸上</div><div role="status">看到渡口</div></section>
      <span style="opacity:0">过桥</span><span style="position:absolute;top:120vh">出城</span>
    </div>`)
  await page.evaluate(()=>{
    window.__blade={travel:{state:{p:{x:0,y:0,z:0}}},game:()=>({inventory:{coins:0}})}
  })
  const now=await page.evaluate(observeWorld)
  assert.equal(now.location,'东岸')
  assert.equal(mismatch({text:'岸上'},now),undefined)
  for(const text of ['看到渡口','过桥','出城']){
    assert.ok(now.text.includes(text))
    assert.equal(mismatch({text},now),'text')
    assert.equal(mismatch({absent:text},now),'absent')
  }
  assert.equal(mismatch({status:'看到渡口'},now),'status')
  await page.getByRole('status').scrollIntoViewIfNeeded()
  assert.equal(mismatch({status:'看到渡口',text:'渡口'},await page.evaluate(observeWorld)),undefined)
})

test('非弹窗操作须等 HUD 与独立提示淡入，淡出后仍有文字也不能通过',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'openkfc-hud-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  // Stagger the two real opacity transitions so waiting only for the HUD fails.
  writeFileSync(join(dir,'index.html'),`<!doctype html><meta charset="utf-8"><style>
    #hud{transition:opacity 50ms}#hud.hide,#note{opacity:0}
    #note{transition:opacity 50ms 250ms}#note.on{opacity:1}
    </style><div id="hud" class="hide"><span id="location">西大街</span></div>
    <div role="status" id="note">已停止游览</div>
    <script>
      window.__blade={travel:{state:{p:{x:0,y:0,z:0}}},game:()=>({inventory:{coins:0}}),
        navigationPending:()=>false,frame(now){if(now!==0)throw Error('等待淡入时推进了模拟时间')}}
      addEventListener('keydown',event=>{
        if(event.key!=='g')return
        document.getElementById('hud').classList.toggle('hide')
        document.getElementById('note').classList.toggle('on')
      })
    </script>`)
  const show={key:'g',expect:{status:'已停止游览',location:'西大街',text:'已停止游览'}}
  let run
  try{run=await worldReplay(dir,dir,plan,'control',[show,show])}catch(error){
    if(!error.message.includes("Executable doesn't exist"))throw error
    return t.skip('本机没有 Chromium')
  }
  const [shown,hidden]=run.trace
  assert.equal(shown.failed,undefined)
  assert.deepEqual(shown.observed.statuses,['已停止游览'])
  assert.equal(shown.observed.location,'西大街')
  assert.equal(hidden.failed,'status')
  assert.match(hidden.observed.text,/已停止游览/)
  assert.equal(mismatch({text:'已停止游览'},hidden.observed),'text')
  assert.equal(mismatch({absent:'已停止游览'},hidden.observed),'absent')
  assert.deepEqual(hidden.observed.statuses,[])
  assert.equal(hidden.observed.location,null)
  assert.equal(run.passed,false)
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
