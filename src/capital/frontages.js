import {shopRoom} from './shopRoom.js'
import {fixedLayout,setDistanceVisible} from './fixedLayout.js'
import * as T from 'three'
import {streamedRigid} from './instanceRoom.js'
import {meshWriter} from '../architecture/mesh.js'
import {drumBase,brickSkirt,wornStep,wornBay} from '../architecture/masonry.js'
import {corbel,doorLeaf,rafterEnds,railPattern,screen,shutter} from '../architecture/joinery.js'
import {commission,trimBay} from '../architecture/commissions.js'
import {planPlot} from './plots.js'
import {eaveCaps} from '../architecture/tilework.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {tradeFlag,tassel} from '../architecture/shopSigns.js'
import {awning} from '../architecture/southStreet.js'
import {hanging} from '../architecture/shops.js'
import {lintel,wainscot} from '../architecture/carving.js'
import {workshop} from '../architecture/workshops.js'
import {wares,counter,benches} from './wares.js'

const oak=0x965635,ink=0x4e2a20,brass=0xc38e48
const {sin,cos,PI}=Math

export function entry(m,style,open){
  const color=style==='herbs'?0x465b4a:style==='stage'?0x5b3830:style==='silk'?0x873432:0x783e2a
  m.box(0,2.876,.019,9.95,.426,.231,ink)
  m.box(0,2.642,.05,9.94,.072,.271,color)
  m.box(0,3.153,.063,10.08,.136,.324,oak)
  for(const s of [-1,1]){
    if(!open)doorLeaf(m,s*.699,.038,-.116,1.373,s,'shop',color)
    for(const a of [1.45,4.84]){
      const x=s*a
      m.lathe(x,.427,.039,[[.149,0],[.153,.19],[.143,1.89],[.158,2.174],[.179,2.266]],color,'wood',12)
      for(const y of [.531,2.493,2.571])m.lathe(x,y,.039,[[.161,0],[.161,.038]],brass,'wood',12)
      corbel(m,x,3.482,.014,false,false)
    }
    const x=s*3.155
    m.box(x,1.009,.104,3.312,.095,.126,color)
    m.box(x,.951,.101,3.227,.021,.085,brass)
    m.box(x,.282,.073,3.252,.147,.192,ink)
    m.box(x,2.591,-.594,3.289,.115,1.361,oak)
    for(let j=-4;j<=4;j++)m.box(x+.331*j,2.516,-.566,.082,.092,1.436,ink)
  }
}
function carving(m,style){
  lintel(m,style,3.48)
  for(const s of [-1,1]){
    for(const a of [1.45,4.84])drumBase(m,s*a,.039,style)
    wainscot(m,style,s*3.155,.647,.046,3.013,.579)
  }
}
export function sign(m,art,name,side,form){
  const [style,palette,kind]=wares[name]
  const w=name.length===3?2.657:2.148
  if(form==='board'){
    m.box(0,2.943,.212,w+.198,.831,.23,ink)
    for(const s of [-1,1]){
      m.box(0,2.943+s*.357,.331,w+.145,.032,.045,brass)
      m.box(s*(w/2+.054),2.943,.331,.03,.735,.045,brass)
    }
    m.panel('plaque',0,2.943,.333,w,.668,0xffffff,art.label(name,palette))
  }else{
    const count=name.length
    for(const [i,ch] of Array.from(name).reverse().entries()){
      const x=(i-(count-1)*.5)*.881,y=2.936-.084*Math.abs(x)
      m.box(x,3.185,.226,.087,.479,.228,ink)
      m.box(x,y,.313,.826,.827,.139,style==='silk'?0x983d33:ink)
      m.panel('plaque',x,y,.391,.753,.759,0xffffff,art.label(ch,palette))
      if(i===0||i===count-1)tassel(m,x,y-.405,.339,.239)
    }
  }
  // A short drop keeps the fringe above a pedestrian's head.
  if(form!=='quiet')tradeFlag(m,art,side*4.64,3.115,name,palette,.958,.629)
}
function shade(m,variant){
  const side=variant%2?1:-1
  if(variant<4)awning(m,side*3.14,2.861,.232,3.065,1.306,[0xc56e43,0x75aaa0,0xdc936a,0xd0ae7d][variant],variant)
  if(variant===4||variant===5){
    for(let i=-1;i<=1;i++)hanging(m,side*3.143+i*.957,2.585,.196,.936,.37+.127*sin(i+variant),variant-4,.035,true)
  }
  if(variant===6){
    m.box(0,2.619,.298,2.59,.072,.103,oak)
    for(const s of [-1,1])hanging(m,.622*s,2.57,.252,1.193,.519,3,.04,true)
  }
  silkLamp(m,-side*1.465,2.892,.553,variant%3===0?.923:.786)
}
function dwelling(m,n){
  for(const s of [-1,1]){
    const x=s*3.155
    if(n===1&&s<0){
      wornBay(m,x,0,-.012,3.061,82,0xe4d5b6)
      for(let j=0;j<3;j++){
        const px=x+.71*(j-1)
        m.beam([px-.189,.231,.241],[px+.116,2.211-.216*j,.213],.037,.052,oak)
        for(const t of [-1,1])m.beam([px+.083,1.859-.227*j,.213],[px+t*.212,2.102-.193*j,.235],.036,.039,oak)
      }
      continue
    }
    brickSkirt(m,x,0,.018,3.071,131+n)
    m.box(x,.84,.076,3.091,.216,.118,oak)
  }
  wornStep(m,.472,3.043,842+n)
  if(n===0)hanging(m,3.492,2.586,.185,1.633,.641,0,.032,true)
  if(n===1){
    for(let i=0;i<3;i++){
      const x=2.302+.891*i
      m.panel('reed',x,2.308,.185,.865,.635,0xd6ae7d)
      m.box(x,1.993,.185,.9,.035,.052,oak)
    }
  }
  if(n===2)silkLamp(m,-1.44,2.908,.551,.753)
}
function balcony(m,n){
  const color=[0x74382a,0x524232,0x844930][n]
  m.box(0,4.042,.314,10.14,.126,.804,ink)
  for(let j=-3;j<=3;j++)m.box(j*1.58,4.483,.63,.105,.824,.108,color)
  for(let j=-3;j<3;j++)railPattern(m,(j+.5)*1.58,3.942,.63,1.514,false)
  for(const y of [4.159,4.723,4.819])m.box(0,y,.636,9.736,.066,.124,color)
  for(const s of [-1,1]){
    m.box(s*4.745,4.818,.306,.126,.079,.731,ink)
    m.beam([s*4.675,3.473,.069],[s*4.675,4.009,.673],.138,.123,oak)
  }
  if(n===1)for(let j=0;j<3;j++)hanging(m,-3.334+j*.94,4.849,.733,.877,.779-.115*j,j,.042,true)
  if(n===2)for(const s of [-1,1])silkLamp(m,s*3.945,6.654,.508,.857)
}

