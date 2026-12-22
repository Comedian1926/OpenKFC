# 改进现有城市

先定玩家能察觉的目标，再选择画面对照或操作回放。两种都使用 `kind: "world"`，不要求胜负或回合。自动选题在 `reason` 记录取舍。手动交接可以省略这个字段。`files` 最多声明 24 个文件，允许修改 `index.html` 和增改 `src/` 下的 JS、CSS、JSON，至少改动一份已有文件。禁止修改测试、评测程序、构建配置、依赖和发布脚本。

## 画面对照

街景、建筑、陈设、人物外观和可见布局等可以单独改进。以下 `goal.json` 示范如何圈定鱼灯所在区域。

```json
{
  "kind": "world",
  "id": "street-carp",
  "title": "御街鱼灯",
  "place": "cinema-5",
  "goal": "让街心两盏鱼灯的鳞纹更容易分辨。",
  "rules": "在午晴的御街观察鱼身明暗层次，保留灯绳、两侧屋檐与街道视线。",
  "files": ["src/carp.js"],
  "frame": [320, 42, 430, 160]
}
```

`place` 可取[地标键](../src/capital/visitLinks.json)或[固定机位键](viewReplay.mjs)。`frame` 依次是 960×540 画面内的左、上、宽、高，单位为整数像素。选定后不再填写 `play` 和 `control`。行为变更须走下方操作回放。

宿主固定视口、渲染设置与手动时钟，记录 `before.png`、`after.png` 和机位参数。相机不同或目标区域未见变化时停止。任一 RGB 通道差值超过 12 的像素计入 `after.difference.changed`。这个计数只用来确认可见差异。复核时仍要看整张图，检查目标是否改善、周围是否退化，并到现场检查通行。

## 操作回放

将以下结构保存为 `goal.json`。示例提出一个尚未合入的**停船观景**功能。两条路径均从州桥进入客船，主路径停船后恢复，另一条路径继续航行并靠岸下船。

```json
{
  "kind": "world",
  "id": "river-pause",
  "title": "汴河停船观景",
  "place": "zhouqiao",
  "goal": "乘客可以停船观景，随后继续原来的航程。",
  "rules": "行船中按 Z 暂停，显示「停船观景」，再按 Z 恢复。保留直接靠岸。下船或传送时清除暂停状态。",
  "files": ["src/controls.js", "src/capital/bianPassenger.js", "src/game/boatPanel.js"],
  "play": [
    {"key":"c"}, {"click":"州桥西埠"}, {"key":"c"}, {"click":"州桥东埠"},
    {"move":3500}, {"key":"z"},
    {"move":1200,"expect":{"onPunt":true,"motion":"still","text":"停船观景"}},
    {"key":"z"}, {"move":1000,"expect":{"onPunt":true,"motion":"moving","absent":"停船观景"}}
  ],
  "control": [
    {"key":"c"}, {"click":"州桥西埠"}, {"key":"c"}, {"click":"州桥东埠"},
    {"move":3500}, {"move":1200,"expect":{"onPunt":true,"motion":"moving"}},
    {"key":"c"}, {"key":"c","expect":{"at":[30,-12.6,1],"onPunt":false,"swimming":false}}
  ]
}
```

- `place` 来自[可访问地标](../src/capital/visitLinks.json)。明确进入条件、动作、后果，以及取消、切换场景、重试时如何释放状态。
- 两条路径各 2 至 32 步。每步一个输入，可附带 `expect`，最后一步必填。按键用 `key`，点击或触屏用 `click`、`tap`，值为能唯一定位可见按钮的名称片段。无需提供页面选择器、函数、命令或存档。
- 手动时钟下，`wait` 按每帧最多 100 毫秒推进完整游戏，每路最多 120 帧。`move` 只推进移动控制器，`hold` 按住指定键推进移动，例如 `{"hold":["w",1500]}`。两者按每秒 60 步采样，不推进天气、人物作息等系统。所有时长均以毫秒计。
- 两条路径至少各检查一项世界状态。可以检查 `at`（x、z、允许半径，单位为米）、`coins` 或布尔值 `onPunt`、`ride`、`air`、`flight`、`swimming`、`ragdoll`、`thirdPerson`。推进步骤可检查 `motion`，水平位移超过 0.1 米为 `moving`，否则为 `still`。可附加检查 `dialog`、文字包含 `text` 或不含 `absent`。以[校验器](worldPlan.mjs)为准。

### 区分操作结果与提示

`text` 和 `absent` 在当前对话框或整页可见文字中查找片段。离开场景后，仍可用 `absent` 检查控件是否消失。

状态变化用独立的可见实时区域（`role="status"`、`aria-live="polite"` 或 `aria-live="assertive"`），规则说明和风险提示放在区域外。将这项界面约定写入开发规则。下例检查重试后显示的当前状态，并排除其他实时区域中残留的失败结果。

```json
{"tap":"抛竿","expect":{"status":"等漂下沉","statusAbsent":"空钩","coins":0}}
```

`status` 要求某个实时区域去除首尾空白后的全文相等。`statusAbsent` 要求至少有一个可见的非空实时区域，而且所有可见实时区域都不含指定片段。搭配使用可避免误把「早提会空钩」等说明文字当成失败结果。两者均属于界面检查，每条路径仍需验证世界状态。

## 实现

只改设计中声明的文件。可复用项目已有依赖与模块，禁止访问外部服务、动态执行、读取验收脚本或为回放编写特例。交付一个 `candidate.json`，包含按顺序应用的 `edits` 数组。下例只展示编辑格式。

```json
{
  "edits": [
    {"path":"src/controls.js","find":"旧文件中只出现一次的原文","replace":"替换内容"},
    {"path":"src/game/example.js","replace":"export const example = true\n"}
  ]
}
```

已有文件必须给出非空的唯一原文，新文件省略 `find`。脚本在临时副本中应用修改，拒绝歧义、跨目录路径、软链接与空改动。一次交接最多 160 处编辑，候选 JSON 上限 100 万字符，单个源码文件上限 512000 字节。

## 验收

执行 `npm run evolve:play -- --proposal goal.json --candidate candidate.json`。脚本先观察原版，再在副本中运行游戏测试、构建和浏览器验证。画面改动对比同机位截图，行为改动要求原版未达目标、候选的主路径和对照路径全部通过。检查点保存截图，`report.json` 记录实际结果、候选和补丁摘要。加载失败、脚本报错、超时或源文件变化都不会产生待审补丁。

等回放进程结束后核查截图。本地定时迭代可启用[自动审核](README.md#自动审核与主分支合入)。需要人工审核时，由维护者独立试玩并写入 `review.json`。若候选存在可复现的操作差异，仍需一并检查布局和交互。对比横竖屏时，逐一核查当前位置可用的阅读、交易、交通和移动入口，实际触摸、关闭并重试。将补丁摘要写入 `patch`（无补丁填 `null`），以 `extra` 记录独立试玩过程和结论，其余字段见[审核说明](README.md#每日交接与恢复)。

正式审核时运行 `npm run evolve:decide -- 证据目录 本轮第几版`（从 1 开始），核对候选并汇总画面对照或操作回放和独立验收。只有 `decision.json` 为 `develop` 才能一次性交接返修意见。缺少对照、截图复核或独立试玩时停止交接。`failed` 结束本轮，`ready` 仅供人工审核。

仅运行可信候选。临时副本用于隔开工作区，无法替代操作系统沙箱。面向不受信任的提交时，应在没有凭据、不能对外联网的隔离环境运行完整构建和回放。
