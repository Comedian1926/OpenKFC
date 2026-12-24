<h1 align="center"><img src="docs/album/title.svg" width="440" alt="OpenKFC" /></h1>

<p align="center">
  <a href="README.en.md">English</a>　·　<a href="https://github.com/Comedian1926/OpenKFC/issues/new"><strong>立即创作 ↗</strong></a>
</p>

<p align="center">
  <img src="docs/views/openkfc-bian.webp" width="100%" alt="OpenKFC · 汴河入暮，州桥两岸灯火映入水中" /><br />
  <sub>汴河入暮 · 4K 游戏实景 · Tesla T4</sub>
</p>

<p align="center">
  <strong>OpenKFC</strong> 是一款按 <strong>1∶1</strong> 尺度重建北宋开封城的开放世界网页游戏。<br />
  <strong>游戏 RSI</strong>　AI 按任务制作游戏，独立复盘每一轮。
</p>

<p align="center"><strong>10×10&nbsp;公&#8288;里</strong> &ensp;<strong>145,825</strong>&nbsp;栋&#8288;建&#8288;筑 &ensp;中&#8288;轴&#8288;线&nbsp;<strong>4.1&nbsp;公&#8288;里</strong></p>

<p align="center">
  <a href="#游戏-rsi"><picture><source
    media="(max-width: 959px)" srcset="docs/icons/compact.svg" /><source
    media="(prefers-color-scheme: dark)" srcset="docs/icons/evolution.svg" /><source
    media="(prefers-color-scheme: light)" srcset="docs/icons/evolution.svg" /><img alt="" /></picture>&#8288;游&#8288;戏&nbsp;RSI</a>&emsp;
  <a href="#城市尺度与布局"><picture><source
    media="(max-width: 959px)" srcset="docs/icons/compact.svg" /><source
    media="(prefers-color-scheme: dark)" srcset="docs/icons/map.svg" /><source
    media="(prefers-color-scheme: light)" srcset="docs/icons/map.svg" /><img alt="" /></picture>&#8288;城&#8288;市&#8288;尺&#8288;度</a>&emsp;
  <a href="#建筑图鉴"><picture><source
    media="(max-width: 959px)" srcset="docs/icons/compact.svg" /><source
    media="(prefers-color-scheme: dark)" srcset="docs/icons/pavilion.svg" /><source
    media="(prefers-color-scheme: light)" srcset="docs/icons/pavilion.svg" /><img alt="" /></picture>&#8288;建&#8288;筑&#8288;图&#8288;鉴</a>&emsp;
  <a href="#河流与桥梁"><picture><source
    media="(max-width: 959px)" srcset="docs/icons/compact.svg" /><source
    media="(prefers-color-scheme: dark)" srcset="docs/icons/bridge.svg" /><source
    media="(prefers-color-scheme: light)" srcset="docs/icons/bridge.svg" /><img alt="" /></picture>&#8288;河&#8288;流&#8288;桥&#8288;梁</a>&emsp;
  <a href="#人物角色"><picture><source
    media="(max-width: 959px)" srcset="docs/icons/compact.svg" /><source
    media="(prefers-color-scheme: dark)" srcset="docs/icons/people.svg" /><source
    media="(prefers-color-scheme: light)" srcset="docs/icons/people.svg" /><img alt="" /></picture>&#8288;人&#8288;物&#8288;角&#8288;色</a>&emsp;
  <a href="#动物角色"><picture><source
    media="(max-width: 959px)" srcset="docs/icons/compact.svg" /><source
    media="(prefers-color-scheme: dark)" srcset="docs/icons/paw.svg" /><source
    media="(prefers-color-scheme: light)" srcset="docs/icons/paw.svg" /><img alt="" /></picture>&#8288;动&#8288;物&#8288;图&#8288;鉴</a>&emsp;
  <a href="#四季与天气"><picture><source
    media="(max-width: 959px)" srcset="docs/icons/compact.svg" /><source
    media="(prefers-color-scheme: dark)" srcset="docs/icons/weather.svg" /><source
    media="(prefers-color-scheme: light)" srcset="docs/icons/weather.svg" /><img alt="" /></picture>&#8288;四&#8288;季&#8288;天&#8288;气</a>&emsp;
  <a href="#任务"><picture><source
    media="(max-width: 959px)" srcset="docs/icons/compact.svg" /><source
    media="(prefers-color-scheme: dark)" srcset="docs/icons/scroll.svg" /><source
    media="(prefers-color-scheme: light)" srcset="docs/icons/scroll.svg" /><img alt="" /></picture>&#8288;任&#8288;务&#8288;系&#8288;统</a>
</p>

> 本来只想点份「开封菜」，一不小心点开了整座开封城。OpenKFC 的 KFC 取自 **K**ai**F**eng **C**ity。

