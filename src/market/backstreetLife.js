import {Mesh,Vector3} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {academyWardLots} from '../capital/academyWardPlan.js'
import {bridgeBackstreetLots} from '../capital/bridgeBackstreetPlan.js'
import {mixedCourtLots,mixedPoint} from '../capital/mixedCourtPlan.js'
import {datum} from '../capital/relief.js'
import {addressKey,trades} from '../capital/trades.js'
import {eastTowLoad} from './eastTowLife.js'
import {onDuty} from './housework.js'

// All three plans use the same local +Z frontage. Keep the floor level
// at the *foundation*, including in the sloping streets east of the city.
// Only resolve the terrain when the player actually visits this address.
const bands=new Map()
const address=(x,z)=>16*2**32+addressKey(x,z)
function at(house,u,v,turn){
  const [x,z]=mixedPoint(house,u,v)
  const p={x,z,yaw:house.yaw+turn*Math.PI/2}
  if(Math.abs(v)<house.d/2)p.indoor=true
  return p
}
function post(house,row){
  const {x,z}=row.point??row,i=Math.floor(x/48)
  if(!bands.has(i))bands.set(i,[])
  bands.get(i).push({...row,house,x,z})
}

// The opening, not either person's feet, owns the exchange. The instructor
// and pupil share the same reach clock as the householder and their guest.
function pair(house,u,v,occupation,client,article){
  const point=at(house,u-.69,v,0)
  const guest=at(house,u+.69,v,2)
  if(article&&article!=='茶'){
    point.towLoad=eastTowLoad
    if(article==='绢')point.silk='silk'
    else if(article==='篮')point.silk='empty'
    else point.backstreet=article
  }
  post(house,{id:address(...mixedPoint(house,u,v)),point,guest,occupation,client,
    trade:article==='茶'?'茶坊':house.name})
}
function sill(house,wing,occupation,client,article){
  const u=wing*house.pitch
  pair(house,u,house.d/2+.84,occupation,client,article)
}
// Tools 0..3 use the stock clothes fork, bristle brush, shears and cane.
// Book and bowl use the two wrist targets of the cane stroke.
function tend(house,u,v,turn,occupation,tool,h,shift){
  const point=at(house,u,v,turn)
  const id=address(point.x+.72*Math.cos(point.yaw),point.z-.72*Math.sin(point.yaw))
  const work={id:typeof tool==='string'?3:tool,h,seed:id*10+shift,sign:1}
  if(typeof tool==='string')work.backstreet=tool
  post(house,{id,point,occupation,work})
}
// A narrow circuit on one side of the gate. Deliveries turn in place
// from world east to west, yielding away from the threshold on both banks.
function errand(house,wing,occupation,trade,load){
  const start=Math.max(2.14,house.pitch/2+.65)
  // Between the hall and copy room the plinths leave only 1.39 m,
  // including the extra ten centimetres of the outward horse dodge.
  const rear=house.use==='hall',v=rear?-house.d/2-.94:house.d/2+1.1
  const a=at(house,wing*start,v,0)
  const b=at(house,wing*(house.w/2-.38),v,0)
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2,id=address(x,z)
  const along=house.side%2?'z':'x',lo=Math.min(a[along],b[along]),hi=Math.max(a[along],b[along])
  const route=[along,lo,hi,along==='x'?z:x,rear?.12:load?.15:.2,1,load?.96:.85+.017*(id%13)]
  if(load){
    const delivery={pick:hi,drop:lo,z,stackZ:z,side:house.side===2?-1:1}
    if(load==='绢')delivery.silk='silk'
    else if(load!=='包')delivery.backstreet=load
    post(house,{id,x,z,route,delivery,occupation})
  }else{
    const target=mixedPoint(house,wing*(house.w/2-1.25),(rear?-1:1)*(house.d/2-.16))
    post(house,{id,x,z,route,occupation,pitches:[[...target,0,trades.indexOf(trade)]]})
  }
}

