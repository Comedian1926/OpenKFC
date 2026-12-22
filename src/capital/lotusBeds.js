import {lakeRows,lakeLots} from './jinmingPlan.js'
import {addressKey} from './trades.js'
import {rng} from '../craft.js'

const {sin,cos,PI}=Math,tau=2*PI
export const lotusNames={
  lotusRaft:'钱叶',lotusRise:'立荷',lotusRose:'红莲',lotusIvory:'白莲',lotusPod:'残荷'
}

// Centre station, bank (+1 north), length radius, distance into water,
// cross-shore radius. Leave the narrows and the entire race basin open.
const beds=[
  [-4281,1,12,4.2,2.6],[-4257,-1,15,6,3.9],[-4240,1,9,4.5,2.3],
  [-4201,1,8,5.6,3],[-4068,1,10,4,2.2],
  [-3940,-1,9,4.6,2.9],[-3921,1,16,6.1,3.9],[-3868,1,11,4.6,2.8],
  [-3839,1,10,5.4,3],[-3822,-1,17,6.3,4],[-3797,1,13,5.2,3.5],
  [-3793,-1,7,4.3,2.4]
]
function banks(x){
  const i=lakeRows.findIndex(row=>row[0]>=x)
  const [a,b,c]=lakeRows[i-1],[u,v,w]=lakeRows[i],t=(x-a)/(u-a)
  return [b+t*(v-b),c+t*(w-c)]
}

// The survey gives a water plane, not lake bathymetry. Use inward
// distance as a shelf proxy. Broad leaves float at its deeper edge.
export function lotusBeds(){
  const groups=[]
  for(const [cx,side,length,inset,width] of beds){
    const parts=[],seed=addressKey(cx,side),phase=rng(seed)()*tau
    const [north,south]=banks(cx)
    for(let i=-length;i<=length;i++)for(let j=-4;j<=4;j++){
      const r=rng(addressKey(i,j)^seed)
      const u=1.27*(i+.8*r()-.4),v=1.19*(j+.86*r()-.43)
      const edge=(u/length)**2+(v/width)**2
      const lobe=.18*sin(.76*u+phase)+.14*cos(.93*v+.47*u-phase)
      if(edge>1+lobe||r()<.06+.32*edge-lobe)continue
      const x=cx+u,offset=inset+v+.78*sin(.31*u+phase)
      const [a,b]=banks(x),z=(side>0?a:b)+side*offset
      if(offset<2.35||offset>10||offset>(b-a)/2-8)continue
      if(lakeLots.some(l=>Math.abs(l.x-x)<l.w/2+3&&Math.abs(l.z-z)<l.d/2+9))continue
      if(parts.some(o=>(o.x-x)**2+(o.z-z)**2<1.01))continue
      const size=.81+.36*r(),rank=r(),petals=r()<.68?'lotusRose':'lotusIvory'
      const deep=offset>5.8+2.6*r()||r()<.11*edge
      const model=deep?'lotusRaft':rank<.23?petals:rank<.46?'lotusPod':'lotusRise'
      parts.push({x,z,model,rank,petals,deep,l:size,depth:size*(.88+.22*r()),
        height:size*(1.08-.034*offset+.19*r()),shift:-1.09,yaw:tau*r(),tone:.79+.3*r()})
    }
    if(parts.length)groups.push({x:cx,z:(side>0?north:south)+side*inset,lotus:true,parts})
  }
  return groups
}

// Pass the scene's growingYear phase at publication time. Never consume
// another random number or relocate a rhizome when the season changes.
export function lotusModel(o,season){
  if(season==='winter')return !o.deep&&o.rank<.39?'lotusPod':null
  if(season==='spring')return !o.deep&&o.rank<.22?'lotusRise':'lotusRaft'
  if(season==='summer'&&!o.deep)return o.rank<.48?o.petals:'lotusRise'
  return o.model
}

// The vine shader reads flex from V. Share it across every seam, including
// the flower/stem joint. Vertices below the water line stay pinned.
function stalk(m,x,y,z,dry=false){
  const steps=m.fine?3:1,n=m.fine?4:3
  const flex=t=>.54*Math.max(0,(y+.12)*t-.12)/y
  const point=(i,t)=>{
    const a=i*tau/n,r=(dry?.014:.011)*(1-.31*t)
    return [x*(.63+.37*t)+r*sin(a),-.12+(y+.12)*t,z*(.61+.39*t)+(dry?.14:-.045)*sin(PI*t)+r*cos(a)]
  }
  for(let j=0;j<steps;j++){
    const f=j/steps,g=(j+1)/steps
    for(let i=0;i<n;i++)m.quad('vine',dry?0x936037:0x6e8539,point(i,f),point(i+1,f),
      point(i+1,g),point(i,g),[0,flex(f),1,flex(g)],.68+.32*g)
  }
}

