import {seasonDesk,ritesWall} from './mingRites.js'
import {meshWriter} from '../architecture/mesh.js'
import {place} from '../craft.js'
import {split} from '../architecture/storeyLining.js'

// Direction, lower tread centreline start, upper end and usable half width.
// All dimensions in a hall's local frame. The Ming Hall changes sides.
const runs={
  大庆殿:[[5.14,4.19,18.14,4.19,.748]],
  紫宸殿:[[3.18,3.54,13.23,3.54,.63]],
  明堂:[[5.07,4.55,5.07,-3.49,.691],[-4.71,-2.57,-4.71,2.57,.67]],
  崇政殿:[[2.24,2.53,9.91,2.53,.663]],
  太子宫:[[2.23,2.49,10.12,2.49,.659]],
  天章阁:[[5.76,1.825,-1.13,1.825,.649]],
  宝文阁:[[5.61,1.775,-.97,1.775,.621]]
}
const dark=0x40241e,red=0x863022,gold=0xc09451,wood=0x986344,green=0x365f53,ivory=0xe2c68e
const sides=[-1,1]
export function floorsFor({name,w,d,h,eave,type}){
  const specs=runs[name]
  if(!specs)return []
  const cut=type==='library'?1.38:type==='ritual'?2.74:type==='state'?2.32:1.79
  const lift=type==='library'?4.2:type==='state'?3.66:type==='ritual'?3.78:3.57
  return specs.map(([x,z,a,b,half],i)=>{
    const low=i?h+eave:h,floor=h+eave+i*lift
    const steps=Math.ceil((floor-low)/.209),run=Math.hypot(a-x,b-z)/steps
    const dx=Math.sign(a-x),dz=Math.sign(b-z)
    return {low,floor,lift,w:w-cut*(i+1),d:d-cut*(i+1),flight:{x,z,dx,dz,half,steps,run}}
  })
}

// Carve the same opening through roof collision, ceiling, transverse beams
// and floorboards. Keep the roof skirt outside the walls walkable.
export function loftCeiling(m,level,w,d,bays){
  const {floor:y,flight:f}=level
  split(w,d,f,(x,z,a,b)=>m.box(x,y-.13,z,a,.19,b,dark))
  const a=f.x+f.dx*f.steps*f.run,b=f.z+f.dz*f.steps*f.run
  const x0=Math.min(f.x,a)-Math.abs(f.dz)*f.half,x1=Math.max(f.x,a)+Math.abs(f.dz)*f.half
  const z0=Math.min(f.z,b)-Math.abs(f.dx)*f.half,z1=Math.max(f.z,b)+Math.abs(f.dx)*f.half
  for(let i=1;i<bays;i++){
    const x=w*(i/bays-.5)
    for(const [lo,hi] of x<x0-.1||x>x1+.1?[[-d/2,d/2]]:[[-d/2,z0],[z1,d/2]]){
      m.box(x,y-.31,(lo+hi)/2,.2,.23,hi-lo,red)
      m.box(x,y-.445,(lo+hi)/2,.13,.045,hi-lo,gold)
    }
  }
}

function flight(level,m,block){
  const {floor:y,low,flight:f}=level
  const {x,z,dx,dz,half,steps:n,run}=f,rise=(y-low)/n
  function at(t,v,h){return [x+dx*t-dz*v,h,z+dz*t+dx*v]}
  function board(t,v,along,cross,h,height,color){
    const [a,,b]=at(t,v,h),w=dx?along:cross,d=dx?cross:along
    if(block)block(a,b,w,d,h,h-height)
    else m.box(a,h-height/2,b,w,height,d,color)
  }
  for(let i=0;i<n;i++){
    const t=run*(i+.5),h=low+rise*(i+1)
    board(t,0,run,half*2,h,rise,wood)
    if(m)board(i*run+.01,0,.042,half*2,h+.002,.031,gold)
  }
  for(const s of sides){
    const v=half*s
    if(m){
      for(const h of [.024,1])m.beam(at(0,v,low+h),at(run*n,v,y+h),.106,.123,red,'wood',true)
      board(n*run/2,v,n*run,.11,y+1,.103,red)
      for(let i=0;i<=n;i++){
        const w=i%4?.042:.088
        board(i*run,v,w,w,low+i*rise+.96,.97,wood)
        board(i*run,v,w,w,y+.96,.97,red)
      }
    }else{
      // Keep headroom below the rising stringer over the central aisle.
      for(let i=0;i<n;i++){
        const [a,,b]=at((i+.5)*run,v,0)
        block(a,b,dx?run:.116,dx?.116:run,y+1,low+i*rise-.043)
      }
    }
  }
  if(block)board(0,0,.12,2*half,y+1,1,red)
  else{
    board(0,0,.12,2*half,y+1,.105,red)
    for(const i of [-2,-1,0,1,2])board(0,i*.231,.063,.063,y+.96,.97,red)
  }
}

