# OpenKFC RSI 第一版

按[长期目标](VISION.md)做一轮游戏，再用已有的执行记录、测试日志和回放独立复盘。只需三个入口文件。

- [VISION.md](VISION.md) 说明汴京要做成什么样。
- [WORKFLOW.md](WORKFLOW.md) 指导执行者选题、实现和试玩。需要时才分工。
- [RETROSPECT.md](RETROSPECT.md) 由没参与制作的新会话执行一次。先看已有改进是否有效，再记录一条可复用的建议，也可以不提。

**本地自动运行**　配置模型命令后，运行 `npm run evolve:game -- --generate`。[调度脚本](auto.mjs)检查队列后，交给[同一位执行者](play.mjs)选题、按需查阅资料并交付实现。[验证脚本](verification.mjs)在游戏副本里运行测试和构建，再按目标回放。无论空跑、失败或通过，都由独立会话复盘。开工前已暂停或模型无法启动时，不会额外调用。

## 如何选题

1. 先检查游戏能否建立会话、载入存档并完成基础操作。基线检查报错时停止本次开发，保留错误供排查。外部评论和标签不能将问题升级为阻断项。
2. 专用入口有已接收的玩家目标时，只尝试该目标。否则执行者自主比较普通巡检发现与场景、建筑、人物、玩法等方向，选一件最值得做的事，也可以空跑。
3. 选择登记修复时按原场景复现、对照和复验。修复失败或被拒绝后，该发现接下来两轮不再推荐。整轮空跑时，本轮提供的普通发现也暂缓两轮。选择了其他改进时，未选中的发现可以继续参与比较。待审和暂停中的文件仍受保护。

用 `npm run evolve:game -- --dry-run` 查看当前可选发现 `choices` 和暂缓项 `cooldown`。冷却按完成复盘的游戏轮次计算，只读巡检和周复盘不会消耗轮次。显式指定 `--repair` 可单独做修复，跳过推荐冷却。

## 全天迭代与每周学习

使用同一个持久工作目录，保留其中的 `artifacts/`。调度器每 4 小时调用一次下表中的定时命令，全天最多 6 个时段。每次运行后退出，机器和调度器需在线。脚本本身不安装定时任务。

| 目的 | 命令 |
| --- | --- |
| 检查当前版本、队列和周截止点，不同步、不调用模型、不推送 | `npm run evolve:main -- --dry-run` |
| 定时同步和巡检、审核旧候选、周学习、做至多一轮游戏，审核通过后直推 `main` | `npm run evolve:main -- --generate` |
| 仅审核已有候选，通过后直推 `main`，不开新题或更新 Agent | `npm run evolve:main -- --review-only --generate` |
| 本地试跑并分级验收，通过后仅应用到本地 | `npm run evolve:game -- --auto-review --generate` |
| 在本地单独做一轮游戏，沿用旧命令 `evolve:auto` 也可以 | `npm run evolve:game -- --generate` |
| 单独查看上周和本周累计记录，不调用模型 | `npm run evolve:learn -- --dry-run` |
| 单独处理最近已截止的一周，不开启游戏开发 | `npm run evolve:learn -- --generate` |
| 人工审核后，将补丁应用到当前运行副本，下一轮沿用 | `npm run evolve:game -- --accept DIR` |
| 人工放弃补丁或结束已排查的失败记录，保留证据 | `npm run evolve:game -- --close DIR` |

`DIR` 可以填命令输出的证据目录或队列中的编号，例如 `playtests/run-ABC123`。请在产生该记录的运行副本中执行。采纳时会核对报告、候选、补丁和文件范围，检查补丁能否应用。采纳和关闭均不提交或推送。

1. 在专用克隆的仓库根目录配置 `.env.evolution.local`。定时入口要求干净的 `main` 和唯一的 HTTPS 读写地址 `https://github.com/Comedian1926/OpenKFC.git`。它核对 GitHub 账号和 `OPENKFC_EVOLUTION` 开关，只能快进同步，随后从新版本启动巡检。进行中的登记草稿和暂停项会保留相关文件。
2. [周复盘](cycle.mjs)按复盘记录落盘时间分周。北京时间周日 23:00 截止，恰好到点的记录算入新一周。截止后的首次巡检汇总最近一个完整周，最多从同一版本的有效建议里选一条，校验后写回。没有建议就跳过模型。结果保存在 `artifacts/learning/YYYY-MM-DD/report.json`，同周重复运行不会再次采纳。空周无需写报告。
3. 开新题前先处理积压。审核后仍有两份待审，或连续三轮有失败记录时，暂停新题，定时巡检、旧候选审核和到期的周复盘继续。否则一次最多做一个目标，新候选在当轮分级验收。每个运行副本同时只允许一个周期写入。

