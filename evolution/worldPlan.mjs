import assert from 'node:assert/strict'

// The plan declares a bounded source scope and player inputs only. No shell
// commands, executable assertions, CSS selectors or arbitrary output paths.
export function gamePath(path){
  return typeof path==='string'&&path.length<=160&&(path==='index.html'||
    /^src\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*\.(?:js|css|json)$/.test(path)&&
    !path.split('/').includes('node_modules')&&!/\/(?:package(?:-lock)?|tsconfig|jsconfig)\.json$/i.test(path))
}

const flags=['onPunt','ride','flight','air','swimming','ragdoll','thirdPerson','dialog','touring']
const messages=['text','absent','status','statusAbsent','inputStatus','location','tracking']
const text=s=>typeof s==='string'&&s.trim()&&s.length<=80
const key=s=>typeof s==='string'&&/^(?:[a-z0-9]|Enter|Space|Escape|Arrow(?:Up|Down|Left|Right)|Shift)$/.test(s)
export const frameMs=100,frameLimit=120
export const directionKey=k=>/^(?:[wasd]|Arrow(?:Up|Down|Left|Right))$/.test(k)

// The budget covers timed inputs. A controller-only step still costs its
// final draw. Round each wait separately, never the sum of their durations.
export function frameCost({wait,move,hold}){
  return wait!==undefined?Math.ceil(wait/frameMs):move!==undefined||hold!==undefined?1:0
}

function route(path,steps,compare){
  assert.ok(Array.isArray(steps)&&steps.length>=2&&steps.length<=32,path+' 每条路径需要 2 至 32 个操作')
  const budget={path,limit:frameLimit,frames:0,charges:[]}
  let observed=false
  for(const [i,step] of steps.entries()){
    const where=path+' 第'+(i+1)+'步'
    assert.ok(step&&typeof step==='object'&&!Array.isArray(step),where+' 缺少操作')
    const {expect,...input}=step
    assert.equal(Object.keys(input).length,1,where+' 每步只能有一个输入')
    const [action]=Object.keys(input),v=input[action]
    switch(action){
      case 'click':case 'tap':case 'track':assert.ok(text(v),where+' 无效文字');break
      case 'tourSearch':assert.ok(text(v)&&!(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(v)),where+' 无效的游线检索词');break
      case 'face':assert.ok(['北','东','南','西'].includes(v),where+' 仅允许四个基本朝向');break
      case 'key':assert.ok(key(v),where+' 无效按键');break
      case 'hold':assert.ok(Array.isArray(v)&&v.length===2&&key(v[0]),where+' 无效的持续按键');break
      case 'wait':case 'move':break
      default:throw Error(where+' 无效的世界操作')
    }
    // Only infer a contradiction from the immediately preceding assertion.
    // A menu closing or a toast appearing does not establish who has control.
    const prior=steps[i-1]?.expect
    if(action==='move'||action==='face'||action==='hold'){
      assert.ok(!prior?.dialog,where+' '+action+' 前菜单仍打开，须先关闭菜单')
      if(action!=='hold'||!directionKey(v[0]))
        assert.ok(!prior?.touring,where+' '+action+' 前游览仍在进行，随行用 wait，手动操作须先接手')
    }
    if(['hold','move','wait'].includes(action)){
      const ms=action==='hold'?v[1]:v
      assert.ok(Number.isInteger(ms)&&ms>0&&ms<=120000,where+' 无效时长')
      const frames=frameCost(step)
      budget.frames+=frames
      budget.charges.push({step:i+1,action,ms,frames,total:budget.frames})
    }
    if(compare&&action==='hold'&&directionKey(v[0]))
      assert.ok(expect?.motion,where+' 方向键 hold 须检查 motion，明确预期移动或停留')
    if(expect===undefined)continue
    assert.ok(expect&&typeof expect==='object'&&!Array.isArray(expect)&&Object.keys(expect).length,where+' 无效预期')
    for(const [field,value] of Object.entries(expect)){
      const invalid=where+' 无效预期 '+field
      if(field==='inputStatus')assert.ok(['key','click','tap'].includes(action),where+' inputStatus 只检查按键、点击或触屏后的即时提示')
      if(flags.includes(field))assert.equal(typeof value,'boolean',invalid)
      else if(messages.includes(field))assert.ok(text(value)||field==='tracking'&&value===false,invalid)
      else if(field==='motion'){
        assert.ok(['still','moving'].includes(value)&&['hold','move','wait'].includes(action),invalid)
      }else if(field==='at'){
        assert.ok(Array.isArray(value)&&value.length===3&&value.every(Number.isFinite)&&value[2]>0&&value[2]<=50,invalid)
      }else if(field==='coins')assert.ok(Number.isSafeInteger(value)&&value>=0,invalid)
      else throw Error(where+' 不支持的世界观测字段 '+field)
      if(field!=='dialog'&&field!=='touring'&&!messages.includes(field))observed=true
    }
  }
  const over=budget.charges.find(c=>c.total>frameLimit)
  if(over){
    const message=path+' 第'+over.step+'步 '+over.action+' 首次超限，累计 '+over.total+
      ' 帧，全路 '+budget.frames+' 帧，整帧回放最多 '+frameLimit+' 帧。各次 wait 分别向上取整，move 和 hold 各计 1 帧'
    throw Object.assign(Error(message),{replayError:{kind:'budget',step:over.step,...budget}})
  }
  assert.ok(steps.at(-1).expect,path+' 第'+steps.length+'步缺少终点检查 expect')
  assert.ok(observed,path+' 缺少世界状态检查，界面和游览状态不能代替位置或运动等实测')
}

