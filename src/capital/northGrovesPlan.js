import {rng} from '../craft.js'
import {addressKey} from './trades.js'
import {datum} from './relief.js'
import {distance,nearWater,walls} from './survey.js'
import {fieldUV,groundXZ,parcel} from './tilth.js'
import {eastSpecies} from './eastOrchardPlan.js'
import {mulberryForms} from './mulberryPlan.js'
import {pageLots,span} from './compounds.js'
import {byIrrigation} from './irrigationPlan.js'
import {fieldGroves} from './fieldGroves.js'
import {villageLanes,villages} from './roadVillages.js'
import {gateFairLots,gateFairPaths,gateFairWalls} from './gateFairPlan.js'
import {tracks} from './scarp.js'
import {lineIndex} from './lineIndex.js'
import {inMoat} from './moatPlan.js'

const wall=walls.find(w=>!w.ring&&!w.edge)
const gates=wall.portals.filter(p=>!p.water)
const species={...eastSpecies,row:mulberryForms.row,veteran:mulberryForms.veteran,
  bamboo:{radius:.064,stem:6.4}}

// Fallow strips in the double-sheared field grid. The longer plots on
// row -196 follow the same unplanted strip across the two eastern roads.
// Leave breaks at the cart crossings, irrigation lanes and orchard yards.
export const northPlots=[
  [-178,-2593,-2538,'row'],[-176,-2482,-2445,'peach'],
  [-180,-2472,-2416,'row'],[-180,-2414,-2376,'poplar'],
  [-181,-2341,-2287,'persimmon'],[-181,-2259,-2200,'row'],
  [-183,-2366,-2328,'veteran'],
  [-184,-2342,-2304,'poplar'],[-185,-2318,-2282,'row'],
  [-186,-2312,-2274,'peach'],[-187,-2297,-2262,'poplar'],
  [-177,-2174,-2130,'persimmon'],[-179,-2006,-1962,'row'],
  [-178,-1779,-1728,'poplar'],[-180,-1944,-1854,'persimmon'],
  [-183,-1896,-1845,'poplar'],[-185,-1893,-1847,'peach'],
  [-187,-2066,-2019,'veteran'],
  [-184,-1685,-1626,'row'],[-182,-1526,-1464,'peach'],
  [-181,-1256,-1209,'veteran'],[-185,-1217,-1179,'row'],
  [-188,-1322,-1218,'row'],[-188,-1212,-1131,'poplar'],
  [-187,-965,-909,'peach'],[-184,-911,-864,'poplar'],
  [-189,-1154,-1056,'persimmon'],
  [-191,-1127,-1089,'poplar'],[-195,-1115,-1017,'row'],
  [-196,-1260,-1175,'row'],[-196,-1171,-1090,'poplar'],
  [-196,-1038,-933,'peach'],[-199,-1214,-1176,'veteran'],
  [-196,-867,-750,'row'],[-196,-731,-662,'poplar'],
  [-186,-452,-396,'row'],[-187,-383,-348,'poplar'],
  [-188,-221,-126,'persimmon'],[-193,-374,-333,'peach'],
  [-194,-362,-321,'poplar'],[-196,-532,-464,'veteran'],
  [-196,-460,-353,'poplar'],[-196,-350,-275,'row'],
  [-199,-365,-327,'persimmon'],
  [-202,-515,-468,'peach'],[-203,-443,-348,'row'],
  [-206,-539,-492,'poplar']
].map(([j,start,end,kind])=>({j,start,end,kind,id:j+'/'+start}))

// Landward bank only. Chainage relative to each gate is independent of
// the field grid. Keep the near corner open to the return stairs.
const bank=[
  [-900,-139,-68],[-900,-56,-31],[-900,33,94],
  [-400,-123,-74],[-400,34,93],[-400,104,162],
  [400,-155,-82],[400,-69,-50],[400,40,103],
  [1100,-122,-48],[1100,42,93],[1100,113,169]
]
const thickets=[[-878,-5157],[-937,-5316],[-846,-5398],[-362,-5100],[-419,-5301],
  [379,-5381],[1054,-4933],[1123,-5088],[1157,-5365]]

