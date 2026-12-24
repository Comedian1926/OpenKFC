<h1 align="center"><img src="docs/album/title.svg" width="440" alt="OpenKFC" /></h1>

<p align="center">
  <a href="README.md">简体中文</a>　·　<a href="https://github.com/Comedian1926/OpenKFC/issues/new"><strong>Create now ↗</strong></a>
</p>

<p align="center">
  <img src="docs/views/openkfc-bian.webp" width="100%" alt="Zhou Bridge at dusk on the Bian River, with the OpenKFC wordmark" /><br />
  <sub>Dusk on the Bian River · In-game capture · 4K on Tesla T4</sub>
</p>

<p align="center">
  <strong>OpenKFC</strong> is a browser-based open-world game that recreates Northern Song Kaifeng at <strong>1:1 scale</strong>.<br />
  <strong>Game RSI</strong> · Each round of game development gets an independent retrospective.
</p>

<p align="center"><strong>10 × 10 km</strong> · <strong>145,825</strong> buildings · <strong>4.1&nbsp;km</strong> central axis</p>

<p align="center">
  <a href="#game-rsi"><picture><source
    media="(max-width: 959px)" srcset="docs/icons/compact.svg" /><source
    media="(prefers-color-scheme: dark)" srcset="docs/icons/evolution.svg" /><source
    media="(prefers-color-scheme: light)" srcset="docs/icons/evolution.svg" /><img alt="" /></picture>&#8288;Game&nbsp;RSI</a>&emsp;
  <a href="#city-scale-and-layout"><picture><source
    media="(max-width: 959px)" srcset="docs/icons/compact.svg" /><source
    media="(prefers-color-scheme: dark)" srcset="docs/icons/map.svg" /><source
    media="(prefers-color-scheme: light)" srcset="docs/icons/map.svg" /><img alt="" /></picture>&#8288;City&nbsp;scale</a>&emsp;
  <a href="#architecture-gallery"><picture><source
    media="(max-width: 959px)" srcset="docs/icons/compact.svg" /><source
    media="(prefers-color-scheme: dark)" srcset="docs/icons/pavilion.svg" /><source
    media="(prefers-color-scheme: light)" srcset="docs/icons/pavilion.svg" /><img alt="" /></picture>&#8288;Buildings</a>&emsp;
  <a href="#rivers-and-bridges"><picture><source
    media="(max-width: 959px)" srcset="docs/icons/compact.svg" /><source
    media="(prefers-color-scheme: dark)" srcset="docs/icons/bridge.svg" /><source
    media="(prefers-color-scheme: light)" srcset="docs/icons/bridge.svg" /><img alt="" /></picture>&#8288;Rivers</a>&emsp;
  <a href="#characters"><picture><source
    media="(max-width: 959px)" srcset="docs/icons/compact.svg" /><source
    media="(prefers-color-scheme: dark)" srcset="docs/icons/people.svg" /><source
    media="(prefers-color-scheme: light)" srcset="docs/icons/people.svg" /><img alt="" /></picture>&#8288;People</a>&emsp;
  <a href="#animals"><picture><source
    media="(max-width: 959px)" srcset="docs/icons/compact.svg" /><source
    media="(prefers-color-scheme: dark)" srcset="docs/icons/paw.svg" /><source
    media="(prefers-color-scheme: light)" srcset="docs/icons/paw.svg" /><img alt="" /></picture>&#8288;Wildlife</a>&emsp;
  <a href="#seasons-and-weather"><picture><source
    media="(max-width: 959px)" srcset="docs/icons/compact.svg" /><source
    media="(prefers-color-scheme: dark)" srcset="docs/icons/weather.svg" /><source
    media="(prefers-color-scheme: light)" srcset="docs/icons/weather.svg" /><img alt="" /></picture>&#8288;Weather</a>&emsp;
  <a href="#quests"><picture><source
    media="(max-width: 959px)" srcset="docs/icons/compact.svg" /><source
    media="(prefers-color-scheme: dark)" srcset="docs/icons/scroll.svg" /><source
    media="(prefers-color-scheme: light)" srcset="docs/icons/scroll.svg" /><img alt="" /></picture>&#8288;Quests</a>
</p>

> “I ordered a bucket of chicken. You delivered a city.” KFC stands for **K**ai**F**eng **C**ity.

<p align="center">
  <img src="docs/album/kaifeng-activities.png" width="100%" loading="lazy" alt="Seven activities in Kaifeng. Ride from Nanxun Gate to Xuande Gate, explore the lanes and meet market traders. Take a boat on the Bian River. Fish for crucian carp at the west wharf of Zhou Bridge or common carp at the east wharf. Your release count carries over. Spot a tabby chasing pigeons and check the forecast to find the watchman at the fire tower during a downpour." /><br />
  <sub>Things to do in Kaifeng · An illustrated guide to seven activities</sub>
</p>

## Game RSI

OpenKFC applies recursive self-improvement (RSI) to the way agents build and test the game. The same development and playtest records inform both **patch review** and **evaluation of the agent’s methods**.