const home=use=>mixedCourtLots.find(l=>l.use===use)
sill(home('porter'),-1,'接帖门子','投帖来客','名帖')
sill(home('tea'),1,'奉茶家人','候见客','茶')
tend(home('hall'),-4.33,0,2,'拂屏家人',1,1.24,2)
tend(home('copy'),-1.26,1.32,1,'校书人','书卷',1.19,2)
tend(home('inner'),4.18,.36,0,'守藏书生','书卷',1.26,1)
sill(home('kitchen'),1,'蒸饼灶户','取饼邻人','蒸饼')
tend(home('kitchen'),-1.91,0,2,'调羹厨娘','汤碗',1.09,1)
sill(home('thread'),-1,'接样绣娘','送样人','绢')
tend(home('sew'),-2.32,.19,2,'裁衣人',2,1.23,2)
tend(home('family'),-2.32,0,2,'拂摇篮的家人',1,1.09,1)
sill(home('rent'),-1,'收租人','短赁房客','名帖')
tend(home('wash'),-1.51,0,2,'刷洗木盆的房客',1,1.04,4)
tend(home('dye'),2.21,0,0,'理染缸人',1,1.35,5)
tend(home('meal'),-2.14,1.59,1,'合灶分羹人','汤碗',1.09,1)
tend(home('single'),1.27,.12,0,'拂衣房客',1,1.34,4)
tend(home('bunk'),-2.33,.2,2,'挂衣铺伙',0,1.51,2)
tend(home('wicker'),-2.23,0,2,'编席人',3,1.29,4)
tend(home('mat'),-1.57,0,2,'扫榻席户',1,1.02,2)
tend(home('reed'),-3.27,.17,2,'挑帘篾工',0,1.53,6)
sill(home('mend'),-1,'收伞铺主','送伞人')
tend(home('paper'),-2.16,0,2,'剪伞纸人',2,1.17,2)
sill(home('water'),1,'歇棚茶主','送水脚夫','茶')
tend(home('lodger'),-2.33,1.76,1,'寄读书生','书卷',1.23,1)
pair(home('tutor'),-2.83,0,'家塾先生','问字学生','书卷')
errand(home('kitchen'),-1,'送面脚夫','蒸餅','包')
errand(home('thread'),1,'取衣邻妇','花絹')
errand(home('reed'),1,'买席客','竹器')
errand(home('hall'),-1,'引客家人','書畫')

const school=key=>academyWardLots.find(l=>l.key===key)
sill(school('brush'),-1,'束毫铺主','选笔生员')
sill(school('paper'),-1,'卖纸人','买纸书生','名帖')
sill(school('books'),-2,'经史书贾','访书生员','书卷')
sill(school('print'),1,'校刻书商','取印本的书生','书卷')
sill(school('loan'),-1,'掌籍人','借卷生员','书卷')
tend(school('print'),-3.32,-1.57,-1,'校版人','书卷',1.21,2)
tend(school('loan'),3.78,-1.12,-1,'抄录生员','书卷',1.17,2)
tend(school('gate'),-2.62,.17,2,'读榜生员','书卷',1.26,1)
pair(school('teach'),-2.76,-3.96,'授经先生','受业生员','书卷')
tend(school('teach'),-2.68,1.51,-1,'温书生员','书卷',1.2,2)
tend(school('span'),-2.19,-2.63,-1,'拂栏斋役',1,1.22,2)
pair(school('debate'),-2.45,2.73,'讲论博士','请益生员','书卷')
tend(school('reckon'),-3.4,-1.23,-1,'习算生员','书卷',1.18,2)
tend(school('strings'),-3.12,-1.23,-1,'看谱琴生','书卷',1.24,2)
tend(school('rest'),-2.72,1.45,1,'宿读生员','书卷',1.21,2)
pair(school('meal'),-3.66,2.11,'分饭斋长','就食生员','蒸饼')
tend(school('stove'),-3.6,1.61,1,'掌灶人','汤碗',1.17,1)
errand(school('gate'),1,'赴讲生员','書畫')
errand(school('books'),1,'送书脚夫','書畫','书卷')
errand(school('meal'),1,'送饭脚夫','蒸餅','蒸饼')

