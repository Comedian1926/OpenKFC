import {shopCourtAt,shopCourtPlans} from './shopCourts.js'
import {Matrix4} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {apron,corbel,doorLeaf,screen} from '../architecture/joinery.js'
import {hanging,table,teaService} from '../architecture/shops.js'
import {drawGallery} from './tradeGallery.js'
import {loftShell} from './tradeLoft.js'
import {rearShell} from './yardPassage.js'
import {openings} from './joinery.js'
import {forms} from './compounds.js'
import {shopRangeAt,shopRanges} from './shopRangesPlan.js'

const oak=0x8b5131,dark=0x47291e,red=0x833827,lime=0xd4bb99,stone=0x897c6e
const sides=[-1,1]

// Face origins are on the parcel boundary. Leave the return and rear
// casements on the existing joiner's axes, with paper between the reveals.
function shell(m,p){
  const {type,w,d,back,loft,eave,through}=p
  const h=loft?3.64:eave
  m.box(0,-.298,0,w+.028,.658,d+.028,0x776953,'stone')
  m.box(0,.12,(d-back+.24)/2,w,.24,back+.24,stone,'stone')
  if(through)rearShell(m,w,d,h)
  if(loft){
    loftShell(m,w,d,2,eave,true)
    drawGallery(m,w,d,true)
  }else m.box(0,h-.09,0,w,.18,d,dark)
  const windows=[[],[],[],[]]
  openings(type,forms,(part,face,x,y,z,width,height)=>{
    if(part==='sash')windows[face].push({x,y,z,width,height})
  })
  for(let face=0;face<4;face++){
    m.face(face)
    const width=face%2?d:w,z=(face%2?w:d)/2
    m.box(-width/2,eave/2,z,.19,eave,.19,dark)
    m.box(0,eave-.235,z,width,.37,.185,dark)
    if(face===0){
      m.box(0,loft?3.16:3.05,z,w,loft?.96:.74,.17,dark)
      if(!loft&&eave>3.42)m.box(0,(eave+3.42)/2,z,w,eave-3.42,.17,lime,'lime')
    }else if(!(through&&face===2)){
      const wall=(a,b,y0,y1)=>{
        if(b>a)m.box((a+b)/2,(y0+y1)/2,z-.08,b-a,y1-y0,.16,lime,'lime')
      }
      let edge=-width/2
      for(const {x,y,width:q,height:t} of windows[face]){
        const l=x-q/2,r=x+q/2
        if(y<4){
          wall(edge,l,0,h)
          wall(l,r,0,y-t/2)
          wall(l,r,y+t/2,h)
          edge=r
          m.box(x,y,z-.074,q,t,.033,0xedcd99,'paper')
          for(const s of sides){
            m.box(x+s*q/2,y,z-.06,.094,t,.224,dark)
            m.box(x,y+s*t/2,z-.06,q+.23,.094,.224,oak)
          }
          for(let i=-2;i<=2;i++)m.box(x+i*q/6,y,z-.06,.041,t,.109,oak)
        }else{
          m.box(x,y,z+.012,q+.17,t+.17,.094,dark)
          m.panel('paper',x,y,z+.063,q,t,0xddbf93,[0,.25,1,.49])
          screen(m,x,y,z+.068,q,t,4,0)
        }
      }
      wall(edge,width/2,0,h)
      m.box(0,.342,z,width,.56,.21,dark)
      if(loft)m.box(0,3.73,z,width,.24,.27,oak)
      const bays=width>8?3:2
      for(let i=1;i<bays;i++)m.box(width*(i/bays-.5),eave/2,z,.15,eave,.16,oak)
    }
  }
  m.face(0,0,d/2)
  if(!through&&d-back>.16)m.box(0,h/2,-(back+d-.16)/2,w-.32,h,d-back-.16,lime,'lime')
  // The paired lamps belong to the shared rear stock batch. Follow their
  // displaced crossbar even when the display is deep in the porch.
  const lamp=p.stockStart+1.05*p.stockScale
  const tie=lamp+.32*p.stockScale
  m.box(0,2.844,-tie,w,.17,.151,dark)
  for(const s of sides)m.box(s*.102*w,2.763,-tie,.12,.13,.12,oak)
  // Tie the left aisle to the wall plate without crossing the stairwell.
  for(const a of [p.end,back-.22]){
    m.box(loft?-w/4:0,2.91,-a,loft?w/2:w,.18,.18,oak)
  }
}

