// The host chooses and verifies the extra evidence. Do not use a proposal's
// file list, the Issue text or a reviewer's prose to select executable checks.
import assert from 'node:assert/strict'
import {checkLegacy,geographyProfile,maxFrameDelta,maxFrameDrift} from './geography.mjs'
import {mismatch} from './worldReplay.mjs'

const persistence=/^src\/game\/(?:save|session|journal)\.(?:js|css)$/
const delivery=/^src\/game\/(?:actors|characters|errand|exchange|interaction|inventory|schedule|windCompass)\.(?:js|css)$/
const clock=/^src\/(?:game\/(?:almanac|clock|forecast|timeWheel|weatherGlyph)|weather)\.(?:js|css)$/

const labels={view:'现场切换视角',interaction:'两路检查点和松手状态',map:'舆图与街巷',
  bridge:'舆图、七桥通行与客船往返',delivery:'交付结算与读档',clock:'跨日等待',legacy:'旧版存档',pastime:'触屏重试与计分'}
export const describeChecks=checks=>checks.map(key=>labels[key]).join('、')

export function supplementChecks({plan,files=[]},patch=''){
  if(plan.kind!=='world')return ['pastime']
  assert.ok(files.length,'缺少实际补丁范围')
  // Deleting a save or reward call matters just as much as adding one.
  // Do not classify unchanged context or file headers as changed source.
  const edits=patch.split('\n').filter(line=>/^[+-]/.test(line)&&!/^(---|\+\+\+) /.test(line)).join('\n')
  // Shared entry points and new modules can affect a route without touching
  // its registered files. Signals only add coverage. Bridge includes map.
  const routes=[]
  if(/\b(?:makeBridge|nearBridge|deckY|zhouRail|bianRail|bridgeApproaches|bianPassages|bianPassenger|pierDeck|passengerStops|boatPanel|onPunt)\b/.test(edits))routes.push('bridge')
  if(/\b(?:visitLinks|trackPlace|atlasView|atlasCamera|windReading|roadMarkers|wallPassages|fixedContactIndex|resolveContact)\b/.test(edits))routes.push('map')
  const profile=geographyProfile(files,routes)
  const save=files.some(path=>persistence.test(path))||
    /(?:save|load|export|import)Game|(?:read|write)Save|save(?:Data|State)|createSession|\bsession\b|\bgame\.(?:serialize|restore)\b|localStorage|sessionStorage|indexedDB/.test(edits)
  const checks=[plan.frame?'view':'interaction']
  if(profile)checks.push(profile)
  if(save||files.some(path=>delivery.test(path)||path==='src/capital/fireRoom.js'||path==='src/capital/dispensary.js')||
    /inventory|coins|receipt|reward|payment|economy|wallet|transaction|purchase|errandTarget/i.test(edits))checks.push('delivery')
  if(save||files.some(path=>clock.test(path))||
    /gameSeconds|createClock|worldAt|forecastAt|weatherAt|dialTime|waitConfirm|hourLabel|timeWheel|\bworld\.(?:seconds|forecast)\b/.test(edits))checks.push('clock')
  // Both geography routes already import and validate the old save.
  if(save&&!profile)checks.push('legacy')
  return checks
}

export function supplementImages({plan},checks){
  const frames=[]
  if(checks.includes('view'))frames.push('before-alt.jpg','after-alt.jpg')
  if(checks.includes('interaction'))frames.push('play-idle.jpg','control-idle.jpg')
  if(checks.includes('delivery'))frames.push('tower.jpg','desk.jpg','compass.jpg')
  if(checks.includes('clock'))frames.push('forecast.jpg')
  if(checks.includes('pastime'))frames.push('progress.png','touch-win.png',...(plan.extra??[]).map((_,i)=>'extra-'+(i+1)+'.png'))
  return frames
}

export function verifySupplement(report,patch){
  const expected=supplementChecks(report,patch)
  const {plan,supplement:proof}=report
  assert.deepEqual(proof?.checks,expected,'补测项目与实际改动不符')
  if(expected.includes('view')){
    for(const stage of ['before','after']){
      const alt=report[stage].alternate
      assert.ok(alt&&typeof alt.thirdPerson==='boolean'&&alt.camera.length===10&&alt.camera.every(Number.isFinite)&&
        Number.isFinite(alt.drift)&&alt.drift>=0&&alt.drift<=maxFrameDrift&&
        alt.delta>=0&&Number.isFinite(alt.delta)&&alt.delta<=maxFrameDelta,'缺少有效的现场补充视角')
      assert.notDeepEqual(alt.camera,report[stage].camera,'补充视角未切换')
    }
    assert.equal(report.before.alternate.thirdPerson,report.after.alternate.thirdPerson,'补充视角模式不一致')
    assert.deepEqual(report.before.alternate.camera,report.after.alternate.camera,'补充视角机位不一致')
  }
  if(expected.includes('interaction')){
    for(const name of ['play','control']){
      const {origin,trace,idle}=report[name]
      for(const [i,{expect}] of plan[name].entries()){
        const {step,observed}=trace[i]
        assert.ok(step===i+1&&observed,'缺少操作观测')
        if(expect)assert.equal(mismatch(expect,observed,i?trace[i-1].observed:origin),undefined,'补测检查点未通过 '+name+' '+step)
      }
      assert.ok(idle&&[idle.x,idle.y,idle.z,idle.gameSeconds].every(Number.isFinite)&&
        typeof idle.dialog==='boolean'&&Number.isSafeInteger(idle.coins),'缺少松开输入后的观测 '+name)
    }
  }
  if(expected.includes('legacy'))checkLegacy(proof.legacy)
  if(expected.includes('delivery')){
    const {tower,ground,signed,restored}=proof
    assert.ok(tower?.action==='查看巡街图'&&ground?.action==='交付药包'&&proof.compass?.trim(),'缺少交付或听风观测')
    assert.equal(signed?.inventory.coins,20,'结算补测未通过')
    assert.ok(tower.inventory.item?.instanceId&&signed.inventory.receipt?.instanceId===tower.inventory.item.instanceId,'签收凭据不符')
    assert.deepEqual(restored?.inventory,signed.inventory,'读档补测未通过')
    assert.equal(restored.action,'查看收据','缺少读档后收据')
  }
  if(expected.includes('clock')){
    assert.ok(proof.hours?.length===6&&proof.cancelled===39000&&proof.confirmed===43200,'跨日等待补测未通过')
    for(const [i,time] of ['23:00','00:00','01:00','02:00','03:00','04:00'].entries())
      assert.ok(proof.hours[i].includes(time)&&proof.hours[i].includes('明日')===(i>0),'跨日时段不符')
  }
  if(expected.includes('pastime')){
    const {touch,won}=report.play
    assert.deepEqual(touch?.trace,won.trace,'触屏与键盘胜局不一致')
    const wins=(plan.extra??[]).filter(path=>path.expect==='won').length
    assert.equal(touch.record,'战绩　'+(wins+2)+' 胜 · '+(1+(plan.extra?.length??0)-wins)+' 负','触屏胜局结算异常')
  }
}
