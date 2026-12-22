import {waterSight,stoneRange,waterRange} from './capital/waterSight.js'
import * as T from 'three'

// Share all vertex streams with the full tile geometry. Only the index buffer
// changes. A dead band keeps the same silhouette while walking along a cutoff.
export function roofLevels(group,low){
  const levels=[],shared=new Map()
  for(const mesh of group.children){
    const full=mesh.geometry
    // Trees made from one prototype can occupy different 56 m cells.
    // Each draw chooses its distance independently, sharing both buffers.
    const material=mesh.material?.name
    const stem=material==='枝干·老皮'
    const crown=material==='枝叶·冠层'
    const inn=mesh.material?.userData?.fanlouLod
    const distance=crown?140:inn?(low?96:128):stem?(low?68:96):(low?24:40)
    if(shared.has(full)){
      levels.push({mesh,full,far:shared.get(full),box:new T.Box3().setFromObject(mesh),distance})
      continue
    }
    const index=full.userData.farIndex
    if(!index)continue
    const far=new T.BufferGeometry()
    // Final packing replaces normals and colours after the LOD pair is built.
    far.attributes=full.attributes
    far.setIndex(index)
    // The global shadow has 4–8 cm texels. Avoid rasterizing the fine
    // ribs there. Restore the full index for the local sun and main camera.
    const fine=full.index
    if(stem||crown||inn)shared.set(full,far)
    else{
      mesh.onBeforeShadow=(_renderer,_mesh,_eye,light,geometry)=>{
        if(geometry===full && light.right-light.left>100)full.setIndex(far.index)
      }
      mesh.onAfterShadow=()=>full.setIndex(fine)
    }
    delete full.userData.farIndex
    const box=new T.Box3().setFromObject(mesh)
    levels.push({box,mesh,full,far,distance})
  }
  return (eye,zoom=1)=>{
    for(const {box,mesh,full,far,distance} of levels){
      const radius=distance*Math.max(1,zoom)+(mesh.geometry===full?6:0)
      mesh.geometry=box.distanceToPoint(eye)>radius?far:full
    }
  }
}

// The river's enclosing sphere spans most of the city. Test the actual thin
// strip before paying for an entire second camera and its reflection pass.
export function riverView(mesh,paving=[]){
  const clip=new T.Matrix4(),frustum=new T.Frustum()
  const banks=mesh.userData.reaches,parts=mesh.userData.waterSections
  const index=mesh.geometry.index
  const all=index.array.slice()
  // Only the active-section change below needs an index upload. Dynamic
  // usage would resend the entire river on every unchanged view in r185.
  index.setUsage(T.StaticDrawUsage)
  mesh.geometry.setDrawRange(0,0)
  const active=new Uint8Array(parts.length)
  const sight=waterSight(parts)
  const quay=new T.Box3(new T.Vector3(-139,-1,-118),new T.Vector3(139,.12,35))
  return camera=>{
    if(!camera)return
    camera.updateMatrixWorld()
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(clip)
    // Wet paving shares the planar camera, even in a dry frame. A zero
    // index count still runs the Reflector callback before the road pass.
    // The enclosed South Street uses its own facade probes past z=35.
    // Resume planar reflections as soon as the quay enters the lens.
    const {x,y,z}=camera.position
    const local=y<7&&Math.abs(x)<9.25&&z>35&&z<84&&!frustum.intersectsBox(quay)
    const wet=!local&&paving.some(box=>box.distanceToPoint(camera.position)<stoneRange&&frustum.intersectsBox(box))
    mesh.visible=wet||banks.some(b=>frustum.intersectsBox(b))
    if(!mesh.visible)return
    sight.begin(camera,frustum)
    // Cull the visible water itself without creating additional Reflectors
    // or repeating the planar reflection pass for each river section.
    let changed=false,nearest=Infinity
    for(let i=0;i<parts.length;i++){
      // At street level behind the South Street fronts, distant canals
      // beyond the reflection range are hidden by the intervening blocks.
      const box=parts[i].box
      const show=Number(frustum.intersectsBox(box)&&(!local||box.distanceToPoint(camera.position)<waterRange)&&sight.visible(parts[i]))
      if(show)nearest=Math.min(nearest,box.distanceToPoint(camera.position))
      if(active[i]!==show){active[i]=show;changed=true}
    }
    if(changed){
      let n=0
      for(let i=0;i<parts.length;i++)if(active[i]){
        const {first,end}=parts[i]
        index.array.set(all.subarray(first,end),n)
        n+=end-first
      }
      mesh.geometry.setDrawRange(0,n)
      index.clearUpdateRanges()
      if(n){index.addUpdateRange(0,n);index.needsUpdate=true}
    }
    mesh.visible=wet||active.includes(1)
    mesh.userData.nearestWater=nearest
    const mirror=wet||nearest<waterRange
    if(mirror&&mesh.userData.skyOnly)mesh.forceUpdate=true
    mesh.userData.skyOnly=!mirror
  }
}

export function qualityMode(params,gpu,coarse){
  const mode=params.get('quality')
  if(mode==='performance')return 'low'
  if(mode==='high'||mode==='low')return mode
  return /SwiftShader|llvmpipe/i.test(gpu)||coarse?'low':'high'
}

