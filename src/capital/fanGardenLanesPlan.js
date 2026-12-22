import {facing,yawOf} from './bearing.js'
import {registryWardLots,registryPoint,registryStation,registryStair} from './registryWardPlan.js'

// Fictional trades north of the fan painters' garden. Retain each registry
// frame's existing prototype, fitted room, stair hand and door spacing.
const prefix='fan-garden-lanes/'
const frames=new Map(registryWardLots.map(({id,u,x,z,yaw,side,...l})=>[l.use,l]))
export const fanGardenLanesLots=[],fanGardenLanesPaths=[],fanGardenLanesWalls=[],fanGardenLanesWalks=[]
function wall(key,x,z,a,b){
  fanGardenLanesWalls.push(Object.assign([x,z,a,b],{id:prefix+'wall/'+key}))
}

// A pair turns the guide, a named plot visits a wing or crosses a hall.
// A null leaves the previous leg on existing ground, e.g. under trees
// or across a street. Terrain lays the exported strips exactly once.
function tour(key,name,...steps){
  const points=[]
  let prev
  function pave(next){
    if(!prev)return
    const [x,z]=prev,[a,b]=next
    if(Math.hypot(x-a,z-b)<.1)return
    const id=prefix+'path/'+key+'/'+prev.join('/')+'/'+next.join('/')
    fanGardenLanesPaths.push(Object.assign([x,z,a,b,1.48],{id}))
  }
  for(const step of steps){
    if(!step){prev=null;continue}
    if(step.length===2){
      pave(step)
      points.push(step)
      prev=step
      continue
    }
    const [use,x,z,side]=step
    const l={...frames.get(use),id:prefix+key+'/'+use,x,z,side,yaw:yawOf({side})}
    fanGardenLanesLots.push(l)
    const at=(u,v)=>registryPoint(l,u,v),sill=l.d/2+.28,front=at(0,sill+.72)
    pave(at(0,sill))
    const mid=[x,z],{x:u,landing:v}=registryStair(l)
    const flight=[at(0,v),at(u,v),at(u,-v),at(0,-v)]
    points.push(front,mid)
    for(let j=1;j<l.levels;j++)points.push(...flight,mid)
    const station=registryStation(l,l.levels-1)
    points[points.length-1]=[x,z,...at(station.x,station.z),
      Math.atan2(station.height-1.67,Math.hypot(station.x,station.z)),0,l.levels>1?1.15:.45]
    flight.reverse()
    for(let j=1;j<l.levels;j++)points.push(...flight,mid)
    if(l.through){
      points.push(at(0,-sill-.72))
      prev=at(0,-sill)
    }else points.push(front,prev)
  }
  const path=[]
  for(const [i,p] of points.entries()){
    const [x,z]=p,[a,b]=points[i+1]??points[i-1]
    path.push(p.length>2?p:[x,z,a,b,.025])
    if(i===points.length-1)break
    const count=Math.ceil(Math.hypot(a-x,b-z)/22)
    for(let j=1;j<count;j++)path.push([x+(a-x)*j/count,z+(b-z)*j/count,a,b,.025])
  }
  fanGardenLanesWalks.push({id:prefix+'walk/'+key,district:'扇园北巷',name,path,budget:key==='paint'?300:180})
}

// Borrow the last lane east of the palace. Work starts beyond the old
// trees at x=736. The water shed leads out to the first blind alley.
const silk=[793,-2001],garden=[917,-2001],paper=[1100,-2001],fork=[1150,-2010]
tour('silk','官街东口·绢行夹巷与衣箱楼',
  [668,-2001],null,[668,-2016],null,[736,-2016],
  [741,-2016],['bowl',741,-2011,2],[751,-2016],['box',751,-2012,2],
  [754,-2016],['reed',760,-2016,3],[769,-2016],['bag',769,-2012.8,2],
  [781.5,-2016],['loom',781.5,-2009,2],[791,-2016],['stitch',791,-2021.5,0],
  [791.8,-2016],['water',791.8,-2010,2],[791.8,-2004],[793,-2004],null,silk)
wall('cases',736.5,-2007.4,744,-2007.4)
wall('loom',775.6,-2013.5,775.6,-2003.5)
wall('reed',760,-2021,760,-2025)

// The second turn passes under the old grove. Keep the western yard
// open to the existing doors behind the mounting shop.
tour('mount','林下扇作·晾纸过廊与裱画楼',
  silk,null,[797,-2004],null,[797,-2017.7],[819,-2017.7],null,
  [849,-2012.5],null,[856,-2012.5],['paste',856,-2007,2],
  [865.5,-2012.5],['glue',865.5,-2009,2],[869,-2012.5],[869,-2014],
  ['shade',873.5,-2014,3],[878,-2014],[878,-2016],[887,-2016],['frame',887,-2009.5,2],
  ['draw',898.5,-2016,3],[903.8,-2016],null,[917,-2016],null,garden)
wall('paste',852,-2003,859,-2003)
wall('frame',881,-2011,881,-2005)
wall('draw',893,-2025,893,-2018)

