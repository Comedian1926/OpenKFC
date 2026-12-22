// One local round, independent retrospective and optional independent review.
import {execFileSync,spawnSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {modelArgs} from './model.mjs'
import {lookup} from './catalog.mjs'
import {closeRound,learn,lockCycle,queueState,repairCooldown,rounds,weeklyState} from './cycle.mjs'
import {nextRequest} from './requests.mjs'
import {patchFiles} from './playPlan.mjs'
import {maxReviewRetries,retryState} from './reviewPolicy.mjs'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const root=fileURLToPath(new URL('.',import.meta.url))
const {values}=parseArgs({args:modelArgs,options:{
  resume:{type:'string'},repair:{type:'boolean'},generate:{type:'boolean'},scheduled:{type:'boolean'},
  'auto-review':{type:'boolean'},'review-only':{type:'boolean'},'publish-main':{type:'boolean'},
  learn:{type:'boolean'},close:{type:'string'},accept:{type:'string'},'dry-run':{type:'boolean'}}})
const {repair,generate,resume,scheduled,learn:weekly,close,accept,
  'dry-run':dry,'auto-review':auto,'review-only':only,'publish-main':publish}=values
const review=!!(auto||only),closing=close||accept
const modes=[close,accept,weekly,resume,repair].filter(Boolean)
if(publish&&(!review||!scheduled||repair||resume))throw Error('主分支发布必须启用定时巡检和独立审核')
if(review&&(weekly||closing)||only&&(auto||repair||resume))throw Error('自动审核参数冲突')
if(modes.length>1||closing&&(generate||dry||scheduled)||weekly&&scheduled||resume&&dry)
  throw Error('恢复、关闭、周复盘和指定修复不可混用')
if(!dry&&!generate&&!closing)throw Error('显式传入 --generate 才会调用本机模型')
if(!dry)lockCycle(root)
const publisher=publish?(await import('./main.mjs')).mainPublisher():null
publisher?.pin()
let rows=rounds(root)
const now=Date.now()
if(closing){
  closeRound(rows,closing,!!accept)
  console.log(accept?'已采纳到本地游戏，未提交或发布':'已结束待处理状态，游戏文件未改变',closing)
  process.exit(0)
}
function inspect(){
  if(weekly||resume&&!scheduled)return {choices:[],blocked:[]}
  const args=scheduled?['queue','--scheduled']:['explore']
  return JSON.parse(execFileSync(process.execPath,['evolution/iterate.mjs',...args],
    {encoding:'utf8',stdio:['ignore','pipe','inherit']}))
}
let scan=inspect()
const blocked=()=>new Set(scan.blocked.map(id=>lookup(id).file))
const reviewState=()=>({blocked:blocked(),requests:publisher?scan.requests:null})
const attempted=new Set()
async function audit(){
  if(!review||dry)return
  const {auditRound}=await import('./agentReview.mjs')
  for(const row of rounds(root).reverse()){
    if(row.closed||row.data.outcome!=='review'||attempted.has(row.id))continue
    attempted.add(row.id)
    console.log('独立审核',row.out)
    try{
      console.log(auditRound(row,reviewState(),()=>{scan=inspect();return reviewState()},publisher))
    }catch(error){
      console.error('审核未完成，保留待审',row.id,error.message.slice(0,500))
      process.exitCode=1
    }
  }
  rows=rounds(root)
  console.log('审核后待审',queueState(rows).pending.length)
}
// Always drain existing candidates before applying the queue limit.
if(!resume&&review&&!dry){
  await audit()
  if(only)process.exit(process.exitCode??0)
  if(attempted.size)scan=inspect()
}
const {pending,failed,pause}=queueState(rows)
// A queued change reserves its own files, not the entire city.
const reserved=blocked()
const reviewRetries=[]
for(const row of rows.filter(r=>pending.includes(r.id))){
  const report=JSON.parse(readFileSync(join(row.out,'report.json'),'utf8'))
  for(const path of patchFiles(report))reserved.add(path)
  if(dry){
    const {attempts,history}=retryState(row,report)
    if(history.length)reviewRetries.push({id:row.id,issue:row.data.request?.number,attempts,remaining:maxReviewRetries-attempts})
  }
}
const available=resume?[]:scan.choices.filter(c=>!reserved.has(lookup(c.id).file))
const cooldown=repair?new Set():repairCooldown(rows)
const choices=available.filter(c=>!cooldown.has(c.id))
const request=publisher&&!only?nextRequest(scan.requests,rows):undefined
if(dry){
  const {id,batch,done,end,next}=weeklyState(root,rows,now)
  const collecting=rows.filter(r=>r.data.recordedAt>=end&&r.data.recordedAt<=now).length
  console.log(JSON.stringify({scheduled:!!scheduled,review,publishMain:!!publisher,scan:scan.scan?.status,choices:choices.map(c=>c.id),
    cooldown:available.filter(c=>cooldown.has(c.id)).map(c=>c.id),blocked:scan.blocked,reserved:[...reserved],pending,reviewRetries,failed,pause,
    requests:publisher?scan.requests?.map(({number,comment,paused})=>({number,comment,paused}))??null:undefined,
    nextRequest:pause?undefined:request?.number,week:id,records:batch.length,done,collecting,next:new Date(next)},null,2))
  process.exit(0)
}
if(weekly||scheduled&&!resume){
  try{console.log('周复盘',JSON.stringify(await learn(root,rows,now,undefined,!!publisher)))}catch(error){
    if(weekly)throw error
    console.warn('周复盘中断，下次巡检重试',error.message)
  }
  if(weekly)process.exit(0)
}
if(!resume&&pause){
  console.log('暂停新题',pause,[...pending,...failed].join(' '))
  process.exit(process.exitCode??0)
}
if(scheduled)console.log('巡检',scan.scan?.status,'待审',pending.length)
if(!repair){
  const args=['evolution/play.mjs','--generate']
  for(const file of reserved)args.push('--exclude',file)
  if(resume)args.push('--resume',resume)
  let data
  if(request){
    args.push('--request')
    data=request
    console.log('已接收 Issue #'+request.number)
  }else if(choices.length){
    args.push('--findings')
    data=choices.map(({id,observation})=>({id,observation}))
  }
  const result=spawnSync(process.execPath,args,data?
    {stdio:['pipe','inherit','inherit'],input:JSON.stringify(data)}:{stdio:'inherit'})
  if(result.error)throw result.error
  if(request&&result.status===0)scan=inspect()
  if(result.status===0)await audit()
  process.exit(result.status===0?process.exitCode??0:result.status??1)
}
if(!choices.length&&reserved.size){
  console.log('已有待审或暂停的修复，跳过本次探索性修复')
  process.exit(0)
}
const {repairOnly}=await import('./repair.mjs')
if(await repairOnly(choices)==='review')await audit()