// Stall indices count from the middle door, so a five-bay shop may
// exchange goods at the inner sill while the outer bay stays open.
const shops={
  look:[-1,'望虹阁茶主','凭栏茶客','茶'],guest:[1,'客楼掌柜','投宿客','房牌'],
  plank:[-1,'寄履铺伙','取履客','房牌'],cool:[1,'凉水茶主','歇脚茶客','茶'],
  desk:[1,'赁房牙人','看房客','房牌'],tea:[-1,'分茶人','试茶客','茶'],
  stove:[-1,'煎水茶工','候茶客','茶'],whisk:[1,'茶筅铺主','选筅茶客'],
  music:[2,'弦歌阁主人','听曲客','茶'],board:[-1,'棋具商','购子棋客'],
  haul:[1,'接鲜行头','报数船工','鲜鱼盘'],live:[1,'活鱼行主','鱼贩','鲜鱼盘'],
  cut:[-1,'鲙案店主','尝鲜食客','鲜鱼盘'],cure:[-1,'糟鱼坊主','取糟鱼客','鲜鱼盘'],
  salt:[1,'盐渍铺主','收鲞鱼商','鲜鱼盘'],count:[-2,'报鲜牙人','问价鱼贩','名帖'],
  tray:[-1,'分鱼盘商','领盘脚夫','鲜鱼盘'],roe:[-1,'鱼饼店主','买饼食客','蒸饼'],
  eel:[-1,'鳝笼行主','领笼渔户','篮'],baitbox:[1,'分饵人','备饵渔户'],
  fry:[1,'鱼苗行主','取苗渔户','篮'],shave:[-1,'制漂人','买漂渔人'],
  broil:[1,'炙鱼店主','食鱼客','鲜鱼盘'],knife:[-1,'剖鲜人','选鲜食客','鲜鱼盘'],
  snack:[1,'送茶果子商','看棋茶客','蒸饼'],bait:[-1,'卖饵人','钓客'],
  float:[1,'售漂人','买漂钓客'],rod:[-1,'钓竿行主','挑竿渔人'],
  hook:[-1,'钩针铺主','挑钩渔人'],hoop:[-1,'桶箍铺主','换箍渔户'],
  lid:[1,'售盖桶匠','配盖客'],basket:[-1,'提篮行主','买篮鱼贩','篮'],
  porter:[1,'短担行头','领担脚夫','篮'],leaves:[-1,'包鲜人','携鲜客','鲜鱼盘'],
  rice:[1,'蒸饭店主','食饭脚夫','蒸饼'],cake:[-1,'莲糕铺主','买糕茶客','蒸饼'],
  lotus:[-1,'藕粉商','买粉客'],store:[1,'莲房阁掌柜','取货糕商','篮'],
  revive:[1,'醒酒汤主','候汤客','茶'],lamp:[-1,'夜渡灯商','买灯船户'],
  shade:[1,'灯罩铺主','选灯客'],wick:[-1,'灯芯铺主','换芯更夫'],
  night:[-1,'值夜掌柜','晚渡旅客','房牌'],cutlery:[-1,'鲙刀铺主','挑刀鱼贩'],
  block:[-2,'砧板行主','选板厨子']
}
const craft={
  quilt:[-1,'晾被铺伙',0,1.52,6],bath:[-1,'刷浴桶人',1,1,2],
  mill:[-1,'扫碾茶工',1,1.05,2],bench:[-1,'拂座茶工',1,.98,2],
  tiles:[-1,'收盏茶工',1,1.14,2],smoke:[-1,'挑挂熏鱼人',0,1.48,4],
  rack:[-1,'翻鲞人',0,1.53,6],trap:[-1,'编篓人',3,1.2,4],
  cage:[-1,'洗鳝缸人',1,1.1,5],mat:[-1,'铺席店伙',1,1,1],
  pine:[1,'理被店伙',0,1.41,2],split:[-1,'劈篾匠',3,1.16,5],
  staves:[-1,'修桶匠',3,1.14,5],scald:[1,'洗桶伙计',1,1.03,4],
  rest:[-1,'扫铺店伙',1,.97,2],oil:[-1,'拭油瓮人',1,1.09,2],
  hone:[-1,'磨刀伙计',1,1.08,5],haul:[1,'刷鱼桶人',1,1.03,3],
  live:[-1,'换水鱼工',1,1.07,3],guest:[-1,'点房铺伙','书卷',1.22,1],
  rice:[-1,'舀汤厨子','汤碗',1.12,1],cool:[-1,'分水茶工','汤碗',1.17,2],
  tea:[-1,'调茶人','汤碗',1.13,2]
}
const trips={
  haul:[-1,'卸鲜脚夫','米行','鲜鱼盘'],count:[1,'过秤脚夫','米行','鲜鱼盘'],
  live:[-1,'抬鱼脚夫','米行','鲜鱼盘'],rack:[1,'送鲞脚夫','米行','鲜鱼盘'],
  staves:[1,'送桶脚夫','竹器','包'],porter:[-1,'接担脚夫','竹器','包'],
  guest:[-1,'送衾脚夫','客店','绢'],night:[1,'投宿行客','客店'],
  bench:[1,'候曲茶客','茶坊'],look:[1,'登阁游人','茶坊'],
  rod:[1,'选竿钓客','竹器'],lamp:[1,'候渡行客','客店'],
  store:[-1,'看货糕商','花果'],music:[-1,'听曲茶客','茶坊']
}
for(const l of bridgeBackstreetLots){
  if(shops[l.use])sill(l,...shops[l.use])
  // At the pavilion the old Rainbow Ward fills the worker slots.
  // Keep the tea exchange there and staff the urn in the north court.
  if(craft[l.use]&&!(l.site==='pavilion'&&l.use==='cool')){
    const [wing,role,tool,h,shift]=craft[l.use]
    const reach=l.use==='cage'?3.19:tool===0?3.6:typeof tool==='string'?3.15:3.42
    tend(l,wing*(l.w/2-reach),.08,wing<0?2:0,role,tool,h,shift)
  }
  if(trips[l.use])errand(l,...trips[l.use])
}