<p align="center">
  <img src="docs/album/kaifeng-activities.png" width="100%" loading="lazy" alt="汴京七种玩法图。骑马从南薰门到宣德门，沿街巷逛店铺，在市集结识街坊。乘客船游汴河，在州桥西埠钓鲫鱼、东埠钓鲤鱼，换埠后保留放流记录。沿河看狸花猫追鸽子，骤雨时按预报去望火楼找巡卒。" /><br />
  <sub>在汴京做什么 · 七种玩法示意图</sub>
</p>

## 游戏 RSI

OpenKFC 的递归自我改进（Recursive Self-Improvement，RSI）将游戏版本与开发方法的演进联系起来。每轮开发和试玩的记录既用于**审核当前补丁**，也用于**评估 Agent 的开发方法**。

<p align="center">
  <img src="docs/views/coevolution.zh.svg" width="100%" alt="游戏 RSI 架构示意。OpenKFC 从 v1 逐步演进到 v3。实线表示游戏补丁通过独立复验与审核后合入，虚线表示每轮执行轨迹进入独立复盘，采纳的改进由后续轮次检验。" />
</p>

**游戏迭代**　按[开发流程](evolution/WORKFLOW.md)，执行 Agent 优先处理已接收的玩家需求，否则根据游戏现状自主选题。画面改动采用同机位、同条件的前后对照，交互改动从同一起点回放操作。[分级验收](evolution/README.md#自动审核与主分支合入)时，低、中风险补丁通过独立复验后自动合入 `main`。高风险补丁还要通过独立审核，证据不足时最多补测 3 次。

**递归改进**　[独立复盘 Agent](evolution/RETROSPECT.md)分析每轮的决策和试玩记录，即使补丁未合入，也可提出改进建议。每周最多采纳一项，更新工作流、制作指南或补测工具。新增检查须先通过反例测试，检出原有检查遗漏的缺陷。后续复盘再评估新方法在实际开发中是否改变了决策或发现了新问题。

<details>
<summary><strong>玩家反馈、需求优先级与运行周期</strong></summary>

- **反馈问题**　使用[望火楼](https://github.com/Comedian1926/OpenKFC/issues/new?template=watchtower.yml)、[听风](https://github.com/Comedian1926/OpenKFC/issues/new?template=compass.yml)或[观象](https://github.com/Comedian1926/OpenKFC/issues/new?template=forecast.yml)模板。请保留标题前缀，注明游戏时间、地点、天气、预期行为与实际结果。
- **提出需求**　玩家可以[提交改进建议](https://github.com/Comedian1926/OpenKFC/issues/new)。仓库所有者用一条新的单行评论 `/rsi 玩家目标` [接收需求](evolution/README.md#接收玩家需求)。只有所有者写明的目标会交给 Agent，普通留言、标签和投票不能授权开发。
- **需求排序**　已接收的需求中，标有 `ai-ready` 的优先，同等优先级按接收顺序处理。
- **游戏迭代**　GitHub 每天北京时间 03:17 巡检。[专用任务](evolution/README.md#全天迭代与每周学习)启用后每 4 小时先审核待处理的补丁，再启动至多一轮开发。若仍有两份补丁待审，或连续三轮失败，则暂停新一轮开发。
- **每周复盘**　每周日北京时间 23:00 截止。此后首次巡检汇总上一周的建议。采纳的改进保存在本地，供后续开发与复验使用。

</details>

## 城市尺度与布局

地图覆盖 **10 × 10 公里**，外城墙内约 **53 平方公里**。州桥航拍画面的地面投影约为 **0.74 平方公里**，仅占全图的 **0.74%**。

| 州桥航拍 · 游戏实景 | 开封全图 · 航拍范围 |
| :---: | :---: |
| <img src="docs/views/zhou-aerial.webp" alt="从州桥以南约 156 米高空向北俯瞰，御街穿过汴河，两岸街坊延伸至远处" width="400" height="225" loading="lazy" /> | <img src="docs/views/scale.png" alt="开封全图与州桥航拍范围对照，橙色区域约 0.74 平方公里，全图 100 平方公里" width="400" height="225" loading="lazy" /> |

左图为 Tesla T4 渲染的 4K 游戏实景。右图按 145,825 栋街坊建筑的坐标绘制，金线标出外城、内城和宫城，橙色区域对应左图的航拍范围。

<details>
<summary><strong>比例尺、御街分段距离与航拍范围估算</strong></summary>

[孟凡人《北宋东京开封府城的形制布局》图二](https://img.dpm.org.cn/Uploads/File/2019/11/25/u5ddbb7e042505.pdf#page=5)是城市布局的底图。游戏以州桥为原点、御街为南北轴线，将图上距离换算成米，确定城墙轮廓与主要门址。1∶1 指城市尺度，单体建筑的尺寸、院落布局和室内陈设结合文献、画作与游戏需求设计。

| 御街区段 | 游戏内距离 |
| --- | ---: |
| 南薰门至朱雀门 | 2.1 公里 |
| 朱雀门至州桥 | 600 米 |
| 州桥至宣德门 | 1.4 公里 |
| **全长** | **4.1 公里** |

**航拍范围估算**　相机距基准平面约 156 米，俯角约 36.7°，垂直视场角为 54°，画幅为 16∶9。将画面四角的视线投影到同一水平面，所得梯形面积约为 **0.743 平方公里**。估算未扣除地形起伏、建筑遮挡和雾气对实际可见范围的影响。

<p align="center">
  <img src="docs/views/atlas.webp" width="100%" alt="东京舆图中的汴河、州桥、太学公井和望火楼" />
</p>

</details>

## 建筑图鉴

全图有 145,825 栋街坊建筑，其中 13,625 栋是店铺。同一院落的正房和厢房分栋统计，院墙、照壁及单独建模的宫殿、城门均不计入。

建筑图鉴和河流与桥梁共收录 **60 张 4K 实景图**，覆盖舆图的 48 个直达地点。游戏内的坊巷志还收录了各处的文献出处和设计说明。

| 宣德门 | 樊楼 | 相国寺 |
| :---: | :---: | :---: |
| <img src="docs/views/xuande.webp" alt="宣德门 · Xuande Gate" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/fanlou.webp" alt="樊楼 · Fan Tower" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/xiangguo.webp" alt="相国寺 · Xiangguo Temple" width="256" height="144" loading="lazy" /> |

<details>
<summary><strong>展开建筑图鉴与考据 · 51 个视角</strong></summary>

[城门与宫殿](#城门与宫殿) · [府衙与太学](#府衙与太学) · [寺观与佛塔](#寺观与佛塔) · [御街与街坊](#御街与街坊) · [宅院与楼阁](#宅院与楼阁) · [寺市与商铺](#寺市与商铺)

### 城门与宫殿

[《东京梦华录》卷一〈大内〉](https://zh.wikisource.org/wiki/東京夢華錄/卷一#大內)记载宣德楼有五个门道，正门内是大庆殿。游戏里的宣德门保留五个门道，中间的御道最宽。各门道的宽度按游戏模型的总面宽分配。

| 南薰门 | 朱雀门 | 宣德门 |
| :---: | :---: | :---: |
| <img src="docs/gallery/landmarks/nanxun.webp" alt="南薰门 · Nanxun Gate" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/zhuque.webp" alt="朱雀门 · Zhuque Gate" width="256" height="144" loading="lazy" /> | <img src="docs/views/xuande.webp" alt="宣德门 · Xuande Gate" width="256" height="144" loading="lazy" /> |

| 顺天门 | 陈桥门 | 新宋门 |
| :---: | :---: | :---: |
| <img src="docs/gallery/landmarks/shuntian.webp" alt="顺天门 · Shuntian Gate" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/chenqiao.webp" alt="陈桥门 · Chenqiao Gate" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/new-song.webp" alt="新宋门 · New Song Gate" width="256" height="144" loading="lazy" /> |

在游戏的宫城布局中，大庆殿面阔九间，宽 **48.6 米**。西侧的文德殿面阔七间，宽 **33.6 米**。

| 大庆殿 | 文德殿 | 紫宸殿 |
| :---: | :---: | :---: |
| <img src="docs/views/daqing.webp" alt="大庆殿 · Daqing Hall" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/wende.webp" alt="文德殿 · Wende Hall" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/zichen.webp" alt="紫宸殿 · Zichen Hall" width="256" height="144" loading="lazy" /> |

| 明堂 | 天章阁 | 后苑 |
| :---: | :---: | :---: |
| <img src="docs/gallery/landmarks/mingtang.webp" alt="明堂 · Mingtang Hall" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/pavilions.webp" alt="天章阁 · Tianzhang Pavilion" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/imperial-garden.webp" alt="后苑 · Imperial Garden" width="256" height="144" loading="lazy" /> |

### 府衙与太学

[《东京梦华录》卷二](https://zh.wikisource.org/wiki/東京夢華錄/卷二#朱雀門外街巷)将熟药惠民南局记在太学南门外横街的南侧。游戏沿用这一方位，药局朝北开门。

| 开封府 | 太学 | 熟药惠民南局 |
| :---: | :---: | :---: |
| <img src="docs/gallery/landmarks/kaifeng-office.webp" alt="开封府 · Kaifeng Prefectural Office" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/academy.webp" alt="太学 · Imperial Academy" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/dispensary.webp" alt="熟药惠民南局 · Huimin Dispensary, South Branch" width="256" height="144" loading="lazy" /> |

[卷三〈防火〉](https://zh.wikisource.org/wiki/東京夢華錄/卷三#防火)记载望火楼设在高处，楼下的官屋存放水桶、梯子和火叉。游戏把器具间设在塔底，太学公井设在巷口，井栏与车道之间留出取水的位置。

| 太学公井 | 望火楼 | 看街亭 |
| :---: | :---: | :---: |
| <img src="docs/gallery/landmarks/academy-well.webp" alt="太学公井 · Academy Well" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/fire-watchtower.webp" alt="望火楼 · Fire Watchtower" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/street-pavilion.webp" alt="看街亭 · Street Viewing Pavilion" width="256" height="144" loading="lazy" /> |

### 寺观与佛塔

[卷三〈上清宫〉](https://zh.wikisource.org/wiki/東京夢華錄/卷三#上清宮)记载上清宫在新宋门内、街道北侧。游戏据此确定上清宫的位置，山门和前后院的布局由项目设计。

| 相国寺 | 上清宫 |
| :---: | :---: |
| <img src="docs/gallery/landmarks/xiangguo.webp" alt="相国寺 · Xiangguo Temple" width="400" height="225" loading="lazy" /> | <img src="docs/gallery/landmarks/shangqing.webp" alt="上清宫 · Shangqing Palace" width="400" height="225" loading="lazy" /> |

游戏中的两座佛塔采用不同的平面和层数。开宝寺铁塔为八角十三层，繁塔为六角九层。塔内楼梯和休息平台按玩家攀登所需的空间设计。

| 开宝寺铁塔 | 繁塔 |
| :---: | :---: |
| <img src="docs/gallery/landmarks/iron-pagoda.webp" alt="开宝寺铁塔 · Iron Pagoda, Kaibao Temple" width="400" height="225" loading="lazy" /> | <img src="docs/gallery/landmarks/fan-pagoda.webp" alt="繁塔 · Fan Pagoda" width="400" height="225" loading="lazy" /> |

### 御街与街坊

[卷二〈御街〉](https://zh.wikisource.org/wiki/東京夢華錄/卷二#御街)记载，街心两列朱漆木栏（杈子）划出御道，行人在栏外通行。游戏里的朱漆木栏在交叉路口留出通道。

<p align="center">
  <img src="docs/views/avenue.webp" width="100%" alt="御街上空的黄昏实景，街道两侧是连片的瓦顶和楼阁" />
</p>

| 御街 | 南门大街 | 新封丘门大街 |
| :---: | :---: | :---: |
| <img src="docs/gallery/landmarks/imperial-street.webp" alt="御街 · Imperial Street" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/south-gate-street.webp" alt="南门大街 · South Gate Street" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/fengqiu-street.webp" alt="新封丘门大街 · New Fengqiu Gate Street" width="256" height="144" loading="lazy" /> |

沿街的铺面朝向大路，部分店铺侧面留有通往后院的窄道。住宅的院门朝向小巷，正房位于院落深处，厢房分设在一侧或两侧。

| 北厢 | 东厢 | 西厢 |
| :---: | :---: | :---: |
| <img src="docs/gallery/landmarks/north-wards.webp" alt="北厢 · Northern wards" width="256" height="144" loading="lazy" /> | <img src="docs/views/wards.webp" alt="东厢 · Eastern wards" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/west-wards.webp" alt="西厢 · Western wards" width="256" height="144" loading="lazy" /> |

| 青石市 | 州桥夜市 | 南郊 |
| :---: | :---: | :---: |
| <img src="docs/gallery/landmarks/bluestone-market.webp" alt="青石市 · Bluestone Market" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/night-market.webp" alt="州桥夜市 · Zhou Bridge Night Market" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/southern-fields.webp" alt="南郊 · Southern outskirts" width="256" height="144" loading="lazy" /> |

### 宅院与楼阁

[卷二](https://zh.wikisource.org/wiki/東京夢華錄/卷二#朱雀門外街巷)记载龙津桥以南，西有邓枢密宅，东有刘廉访宅。游戏保留两宅分列街道东西的关系，院落内部按生活场景设计。潘府是为太学街创作的虚构宅院。

| 邓枢密宅 | 刘廉访宅 | 潘府 |
| :---: | :---: | :---: |
| <img src="docs/gallery/landmarks/deng-residence.webp" alt="邓枢密宅 · Privy Councillor Deng’s Residence" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/liu-residence.webp" alt="刘廉访宅 · Inspector Liu’s Residence" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/pan-residence.webp" alt="潘府 · Pan Residence" width="256" height="144" loading="lazy" /> |

[卷二〈酒楼〉](https://zh.wikisource.org/wiki/東京夢華錄/卷二#酒樓)记载白矾楼改名丰乐楼，重修后有五座楼，以飞桥相连。游戏里的樊楼设在汴河北岸，四层楼面和楼梯按游玩需要设计。

| 樊楼 | 潘楼 | 三元楼 |
| :---: | :---: | :---: |
| <img src="docs/gallery/landmarks/fanlou.webp" alt="樊楼 · Fan Tower" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/panlou.webp" alt="潘楼 · Pan Tower" width="256" height="144" loading="lazy" /> | <img src="docs/views/sanyuan.webp" alt="三元楼 · Sanyuan Tower" width="256" height="144" loading="lazy" /> |

| 听雨楼 | 听雨楼正门 | 松月茶寮 |
| :---: | :---: | :---: |
| <img src="docs/gallery/landmarks/tingyu.webp" alt="听雨楼 · Tingyu Tower" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/tingyu-entrance.webp" alt="听雨楼正门 · Tingyu Tower entrance" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/songyue.webp" alt="松月茶寮 · Songyue Teahouse" width="256" height="144" loading="lazy" /> |

### 寺市与商铺

[卷三〈相国寺内万姓交易〉](https://zh.wikisource.org/wiki/東京夢華錄/卷三#相國寺內萬姓交易)记载，相国寺每月开市五次，佛殿附近有卖笔、墨和蜜煎的摊位。游戏在殿前并排设置笔墨摊和蜜煎摊，案上有笔架、墨匣、砚台和试笔纸。

<p align="center">
  <img src="docs/views/ink.webp" width="100%" alt="相国寺佛殿前的笔架、墨匣、试笔纸和蜜煎" />
</p>

| 寺市笔墨铺 | 寺市书画铺 | 寺市花绢铺 |
| :---: | :---: | :---: |
| <img src="docs/gallery/landmarks/ink-shop.webp" alt="寺市笔墨铺 · Temple Ink Shop" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/temple-books.webp" alt="寺市书画铺 · Temple Book and Art Shop" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/silk-shop.webp" alt="寺市花绢铺 · Temple Silk Shop" width="256" height="144" loading="lazy" /> |

| 新封丘门纸画铺 | 州桥画肆 | 州桥装褙铺 |
| :---: | :---: | :---: |
| <img src="docs/gallery/landmarks/painting-shop.webp" alt="新封丘门纸画铺 · Fengqiu Painting Shop" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/art-shop.webp" alt="州桥画肆 · Zhou Bridge Art Shop" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/scroll-mounter.webp" alt="州桥装褙铺 · Zhou Bridge Scroll Mounter" width="256" height="144" loading="lazy" /> |

| 州桥羹酒肆 | 州桥酿酒肆 | 州桥果子行 |
| :---: | :---: | :---: |
| <img src="docs/gallery/landmarks/soup-tavern.webp" alt="州桥羹酒肆 · Zhou Bridge Soup Tavern" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/wine-shop.webp" alt="州桥酿酒肆 · Zhou Bridge Wine Shop" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/fruit-shop.webp" alt="州桥果子行 · Zhou Bridge Fruit Shop" width="256" height="144" loading="lazy" /> |

全城有 64 栋作坊，每栋都有三档模型，随观察距离切换。制伞作坊将成品伞分挂在门口两侧，中央留作进出通道。

| 寺市素茶铺 | 制伞作坊 |
| :---: | :---: |
| <img src="docs/gallery/landmarks/tea-stall.webp" alt="寺市素茶铺 · Temple Tea Stall" width="400" height="225" loading="lazy" /> | <img src="docs/gallery/landmarks/umbrella-workshop.webp" alt="制伞作坊 · Umbrella Workshop" width="400" height="225" loading="lazy" /> |

</details>

## 河流与桥梁

**汴河客船**　从舆图选择「汴河客船」前往码头，也可步行到北岸木栈。三站之间均可直达。州桥两埠之间约需 12 秒，从西埠到东埠北客街约需 1 分钟。靠岸后可下船步行或另选返程。

| 州桥 | 金明池 | 虹桥 |
| :---: | :---: | :---: |
| <img src="docs/gallery/landmarks/zhou-bridge.webp" alt="州桥 · Zhou Bridge" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/jinming.webp" alt="金明池 · Jinming Pool" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/rainbow-bridge.webp" alt="虹桥 · Rainbow Bridge" width="256" height="144" loading="lazy" /> |

<details>
<summary><strong>展开河流与桥梁图鉴及考据 · 9 个视角</strong></summary>

河道布局包括汴河、五丈河、金水河和蔡河。汴河横穿市区，在州桥与御街相交。沿河的石砌驳岸随河道转弯，背阴处的苔痕较高，装卸埠的石栏在跳板前断开。

<p align="center">
  <img src="docs/views/river.webp" width="100%" alt="州桥附近的汴河驳岸、帆船与装卸埠" />
</p>

| 汴河 | 五丈河 |
| :---: | :---: |
| <img src="docs/gallery/landmarks/bian-river.webp" alt="汴河 · Bian River" width="400" height="225" loading="lazy" /> | <img src="docs/gallery/landmarks/wuzhang.webp" alt="五丈河 · Wuzhang River" width="400" height="225" loading="lazy" /> |

| 金水河 | 蔡河 |
| :---: | :---: |
| <img src="docs/gallery/landmarks/jinshui.webp" alt="金水河 · Jinshui River" width="400" height="225" loading="lazy" /> | <img src="docs/gallery/landmarks/cai.webp" alt="蔡河 · Cai River" width="400" height="225" loading="lazy" /> |

[卷一〈河道〉](https://zh.wikisource.org/wiki/東京夢華錄/卷一#河道)记载州桥又名天汉桥，桥身低平，只有部分平底船能通过。游戏保留了州桥的位置，抬高了桥拱。虹桥位于东水门外，采用木构拱桥的形式。

| 州桥 | 东埠桥 | 虹桥 |
| :---: | :---: | :---: |
| <img src="docs/gallery/landmarks/zhou-bridge.webp" alt="州桥 · Zhou Bridge" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/east-wharf-bridge.webp" alt="东埠桥 · East Wharf Bridge" width="256" height="144" loading="lazy" /> | <img src="docs/gallery/landmarks/rainbow-bridge.webp" alt="虹桥 · Rainbow Bridge" width="256" height="144" loading="lazy" /> |

[卷七〈三月一日开金明池琼林苑〉](https://zh.wikisource.org/wiki/東京夢華錄/卷七#三月一日開金明池瓊林苑)记载仙桥有三道拱，栏杆漆成朱红色，桥的尽头是水心殿。游戏按金明池的水面范围缩短了仙桥，在西池设置竞渡水道。「金明池·夺锦」是 AI 开发的首款独立游艺，玩家在八回合内根据水流和剩余桨力选择平桨、催鼓或换道。

| 金明池 | 金明池西池竞渡 |
| :---: | :---: |
| <img src="docs/gallery/landmarks/jinming.webp" alt="金明池 · Jinming Pool" width="400" height="225" loading="lazy" /> | <img src="docs/gallery/landmarks/race-course.webp" alt="金明池西池竞渡 · Jinming race course" width="400" height="225" loading="lazy" /> |

</details>

## 角色系统

### 人物角色

游戏共有 **150 款人物模型**，包括主角和 149 款 NPC 模型。不同街坊可以共用同一款模型。

| 主角 | 歌姬 | 巡卒周衡 |
| :---: | :---: | :---: |
| <img src="docs/gallery/front/p001.webp" alt="身着青色绣纹长衣、肩披护甲的主角" width="255" height="340" loading="lazy" /> | <img src="docs/gallery/front/p095.webp" alt="身穿红色演出服、肩披青色飘带的歌姬" width="255" height="340" loading="lazy" /> | <img src="docs/gallery/front/p097.webp" alt="身穿深蓝制服、头戴黑帽的巡卒周衡" width="255" height="340" loading="lazy" /> |

在州桥边靠近一位街坊，面向他按住 **N**，就能看到他的姓名、行当、住处和眼下在做的事。松开后在瓷摊前多站一会儿，可能会看到这样的对话。

> 「这只碗还有一对么？」
>
> 「有呢，我给您包好。」

街坊的身份跟住处、铺面和差事有关。熟客再来，会喊出掌柜的姓，照老样子要一份。两名行人迎面走来，会先预判在哪儿擦肩，再各让半步。有人跌倒，附近的街坊会回头看，离得近又有路可走的人还可能上前伸手相扶。

| 去哪里 | 能遇见谁 | 值得留意的细节 |
| --- | --- | --- |
| 太学南横街 | **顾安**，药局伙计 | 在南局照看药柜。步行靠近，面向他便可相识。 |
| 太学公井、望火楼 | **周衡**，巡卒 | 在两处换岗，路上也能遇见。两人都认识后，行旅手记显示「相识 2 / 2」。 |
| 汴河南岸、南门大街 | 提网渔夫、背篓农妇、捧秧稻农 | 这些街坊有固定的活动地点，渔夫赶鱼市，农人赶集。 |
| 御街 | 巡卫与百戏艺人 | 从州桥往北，先遇巡城刀手和掌旗兵，再往前找腰鼓手、舞狮人和傀儡师。 |
| 制伞作坊 | 掌柜、买伞客、削伞骨匠 | 买卖双方站在门口同一侧，匠人在另一侧，给进店的人留出过道。 |
| 州桥夜市 | 笼饼摊主、蜜煎果贩、点茶人、扎灯人 | 黄昏出摊，疏雨时灯匠先收摊，骤雨和初雪会让这批夜市摊位一起停摆。 |

行旅手记目前单独记录顾安和周衡的相识进度，随存档保留。

**在桥坡上转身**　停步后，主角先挪一只脚，移过重心，再收回另一只脚。双脚会随坡面的高低调整落点。在窄巷里唤不来马，走到街口再试，那里更容易给马留出平稳的落脚处和来路。

**衣着与行当**　[《东京梦华录》卷五〈民俗〉](https://zh.wikisource.org/wiki/東京夢華錄/卷五)写到街上行人从装束就能认出对方的行当。[张择端《清明上河图》](https://www.dpm.org.cn/collection/paint/228226.html)里的市招、货物和车马也提供了线索。游戏据此搭配人物外观、手边的器具和站位。具体服饰、姓名和作息均经过创作。

| 制伞作坊 · 门前留出的过道 | 州桥夜市 · 瓷摊与灯铺 |
| :---: | :---: |
| <img src="docs/views/umbrella.webp" alt="两把梅花伞分挂门旁，中间留出进店的过道" width="400" height="225" loading="lazy" /> | <img src="docs/views/lanterns.webp" alt="州桥夜市两侧的瓷器与花灯，街心留出通道" width="400" height="225" loading="lazy" /> |

### 动物角色

| 狸花猫 | 公鸡 | 蓝蝶 | 鞍马 |
| :---: | :---: | :---: | :---: |
| <img src="docs/gallery/large/cat.webp" alt="狸花猫 · Tabby cat" width="168" height="224" loading="lazy" /> | <img src="docs/gallery/large/rooster.webp" alt="公鸡 · Rooster" width="168" height="224" loading="lazy" /> | <img src="docs/gallery/large/common-blue.webp" alt="蓝蝶 · Common blue" width="168" height="224" loading="lazy" /> | <img src="docs/gallery/large/saddled-riding-horse.webp" alt="鞍马 · Saddled horse" width="168" height="224" loading="lazy" /> |

<details>
<summary><strong>展开汴京动物图鉴 · 20 款</strong></summary>

每张图均以 1800 × 2400 单独渲染，画面中的大小不代表游戏内的实际比例。

**街巷相遇**

| 狸花猫 | 黄黑背犬 | 家麻雀 | 鸽子 |
| :---: | :---: | :---: | :---: |
| <img src="docs/gallery/large/cat.webp" alt="狸花猫 · Tabby cat" width="168" height="224" loading="lazy" /> | <img src="docs/gallery/large/dog.webp" alt="黄黑背犬 · Black-backed dog" width="168" height="224" loading="lazy" /> | <img src="docs/gallery/large/sparrow.webp" alt="家麻雀 · House sparrow" width="168" height="224" loading="lazy" /> | <img src="docs/gallery/large/feral-pigeon.webp" alt="鸽子 · Feral pigeon" width="168" height="224" loading="lazy" /> |

**菜圃与田野**

| 公鸡 | 褐羽母鸡 | 雏鸡 | 水牛 |
| :---: | :---: | :---: | :---: |
| <img src="docs/gallery/large/rooster.webp" alt="公鸡 · Rooster" width="168" height="224" loading="lazy" /> | <img src="docs/gallery/large/hen.webp" alt="褐羽母鸡 · Brown hen" width="168" height="224" loading="lazy" /> | <img src="docs/gallery/large/chick.webp" alt="雏鸡 · Chick" width="168" height="224" loading="lazy" /> | <img src="docs/gallery/large/water-buffalo.webp" alt="水牛 · Water buffalo" width="168" height="224" loading="lazy" /> |

**汴河水岸**

| 家鸭 | 家鹅 | 家燕 |
| :---: | :---: | :---: |
| <img src="docs/gallery/large/domestic-duck.webp" alt="家鸭 · Domestic duck" width="222" height="296" loading="lazy" /> | <img src="docs/gallery/large/domestic-goose.webp" alt="家鹅 · Domestic goose" width="222" height="296" loading="lazy" /> | <img src="docs/gallery/large/barn-swallow.webp" alt="家燕 · Barn swallow" width="222" height="296" loading="lazy" /> |

**朝夕虫影**

| 蓝蝶 | 流萤 |
| :---: | :---: |
| <img src="docs/gallery/large/common-blue.webp" alt="蓝蝶 · Common blue" width="300" height="400" loading="lazy" /> | <img src="docs/gallery/large/lesser-glow-worm.webp" alt="流萤 · Lesser glow-worm" width="300" height="400" loading="lazy" /> |

**坐骑与马厩**

| 行旅坐骑 | 栏边马 | 棕马 | 鞍马 |
| :---: | :---: | :---: | :---: |
| <img src="docs/gallery/large/mount.webp" alt="行旅坐骑 · Player’s mount" width="168" height="224" loading="lazy" /> | <img src="docs/gallery/large/horse.webp" alt="栏边马 · Tethered horse" width="168" height="224" loading="lazy" /> | <img src="docs/gallery/large/brown-horse.webp" alt="棕马 · Brown horse" width="168" height="224" loading="lazy" /> | <img src="docs/gallery/large/saddled-riding-horse.webp" alt="鞍马 · Saddled horse" width="168" height="224" loading="lazy" /> |

**运货车队**

| 挽马 | 驴 | 骡 |
| :---: | :---: | :---: |
| <img src="docs/gallery/large/draft-horse.webp" alt="挽马 · Draft horse" width="222" height="296" loading="lazy" /> | <img src="docs/gallery/large/donkey.webp" alt="驴 · Donkey" width="222" height="296" loading="lazy" /> | <img src="docs/gallery/large/mule.webp" alt="骡 · Mule" width="222" height="296" loading="lazy" /> |

</details>

白天到汴河南岸看鸽子，先别急着走近。狸花猫一旦盯上正在啄食的鸟，会停下来观察，再一点点靠近。一只鸟受惊，同群的鸟也会跟着飞起。等鸽群重新落地，再靠近几步，看看它们能让你走多近。

| 在哪里找 | 动物 | 它们会做什么 |
| --- | --- | --- |
| 绢摊、汴河南岸 | 狸花猫、黄黑背犬 | 猫会悄悄靠近啄食的鸟，狗会停下来看过路人。 |
| 南门大街、西城菜圃 | 公鸡、褐羽母鸡、雏鸡 | 雏鸡跟着母鸡觅食，有小鸡掉队时，母鸡会停下回望。 |
| 州桥街头、青石市、新封丘门 | 家麻雀、鸽子 | 麻雀在街头啄食，青石市和新封丘门有成群起落的鸽子。 |
| 汴河码头、金明池西岸、五丈河 | 家鸭、家鹅、家燕 | 码头鸭鹅游过，水面留下尾波，家燕从上方掠过。金明池和五丈河也能找到游鸭。 |
| 南郊田野、汴河水边 | 水牛、蓝蝶、流萤 | 走近吃草的水牛，它会抬头。晴天在草间找蓝蝶，入夜回河岸找流萤。 |
| 州桥北岸、运货车队 | 鞍马、挽马、驴、骡 | 车队里挽马拉篷车，驴拉满载的小车，骡子跟在后面。 |

动物分布表在全图记录了 **4,255 处出没点**，一处可以是一只猫，也可以是一群鸭。玩家靠近时，附近的动物才会载入。时辰和天气也影响你能看到什么，夜里蓝蝶和家燕隐去，骤雨中流萤也不再出现。

## 四季与天气

| 江雾 · 清晨 | 初雪 · 白昼 | 疏雨 · 入夜 |
| :---: | :---: | :---: |
| <img src="docs/views/fog.webp" alt="清晨江雾中隐去的远岸" width="256" height="144" loading="lazy" /> | <img src="docs/views/winter.webp" alt="冬日州桥上空飘落的雪" width="256" height="144" loading="lazy" /> | <img src="docs/views/night.webp" alt="细雨里映入汴河的灯火" width="256" height="144" loading="lazy" /> |

清晨起雾，先看不清的是对岸的楼阁。走到水边，远处的街声也闷了些。入冬以后，岸边的树冠和水里的倒影一同变疏。下雨时，水面上每一圈涟漪都有自己的起落。

自由漫游时，可以留在同一座桥上，看尽四季和晨昏。到了行旅模式，出门就得看天色。第一天从正午开始，城里一小时相当于现实中的五分钟。「观象」能看到接下来六个整点的天气，也能看出巡卒周衡会去哪里当值。即使读档重来，那场雨仍会如期而至。

[《东京梦华录》卷十〈十二月〉](https://zh.wikisource.org/wiki/東京夢華錄/卷十#十二月)写到雪天设宴、塑雪狮、装雪灯的风俗。游戏把季节景色和逐时天气分开处理，秋景也可能遇到初雪。天气序列与换岗规则均为玩法设计。

## 任务

### 南局送药

太学南门外的横街上，坐落着熟药惠民南局。伙计顾安在柜台上放好了一包药，托你亲手交给巡卒周衡。

晴天的午后，周衡在太学公井旁当值。若是半路下起骤雨，赶到井边时，可能只剩一架辘轳。他已经动身去望火楼了。从井边走到楼下要花九分钟，循着这条路走，说不定能在街上遇见他。

| 暮色中的望火楼 | 骤雨中的南门大街 |
| :---: | :---: |
| <img src="docs/views/watchtower.webp" alt="晚霞中的望火楼，木梯通向高处的瞭望台" width="400" height="225" loading="lazy" /> | <img src="docs/views/wetstreet.webp" alt="雨夜的南门大街，铺前灯火映在湿石板上" width="400" height="225" loading="lazy" /> |

每包药都有封号。临时改了主意，可以回南局退件，下次再领就换了新号。周衡签收后，手记里会多一张收据。

> 疯狂星期四，V 我 50。汴京送趟药，V 你 **20 文**。

## 技术栈

<p align="center">
  <img src="docs/icons/rendering.svg" width="304" alt="Three.js · WebGPU · WebGL 2" />
  <img src="docs/icons/runtime.svg" width="318" alt="React Three Fiber · Rapier · Vite" />
</p>

Three.js 通过 WebGPU 或 WebGL 2 渲染汴京。汴河水面、船尾波纹和雨滴涟漪使用 Three.js 着色语言（TSL）绘制。角色控制器运行在 React Three Fiber 中，由 Rapier 模拟起步和刹停。项目使用 Vite 构建。

## 授权

OpenKFC 的原创代码采用 [MIT 许可证](LICENSE)。美术资源、字体、第三方程序与数据各有授权范围，详见[素材与第三方声明](NOTICES.md)。
