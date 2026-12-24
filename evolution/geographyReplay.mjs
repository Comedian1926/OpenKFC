// Scripted input against the production build. The debug pose is set only at
// independent starts and inspection cameras, never between legs of a route.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {inCity} from './replay.mjs'
import {observeWorld,settleHud,trackPlace} from './worldReplay.mjs'
import {sha} from './iteration.mjs'
import {crossings,bridgeLanes,deckViews,streets,roundTrip,piers,bearings,geoFile,geoImage,geographySummary,maxFrameDelta,maxFrameDrift} from './geography.mjs'

async function pose(page,x,z,yaw=0,pitch=-.08,y){
  await page.evaluate(({x,z,yaw,pitch,y})=>{
    const t=window.__blade.travel,s=t.state
    if(document.querySelector('dialog[open]')||s.onPunt)throw Error('途中不能重置起点')
    t.go(1)
    s.p.set(x,y??t.height(x,z,0),z)
    Object.assign(s,{yaw,pitch,thirdPerson:false})
  },{x,z,yaw,pitch,y})
}

// Sample the centre of the submitted WebGL frame before the drawing buffer
// is discarded. A compositor screenshot can still show the preceding street
// even when the DOM, player position and camera have all updated.
export async function frameSample(jpeg){
  let source
  if(jpeg){
    const data=Uint8Array.from(atob(jpeg),c=>c.charCodeAt(0))
    source=await createImageBitmap(new Blob([data],{type:'image/jpeg'}))
  }else{
    const b=window.__blade
    b.frame(0)
    source=b.renderer.domElement
  }
  const c=new OffscreenCanvas(32,18).getContext('2d',{willReadFrequently:true})
  c.imageSmoothingQuality='high'
  const {width:w,height:h}=source
  c.drawImage(source,w/4,h/4,w/2,h/2,0,0,32,18)
  if(jpeg)source.close()
  return Array.from(c.getImageData(0,0,32,18).data).filter((_,i)=>i%4!==3)
}

const difference=(a,b)=>a.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0)/a.length
const presented=page=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))

// Immediately after a long move the canvas and screenshot can *both* show
// the last street. Render the new pose again on a separate presentation tick.
// The manual clock stays at zero, including during the under-bridge shot.
export async function stableFrame(page,previous){
  for(let i=0;i<3;i++){
    await presented(page)
    const sample=await page.evaluate(frameSample)
    const drift=difference(sample,previous)
    if(drift<=maxFrameDrift)return {sample,drift}
    previous=sample
  }
  throw Error('补测机位未稳定')
}

export async function presentedView(page,reference){
  // Wait for presentation, without advancing simulation or changing pose.
  for(let attempt=0;attempt<3;attempt++){
    await presented(page)
    const image=await page.screenshot({type:'jpeg',quality:90,animations:'disabled'})
    if(!reference)return {image} // The open atlas covers the 3D canvas.
    const shown=await page.evaluate(frameSample,image.toString('base64'))
    const delta=difference(shown,reference)
    if(delta<=maxFrameDelta)return {image,delta}
  }
  throw Error('专项截图与当前渲染帧不符')
}

async function hud(page,shot,view){
  const sample=view?await page.evaluate(frameSample):await page.evaluate(()=>window.__blade.frame(0))
  await page.evaluate(settleHud)
  if(view)await shot(view,sample)
  return page.evaluate(observeWorld)
}

// Advance only the real movement controller, as in a world "hold" step.
// Bounds on ticks and distance prevent an obstruction from hanging the run.
async function walk(page,key,end,{ticks=120,coast=false}={}){
  const advance=({key,end,ticks,start})=>{
    const t=window.__blade.travel,s=t.state,p=s.p
    const sample=()=>[p.x,p.y,p.z,!!(s.air||s.swimming||s.ragdoll||s.flight||s.onPunt||s.ride),s.pressure]
    const points=start?[sample()]:[]
    for(let i=0;i<ticks;i++){
      t.move(1/60)
      points.push(sample())
      if(end!==undefined&&(key==='w'?p.z<=end:p.z>=end))break
    }
    return points
  }
  let points
  await page.keyboard.down('Shift')
  await page.keyboard.down(key)
  try{
    points=await page.evaluate(advance,{key,end,ticks:end===undefined?ticks:2399,start:end!==undefined||coast})
  }finally{
    await page.keyboard.up(key)
    await page.keyboard.up('Shift')
  }
  if(coast)points.push(...await page.evaluate(advance,{ticks:24}))
  return {key,points}
}