function survey(){
  const pages=new Map()
  const old=lineIndex(fieldGroves.filter(g=>g.z< -4550).flatMap(g=>g.parts),o=>[o.x,o.z,o.x,o.z])
  const yards=villages.map(v=>v.point(0,0)).filter(([,z])=>z< -4550)
  const paths=lineIndex([...villageLanes,...gateFairPaths,...gateFairWalls].filter(l=>l[1]< -4550))
  return (x,z)=>{
    if(gates.some(g=>Math.abs(x-g.x)<12)||nearWater(x,z)||inMoat(x,z,3)||byIrrigation(x,z,5))return false
    if(tracks(x,z).some(l=>distance(x,z,l)<l[4]/2+4))return false
    if(yards.some(([a,b])=>Math.abs(x-a)<32&&Math.abs(z-b)<32))return false
    if(gateFairLots.some(o=>Math.hypot(x-o.x,z-o.z)<Math.hypot(o.w,o.d)/2+6))return false
    if(paths(x,z).some(l=>distance(x,z,l)<(l[4]??.5)/2+4))return false
    if(old(x,z).some(o=>Math.abs(o.x-x)<6&&Math.abs(o.z-z)<6))return false
    for(let i=Math.floor((x-24)/span);i<=Math.floor((x+24)/span);i++)
      for(let j=Math.floor((z-24)/span);j<=Math.floor((z+24)/span);j++){
        const key=i*1024+j
        if(!pages.has(key))pages.set(key,pageLots(i,j))
        for(const o of pages.get(key)){
          const gap=o.type<0?7.8:Math.hypot(o.w,o.d)+8
          if((o.x-x)**2+(o.z-z)**2<gap*gap)return false
        }
      }
    return true
  }
}

export function northPlanting(){
  const trees=[],cells=new Map(),clear=survey()
  function plant(plot,index,x,z,kind,young,bank=false){
    const bamboo=kind==='bamboo'
    if(z< -5496)return
    if(!bank){
      const normal=(x-wall.x)*wall.v-(z-wall.z)*wall.u
      if(normal<53)return
      for(let k=0;k<=12;k++){
        const a=k*Math.PI/6,r=k===12?0:3.4
        if(parcel(...fieldUV(x+r*Math.cos(a),z+r*Math.sin(a))).crop>=4)return
      }
    }
    if(!clear(x,z))return
    const i=Math.floor(x/6),j=Math.floor(z/6)
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      for(const o of cells.get(a*2048+b)??[]){
        const min=bamboo&&o.kind==='bamboo'?.87:bamboo||o.kind==='bamboo'?2.9:3.92
        if((x-o.x)**2+(z-o.z)**2<min*min)return
      }
    }
    const random=rng(addressKey(x,z)),id='north/'+plot+'/'+index
    const age=young?.57+random()*.23:.88+random()*.22
    const width=age*(.9+.2*random()),height=age*(.92+.2*random())
    const {radius,stem}=species[kind],w=width*radius
    const tree={id,plot,x,z,y:datum(x,z),kind,young,width,height,bank,
      variant:kind==='poplar'&&random()<.5?1:0,yaw:random()*Math.PI*2,tone:.8+.38*random(),
      contact:{id,x,z,w,d:w,h:height*stem,min:0}}
    if(!cells.has(i*2048+j))cells.set(i*2048+j,[])
    cells.get(i*2048+j).push(tree)
    trees.push(tree)
  }
  // One culm per root and collision. Shorter new shoots face the light.
  for(const [x,z] of thickets)for(let k=0;k<48;k++){
    const random=rng(addressKey(x+k,z)),a=k*2.39996+random()*.24,r=Math.sqrt(k/48)
    plant('bamboo/'+x,k,x+5.8*r*Math.cos(a),z+3.7*r*Math.sin(a),'bamboo',r>.72||random()<.13)
  }
  for(const [axis,start,end] of bank){
    const gate=gates.find(p=>p.x===axis)
    for(const row of [19,27])for(let k=start;k<end;k+=5){
      const random=rng(addressKey(axis+k,row))
      if(random()<.18+.17*Math.sin(k*.15))continue
      const u=k+random()*2.4,v=row+random()*2-1
      plant('bank/'+axis+'/'+row,k,gate.x+wall.u*u+wall.v*v,gate.z+wall.v*u-wall.u*v,
        row===19?'veteran':'poplar',random()<.23,true)
    }
  }
  // On the roadside only the narrow ends of fallow strips reach the
  // shoulder. Keep these leaders before spacing the inland orchard rows.
  for(const [axis,start,end] of [[-900,-5400,-5309],[-400,-5486,-5170],
    [400,-5396,-5082],[1100,-5484,-5068]]){
    for(const offset of [-17,-12.8,12.8,17])for(let z=start;z<end;z+=5){
      const x=axis+offset,r=rng(addressKey(x,z))
      plant('road/'+axis+'/'+offset,z,x+r()-.5,z+r()*2,'poplar',r()<.21)
    }
  }
  for(const {j,start,end,kind,id} of northPlots){
    const loose=kind==='poplar'||kind==='veteran'
    const step=loose?4.9:5.6
    for(const row of [-8.4,-2.8,2.8,8.4])for(let k=0;k*step<end-start-3;k++){
      const u=start+2+k*step,v=27*j+13.5+row,r=rng(addressKey(u,v))
      if(r()<(loose?.23+.14*Math.cos(u*.17+row):.074))continue
      const scatter=loose?2.5:.76
      const point=groundXZ(u+scatter*(r()-.5),v+scatter*(r()-.5))
      const edge=Math.min(end-u,u-start)<9
      plant(id,row+'/'+k,...point,kind,r()<(edge?.54:.16))
    }
  }
  return trees
}

