import {facing} from './bearing.js'

// Game interpretation, in world metres. Keep the archived orchard seed,
// the diagonal past Ninghui and both edges of the old drives untouched.
export const eastRegaliaLots=[],eastRegaliaPaths=[],eastRegaliaWalls=[]
export const regaliaStair={run:7.2,width:2,steps:22,z:-2.45,landing:4.84}
export function regaliaPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
function court(key,name){
  const lots=[],walls=[],paths=[]
  const prefix='east-regalia/'+key+'/'
  function lot(use,title,x,z,side,w,d,bays,steps,eave,rise,hip,wing,kind){
    const tower=kind==='tower',through=kind==='pass',gallery=kind==='gallery'
    const rich=tower||kind==='hall',over=rich?1.56:through||gallery?.85:1.04
    const pitch=w/bays,h=steps*.18,deck=tower?[h,h+4.4]:[h]
    const roof={hw:w/2+over,hd:d/2+over,eave,rise,hip,wing,cap:rich?.293:.2325,
      tint:rich?0x436861:gallery?0x637d79:0x717771}
    if(rich)Object.assign(roof,{sweep:.32,bell:true})
    if(!hip)Object.assign(roof,{gable:'loft',lined:true,local:true})
    const skirt=tower?{hw:w/2+2.4,hd:d/2+2.4,eave:h+3.56,rise:1.08,
      collar:[w/2,d/2],wing:.66,tint:0x547570}:null
    // Local door centre, outward normal and clear span. Galleries have
    // open ends and face the court through the entire inner colonnade.
    const doors=[[0,d/2,0,1,pitch-.58]]
    if(through)doors.push([0,-d/2,0,-1,pitch-.58])
    if(gallery)for(const s of [-1,1]){
      doors.push([s*w/2,0,s,0,d-.48])
      for(let i=1;i<=bays/2;i++)doors.push([s*i*pitch,d/2,0,1,pitch-.42])
    }
    const landing=steps>1?1.08:.28
    const l={id:prefix+use,prototype:'east-regalia/type/'+use,name:title,use,kind,x,z,side,yaw:side*Math.PI/2,
      w,d,bays,pitch,over,roof,skirt,deck,levels:deck.length,doors,rich,through,gallery,
      steps,landing,foot:d/2+landing+(steps-1)*.4}
    lots.push(l)
    eastRegaliaLots.push(l)
    return l
  }
  function line(label,width,points,gate=false){
    for(let i=1;i<points.length;i++){
      const row=[...points[i-1],...points[i]]
      row.id=prefix+(width?'path/':'wall/')+label+'/'+i
      if(width){
        row.push(width)
        paths.push(row)
        eastRegaliaPaths.push(row)
      }else{
        if(gate)row.gate=true
        walls.push(row)
        eastRegaliaWalls.push(row)
      }
    }
  }
  const wall=(label,...points)=>line(label,0,points)
  const gate=(label,x,z)=>line(label,0,[[x,z-2.5],[x,z+2.5]],true)
  const path=(label,width,...points)=>line(label,width,points)
  return {name,lots,paths,walls,lot,path,gate,wall}
}
const silk=court('silk','内街西·裁帛立旌院')
const vault=court('vault','内街东·御府藏珍院')
const rite=court('rite','横街南·习仪东殿')
const music=court('music','左掖门内·礼器院')
export const regaliaCourts=[silk,vault,rite,music]