// Make a continuous roof with separate fascia, soffit and tile ridges.
// The centre rain hood meets the sign brackets on the old 2.04 m line.
function canopy(m,p){
  const {w,pattern,projection,loft,posts}=p
  for(const [x,a] of posts){
    const y=a<0?0:.24
    m.box(x,y+.155,-a,.314,.31,.314,stone,'stone')
    m.lathe(x,y+.3,-a,[[.154,0],[.158,.052],[.125,.113],[.109,2.74-y],[.146,2.87-y]],red,'wood',10)
    m.box(x,3.16,-a,.376,.17,.345,oak)
    if(a<0){
      const rise=pattern==='screen'?.22:.09
      m.box(x,3.19+rise/2,-a,.254,rise+.05,.304,oak)
      m.box(x,3.21+rise,-a,.62,.104,.288,dark)
    }
    for(const s of sides)if(Math.abs(x+.58*s)<w/2)
      m.beam([x,2.64,-a],[x+s*.58,3.22,-a],.11,.133,dark)
    if(a<0)m.beam([x,2.62,-a],[x,3.27,.09],.14,.14,dark)
  }
  if(loft)return
  const extent=w/2+.19
  const lift=pattern==='screen'?.43:pattern==='hatch'?.08:.22
  const tile=pattern==='screen'||pattern==='lobby'||pattern==='booth'
  const fabric=pattern==='lane'?0x926342:0x984936
  const curve=(x,t)=>{
    const k=Math.abs(x)/extent,hood=Math.max(0,1-Math.abs(x)/2.24)
    const v=projection+(2.04-projection)*Math.min(1,hood*2.5)
    const y=3.51+(lift*k**4-.33)*t+.29*hood*(pattern==='screen'?1:0)
    return [x,y-(tile?.047:.157)*Math.sin(t*Math.PI),v*t-.025]
  }
  const n=Math.ceil(w*1.25),courses=tile?2:3
  for(let i=-n;i<n;i++){
    const l=i*extent/n,r=(i+1)*extent/n
    for(let j=0;j<courses;j++){
      const a=j/courses,b=(j+1)/courses
      const u=curve(l,b),v=curve(r,b),x=curve(r,a),z=curve(l,a)
      m.quad(tile?'tiles':'loom',tile?0x66716b:fabric,u,v,x,z,[l,b,r,a])
      if(tile){
        const under=([x,y,z])=>[x,y-.064,z]
        m.quad('wood',dark,under(v),under(u),under(z),under(x))
        m.beam(u,z,.052,.057,0x797a6b,'tiles')
      }
      if(i%2===0)m.beam([u[0],u[1]-.093,u[2]],[z[0],z[1]-.093,z[2]],.068,.09,oak)
    }
    const a=curve(l,1),b=curve(r,1)
    m.beam(a,b,.117,.151,dark)
    if(!tile){
      const hem=([x,y,z])=>[x,y-.18-.041*Math.cos(x*5),z+.028]
      m.quad('loom',fabric,hem(a),hem(b),b,a)
      m.beam(hem(a),hem(b),.029,.03,0xd7ac67)
    }
  }
  for(const s of sides){
    const x=s*1.06
    m.box(x,3.23,.98,.132,.151,2.08,dark)
    m.beam([x,2.74,0],[x,3.2,1.31],.103,.117,oak)
  }
}

function counterHall(m,p){
  const {w,d,door,doors,scale:k,inset,end,pattern}=p
  for(const x of doors){
    const width=x===door?2.44*k:1.46
    m.box(x,.068,.455,width,.136,.43,stone,'stone')
    m.box(x,.256,.09,width,.034,.18,oak)
    m.box(x,2.707,-inset,width+.24,.175,.236,dark)
  }
  m.box(0,2.81,-inset,w,.221,.203,dark)
  for(const s of sides){
    const x=door+s*3.15*k,v=(end+inset)/2,span=3.35*k
    m.box(x,.627,-v,span,.774,end-inset-.04,oak)
    m.box(x,1.025,-v+.056,span+.038,.082,end-inset+.14,oak)
    m.box(x,1.71,-end,span,1.41,.083,0xd3b683,'paper')
    for(const y of [1.14,2.44,2.665])m.box(x,y,-end,span,.086,.112,dark)
    for(let j=-3;j<=3;j++)m.box(x+j*span/8,1.79,-end,.042,1.3,.134,oak)
    for(const u of [door+s*1.45*k,door+s*4.84*k]){
      m.box(u,1.536,-inset,.181,2.59,.185,dark)
      m.box(u,1.536,-end,.148,2.59,.153,oak)
      m.box(u,2.748,-v,.149,.134,end-inset+.2,oak)
    }
    // Park both hinged leaves against the jambs, parallel to the route.
    const leaf=door+s*1.49*k,length=end-inset-.09
    m.face(s<0?1:3,leaf,d/2-v)
    m.box(0,1.431,0,length,2.371,.082,dark)
    m.panel('paper',0,1.904,.045,length-.13,1.16,0xc9a571,[0,.25,1,.49])
    doorLeaf(m,0,.03,.048,length,s,'shop',oak)
    m.face(0,0,d/2)
  }
  if(pattern==='lane'){
    const x=doors[1]
    m.box(x,2.53,-inset,1.77,.17,.15,red)
    for(const s of sides)corbel(m,x+s*.76,2.89,-inset,false,false)
  }
}