// The collections are documented. Casework and handling stations are
// interpretive, with no imitation of an imperial hand or invented text.
function archiveCabinet(m,y,z,tian){
  const lacquer=tian?0x963c28:0x315653
  for(const s of sides){
    m.box(s*1.237,y+1.245,z,.124,2.49,.57,wood)
    m.box(0,y+1.245+s*1.119,z,2.63,.19,.606,lacquer)
    m.box(0,y+1.245+s*1.119,z+.31,2.59,.023,.018,gold)
  }
  m.box(0,y+1.245,z-.24,2.35,2.08,.081,dark)
  for(const s of sides){
    const x=s*.583
    m.box(x,y+1.245,z+.168,1.154,2.026,.088,lacquer)
    m.panel('courtSilk',x,y+1.245,z+.216,.946,1.812,tian?0xb47542:0x79a595,[0,0,2,4])
    for(const a of sides){
      m.box(x+.473*a,y+1.245,z+.228,.024,1.86,.022,gold)
      m.box(x,y+1.245+.918*a,z+.228,.96,.023,.022,gold)
      m.box(x+s*.471,y+1.245+a*.67,z+.25,.211,.07,.021,gold)
    }
    m.box(s*.091,y+1.245,z+.248,.15,.271,.043,gold)
    m.box(s*.091,y+1.245,z+.29,.043,.162,.032,dark)
  }
}

function archiveDesk(m,x,h,b,tian){
  const box=(u,v,z,w,a,d,c,layer)=>m.box(x+u,h+v,b+z,w,a,d,c,layer)
  box(0,.009,0,2.32,.018,.898,tian?green:red,'courtSilk')
  for(const s of sides)box(0,.02,s*.421,2.31,.004,.016,gold)
  if(tian){
    // Unfastened book case and a tied volume beside it.
    box(.38,.058,0,1.26,.08,.75,red)
    for(const s of sides){
      box(.38,.153,s*.353,1.26,.17,.044,wood)
      box(.38+s*.606,.153,0,.048,.17,.67,wood)
    }
    for(let i=0;i<3;i++){
      const y=.098+.066*i
      box(.38,y+.027,0,1.069,.054,.567,ivory,'mulberry')
      box(.38,y+.059,0,1.106,.012,.592,0x74928a,'mulberry')
    }
    box(.71,.2985,-.071,.119,.005,.364,ivory,'paper')
    box(-.698,.148,0,.61,.26,.71,0xc49350,'loom')
    const v=h+.279
    m.quad('courtSilk',ivory,[x-1,v,b+.35],[x-.396,v,b+.35],[x-.396,v,b-.35],[x-1,v,b-.35],[0,0,2,2])
    for(const a of sides)box(-.698+a*.176,.15,0,.034,.266,.725,dark)
  }else{
    box(.296,.041,0,1.32,.038,.72,0xdcc391,'loom')
    const u=x+.296,y=h+.062
    m.quad('landscape',0xffedd0,[u-.56,y,b+.296],[u+.56,y,b+.296],[u+.56,y,b-.296],[u-.56,y,b-.296],[0,.38,1,.91])
    for(const s of sides){
      const a=u+s*.654
      m.beam([a,y+.014,b-.423],[a,y+.014,b+.423],.076,.076,gold,'gilt',true)
      m.beam([a,y+.014,b-.352],[a,y+.014,b+.352],.112,.111,ivory,'mulberry',true)
      const z=b+s*.144
      m.beam([x-1.073,y+.042,z],[x-.504,y+.042,z],.165,.165,s<0?green:ivory,'loom',true)
      for(const a of [-.937,-.646])box(a,.105,s*.144,.026,.176,.176,dark)
    }
  }
}

