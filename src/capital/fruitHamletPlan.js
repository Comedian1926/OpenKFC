import {facing} from './bearing.js'
import {distance} from './survey.js'

// Fallow row 11. The west fork meets the existing streamed
// household walk on page (27,10). Lay tracks from its outer end, 1.55 m beyond
// the portal. No new surface or prop inside the old courtyard.
const gate=3976.7279306785204
const mouth=[gate,1473.0708680068607],fork=[gate,1481]
const west=[mouth,fork,[3961,1481],[3950,1470],[3943,1470],[3939,1470],
  [3925,1470],[3910,1470],[3909,1470]]
const loads=[fork,[3991,1481],[4006,1481],[4013,1481],[4018,1483],[4023,1483],[4025,1483],[4032,1483],
  [4044,1484],[4055,1492],[4055,1505],[4063,1505],[4066,1505]]
const turn=[loads.at(-1),[4072,1506],[4079,1506],[4090,1506],[4090,1523],[4090,1532],
  [4108,1532],[4118,1532],[4131,1536],[4135,1536]]
const inner=[turn.at(-1),[4140,1536],[4146,1544],[4153,1544],[4160,1544],[4163,1546],[4169,1546],[4184,1546],[4186,1546]]
export const fruitHamletPaths=[],fruitHamletWalls=[],fruitHamletLots=[]
function trace(points,width){
  for(let i=1;i<points.length;i++){
    const line=[...points[i-1],...points[i]]
    line.id='fruit-hamlet/'+(width?'lane/':'fence/')+line.join('/')
    if(width){
      line.push(width)
      fruitHamletPaths.push(line)
    }else fruitHamletWalls.push(line)
  }
}
trace(west,2.54)
trace(loads,2.88)
trace(turn,2.48)
trace(inner,2.5)

const types={
  hall:{name:'果户穿堂',w:11.4,d:6.8,h:4.21,half:1.92,rise:2.13,hip:.24,tint:0x737770,through:true},
  mill:{name:'双扇石磨房',w:11.2,d:7,h:4.52,half:1.97,rise:2.47,hip:.63,tint:0x696f6e},
  rack:{name:'挂柿晒架',w:11,d:4.8,h:3.45,half:1.81,rise:1.08,hip:.09,tint:0xa78458},
  cart:{name:'骡车运果棚',w:12.2,d:6.8,h:4.74,half:2.2,rise:1.52,hip:.46,tint:0x82796a,through:true},
  store:{name:'挑廊果仓楼',w:13.6,d:8,h:7.12,half:1.93,rise:2.36,hip:.35,tint:0x626c6b},
  shade:{name:'蔓荫歇脚廊',w:4.8,d:10,h:3.28,half:2.4,rise:0,hip:0,tint:0x838044,through:true}
}
function court(key,name,rows){
  const site='fruit-hamlet/'+key
  const lots=rows.map(([use,x,z,side,junction])=>{
    const type=types[use],{d,half}=type,[c,s]=facing({side})
    const entry=[x+s*(d/2+1),z+c*(d/2+1)],width=2*half-.28
    if(junction)trace([junction,entry],2.26)
    const deck=use==='store'?[.16,3.56]:[.16]
    return {...type,id:site+'/'+use,site,prototype:'fruit-hamlet/'+use,use,x,z,side,entry,
      width,junction,levels:deck.length,deck}
  })
  fruitHamletLots.push(...lots)
  return {id:site,name,lots}
}
export const fruitHamletCourts=[
  court('west','西头果院',[
    ['hall',3925,1470,1],['rack',3910,1461,0,[3910,1470]],
    ['store',3909,1478,2,[3909,1470]],['mill',3893,1470,1,[3909,1470]]
  ]),
  court('mouth','门前车场',[
    ['rack',3943,1462,0,[3943,1470]],['store',3939,1479,2,[3939,1470]],
    ['cart',3991,1481,3],['shade',4006,1481,3]
  ]),
  court('terrace','高垄晒院',[
    ['store',4023,1494,2,[4023,1483]],['rack',4025,1478,0,[4025,1483]],
    ['hall',4063,1497,0,[4063,1505]],['mill',4066,1513,2,[4066,1505]]
  ]),
  court('crook','双槐磨坊',[
    ['cart',4079,1506,3],['store',4080,1523,1,[4090,1523]],
    ['mill',4131,1527,0,[4131,1536]],['rack',4135,1545,2,[4135,1536]]
  ]),
  court('east','东梢后作院',[
    ['shade',4153,1544,3],['hall',4169,1546,3],
    ['rack',4184,1538,0,[4184,1546]],['store',4186,1554,2,[4186,1546]],
    ['mill',4200,1546,3,[4186,1546]]
  ])
]
const fence=(...points)=>trace(points)
fence([3887.5,1476],[3887.5,1461],[3901,1461],[3901,1466])
fence([3900,1474],[3900,1482])
fence([3919,1467],[3919,1457],[3910,1457])
fence([3934,1466],[3934,1458],[3952,1458],[3952,1467])
fence([3949,1475],[3949,1485],[3936,1485])
fence([3985,1484],[3985,1487],[3979,1487])
fence([4013,1486],[4013,1495])
fence([4033,1487],[4033,1501],[4021,1501])
fence([4053,1508],[4053,1519],[4073,1519])
fence([4072,1500],[4072,1495])
fence([4087,1519],[4087,1512],[4084,1512])
fence([4093,1510],[4093,1512])
fence([4123,1530],[4123,1521],[4139,1521],[4139,1531])
fence([4126,1540],[4126,1549],[4142,1549])
fence([4162,1540],[4162,1534],[4174,1534],[4174,1542])
fence([4175,1550],[4175,1560],[4195,1560],[4195,1555])
fence([4193,1542],[4193,1534],[4209,1534],[4209,1551])