<p align="center">
  <img src="docs/views/coevolution.en.svg" width="100%" alt="Game RSI architecture. OpenKFC progresses from v1 to v3. Solid arrows trace independently verified and approved patches into the game. Dashed arrows trace how each round informs changes to development methods, which later rounds evaluate." />
</p>

**Game updates.** The agent follows the [development workflow](evolution/WORKFLOW.md) to address an accepted player request. When none is ready, it selects a goal based on the current game. Visual comparisons use the same camera and conditions. Interaction tests replay inputs from the same starting state. Under the [review policy](evolution/README.md#自动审核与主分支合入), low- and medium-risk patches merge into `main` automatically after independent verification. High-risk patches also require independent review. If evidence is missing, the runner can retest the same patch up to three times.

**Recursive improvement.** An [independent agent](evolution/RETROSPECT.md) reviews decisions and playtest records from each round, even when no patch is merged. The weekly review can adopt at most one change to the workflow, production guide or supplementary checks. A proposed check must first catch a defect that existing checks miss on a controlled test case. Later reviews assess whether the adopted change influenced a development decision or uncovered a new problem in practice.

<details>
<summary><strong>Player feedback, request priority and schedule</strong></summary>

- **Report a problem.** Use the [watchtower](https://github.com/Comedian1926/OpenKFC/issues/new?template=watchtower.yml), [compass](https://github.com/Comedian1926/OpenKFC/issues/new?template=compass.yml) or [almanac](https://github.com/Comedian1926/OpenKFC/issues/new?template=forecast.yml) form. Keep the title prefix and include the in-game time, location, weather, expected behavior and actual result.
- **Suggest a change.** Players can [submit an idea](https://github.com/Comedian1926/OpenKFC/issues/new). The repository owner can [accept a request](evolution/README.md#接收玩家需求) by posting a new, single-line comment such as `/rsi Make the paper shop sign readable in the rain`. Only the goal written by the owner reaches the agent. Other comments, labels and votes cannot authorize development.
- **Request priority.** Accepted requests marked `ai-ready` take priority. Ties are resolved in order of acceptance.
- **Game updates.** GitHub runs a daily check at 03:17 Beijing time. When enabled, the [dedicated task](evolution/README.md#全天迭代与每周学习) reviews pending patches every four hours, then starts at most one round of development. New work pauses if two patches remain pending or three consecutive rounds fail.
- **Weekly review.** The first check after the Sunday cutoff at 23:00 Beijing time evaluates proposals from the week that just ended. Adopted changes are stored locally for use in later development and verification.

</details>

## City scale and layout

The map spans **10 × 10 km**. The outer city walls enclose about **53 km²**. The aerial view of Zhou Bridge has an estimated ground footprint of **0.74 km²**, just **0.74% of the map**.

<table>
  <thead><tr><th colspan="2" align="center">①&nbsp;Zhou&nbsp;Bridge &ensp; ②&nbsp;Kaifeng&nbsp;map</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/views/zhou-aerial.webp" alt="Looking north from about 156 meters above the city, with Imperial Street crossing the Bian River at Zhou Bridge and neighborhoods extending into the distance" width="400" height="225" loading="lazy" /></td>
    <td align="center"><img src="docs/views/scale.png" alt="The 100 km² map of Kaifeng with the 0.74 km² ground footprint of the Zhou Bridge view highlighted in orange" width="400" height="225" loading="lazy" /></td>
  </tr></tbody>
</table>

The in-game aerial view on the left was rendered in 4K on a Tesla T4. The map on the right plots 145,825 neighborhood buildings. Gold lines trace the outer city, inner city and palace walls. The orange area marks the footprint of the aerial view.

<details>
<summary><strong>Map scale, distances along Imperial Street and footprint estimate</strong></summary>

[Figure 2 in Meng Fanren’s study of Northern Song Kaifeng](https://img.dpm.org.cn/Uploads/File/2019/11/25/u5ddbb7e042505.pdf#page=5) provides the base plan. The game uses Zhou Bridge as the origin and Imperial Street as the north–south axis. Distances measured on the plan determine the wall outlines and main gate positions in meters. The 1:1 scale applies to the city layout. Individual buildings, courtyards and interiors draw on written accounts, paintings and gameplay needs.

| Section of Imperial Street | In-game distance |
| --- | ---: |
| Nanxun Gate to Zhuque Gate | 2.1 km |
| Zhuque Gate to Zhou Bridge | 600 m |
| Zhou Bridge to Xuande Gate | 1.4 km |
| **Total** | **4.1 km** |

**Footprint estimate.** The camera is about 156 meters above the reference plane, pitched 36.7° downward with a vertical field of view of 54° and a 16:9 aspect ratio. Projecting the four image corners onto that plane gives a trapezoid of about **0.743 km²**. Terrain, buildings and haze affect visibility within that area.

<p align="center">
  <img src="docs/views/atlas.webp" width="100%" alt="The Bian River, Zhou Bridge, the Academy Well and the fire watchtower on the city map" />
</p>

</details>

## Architecture gallery

The map’s 145,825 neighborhood buildings include 13,625 shops. A courtyard’s main house and each side wing count separately. The count excludes courtyard walls, privacy screens and separately modeled landmarks such as palace halls and city gates.

This gallery and Rivers and bridges feature **60 in-game views at 4K**, covering all 48 map destinations. The in-game neighborhood notes give sources and design details for individual sites.

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Xuande&nbsp;Gate &ensp; ②&nbsp;Fan&nbsp;Tower &ensp; ③&nbsp;Xiangguo&nbsp;Temple</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/views/xuande.webp" alt="宣德门 · Xuande Gate" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/fanlou.webp" alt="樊楼 · Fan Tower" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/xiangguo.webp" alt="相国寺 · Xiangguo Temple" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

<details>
<summary><strong>Show all 51 architectural views and historical notes</strong></summary>

[Gates and halls](#city-gates-and-palace-halls) · [Public buildings](#prefectural-office-and-imperial-academy) · [Temples](#temples-and-pagodas) · [Streets](#imperial-street-and-the-neighborhoods) · [Residences](#residences-and-towers) · [Shops](#temple-market-and-shops)

### City gates and palace halls

[Book 1 of Meng Yuanlao’s *Dongjing meng hua lu*](https://zh.wikisource.org/wiki/東京夢華錄/卷一#大內) describes five passages through Xuande Gate and Daqing Hall beyond the central one. The game’s Xuande Gate has five openings, with the widest reserved for the central road. Their widths follow the overall span of the model.

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Nanxun&nbsp;Gate &ensp; ②&nbsp;Zhuque&nbsp;Gate &ensp; ③&nbsp;Xuande&nbsp;Gate</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/nanxun.webp" alt="南薰门 · Nanxun Gate" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/zhuque.webp" alt="朱雀门 · Zhuque Gate" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/views/xuande.webp" alt="宣德门 · Xuande Gate" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Shuntian&nbsp;Gate &ensp; ②&nbsp;Chenqiao&nbsp;Gate &ensp; ③&nbsp;New&nbsp;Song&nbsp;Gate</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/shuntian.webp" alt="顺天门 · Shuntian Gate" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/chenqiao.webp" alt="陈桥门 · Chenqiao Gate" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/new-song.webp" alt="新宋门 · New Song Gate" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

In the palace models, Daqing Hall spans nine bays across **48.6 meters**. Wende Hall to the west spans seven bays across **33.6 meters**.

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Daqing&nbsp;Hall &ensp; ②&nbsp;Wende&nbsp;Hall &ensp; ③&nbsp;Zichen&nbsp;Hall</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/views/daqing.webp" alt="大庆殿 · Daqing Hall" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/wende.webp" alt="文德殿 · Wende Hall" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/zichen.webp" alt="紫宸殿 · Zichen Hall" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Mingtang&nbsp;Hall &ensp; ②&nbsp;Tianzhang&nbsp;Pavilion &ensp; ③&nbsp;Imperial&nbsp;Garden</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/mingtang.webp" alt="明堂 · Mingtang Hall" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/pavilions.webp" alt="天章阁 · Tianzhang Pavilion" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/imperial-garden.webp" alt="后苑 · Imperial Garden" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

### Prefectural office and Imperial Academy

[Book 2](https://zh.wikisource.org/wiki/東京夢華錄/卷二#朱雀門外街巷) places the southern branch of the Huimin Dispensary on the south side of the cross street outside the Imperial Academy’s south gate. The game keeps the dispensary on that side of the street, facing north.

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Kaifeng Prefectural&nbsp;Office &ensp; ②&nbsp;Imperial&nbsp;Academy &ensp; ③&nbsp;Huimin&nbsp;Dispensary, South&nbsp;Branch</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/kaifeng-office.webp" alt="开封府 · Kaifeng Prefectural Office" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/academy.webp" alt="太学 · Imperial Academy" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/dispensary.webp" alt="熟药惠民南局 · Huimin Dispensary, South Branch" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

[Book 3 on fire prevention](https://zh.wikisource.org/wiki/東京夢華錄/卷三#防火) describes a lookout on high ground and buildings below it stocked with buckets, ladders and fire hooks. The game puts the equipment room at the foot of the tower. The Academy Well sits back from the lane so people drawing water can stand clear of passing carts.

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Academy&nbsp;Well &ensp; ②&nbsp;Fire&nbsp;Watchtower &ensp; ③&nbsp;Street&nbsp;Viewing Pavilion</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/academy-well.webp" alt="太学公井 · Academy Well" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/fire-watchtower.webp" alt="望火楼 · Fire Watchtower" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/street-pavilion.webp" alt="看街亭 · Street Viewing Pavilion" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

### Temples and pagodas

[Book 3](https://zh.wikisource.org/wiki/東京夢華錄/卷三#上清宮) places Shangqing Palace north of the street inside New Song Gate. The game uses this location for the Daoist temple. Its gate and two courtyards are original designs.

<table>
  <thead><tr><th colspan="2" align="center">①&nbsp;Xiangguo&nbsp;Temple &ensp; ②&nbsp;Shangqing&nbsp;Palace</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/xiangguo.webp" alt="相国寺 · Xiangguo Temple" width="400" height="225" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/shangqing.webp" alt="上清宫 · Shangqing Palace" width="400" height="225" loading="lazy" /></td>
  </tr></tbody>
</table>

The two pagoda models differ in plan and height. The Iron Pagoda at Kaibao Temple has eight sides and thirteen stories. Fan Pagoda has six sides and nine stories. The stairs and landings inside both towers accommodate the player’s climb.

<table>
  <thead><tr><th colspan="2" align="center">①&nbsp;Iron&nbsp;Pagoda, Kaibao&nbsp;Temple &ensp; ②&nbsp;Fan&nbsp;Pagoda</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/iron-pagoda.webp" alt="开宝寺铁塔 · Iron Pagoda, Kaibao Temple" width="400" height="225" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/fan-pagoda.webp" alt="繁塔 · Fan Pagoda" width="400" height="225" loading="lazy" /></td>
  </tr></tbody>
</table>

### Imperial Street and the neighborhoods

[Book 2 on Imperial Street](https://zh.wikisource.org/wiki/東京夢華錄/卷二#御街) describes two rows of vermilion barriers separating the imperial road from pedestrian traffic. In the game, the timber rails have openings at intersections.

<p align="center">
  <img src="docs/views/avenue.webp" width="100%" alt="Imperial Street at dusk, with tiled rooftops and towers on both sides" />
</p>

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Imperial&nbsp;Street &ensp; ②&nbsp;South&nbsp;Gate&nbsp;Street &ensp; ③&nbsp;New&nbsp;Fengqiu Gate&nbsp;Street</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/imperial-street.webp" alt="御街 · Imperial Street" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/south-gate-street.webp" alt="南门大街 · South Gate Street" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/fengqiu-street.webp" alt="新封丘门大街 · New Fengqiu Gate Street" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

Shops face the main road. Some have a narrow side passage leading to a yard out back. Residential gates face the lanes, with a main house at the back of each courtyard and wings on one or both sides.

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Northern&nbsp;wards &ensp; ②&nbsp;Eastern&nbsp;wards &ensp; ③&nbsp;Western&nbsp;wards</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/north-wards.webp" alt="北厢 · Northern wards" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/views/wards.webp" alt="东厢 · Eastern wards" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/west-wards.webp" alt="西厢 · Western wards" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Bluestone&nbsp;Market &ensp; ②&nbsp;Zhou&nbsp;Bridge Night&nbsp;Market &ensp; ③&nbsp;Southern&nbsp;outskirts</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/bluestone-market.webp" alt="青石市 · Bluestone Market" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/night-market.webp" alt="州桥夜市 · Zhou Bridge Night Market" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/southern-fields.webp" alt="南郊 · Southern outskirts" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

### Residences and towers

[Book 2](https://zh.wikisource.org/wiki/東京夢華錄/卷二#朱雀門外街巷) places the Deng and Liu residences south of Longjin Bridge, on the west and east sides of the street respectively. The game preserves that relationship and imagines the daily life of each household in its courtyard design. The Pan Residence is a fictional home created for the academy district.

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Privy&nbsp;Councillor Deng’s&nbsp;Residence &ensp; ②&nbsp;Inspector&nbsp;Liu’s Residence &ensp; ③&nbsp;Pan&nbsp;Residence</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/deng-residence.webp" alt="邓枢密宅 · Privy Councillor Deng’s Residence" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/liu-residence.webp" alt="刘廉访宅 · Inspector Liu’s Residence" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/pan-residence.webp" alt="潘府 · Pan Residence" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

[Book 2 on wine houses](https://zh.wikisource.org/wiki/東京夢華錄/卷二#酒樓) describes how Baifan Tower was renamed Fengle Tower and rebuilt as five buildings connected by elevated walkways. The game places Fan Tower on the north bank of the Bian. Its four floors and stairways are designed for exploration.

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Fan&nbsp;Tower &ensp; ②&nbsp;Pan&nbsp;Tower &ensp; ③&nbsp;Sanyuan&nbsp;Tower</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/fanlou.webp" alt="樊楼 · Fan Tower" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/panlou.webp" alt="潘楼 · Pan Tower" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/views/sanyuan.webp" alt="三元楼 · Sanyuan Tower" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Tingyu&nbsp;Tower &ensp; ②&nbsp;Tingyu&nbsp;Tower entrance &ensp; ③&nbsp;Songyue&nbsp;Teahouse</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/tingyu.webp" alt="听雨楼 · Tingyu Tower" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/tingyu-entrance.webp" alt="听雨楼正门 · Tingyu Tower entrance" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/songyue.webp" alt="松月茶寮 · Songyue Teahouse" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

### Temple market and shops

[Book 3 on the Xiangguo Temple market](https://zh.wikisource.org/wiki/東京夢華錄/卷三#相國寺內萬姓交易) describes a market held five times a month. Vendors sold brushes, ink and candied fruit near the Buddha hall. The game places two stalls side by side outside the hall, with a brush rack, an ink box, an inkstone and a sheet of test paper on the counter.

<p align="center">
  <img src="docs/views/ink.webp" width="100%" alt="Brushes, an ink box, test strokes and candied fruit outside the temple hall" />
</p>

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Temple&nbsp;Ink&nbsp;Shop &ensp; ②&nbsp;Temple&nbsp;Book and&nbsp;Art&nbsp;Shop &ensp; ③&nbsp;Temple&nbsp;Silk&nbsp;Shop</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/ink-shop.webp" alt="寺市笔墨铺 · Temple Ink Shop" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/temple-books.webp" alt="寺市书画铺 · Temple Book and Art Shop" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/silk-shop.webp" alt="寺市花绢铺 · Temple Silk Shop" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Fengqiu Painting&nbsp;Shop &ensp; ②&nbsp;Zhou&nbsp;Bridge Art&nbsp;Shop &ensp; ③&nbsp;Zhou&nbsp;Bridge Scroll&nbsp;Mounter</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/painting-shop.webp" alt="新封丘门纸画铺 · Fengqiu Painting Shop" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/art-shop.webp" alt="州桥画肆 · Zhou Bridge Art Shop" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/scroll-mounter.webp" alt="州桥装褙铺 · Zhou Bridge Scroll Mounter" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Zhou&nbsp;Bridge Soup&nbsp;Tavern &ensp; ②&nbsp;Zhou&nbsp;Bridge Wine&nbsp;Shop &ensp; ③&nbsp;Zhou&nbsp;Bridge Fruit&nbsp;Shop</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/soup-tavern.webp" alt="州桥羹酒肆 · Zhou Bridge Soup Tavern" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/wine-shop.webp" alt="州桥酿酒肆 · Zhou Bridge Wine Shop" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/fruit-shop.webp" alt="州桥果子行 · Zhou Bridge Fruit Shop" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

Each of the city’s 64 workshops has three levels of detail that switch with viewing distance. At the umbrella workshop, finished umbrellas hang on either side of the doorway to keep the entrance clear.

<table>
  <thead><tr><th colspan="2" align="center">①&nbsp;Temple&nbsp;Tea&nbsp;Stall &ensp; ②&nbsp;Umbrella&nbsp;Workshop</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/tea-stall.webp" alt="寺市素茶铺 · Temple Tea Stall" width="400" height="225" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/umbrella-workshop.webp" alt="制伞作坊 · Umbrella Workshop" width="400" height="225" loading="lazy" /></td>
  </tr></tbody>
</table>

</details>

## Rivers and bridges

**Bian River boats**　Select 汴河客船 on the map to reach a wharf, or walk to a pier on the north bank. Boats run directly between any two of the three stops. The trip under Zhou Bridge takes about 12 seconds. From the west wharf to the East Landing, allow about a minute. Disembark to explore on foot or book a return trip.

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Zhou&nbsp;Bridge &ensp; ②&nbsp;Jinming&nbsp;Pool &ensp; ③&nbsp;Rainbow&nbsp;Bridge</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/zhou-bridge.webp" alt="州桥 · Zhou Bridge" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/jinming.webp" alt="金明池 · Jinming Pool" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/rainbow-bridge.webp" alt="虹桥 · Rainbow Bridge" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

<details>
<summary><strong>Show all 9 waterway views and historical notes</strong></summary>

The river network includes the Bian, Wuzhang, Jinshui and Cai rivers. The Bian crosses Imperial Street at Zhou Bridge. Along its stone embankments, the masonry follows the bends and moss grows higher on the shaded side. A gap in the railing at the freight landing gives access to the gangplank.

<p align="center">
  <img src="docs/views/river.webp" width="100%" alt="Stone embankments, a moored sailboat and a freight landing near Zhou Bridge" />
</p>

<table>
  <thead><tr><th colspan="2" align="center">①&nbsp;Bian&nbsp;River &ensp; ②&nbsp;Wuzhang&nbsp;River</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/bian-river.webp" alt="汴河 · Bian River" width="400" height="225" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/wuzhang.webp" alt="五丈河 · Wuzhang River" width="400" height="225" loading="lazy" /></td>
  </tr></tbody>
</table>

<table>
  <thead><tr><th colspan="2" align="center">①&nbsp;Jinshui&nbsp;River &ensp; ②&nbsp;Cai&nbsp;River</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/jinshui.webp" alt="金水河 · Jinshui River" width="400" height="225" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/cai.webp" alt="蔡河 · Cai River" width="400" height="225" loading="lazy" /></td>
  </tr></tbody>
</table>

[Book 1 on the waterways](https://zh.wikisource.org/wiki/東京夢華錄/卷一#河道) describes Zhou Bridge, also called Tianhan Bridge, as a low crossing with clearance for only certain flat-bottomed boats. The game keeps the location and raises the arch. Rainbow Bridge is a timber arch bridge beyond the East Water Gate.

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Zhou&nbsp;Bridge &ensp; ②&nbsp;East&nbsp;Wharf&nbsp;Bridge &ensp; ③&nbsp;Rainbow&nbsp;Bridge</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/zhou-bridge.webp" alt="州桥 · Zhou Bridge" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/east-wharf-bridge.webp" alt="东埠桥 · East Wharf Bridge" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/rainbow-bridge.webp" alt="虹桥 · Rainbow Bridge" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

[Book 7 on Jinming Pool](https://zh.wikisource.org/wiki/東京夢華錄/卷七#三月一日開金明池瓊林苑) describes three arches and vermilion rails on the bridge to the halls in the middle of the pool. The game shortens the bridge to fit the modeled shoreline and places the boat race in the western basin. Racing for the Brocade was the first standalone activity developed by AI. Over eight turns, players choose whether to row steadily, sprint or switch lanes based on the current and their remaining stamina.

<table>
  <thead><tr><th colspan="2" align="center">①&nbsp;Jinming&nbsp;Pool &ensp; ②&nbsp;Jinming race&nbsp;course</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/landmarks/jinming.webp" alt="金明池 · Jinming Pool" width="400" height="225" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/landmarks/race-course.webp" alt="金明池西池竞渡 · Jinming race course" width="400" height="225" loading="lazy" /></td>
  </tr></tbody>
</table>

</details>

## Character system

### Characters

The game features **150 character models**, including the player and 149 NPC models. Multiple residents can share the same model.

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;The&nbsp;traveler &ensp; ②&nbsp;Singer &ensp; ③&nbsp;Zhou&nbsp;Heng ·&nbsp;Watchman</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/front/p001.webp" alt="The traveler in an embroidered teal coat and shoulder armor" width="255" height="340" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/front/p095.webp" alt="A singer in a red costume with a flowing green sash" width="255" height="340" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/front/p097.webp" alt="Zhou Heng, the watchman, in a navy uniform and black cap" width="255" height="340" loading="lazy" /></td>
  </tr></tbody>
</table>

Near Zhou Bridge, face a nearby resident and hold **N** to see their name, trade, home district and current activity. Let go and linger at a ceramics stall. You might catch this exchange.

> “Do you have a matching bowl?”
>
> “Of course. I’ll wrap them up for you.”

Residents have homes, jobs and familiar shops. A regular may greet a shopkeeper by surname and ask for the usual. Oncoming pedestrians anticipate where they’ll meet and step aside. When someone falls, bystanders turn to look. A person close enough with a clear path may step forward and offer a hand.

| Where to go | Who to look for | What to notice |
| --- | --- | --- |
| South Cross Street by the Imperial Academy | **Gu An**, dispensary clerk | He tends the medicine counter. Approach on foot and face him to meet him. |
| Academy Well and fire watchtower | **Zhou Heng**, watchman | You can meet him on the walk between posts. Once you’ve met both men, the Journey journal shows “相识 2 / 2”. |
| South bank of the Bian and South Gate Street | Fisherman with a net, farmwoman with a basket, farmer carrying seedlings | These residents have regular haunts. The fisherman sets out for the fish market while the farmers make their rounds at the fair. |
| Imperial Street | Guards and performers | Walk north from Zhou Bridge past the saber patrolman and standard bearer to find the waist drummer, lion dancer and puppeteer. |
| Umbrella workshop | Shopkeeper, customer and umbrella maker | Buyer and seller stand on the same side of the entrance. The artisan shapes ribs on the other side, leaving the doorway clear. |
| Zhou Bridge night market | Steamed bun seller, candied fruit vendor, tea maker and lantern maker | Stalls open at dusk. The lantern maker packs up in drizzle. Downpours and snow close the whole group of stalls. |

Journey saves currently track whether you’ve met Gu An and Zhou Heng.

**Watch your footing.** Stop on the bridge slope and turn. Your character plants one foot, shifts weight and brings the other foot around. Each foot adjusts to the slope. If your horse can’t reach you in a narrow lane, try calling from an intersection with level ground and room to approach.

**How do you recognize a trade?** [Book 5 of *Dongjing meng hua lu*](https://zh.wikisource.org/wiki/東京夢華錄/卷五) describes how people recognized occupations by dress. Shop signs, goods and vehicles in [Zhang Zeduan’s *Along the River During the Qingming Festival*](https://www.dpm.org.cn/collection/paint/228226.html) offer further clues. The game draws on these cues to choose clothes, tools and positions. Individual outfits, names and routines are creative interpretations.

<table>
  <thead><tr><th colspan="2" align="center">①&nbsp;Umbrella&nbsp;workshop entrance &ensp; ②&nbsp;Ceramics&nbsp;and lanterns&nbsp;at Zhou&nbsp;Bridge</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/views/umbrella.webp" alt="Two painted umbrellas flank the workshop entrance" width="400" height="225" loading="lazy" /></td>
    <td align="center"><img src="docs/views/lanterns.webp" alt="Ceramics and lanterns line the two sides of the night market" width="400" height="225" loading="lazy" /></td>
  </tr></tbody>
</table>

### Animals

<table>
  <thead><tr><th colspan="4" align="center">①&nbsp;Tabby&nbsp;cat &ensp; ②&nbsp;Rooster &ensp; ③&nbsp;Common&nbsp;blue &ensp; ④&nbsp;Saddled&nbsp;horse</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/large/cat.webp" alt="狸花猫 · Tabby cat" width="168" height="224" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/rooster.webp" alt="公鸡 · Rooster" width="168" height="224" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/common-blue.webp" alt="蓝蝶 · Common blue" width="168" height="224" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/saddled-riding-horse.webp" alt="鞍马 · Saddled horse" width="168" height="224" loading="lazy" /></td>
  </tr></tbody>
</table>

<details>
<summary><strong>Show all 20 animal portraits</strong></summary>

Each portrait is a separate 1800 × 2400 render. The subjects are shown at different scales.

**Street life**

<table>
  <thead><tr><th colspan="4" align="center">①&nbsp;Tabby&nbsp;cat &ensp; ②&nbsp;Black-backed&nbsp;dog &ensp; ③&nbsp;House&nbsp;sparrow &ensp; ④&nbsp;Feral&nbsp;pigeon</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/large/cat.webp" alt="狸花猫 · Tabby cat" width="168" height="224" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/dog.webp" alt="黄黑背犬 · Black-backed dog" width="168" height="224" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/sparrow.webp" alt="家麻雀 · House sparrow" width="168" height="224" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/feral-pigeon.webp" alt="鸽子 · Feral pigeon" width="168" height="224" loading="lazy" /></td>
  </tr></tbody>
</table>

**Gardens and fields**

<table>
  <thead><tr><th colspan="4" align="center">①&nbsp;Rooster &ensp; ②&nbsp;Brown&nbsp;hen &ensp; ③&nbsp;Chick &ensp; ④&nbsp;Water&nbsp;buffalo</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/large/rooster.webp" alt="公鸡 · Rooster" width="168" height="224" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/hen.webp" alt="褐羽母鸡 · Brown hen" width="168" height="224" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/chick.webp" alt="雏鸡 · Chick" width="168" height="224" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/water-buffalo.webp" alt="水牛 · Water buffalo" width="168" height="224" loading="lazy" /></td>
  </tr></tbody>
</table>

**Riverbank**

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Domestic&nbsp;duck &ensp; ②&nbsp;Domestic&nbsp;goose &ensp; ③&nbsp;Barn&nbsp;swallow</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/large/domestic-duck.webp" alt="家鸭 · Domestic duck" width="222" height="296" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/domestic-goose.webp" alt="家鹅 · Domestic goose" width="222" height="296" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/barn-swallow.webp" alt="家燕 · Barn swallow" width="222" height="296" loading="lazy" /></td>
  </tr></tbody>
</table>

**Day and night**

<table>
  <thead><tr><th colspan="2" align="center">①&nbsp;Common&nbsp;blue &ensp; ②&nbsp;Lesser&nbsp;glow-worm</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/large/common-blue.webp" alt="蓝蝶 · Common blue" width="300" height="400" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/lesser-glow-worm.webp" alt="流萤 · Lesser glow-worm" width="300" height="400" loading="lazy" /></td>
  </tr></tbody>
</table>

**Mounts and stables**

<table>
  <thead><tr><th colspan="4" align="center">①&nbsp;Player’s&nbsp;mount &ensp; ②&nbsp;Tethered&nbsp;horse &ensp; ③&nbsp;Brown&nbsp;horse &ensp; ④&nbsp;Saddled&nbsp;horse</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/large/mount.webp" alt="行旅坐骑 · Player’s mount" width="168" height="224" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/horse.webp" alt="栏边马 · Tethered horse" width="168" height="224" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/brown-horse.webp" alt="棕马 · Brown horse" width="168" height="224" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/saddled-riding-horse.webp" alt="鞍马 · Saddled horse" width="168" height="224" loading="lazy" /></td>
  </tr></tbody>
</table>

**Freight caravan**

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;Draft&nbsp;horse &ensp; ②&nbsp;Donkey &ensp; ③&nbsp;Mule</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/gallery/large/draft-horse.webp" alt="挽马 · Draft horse" width="222" height="296" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/donkey.webp" alt="驴 · Donkey" width="222" height="296" loading="lazy" /></td>
    <td align="center"><img src="docs/gallery/large/mule.webp" alt="骡 · Mule" width="222" height="296" loading="lazy" /></td>
  </tr></tbody>
</table>

</details>

Watch the pigeons on the south bank of the Bian by day. A tabby may pause to study a feeding bird, then creep closer. When one bird startles, the flock takes flight. Once the pigeons settle, take a few steps forward and see how close they let you get.

| Where to look | Animals | What to watch for |
| --- | --- | --- |
| Silk stalls and the south bank | Tabby cats and black-backed tan dogs | Cats stalk birds. Dogs pause to watch people pass. |
| South Gate Street and the western vegetable gardens | Roosters, brown hens and chicks | Chicks forage alongside a hen. She may pause and look back when one falls behind. |
| Zhou Bridge, Qingshi Market and New Fengqiu Gate | House sparrows and pigeons | Sparrows peck at the street. Look for flocks of pigeons at the market and gate. |
| Bian River wharf, west bank of Jinming Pool and Wuzhang River | Domestic ducks, geese and barn swallows | Ducks and geese leave wakes at the wharf as swallows swoop overhead. Ducks also swim at Jinming Pool and on the Wuzhang. |
| Southern fields and the banks of the Bian | Water buffalo, common blue butterflies and glow-worms | A grazing buffalo lifts its head as you approach. Look for butterflies by day and glow-worms by the river after dark. |
| North bank near Zhou Bridge | Saddle horses, draft horses, donkeys and mules | In the freight caravan, a horse pulls a covered wagon, a donkey hauls a loaded cart and a mule follows. |

The animal map records **4,255 locations** across the city and countryside. A location may hold one cat or a whole flock of ducks. Nearby animals load as you approach. Time and weather matter too. Butterflies and swallows disappear at night, and glow-worms stay dark in a downpour.

## Seasons and weather

<table>
  <thead><tr><th colspan="3" align="center">①&nbsp;River&nbsp;fog&nbsp;at&nbsp;dawn &ensp; ②&nbsp;First&nbsp;snow&nbsp;by&nbsp;day &ensp; ③&nbsp;Drizzle&nbsp;at&nbsp;night</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/views/fog.webp" alt="Fog hides the far bank at dawn" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/views/winter.webp" alt="Snow falls over Zhou Bridge in winter" width="256" height="144" loading="lazy" /></td>
    <td align="center"><img src="docs/views/night.webp" alt="Lanterns reflect in the Bian River on a rainy night" width="256" height="144" loading="lazy" /></td>
  </tr></tbody>
</table>

In the morning fog, the buildings across the river are the first to disappear. Down by the water, the sounds of the street grow muffled. In winter, the canopy thins both on the bank and in its reflection. When rain falls, each ring on the water spreads at its own pace.

In free roam you can watch the seasons change without leaving the bridge. In Journey mode, the weather can change your plans. You start at noon, and an hour passes in five real minutes. The forecast (观象) shows the weather on the hour for the next six hours, along with the watchman’s expected post. Load an earlier save and the same rain will arrive on cue.

[Book 10 of *Dongjing meng hua lu*](https://zh.wikisource.org/wiki/東京夢華錄/卷十#十二月) describes winter gatherings where people sculpted snow lions and made snow lanterns. The game treats seasonal scenery and hourly weather independently. Snow can fall among autumn leaves. The forecast sequence and the watchman’s shifts are gameplay rules.

## Quests

### The medicine delivery

Just outside the south gate of the Imperial Academy, the Southern Dispensary (熟药惠民南局) stands on a cross street. Gu An (顾安), the clerk, has a sealed parcel of medicine on the counter. He asks you to put it directly into the hands of Zhou Heng (周衡), a watchman.

On a clear afternoon, Zhou Heng keeps watch at the Academy Well. If a downpour catches you on the way, you may reach the well to find only the wooden windlass. He has set out for the fire watchtower. The walk takes nine in-game minutes, so you may spot him on the street between posts.

<table>
  <thead><tr><th colspan="2" align="center">①&nbsp;The&nbsp;fire watchtower&nbsp;at&nbsp;dusk &ensp; ②&nbsp;A&nbsp;downpour&nbsp;on South&nbsp;Gate&nbsp;Street</th></tr></thead>
  <tbody><tr>
    <td align="center"><img src="docs/views/watchtower.webp" alt="Exterior wooden stairs lead up to the lookout at sunset" width="400" height="225" loading="lazy" /></td>
    <td align="center"><img src="docs/views/wetstreet.webp" alt="Shop lanterns reflect on the wet paving of South Gate Street at night" width="400" height="225" loading="lazy" /></td>
  </tr></tbody>
</table>

Each parcel bears a numbered seal. You can return it to the dispensary if you change your mind. The next parcel gets a new number. When Zhou Heng signs for the medicine, a receipt appears in your journal.

> You ordered the chicken. Somehow you’re the one making deliveries. Your fee? **20 copper coins.**

## Technology

<p align="center">
  <img src="docs/icons/rendering.svg" width="304" alt="Three.js · WebGPU · WebGL 2" />
  <img src="docs/icons/runtime.svg" width="318" alt="React Three Fiber · Rapier · Vite" />
</p>

Three.js renders Kaifeng using WebGPU or WebGL 2. Shaders written in Three.js Shading Language (TSL) draw the Bian River, boat wakes and rain ripples. The character controller runs in React Three Fiber and uses Rapier for acceleration and braking. Vite builds the game.

## Licensing

OpenKFC’s original code is licensed under the [MIT License](LICENSE). Art, fonts, third-party software and data have their own terms. See [notices and asset credits](NOTICES.md).
