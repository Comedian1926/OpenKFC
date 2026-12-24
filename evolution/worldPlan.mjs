import assert from 'node:assert/strict'

// The plan declares a bounded source scope and player inputs only. No shell
// commands, executable assertions, CSS selectors or arbitrary output paths.
export function gamePath(path){
  return typeof path==='string'&&path.length<=160&&(path==='index.html'||
    /^src\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*\.(?:js|css|json)$/.test(path)&&
    !path.split('/').includes('node_modules')&&!/\/(?:package(?:-lock)?|tsconfig|jsconfig)\.json$/i.test(path))
}

const flags=['onPunt','ride','flight','air','swimming','ragdoll','thirdPerson','dialog']
const messages=['text','absent','status','statusAbsent','location','tracking']
const text=s=>typeof s==='string'&&s.trim()&&s.length<=80
const key=s=>typeof s==='string'&&/^(?:[a-z0-9]|Enter|Space|Escape|Arrow(?:Up|Down|Left|Right)|Shift)$/.test(s)
function route(steps){
  assert.ok(Array.isArray(steps)&&steps.length>=2&&steps.length<=32,'每条路径需要 2 至 32 个操作')
  let observed=false,frames=0
  for(const step of steps){
    const {expect,...input}=step
    assert.equal(Object.keys(input).length,1,'每步只能有一个输入')
    const [action]=Object.keys(input),v=input[action]
    switch(action){
      case 'click':case 'tap':case 'track':assert.ok(text(v));break
      case 'face':assert.ok(['北','东','南','西'].includes(v),'仅允许四个基本朝向');break
      case 'key':assert.ok(key(v));break
      case 'hold':assert.ok(Array.isArray(v)&&v.length===2&&key(v[0]));break
      case 'wait':case 'move':break
      default:throw Error('无效的世界操作')
    }
    if(['hold','move','wait'].includes(action)){
      const ms=action==='hold'?v[1]:v
      assert.ok(Number.isInteger(ms)&&ms>0&&ms<=120000,'无效时长')
      frames+=action==='wait'?Math.ceil(ms/100):1
    }
    if(!expect)continue
    assert.ok(typeof expect==='object'&&Object.keys(expect).length)
    for(const [field,value] of Object.entries(expect)){
      if(flags.includes(field))assert.equal(typeof value,'boolean')
      else if(messages.includes(field))assert.ok(text(value)||field==='tracking'&&value===false)
      else if(field==='motion'){
        assert.ok(['still','moving'].includes(value)&&['hold','move','wait'].includes(action))
      }else if(field==='at'){
        assert.ok(Array.isArray(value)&&value.length===3&&value.every(Number.isFinite)&&value[2]>0&&value[2]<=50)
      }else if(field==='coins')assert.ok(Number.isSafeInteger(value)&&value>=0)
      else throw Error('不支持的世界观测字段 '+field)
      if(field!=='dialog'&&!messages.includes(field))observed=true
    }
  }
  assert.ok(frames<=120&&observed&&steps.at(-1).expect,'需要世界状态和终点检查，整帧回放最多 120 帧')
  return steps
}

export function worldPlan({files,play,control,frame}){
  assert.ok(Array.isArray(files)&&files.length>=1&&files.length<=24&&files.every(gamePath)&&
    new Set(files).size===files.length,'仅允许本轮声明的游戏源码')
  if(frame!==undefined){
    assert.ok(play===undefined&&control===undefined,'画面对照不能代替已声明的操作回放')
    assert.ok(Array.isArray(frame)&&frame.length===4&&frame.every(Number.isInteger),'需要画面对照区域')
    const [x,y,w,h]=frame
    assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=960&&y+h<=540,'画面对照区域越界')
    return {kind:'world',files,frame}
  }
  route(play)
  route(control)
  const inputs=steps=>steps.map(({expect,...input})=>input)
  assert.notDeepEqual(inputs(play),inputs(control),'需要两种不同操作')
  // A successful retry may end at the same place as uninterrupted play.
  const checkpoints=steps=>steps.map(s=>s.expect).filter(Boolean)
  assert.notDeepEqual(checkpoints(play),checkpoints(control),'需要不同的预期过程或结果')
  return {kind:'world',files,play,control}
}

export const worldFormat=[
  '城市改进使用 {kind:"world",id,title,place,reason,goal,rules,files,candidate}。files 列出 1 至 24 个要编辑或新增的 index.html 或 src 内 JS、CSS、JSON 文件。按要验证的效果选择以下一种证据。',
  '画面对照适合建筑、街巷、光影、人物外观、布局等可见变化。增加 frame:[左,上,宽,高]，为 960×540 画面内的整数像素区域。place 可用地标键或固定机位键，rules 写清要观察的细节和必须保留的内容。无需胜负、交互或操作回放。',
  '交互、移动和行为变化增加 play 和 control 两条操作回放，place 用可访问地标键。rules 写清限制、动作、状态、后果和恢复。不能用截图替代行为验证。',
  'play 和 control 各含 2 至 32 步，从同一地标重新开始，覆盖正常操作与取消、另一种选择或中断重试。主路径须验证原版缺失的效果。每步一个输入，可加 expect，末步必填，两路输入和预期结果必须不同。',
  '输入为 {"key":"c"}（小写字母、数字、Space、Enter、Escape、方向键、Shift）、{"click":"可见按钮文字片段"}、{"tap":"按钮文字"}、{"wait":100}（完整游戏推进毫秒，每路最多 120 帧，每帧最多 100ms）、{"move":2000} 或 {"hold":["w",500]}（仅移动系统推进毫秒，后者按住键）。操作间不自动走时。',
  '地图路线可用 {"face":"北"} 在步行时校准朝向（北、东、南、西，不改位置），按 m 打开舆图后用 {"track":"御街"} 按地名追踪。expect.location 精确匹配可见当前位置，tracking 为可见追踪地名或 false（未追踪），仍须用 at 等验证实际位置或状态。',
  'expect 可查 text（可见文字片段）、absent（全页不含片段）、dialog（布尔）。区分操作结果与说明文字时，在 rules 要求结果单独使用 role="status" 或 aria-live，提示放在外面。status 精确匹配某个可见实时区域的全文，statusAbsent 要求有非空可见实时区域且所有可见实时区域均不含该片段。每路至少一项游戏状态：onPunt、ride、flight、air、swimming、ragdoll、thirdPerson（布尔），coins（整数），at（[x,z,半径米]），或推进步骤中的 motion（moving 或 still，水平位移阈值 0.1 米）。'
].join('\n')
