// Use the game's own named cameras. The proposal cannot supply a URL,
// renderer script or a different camera for the candidate.
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {inCity} from './replay.mjs'
import {frameSample,presentedView,stableFrame} from './geographyReplay.mjs'
import {sha} from './iteration.mjs'
import {worldPlan} from './worldPlan.mjs'

export function cityViews(dir='scripts'){
  const views={}
  if(!existsSync(dir))return views
  for(const entry of readdirSync(dir,{withFileTypes:true})){
    const match=/^([a-z]+)-views\.json$/.exec(entry.name)
    if(!entry.isFile()||!match)continue
    // These two gallery keys differ from the filenames in src/main.js.
    const name=({plot:'plots',ward:'district'})[match[1]]??match[1]
    const shots=JSON.parse(readFileSync(join(dir,entry.name),'utf8'))
    shots.forEach(({title},i)=>{views[name+'-'+(i+1)]=title})
  }
  return views
}

// Decode the PNGs in a blank page, outside the candidate's JS context.
// A change is evidence for review, never an automatic aesthetic judgement.
export async function compareFrames(page,first,second,frame){
  return page.evaluate(async ({images,frame})=>{
    const [x,y,w,h]=frame
    const pixels=await Promise.all(images.map(async encoded=>{
      const bitmap=await createImageBitmap(await (await fetch('data:image/png;base64,'+encoded)).blob())
      if(bitmap.width!==960||bitmap.height!==540)throw Error('画面尺寸不一致')
      const ctx=new OffscreenCanvas(w,h).getContext('2d')
      ctx.drawImage(bitmap,-x,-y)
      bitmap.close()
      return ctx.getImageData(0,0,w,h).data
    }))
    const [a,b]=pixels
    let changed=0
    for(let i=0;i<a.length;i+=4)
      if(Math.abs(a[i]-b[i])>12||Math.abs(a[i+1]-b[i+1])>12||Math.abs(a[i+2]-b[i+2])>12)changed++
    return {changed,total:w*h}
  },{images:[first,second].map(buffer=>buffer.toString('base64')),frame})
}

export function captureView(web,out,place,name,frame,alternate=false){
  return inCity(web,'&play=1#'+place,async page=>{
    const camera=await page.evaluate(async()=>{
      await document.fonts.ready
      const b=window.__blade
      b.frame(0)
      const c=b.camera
      return [...c.position.toArray(),...c.quaternion.toArray(),c.fov,c.zoom,c.aspect]
    })
    assert.ok(camera.every(Number.isFinite),'机位异常')
    const png=await page.screenshot({path:join(out,name+'.png'),animations:'disabled'})
    const result={place,camera,digest:sha(png)}
    if(frame){
      const blank=await page.context().browser().newPage()
      result.difference=await compareFrames(blank,readFileSync(join(out,'before.png')),png,frame)
      await blank.close()
    }
    if(alternate){
      // Change perspective at the same landmark through the game's own input.
      const initial=await page.evaluate(()=>window.__blade.travel.state.thirdPerson)
      await page.keyboard.press('v')
      const {sample,drift}=await stableFrame(page,await page.evaluate(frameSample))
      const view=await page.evaluate(()=>{
        const {camera:c,travel}=window.__blade
        return {thirdPerson:travel.state.thirdPerson,
          camera:[...c.position.toArray(),...c.quaternion.toArray(),c.fov,c.zoom,c.aspect]}
      })
      assert.equal(view.thirdPerson,!initial,'现场视角切换失败')
      const {image,delta}=await presentedView(page,sample)
      writeFileSync(join(out,name+'-alt.jpg'),image)
      result.alternate={...view,delta,drift,digest:sha(image)}
    }
    return result
  })
}

export function verifyView({plan,before,after}){
  worldPlan(plan)
  for(const view of [before,after]){
    assert.equal(view.place,plan.place)
    assert.ok(Array.isArray(view.camera)&&view.camera.length===10&&view.camera.every(Number.isFinite),'缺少有效机位')
    assert.match(view.digest,/^[a-f0-9]{64}$/)
  }
  assert.deepEqual(after.camera,before.camera,'原版与候选机位不一致')
  const {changed,total}=after.difference
  assert.equal(total,plan.frame[2]*plan.frame[3])
  assert.ok(Number.isInteger(changed)&&changed>0&&changed<=total&&before.digest!==after.digest,'目标区域未见变化')
}