// Match the piecewise-linear silhouette of the four small-house pitches.
// The drops meet the actual front edge even between the sparse corner vertices.
function eaves(m,wing,house,rolled=false){
  const lift=u=>{
    const a=Math.abs(u),t=.55**4.5
    return wing*(house?(a<.55?t*a/.55:t+(1-t)*(a-.55)/.45):a**4.5)
  }
  if(house&&!rolled)eaveCaps(m,(u,v,h)=>[5*u,lift(u)+h,0],5,0)
  for(const s of [-1,1])for(const [a,b] of [[0,.55],[.55,1]]){
    m.beam([5*a*s,lift(a)-.202,-.033],[5*b*s,lift(b)-.202,-.033],.125,.093,oak)
  }
  rafterEnds(m,8.95,-.63,0,.63,wing,false)
}

// The side and upper window centres follow the bays in distant(). Add
// physical joinery only where the shell actually has a paper opening.
function windowRelief(m,variant){
  if(variant===2){
    m.box(0,-.132,.091,1.17,.058,.074,oak)
    for(const x of [-.471,-.235,0,.235,.471])m.box(x,-.263,.083,.034,.35,.042,ink)
  }else{
    screen(m,0,0,.082,2.04,1.465,4,variant?2:1)
    if(variant)for(const s of [-1,1])shutter(m,s*.758,.008,.127,1.168)
  }
}

