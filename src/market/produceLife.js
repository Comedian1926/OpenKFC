import {facing,yawOf} from '../capital/bearing.js'
import {produceWards} from '../capital/produceWardPlan.js'
import {addressKey,trades} from '../capital/trades.js'
import {onDuty} from './housework.js'

// Local X follows the sill. Only the negative wing of an enclosed shop
// has a serving hatch. The vendor and buyer stand along it, not across
// the 1.48 m lane. Neither can stand on the raised shop or stair landings.
const counters={
  scale:[-2.94,'糧斛','秤铺牙人','过秤菜商'],
  beans:[-1.85,'米行','豆肆掌柜','量豆客'],
  pickle:[-2.12,'酱菜铺','酱菜铺主','买酱客'],
  broth:[-1.95,'湯餅','汤铺掌柜','喝汤脚夫'],
  greens:[2,'菜行','菜贩','采买厨娘'],
  melon:[1.88,'果子行','瓜贩','挑瓜客']
}
const tasks={
  greens:[-1.98,'剪菜人',2,1.14],
  melon:[-1.78,'扎果箩人',3,1.04],
  beans:[-1.58,'刷斗伙计',1,1.06],
  granary:[2.73,'扎箩脚夫',3,1.02],
  mat:[-1.88,'编席匠',3,.98],
  range:[-2.2,'灶户',1,.94],
  school:[-2.74,'学舍杂役',1,.93],
  bunk:[1.58,'修担脚夫',3,1.08]
}
const freight={
  scale:'交货脚夫',beans:'送豆货郎',broth:'送柴脚夫',pickle:'运瓮脚夫',
  greens:'挑菜脚夫',melon:'贩瓜货郎',granary:'运粟脚夫',mat:'送席货郎',
  school:'送书伙计',range:'挑水脚夫',bunk:'歇脚货郎'
}
const address=(x,z)=>10*2**32+addressKey(x,z)
const cells=new Map()
const key=(x,z)=>Math.floor(x/48)*1024+Math.floor(z/48)
function post(row){
  const {x,z}=row.point??row,k=key(x,z)
  if(!cells.has(k))cells.set(k,[])
  cells.get(k).push({...row,x,z})
}

function station(house,sell,wing){
  const {x,z,d,use}=house,[c,s]=facing(house),yaw=yawOf(house)
  const at=(u,v,angle)=>({x:x+c*u+s*v,z:z-s*u+c*v,yaw:yaw+angle})
  const id=address(x,z)
  if(sell){
    const [bay,trade,occupation,client]=counters[use]
    const u=bay*wing
    const point=at(u-.60,d/2+.715,-.04),guest=at(u+.60,d/2+.76,Math.PI-.04)
    return {id,house,trade,occupation,client,point,guest}
  }
  const [bay,occupation,tool,h]=tasks[use]
  // Work obliquely along the flush grain-store wall. A straight stroke
  // would drive the end of the cane through the timber.
  const tilt=use==='granary'?1:use==='beans'||use==='bunk'?.7:0
  const point=at(bay*wing,d/2+.73,Math.PI/2-Math.sign(bay*wing)*tilt)
  return {id,house,occupation,point,work:{id:tool,h,seed:id*10+id%9,sign:1}}
}

