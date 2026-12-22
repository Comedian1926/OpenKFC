import {southPassageLots} from './southPassagePlan.js'
import {sutraCourtsLots} from './sutraCourtsPlan.js'
import {stoneCourtsLots} from './stoneCourtsPlan.js'
import {westResidencesLots} from './westResidencesPlan.js'
import {pagodaQuarterLots} from './pagodaQuarterPlan.js'
import {wineAvenueLots} from './wineAvenuePlan.js'
import {printWardLots} from './printWardPlan.js'
import {brocadeHomesLots} from './brocadeHomesPlan.js'
import {bambooWardLots} from './bambooWardPlan.js'
import {caiQuartersLots} from './caiQuartersPlan.js'
import {banquetWardLots} from './banquetWardPlan.js'
import {datum} from './relief.js'
import {facing,overlaps,extents} from './bearing.js'

// Only registered commercial ranges. Resolve the final shop name, since
// "tea", "lamp", "silk" etc. denote different businesses on each street.
const streets=[southPassageLots,sutraCourtsLots,stoneCourtsLots,westResidencesLots,
  pagodaQuarterLots,wineAvenueLots,printWardLots,brocadeHomesLots,bambooWardLots,
  caiQuartersLots,banquetWardLots]
const trades=new Map()
for(const [large,small,names] of [
  ['silk','spool','锦帛门楼 缠绢作 彩绦穿铺 结扣小廊 絮被铺 束带廊 彩衣楼 裘衣店 换袍门楼 冠带铺 挂红铺 绢肆上宅 布商小阁 彩帛引廊 裱绢廊 帙带铺 裁幡廊 绷绣西廊 秋菊绫院 朝霞双面绣堂 收帕廊 彩绳穿堂 束幡廊'],
  ['spool','silk','绣线铺 补袍舍 收线过厅 绳绦穿铺 络丝作 络丝小楼 缠线房 浸丝棚 梭匠穿铺 补缀棚 春水机房 补衾房 缉被作'],
  ['coil','spool','绳担过廊 捻索房 绾索作 扎包袱作 理麻棚 绳铺 络头铺 捆脚棚 缚菜铺'],
  ['block','brush','梨木选板棚 双窗刻版房 长案校样廊 刷印院 过院版库 刊版楼 拓碑作 碑样拓室 悬拓棚 印记店 朱印铺 转角押契铺'],
  ['brush','block','研墨井屋 代书铺 写券行 代书赁舍 写席单铺 香会筹铺 检券轩'],
  ['folio','brush','折页舍 裁纸铺 蝴蝶装作院 经匣小屋 收帖楼 裹书铺 凉纸长廊 传帖穿廊 缀帙小阁 七间曝经长屋 抄纸水作 曝纸廊 裁笺室 洒金笺铺'],
  ['scroll','brush','托裱楼 装裱斋 书画铺 展画阁'],
  ['fan','silk','画扇房 彩扇铺 绢扇行 扇样偏厅'],
  ['parasol','knot','凉笠铺 伞行过间 寄伞廊'],
  ['shoe','spool','纳底作 客履行 换履棚'],
  ['comb','knot','梳篦肆 理发间'],
  ['gourd','pouch','香药长行 合香肆 香料栈 香盒行楼 佩香楼 檀屑筛房'],
  ['wine','flask','醅酒棚 街口温酒楼'],
  ['flask','bowl','清凉饮店 凉水铺 提壶摊 醒酒穿堂 汤茶歇脚楼 供茶轩 茶寮 看月茶楼 行茶穿廊 听弦茶阁 转巷茶肆 歇担茶棚 点茶房 团茶楼 迎客茶棚 候渡香茶亭 春菜茶楼 煎茶小舍 点灯茶肆'],
  ['jar','flask','香油过作 存酒间 封缸间 洗瓮棚 酱菜瓮房 酱瓮行 榨油坊 腌藏库 添油间 糟菜瓮房 灯油行'],
  ['skewer','bowl','炙肉肆'],
  ['lute','lute','琵琶行'],
  ['bowl','steam','砂锅行 盏盘铺 青瓷过厅 热羹店 分汤铺 脚夫食舍 留饭楼 焙食灶 投宿食楼 汤饼案 送盘棚 煎炒灶房 鱼脍楼 传菜廊 分羹阁 涤盏坊 粥饭房 汤面摊屋 长案食廊 笋羹灶屋 菜饭穿堂'],
  ['steam','bowl','甑饭铺 炊饼舍 蒸作 炊饭间 笼饼灶 素饼灶 蒸笼廊 荷叶糕铺'],
  ['fruit','basket','鲜桃肆 梅子铺 梨脯作 果盘肆 花果夹门 果子铺 糖渍果子亭'],
  ['basket','coil','编筐作 行笥铺 刮篾间 竹罩作 修筐作 换筐小过棚 破竹棚 编篓间 收篓廊'],
  ['root','basket','冬瓜行 水芹摊屋 带泥萝卜行 菜蔬肆 豆种房'],
  ['balance','tag','短秤行 过秤门楼 行会议价楼 交引堂 客商交引楼 典物夹楼 合券行楼 交引总阁 过货计筹房 过秤行 转运行 过秤穿廊 记担钱铺 菜引账房 栈门账房'],
  ['pouch','tag','行包穿铺 收行李穿楼 寄物库楼 寄箱间 赁担铺 寄装票楼 收囊过楼 寄物栈房 交担夹门 寄箱舍 折角寄囊店 寄囊所 寄物阁 歇担铺 寄包过楼 寄箧房 宿货楼'],
  ['bell','knot','卖铜铃行 扎灯架 绢灯作 捻芯作 烛坊 剪烛铺 缀灯笼作 灯草作'],
  ['wheel','coil','车行会楼 缀辐小馆 辋木间']
])for(const name of names.split(' '))trades.set(name,[large,small])