function furnish(name,level,m,block,upper){
  const {floor:y,w,d}=level
  function put(x,z,a,b,h,draw){if(block)block(x,z,a,b,y+h,y);else draw()}
  function books(x,h,z,n){
    for(let j=0;j<n;j++){
      m.box(x+.03*(j%2),h+j*.082+.041,z,.57,.082,.352,[green,red,dark][j%3])
      m.box(x+.03*(j%2),h+j*.082+.041,z+.177,.53,.051,.009,ivory)
    }
  }
  function shelf(x,z){
    put(x,z,2.64,.612,2.49,()=>{
      m.box(x,y+1.258,z-.256,2.61,2.46,.077,dark)
      for(const a of sides)m.box(x+a*1.26,y+1.25,z,.12,2.5,.61,red)
      for(let j=0;j<5;j++){
        const h=y+.185+j*.562
        m.box(x,h,z,2.59,.077,.606,wood)
        if(j<4)for(let k=-1;k<=1;k++)books(x+k*.733,h+.039,z,2+(j+k+2)%4)
      }
    })
  }
  const library=name==='天章阁'||name==='宝文阁'
  const state=name==='大庆殿'||name==='紫宸殿',ritual=name==='明堂'
  const z=-d*.192
  if(library){
    const back=-d/2+.631
    shelf(-3.731,back)
    put(0,back,2.64,.612,2.49,()=>archiveCabinet(m,y,back,name==='天章阁'))
    shelf(3.731,back)
  }else if(ritual){
    const back=-d/2+.69
    put(0,back,4.27,.78,2.72,()=>ritesWall(m,y,back,upper))
  }else{
    for(const s of sides)shelf(s*w*.321,-d/2+.615)
  }
  function desk(x,b){
    put(x,b,2.62,1.072,1.46,()=>{
      for(const a of sides)for(const t of sides)m.box(x+a*1.167,y+.363,b+t*.396,.106,.726,.101,red)
      m.box(x,y+.764,b,2.62,.114,1.072,wood)
      m.box(x,y+.616,b,2.487,.181,.875,dark)
      const h=y+.821
      if(library)archiveDesk(m,x,h,b,name==='天章阁')
      else if(ritual&&!upper)seasonDesk(m,h,b)
      else if(ritual){
        m.lathe(x,h,b,[[.17,0],[.09,.22],[.36,.28],[.314,.618],[.25,.569],[0,.48]],gold,'gilt',20)
        for(const a of sides)m.lathe(x+a*.981,h,b,[[.13,0],[.078,.23],[.162,.31],[0,.316]],green,'wood',14)
      }else{
        books(x-.796,h,b,name==='太子宫'?2:4)
        m.box(x+.354,h+.012,b,1.342,.024,.714,ivory)
        for(const a of sides)m.box(x+.354+a*.685,h+.036,b,.052,.072,.88,gold)
        for(let j=-3;j<=3;j++)m.box(x+.327+j*.134,h+.026,b,.034,.005,.323+.172*Math.cos(j*4),dark)
        m.beam([x+.223,h+.051,b+.188],[x+.453,h+.051,b-.194],.023,.022,inkColor,'wood',true)
      }
    })
  }
  desk(0,z)
  if(state)for(const a of sides)desk(a*w*.316,-d*.095)
  if(m&&!library&&!ritual){
    const n=state?5:3
    for(let j=0;j<n;j++){
      const x=1.429*(j-(n-1)/2),b=-d/2+.232
      m.panel('courtSilk',x,y+1.729,b,1.376,2.591,green,[0,0,2,3])
      m.panel('landscape',x,y+1.742,b+.008,1.177,2.126,ivory)
      for(const a of sides)m.box(x,y+1.729+a*1.295,b+.019,1.446,.066,.064,dark)
    }
  }
}
const inkColor=0x30221e

export function fitLoft(hall,m,block){
  const levels=floorsFor(hall)
  for(const [i,level] of levels.entries()){
    const {w,d,floor,lift,flight:f}=level
    split(w,d,f,(x,z,a,b)=>{
      if(block)block(x,z,a,b,floor,floor-.244)
      else{
        const n=Math.ceil(b/.381)
        for(let j=0;j<n;j++)m.box(x,floor-.039,z+b*((j+.5)/n-.5),a,.078,b/n-.003,j%3?wood:0x845036)
      }
    })
    flight(level,m,block)
    furnish(hall.name,level,m,block,i>0)
    if(block){
      for(const s of sides){
        block(s*(w/2-.082),0,.193,d,floor+lift,floor)
        block(0,s*(d/2-.082),w,.193,floor+lift,floor)
      }
    }else if(i===levels.length-1)m.box(0,floor+lift-.116,0,w,.17,d,dark)
  }
}

export function mountLofts(halls,props,materials){
  for(const hall of halls){
    if(!runs[hall.name])continue
    const m=meshWriter(materials)
    fitLoft(hall,m,null)
    const obj=place(props,m.finish(hall.name+'·楼上'),hall.x,0,hall.z)
    obj.userData.loft=true
  }
}
