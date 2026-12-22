import {facing} from './bearing.js'
import {dwellingTypes} from './householdPlan.js'
import {distance} from './survey.js'
import {watchLanes} from './scarp.js'

// The fallow strip j=11 reaches the west patrol road. Cross the moat
// between the two clumps of rushes, south of the scarp tree at -727.78.
export const sericultureBridge={id:'sericulture/bridge',x:-3610.3,z:-721.2,span:14.8,width:4.3}
const bankZ=sericultureBridge.z
const patrol=watchLanes.find(l=>distance(-3580,bankZ,l)<1)
const mouth=[patrol[0]+(bankZ-patrol[1])*(patrol[2]-patrol[0])/(patrol[3]-patrol[1]),bankZ]
const east=[mouth,[-3619,bankZ],[-3625,-734],[-3630,-734],[-3640,-734],[-3658,-734],
  [-3661,-734],[-3673,-734],[-3685,-747],[-3697,-755],[-3716,-767]]
const hollow=[east.at(-1),[-3716,-745],[-3716,-728],[-3716,-725],[-3730,-725]]
const bend=[east.at(-1),[-3738,-767],[-3755,-784],[-3761,-790],[-3766,-790],[-3776,-790],
  [-3789,-790],[-3797,-794],[-3808,-794],[-3820,-797],[-3837,-801]]
const ridge=[bend.at(-1),[-3852,-801],[-3858,-801],[-3870,-801],[-3880,-801],
  [-3882,-804],[-3890,-804],[-3895,-804],[-3900,-804],[-3919,-809],[-3931,-818],[-3938,-827],[-3954,-828],[-3968,-838],[-3982,-838]]
const north=[ridge.at(-1),[-3982,-858],[-3982,-870],[-3981,-870],[-3968,-870]]
const rise=[ridge.at(-1),[-3993,-838],[-4002,-843],[-4007,-854],[-4013,-854],
  [-4019,-854],[-4027,-861],[-4034,-861],[-4039,-861],[-4057,-859],[-4071,-870],[-4080,-870],[-4082,-870]]
const croft=[rise.at(-1),[-4082,-861],[-4082,-850],[-4076,-850]]
const grove=[rise.at(-1),[-4088,-870],[-4102,-875],[-4110,-875],[-4116,-875],
  [-4121,-875],[-4129,-872],[-4135.3,-872.1],[-4140.6,-872.35]]
export const sericulturePaths=[],sericultureWalls=[],sericultureLots=[]
function trace(points,width,kind){
  for(let i=1;i<points.length;i++){
    const line=[...points[i-1],...points[i]]
    line.id='sericulture/'+(kind??'path')+'/'+line.join('/')
    if(width){
      line.push(width)
      sericulturePaths.push(line)
    }else{
      line.prototype=kind
      sericultureWalls.push(line)
    }
  }
}
for(const route of [east,bend,ridge,rise,grove.slice(0,-1)])trace(route,2.85)
// Beyond the exchange the cart track narrows to a footpath between
// the two original rows of pollards, inside the old planting envelope.
trace(grove.slice(-2),1.82)
for(const branch of [hollow,north,croft])trace(branch,2.58)