tour('paper','横街纸行·穿交割楼入装订院',
  garden,null,[917,-2016],null,[922,-2016],['wait',927,-2016,3],
  null,[951,-2016],null,[954,-2017.4],[975,-2017.4],null,[991,-2016],
  [994,-2016],[994,-2013],['trade',1002,-2013,3],[1007.8,-2013],
  [1007.8,-2017],[1013,-2017],['mould',1013,-2013,2],[1026,-2017],['bind',1026,-2009,2],
  [1033,-2017],[1033,-2014],['post',1038,-2014,3],[1051,-2014],['cloth',1051,-2009,2],
  [1056,-2014],[1056,-2016.7],[1064,-2016.7],['kitchen',1064,-2013,2],
  [1069,-2016.7],null,[1089,-2016],null,[1102,-2018],null,[1102,-2004],null,paper)
wall('bind',1020,-2016,1020,-2011.5)
wall('paper',1032,-2011,1032,-2004)
wall('cloth',1045,-2005.5,1054,-2005.5)

tour('watch','东垣方向·传舍北行至巡铺街口',
  paper,null,[1102,-2004],null,[1102,-2018],null,[1124,-2016],
  [1144,-2016],['lamp',1144,-2012,2],[1150,-2016],fork,[1163,-2010],null,
  [1170,-2011],null,[1173,-2018],['horse',1178,-2018,3],[1185,-2018],
  [1185,-2020],['sentry',1194,-2020,3],[1203,-2020],[1203,-2017],
  [1243,-2017],null,[1249.470866,-2017],null,[1260,-2130])
wall('post',1183,-2025.5,1183,-2021.5)
wall('sentry',1200.4,-2025,1200.4,-2021.5)

// A narrow north-south residential court. The exit turns west beneath
// a mature tree to join the old angled mews, leaving its turning head free.
tour('homes','绢户南里·会亲堂与临窗斋',
  fork,['silk',1150,-2003,2],[1150,-1995],[1147,-1995],
  ['aunt',1147,-1988.5,2],null,[1150,-1995],[1154.8,-1995],[1154.8,-1982],
  [1150,-1982],['walk',1150,-1977,2],
  [1150,-1971],[1152,-1971],['family',1152,-1964,2],
  [1152,-1957],['study',1152,-1951,2],[1146.8,-1957],null,[1145.5,-1946],
  [1129,-1946],null,[1126.598707,-1946])
wall('silk',1143,-2008,1143,-1997)
wall('home',1158,-2006,1158,-1991)
wall('family',1144,-1974,1144,-1967)

// Follow the existing zigzag from the bamboo porch, then enter the
// drawing court from the south and return via its west-facing gate.
tour('paint','扇园竹骨廊外·过开卷阁北上纸行',
  [905,-1728],null,[900.81,-1749.22],null,[984.55,-1765.76],null,
  [979.49,-1791.37],null,[1008,-1797],null,[1008,-1800.5],[1004.5,-1800.5],
  ['press',1004.5,-1807,0],[1004.5,-1813],[1005,-1813],
  [1005,-1829],[1006,-1829],
  ['poem',1006,-1840,0],[1006,-1847],[995.5,-1847],['music',995.5,-1842.5,2],
  null,[1006,-1847],[1012.3,-1847],[1012.3,-1842.5],['wash',1016.05,-1842.5,3],null,[1012.3,-1847],
  [1012.3,-1850],[1006.5,-1850],['read',1006.5,-1857,0],[1006.5,-1864],
  [994,-1864],['ink',994,-1858,2],null,[1006.5,-1864],[1018,-1864],['tea',1018,-1870,0],
  null,[1006.5,-1864],[1006.5,-1872],['proof',1006.5,-1879.8,0],
  [1000,-1872],['check',994,-1872,1],[989,-1872],[989,-1874.5],
  [972,-1874.5],null,[960,-1872],null,[945.14,-1937.86],null,
  [931.92,-1934.88],null,garden)
wall('press',1001,-1823,1001,-1827)
wall('music',990,-1847,990,-1839)
wall('wash',1012,-1837.3,1018,-1837.3)
wall('ink',990,-1852,998,-1852)
wall('tea',1024,-1876,1024,-1865)
wall('proof',997.8,-1883,997.8,-1877)

export function fanGardenLanesDaylight(field){
  for(const l of fanGardenLanesLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...registryPoint(l,0,t*l.d/2),t*c,t*s,l.pitch-.4,-l.w/2,l.w/2)
  }
}

const strips=fanGardenLanesLots.map(({x,z,roof:{hw,hd},side})=>
  [x,z,(side%2?hd:hw)+.2,(side%2?hw:hd)+.2])
for(const [x,z,a,b,w=.68] of [...fanGardenLanesPaths,...fanGardenLanesWalls])
  strips.push([(x+a)/2,(z+b)/2,(Math.abs(x-a)+w)/2+.14,(Math.abs(z-b)+w)/2+.14])
export function fanGardenLanesClearing(x,z){
  return strips.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}
