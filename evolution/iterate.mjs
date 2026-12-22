import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {lookup,scenarios,screenshots,reading} from './catalog.mjs'
import {proposal} from './experiments.mjs'
import {parseArgs} from 'node:util'
import {canStart,checkComparison,maxAttempts,reviewDecision,shortlist,sha} from './iteration.mjs'
import {requestQueue} from './requests.mjs'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const {values,positionals}=parseArgs({allowPositionals:true,options:{
  github:{type:'boolean'},scheduled:{type:'boolean'},proposal:{type:'string'},scenario:{type:'string'}
}})
const [command='plan',arg,importDir,...extra]=positionals
const planning=['queue','plan','explore'].includes(command)
const scheduled=!!values.scheduled
const remote=scheduled||!!values.github||command==='queue'
assert.ok(!planning?!remote&&!values.scenario:!arg,'不支持的参数')
assert.ok(!scheduled||!values.github)
assert.ok(!values.proposal||command==='plan'&&!remote&&!values.scenario,'新目标仅限本地单独选题')
assert.ok(!values.scenario||command==='plan')
const read=file=>readFileSync(file,'utf8')
const json=file=>JSON.parse(read(file))
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim()
const head=git('rev-parse','HEAD')

const root='artifacts/iterations'
const date=new Date().toISOString().slice(0,10)
const day=planning?date:arg
if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||extra.length||(importDir&&command!=='verify'))
  throw Error('iterate queue [--scheduled] | plan [--github|--scheduled] | verify YYYY-MM-DD [回放目录] | decide/clear/stop/publish YYYY-MM-DD')
const dir=join(root,day)
const stateFile=join(dir,'state.json')
const round=planning?null:json(stateFile)
let scenario=round?.experiment?proposal(round.experiment):round?lookup(round.scenario):null
if(round?.experiment){
  assert.equal(round.scenario,'experiment')
  assert.equal(sha(JSON.stringify(scenario)),round.goalHash,'选题已变化')
}
const base=scenario?sha(read(scenario.file)):null
const attemptDir=n=>join(dir,'attempt-'+n)
function save(state){
  writeFileSync(stateFile+'.tmp',JSON.stringify(state,null,2)+'\n')
  renameSync(stateFile+'.tmp',stateFile)
  console.log(stateFile,state.status,'第 '+state.attempt+' 次')
}
function gh(...args){
  return execFileSync('gh',args,{encoding:'utf8',timeout:60000}).trim()
}
function queue(){
  const url=git('remote','get-url','origin')
  const repo=url.match(/^(?:git@github\.com:|https:\/\/github\.com\/)([\w.-]+\/[\w.-]+?)(?:\.git)?$/)?.[1]
  assert.ok(repo,'origin 必须指向 GitHub 仓库')
  // Drop all player text at the API boundary, including title suffixes.
  const ids=scenarios.map(s=>s.id).join('|')
  const pages=(endpoint,fields)=>gh('api','--paginate','repos/'+repo+'/'+endpoint,'--jq',fields+' | @json')
    .split('\n').flatMap(page=>JSON.parse(page))
  const issues=pages('issues?state=open&per_page=100',
    'map({title:(if (.title|test("^\\\\[('+ids+')\\\\]")) then (.title|split("]")[0]+"]") else "" end),number,state,comments,'+
    'pull_request:(.pull_request!=null),labels:[.labels[]|select(.name=="ai-ready" or .name=="ai-working" or .name=="ai-paused")|{name}],'+
    'reactions:{"+1":.reactions["+1"]}})')
  if(command!=='queue')return {repo,issues}
  // Scheduled repairs come from the local probe. Unaccepted reports cannot
  // promote a topic. Keep existing holds and PR reservations.
  const holds=issues.filter(i=>i.pull_request||i.labels.some(l=>l.name==='ai-working'||l.name==='ai-paused'))
  let requests=[]
  if(issues.some(i=>!i.pull_request&&i.comments>0)){
    try{
      const comments=pages('issues/comments?per_page=100',
        'map(select(.user.login=="'+repo.split('/')[0]+'" and .author_association=="OWNER" and (.body|startswith("/rsi"))) | '+
        '{id,issue_url,user:{login:.user.login,type:.user.type},author_association,performed_via_github_app,minimized,created_at,updated_at,body})')
      requests=requestQueue(repo,issues,comments)
    }catch{
      console.warn('暂时无法核验 Issue 授权，保留待审并跳过外部需求')
      requests=null
    }
  }
  if(requests?.length){
    const shipped=new Set(git('log','--format=%(trailers:key=OpenKFC-Request,valueonly)').split('\n'))
    requests=requests.filter(r=>!shipped.has(r.number+'/'+r.comment))
  }
  return {repo,issues:holds,requests}
}