async function atlasRoute(page,shot){
  await page.keyboard.press('m')
  await page.locator('#pin').waitFor({state:'visible'})
  const read=()=>page.evaluate(async()=>{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const pin=document.getElementById('pin'),scale=document.getElementById('mapScale')
    if(pin.hidden)throw Error('舆图定位点消失')
    return {pin:[parseFloat(pin.style.left),parseFloat(pin.style.top)],
      scale:scale.getBoundingClientRect().width/parseFloat(scale.innerText)}
  })
  const {pin,scale}=await read()
  const names=await page.locator('.mapTools select').evaluate(el=>Array.from(el.options).slice(1).map(o=>o.text.split(' · ')[0]))
  const markers=await page.locator('#map .spot:visible span').allInnerTexts()
  await shot('atlas')
  await page.locator('#map').focus()
  await page.keyboard.press('ArrowRight')
  const panX=(await read()).pin[0]
  await page.keyboard.press('+')
  const zoom=(await read()).scale
  await page.keyboard.press('Home')
  const homeX=(await read()).pin[0]
  const targets=[]
  for(const [name] of bearings){
    if(targets.length)await page.keyboard.press('m')
    assert.ok(await trackPlace(page,name),'舆图无法追踪'+name)
    const {x,z,tracking}=await hud(page)
    const pointer=await page.locator('#objective:visible').evaluate(el=>[parseFloat(el.style.left),parseFloat(el.style.top)])
    await page.keyboard.press('x')
    const info=page.locator('#windRose[open] .windInfo')
    assert.equal(await info.locator('strong').innerText(),name)
    const [,bearing,metres]=(await info.locator('span').innerText()).match(/^(.+?)\s*·\s*直距\s*(\d+)\s*米$/)??[]
    await page.keyboard.press('x')
    targets.push({x,z,tracking,pointer,bearing,distance:Number(metres)})
  }
  return {pin,scale,panX,zoom,homeX,names,markers,targets}
}

async function streetsRoute(page,raw,shot,indices){
  for(const index of indices){
    const [x,z,stops]=streets[index]
    await pose(page,x,z)
    if(!raw.atlas){
      await hud(page)
      raw.atlas=await atlasRoute(page,shot)
    }
    for(const [i,[end]] of roundTrip(z,stops).entries()){
      const leg=await walk(page,i<stops.length?'w':'s',end)
      const state=await hud(page,shot,x===0&&end===-145&&i<stops.length?'street':null)
      raw.road.push({...leg,location:state.location,tracking:state.tracking,at:[state.x,state.z]})
    }
  }
}

async function bridgesRoute(page,raw,shot,indices,supplement){
  for(const i of indices){
    const span=crossings[i]
    const [,x,z]=span
    const lanes=[],rails=[]
    raw.spans.push({lanes,rails})
    for(const [lane,a,b] of bridgeLanes(span)){
      await pose(page,lane,a)
      lanes.push([await walk(page,'w',b),await walk(page,'s',a)])
    }
    for(const key of ['a','d']){
      await pose(page,x,z)
      rails.push(await walk(page,key))
    }
    if(supplement){
      await pose(page,x,z+9,0,-.14)
      await hud(page,shot,deckViews[i])
    }
  }
  // Fixed bank view of the arch and a control for the shared lamp branch.
  await pose(page,-18,16,Math.atan2(18,16),.035,0)
  await hud(page,shot,'arch')
  if(indices.includes(5)){
    await pose(page,316,208,-.47,-.16)
    await hud(page,shot,'east')
  }
}

// Keep all full-size deck views on disk. Give the reviewer a compact sheet
// rendered outside the candidate page, in the same order as the walk results.
async function deckSheet(page,out,stage){
  const blank=await page.context().browser().newPage()
  try{
    const frames=[...deckViews,'arch'].map(view=>readFileSync(join(out,geoImage(stage,view)),'base64'))
    const encoded=await blank.evaluate(async frames=>{
      const canvas=document.createElement('canvas')
      canvas.width=960
      canvas.height=1080
      const ctx=canvas.getContext('2d')
      for(const [i,frame] of frames.entries()){
        const data=Uint8Array.from(atob(frame),c=>c.charCodeAt(0))
        const bitmap=await createImageBitmap(new Blob([data],{type:'image/jpeg'}))
        ctx.drawImage(bitmap,(i%2)*480,Math.floor(i/2)*270,480,270)
        bitmap.close()
      }
      return canvas.toDataURL('image/jpeg',.94).split(',')[1]
    },frames)
    const data=Buffer.from(encoded,'base64')
    writeFileSync(join(out,geoImage(stage,'decks')),data)
    return sha(data)
  }finally{await blank.close()}
}