// Surveyed legs of the approach, counted outward from the spine. The
// first leg includes the little jog between the spine and street. Only
// four open-sided lanes have room to walk opposite the counters (leg 0).
const reaches=[
  [-3,1,'青筐 荷担 双井 枣花 菜担 双担 西芹 缸沿 木勺 马齿 白藤'],
  [-3,-1,'南秤 春韭 青梅 独轮 苦菜 菜根 三间 青石'],
  [-2,1,'葵楼 柳渡 蒜头 卖姜 酸枣 钟鼓 书声 莲藕 旧秤 白露 青仓 茶饭 果担 箩筐 花生 青萝 柴门 向阳 落叶 抱瓜'],
  [-2,-1,'西瓜 萝卜 蒲席 账房 百菜 豆坡 鸡头 桔梗'],
  [2,1,'南秤 卖姜 萝卜 草绳 青梅 斗斛 莲藕 香椿 盐瓮 纸窗 石碾 柳条 斜阳 青皮 草鞋 黍米 青蒜 松子'],
  [2,-1,'柳渡 春韭 钟鼓 菱角 细雨 藤筐'],
  [3,1,'双井 蒜头 西瓜 蒲席 竹篾 荠菜'],
  [3,-1,'青筐 槐阴 豆豉 竹枕 米糠 收箩'],
  [4,1,'荷担 布衣'],[4,-1,'豌豆'],
  [0,1,'一钱 黄豆'],[0,-1,'葛衣 桃子']
].map(([leg,side,names])=>[leg,side,names.split(' ')])
const starts={蒜头:4.4,青梅:3.2,葛衣:5,一钱:2.8,黄豆:4.3}
function errand(ward,name,leg,side,posts){
  const [a,b,c,d]=leg<0?[...ward.first.at(leg),...ward.first.at(leg-1)]:
    leg>0?[...ward.last[leg-1],...ward.last[leg]]:ward.paths.at(-1)
  const len=Math.hypot(c-a,d-b),u=(c-a)/len,v=(d-b)/len
  const start=(leg>=0&&starts[name])||1.7,end=Math.min(len-2.25,start+15)
  const mid=(start+end)/2,half=(end-start)/2
  const x=a+u*mid-v*side*1.52,z=b+v*mid+u*side*1.52,id=address(x,z)
  const route=['x',x-half,x+half,z,.3,1,.88+id%13*.019,{x,z,axis:[u,v],bearing:Math.atan2(v,u)}]
  let nearest,best=Infinity
  for(const job of posts){
    const p=job.point
    const dist=(p.x-x)**2+(p.z-z)**2
    if(dist<best){best=dist;nearest=job}
  }
  const {house,trade,point}=nearest
  const row={id,x,z,route,house,occupation:freight[house.use]}
  if(!leg&&trade){
    row.pitches=[[point.x,point.z,0,trades.indexOf(trade)]]
  }
  post(row)
}

// Staff fixed hatches before choosing which end of a double display to
// use. Keep the allocator's 2.4 m clearance even across opposite banks,
// so stepping through the middle does not swap one vendor for the other.
const both=new Set(['greens','melon','granary','range','school'])
const priority=({use})=>use==='scale'?0:both.has(use)?2:counters[use]?1:3
for(const ward of produceWards){
  const posts=[],occupied=[]
  const busy=ward.through||ward.lots.some(l=>l.use==='scale')
  for(const lot of ward.lots.slice().sort((a,b)=>priority(a)-priority(b))){
    const {use,x,z}=lot,id=address(x,z)
    if(!tasks[use]&&!counters[use])continue
    if(use==='bunk'&&(!busy||id%3))continue
    const sell=counters[use]&&(!tasks[use]||busy||id%3!==0)
    for(const wing of both.has(use)?(id%2?[-1,1]:[1,-1]):[1]){
      const row=station(lot,sell,wing)
      const feet=sell?[row.point,row.guest]:[row.point]
      if(feet.some(p=>occupied.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<2.4)))continue
      occupied.push(...feet)
      posts.push(row)
      post(row)
      break
    }
  }
  const name=ward.name.slice(0,-1)
  for(const [leg,side,names] of reaches)if(names.includes(name))errand(ward,name,leg,side,posts)
}

function open(row,time,wet,season){
  const {use}=row.house
  const peak=use==='greens'&&season==='spring'||use==='melon'&&season==='summer'||
    use==='granary'&&season==='autumn'||use==='pickle'&&season==='winter'
  if(row.route){
    if(wet>.2||use==='melon'&&season==='winter')return false
    if(time===0)return peak||!['school','melon','mat','pickle'].includes(use)
    if(time===2)return peak||use==='bunk'||use==='broth'||use==='scale'
    return true
  }
  if(row.work){
    if(wet>.2&&use!=='range'||use==='melon'&&season==='winter')return false
    if(time===2&&!peak&&use!=='range'&&use!=='bunk')return false
    return onDuty(row.work,time,wet)
  }
  if(wet>.2&&(use==='greens'||use==='melon'))return false
  if(time===0)return peak||use!=='melon'&&use!=='pickle'
  if(time===2)return use==='broth'||use==='pickle'&&peak
  return use!=='melon'||season!=='winter'
}

export function produceLife(p,low,time,wet,season='autumn'){
  const rows=[],range=low?24:39
  if(time===3||wet>=.7)return rows
  for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++)
    for(let j=Math.floor((p.z-range)/48);j<=Math.floor((p.z+range)/48);j++){
      const local=cells.get(i*1024+j)
      if(!local)continue
      for(const row of local){
        const d=(row.x-p.x)**2+(row.z-p.z)**2
        if(d<=range*range&&open(row,time,wet,season))rows.push({...row,r:Math.sqrt(d)})
      }
    }
  return rows
}