// Each walk starts in the existing gate passage. Look across the old
// bridge first, then out through the gaps between roadside courts.
function outbound(name,x,stops){
  const gate=gates.find(g=>g.x===x)
  let z=gate.z+4
  const path=[[x,z,x,z-31,.09]]
  for(const [end,look,aim,pitch=.09,spur] of stops){
    const count=Math.ceil((z-end)/22)
    for(let i=1;i<count;i++){
      const b=z+(end-z)*i/count
      path.push([x,b,x,b-31,.09])
    }
    z=end
    path.push([x,z,look,aim,pitch,0,.85])
    if(spur){
      for(const a of spur)path.push([a,z,look,aim,pitch,0,.66])
      for(const a of spur.slice(0,-1).reverse())path.push([a,z,x,z,.08])
      path.push([x,z,x,z-22,.12])
    }
  }
  return {name,path}
}

export const northGrovesWalks=[
  outbound('卫州门·过汤市望竹坞',-900,[
    [-5145,-878,-5157,.1],[-5159,-878,-5157,.15,[-889]],[-5178,-858,-5178],[-5298,-928,-5316,.17],
    [-5323,-937,-5316,.08],[-5381,-853,-5397,.11],[-5410,-824,-5409,.08]
  ]),
  outbound('新酸枣门·夹道白杨与新篁',-400,[
    [-5079,-362,-5100,.06],[-5114,-353,-5107,.13],[-5183,-422,-5169,.07],
    [-5221,-413,-5249,.23],[-5254,-387,-5241,.33],[-5300,-418,-5301,.13,[-408]]
  ]),
  outbound('新封丘门·出濠望柿园',400,[
    [-4972,512,-4997,.064],[-5081,413,-5102,.25],[-5165,371,-5192,.1],
    [-5191,356,-5193,.12,[384,372]],[-5230,380,-5243,.21],[-5376,379,-5381,.14]
  ]),
  outbound('陈桥门·竹梢桃枝到桑畦',1100,[
    [-4881,1055,-4932,.08],[-4936,1063,-4930,.16],[-5063,1122,-5088,.09],
    [-5081,1118,-5084,.14],[-5154,1127,-5168,.17],[-5185,1076,-5190,.22],
    [-5356,1057,-5371,.06],[-5376,1126,-5378,.09,[1119]],[-5420,1084,-5473,.09]
  ])
]