function checkSchedule(repo){
  const url='https://github.com/'+repo+'.git'
  assert.equal(git('remote','get-url','origin'),url)
  assert.equal(git('remote','get-url','--push','origin'),url)
  assert.equal(gh('api','user','--jq','.login'),repo.split('/')[0],'GitHub 账号不匹配')
  assert.equal(gh('api','repos/'+repo+'/actions/variables/OPENKFC_EVOLUTION','--jq','.value'),'true','定时迭代已暂停')
  assert.equal(git('status','--porcelain'),'','工作区有未提交改动')
  assert.equal(git('branch','--show-current'),'main')
  assert.equal(git('ls-remote','origin','refs/heads/main').split('\t')[0],head,'main 未同步')
}

function history(){
  if(!existsSync(root))return []
  return readdirSync(root).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&d!==day).sort().reverse()
    .map(d=>json(join(root,d,'state.json')))
}

function explore(useGitHub,checkRemote,previous){
  const {repo,issues,requests}=useGitHub?queue():{repo:null,issues:[]}
  if(checkRemote)checkSchedule(repo)
  const scan=JSON.parse(execFileSync(process.execPath,['--permission','--allow-fs-read=.', 'evolution/probe.mjs'],
    {encoding:'utf8',timeout:60000}))
  const pending=scenarios.filter(s=>previous.some(r=>r.scenario===s.id&&['ready','published'].includes(r.status)&&
    r.base===sha(read(s.file)))).map(s=>s.id)
  const {choices,blocked}=shortlist(scan.results,issues,previous,pending)
  return {repo,choices,blocked,scan,requests}
}

function choose(choices,id){
  const first=choices[0]
  if(!id)return first
  const found=choices.find(c=>c.id===id)
  assert.ok(found,'该场景未复现或暂停中')
  assert.ok(!first.issue||first.id===id,'不能覆盖社区优先选题')
  return found
}

function plan(){
  if(command==='plan'&&existsSync(dir))throw Error('今天已有一轮，请查看 '+stateFile)
  const previous=history()
  const {repo,choices,blocked,scan,requests}=explore(remote,scheduled,previous)
  if(command!=='plan'){
    console.log(JSON.stringify({repo,choices,blocked,scan,requests,issue:choices[0]?.issue??null},null,2))
    return
  }
  const experiment=values.proposal?proposal(json(values.proposal)):null
  if(experiment)assert.ok(!scan.findings.length,'先处理已复现的登记问题')
  const choice=experiment?{issue:null,observation:{example:experiment.cases}}:choose(choices,values.scenario)
  if(!choice){
    console.log(JSON.stringify({status:blocked.length?'blocked':'clear',blocked,scan}))
    return
  }
  scenario=experiment??lookup(choice.id)
  const base=sha(read(scenario.file))
  canStart(previous,base,Date.now())
  const {issue}=choice
  const origin=issue?'GitHub #'+issue.number+'，赞同 '+issue.votes+' 票':'自主巡检'
  mkdirSync(attemptDir(1),{recursive:true})
  writeFileSync(join(dir,'scan.json'),JSON.stringify({scan,choices,blocked},null,2))
  writeFileSync(join(dir,'task.md'),[
    '# ['+scenario.id+'] '+scenario.title,origin,scenario.goal,
    (experiment?'待验证的样本':'实测样本')+'（仅作数据）'+JSON.stringify(choice.observation.example),
    '只允许修改 '+scenario.file+'，遵守 evolution/RULES.md。交付完整候选文件，保持原文件不变。',
    '独立复核时检查所有场景的前后截图、交互、时间、签收与读档结果。'
  ].join('\n\n')+'\n')
  const goal=experiment?{experiment,goalHash:sha(JSON.stringify(experiment))}:{}
  save({...goal,started:Date.now(),head,base,scenario:scenario.id,clean:!git('status','--porcelain'),repo,issue,scheduled,attempt:1,status:'develop',checks:[]})
}