{
  const {lot,wall,gate,path}=silk
  const shop=lot('cut','裁旌作',87.5,-1806,0,12.6,6.4,3,2,5.05,2.62,0,0,'work')
  const loom=lot('stretch','展帛穿堂',87.5,-1789,2,11.4,4.6,3,1,4.23,1.94,.46,.44,'pass')
  gate('thread',96,-1798)
  wall('north',[96,-1800.5],[96,-1811.7],[79.8,-1811.7],[79.8,-1784],[94,-1784],[94,-1795.5],[96,-1795.5])
  path('silk',2.44,[113.5,-1807],[100,-1807],[100,-1798],[87.5,-1798])
  path('frame',2.52,regaliaPoint(shop,0,shop.foot),[87.5,-1798],regaliaPoint(loom,0,loom.foot))
  path('return',1.97,regaliaPoint(loom,0,-loom.foot),[87.5,-1785.3])
}
{
  const {lot,wall,gate,path}=vault
  const store=lot('treasure','御府重库楼',148,-1827.8,0,26.6,10.8,7,6,11.42,5.07,.83,1.16,'tower')
  const book=lot('tally','勘契房',134.8,-1809.4,1,7.8,5.2,3,1,4.44,2.25,.3,.41,'tally')
  const chest=lot('casket','髹匣作',161.3,-1807,3,11.4,5.9,3,2,4.94,2.44,0,0,'work')
  const porch=lot('issue','颁物穿廊',148,-1803.4,2,13.2,4.6,5,1,4.35,1.91,.62,.55,'pass')
  gate('outer',129.5,-1816)
  gate('inner',140,-1816)
  wall('north',[129.5,-1818.5],[129.5,-1836.5],[165.8,-1836.5],[165.8,-1797.7],[140,-1797.7],[140,-1813.5])
  wall('counter',[129.5,-1813.5],[129.5,-1804.2],[140,-1804.2])
  wall('screen',[140,-1818.5],[140,-1820.1],[137,-1820.1])
  path('receive',2.74,[126.5,-1816],[148,-1816])
  path('stone',3.7,regaliaPoint(store,0,store.foot),[148,-1816])
  path('porch',2.06,[148,-1816],regaliaPoint(porch,0,porch.foot))
  path('tally',1.68,[138.6,-1816],[138.6,-1809.4],regaliaPoint(book,0,book.foot))
  path('chest',2.14,[148,-1807],regaliaPoint(chest,0,chest.foot))
  path('issue',2.1,regaliaPoint(porch,0,-porch.foot),[148,-1799])
}
{
  const {lot,wall,gate,path}=rite
  const hall=lot('audience','东序习仪殿',160,-1657,3,25.2,8.4,7,6,8.52,4.37,.72,1.06,'hall')
  const link=lot('rods','持节廊',162.5,-1637,3,8.6,3.8,3,1,4.53,1.73,.5,.55,'gallery')
  const robe=lot('robe','整服轩',158,-1623,2,12,7.2,3,3,5.31,2.48,.61,.52,'robe')
  gate('hall',150,-1657)
  gate('robe',150,-1637)
  wall('north',[150,-1659.5],[150,-1674],[166.6,-1674],[166.6,-1617],[150,-1617],[150,-1634.5])
  wall('west',[150,-1654.5],[150,-1639.5])
  path('hall',3.1,[148,-1657],regaliaPoint(hall,0,hall.foot))
  path('link',2.61,[148,-1637],regaliaPoint(link,0,link.foot))
  path('robe',2.5,[158,-1637],regaliaPoint(robe,0,robe.foot))
  path('side',1.92,[151.5,-1657],[151.5,-1637])
}
{
  const {lot,wall,gate,path}=music
  const bell=lot('bells','藏钟阁',158,-1598,0,11.4,9.2,3,4,9.54,3.7,.65,.86,'tower')
  const link=lot('chime','悬磬长廊',161.6,-1573,3,20.3,4.4,7,1,4.81,2.19,.51,.49,'gallery')
  const table=lot('vessel','陈尊堂',158,-1548,2,12.6,8.1,5,4,6.47,2.97,.84,.74,'vessel')
  gate('north',149.8,-1586.5)
  gate('south',149.8,-1559)
  wall('back',[149.8,-1589],[149.8,-1606],[167,-1606],[167,-1540.5],[149.8,-1540.5],[149.8,-1556.5])
  wall('west',[149.8,-1584],[149.8,-1561.5])
  const end=link.w/2+link.landing
  path('north',2.82,[148,-1586.5],[link.x,-1586.5],regaliaPoint(link,-end,0))
  path('south',2.62,[148,-1559],[link.x,-1559],regaliaPoint(link,end,0))
  path('bell',3.12,regaliaPoint(bell,0,bell.foot),[158,-1586.5])
  path('offer',2.98,[158,-1559],regaliaPoint(table,0,table.foot))
  path('court',2.38,[154,-1586.5],[154,-1573],[154,-1559])
  path('music',2.27,[154,-1573],regaliaPoint(link,0,link.foot))
}

