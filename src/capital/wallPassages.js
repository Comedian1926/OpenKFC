import {patrols,lane} from './patrolPlan.js'
import {horseRamps,parapetWalk} from './barbicanPlan.js'
import {cornerWalk,cornerWatches} from './cornerPlan.js'
import {gateBridges,moatHalf} from './moatPlan.js'
import {gateReturns,gateReturnWalk} from './gateReturnsPlan.js'
import {towGates} from './towGatePlan.js'
import {sluices,sluiceCircuit} from './sluicePlan.js'

// Positions stay on the surveyed centre lines. Look ahead on long straights,
// then let the guide turn independently of the feet at landings and stops.
const view=(at,look,pitch,wait=1.45)=>[...at,...look,pitch,0,wait]
const dist=([x,z],[a,b])=>Math.hypot(x-a,z-b)
function passage(key,name,budget,...legs){
  const marks=[]
  for(const p of legs.flat()){
    const prev=marks.at(-1)
    if(prev&&dist(prev,p)<.01){
      if(p.length>2)marks[marks.length-1]=p
      continue
    }
    if(prev){
      const n=Math.ceil(dist(prev,p)/29)
      for(let j=1;j<n;j++)marks.push([prev[0]+(p[0]-prev[0])*j/n,prev[1]+(p[1]-prev[1])*j/n])
    }
    marks.push(p)
  }
  const path=marks.map((p,i)=>{
    if(p.length>2)return p
    const [x,z]=p,[a,b]=marks[i+1]??marks[i-1],k=(marks[i+1]?8:-8)/dist(p,[a,b])
    return [x,z,x+(a-x)*k,z+(b-z)*k,.045]
  })
  return {id:'wall-passage/'+key,name,district:'城垣与濠岸',budget,path}
}

function gate(ring,name){
  const side=patrols[ring].find(s=>s.portals.some(p=>p.name===name))
  const portal=side.portals.find(p=>p.name===name)
  const deck=side.decks.find(d=>d.piers.some(p=>p.k===portal.k))
  const point=(a,b)=>side.point(portal.k+a,b)
  return {side,deck,point,...portal}
}
const outer=name=>gate(0,name),inner=name=>gate(1,name)

// Only the first lodge of a combined deck has an opening in the back
// handrail. Some gatehouses therefore have to be visited from the road.
function stairs({side,deck},room=false){
  const {left,link:{k,kind,r}}=deck,at=(a,b)=>side.point(k+a,b)
  const post=kind==='post',water=kind==='water',large=kind==='gate'&&r>14
  const start=(post?4.5:large?10.5:water?r-4.3:6.5)+2.42
  const turn=start+Math.ceil((post?10.42:9)/.41)*.286+.99
  const foot=start-1.25
  const path=[at(foot,water?10.23:11.44),at(foot,7.93),at(turn,7.93),at(turn,6.01),
    at(foot,6.01),at(0,6.01)]
  if(room){
    const aisle=[at(0,2.28)]
    if(large)aisle.push(at(0,-.12),at(-3.89,-.12),at(-3.89,-1.973),at(3.89,-1.973),at(3.89,.42))
    const desk=post?[-2.7,-1.38]:large?[-6.28,-.39]:[water?-2.45:-2.98,-.53]
    path.push(...aisle,view(at(.35,.58),at(...desk),-.18),...aisle.toReversed(),
      view(at(0,6.01),at(0,water?18:24),-.08))
  }
  return [...path,side.point(left,6.01),side.point(left,lane)]
}
function ramp({name}){
  const {point,foot,turn,lane:up}=horseRamps.find(r=>r.name===name)
  return [point(foot-6,up),view(point(foot-1,up),point(turn,up),.19,.9),
    point(foot+23,up),view(point(turn,up),point(turn-4,37),-.135),point(turn,lane)]
}

