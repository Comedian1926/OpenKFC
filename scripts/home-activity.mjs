// Local, read-only feed. Only export known milestones, never raw logs, model output or patches.
import {readdir,readFile,lstat} from 'node:fs/promises'
import {join} from 'node:path'

async function entries(dir) {
  try { return await readdir(dir,{withFileTypes:true}) }
  catch (e) { if (e.code==='ENOENT') return []; throw e }
}
async function metadata(dir,name) {
  try {
    const file=join(dir,name)
    const stat=await lstat(file)
    if(stat.isFile() && stat.size<2_000_000) return JSON.parse(await readFile(file,'utf8'))
  } catch { /* Writers can be midway through replacing a report. */ }
}
const readable = text => typeof text==='string' && /^[\p{Script=Han}a-zA-Z0-9 ·，、：。！？「」—_-]{1,44}$/u.test(text) ? text : ''
const tasks = {
  develop:'已进入开发阶段',review:'等待独立复核',ready:'补丁已通过复核，等待人工处理',
  published:'已提交草稿',failed:'本轮未通过',clear:'未复现原有问题',skipped:'本轮没有选题',rejected:'候选未通过'
}
function action(step) {
  if(!step) return ''
  if(readable(step.tap || step.click)) return '点击「'+(step.tap || step.click)+'」'
  if(readable(step.key)) return '按下 '+step.key.toUpperCase()
  if(step.move || step.hold) return '移动角色'
  if(Number.isFinite(step.wait)) return '等待 '+step.wait+' 毫秒'
  return ''
}

async function scan(dir,kind,now) {
  const files=new Map()
  for (const f of await entries(dir)) {
    if (!f.isFile()) continue
    const stat=await lstat(join(dir,f.name))
    if(stat.isFile() && stat.size && now-stat.mtimeMs<30*60_000) files.set(f.name,stat)
  }
  if(!files.size) return
  const events=[]
  let image
  function add(name,actor,detail,shot=false){
    const file=files.get(name)
    if(!file) return
    events.push({actor,detail,at:Math.round(file.mtimeMs)})
    if(shot && file.size<=3_000_000 && (!image || image.at<file.mtimeMs))
      image={at:file.mtimeMs,path:join(dir,name),version:Math.round(file.mtimeMs)+'-'+file.size}
  }
  const plan=await metadata(dir,'goal.json')
  let title=readable(plan?.title) || '新玩法'
  if(kind==='iterations'){
    const state=await metadata(dir,'state.json')
    if(!state || !Object.hasOwn(tasks,state.status)) return
    title=readable(state.experiment?.title)||readable(state.scenario)||'游戏迭代'
    add('state.json','迭代',tasks[state.status])
  }else{
    add('goal.json','策划','已确定玩法目标')
    add('candidate.js','开发','已生成玩法代码')
    add('candidate.json','开发','已提交候选改动')
    add('before-build.log','构建','已记录原版构建结果')
    add('game-tests.log','测试','已记录玩法测试结果')
    add('build.log','构建','已记录候选构建结果')
    for(const name of files.keys()){
      if(/^[a-zA-Z0-9_-]+\.test\.mjs\.log$/.test(name)) add(name,'测试','完成 '+name.split('.')[0]+' 测试进程')
      const match=/^(play|before|control)-(\d{1,3})\.jpg$/.exec(name)
      if(match){
        const [,path,index]=match
        const label={play:'主路径',control:'对照',before:'原版'}[path]
        const step=plan?.[path==='control'?'control':'play']?.[Number(index)-1]
        const detail=action(step)
        add(name,'试玩',label+'第 '+index+' 步'+(detail?' · '+detail:''),true)
      }
      if(/^(city|start|progress|won|lost|narrow|landscape)\.png$/.test(name))
        add(name,'试玩','已记录'+({city:'入城',start:'开局',progress:'操作',won:'获胜',lost:'失败',narrow:'窄屏',landscape:'横屏'})[name.slice(0,-4)]+'画面',true)
    }
    for(const name of ['report.json','review.json','decision.json','review-retries.json','agent-review.json','closed.json']){
      if(!files.has(name)) continue
      const value=await metadata(dir,name)
      if(name==='closed.json'){
        if(value?.accepted===false) add(name,'验收','已归档')
        if(value?.accepted===true) add(name,'验收',/^[0-9a-f]{40}$/.test(value.commit)?'已合入 main':'已合入本地游戏')
      }else if(name==='review-retries.json') add(name,'验收','高风险，等待补测')
      else if(value?.method==='checks'&&value.verdict==='approve') add(name,'验收','自动验收通过')
      else if(value?.verdict==='approve'||value?.verdict==='reject') add(name,'验收',value.verdict==='approve'?'独立复核通过':'独立复核未通过')
      else if(Object.hasOwn(tasks,value?.status)) add(name,'验收',tasks[value.status])
      else if(value?.error) add(name,'测试','本轮中断，等待检查')
    }
  }
  events.sort((a,b)=>a.at-b.at)
  const last=events.at(-1)
  if(!last || now-last.at>10*60_000) return
  return {title,events:events.slice(-30),image}
}

export async function latestActivity(root,now=Date.now()){
  let latest
  for(const [kind,pattern] of [['playtests',/^run-[a-zA-Z0-9]{6}$/],['iterations',/^\d{4}-\d\d-\d\d$/]]){
    const base=join(root,'artifacts',kind)
    for(const d of await entries(base)){
      if(!d.isDirectory()||!pattern.test(d.name)) continue
      const dir=join(base,d.name)
      if(now-(await lstat(dir)).mtimeMs>30*60_000) continue
      const run=await scan(dir,kind,now)
      if(run && (!latest || run.events.at(-1).at>latest.events.at(-1).at)) latest=run
    }
  }
  return latest
}

export function homeActivity(){
  const install=server=>{
    server.middlewares.use('/home/activity.json',async(req,res)=>{
      res.setHeader('Cache-Control','no-store')
      res.setHeader('Content-Type','application/json')
      try{
        const current=await latestActivity(server.config.root)
        if(!current) return res.end('null')
        const {title,events,image}=current
        const data={title,events,version:image?.version}
        if(image && req.headers['x-last-frame']!==image.version){
          const type=image.path.endsWith('.png')?'png':'jpeg'
          data.frame='data:image/'+type+';base64,'+(await readFile(image.path)).toString('base64')
        }
        res.end(JSON.stringify(data))
      }catch{res.statusCode=503;res.end('null')}
    })
  }
  return {name:'openkfc-home-activity',configureServer:install,configurePreviewServer:install}
}