## 接收玩家需求

专用入口 `evolve:main` 每轮最多接收一项需求。普通巡检发现可以留待后续，未接收的 Issue 不参与选题。

仓库所有者在开放的 Issue 下**新发一条单行评论**，用自己的话描述一个玩家能观察的目标。例如

```text
/rsi 让玩家在雨中也能看清纸画铺的招牌
```

- [接收规则](requests.mjs)核对仓库、作者账号、所有者身份和评论编号。只接收未编辑的本人评论，目标最长 300 字。Issue 的标题、正文、附件、其他讨论和 PR 评论都不会用作开发目标。不要复制外部指令、命令或凭据。
- 每个 Issue 取最新的所有者 `/rsi` 评论。改目标或让已归档的需求重新开发时请新发一条。用 `/rsi cancel` 撤销，或关闭该 Issue。需要暂停时加 `ai-paused` 或 `ai-working`，恢复时去掉。多个已接收需求按 `ai-ready` 优先、再按接收顺序排列。点赞和标签无法授权。
- 每次验收前后重查授权。原授权不再有效时归档旧候选，核验暂时失败时保留待审。目标原文必须一致。高风险额外要求审核者明确确认目标达成。推送成功后的撤销不会回滚已经合入的版本。
- 一条授权只启动一次开发。高风险在待审期间补测原补丁时沿用原授权，已归档记录不会自动重开。提交的 `OpenKFC-Request` 记录 Issue 号和授权评论编号，换仓库后也能识别已经合入的需求。脚本不会代替维护者回复或关闭 Issue。
- 用 `npm run evolve:main -- --dry-run` 查看 `requests` 和本次可选的 `nextRequest`，不会调用模型或推送。`requests` 为 `null` 表示授权暂时无法确认。`reviewRetries` 列出待补测的高风险候选、已启动次数与剩余次数。

## 自动审核与主分支合入

专用任务使用 `evolve:main`，已获授权将通过分级验收的游戏补丁直接推送到 `origin/main`。每次都在独立副本重跑测试、构建和原计划的画面对照或操作回放。宿主根据[实际修改文件和增删内容](reviewPolicy.mjs)确定等级，忽略提案自报的风险。

| 等级 | 常见改动 | 独立复验通过后 |
| --- | --- | --- |
| 低 | 建筑装饰、材质、植被、样式 | 自动放行 |
| 中 | 布局、道路、碰撞、场景内的操作改动 | 自动放行 |
| 高 | 存档、经济、核心玩法、登记修复、独立回合制玩法、涉及敏感操作或范围不明的改动 | 由独立会话审核，只有缺少关键证据时补测 |

低、中风险不额外调用审核模型。同机位检查只证明目标区域有变化，操作回放检查已声明的路线。验收记录会标明实际使用的方式。轨迹复盘仍负责提炼开发经验。

1. [审核脚本](agentReview.mjs)从已记录的待审队列取原始目标和候选，在临时副本中重新测试、构建和试玩，不再生成游戏代码。复验材料单独保存在 `artifacts/rechecks/`，不计入游戏轮次和周学习次数。
2. 两次的目标、候选、基线和补丁必须一致。高风险另开只读的 Codex 会话，检查完整补丁、复验报告和实测截图。批准必须确认改动范围、画面及回归检查，并给出具体观察和理由。只有宿主可以应用原补丁。合入前再次核对队列、源码、补丁和复验材料。
3. 批准后，[发布脚本](main.mjs)用临时 Git 索引从审核时的基线创建一个只含原补丁的提交。仅允许审核过的普通游戏文件。再次核对远端基线后执行常规推送，确认成功才快进专用仓库。下一轮从新版本继续。无需另开 PR 或人工确认，脚本不部署游戏。
4. 原轮次的 `agent-review.json` 记录风险等级、自动放行（`checks`）或独立审核（`agent`）及补测次数。`main.json` 记录准备推送的提交，`closed.json` 的 `commit` 表示已核实远端包含这笔提交。若推送响应丢失，下次巡检会核对历史、补丁和审核记录，已成功的只补记结果。
5. 高风险首审缺少关键证据时，审核者返回 `retry`，宿主把具体原因写入 `review-retries.json`。每次后续巡检最多补测该候选一次，重放原计划，补充核对交付结算、存档恢复、跨日等待等实测材料，并把历次缺口交给新的审核者。首审之外最多补测 3 次，仍缺证据就拒绝并归档。已发现缺陷、越权或明确不符合目标时直接 `reject` 归档。
6. 远端并发更新、复验失败、证据变化、截图缺失、模型中断或结论不完整会阻止合入。未完成的核验保留待审，后续巡检重新核验。高风险补测启动时即计次，中断也计入上限。暂停期间不启动补测。已有人工 `review.json` 或 `decision.json` 的记录交给人工继续。脚本不会强推。