export function qualitySettings(params){
  const form=document.getElementById('quality'),dialog=document.getElementById('displaySettings')
  const preset=form.elements.preset,apply=form.querySelector('button')
  const requested=params.get('quality')
  const current=['high','low','performance'].includes(requested)?requested:'auto'
  function reset(){
    preset.value=current
    apply.textContent='完成'
  }
  reset()
  document.getElementById('qualityName').textContent=form.querySelector(':checked + strong').textContent
  dialog.addEventListener('close',reset)
  form.onchange=()=>{apply.textContent=preset.value===current?'完成':'应用并重新入城'}
  form.onsubmit=e=>{
    e.preventDefault()
    if(preset.value===current)return dialog.close()
    const url=new URL(location.href)
    if(preset.value==='auto')url.searchParams.delete('quality')
    else url.searchParams.set('quality',preset.value)
    location.assign(url)
  }
  return current
}

// Live numbers use animation timestamps, without a synchronous GPU
// readback. Discard background-tab pauses and the first frame after enabling.
export function frameMeter(renderer,low,fast=false){
  const box=document.getElementById('frameStats')
  const fps=document.getElementById('fps'),value=document.getElementById('fpsValue')
  const show=document.getElementById('showFps'),details=document.getElementById('showStats')
  let last,stamp,count,cpuTime
  const samples=[]
  function reset(){
    last=stamp=undefined
    cpuTime=count=samples.length=0
    fps.hidden=!show.checked
    details.disabled=fps.hidden
    box.hidden=fps.hidden||!details.checked
    fps.setAttribute('aria-expanded',String(!box.hidden))
    value.textContent='--'
    box.textContent='采样中…'
  }
  // Keep the HUD choice across a quality reload, even in offline builds
  // where the browser may deny access to session storage.
  try{
    const mode=sessionStorage.getItem('blade.fps')
    if(mode!==null)show.checked=mode==='fps'||mode==='details'
    details.checked=mode==='details'
  }catch{}
  show.onchange=details.onchange=()=>{
    if(!show.checked)details.checked=false
    try{sessionStorage.setItem('blade.fps',!show.checked?'off':details.checked?'details':'fps')}catch{}
    reset()
  }
  fps.onclick=()=>details.click()
  reset()
  document.addEventListener('visibilitychange',reset)
  return (now,scale,gpu,cpu=0)=>{
    if(fps.hidden||document.hidden)return
    if(last===undefined){stamp=last=now;return}
    if(now<=last)return
    if(!box.hidden){samples.push(now-last);cpuTime+=cpu}
    last=now
    count++
    if(now-stamp<1000)return
    value.textContent=(1000*count/(now-stamp)).toFixed(1)
    stamp=now;count=0
    if(box.hidden)return
    const {width,height}=renderer.domElement
    const {calls,drawCalls,triangles}=renderer.info.render
    samples.sort((a,b)=>a-b)
    const at=q=>samples[Math.ceil(q*samples.length)-1].toFixed(1)
    box.textContent=(renderer.domElement.dataset?.backend==='webgpu'?'WebGPU':'WebGL 2')+'　'+(fast?'性能':low?'流畅':'精细')+'　'+width+' × '+height+'\n'+
      (scale!==undefined?'自动缩放 '+Math.round(scale*100)+'%'+(gpu>0?'　GPU '+gpu.toFixed(1)+' ms':'')+'\n':'')+
      (cpuTime>0?'主线程平均 '+(cpuTime/samples.length).toFixed(1)+' ms\n':'')+
      'P50 '+at(.5)+' ms　P95 '+at(.95)+' ms\n'+(drawCalls??calls)+' 次绘制　'+(triangles/1e4).toFixed(1)+' 万三角面'
    cpuTime=samples.length=0
  }
}

// The adaptive presets trade internal pixels for sustained slow
// frames. Use separate thresholds and a longer recovery window to avoid
// oscillating after an isolated shadow update or a time-of-day switch.
export function resolutionGovernor(low,resize,performanceMode=false){
  const target=1000/(low&&!performanceMode?30:60)
  let scale=1,slow=0,fast=0,severe=0
  return (ms,gpu=0)=>{
    if(ms<=0||ms>1000){slow=fast=severe=0;return}
    // Pixel scaling cannot solve a CPU-only stall. Retain headroom for
    // compositing and avoid upscaling when the GPU already fills the frame.
    const pressure=gpu>0?gpu>target*.95:ms>target*1.23
    // At 15 fps waiting for 36 frames costs over two seconds per step.
    // Only accelerate for consecutive slow frames, never isolated hitches.
    severe=pressure&&ms>=Math.max(50,target*1.9)?severe+1:0
    slow=pressure?slow+1:Math.max(0,slow-2)
    fast=ms<target*1.035&&gpu<target*.76?fast+1:Math.max(0,fast-8)
    const next=slow>=36||severe>=12?Math.max(.70,scale-.10):fast>=240?Math.min(1,scale+.05):scale
    if(Math.abs(next-scale)<.001)return
    scale=Math.round(next*100)/100;slow=fast=severe=0
    resize(scale)
  }
}
