import {facing} from './bearing.js'

// R30, south of Zhuque gate. Local +Z faces the customer. The hat stand
// occupies two unequal bays, with the passage beside the rack. The two
// upstairs rooms have opposite stairs. Only the west inn has a yard exit.
export const redbirdLaneTypes={}
for(const [use,w,d,h,rise,hip,wing,width,through,front=0,stair=0] of [
  ['hat',5.4,3.6,3.46,1.24,.69,.28,2.16,true,1.16],
  ['oil',5.6,4,3.82,1.58,0,0,2.1,false],
  ['trunk',8,6,4.45,2.04,.54,.51,2.62,true],
  ['bind',8,6,4.12,2.31,0,0,2.76,true],
  ['tea',6,4.2,3.91,1.76,.87,.45,2.12,false],
  ['broth',7.8,4.6,4.02,1.86,.4,.32,2.38,true],
  ['stove',6.45,3.8,3.72,1.62,.48,.18,2.23,false],
  ['rack',6.4,3.8,3.58,1.27,.34,.17,2.56,true],
  ['inn',10.7,8.2,7.05,2.72,.6,.59,2.84,true,0,4.14],
  ['hall',11,8,6.66,2.36,.31,.42,3.06,false,0,-3.94]
]){
  redbirdLaneTypes[use]={use,w,d,h,rise,hip,wing,width,front,back:through?front:null,
    counter:['broth','trunk','tea'].includes(use),stair,levels:stair?2:1,over:stair?.94:use==='oil'?.54:.68}
}
function lot(key,name,use,x,z,side=1){
  return {...redbirdLaneTypes[use],id:'redbird-lane/'+key,name,x,z,side}
}
export const redbirdLaneLots=[
  lot('north/rack','寄担廊','rack',11.7,716,3),
  lot('north/hat','入城笠铺','hat',18.2,714.84,3),
  lot('north/tea','迎门茶寮','tea',29.1,716,3),
  lot('north/oil','桐油伞作','oil',25.05,726,2),

  lot('west/hat','出城笠铺','hat',-11.3,723.7),
  lot('west/oil','焙伞小院','oil',-22.7,723.61),
  lot('west/trunk','南行箱笼铺','trunk',-13,732),
  lot('west/bind','绷箱后作','bind',-23,732),
  lot('west/inn','留宿楼','inn',-33.65,728.85),
  lot('west/tea','客楼后茶','tea',-43,728.85),
  lot('west/rack','卸担穿廊','rack',-11.35,741.8),
  lot('west/stove','行厨','stove',-22.8,741.08),
  lot('west/broth','热汤饼铺','broth',-11.85,751.25),
  lot('west/seat','听雨茶座','tea',-20.35,751.25),

  lot('east/broth','早行面肆','broth',11.65,753.4,3),
  lot('east/stove','汤饼后厨','stove',19.9,753.4,3),
  lot('east/hat','竹笠小铺','hat',11.25,761.65,3),
  lot('east/oil','晾伞坊','oil',19.85,762.81,3),
  lot('east/hall','看街食楼','hall',13.55,774.68,3),
  lot('east/rack','歇脚长凳','rack',24.05,770.14,2),
  lot('east/tea','夹巷茶院','tea',24.05,777.4,2)
]

function lines(kind,rows){
  return rows.map(row=>Object.assign(row,{id:'redbird-lane/'+kind+'/'+row.slice(0,4).join('/')}))
}
// Stop at the original street edge. The floor and steps carry the path
// between the two doors. The older trees interrupt the eastern frontage.
export const redbirdLanePaths=lines('path',[
  [7,716,9.54,716,1.9],[13.86,716,16.14,716,1.56],[20.26,716,26.74,716,1.56],
  [25.05,716,25.05,723.74,1.68],

  [-7,722.54,-9.24,722.54,1.7],[-13.36,722.54,-17.95,722.54,1.65],
  [-17.95,722.54,-17.95,741.8,1.88],[-17.95,723.61,-20.44,723.61,1.64],
  [-7,732,-9.74,732,2.26],[-16.26,732,-19.74,732,2.25],
  [-26.26,732,-27.9,732,1.76],[-27.9,728.85,-27.9,732,1.76],
  [-27.9,728.85,-29.29,728.85,1.86],[-38.01,728.85,-40.64,728.85,1.68],
  [-7,741.8,-9.19,741.8,2],[-13.51,741.8,-17.95,741.8,1.95],
  [-17.95,741.08,-20.64,741.08,1.82],[-16,741.8,-16,751.25,1.56],
  [-7,751.25,-9.29,751.25,2],[-14.41,751.25,-17.99,751.25,1.56],

  [7,753.4,9.09,753.4,1.94],[14.21,753.4,17.74,753.4,1.63],
  [7,762.81,9.19,762.81,1.74],[13.31,762.81,17.59,762.81,1.56],
  [15.9,753.4,15.9,767,1.66],[7,767,24.05,767,1.56],
  [24.05,767,24.05,767.98,1.68],[24.05,772.3,24.05,775.04,1.57],
  [7,774.68,9.29,774.68,2.45]
])
export const redbirdLaneWalls=lines('wall',[
  [15.15,712.68,15.15,714.45],[29.4,721.65,29.4,729.5],[29.4,729.5,22,729.5],
  [-26.5,720.52,-26.5,726.72],[-27.44,726.72,-26.5,726.72],
  [-27.6,734.44,-27.6,741.3],[-27.6,738.1,-34.4,738.1],
  [-39.5,724.43,-46.9,724.43],[-46.9,724.43,-46.9,733.7],[-46.9,733.7,-39.5,733.7],
  [-18.44,744.1,-18.44,745.82],[-17.05,756.07,-23.1,756.07],
  [23,749.65,23,758.46],[23.15,759.24,23.15,764.42],
  [28.32,768.24,28.32,780.81],[28.32,780.81,19.74,780.81],
  [19.74,775.1,19.74,780.81]
])