async function sailing(page,raw,shot){
  const choose=async stop=>{
    await page.keyboard.press('c')
    await page.locator('#boatPanel[open] .piers button').filter({hasText:stop}).click()
    await page.locator('#boatPanel').waitFor({state:'hidden'})
    await hud(page)
  }
  const action=()=>page.locator('#boatAction:visible strong').innerText()
  await choose(piers[0])
  for(const [i,from] of piers.entries()){
    const to=piers[1-i]
    const run={from,to,points:[]}
    raw.voyages.push(run)
    assert.equal(await action(),'乘船')
    await choose(to)
    assert.equal(await action(),'直接靠岸')
    for(const mid of [true,false]){
      const part=await page.evaluate(({mid,dir})=>{
        const {travel:t,camera}=window.__blade,s=t.state,p=s.p,boat=t.passenger
        const points=[]
        for(let i=0;i<900&&!boat.arrived;i++){
          t.move(1/60)
          const under=Math.abs(p.x)<4.5
          if(under)t.aim(camera)
          points.push([p.x,s.worldY,p.z,boat.remaining,!!(s.onPunt&&boat.occupied&&!s.swimming&&!s.air),
            under?camera.position.y:null,under?t.worldHeight(p.x,p.z):null])
          if(mid&&p.x*dir>=0)break
        }
        return {points,from:boat.from?.name,to:boat.to?.name,arrived:boat.arrived}
      },{mid,dir:i?-1:1})
      assert.equal(part.from,from)
      assert.equal(part.to,to)
      assert.equal(part.arrived,!mid,'客船未连续驶过桥下')
      run.points.push(...part.points)
      await hud(page,shot,mid&&!i?'under':null)
    }
    assert.equal(await action(),'下船')
    await page.keyboard.press('c')
    await hud(page)
    run.landed=await page.evaluate(()=>{
      const t=window.__blade.travel,s=t.state
      t.move(1/60)
      return {x:s.p.x,z:s.p.z,pier:t.pier()?.name,
        dry:!s.swimming&&!s.air&&!s.onPunt&&!t.passenger.occupied}
    })
    assert.equal(await action(),'乘船')
    const east=i===0,turn={ticks:16,coast:true}
    const ashore=run.ashore={}
    if(east)ashore.out=await walk(page,'d',undefined,turn)
    ashore.away=await walk(page,'w',-18)
    ashore.offPier=await page.evaluate(()=>!window.__blade.travel.pier())
    // Release just before the turn and let the controller coast to rest.
    ashore.back=await walk(page,'s',run.landed.z-(east ? .25 : 0),{coast:east})
    if(east)ashore.home=await walk(page,'a',undefined,turn)
    await hud(page)
    ashore.returned=await page.evaluate(()=>window.__blade.travel.pier()?.name)
    assert.equal(await action(),'乘船')
  }
}

export async function restoreLegacy(page){
  const legacySave=readFileSync(new URL('../tests/fixtures/kaifeng-v1.json',import.meta.url))
  await page.keyboard.press('l')
  await page.locator('#journal input').setInputFiles({name:'kaifeng-v1.json',mimeType:'application/json',buffer:legacySave})
  await page.locator('#journal').waitFor({state:'hidden'})
  const {x,z,location,gameSeconds,coins,air,onPunt,swimming}=await hud(page)
  const {player,met}=await page.evaluate(()=>window.__blade.game())
  return {x,z,location,seconds:gameSeconds,coins,appearance:player.appearance,met,dry:!air&&!onPunt&&!swimming}
}

export async function replayGeography(web,out,report,stage,build,supplement=false){
  const {profile,scope}=report.geography
  const raw={profile,stage,base:report.base,candidate:report.candidate,build,views:{},road:[],spans:[],voyages:[]}
  console.log('地理专项回放',profile,stage,JSON.stringify(scope))
  let data
  try{
    await inCity(web,'&play=1#zhouqiao',async page=>{
      const shot=async(view,sample)=>{
        const stable=supplement&&sample?await stableFrame(page,sample):{sample}
        const camera=await page.evaluate(()=>{
          const c=window.__blade.camera
          return [...c.position.toArray(),...c.quaternion.toArray(),c.fov,c.zoom,c.aspect]
        })
        const {image,delta}=await presentedView(page,stable.sample)
        writeFileSync(join(out,geoImage(stage,view)),image)
        raw.views[view]={camera,hash:sha(image),delta,drift:stable.drift}
      }
      await page.evaluate(()=>document.fonts.ready.then(()=>{}))
      if(scope.streets.length)await streetsRoute(page,raw,shot,scope.streets)
      else await hud(page)
      if(scope.bridges.length)await bridgesRoute(page,raw,shot,scope.bridges,supplement)
      if(scope.sail)await sailing(page,raw,shot)
      if(scope.legacy)raw.legacy=await restoreLegacy(page)
      if(supplement&&profile==='bridge')raw.decks=await deckSheet(page,out,stage)
    })
  }finally{
    data=JSON.stringify(raw)
    writeFileSync(join(out,geoFile(stage)),data)
  }
  const summary=geographySummary(raw,scope)
  return {build,digest:sha(data),summary}
}