// Keep the two right-angle bends at every projecting gate. Stop outside
// the battlements away from the pennants, not on the low wall behind them.
function along(side,start,end){
  const rows=[]
  for(const [a,b] of side.path){
    rows.push([a,b])
    if(b===lane)continue
    const deck=side.decks.find(d=>d.left===a)
    if(!deck)continue
    for(const p of deck.piers){
      if(p.kind==='gate'||p.kind==='water')rows.push([p.k,b,p.kind])
    }
  }
  const dir=Math.sign(end-start)
  if(dir<0)rows.reverse()
  return rows.filter(([a,b])=>(a-start)*dir>=0&&(end-a)*dir>=0&&
    (a!==Math.max(start,end)||b===lane))
    .map(([a,b,stop])=>stop?view(side.point(a,b),side.point(a+dir*6,-32),stop==='water'?-.12:.075):side.point(a,b))
}
function between(a,b){
  return along(a.side,a.deck.left,b.deck.left)
}
function fromRamp(g,to=g){
  const {turn}=horseRamps.find(r=>r.name===g.name)
  return [...ramp(g),...along(g.side,g.k+turn,to.deck.left)]
}
function street(g){
  return [g.point(0,11.44),g.point(0,0)]
}
function apron(g){
  const {k}=g.deck.link
  return [g.side.point(k,11.44),...street(g)]
}

// The road through an oblique barbican runs on the cardinal bridge axis.
// Meet the older bank guides at their road junction or continue across.
function bridge(g,out=10.8){
  const {point}=gateBridges.find(b=>b.name===g.name)
  const bank=g.edge===3?moatHalf*(1+1/Math.abs(g.side.v)):
    g.edge===2&&g.name!=='南薰门'?10.36:g.edge===0?10.8:11
  return [point(0,-bank),view(point(0,0),point(22,4),-.026),
    view(point(0,out),point(0,-19),.145)]
}
function court(g){
  const top=parapetWalk(g.name).slice(3,12)
  return top.map(p=>p[6]?view(p.slice(0,2),g.point(0,-7),.14):p.slice(0,2))
}
function gallery(g){
  const {point,bays,wing}=gateReturns.find(d=>d.name===g.name)
  return gateReturnWalk(g.name).slice(1,-1).reverse().map(p=>{
    const at=p.slice(0,2)
    if(!p[6])return at
    // An even number of bays puts a post on the centre line. Turn into
    // the next opening. Look back along each spur, clear of the slits.
    if(wing&&dist(at,point(0,0))>1)return view(at,point((wing[0]+wing[1])/2,5),.05)
    return view(at,point(bays%2?0:6,17),.12)
  })
}
function canal(g){
  const lot=sluices.find(s=>s.name===g.name&&s.ring===g.ring)
  return sluiceCircuit(lot).slice(0,7).map(p=>p.slice(0,2))
}
// Use the same dry corner as the south-bank inspectors, before the
// turn onto the boards. The eastern night gate remains on the river.
function southBank(name){
  const {post,point,entry}=towGates.find(t=>t.post.name===name&&t.post.hall)
  return [post.point(0,-4.6),point(entry,-4.6)]
}
function post(g,dir){
  const decks=g.side.decks.filter(d=>d.link?.kind==='post'&&(d.link.k-g.k)*dir>0)
  return {side:g.side,deck:dir>0?decks[0]:decks.at(-1)}
}

// Climb from the preceding wall and come down inside the next one.
// cornerWalk includes the exact offset-line intersection for skew corners.
function corner(ring,edge,key,name,budget,lead=[]){
  const watch=cornerWatches.find(w=>w.ring===ring&&w.edge===edge)
  const side=patrols[ring][(edge+3)%4],deck=side.decks.at(-2)
  const turn=cornerWalk(watch.id).reverse().map(p=>p.slice(0,2))
  const end=side.path.at(-4)[0]
  const at=watch.point
  const elbow=patrols[ring][edge].path[0]
  for(const [i,p] of turn.entries()){
    if(dist(p,patrols[ring][edge].point(...elbow))<.01)
      turn[i]=view(p,at(-watch.station-25,-26),-.115)
    if(dist(p,at(0,-3.77))<.01)turn[i]=view(p,at(-4,-35),-.18)
    if(dist(p,at(0,6.12))<.01)turn[i]=view(p,at(0,38),-.14)
  }
  return passage(key,name,budget,lead,stairs({side,deck},true),along(side,deck.left,end),turn)
}