function furnish(m,p){
  for(const {x,a,width:w,depth:d,kind,base} of p.fittings){
    const floor=base||.24
    if(kind==='tea'){
      teaService(m,x,table(m,x,floor,-a,w,d),-a)
    }else if(kind==='bench'){
      m.box(x,floor+.499,-a,w,.102,d,oak)
      for(const s of sides)m.box(x+s*(w/2-.139),floor+.24,-a,.093,.48,d-.08,dark)
      m.box(x,floor+.31,-a,w-.24,.089,.084,red)
    }else if(kind==='silk'){
      for(const s of sides){
        m.box(x+s*w/2,base+1.21,-a,.077,2.42,.082,dark)
        m.beam([x+s*w/2,base+2.14,-a],[x+s*w/2,base+2.59,1.68],.069,.081,oak)
      }
      m.box(x,base+2.39,-a,w+.17,.091,.094,red)
      for(let i=-1;i<=1;i++)hanging(m,x+i*.378,base+2.31,-a,.36,1.04+i*.234,i+1,.028)
    }else if(kind==='screen'){
      m.face(1,x,p.d/2-a)
      m.box(0,.655,0,d,.83,.109,dark)
      m.box(0,1.831,0,d,1.54,.046,0xd5b88d,'paper')
      screen(m,0,1.83,.03,d,1.54,5,2)
      for(const s of sides)m.box(s*(d/2-.04),1.53,0,.09,2.58,.128,red)
      for(const y of [1.06,2.62])m.box(0,y,0,d,.117,.13,oak)
      apron(m,0,.674,.057,d-.12,true)
      m.face(0,0,p.d/2)
    }else{
      m.box(x,.663,-a,w,.846,d,dark)
      m.box(x,1.07,-a,w+.05,.086,d+.06,oak)
      m.box(x,1.88,-a-d/2,w,1.51,.09,oak)
      for(const s of sides){
        m.box(x+s*(w/2-.047),1.87,-a,.092,1.56,d,dark)
        m.beam([x+s*w*.43,2.39,-.13],[x+s*w*.43,2.66,.6],.062,.068,oak)
      }
      for(const y of [1.37,1.79,2.21]){
        m.box(x,y,-.36,w-.17,.392,.664,oak)
        m.box(x,y,-.013,.224,.069,.047,0xcfab6a)
      }
      m.beam([x,2.45,0],[x,2.69,.66],w,.102,dark)
    }
  }
}

export function shopRangeModel(materials,plan){
  const m=meshWriter(materials)
  shell(m,plan)
  canopy(m,plan)
  counterHall(m,plan)
  furnish(m,plan)
  return m.finish('铺堂·'+plan.name)
}

// Keep every existing stock batch. Only its local matrix changes, once at
// kit construction. The caller places it on the usual 10 m shop frame.
const identity=new Matrix4()
function mounted(parts,x,a,sx,sz){
  const mount=new Matrix4().makeScale(sx,1,sz).setPosition(x,0,-a)
  return parts.map(([mesh,local])=>[mesh,local.equals(identity)?mount:new Matrix4().multiplyMatrices(mount,local)])
}

export function shopRangeKits(materials,batch,shops,candidates){
  const kits=new Map(),shells=new Map()
  for(const p of shopRanges.concat(shopCourtPlans)){
    const [style,,kind]=shops.wares[p.trade],k=p.w/10
    const key=[p.type,p.pattern,p.through].join('/')
    if(!shells.has(key)){
      const model=batch(shopRangeModel(materials,p),1,true)
      for(const [mesh] of model)candidates.push(mesh)
      shells.set(key,model)
    }
    const near=shells.get(key)
    const display=parts=>mounted(parts,p.door/k,p.inset,p.scale/k,p.returnScale)
    const benches=p.loft?shops.lower:p.through?shops.passing:shops.benches
    kits.set(p,{plan:p,near,frame:display(shops.frames.get(style)),
      goods:display(shops.goods.get(kind)),stock:mounted(benches.get(style),0,p.stockStart,1,p.stockScale)})
  }
  return lot=>kits.get(shopRangeAt(lot)??shopCourtAt(lot))
}