const morning=new Set(['kitchen','meal','water','stove','haul','live','count','porter','basket','tray','salt','rice','cut'])
const evening=new Set(['guest','night','desk','plank','tea','music','look','lamp','wick','revive','meal','rice','broil','rent','water'])
const cold=new Set(['wash','dye','fry','baitbox','cage','cool','leaves','lotus'])
function open(row,time,wet,season){
  const {house:{use},point,work,delivery,route}=row
  if(wet>.2&&!point?.indoor)return false
  if(season==='winter'&&cold.has(use))return false
  if(work)return onDuty(work,time,wet)
  if(time===0)return morning.has(use)&&(!route||!!delivery)
  if(time===2)return evening.has(use)||season==='summer'&&(use==='cool'||use==='leaves')||
    season==='autumn'&&(use==='lotus'||use==='store'||use==='cake')
  return true
}

export function backstreetLife(p,low,time,wet,season='autumn'){
  const rows=[],range=low?24:39
  if(time===3||wet>=.7)return rows
  for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++){
    const local=bands.get(i)
    if(!local)continue
    for(const row of local){
      const d=(p.x-row.x)**2+(p.z-row.z)**2
      if(d>range*range||!open(row,time,wet,season))continue
      if(row.point?.indoor&&row.point.floorY===undefined){
        const h=row.house
        row.point.floorY=datum(h.x,h.z)+h.deck[0]
        if(row.guest)row.guest.floorY=row.point.floorY
      }
      rows.push({...row,r:Math.sqrt(d)})
    }
  }
  return rows.sort((a,b)=>a.r-b.r||a.id-b.id)
}