// Only the reusable counters use a ten-unit frame. Commissioned pieces
// use metres and each narrow bay has its own origin and width.
// A visible prefix of the instance buffer changes on range crossings only.
export function frontageKits(art,structures){
  const catalogue=new Map()
  let plotId,base
  function add(key,range,b,build,y=0,out=0,w=b.w,yaw=b.yaw){
    if(!catalogue.has(key))catalogue.set(key,{key,range,build,placements:[]})
    const matrix=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(w/10,1,1))
    const x=b.x+sin(yaw)*out,z=b.z+cos(yaw)*out
    y+=base
    matrix.setPosition(x,y,z)
    catalogue.get(key).placements.push({x,y,z,matrix,plotId,shown:false})
  }
  for(const {frontage:b} of structures){
    if(!b)continue
    plotId=b.id
    base=b.base??0
    const {trade,id,shop,w,d,f,seed}=b
    const [style,,display]=trade?wares[trade]:['inn',null,'home']
    const room=shopRoom(b)
    const bench=room?null:benches[display],n=(id>>>7)%3
    const inventory=room==='broth'?'soup':trade?display:['home','shutters','garden'][n]
    const plan=b.design??planPlot(b)
    const at=(u,w)=>({x:b.x+cos(b.yaw)*u,z:b.z-sin(b.yaw)*u,w,yaw:b.yaw})
    const main=at(plan.shift,plan.span),end=at(plan.at,plan.width)
    add('侧间'+plan.room,32,end,m=>trimBay(m,plan.room))
    if(plan.type)add(plan.name,62,b,m=>commission(m,art,b),0,0,10)
    const open=!!bench||!!room
    add('构架'+style+(open?'敞':'闭'),54,main,m=>entry(m,style,open))
    add('陈设'+inventory,33,main,m=>counter(m,art,inventory))
    if(bench)add('作坊'+bench+style,35,main,m=>{
      workshop(m,bench,1.366,-.827)
      wainscot(m,style,0,.627,.022,2.584,.587)
    })
    if(trade){
      const variant=(id>>>16)%7
      add('木雕'+style,23,main,m=>carving(m,style))
      if(!plan.type){
        const side=plan.feature?-Math.sign(plan.projection):1
        const form=plan.feature&&plan.paint%3===0?'quiet':
          ['ink','pots','tea','medicine'].includes(display)||plan.paint%2===1?'board':'split'
        add('招幌'+trade+form+side,66,main,m=>sign(m,art,trade,side,form))
        if(!plan.feature)add('挑棚'+variant,48,main,m=>shade(m,variant))
        else if(plan.feature!=='门灯'){
          add('偏灯'+side,43,main,m=>silkLamp(m,side*1.72,2.824,.523,.778))
        }
      }
    }else{
      add('民居'+n,39,main,m=>dwelling(m,n))
    }
    if(shop){
      const wing=f>1?.477*.83:plan.profile.wing
      add('铺檐'+wing,32,b,m=>eaves(m,wing,false),f>1?3.563:3.85,.91,w+1.82)
    }else{
      const roof=plan.profile
      add((roof.kiln?'椽头':'瓦当')+roof.wing,31,b,m=>eaves(m,roof.wing,true,!!roof.kiln),roof.eave,roof.hd-d/2,2*roof.hw)
      if(f>1){
        const n=plan.type?0:(id>>>5)%3
        add('楼栏'+n,46,b,m=>balcony(m,n))
      }
      const cx=b.x-sin(b.yaw)*d/2,cz=b.z-cos(b.yaw)*d/2
      for(let i=0;i<4;i++){
        const yaw=b.yaw+i*PI/2,span=i%2?d:w,out=(i%2?w:d)/2
        const bays=span>8?3:2,pitch=span/bays
        if(i)add('墙脚',22,{x:cx,z:cz},m=>brickSkirt(m,0,0,-.034,9.94,241),0,out,span,yaw)
        for(let j=i?0:1;j<f;j++)for(let k=0;k<bays;k++){
          const v=(seed+2*k+i+j)%3
          if(i%2&&v===1)continue
          const dx=(k-(bays-1)/2)*pitch
          const center={x:cx+cos(yaw)*dx,z:cz-sin(yaw)*dx}
          add('窗棂'+v,19,center,m=>windowRelief(m,v),4*j+(v===2?2.09:1.882),out,v===2?10:pitch*.65/2.04*10,yaw)
        }
      }
    }
  }
  return catalogue.values()
}