// The two long cross-aisles carry baskets between courts. At the other
// workshops the household path stops at the apron of the work room.
const types={
  ...dwellingTypes,
  exchange:{name:'换筐歇担架',w:9,d:4.6,h:3.48,half:2.04,rise:1.22,hip:.62,tint:0x96816a},
  nursery:{name:'通风蚕箔房',w:12.8,d:7.4,h:4.34,half:2.18,rise:2.24,hip:.16,tint:0x747572},
  reel:{name:'煮茧缫车厢',w:10.6,d:6.2,h:3.93,half:1.82,rise:1.81,hip:.38,tint:0x706960},
  home:{name:'采桑人家',w:11.6,d:6.4,h:4.12,half:1.65,rise:2.07,hip:.28,tint:0x757976}
}
function yard(key,name,rows){
  const site='sericulture/'+key
  const lots=rows.map(([use,x,z,side,junction,via=[]])=>{
    const spec=types[use],{w,d,bays,half}=spec,[c,s]=facing({side})
    const entry=[x+s*(d/2+1),z+c*(d/2+1)]
    const through=use==='exchange'||use==='nursery'
    const width=half?2*half-.26:use==='range'?w-.26:w/bays-.23
    const setback=use==='loft'?1.41:use==='home'?1:half||use==='range'?0:.79
    const deck=use==='loft'?[.16,3.56]:[.16]
    const prototype=(half?'sericulture/':'li/')+use
    const id=site+'/'+use+'/'+x+'/'+z
    if(junction)trace([junction,...via,entry],Math.min(via.length?1.82:2.3,width))
    return {...spec,id,site,use,x,z,side,entry,junction,via,through,width,setback,prototype,levels:deck.length,deck}
  })
  sericultureLots.push(...lots)
  return {id:site,name,lots}
}
export const sericultureCourts=[
  yard('bank','濠外东场',[
    ['exchange',-3630,-734,1],['loom',-3640,-743,0,[-3640,-734]],
    ['hall',-3658,-745,0,[-3658,-734]],['range',-3661,-726,2,[-3661,-734]]
  ]),
  yard('hollow','树隙下院',[
    ['range',-3735,-728,1,[-3716,-728]],['reel',-3708,-725,3,[-3716,-725]],
    ['loft',-3730,-716,2,[-3730,-725]]
  ]),
  yard('bend','弯垄养蚕院',[
    ['exchange',-3766,-790,1],['loom',-3776,-799,0,[-3776,-790]],
    ['home',-3789,-800,0,[-3789,-790]],['nursery',-3808,-786,2,[-3808,-794]]
  ]),
  yard('ridge','长埂缫丝院',[
    ['range',-3837,-807,0,[-3837,-801]],['loft',-3852,-809,0,[-3852,-801]],
    ['reel',-3858,-794,2,[-3858,-801]],['exchange',-3870,-801,1],
    ['range',-3882,-811,0,[-3882,-804]],['loom',-3890,-796,2,[-3890,-804]],
    ['home',-3895,-813,0,[-3895,-804]]
  ]),
  yard('north','北坳双进',[
    ['loft',-3954,-819,2,[-3954,-828]],['nursery',-3982,-858,0],
    ['hall',-3981,-878,0,[-3981,-870]],['range',-3968,-886,0,[-3968,-870]]
  ]),
  yard('rise','坡上桑户',[
    ['exchange',-4013,-854,1],['range',-4027,-869,0,[-4027,-861]],
    ['loom',-4034,-852,2,[-4034,-861]],['home',-4039,-873,0,[-4039,-861]]
  ]),
  yard('croft','西梢箔院',[
    ['hall',-4080,-879,0,[-4080,-870]],['nursery',-4082,-861,2],
    ['loom',-4098,-850,1,[-4082,-850]],['reel',-4070,-850,3,[-4076,-850]],
    ['loft',-4076,-837,2,[-4076,-850]]
  ]),
  yard('grove','桑口交叶场',[
    ['range',-4116,-885,0,[-4110,-875],[[-4110,-881.1],[-4116,-881.1]]],['exchange',-4116,-875,1]
  ])
]

const wall=(...p)=>trace(p,0,'earth')
const hurdle=(...p)=>trace(p,0,'hurdle')
wall([-3634,-738],[-3634,-748],[-3647,-748])
wall([-3654,-750],[-3668,-750],[-3668,-741])
hurdle([-3669,-731],[-3669,-723.5],[-3666,-723.5],[-3666,-722.2],[-3655,-722.2],[-3655,-729])
wall([-3740,-724],[-3740,-709],[-3719,-709],[-3719,-720])
hurdle([-3713,-733],[-3703,-733],[-3703,-721])
wall([-3778,-804],[-3781,-804],[-3781,-805],[-3797,-805],[-3797,-798])
hurdle([-3799,-790],[-3799,-780],[-3805,-780])
hurdle([-3811,-780],[-3816,-780],[-3816,-787])
wall([-3832,-805],[-3832,-813],[-3842,-813],[-3842,-815],[-3863,-815],[-3863,-805])
hurdle([-3850,-798],[-3850,-788],[-3865,-788],[-3865,-795])
wall([-3876,-807],[-3876,-816],[-3886,-816],[-3886,-818],[-3903,-818],[-3903,-809])
hurdle([-3884,-799],[-3884,-791],[-3897,-791])
wall([-3943,-824],[-3943,-813],[-3961,-813])
wall([-3989,-867],[-3989,-881])
wall([-3986,-883.5],[-3973,-883.5],[-3973,-891],[-3963,-891],[-3963,-879])
hurdle([-3991,-842],[-3991,-864],[-3984,-864])
hurdle([-3980,-864],[-3973,-864],[-3973,-849])
wall([-4022,-865],[-4022,-872.8],[-4031,-872.8])
wall([-4035,-878],[-4047,-878],[-4047,-866])
hurdle([-4026,-855],[-4026,-847.5],[-4039,-847.5])
wall([-4089,-874],[-4089,-884.5],[-4071,-884.5],[-4071,-876])
wall([-4086,-841],[-4086,-831.6],[-4065.6,-831.6],[-4065.6,-840],[-4065,-840],[-4065,-857],[-4073,-857])
hurdle([-4103,-856],[-4103,-844],[-4090,-844])
hurdle([-4091,-858],[-4091,-867],[-4084,-867])
hurdle([-4080,-867],[-4074,-867],[-4074,-862])
wall([-4122,-880],[-4122,-888.8],[-4109,-888.8],[-4109,-884])

