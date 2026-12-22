import {summarizeFrames,cpuStages,gpuStages} from './gpu/frameProfile.js'

const fixed=n=>Number.isFinite(n)?n.toFixed(1):'—'
const budget=1000/60

function chart(frames){
  const lines=frames.map((row,i)=>{
    const h=Math.min(48,(row.interval??0)/budget*16)
    const color=h>32?'#ec9272':h>16?'#dfbd80':'#83c5ad'
    return `<rect x="${(120-frames.length+i)*3}" y="${48-h}" width="2.5" height="${h}" fill="${color}"/>`
  })
  return `<svg viewBox="0 0 360 48" preserveAspectRatio="none" aria-label="帧间隔，虚线为 16.7 毫秒">
    ${lines.join('')}<path d="M0 32H360" stroke="#fff7dc" stroke-dasharray="3 4"/></svg>`
}

function stages(labels,stats){
  return Object.entries(labels).map(([key,name])=>{
    const s=stats[key],width=Math.min(100,(s?.mean??0)/budget*100)
    return `<div class="profStage"><span>${name}</span><i><b style="width:${width}%"></b></i>
      <span>${fixed(s?.mean)}</span><span>${fixed(s?.p95)}</span></div>`
  }).join('')
}

export function profilePanel(profile,params){
  const el=id=>document.getElementById(id)
  const box=el('profilePanel'),toggle=el('showProfile'),pause=el('profPause'),save=el('profSave')
  const content=el('profDetail'),mode=el('profMode')
  let last=-Infinity

  function paint(){
    const frames=profile.recent(120),latest=frames.at(-1)
    const s=summarizeFrames(frames)
    const backend=profile.backend==='webgpu'?'WebGPU':'WebGL 2'
    mode.textContent=backend+' · '+(profile.running?'采样中':'已暂停')+(latest?' · '+latest.width+' × '+latest.height:'')
    pause.textContent=profile.running?'暂停':'继续'
    save.disabled=!latest
    if(!latest){content.textContent='等待画面更新…';return}
    const head=(name,stat)=>`<div class="profStage profHeading"><strong>${name}</strong>
      <span>${stat?.count??0} 帧</span><span>均值</span><span>P95</span></div>`
    content.innerHTML=`
      <div class="profLine profNumbers">
        <span><b>${fixed(s.fps)}</b> FPS</span><span>CPU <b>${fixed(s.cpu.mean)}</b></span>
        <span>GPU <b>${fixed(s.gpu?.mean)}</b> ms</span>
      </div>
      <div class="profLine"><span>帧间隔 · 最近 ${s.frame?.count??0} 帧</span><span>虚线 16.7 ms</span></div>
      ${chart(frames)}
      <div class="profLine"><span>P50 ${fixed(s.frame?.p50)}</span><span>P95 ${fixed(s.frame?.p95)}</span><span>最长 ${fixed(s.frame?.max)} ms</span></div>
      <div class="profLine"><span>超过 50 ms　${s.over50} 帧</span><span>超过 100 ms　${s.over100} 帧</span></div>
      ${s.worstFrame?`<small>最长帧 #${s.worstFrame.id}　CPU ${fixed(s.worstFrame.cpu)}　GPU ${fixed(s.worstFrame.gpu)} ms</small>`:''}
      ${profile.supported?
        head('GPU · ms',s.gpu)+stages(gpuStages,s.gpuStages)+
        `<small>仅统计执行帧　待回读 ${s.pending}　无效 ${s.missing}</small>`:
        '<p>当前后端或设备不支持 GPU 时间戳</p>'}
      ${head('主线程 · ms',s.cpu)}${stages(cpuStages,s.cpuStages)}
      <div class="profLine profCounts"><span>${latest.draws} 次绘制</span><span>约 ${fixed(latest.triangles/1e4)} 万三角面</span></div>
      <div class="profLine"><span>纹理 ${latest.textures}</span><span>几何体 ${latest.geometries}</span><span>程序 ${latest.programs}</span></div>`
  }

  async function stop(){
    const done=profile.pause()
    paint()
    await done
    if(!profile.running)paint()
  }
  function show(open){
    toggle.checked=open
    box.hidden=!open
    if(open){profile.start();last=-Infinity;paint()}
    else stop()
  }
  toggle.onchange=()=>show(toggle.checked)
  el('profClose').onclick=()=>show(false)
  pause.onclick=()=>{
    if(profile.running)stop()
    else{profile.start();paint()}
  }
  el('profClear').onclick=()=>{profile.reset();paint()}
  save.onclick=async()=>{
    const resume=profile.running
    if(resume)await stop()
    const report=profile.report()
    if(resume&&!box.hidden)profile.start()
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:'application/json'}))
    link.download='OpenKFC-profile-'+Date.now()+'.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),10000)
    paint()
  }
  window.addEventListener('keydown',e=>{
    if(e.code!=='F8'||e.altKey||e.metaKey||e.ctrlKey)return
    e.preventDefault()
    if(!e.repeat)show(box.hidden)
  })
  document.addEventListener('visibilitychange',()=>profile.interrupt())
  if(params.get('profile')==='1')show(true)
  return now=>{
    if(!box.hidden&&now-last>=500){last=now;paint()}
  }
}