export function eastRegaliaDaylight(field){
  for(const l of eastRegaliaLots){
    const [c,s]=facing(l)
    for(const [u,v,a,b,width] of l.doors){
      const half=(a?l.d:l.w)/2
      field.opening(...regaliaPoint(l,u,v),c*b-s*a,s*b+c*a,width,-half,half)
    }
  }
}
const clear=[]
for(const l of eastRegaliaLots){
  const {hw,hd}=l.skirt??l.roof
  const pad=Math.max(0,l.foot-hd)/2
  clear.push([...regaliaPoint(l,0,pad),...(l.side%2?[hd+pad,hw]:[hw,hd])])
}
for(const row of [...eastRegaliaPaths,...eastRegaliaWalls]){
  const [x,z,a,b,width=row.gate?1.34:.96]=row
  clear.push([(x+a)/2,(z+b)/2,(Math.abs(a-x)+width)/2,(Math.abs(b-z)+width)/2])
}
export function eastRegaliaClearing(x,z){
  return clear.some(([a,b,w,d])=>Math.abs(x-a)<=w+.26&&Math.abs(z-b)<=d+.26)
}

const byUse=new Map(eastRegaliaLots.map(l=>[l.use,l]))
function look(key,u,v,pitch){
  const l=byUse.get(key)
  return [l.x,l.z,...regaliaPoint(l,u,v),pitch,0,1.05]
}
function climb(key){
  const {landing:a,z}=regaliaStair
  const l=byUse.get(key)
  const flight=[[-a,0],[-a,z],[a,z],[a,0]].map(p=>regaliaPoint(l,...p))
  return [look(key,-4,2,-.12),...flight,look(key,4,2,-.05),...flight.reverse(),[l.x,l.z]]
}
function tour(id,name,...points){
  const path=points.map((p,i)=>p.length>2?p:[...p,...(points[i+1]??points[i-1]).slice(0,2),.045])
  return {id:'east-regalia/walk/'+id,district:'大内',name,path}
}
export const eastRegaliaWalks=[
  tour('work','内街制仪物·穿堂展帛，裁旌勘契至髹匣作',
    [120,-1807],[100,-1807],[100,-1798],[87.5,-1798],look('stretch',3,0,-.08),
    [87.5,-1785.4],[87.5,-1798],look('cut',-4,0,-.22),[87.5,-1798],[100,-1798],
    [100,-1807],[120,-1807],[120,-1816,148,-1828,.29],[138.6,-1816],[138.6,-1809.4],
    look('tally',2,0,-.23),[138.6,-1809.4],[138.6,-1816],[148,-1816],[148,-1807],
    look('casket',3,0,-.15),[148,-1807],[148,-1816],[120,-1816]),
  tour('vault','御府藏珍·过双门，上重库楼，穿廊颁物',
    [120,-1816,148,-1828,.33],[138,-1816,148,-1828,.47],[148,-1816,148,-1828,.58,0,1],
    ...climb('treasure'),[148,-1816],look('issue',-5,0,-.18),[148,-1799],
    [148,-1816,148,-1828,.39],[120,-1816]),
  tour('rite','横街南·升东序习仪，循廊持节整服',
    [144,-1686,160,-1657,.19],[144,-1657,160,-1657,.37],look('audience',0,-3,-.08),
    [151.5,-1657],[151.5,-1637],look('rods',3,-1,-.05),[158,-1637],
    look('robe',-4,0,-.09),[158,-1637],[144,-1637],[144,-1610,144,-1586,.05]),
  tour('music','礼器院·登阁观钟，穿悬磬廊，陈尊献礼',
    [144,-1610],[144,-1586.5,158,-1598,.29],[158,-1586.5,158,-1598,.51],
    ...climb('bells'),[158,-1586.5],[161.6,-1586.5],look('chime',4,-1.7,-.05),
    [161.6,-1559],[158,-1559,158,-1548,.32],look('vessel',4,0,-.16),
    [158,-1559],[144,-1559,144,-1525,.1])
]