export function sericultureDaylight(field){
  for(const lot of sericultureLots){
    const {x,z,w,d,width,through,setback}=lot,[c,s]=facing(lot)
    for(const t of through?[1,-1]:[1]){
      const v=t*(d/2-setback)
      field.opening(x+s*v,z+c*v,c*t,s*t,width,-w/2,w/2)
    }
  }
}

// Clear the actual footprints and tread only. The two pockets beside
// the spine have planted strips just beyond the returns of their walls.
const cells=new Map(),cell=x=>Math.floor(x/24)
function reserve(x,z,w,d,line){
  for(let i=cell(x-w);i<=cell(x+w);i++)for(let j=cell(z-d);j<=cell(z+d);j++){
    const key=i*1024+j
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push({x,z,w,d,line})
  }
}
for(const {x,z,side,w,d} of sericultureLots)reserve(x,z,(side%2?d:w)/2+1.12,(side%2?w:d)/2+1.12)
for(const l of [...sericulturePaths,...sericultureWalls]){
  const [x,z,a,b,width=.5]=l,r=width/2+.54
  reserve((x+a)/2,(z+b)/2,Math.abs(x-a)/2+r,Math.abs(z-b)/2+r,l)
}
export function sericultureClearing(x,z){
  const list=cells.get(cell(x)*1024+cell(z))
  if(list)for(const o of list){
    if(Math.abs(x-o.x)>o.w||Math.abs(z-o.z)>o.d)continue
    if(!o.line||distance(x,z,o.line)<=(o.line[4]??.5)/2+.54)return true
  }
  return false
}

export function sericultureVisit(lot){
  const {x,z,d,through,levels,use}=lot,[c,s]=facing(lot)
  const inside=[[0,d/2+1],[0,0]]
  if(through){
    if(use==='nursery')inside.push([1.32,0],[0,-1.42])
    inside.push([0,-d/2-1])
  }else if(use==='reel'){
    inside.push([-1.49,0],[1.45,0],[0,1.24],inside[0])
  }else{
    if(use==='home')inside.push([1.43,-.38])
    if(levels===2)inside.push([-5.8,0],[-5.8,-2.46],[1.66,-2.46],[1.66,1.9],[0,1.9])
    inside.push(...inside.slice(0,-1).reverse())
  }
  return inside.map(([a,b])=>[x+c*a+s*b,z-s*a+c*b])
}

// The walk uses the same surveyed junctions as the dirt tracks. Stay
// on the centre line of the exchange sheds, turning to look at the loads.
function tour(key,name,route){
  const points=[],seen=new Set()
  for(const [index,p] of route.entries()){
    const [x,z]=p
    points.push(p)
    if(!index)continue // the preceding walk already visited this junction
    for(const lot of sericultureLots){
      if(lot.junction?.[0]!==x||lot.junction[1]!==z||seen.has(lot))continue
      seen.add(lot)
      const visit=sericultureVisit(lot)
      if(lot.through)visit.push(...visit.slice(0,-1).reverse())
      const [c,s]=facing(lot)
      for(const stop of visit){
        const u=(stop[0]-lot.x)*c-(stop[1]-lot.z)*s
        if(stop.length===2&&lot.half&&Math.abs(u)>1){
          const look=Math.sign(u)*3.3
          stop.push(lot.x+c*look,lot.z-s*look,-.23,0,1.06)
        }
      }
      points.push(...lot.via,...visit,...lot.via.slice().reverse(),p)
    }
  }
  const path=[]
  for(const [i,stop] of points.entries()){
    const [x,z]=stop
    if(stop.length>2){path.push(stop);continue}
    const [a,b]=points[i+1]??points[i-1]
    const n=points[i+1]?Math.ceil(Math.hypot(x-a,z-b)/20):1
    const room=sericultureLots.find(l=>l.x===x&&l.z===z)
    const [c,s]=room?facing(room):[0,0]
    for(let j=0;j<n;j++)path.push([x+(a-x)*j/n,z+(b-z)*j/n,
      room&&!j?x+3*c:a,room&&!j?z-3*s:b,room?-.19:.06,0,room&&!j?.76:0])
  }
  return {id:'sericulture/walk/'+key,name,path}
}
const returnAlong=route=>[...route,...route.slice(0,-1).reverse()]
export const sericultureWalks=[
  tour('bank','西城巡道过濠入换筐场',east),
  tour('hollow','穿老树下院看缫车登寝楼',returnAlong(hollow)),
  tour('bend','循弯垄进箔房',bend),
  tour('ridge','过长埂缫丝院到北坳',ridge.slice(0,-1)),
  tour('north','穿蚕房进北院',[ridge.at(-2),...returnAlong(north)]),
  tour('rise','上坡访采桑人家',rise.slice(0,-1)),
  tour('croft','入西梢箔院登楼',[rise.at(-2),...returnAlong(croft)]),
  tour('grove','歇担换筐至桑林口',grove)
]
