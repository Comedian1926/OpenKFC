// Only the separately configured publishing job takes this path. Keep both
// the working tree and the real Git index untouched until origin accepts.
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {digest} from './learning.mjs'
import {reviewDecision} from './iteration.mjs'
import {save} from './model.mjs'
import {gamePath} from './worldPlan.mjs'
import {lockCycle} from './cycle.mjs'

const origin='https://github.com/Comedian1926/OpenKFC.git'
const ref='refs/heads/main'
const read=(row,file)=>readFileSync(join(row.out,file),'utf8')
const parse=(row,file)=>JSON.parse(read(row,file))

export function mainPublisher(cwd=process.cwd()){
  const run=(args,options={})=>execFileSync('git',args,{cwd,encoding:'utf8',timeout:120000,...options})
  const git=(...args)=>run(args).trim()
  const remote=()=>git('ls-remote','--exit-code','origin',ref).split('\t')[0]
  function pin(){
    assert.equal(git('rev-parse','--show-toplevel'),resolve(cwd),'只能从主分支仓库根目录发布')
    assert.equal(git('remote','get-url','--all','origin'),origin,'origin 仓库不匹配')
    assert.equal(git('remote','get-url','--push','--all','origin'),origin,'origin 推送地址不匹配')
    assert.equal(git('branch','--show-current'),'main','只允许在 main 上发布')
    assert.equal(git('status','--porcelain'),'','工作区或暂存区有改动')
    return git('rev-parse','HEAD')
  }

  function tree(base,input,files){
    assert.ok(files.length&&files.every(gamePath),'补丁超出游戏文件范围')
    const temp=mkdtempSync(join(tmpdir(),'openkfc-main-index-'))
    try{
      const index=(args,stdin)=>run(args,{env:{...process.env,GIT_INDEX_FILE:join(temp,'index')},input:stdin})
      index(['read-tree',base])
      index(['apply','--cached','--whitespace=nowarn','-'],input)
      const names=index(['diff','--cached','--no-renames','--name-only','-z',base]).split('\0').filter(Boolean)
      assert.deepEqual(names.sort(),[...files].sort(),'提交文件与审核范围不一致')
      for(const file of names)assert.ok(index(['ls-files','-s','--',file]).startsWith('100644 '),'仅可提交普通游戏文件')
      return index(['write-tree']).trim()
    }finally{rmSync(temp,{recursive:true,force:true})}
  }

  function publish(row,base,audit,{report,input,files}){
    assert.equal(reviewDecision(audit,report.candidate,1),'ready','缺少批准')
    assert.equal(audit.base,base,'审核基线不匹配')
    assert.deepEqual(parse(row,'agent-review.json'),audit,'审核记录已改变')
    assert.ok(audit.extra?.trim()&&audit.patch===row.data.patch&&digest(input)===audit.patch,'补丁与审核记录不符')
    assert.equal(pin(),base,'审核期间本地 main 已改变')
    const next=tree(base,input,files)
    const title=(report.plan?.title??report.scenario?.title??'汴京').replace(/[^\p{L}\p{N} ·_-]/gu,'').slice(0,60)
    const request=report.request
    const message='游戏迭代 '+title+'\n\nOpenKFC-Patch: '+audit.patch+
      (request?'\nOpenKFC-Request: '+request.number+'/'+request.comment:'')
    const commit=git('commit-tree',next,'-p',base,'-m',message)
    // Persist the intended transition before the network operation. A lost
    // response can be reconciled later without replaying an accepted patch.
    save(row.out,'main.json',{base,commit,patch:audit.patch,files,review:digest(read(row,'agent-review.json'))})
    assert.equal(remote(),base,'审核期间远端 main 已改变，请重新验收')
    git('push','--porcelain','--no-follow-tags','origin',commit+':'+ref)
    assert.equal(remote(),commit,'尚未确认远端提交，保留现场')
    assert.equal(pin(),base,'推送后工作区有变化，请在干净的 main 同步')
    git('merge','--ff-only','--no-edit',commit)
    assert.equal(pin(),commit)
    return commit
  }

  function recover(row){
    if(!existsSync(join(row.out,'main.json')))return
    const {base,commit,patch,files,review}=parse(row,'main.json')
    assert.ok([base,commit].every(id=>/^[0-9a-f]{40}$/.test(id)),'提交记录格式错误')
    const head=pin()
    const test=spawnSync('git',['merge-base','--is-ancestor',commit,head],{cwd})
    if(test.status!==0)return
    assert.equal(remote(),head,'本地与远端 main 不一致')
    const input=read(row,'review.patch'),audit=parse(row,'agent-review.json')
    assert.equal(review,digest(read(row,'agent-review.json')))
    assert.ok(patch===row.data.patch&&patch===digest(input)&&patch===audit.patch,'提交补丁摘要不符')
    assert.equal(reviewDecision(audit,parse(row,'report.json').candidate,1),'ready')
    assert.equal(git('show','-s','--format=%P',commit),base)
    assert.equal(git('rev-parse',commit+'^{tree}'),tree(base,input,files))
    return {commit,audit}
  }

  function sync(){
    const base=pin()
    if(remote()===base)return
    const gh=(...args)=>execFileSync('gh',['api',...args],{cwd,encoding:'utf8',timeout:60000}).trim()
    assert.equal(gh('user','--jq','.login'),'Comedian1926')
    assert.equal(gh('repos/Comedian1926/OpenKFC/actions/variables/OPENKFC_EVOLUTION','--jq','.value'),'true','定时迭代已暂停')
    git('fetch','--no-tags','origin',ref+':refs/remotes/origin/main')
    const head=git('rev-parse','origin/main')
    git('merge-base','--is-ancestor',base,head)
    assert.equal(pin(),base)
    git('merge','--ff-only','--no-edit',head)
    if(git('diff','--name-only',base,head,'--','package-lock.json'))
      execFileSync('npm',['ci','--no-audit','--no-fund','--prefer-offline'],{cwd,stdio:'inherit'})
    assert.equal(pin(),head)
  }
  return {pin,publish,recover,sync}
}

// Start a fresh process after fast-forwarding so the exact code from main
// handles the full queue check, review and publication.
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {values}=parseArgs({options:{generate:{type:'boolean'},'review-only':{type:'boolean'},'dry-run':{type:'boolean'}}})
  const dry=values['dry-run']
  assert.ok(dry||values.generate,'请指定 --dry-run 或 --generate')
  if(!dry){
    const release=lockCycle(resolve('evolution'))
    try{mainPublisher().sync()}finally{release()}
  }
  const args=['evolution/auto.mjs','--scheduled','--publish-main',values['review-only']?'--review-only':'--auto-review',dry?'--dry-run':'--generate']
  const result=spawnSync(process.execPath,args,{stdio:'inherit'})
  if(result.error)throw result.error
  process.exitCode=result.status??1
}
