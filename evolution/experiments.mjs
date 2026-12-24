// The host fixes the source path and observable fields for every experiment.
import assert from 'node:assert/strict'
const systems={
  journal:['journal','guide','cargo','destination'],
  compass:['windCompass','heading','bearing','windTarget'],
  forecast:['almanac','preview','hours','weather'],
  dial:['timeWheel','dial','preview'],
  patrol:['schedule','post','work','destination'],
  clock:['clock','time','branch','dial'],
  weather:['forecast','sky','weather','hours'],
  watchtower:['errand','hint','title']
}
export const filesBySystem=Object.fromEntries(Object.entries(systems).map(([id,[name]])=>[id,'src/game/'+name+'.js']))
export const fieldsBySystem=Object.fromEntries(Object.entries(systems).map(([id,[,...fields]])=>[id,fields]))

export function proposal(input){
  const {system,goal,cases}=input
  assert.ok(typeof system==='string'&&Object.hasOwn(systems,system),'未登记的系统')
  const fields=fieldsBySystem[system]
  assert.ok(typeof goal==='string'&&goal.trim().length>0&&goal.length<=200&&!/[\r\n]/.test(goal))
  assert.ok(Array.isArray(cases)&&cases.length>=2&&cases.length<=6,'需要一个改进目标和至少一个对照')
  const checks=cases.map(({seconds,place,field,includes})=>{
    assert.ok(Number.isSafeInteger(seconds)&&seconds>=0&&seconds<=604800)
    assert.ok(['well','tower','desk'].includes(place))
    assert.ok(fields.includes(field))
    assert.ok(typeof includes==='string'&&includes.trim().length&&includes.length<=60)
    return {seconds,place,field,includes}
  })
  assert.ok(new Set(checks.map(c=>c.seconds+':'+c.place)).size>=2,'对照必须换时间或位置')
  return {id:'experiment',system,title:'自主探索 · '+system,file:filesBySystem[system],goal,cases:checks}
}

export function evaluate(scenario,observations){
  assert.equal(observations.length,scenario.cases.length)
  return scenario.cases.map(({seconds,place,field,includes},i)=>{
    const sample=observations[i]
    assert.equal(sample.seconds,seconds)
    assert.equal(sample.place,place)
    assert.ok(Object.hasOwn(sample,field)&&typeof sample[field]==='string'&&sample[field].trim(),'观测缺失 '+field)
    return sample[field].includes(includes)
  })
}

// Select two extra controls by the registered source, independently of any
// proposed case descriptions. Keep them out of the original goal's sample set.
export function repairChecks({file,cases=[]}){
  const system=Object.keys(filesBySystem).find(id=>filesBySystem[id]===file)
  assert.ok(system,'没有对应的登记补测')
  const panel=({watchtower:'hud',compass:'compass',journal:'journal',patrol:'journal'})[system]??'forecast'
  const moments=panel==='forecast'?[43140,43260,39000,4140,600]:[4141,3780,600,39000,4200]
  const controls=moments.flatMap(seconds=>['tower','well'].map(place=>({seconds,place})))
    .filter(item=>!cases.some(c=>c.place===item.place&&c.seconds===item.seconds))
  const first=controls[0]
  const other=controls.find(c=>c.seconds!==first.seconds&&c.place!==first.place)??controls.find(c=>c.seconds!==first.seconds)
  return {system,panel,controls:[first,other]}
}

export function verifyRepairChecks(scenario,samples){
  const {controls,system}=repairChecks(scenario)
  assert.deepEqual(samples?.map(({seconds,place})=>({seconds,place})),controls,'登记补测点不符')
  for(const sample of samples)for(const field of fieldsBySystem[system])
    assert.ok(typeof sample[field]==='string'&&sample[field].trim(),'登记补测缺少观测 '+field)
}

// Use actual in-game dialogs and save restoration. No user-controlled selectors,
// executable expressions, external pages, or file names.
export async function inspectViews({page,step,load,save,capture,captureHud=false},cases,panel){
  const results=[]
  for(const {seconds,place} of cases){
    await page.keyboard.press('l')
    await load(Buffer.from(JSON.stringify({...save,gameSeconds:seconds})))
    const point={tower:[-204.3,7.05,44.31,Math.PI/2],desk:[-204.3,.62,45.27,0],well:[-164,0,52,2.86]}[place]
    const pose=await step(point)
    assert.equal(pose.seconds,seconds)
    const text=async selector=>{
      const el=page.locator(selector)
      assert.ok(await el.isVisible(),'界面不可见 '+selector)
      return el.innerText()
    }
    const {time,branch}=await page.evaluate(()=>{
      const {label:time,branch}=window.__blade.game().world
      return {time,branch}
    })
    const sample={seconds,place,time,branch,sky:pose.weather,post:pose.watch.place,work:pose.watch.work,
      title:await text('#gameBook strong'),hint:pose.detail}
    if(captureHud||panel==='hud')await capture(results.length,'hud')
    if(!panel||panel==='journal'){
      await page.keyboard.press('l')
      sample.guide=await text('#journal .guide')
      sample.cargo=await text('#journal .cargo')
      sample.destination=await text('#journal .destination span')
      await capture(results.length,'journal')
      await page.keyboard.press('l')
    }
    if(!panel||panel==='compass'){
      await page.keyboard.press('x')
      sample.bearing=await text('.windInfo span')
      sample.windTarget=await text('.windInfo strong')
      sample.heading=await text('.windInfo small')
      await capture(results.length,'compass')
      await page.keyboard.press('x')
    }
    if(!panel||panel==='forecast'){
      await page.keyboard.press('t')
      sample.hours=await text('#almanac .hours')
      sample.weather=await text('#almanac .today')
      sample.dial=await text('#almanac .face')
      sample.preview=await text('#almanac output')
      await capture(results.length,'forecast')
      await page.keyboard.press('t')
    }
    results.push(sample)
  }
  return results
}

export const discovery=[
  {seconds:600,place:'well'}, {seconds:3780,place:'well'}, {seconds:4200,place:'tower'},
  {seconds:4200,place:'desk'}, {seconds:39000,place:'desk'}
]
