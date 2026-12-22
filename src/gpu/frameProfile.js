import {passTimings} from './passTimings.js'

export const gpuStages={main:'主画面',shadow:'阴影',reflection:'水面倒影',post:'后处理及其他',compute:'计算'}
export const cpuStages={controller:'输入与天气',actors:'角色与动物',stream:'街区加载',city:'城市场景',cull:'可见性',submit:'渲染提交'}

function stats(values){
  if(!values.length)return null
  values.sort((a,b)=>a-b)
  const at=q=>values[Math.ceil(q*values.length)-1]
  return {count:values.length,mean:values.reduce((s,x)=>s+x,0)/values.length,
    p50:at(.5),p95:at(.95),max:at(1)}
}

export function summarizeFrames(rows){
  const intervals=rows.map(f=>f.interval).filter(Number.isFinite)
  const frame=stats(intervals)
  const worst=frame&&rows.find(row=>row.interval===frame.max)
  const timed=rows.filter(f=>f.gpu)
  const stages=(keys,list,read)=>Object.fromEntries(Object.keys(keys).map(k=>
    [k,stats(list.map(row=>read(row)[k]).filter(Number.isFinite))]))
  return {
    samples:rows.length,frame,fps:frame?1000/frame.mean:null,
    worstFrame:worst?{id:worst.id,cpu:worst.cpu.total,gpu:worst.gpu?.total??null}:null,
    over50:intervals.filter(x=>x>50).length,over100:intervals.filter(x=>x>100).length,
    cpu:stats(rows.map(f=>f.cpu.total)),gpu:stats(timed.map(f=>f.gpu.total)),
    cpuStages:stages(cpuStages,rows,f=>f.cpu.stages),
    gpuStages:stages(gpuStages,timed,f=>f.gpu.stages),
    pending:rows.filter(f=>f.gpuStatus==='pending').length,
    missing:rows.filter(f=>f.gpuStatus==='missing').length
  }
}

// A frame owns the time until the *next* animation callback. Don't charge
// a slow submission to its successor, or count time spent in a hidden tab.
export function frameProfile(renderer,render,views,metadata,capacity=600){
  const gpu=passTimings(renderer,render.timings,views)
  const ring=new Array(capacity)
  let next=0,count=0,serial=0,previous=null,current=null,start,last,running=false
  const recent=(n=capacity)=>{
    const size=Math.min(n,count)
    return Array.from({length:size},(_,i)=>ring[(next-size+i+capacity)%capacity])
  }
  function mark(stage){
    const t=performance.now()
    current.cpu.stages[stage]=t-last
    last=t
  }
  return {
    supported:!!gpu,
    backend:metadata.backend,
    get running(){return running},
    recent,
    start(){
      if(running)return
      running=true
      gpu?.start()
    },
    async pause(){
      running=false
      previous=null
      await gpu?.stop()
    },
    reset(){
      previous=null
      count=next=0
      ring.fill(undefined)
    },
    interrupt(){previous=null},
    begin(now,wallStart){
      if(!running)return
      if(previous&&now>previous.raf)previous.interval=now-previous.raf
      start=last=wallStart
      current={id:++serial,raf:now,interval:null,cpu:{stages:{}},gpu:null,gpuStatus:'unavailable'}
      gpu?.begin(current)
      return mark
    },
    end(context){
      gpu?.end()
      const {render:draw,compute,memory}=renderer.info
      const {width,height}=renderer.domElement
      current.cpu.total=last-start
      Object.assign(current,context,{width,height,draws:draw.drawCalls,triangles:draw.triangles,
        renderPasses:draw.frameCalls,computePasses:compute.frameCalls,
        textures:memory.textures,geometries:memory.geometries,programs:memory.programs})
      ring[next]=previous=current
      next=(next+1)%capacity
      count=Math.min(capacity,count+1)
      current=null
    },
    report(){
      const frames=recent()
      return {version:1,created:new Date().toISOString(),...metadata,timestamps:!!gpu,
        capacity,unit:'ms',summary:summarizeFrames(frames),frames}
    }
  }
}