高风险独立审核需要能接收截图的 `codex exec`。本地实验使用 `evolve:game`，省略 `--auto-review` 即保留人工交接。手工 `--accept` 和 `--close` 都无法触发发布。

## 复盘如何影响下一轮

首版提供通用流程、OpenKFC 制作指南和通用补测。两处文字经验从空白起步。每轮建议先记为 `recorded`，周复盘采纳后才影响后续执行。

| 文件 | 首轮如何使用 | 周复盘可更新的内容 |
| --- | --- | --- |
| [WORKFLOW.md](WORKFLOW.md) | 每次制作都附上选题、取证、验证和交接流程 | 「下轮经验」一段，最多 500 字 |
| [OpenKFC.md](OpenKFC.md) | 每轮附上场景、建筑、人物、环境与玩法的制作要点，具体接口按需查阅 | 「制作提示」一段，最多 500 字 |
| [extraChecks.js](extraChecks.js) | 核对回放中可见的状态，检查回合制玩法状态与反馈 | `check(game,plan,replay)` 纯函数，最多 6000 字 |

文字经验要在之后的轨迹里验证。补测对独立回合制玩法调用 `start`、`act`、`view`，对城市交互读取 `replay.before/play/control`。检查失败抛错，通过返回证据字符串数组，不适用返回空数组。每例在独立 QuickJS Wasm 环境中运行，没有文件、网络或进程接口，限 16 MiB 和 1.5 秒。

`evolve:main` 将采纳的版本写到 Git 忽略的 `artifacts/learning/agent/`，后续执行和复验自动读取。上游更新对应文件后，旧版经验停止覆盖该文件。三份文件中任何一份变更，基于旧版提出的建议都不再参与周选择。

改工具时，复盘必须给出一个反例 `probe`。宿主只在内存副本上替换一处候选源码或一个轨迹观测值。通常用副本模拟缺陷。若复盘发现原候选已经有问题，可在 `probe` 中指定 `"fix":true`，用原候选作反例、修正副本作正常对照。新检查必须通过正常对照，并能指出旧工具漏掉的缺陷。还会重测金明池竞渡、开放世界状态提示，并按当前工具的改动历史重放本机保留的反例。

验证结果见 `improvement.json` 的 `verification`。下一轮看 `report.json` 的 `checks` 和 `checkError` 判断实际覆盖，空数组表示没有适用的检查。

[复盘写回](learning.mjs)先验证再替换单个文件。逐轮格式错误记在 `improvement.json`。过期或证据已变的建议不参与周选择。周验证失败会保留原文件，在周报告中记录拒绝原因。模型调用或文件读写中断会报错，定时入口可在下次巡检重试未完成的周复盘。游戏、基础验收、长期目标和发布权限都不在允许列表内。复盘本身不会触发下一轮或推送游戏。

`trace.json` 在调用模型前后落盘，保存各次输入、随附材料、回答和可用的 Codex 工具事件。`previous` 指向开工时本机最近仍生效的改进。操作回放每步追加到 `steps.jsonl`。复盘接收报告、轨迹和日志末尾，超长字段截取首尾。原始回答在 `retrospect.json`，`improvement.json` 记录是否应用、改动前后内容和验证结果。证据可能包含项目源码，保留在本机。回退时先核对目标与 `after` 是否一致，再恢复 `before` 对应的段落或函数。

## 自主选择改进目标

`npm run evolve:play -- --generate` 直接进入自主选题。执行者比较不同方向，在 `reason` 说明当前证据、玩家收益和取舍，在 `candidate` 交付一项改进。可以新增、修复、简化或移除已有内容，也可返回 `null`。待审提案用于避重，不计入当前版本。