const jade=[0x48764b,0x678d44,0x558446,0x77954c,0x43755a,0x8a9c46]
function pad(m,x,y,z,r,turn,col,dry=false){
  const raised=y>.12,n=m.fine?16:8,flex=raised?.54:0
  const hub=[x,y,z]
  if(raised)stalk(m,x,y,z,dry)
  // Peltate leaf, shallow funnel at the centre and a broad rolled margin.
  // Dry leaves fold over the stalk, with the far side hanging down.
  const at=(i,t)=>{
    const a=i*tau/n,b=a+turn,w=t*r*(1+.065*sin(3*a+turn)+.035*cos(5*a))
    const rim=.066*sin(5*a+turn)+.049*cos(3*a)
    const bend=dry?-.84*t*t+.57*sin(a):raised?.28*sin(a)+rim*t:.032*sin(a)+rim*.39
    const h=raised?.26*t+.083*sin(t*PI):.062*t
    return [x+w*sin(b),y+r*(h+t*bend),z+w*cos(b)*.92]
  }
  const draw=()=>{
    const shadow=[]
    for(let i=0;i<n;i++){
      const a=at(i,1),b=at(i+1,1),light=.93+.07*sin(turn+2.4*i)
      if(!m.fine){
        m.quad('vine',col,a,b,hub,hub,[0,flex+.24,1,flex],light)
        continue
      }
      const p=at(i,.52),q=at(i+1,.52)
      const centre=m.quad('vine',col,p,q,hub,hub,[0,flex+.12,1,flex],.78*light)
      const rim=m.quad('vine',col,a,b,q,p,[0,flex+.24,1,flex+.12],light)
      shadow.push(rim,rim+1,centre+2)
      // Follow the two surface facets so veins do not bridge the fold.
      if(!(i%2)){
        const vein=dry?0xd3a669:0x96ae62
        const ridge=([u,h,v])=>[u,h+.0016,v]
        const offset=(v,w,t)=>ridge(v.map((c,k)=>c+(w[k]-c)*t))
        const start=ridge(p),end=offset(p,q,.068)
        m.quad('vine',vein,start,end,ridge(hub),ridge(hub),[0,flex+.12,1,flex],.83)
        m.quad('vine',vein,end,start,ridge(a),ridge(a),[0,flex+.12,1,flex+.24])
      }
    }
    return shadow
  }
  if(m.fine)m.shadowPatch('vine',draw)
  else draw()
}

// A flared receptacle with an inclined face. The dark eyes sit in a
// broken ring on the dry head, the young one keeps a collar of anthers.
function pod(m,x,y,z,dry){
  const n=m.fine?12:6,r=dry?.092:.045,h=dry?.113:.063
  const side=dry?0x905733:0xe4992e,top=dry?0xbd8c50:0xffd358
  const at=(u,v,t)=>[x+r*u,y+t*h-(dry?.037:0)*u,z+r*v]
  const ring=(i,t)=>at(sin(i*tau/n)*(.29+.71*t),cos(i*tau/n)*(.29+.71*t),t)
  const uv=[0,.54,1,.54],centre=at(0,0,1)
  for(let i=0;i<n;i++){
    const a=ring(i,1),b=ring(i+1,1)
    m.quad('vine',side,ring(i,0),ring(i+1,0),b,a,uv)
    m.quad('vine',top,a,b,centre,centre,uv)
    if(!m.fine)continue
    if(dry){
      const t=i*2.4,d=.21*Math.sqrt(i),u=sin(t)*d,v=cos(t)*d
      const eye=(a,b)=>at(u+a,v+b,1.018)
      m.quad('vine',0x4c3227,eye(-.108,0),eye(0,.13),eye(.108,0),eye(0,-.13),uv)
    }else{
      const a=i*tau/n
      const tip=at(1.26*sin(a),1.26*cos(a),.93+.19*sin(i*4))
      m.quad('vine',0xffcb3e,ring(i,.21),ring(i+1,.21),tip,tip,uv)
    }
  }
}

function flower(m,x,y,z,ivory,bud=false){
  stalk(m,x,y,z)
  const cream=ivory?0xffefcb:0xffbfbc,lip=ivory?0xfffaf0:0xe95779
  const count=bud?6:m.fine?16:9
  for(let i=0;i<count;i++){
    const inner=i>=count*.55,a=i*2.4
    const reach=bud?.004:inner?.104:.176+.014*cos(a*4)
    const lift=bud?.168:inner?.15:.075+.017*sin(i*7)
    // Opposing curved halves meet along the keel. Overlapping inner
    // petals stand taller, with narrow tips closing over the bud.
    const at=(t,k)=>{
      const w=(bud?.032:inner?.046:.058)*k
      const l=reach*t+(bud?.052:.009)*sin(PI*t)
      return [x+l*sin(a)+w*cos(a),y+lift*t-.026*sin(t*PI)+.014*Math.abs(k),z+l*cos(a)-w*sin(a)]
    }
    const root=at(0,0),tip=at(1,0),left=at(.51,-1),right=at(.51,1)
    if(!m.fine){
      m.quad('vine',i%3?cream:lip,root,right,tip,left,[.5,.54,1,.6,.5,.66,0,.6])
      continue
    }
    const mid=at(.48,0)
    for(const [p,q] of [[left,mid],[mid,right]]){
      m.quad('vine',bud?0x91a649:cream,p,q,root,root,[0,.6,1,.54])
      m.quad('vine',i%4===0?cream:lip,q,p,tip,tip,[0,.6,1,.66])
    }
  }
  if(!bud)pod(m,x,y,z,false)
}

export function lotusModule(m,key){
  if(key==='lotusPod'){
    stalk(m,.14,.93,.11,true)
    pod(m,.14,.93,.11,true)
    pad(m,-.27,.56,-.16,.35,1.4,0xad7938,true)
    pad(m,.36,.36,-.32,.29,3.1,0x907139,true)
    return
  }
  const raft=key==='lotusRaft',white=key==='lotusIvory'
  const phase=raft?.7:white?1.5:key==='lotusRise'?2.6:0
  for(let i=0;i<6;i++){
    const a=i*2.4+phase,d=.19+.066*i
    const y=raft||i>3?.036+i*.004:.24+.117*i+.078*cos(a)
    pad(m,d*sin(a),y,d*cos(a),.282+.066*sin(3.3*a+1),a,jade[i])
  }
  if(key==='lotusRose'||white){
    flower(m,-.06,white?.92:1.04,.07,white)
    if(!white)flower(m,.42,.79,-.14,false,true)
  }
}