export function redbirdLaneDaylight(field){
  for(const l of redbirdLaneLots){
    const {x,z,w,d,front,back,width,use}=l,[c,s]=facing(l)
    for(const sign of [1,-1]){
      const u=sign===1?front:back
      if(u==null)continue
      field.opening(x+c*u+sign*s*d/2,z-s*u+sign*c*d/2,sign*c,sign*s,width,-w/2-sign*u,w/2-sign*u)
    }
    if(l.counter){
      const u=-(w+width+.26)/4
      field.opening(x+c*u+s*d/2,z-s*u+c*d/2,c,s,(w-width)/2-.39,-w/2-u,w/2-u)
    }
    if(use==='rack'||use==='hat')for(const k of [-1,1])
      field.opening(x+k*c*w/2,z-k*s*w/2,-k*s,k*c,d-.26,-d/2,d/2)
  }
}
const clearings=redbirdLaneLots.map(({x,z,w,d,side,over})=>
  [x,z,(side%2?d:w)/2+over+.28,(side%2?w:d)/2+over+.28])
for(const [x,z,a,b,w=.62] of [...redbirdLanePaths,...redbirdLaneWalls])
  clearings.push([(x+a)/2,(z+b)/2,Math.abs(x-a)/2+w/2+.36,Math.abs(z-b)/2+w/2+.36])
export function redbirdLaneClearing(x,z){
  if(x< -48||x>34||z<711||z>782)return false
  return clearings.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}

function tour(key,name,route){
  const points=[]
  for(const stop of route){
    if(Array.isArray(stop)){points.push(stop);continue}
    const reverse=stop.startsWith('<')
    const l=redbirdLaneLots.find(o=>o.id==='redbird-lane/'+(reverse?stop.slice(1):stop))
    const [c,s]=facing(l),{front,stair,d,back}=l
    const at=(u,v)=>[l.x+c*u+s*v,l.z-s*u+c*v]
    const r=d/2+.9
    const foot=at(front,r),exit=back==null?foot:at(back,-r)
    points.push(reverse?exit:foot,[...at(front,0),...at(stair?-.59*stair:-l.w*.31,.32),-.2,0,.85])
    if(stair){
      const bottom=at(stair,3.16),top=at(stair,-3.16),landing=at(0,-3.16)
      points.push(at(0,3.16),bottom,[...top,...at(stair,-5),.29],landing,
        [...at(0,0),...at(-stair*.78,0),-.17,0,1],
        [...at(0,2.91),...at(0,16),-.21,0,1.1],
        landing,top,[...bottom,...at(stair,5),-.46],at(0,3.16))
    }
    points.push(reverse?foot:exit)
  }
  const path=points.map((p,i)=>{
    if(p.length>2)return p
    const [x,z]=points[i+1]??points[i-1]
    return [...p,x,z,.06]
  })
  return {id:'redbird-lane/walk/'+key,name,path}
}
export const redbirdLaneWalks=[
  tour('north','朱雀门南看竹笠油伞',[
    [0,710,0,600,.14],[0,716],'north/rack','north/hat',[25.05,716],'north/tea',
    [25.05,716],'north/oil',[25.05,716],[18.2,716],[11.7,716],[0,716],[0,722.54]
  ]),
  tour('west','穿箱笼铺入后坊登留宿楼',[
    [0,722.54],'west/hat',[-17.95,722.54],[-17.95,723.61],'west/oil',
    [-17.95,723.61],[-17.95,722.54],[0,722.54],[0,724,-13,732,.1,0,.8],[0,732],
    'west/trunk','west/bind',[-27.9,732],[-27.9,728.85],'west/inn',[-39.4,728.85],
    'west/tea',[-39.4,728.85],[-33.65,728.85],
    [-27.9,728.85],[-27.9,732],[-23,732],[-17.95,732],[-17.95,741.8]
  ]),
  tour('broth','行厨过穿廊访东西汤饼铺',[
    [-17.95,741.8],[-17.95,741.08],'west/stove',[-17.95,741.08],[-17.95,741.8],
    '<west/rack',[0,741.8],[0,751.25],'west/broth','west/seat',[-16,751.25],
    [-16,741.8],[0,741.8],[0,753.4],
    'east/broth','east/stove',[15.9,753.4],[0,753.4],[0,762.81]
  ]),
  tour('hall','看街食楼与夹巷歇脚院',[
    [0,762.81],'east/hat','east/oil',[15.9,762.81],[15.9,767],[24.05,767],
    'east/rack','east/tea',[24.05,773],[24.05,767],[0,767],[0,774.68],
    'east/hall',[0,774.68],[0,781,0,600,.12]
  ])
]