// nightFront already puts two complete flags on these houses. Stage
// valances, projecting terraces, and displayed damask also keep their run.
const flagged=new Set(['moon','red','gateway','high','feast','drink','brew','cellar','inn','tea','soup','tall'])
function select(l){
  if(l.id.startsWith('wine-avenue/')&&flagged.has(l.use))return 'flag'
  if(l.balcony||l.link||['cloth','rolls','gate'].includes(l.work))return 'fitted'
  if(l.id.startsWith('cai-quarters/')&&['store','sprout','dry','leaf','jar','gate'].includes(l.use))return 'blind'
  return trades.get(l.name.split('·').at(-1))??'other'
}

// Index just the small neighbourhoods needed for the proposed mounts.
// Heights in solid are relative to the sampled ground, including shift.
function nearby(solid,sites){
  const cells=new Map(),key=(i,j)=>i+2048*j
  for(const {x,z} of sites)cells.set(key(Math.floor(x/16),Math.floor(z/16)),[])
  for(const o of solid){
    if(o.h<2&&!o.shift)continue
    const [w,d]=o.axis?extents(o.w,o.d,o.axis):[o.w,o.d]
    for(let i=Math.floor((o.x-w-12)/16);i<=Math.floor((o.x+w+12)/16);i++)
      for(let j=Math.floor((o.z-d-12)/16);j<=Math.floor((o.z+d+12)/16);j++)
        cells.get(key(i,j))?.push(o)
  }
  return l=>cells.get(key(Math.floor(l.x/16),Math.floor(l.z/16)))
}

function seed(id){
  let n=17
  for(const c of id)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0
  return n
}