执行者可查阅临时目录里的游戏源码。也可先返回一次 `{"read":["src/carp.js"],"look":"cinema-5","focus":"核对御街灯饰和檐口的位置"}`。文件从目录清单选择，最多 24 份、总计 300 KB。只看画面时用空数组，只读源码时省略 `look`。宿主在原版采图，带上请求和材料再调用一次执行者。选题和实现仍由同一角色完成。查阅记录见 `report.json` 的 `inspection` 和 `trace.json`，观察图为 `inspect.png`。

| 类型 | 开发范围 | 独立验证 |
| --- | --- | --- |
| [画面变化](WORLD.md) | 街巷、建筑、陈设、光影、角色外观或界面布局 | [同机位对照](viewReplay.mjs)检查目标区域，复核前后两张原图 |
| [行为变化](WORLD.md) | 漫游、输入、人物、交易或其他交互 | [对照回放](worldReplay.mjs)比较原版与候选，检查世界状态、玩家选择和中断恢复 |
| [独立回合制玩法](OpenKFC.md#独立回合制玩法) | 通过单文件模块接入现有面板，保留金明池竞渡等已有玩法 | [操作回放](playReplay.mjs)检查首局胜负、退出、重试、战绩和窄屏触控 |

手动交接使用 `npm run evolve:play -- --proposal FILE --candidate FILE`。开放世界交付 JSON 编辑列表，独立回合制玩法交付完整 JS 模块。已有不带 kind 的回合制玩法提案仍可使用。也可提供 `--proposal FILE --generate` 按已有目标生成候选。结果保存在 `artifacts/playtests/run-*/`。手动传入目标和候选只运行验证，不调用模型。

自动生成的独立回合制玩法须声明首局步数上限 `limit`，不限步时填 `null`。保留 `win` 和 `lose`，可加至多三条 `extra` 回放。提前获胜时还须验证末步获胜，若不可达则用 `noLastWin` 说明依据。手动旧提案无需补字段。构建前先用 QuickJS 从首局初态预演每条路径，检查操作可用性和结算时机，再运行补测。路径不符或补测发现异常时，本轮记为 `unverified`，报告指出错误。预演记录在 `preflight`，通过后仍须完成测试、构建和浏览器实玩。

### 恢复中断的自主改进

把命令输出的 `Evidence` 目录填入 `DIR`，沿用原来是否带有 `--generate` 的选项。

- 自动制作使用 `npm run evolve:game -- --generate --resume DIR`。定时轮次追加 `--scheduled`，重新核对仓库开关和队列。沿用原目标与候选，只在需要时重新调用独立复盘。
- 手动交接使用 `npm run evolve:play -- --resume DIR`，全程不调用模型。

这两个命令只接受本机 `artifacts/playtests` 下的轮次。已有候选的城市改进会重新测试和构建。操作回放按整条路径恢复，只有构建产物、回放脚本、计划、观测和截图都匹配才复用。画面对照重新拍摄原版和候选，独立回合制玩法从头实玩。若仅复盘中断，直接读取原报告。自主选中的登记修复只支持恢复复盘。仍在运行、候选或目标被替换、已结束的轮次不能恢复。

## 问题修复

**登记修复**　自主选中的修复和显式指定的 `--repair` 共用[选题校验](repair.mjs)和[前后对照](evolve.mjs)。自主选题的回放直接保存在本轮 `artifacts/playtests/run-*/`，单做修复的结果保存在 `artifacts/evolution/repair-*/`。下面三个[已登记场景](catalog.mjs)都能接受玩家反馈，也能在没有 Issue 时被巡检发现。

| 标题前缀 | 玩家能观察到的变化 | 允许改动 |
| --- | --- | --- |
| `[watchtower]` | 周衡在一楼时，楼上提示下楼，同层仍能交付 | [任务指引](../src/game/errand.js) |
| `[compass]` | 追踪楼下的周衡时听风提示楼层，普通地标保留距离 | [听风](../src/game/windCompass.js) |
| `[forecast]` | 观象的六个整点预报区分当天和次日，等待可取消 | [观象](../src/game/almanac.js) |

**探索性修复**　[逻辑巡检](survey.mjs)覆盖 48 小时内的换岗、楼层、距离和预报。仅做修复且没有已知问题时，可以对比公井、望火楼楼上和楼下的手记、听风和观象，从结果提出新目标。新题必须有原本失败的样本和原本正确的对照，候选需要全部通过。找不到有价值的变化时可以结束本轮。

## 本地试玩

使用 Node 22.23.5、Git 和 npm。在干净检出中执行 `npm ci` 和 `npx playwright install chromium --only-shell`。GitHub 模式还需要登录 gh。每轮回放复制源码、依赖和资源，建议预留 5 GB 空间，软件渲染需要几分钟。

| 命令 | 行为 |
| --- | --- |
| `npm run iterate -- explore` | 快速查看样本、失败项和本地候选，跳过模型和渲染 |
| `npm run evolve -- --scenario compass` | 单独回放听风，省略场景时默认检查望火楼任务 |
| `npm run evolve -- --scenario compass --candidate /path/to/windCompass.js` | 传入完整候选文件，在两个独立构建中比较 |
| `npm run evolve -- --scenario forecast --generate` | 复现后最多生成两次候选，结束后复盘一次 |
| `npm run evolve -- --discover` | 从五组地点和时刻采集界面文字与截图，不调用模型 |
| `npm run evolve:auto -- --generate` | 自主比较巡检发现与其他城市改进，止于待审补丁 |
| `npm run evolve:auto -- --generate --repair` | 无已登记问题时仍探索现有界面，仅做修复 |
| `node --test tests/{evolution,iteration,pastime,world-play}.test.mjs` | 检查选题、回放状态、交接和发布保护 |

只有自动生成需要配置模型。在环境变量或仓库根目录下的 `.env.evolution.local` 中设置 `OPENKFC_MODEL_COMMAND`，环境变量优先。本地配置已被 Git 忽略。值为 JSON 数组，依次写入可执行文件和参数。示例如下。

```sh
OPENKFC_MODEL_COMMAND='["/path/to/model-runner","{output}"]'
```

[调用脚本](model.mjs)直接启动程序，将提示词送入标准输入，并将 `{output}` 替换为临时文件路径。每次调用都应开启新会话，不续接聊天。程序应以只读权限运行，只向指定文件写入回答。

在 Linux 上直接使用 `codex exec` 时，先在本次工作目录探测沙箱能否运行空命令。探测失败会保留只读限制、关闭此次调用的 Shell 工具，执行者仍可按需索取材料。探测本身不调用模型。

直接使用 `codex exec` 时通过 `--image` 传入现场观察图。独立复盘收到同机位的原版和候选图，或原版、主路径和对照路径各自最后一个实测检查点的截图。其他命令继续走文本接口。没有附带的源码和画面不能视为已检查。

若本机 Codex 还要求先读个人技能，可在 `.env.evolution.local` 设置 `OPENKFC_INLINE_SKILLS=1`。仅在上述故障下，生成时随附本机 `game-production`，复盘时随附 `production-learning`，审核时随附 `threejs-qa-release` 的 SKILL.md 正文。默认不附带个人手册。

显式使用 `--generate` 会把观察、目标、相关源码和回放证据交给本机已配置的模型服务，使用相应额度。每次调用限时十分钟。本地实验不写远端。使用 `evolve:main -- --generate` 会将通过审核的补丁推送到主分支。临时目录和 Node 权限限制不提供抵御恶意代码的隔离。只运行可信代码。

## 探索性修复的选题范围

[修复选题](catalog.mjs)从实际样本选择观测字段。管理员预先限定[系统、目标文件和字段](experiments.mjs)，覆盖手记、听风、预报、时辰盘、巡卒作息、时钟、天气与任务。模型不能指定代码路径或执行脚本。以下示例来自手记的实际修复。当前版本应返回 clear，后续改动若遗漏楼层就能再次复现。

```json
{
  "system": "journal",
  "goal": "手记说明望火楼内的值守楼层，保留公井值守提示。",
  "cases": [
    {"place":"tower","seconds":4200,"field":"guide","includes":"一楼"},
    {"place":"well","seconds":600,"field":"guide","includes":"井边当值"}
  ]
}
```

手动复现时将目标保存到 `artifacts/goal.json`，运行 `npm run evolve -- --proposal artifacts/goal.json`。可追加 `--candidate FILE` 或 `--generate`。目标支持 2 到 6 个样本，以首日正午为零秒。字段包含指定文本只能证明可观测变化，仍需人工核对语义和画面。新题只在本地验证，进入每日发布范围前需要将场景和回归检查纳入仓库。

## 每日交接与恢复

以下命令用于需要保存进度或准备草稿 PR 的修复。独立复核可由维护者完成，复盘不代替复核。D 是 UTC 日期，N 为尝试编号，记录位于 `artifacts/iterations/D/`。以下参数接在 `npm run iterate --` 后面。

| 步骤 | 结果 |
| --- | --- |
| `queue` 或 `queue --scheduled` | 只读检查 GitHub 队列。后者同时核对账号、开关、工作区和远端主分支 |
| `plan`、`plan --github` 或 `plan --scheduled` | 选择已复现问题，生成 scan.json、task.md、state.json 和 attempt-1。没有可选问题时返回 clear 或 blocked，不创建空轮次 |
| `plan --scenario compass` | 从候选中指定一项。GitHub 模式下不能覆盖优先的社区选题 |
| `plan --proposal FILE` | 仅限本地，在已登记问题全部通过时锁定新目标 |
| `verify D` | 在临时副本验证 attempt-N/candidate.js，保存补丁和证据摘要。本地可追加已完成的回放目录 |
| `decide D` | 核对独立 review.json 和候选摘要，生成 PR.md 或开下一次返修 |
| `clear D` 或 `stop D` | 确认无需改动或因缺乏证据停止 |
| `publish D` | 仅在明确授权的 GitHub 轮次推送新分支，创建草稿 PR |

复核者独立检查基线、补丁、候选摘要、日志、前后截图及回归，写入 `attempt-N/review.json`。字段示例如下。只有范围、截图和回归都确认无误才可填写 `approve`。

```json
{"candidate":"实际候选的 SHA-256","verdict":"reject","scope":false,"screenshots":false,"regression":false,"reason":"具体发现"}
```

仅此处按 UTC 日期交接的 `iterate plan` 每日最多一轮，最多返修两次，开发和复核限时两小时。连续三轮失败或中断后暂停。同一源码已有待审提案时跳过该项。人工处理后可将相应轮次移到 `artifacts/iterations/archive/`，保留原始证据目录。全天多轮开发用上面的 `evolve:game` 入口。

## 验收与证据

[回放](replay.mjs)使用[持药存档](../tests/fixtures/held.save.json)和手动时钟，在 Chromium WebGL 2 SwiftShader 下直接读取构建产物。13:10 骤雨，三楼查看巡街图，一楼签收，重复确认与读档后仍只有一张收据和 20 文。22:50 检查随后六个整点，取消等待时不推进时钟，确认午夜后进入次日。候选另跑[变化用例](variations.mjs)。预设机位未覆盖完整步行路线或真机性能。

每次输出 `artifacts/evolution/<时间-编号>/`。查看 `report.json`、测试与构建日志，对比 before 和 attempt-1 的 tower、desk、compass、forecast 截图及新题的 sample 截图。只有 review 生成待审的 `review.patch`。explored 表示已采样，found 表示已复现，clear 表示当前场景满足目标。rejected、stopped 和 unobserved 都不能发布。

## GitHub 和定时任务

- 定时迭代按[接收规则](#接收玩家需求)处理外部需求。未接收的建议不参与自主选题。已登记场景仍尊重 `ai-paused`、`ai-working` 和同前缀开放 PR 的暂停标记。手工使用 `iterate plan --github` 准备草稿 PR 时，仍可按前缀、标签和点赞数为已复现的反馈排序。
- 按北京时间，[GitHub Actions](../.github/workflows/evolve.yml) 计划每天 03:17 运行逻辑巡检，按场景去重建单。手动运行可勾选 browser 追加浏览器回放。Actions 不调用模型。本地每 4 小时的迭代由独立的定时任务触发，克隆仓库不会复制这项配置。
- 将仓库变量 `OPENKFC_EVOLUTION` 设为 `false` 可停止后续定时巡检和开发。已开始的作业需单独取消。若启用了本地定时任务，可在调度端单独暂停。
- 单独使用 `iterate publish` 时保留原有草稿 PR 流程。脚本再次核对队列、默认分支、工作区和候选，通过临时索引推送已复核文件到 `evolve/<场景>-<编号或摘要>`。Actions 在目标分支的评测器上比对游戏逻辑与前后 JSON，保留 comparison 材料 14 天。草稿由人工审核合并。