const shapes=new Map()
function shape(key,wood){
  if(shapes.has(key))return shapes.get(key)
  const m=meshWriter({wood}),paper=0xe6cf98,ink=0x322e29,red=0xaa4327,oak=0x693e23,cane=0xc69253
  if(key==='书卷'||key==='名帖'){
    const book=key==='书卷',w=book?.207:.176
    for(const s of [-1,1]){
      const z=s*w/2
      m.box(0,0,z,.289,.02,w-.002,book?0x334965:red)
      m.box(0,.017,z,.278,.017,w-.011,paper)
      for(let j=-2;j<=2;j++)for(let k=0;k<3;k++)
        m.box(.069*(k-1),.027,z+.029*j,.039+.006*((k+j+3)%3),.004,.007,ink)
    }
    m.box(0,.011,0,.292,.03,.009,oak)
    m.box(-.09,.029,.084,.042,.005,.04,red)
  }else if(key==='房牌'){
    for(let j=-1;j<=1;j++){
      const z=.127*j
      m.box(0,0,z,.26,.038,.109,cane)
      for(let k=0;k<j+2;k++)m.box(.05-k*.033,.02,z,.012,.006,.067,ink)
      m.box(-.087,.021,z,.041,.008,.041,red)
    }
    m.box(-.101,-.02,0,.037,.04,.434,oak)
  }else if(key==='汤碗'){
    m.lathe(0,0,0,[[0,-.071],[.069,-.071],[.123,.012],[.12,.023],[.11,.018],[.092,-.016],[0,-.016]],0x74a196,'wood',16)
    m.lathe(0,0,0,[[.11,.009],[0,.009]],0xb36a2d,'wood',16)
  }else if(key==='木匙'){
    m.box(.047,0,0,.21,.014,.017,oak)
    m.lathe(.168,0,0,[[0,-.019],[.041,0],[.038,.007],[0,-.011]],cane,'wood',10)
  }else{
    m.box(0,-.035,0,.32,.032,.433,cane)
    for(const s of [-1,1]){
      m.box(0,0,.212*s,.331,.065,.014,oak)
      m.box(s*.16,0,0,.014,.065,.425,oak)
    }
    if(key==='鲜鱼盘'){
      for(const s of [-1,1]){
        const x=s*.072
        for(const side of [-1,1]){
          const ends=(z,w,h)=>[[x,h,s*z],[x+side*w,0,s*z]]
          for(const [a,b,w,d,h,k] of [[-.18,-.11,0,.049,.014,.06],[-.11,.081,.049,.037,.06,.044],
            [.081,.131,.037,.011,.044,.019],[.131,.19,.011,.05,.019,.01]]){
            const [u,v]=ends(a,w,h),[r,t]=ends(b,d,k)
            m.quad('wood',side===s?0x688281:0xc2ccc0,...(side===s?[u,r,t,v]:[u,v,t,r]))
          }
        }
        m.box(x,.059,-.111*s,.018,.009,.018,ink)
      }
    }else{
      for(const x of [-.071,.071])for(const z of [-.126,0,.126])
        m.lathe(x,-.018,z,[[.046,0],[.063,.033],[.052,.066],[.022,.078],[0,.078]],paper,'wood',10)
    }
  }
  const g=m.finish(key).children[0].geometry
  shapes.set(key,g)
  return g
}

// Run after silkTools and herbTools. Never overwrite the stock geometry,
// which may have been re-fitted by either of them on this very tick.
const dressed=new WeakMap(),tip=new Vector3(),axis=new Vector3(1,0,0)
export function backstreetTools(root,job){
  const key=job.work?.backstreet??job.point?.backstreet??job.delivery?.backstreet
  let state=dressed.get(root)
  if(!key&&!state)return
  const slot=key&&root.children.find(o=>o.visible&&o.userData.handheld)
  if(state&&state.key===key&&!slot)return
  if(state&&(state.key!==key||state.slot!==slot)){
    const {slot,stock,mesh,spoon}=state
    // herbTools also hides the stock when it takes over this exact grip.
    if(!slot.visible||!(job.work?.herb||job.delivery?.herb||job.point?.herb))stock.visible=true
    slot.remove(mesh)
    if(spoon)slot.remove(spoon)
    dressed.delete(root)
    state=null
  }
  if(!slot)return
  if(!state){
    const stock=slot.children[0]
    const fit=name=>{
      const mesh=new Mesh(shape(name,stock.material),stock.material)
      mesh.userData.handheld=mesh.receiveShadow=true
      mesh.name=name
      slot.add(mesh)
      return mesh
    }
    stock.visible=false
    state={key,slot,stock,mesh:fit(key)}
    if(job.work)state.left=root.getObjectByName('L_Hand')
    if(key==='汤碗')state.spoon=fit('木匙')
    dressed.set(root,state)
  }
  const {mesh,left,spoon}=state
  if(!left)return
  // workPose places the tool 63 mm ahead of the gripping wrist. Tilt
  // the reading copy towards the face, but keep the soup surface level.
  slot.worldToLocal(left.getWorldPosition(tip))
  mesh.quaternion.copy(slot.quaternion).invert()
  if(!spoon){
    mesh.position.set(-.063,0,0).lerp(tip,.5)
    mesh.rotateZ(.43)
  }else{
    mesh.position.set(.053,.003,.046).applyQuaternion(mesh.quaternion).add(tip)
    spoon.position.set(-.063,0,0)
    tip.subVectors(mesh.position,spoon.position).applyQuaternion(slot.quaternion)
    tip.y+=.032
    spoon.quaternion.setFromUnitVectors(axis,tip.applyQuaternion(mesh.quaternion).normalize())
  }
}