// Only the two OUTSIDE posts, never jambs or the lane. C in the printing
// and banquet ranges has a hanging curtain. Keep its whole span clear by
// turning the samples end-on along the post, outside the curtain rail.
function candidate(l,hand,trade,n){
  const i=hand>0?0:l.front.length-1,k=l.front[i]
  // The flat paired lutes are turned edge-on, wholly within the width
  // of the corner post even where both adjoining bays are lattice.
  const music=trade[0]==='lute'&&k==='L'
  if((!music&&!'ORSBC'.includes(k))||l.front.length<2)return
  const west=l.id.startsWith('west-residences/')||l.id.startsWith('bamboo-ward/')
  if(west&&l.stair)return // low secondary tiled eyebrow and its struts
  if(l.id.startsWith('bamboo-ward/')&&i===0&&['split','weave','shade','basket','poles'].includes(l.use))return
  const narrow=music||k==='C'&&(!!l.grid||l.id.startsWith('wine-avenue/')||
    l.id.startsWith('cai-quarters/')&&!l.freight)
  const [c,s]=facing(l),u=-hand*l.w/2,v=l.d/2
  const x=l.x+c*u+s*v,z=l.z-s*u+c*v,base=datum(l.x,l.z)
  // Under a plain loft the arm steps up only beyond the fascia. Under
  // a bracket or a continuous rain skirt it must remain entirely level.
  const deck=l.deck[1],rise=deck&&!l.formal&&!west&&deck<3.6?.31:0
  // The lighter single-storey corbel ends 0.60 m below the eave.
  const gap=l.h<3.74&&!l.grid&&!west?.70:.74
  const seat=Math.min(l.h-gap,deck?deck-.49:3.72)
  const y=base+seat+rise,scale=Math.min(1.19,(y-base-2.79)/.52,.99+(n%5)*.047)
  if(scale<.4)return
  const form=narrow?'end':n%3===0?'triple':'pair'
  const width=narrow?.22:form==='triple'?.84:.58
  const out=narrow?1.27:1.25
  const at=(a,b)=>({x:x+c*a+s*b,z:z-s*a+c*b})
  const box=(a,b,w,d,min,h)=>({...at(a,b),w:c?w:d,d:c?d:w,min,h})
  // Keep the mortise separate from the full sweep of the suspended goods.
  // The rear face of the thinnest crosspiece is at .0875, in front
  // of the wine avenue side wall's .08 end allowance.
  const bounds=[box(0,.228,.062,.141,base+seat-.106,base+seat+.047),
    box(hand*(width-.26)/2,(out+.36)/2,(width+.26)/2,(out-.36)/2,Math.min(base+seat-.043,y-.52*scale),y+.053)]
  if(rise)bounds.push(box(0,.5,.06,.17,base+seat-.04,y+.05))
  return {id:l.id,name:l.name,hand,trade,form,scale,rise,x,y,z,yaw:l.yaw,bounds,base,
    variant:n%5,bay:k,reach:out}
}

function obstruction(row,contacts,placed){
  const {id,bounds,base,x,z}=row
  let post=false
  for(const o of contacts){
    if(o.owner===id&&Math.abs(o.x-x)<.01&&Math.abs(o.z-z)<.01&&
       o.w<=.23&&o.d<=.23&&o.h>2.9&&!(o.min>0)){
      post=true
      continue
    }
    for(const b of bounds){
      if(!overlaps(b,o))continue
      const y=datum(o.x,o.z)+(o.shift??0)
      if(y+o.h>b.min-.025&&y+(o.min??0)<b.h+.025)return 'solid'
    }
  }
  if(!post)return 'post'
  const b=bounds[1]
  for(const a of placed)if(overlaps(a,b))return 'neighbour'
  for(const i of [-1,1])for(const j of [-1,1])
    if(datum(b.x+i*b.w,b.z+j*b.d)>base+.12)return 'slope'
}

export function shopEmblemsPlan(solid){
  const rows=[],skipped={},sites=[],placed=[]
  const skip=reason=>{skipped[reason]=(skipped[reason]??0)+1}
  for(const lots of streets)for(const l of lots){
    const trade=select(l)
    if(typeof trade==='string')skip(trade)
    else sites.push(l)
  }
  const query=nearby(solid,sites)
  for(const l of sites){
    const n=seed(l.id),first=n&1?1:-1,contacts=query(l)
    let reason='bay'
    for(const hand of [first,-first]){
      const row=candidate(l,hand,select(l),n)
      if(!row)continue
      reason=obstruction(row,contacts,placed)
      if(reason)continue
      rows.push(row)
      placed.push(row.bounds[1])
      break
    }
    if(reason)skip(reason)
  }
  return {rows,skipped,candidates:sites.length}
}