export function fruitHamletDaylight(field,lots=fruitHamletLots){
  for(const lot of lots){
    const {x,z,w,d,through,width}=lot,[c,s]=facing(lot)
    for(const t of through?[1,-1]:[1])field.opening(x+t*s*d/2,z+t*c*d/2,t*c,t*s,width,-w/2,w/2)
  }
}
const areas=fruitHamletLots.map(({x,z,side,w,d})=>({x,z,w:(side%2?d:w)/2+1.14,d:(side%2?w:d)/2+1.14}))
const lines=[...fruitHamletPaths,...fruitHamletWalls]
export function fruitHamletClearing(x,z){
  if(x<3885||x>4212||z<1454||z>1563)return false
  return areas.some(o=>Math.abs(x-o.x)<=o.w&&Math.abs(z-o.z)<=o.d)||
    lines.some(l=>distance(x,z,l)<(l[4]??.38)/2+.48)
}

function point(lot,u,v){
  const [c,s]=facing(lot)
  return [lot.x+c*u+s*v,lot.z-s*u+c*v]
}
// Local stations also drive individual address replays. The flight rises
// left to right along the back wall. Return on exactly the same treads.
export function fruitHamletVisit(lot){
  const {use,d,through}=lot
  const stops=[[0,d/2+1],[0,0]]
  if(use==='store')stops.push([-5.46,0],[-5.46,-2.5],[2,-2.5],[2,0],[0,0],[0,2.84])
  else if(through)stops.push([0,-d/2-1])
  else stops.push([use==='mill'?-1.32:1.16,-.72])
  return [...stops,...stops.slice(0,-1).reverse()].map(([u,v])=>point(lot,u,v))
}

const poses={
  hall:[3.4,0,-.19],mill:[-3.38,-.35,-.31],rack:[3.42,.21,-.12],
  store:[3.95,1.1,-.21],cart:[-3.98,0,-.28],shade:[1.48,-1.7,.52]
}
// Look along the working axis before entering the narrower side bays.
const views=new Map([
  ['3950,1470',[3925,1470,.16]],['3910,1470',[3893,1470,.13]],
  ['4018,1483',[4023,1494,.32]],['4090,1523',[4080,1523,.33]],
  ['4118,1532',[4131,1527,.12]],['4160,1544',[4169,1546,.18]],
  ['4184,1546',[4200,1546,.14]]
])
function walk(key,name,route,back=false){
  const path=[]
  function stop(p,look,lot,upper=false){
    if(lot){
      const [u,v,pitch]=poses[lot.use]
      path.push([...p,...(upper?point(lot,0,13):point(lot,u,v)),upper?-.3:pitch,0,upper?1.6:1.12])
    }else path.push([...p,...look,.055])
  }
  for(const [i,p] of route.entries()){
    const onAxis=fruitHamletLots.find(l=>!l.junction&&l.x===p[0]&&l.z===p[1])
    const view=views.get(p.join())
    if(view)path.push([...p,...view,0,1.24])
    else stop(p,route[i+1]??route[i-1],onAxis)
    if(!i)continue
    for(const l of fruitHamletLots){
      if(l.junction?.[0]!==p[0]||l.junction[1]!==p[1])continue
      const points=fruitHamletVisit(l)
      for(const [j,q] of points.entries()){
        const upper=l.levels===2&&j===(points.length-1)/2
        const pose=j===1||upper
        const next=points[j+1]??p
        if(pose)stop(q,next,l,upper)
        else if(l.levels===2&&j===3)path.push([...q,...next,.34])
        else if(l.levels===2&&j===points.length-5)path.push([...q,...next,-.41])
        else stop(q,next)
      }
      stop(p,route[i+1]??route[i-1])
    }
  }
  if(back){
    for(let i=route.length-2;i>0;i--)stop(route[i],route[i-1])
    path.unshift([gate,1466.5,gate,1481,.08])
  }
  return {id:'fruit-hamlet/walk/'+key,name,path}
}
export const fruitHamletWalks=[
  walk('west','出老院穿堂看石磨',west,true),
  walk('loads','过车棚登高垄果仓',loads),
  walk('turn','循树隙转入挂柿院',turn),
  walk('inner','蔓下歇脚进后作院',inner)
]