export function drawKit(art,{key,build}){
  const m=meshWriter(art,376+(key.charCodeAt(2)||0))
  build(m)
  return m.finish(key)
}

export function buildFrontages(scene,art,structures,low,archive){
  // Capture signage in exactly the order in which the live kits paint it.
  const labels=[]
  if(archive?.record){
    const label=art.label
    art={...art,label(...args){
      const uv=label(...args)
      labels.push([args,uv])
      return uv
    }}
  }
  const root=new T.Group(),batches=[]
  root.name='汴京百业'
  scene.add(root)
  for(const kit of frontageKits(art,structures)){
    const {key,range,placements}=kit
    labels.length=0
    const group=archive?.get?.(key,art)??drawKit(art,kit)
    archive?.record?.(key,group,art,labels.slice())
    const parts=group.children.map(({geometry,material})=>{
      const mesh=new T.InstancedMesh(geometry,material,placements.length)
      // Bake light from all physical mounts once, independently of the
      // initially empty camera-local instance buffers.
      if(material.userData.glow>1)mesh.userData.lampMounts=placements.map(p=>p.matrix)
      mesh.name=key
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      streamedRigid.add(mesh)
      mesh.count=0
      mesh.visible=false
      mesh.receiveShadow=true
      mesh.castShadow=range>=46&&!material.transparent&&!material.userData.glow
      mesh.layers.set(1)
      root.add(mesh)
      return mesh
    })
    batches.push({parts,placements,range})
  }
  // Streaming changes instance buffers, never the parent mesh transforms.
  fixedLayout(root,true,true)
  return frontageVisibility(batches,low)
}

// Maintain the exact per-placement hysteresis and the original instance
// order. A hidden mount beyond the 12 m margin cannot enter until the eye
// has moved 12 m or zoom has changed. Only repack a changed kit.
export function frontageVisibility(batches,low){
  const near=[],dirty=new Set()
  let x,y,z,lastScale
  function test(batch,a,d2,range){
    const r=range+(a.shown?4:0),visible=d2<r*r
    if(visible!==a.shown){a.shown=visible;dirty.add(batch)}
  }
  return (p,zoom=1)=>{
    const scale=(low?.78:1)*Math.min(1.5,zoom)
    if(scale!==lastScale||(p.x-x)**2+(p.z-z)**2+(p.y-y)**2>=144){
      x=p.x;y=p.y;z=p.z;lastScale=scale
      near.length=0
      for(const batch of batches){
        const r=batch.range*scale
        for(const a of batch.placements){
          const d2=(x-a.x)**2+(z-a.z)**2+(y-a.y)**2
          test(batch,a,d2,r)
          if(d2<=(r+12)**2)near.push({batch,a,r})
        }
      }
    }else{
      for(const {batch,a,r} of near)test(batch,a,(p.x-a.x)**2+(p.z-a.z)**2+(p.y-a.y)**2,r)
    }
    for(const {placements,parts} of dirty){
      for(const mesh of parts){
        mesh.count=0
        for(const a of placements)if(a.shown)mesh.setMatrixAt(mesh.count++,a.matrix)
        setDistanceVisible(mesh,mesh.count>0)
        mesh.instanceMatrix.needsUpdate=true
        mesh.boundingSphere=null
      }
    }
    dirty.clear()
  }
}