const wei=outer('卫州门'),suan=outer('新酸枣门'),yong=outer('永顺水门')
const feng=outer('新封丘门'),qiao=outer('陈桥门')
const cao=outer('新曹门'),song=outer('新宋门'),east=outer('东北水门'),bian=outer('东水门')
const chen=outer('陈州门'),xun=outer('南薰门'),dai=outer('戴楼门'),guang=outer('广利水门')
const shun=outer('顺天门'),wan=outer('万胜门'),gu=outer('固子门'),west=outer('西水门'),jin=outer('西北水门')
const tian=inner('天波门'),jing=inner('景龙门'),oldFeng=inner('旧封丘门'),river=inner('永顺水门')
const oldSong=inner('旧宋门'),wu=inner('东北水门')
const bao=inner('保康门'),zhu=inner('朱雀门'),chong=inner('崇明门'),cai=inner('广利水门')
const zheng=inner('旧郑门'),liang=inner('梁门'),upper=inner('上水门'),gold=inner('金水门')

export const wallPassages=[
  passage('卫州西街','过卫州桥登西街巡铺，循北栈下永顺水门',195,
    bridge(wei).reverse(),[[wei.x,wei.z]],
    [[-900,-5086],wei.point(0,11.44)],stairs(wei,true),between(wei,yong),stairs(yong).reverse(),
    canal(yong).slice(-1)),
  passage('酸枣折廊','永顺水门循北垣至新酸枣门，登折廊赴驿市',195,
    canal(yong).slice(-1),stairs(yong),between(yong,suan),stairs(suan).reverse(),street(suan),
    gallery(suan),bridge(suan)),
  passage('封丘双楼','新封丘马道转巡铺，登瓮城望北桥',135,
    fromRamp(feng),stairs(feng,true).reverse(),apron(feng),court(feng),bridge(feng)),
  passage('陈桥巡垛','陈桥门登马道入值房，绕双垛出驿',135,
    fromRamp(qiao),stairs(qiao,true).reverse(),street(qiao),court(qiao),bridge(qiao),[[1100,-4919]]),
  passage('宋曹双门','上清宫东街登新宋门，跨新曹门至五丈河',150,
    [[3316,-19],song.point(0,11.44)],stairs(song,true),between(song,east),stairs(east).reverse(),
    canal(east).reverse()),
  passage('曹门提栅','沿五丈河提栅栈回新曹门，登折廊过桥',100,
    canal(east),[east.point(10,12),cao.point(0,11.44)],street(cao),gallery(cao),bridge(cao)),
  passage('宋门东濠','新宋马道折入城楼，出瓮城过桥回望东垣',180,
    fromRamp(song),stairs(song,true).reverse(),street(song),court(song),bridge(song)),
  passage('汴水东关','东水门南岸入水关，越汴水下北巡铺',135,
    southBank('东水门'),stairs(bian,true),between(bian,post(bian,-1)),stairs(post(bian,-1)).reverse()),
  passage('陈州南桥','陈州马道过门栈，登瓮城接南濠',165,
    fromRamp(chen),stairs(chen,true).reverse(),street(chen),court(chen),bridge(chen)),
  passage('南薰御街','普济水门东登马道，入南薰门楼过官桥',165,
    fromRamp(xun),stairs(xun,true).reverse(),street(xun),bridge(xun,10.5)),
  passage('蔡河西汊','南薰驿市上城西行，出广利水门',120,
    [[0,2742],[0,2700],xun.point(0,11.44)],stairs(xun),between(xun,guang),
    stairs(guang,true).reverse(),canal(guang).reverse()),
  passage('戴楼双梯','戴楼马道转西巡铺，登瓮城望田庄',135,
    fromRamp(dai),stairs(dai,true).reverse(),apron(dai),court(dai),bridge(dai)),
  passage('顺天池路','顺天马道入城楼，过瓮城桥望金明池',165,
    fromRamp(shun),stairs(shun,true).reverse(),street(shun),court(shun),bridge(shun),[[-3771,19]]),
  passage('万胜汴口','顺天门登西垣，跨汴入水关出万胜门',135,
    [shun.point(-34,16.8),shun.point(0,11.44)],stairs(shun),between(shun,west),
    stairs(west,true).reverse(),[wan.point(-7,11.44)],street(wan),bridge(wan)),
  passage('固子金河','金水河上西北水门，过固子双梯至濠桥',180,
    canal(jin),stairs(jin),between(jin,gu),stairs(gu).reverse(),street(gu),gallery(gu),bridge(gu)),
  passage('天波永顺','天波门登北垣，循巡栈下永顺水门',165,
    [[-900,-2130],tian.point(0,11.44)],stairs(tian,true),between(tian,river),
    stairs(river).reverse(),canal(river).reverse()),
  passage('景龙三道','五丈河登水关，入景龙门上层出中道',180,
    canal(river),stairs(river),between(river,jing),stairs(jing,true).reverse(),
    street(jing),[jing.point(0,-30)]),
  passage('旧封丘北铺','旧封丘门西巡铺上城，循门栈至东铺',165,
    [[400,-2130],oldFeng.point(0,11.44)],stairs(oldFeng,true),between(oldFeng,post(oldFeng,1)),
    stairs(post(oldFeng,1)).reverse()),
  corner(1,1,'军料东角','军料坊北登巡铺，过东北角楼下警钟亭',135,[[1400,-2160.2]]),
  passage('旧曹双关','旧曹门下沿五丈河上城，过旧宋门出东街',135,
    // The saddle store projects into the usual 11.44 m approach.
    [[1512,-114],[1500,-114],[1490.81,-114],wu.point(10,9.19)],stairs(wu,true),
    between(wu,oldSong),stairs(oldSong).reverse(),street(oldSong),[[1520,-19.5]]),
  corner(1,2,'下水门转角','下水门南登关楼，绕东南角下警钟亭',180,southBank('下水门')),
  passage('保康绫行','绫行街上保康门，沿城东望入巡铺',120,
    [[831,555],[850,555],bao.point(0,11.44)],stairs(bao),between(bao,post(bao,-1)),
    stairs(post(bao,-1),true).reverse()),
  passage('朱雀西关','朱雀马道望蔡河，过门楼栈下广利水门',165,
    fromRamp(zhu,cai),stairs(cai,true).reverse(),canal(cai).reverse()),
  passage('崇明西巷','崇明门（新门）在朱雀门以西，入值房，望西南角楼下巡铺',165,
    [[-1100,555],chong.point(0,11.44)],stairs(chong,true),between(chong,post(chong,1)),
    stairs(post(chong,1)).reverse()),
  corner(1,3,'崇明转角','崇明门西铺绕西南角，登警钟亭回望城内',165),
  passage('郑梁双门','旧郑门登西垣，临汴望梁门下上水关',120,
    [[-1450,19.5],zheng.point(0,11.44)],stairs(zheng,true),between(zheng,upper),
    stairs(upper).reverse(),[liang.point(-19,11.44)],street(liang),[[-1525,-105]]),
  passage('梁门金水','梁门北上水关，过城栈下金水河量水桥',180,
    [[-1525,-105]],street(liang).reverse(),[liang.point(-19,11.44)],stairs(upper),
    between(upper,gold),stairs(gold).reverse(),canal(gold).reverse()),
  corner(0,1,'北濠转东','外城北铺跨东北角，登候箭廊望长濠',135),
  corner(0,2,'东濠转南','外城东铺经东南斜角，下南垣候箭廊',135),
  corner(0,3,'南濠转西','外城南铺转西南角，穿候箭廊下城',135)
]

// Turn on the ground before changing direction. A stand-alone selection
// and an uninterrupted pair now share both the feet and the closing gaze.
for(const [a,b] of [['卫州西街','酸枣折廊'],['宋曹双门','曹门提栅'],['天波永顺','景龙三道'],['崇明西巷','崇明转角'],['郑梁双门','梁门金水']]){
  const find=key=>wallPassages.find(w=>w.id==='wall-passage/'+key).path
  const path=find(a),next=find(b)[0]
  path[path.length-1]=view(path.at(-1).slice(0,2),next.slice(2,4),next[4])
}