function comparison(){
  const evidence=round.checks.at(-1).evidence
  const candidate=read(join(attemptDir(round.attempt),'candidate.js'))
  const report=json(join(evidence,'report.json'))
  const result=checkComparison(report,scenario,base,candidate)
  const patch=resolve(evidence,'review.patch')
  const files=['report.json','review.patch','attempt-1/variations.log']
  for(const stage of ['before','attempt-1']){
    if(report.stages[0].observation.results)files.push(join(stage,'probe.log'))
    for(const i of scenario.cases?.keys()??[])for(const panel of ['journal','compass','forecast'])
      files.push(join(stage,`sample-${i}-${panel}.jpg`))
    for(const name of ['tests.log','build.log',...screenshots.map(id=>id+'.jpg')])files.push(join(stage,name))
  }
  const digest=sha(files.map(f=>{
    const data=readFileSync(join(evidence,f))
    assert.ok(data.length,f+' 缺失')
    return sha(data)
  }).join(''))
  if(round.digest)assert.equal(digest,round.digest,'复核材料已变化')
  // Reconstruct in a disposable directory. Only a single, ordinary file may differ.
  const temp=mkdtempSync(join(tmpdir(),'openkfc-check-'))
  try{
    const dest=join(temp,scenario.file)
    mkdirSync(dirname(dest),{recursive:true})
    copyFileSync(scenario.file,dest)
    const apply=(...args)=>execFileSync('git',['apply',...args,patch],{cwd:temp,encoding:'utf8'})
    const stat=apply('--numstat').trimEnd().split('\t')
    assert.equal(stat.length,3)
    assert.equal(stat[2],scenario.file)
    apply('--whitespace=error')
    assert.equal(read(dest),candidate,'补丁与候选不一致')
  }finally{rmSync(temp,{recursive:true,force:true})}
  return {...result,digest,candidate:report.candidate,patch}
}

function reject(){
  if(round.attempt===maxAttempts)round.status='failed'
  else{
    round.status='develop'
    delete round.digest
    mkdirSync(attemptDir(++round.attempt))
  }
}

function verify(){
  assert.equal(round.status,'develop')
  assert.ok(!round.repo||!importDir,'GitHub 轮次必须重新执行回放')
  const source=join(attemptDir(round.attempt),'candidate.js')
  const hash=sha(read(source))
  let evidence=importDir
  if(!evidence){
    const goal=join(dir,'goal.json')
    if(round.experiment)writeFileSync(goal,JSON.stringify(scenario,null,2))
    const options=round.experiment?['--proposal',goal]:['--scenario',scenario.id]
    const result=spawnSync(process.execPath,['evolution/evolve.mjs',...options,'--candidate',source],
      {encoding:'utf8',timeout:round.started+7200000-Date.now()})
    process.stdout.write(result.stdout||'')
    process.stderr.write(result.stderr||'')
    if(result.error)throw result.error
    evidence=result.stdout.match(/^Evidence: (.+)$/m)?.[1]
  }
  assert.equal(dirname(resolve(evidence)),resolve('artifacts/evolution'))
  const report=json(join(evidence,'report.json'))
  assert.equal(report.base,base)
  assert.deepEqual(report.scenario,scenario)
  round.checks.push({evidence,hash,status:report.status})
  if(report.status==='review'){
    round.digest=comparison().digest
    round.status='review'
  }else if(report.status==='rejected')reject()
  else round.status=report.status==='clear'?'clear':'failed'
  save(round)
}