export function worldPlan({files,play,control,frame,difference},{generated=false}={}){
  assert.ok(Array.isArray(files)&&files.length>=1&&files.length<=24&&files.every(gamePath)&&
    new Set(files).size===files.length,'仅允许本轮声明的游戏源码')
  if(frame!==undefined){
    assert.ok(play===undefined&&control===undefined&&difference===undefined,'画面对照不能代替已声明的操作回放')
    assert.ok(Array.isArray(frame)&&frame.length===4&&frame.every(Number.isInteger),'需要画面对照区域')
    const [x,y,w,h]=frame
    assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=960&&y+h<=540,'画面对照区域越界')
    return {kind:'world',files,frame}
  }
  const compare=difference!==undefined
  route('play',play,compare)
  route('control',control,compare)
  const inputs=steps=>steps.map(({expect,...input})=>input)
  assert.notDeepEqual(inputs(play),inputs(control),'需要两种不同操作')
  // A successful retry may end at the same place as uninterrupted play.
  const checkpoints=steps=>steps.map(s=>s.expect).filter(Boolean)
  assert.notDeepEqual(checkpoints(play),checkpoints(control),'需要不同的预期过程或结果')
  const plan={kind:'world',files,play,control}
  // Sealed plans predate the explicit baseline checkpoint. Never invent one
  // on resume or change the plan being independently rechecked.
  assert.ok(!generated||compare,'新生成的操作回放须用 difference 声明原版首次差异的步号和字段')
  if(compare){
    assert.ok(difference&&Number.isInteger(difference.step)&&difference.step>=1&&difference.step<=play.length&&
      typeof difference.field==='string'&&Object.keys(difference).length===2,'无效的原版差异检查点 difference')
    const {step,field}=difference,action=play[step-1]
    assert.ok(Object.hasOwn(action.expect??{},field)||field==='button'&&(action.click||action.tap)||
      field==='track'&&action.track,'原版差异必须对应 play 第'+step+'步的实际检查')
    if(field==='location')assert.ok(action.expect.at,'地名差异须在同一步用 at 核实到达位置')
    plan.difference={step,field}
  }
  return plan
}

export const worldFormat=[
  '城市改进使用 {kind:"world",id,title,place,reason,goal,rules,files,candidate}。files 列出 1 至 24 个要编辑或新增的 index.html 或 src 内 JS、CSS、JSON 文件。按要验证的效果选择以下一种证据。',
  '画面对照适合建筑、街巷、光影、人物外观、布局等可见变化。增加 frame:[左,上,宽,高]，为 960×540 画面内的整数像素区域。place 可用地标键或固定机位键，rules 写清要观察的细节和必须保留的内容。无需胜负、交互或操作回放。',
  '交互、移动和行为变化增加 play 和 control 两条操作回放，place 用可访问地标键。rules 写清限制、动作、状态、后果和恢复。不能用截图替代行为验证。',
  'play 和 control 各含 2 至 32 步，从同一地标重新开始，覆盖正常操作与取消、另一种选择或中断重试。主路径须验证原版缺失的效果。每步一个输入，可加 expect，末步必填，两路输入和预期结果必须不同。',
  '操作回放另填 difference:{"step":4,"field":"location"}，指定原版 play 从 1 起算首次失败的步号和 expect 字段。此前各步和同一步其他检查必须通过。若差异在于缺少点击按钮或追踪目标，可分别填 button 或 track。location 差异须在同一步用 at 验明位置。',
  '输入为 {"key":"c"}（小写字母、数字、Space、Enter、Escape、方向键、Shift）、{"click":"可见按钮文字片段"}、{"tap":"按钮文字"}、{"wait":100}（推进完整游戏）、{"move":2000} 或 {"hold":["w",500]}（仅移动系统，后者按住键）。时长为 1 至 120000 毫秒，操作间不自动走时。',
  '每路单独计帧，上限 '+frameLimit+' 帧。每次 wait 毫秒数除以 '+frameMs+' 分别向上取整再求和，另加每个 move 和每个 hold 各 1 帧。先逐步算完整路线。若预算或取证条件不足以验证目标，返回 null，不能删减检查或放宽半径。',
  '打开游线与分镜后用 {"tourSearch":"地名或编号"} 在查找导览框替换检索词。核对结果再选择。expect.touring 为游览是否仍在运行，dialog:false 不代表已接手。自动随行只用 wait。用 {"key":"w","expect":{"touring":false,"dialog":false}} 接手后才手动移动或校准朝向。',
  '用 text 核对当前画面内的可见文字。key、click、tap 后的短时提示可另用 inputStatus 精确检查新出现的可见实时区域全文，单独留图。正常绘帧后的状态、位置及操作结果仍须独立核验。',
  '按路线选邻近的可访问起点，核实门楼净空、落地和目标位置。方向键或 wasd 的每个 hold 都须声明 expect.motion，多段接近按实测锚点检查 at。升降和原地操作按实际预期检查，不能用空中读数代替地面验收。',
  '地图路线可用 {"face":"北"} 在步行时校准朝向（北、东、南、西，不改位置），按 m 打开舆图后用 {"track":"御街"} 按地名追踪。expect.location 精确匹配可见当前位置，tracking 为可见追踪地名或 false（未追踪），仍须用 at 等验证实际位置或状态。',
  'expect 可查 text（可见文字片段）、absent（全页不含片段）、dialog（布尔）。区分操作结果与说明文字时，在 rules 要求结果单独使用 role="status" 或 aria-live，提示放在外面。status 精确匹配某个可见实时区域的全文，statusAbsent 要求有非空可见实时区域且所有可见实时区域均不含该片段。每路至少一项游戏状态：onPunt、ride、flight、air、swimming、ragdoll、thirdPerson（布尔），coins（整数），at（[x,z,半径米]），或推进步骤中的 motion（moving 或 still，水平位移阈值 0.1 米）。'
].join('\n')