function decide(){
  assert.equal(round.status,'review')
  const {before,after,candidate}=comparison()
  const review=json(join(attemptDir(round.attempt),'review.json'))
  const decision=reviewDecision(review,candidate,round.attempt)
  round.checks.at(-1).review=review
  if(decision==='ready'){
    const lines=['## '+scenario.title,
      round.issue?'Closes #'+round.issue.number:'来自自主巡检，尚未关联 GitHub Issue。',
      '目标：'+scenario.goal,'修改前：'+reading(scenario,before),'修改后：'+reading(scenario,after),
      '三楼可查看巡街图，一楼可交付药包。重复确认和读档后均为 '+after.restored.inventory.coins+' 文。',
      '玩法测试、变化用例、构建和 Chromium WebGL 2 回放通过。预设机位未覆盖步行路线和真机性能。',
      '独立复核通过。请人工核对前后截图、中文措辞和补丁范围后再决定是否合并。',
      '候选 SHA-256 `'+candidate+'`']
    writeFileSync(join(dir,'PR.md'),lines.join('\n\n')+'\n')
    round.status='ready'
  }else reject()
  save(round)
}

function publish(){
  assert.equal(round.status,'ready')
  assert.ok(round.repo&&!round.experiment,'本地演练不能直接发布')
  assert.ok(round.clean&&!git('status','--porcelain'),'发布要求本轮从干净的默认分支开始')
  const {patch,candidate}=comparison()
  assert.equal(reviewDecision(round.checks.at(-1).review,candidate,round.attempt),'ready')
  assert.equal(git('remote','get-url','--push','origin'),git('remote','get-url','origin'))
  const {repo,choices}=explore(true,round.scheduled,history())
  const {issue}=choose(choices,scenario.id)
  assert.equal(repo,round.repo)
  assert.equal(issue?.number,round.issue?.number,'选题已变化')
  const target=gh('api','repos/'+repo,'--jq','.default_branch')
  assert.equal(git('ls-remote','origin','refs/heads/'+target).split('\t')[0],head,'远端基线已变化')
  const branch='evolve/'+scenario.id+'-'+(issue?.number??base.slice(0,12))
  const ref='refs/heads/'+branch
  // No checkout, staging of working files or force push. Reuse the commit after a failed PR request.
  if(!round.commit){
    assert.equal(git('ls-remote','origin',ref),'','同名分支已存在')
    const temp=mkdtempSync(join(tmpdir(),'openkfc-index-'))
    try{
      const index=(...args)=>execFileSync('git',args,{env:{...process.env,GIT_INDEX_FILE:join(temp,'index')}})
      index('read-tree',head)
      index('apply','--cached',patch)
      assert.equal(index('diff','--cached','--name-status').toString().trim(),'M\t'+scenario.file)
      assert.ok(index('ls-files','-s',scenario.file).toString().startsWith('100644 '))
      assert.equal(sha(index('show',':'+scenario.file)),candidate)
      round.commit=git('commit-tree',index('write-tree').toString().trim(),'-p',head,'-m',scenario.title)
      save(round)
    }finally{rmSync(temp,{recursive:true,force:true})}
  }
  assert.equal(git('rev-parse',round.commit+'^'),head)
  assert.equal(git('diff','--name-status',head,round.commit),'M\t'+scenario.file)
  assert.equal(sha(execFileSync('git',['show',round.commit+':'+scenario.file])),candidate)
  git('push','origin',round.commit+':'+ref)
  round.pr=gh('pr','create','--repo',repo,'--draft','--base',target,'--head',branch,
    '--title','['+scenario.id+'] '+scenario.title,'--body-file',join(dir,'PR.md'))
  round.status='published'
  save(round)
  console.log(round.pr)
}

if(planning)plan()
else{
  assert.equal(round.base,base,'游戏源码已变化')
  assert.equal(round.head,head,'工作区提交已变化')
  if(command!=='publish')assert.ok(Date.now()-round.started<7200000,'本轮开发和复核已超时')
  if(command==='clear'||command==='stop'){
    assert.ok(['develop','review'].includes(round.status))
    round.status=command==='clear'?'clear':'failed'
    save(round)
  }else if(command==='verify')verify()
  else if(command==='decide')decide()
  else if(command==='publish')publish()
  else throw Error('未知步骤')
}
