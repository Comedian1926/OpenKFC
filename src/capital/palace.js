import {mountWings} from './wingRooms.js'
import {mountPassages} from './courtPassages.js'
import {floorsFor,loftCeiling,fitLoft,mountLofts} from './courtLofts.js'
import {timeTower,watchPlatform} from './timeTowers.js'
import {imperialOpenings} from './imperialGate.js'
import {fitRooms} from './courtRooms.js'
import {ceremony} from './ceremony.js'
import {audienceBay,audienceWalls,throneSetting} from './courtJoinery.js'
import {courtPostHead,hallCrown} from './courtRoofs.js'
import {furnishHall} from './interiors.js'
import {courtMaterials} from './courtMaterials.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {signboard} from '../architecture/signboard.js'
import {rafterEnds} from '../architecture/joinery.js'
import {courtGrounds,courtPaving} from './courtGrounds.js'
import {place} from '../craft.js'
import {Group} from 'three'
import {axis,courtOffset} from './scale.js'
import {tabletOffset} from '../landmarks/palace.js'
import {localHalls as halls,localGates as courtGates,garden,galleries,towers,processionalLights} from './courtPlan.js'

const red=0x953421,ox=0x68291e,ink=0x392622,green=0x325950,blue=0x477375
const gold=0xb08950,stone=0xc3b69f,ash=0x897d70,cream=0xdfcea9
const {PI,abs,sin,cos}=Math
const xuandePavilion={offset:18,z:-99.25,cap:6}

// Each court assembly has a local front. All collision is transformed with it.
export function buildPalace(context){
  const root=place(context.root,new Group(),0,0,courtOffset)
  const structures=[]
  const palace=context.archive?.palace
  const obstacle=(x,z,...rest)=>{
    palace?.collisions?.push([x,z,...rest])
    context.obstacle(x,z+courtOffset,...rest)
  }
  const props=context.props??root
  const start=props.children.length
  const court=context.court??courtMaterials(context.architecture.materials,context.kit)
  const materials=court.library,kit={...context.kit,road:court.road}
  if(palace?.restore){
    palace.restore({root,materials,structures,obstacle,market:context.market,pave:()=>courtPaving(root,kit)})
    if(context.courtProps)for(const hall of halls)furnishHall(hall,()=>{},props,context.courtProps)
  }else{
    buildCourt({...context,kit,root,props,structures,obstacle,materials,palace})
    palace?.record?.(root,structures,materials)
  }
  mountLofts(halls,props,materials)
  mountWings(props,materials,context.obstacle)
  mountPassages(props,materials,context.obstacle)
  if(props!==root)for(const o of props.children.slice(start))o.position.z+=courtOffset
  for(const b of structures)context.structures.push({...b,z:b.z+courtOffset})
  // Install the local additions after either court construction path.
  pavilionTrestles(root,materials,context.obstacle)
  shenglongFrames(root,materials)
  mealGallery(root,materials,context.obstacle)
  mingEastStair(root,materials,context.obstacle)
  wendeCrossGallery(root,materials,context.obstacle)
}

// The gallery connection is a reconstruction. Its open span and eave
// joints are inferred from the existing court geometry for this game.
function wendeCrossGallery(root,materials,obstacle){
  const northHall=halls.find(h=>h.name==='垂拱殿')
  const southHall=halls.find(h=>h.name==='文德殿')
  if(!northHall||!southHall)return
  // Shared crossing of the council and cross-street walks, in world metres.
  const street=-1686-courtOffset,walkX=-94
  if(!(northHall.z<street&&street<southHall.z))return
  const lines=new Map()
  for(const [x,z,w,side=0,bays=Math.ceil(w/2.7)] of galleries){
    if(abs(side)%2!==1||!(w>0&&bays>0))continue
    if(abs(x-northHall.x)>northHall.w/2||abs(x-southHall.x)>southHall.w/2)continue
    let line=lines.get(x)
    if(!line){
      line={x,north:-Infinity,south:Infinity}
      lines.set(x,line)
    }
    const a=z-w/2,b=z+w/2
    if(b<street){
      if(b>line.north){line.north=b;line.northPitch=w/bays}
    }else if(a>street){
      if(a<line.south){line.south=a;line.southPitch=w/bays}
    }else line.covered=true
  }
  const links=[...lines.values()].filter(({x,north,south,covered})=>
    !covered&&north>northHall.z+northHall.d/2&&south<southHall.z-southHall.d/2&&
    north+.61<street&&street<south-.61&&
    !courtGates.some(([,u,z])=>u===x&&z>=north&&z<=south))
  const link=links.find(l=>l.x===walkX)??(links.length===1?links[0]:null)
  if(!link)return
  const {x,north,south,northPitch,southPitch}=link
  const span=south-north,center=(north+south)/2,half=span/2
  // gallery() extends the old roofs .61 m past their terminal posts.
  const opening=span-1.22,row=1.05
  if(opening<=0)return
  const bays=Math.max(1,Math.round(2*span/(northPitch+southPitch)))
  const m=meshWriter(materials)
  // One clear street bay. The existing four terminal columns retain their
  // feet and contacts. Repeated overhead ties follow the adjoining rhythm.
  for(const face of [0,2]){
    m.face(face)
    // Stop at the projecting ends of the original painted lintels.
    m.box(0,3.17,row,span-.37,.49,.26,green)
    m.panel('beamPaint',0,3.17,row+.14,span,.39,0xf1d7ad,[0,0,bays,1])
    for(const y of [2.92,3.41])m.box(0,y,row,span-.39,.058,.31,gold,'gilt')
    m.box(0,3.526,row,span-.18,.207,.39,ox)
    m.box(0,3.565,1.65,opening+.26,.174,.19,ink)
    for(const s of [-1,1]){
      const u=s*(half-.16),reach=Math.min(1.65,span*.23)
      m.box(u,3.318,row,.32,.218,.46,red)
      m.beam([u,3.035,row+.185],[s*(half-reach),3.525,row+.185],
        .145,.139,red,'wood',true)
    }
    for(let i=1;i<bays;i++){
      const u=span*(i/bays-.5)
      m.box(u,3.433,row,.435,.154,.45,ox)
      m.box(u,3.504,row+.29,.218,.149,.88,red)
      m.box(u,3.583,row+.55,.56,.122,.29,blue)
    }
  }
  m.face(0)
  // A lined underside and short transverse bearers close the two joints.
  m.box(0,3.635,0,opening+.2,.132,3.42,0x75412d)
  for(let i=0;i<=bays;i++){
    const u=(span-.22)*(i/bays-.5)
    m.box(u,3.502,0,.182,.177,3.48,ox)
  }
  for(const s of [-1,1]){
    m.box(s*opening/2,3.618,0,.236,.172,3.59,ox)
    m.box(s*(half-.16),3.357,0,.235,.216,2.52,green)
  }
  // Lap each existing eave by .08 m. The small lift separates the tile
  // skins while keeping the original 4.87 m ridge and 3.64 m roof width.
  tiledRoof(m,opening+.16,3.64,1.17,'house',3.7)
  place(root,m.finish('宫廊·文德通垂拱'),x,0,center,PI/2)
  // Only the previously uncovered roof interval needs a high contact.
  // The street surface and every existing post contact remain untouched.
  obstacle(x,center+courtOffset,3.64,opening,4.87,2.83)
}

// The east stair is documented. Its spacing, width and step count are
// inferred from the existing south-facing hall and its central flight.
function mingEastStair(root,materials,obstacle){
  const hall=halls.find(o=>o.name==='明堂'&&(o.side??0)===0)
  if(!hall)return
  const {x,z,w,d,h,bays}=hall
  const front=z+(d+1.8)/2,mainHalf=Math.min(w*.53,5)/2
  const left=mainHalf+1.2,width=Math.min(2.8,.72*w/bays,w/2-left)
  const steps=Math.round(h/.18),tread=.38,edge=.17
  if(!(width>2*edge&&steps>0))return
  const center=x+left+width/2,m=meshWriter(materials)
  // Keep the edge stones flush so the full tread shares one contact.
  // The uppermost tread meets the original coping at exactly h.
  for(let i=0;i<steps;i++){
    const v=(steps-i-.5)*tread,top=h*((i+1)/steps)
    m.box(0,top/2,v,width-2*edge,top,tread,i%2?stone:0xb6aa96,'stone')
    for(const s of [-1,1])
      m.box(s*(width-edge)/2,top/2,v,edge,top,tread,0xa59784,'stone')
    obstacle(center,front+v+courtOffset,width,tread,top)
  }
  place(root,m.finish('明堂·东阶'),center,0,front)
}

// The gallery connection is conjectural. Its bays and eave joints are
// designed for the existing kitchen walk, whose coordinates are world metres.
function mealGallery(root,materials,obstacle){
  const street=120,routeZ=-1848,z=routeZ-courtOffset,gap=4.2
  // Locate the opposing entrances from the two indoor walking points.
  // Mirror dais() when finding the feet of the original stairs.
  function entrance(inside,dir){
    const hall=halls.find(h=>abs(h.x-inside)<h.d/2&&
      abs(h.z-z)<h.w/(2*h.bays)&&Math.round(sin(h.side*PI/2))===dir)
    if(!hall)return
    const wall=hall.x-street+dir*hall.d/2
    const toe=wall+dir*(.9+.38*Math.round(hall.h/.18))
    return {wall,lip:wall+dir*.69,post:toe+dir*.46,head:hall.h+hall.eave,
      half:abs(hall.z-z)+Math.min(hall.w*.53,5)/2}
  }
  const west=entrance(92,1),east=entrance(149,-1)
  if(!west||!east||west.post>=-gap||east.post<=gap)return
  const a=west.post,b=east.post,span=b-a,mid=(a+b)/2
  const row=Math.max(west.half,east.half)+.38,edge=row+.62
  const head=Math.max(west.head,east.head),slate=0x62766b
  const m=meshWriter(materials),tile=materials.tiles?'tiles':'stone'
  const block=(x,v,w,d,h,min=0)=>obstacle(street+x,routeZ+v,w,d,h,min)
  const columns=[]
  // One long open bay carries the roof over the north-south street.
  for(const [l,r] of [[a,-gap],[gap,b]]){
    const n=Math.ceil((r-l)/3.4)
    for(let i=0;i<=n;i++)columns.push(l+(r-l)*i/n)
  }

  // A shallow curved section opens above the door tablets. At each end
  // the roof returns to the actual hall eave without a low cross-lintel.
  function point(x,t,lift=0){
    const u=abs(t)
    let y=head+.5-1.8*u+.38*u*u
    if(x<a)y+=(west.head-.1-y)*(a-x)/(a-west.lip)
    else if(x>b)y+=(east.head-.1-y)*(x-b)/(east.lip-b)
    return [x,y+lift,edge*t]
  }
  const grid=[west.lip,...columns,east.lip]
  for(let i=1;i<grid.length;i++){
    const l=grid[i-1],r=grid[i],n=2*Math.max(1,Math.round((r-l)/.52))
    for(let j=0;j<n;j++){
      const x=l+(r-l)*j/n,u=l+(r-l)*(j+1)/n
      for(let k=-3;k<3;k++){
        const s=k/3,t=(k+1)/3
        m.quad(tile,slate,point(x,t),point(u,t),point(u,s),point(x,s),
          [x/1.92,-edge*t/1.92,u/1.92,-edge*s/1.92])
        m.quad('wood',j%2?0x925334:0x985a39,
          point(x,s,-.102),point(u,s,-.102),point(u,t,-.102),point(x,t,-.102),
          [x*.48,edge*s,u*.48,edge*t])
        m.beam(point(x,s,.009),point(x,t,.009),.068,.062,0x596d64,'stone')
        if(j%2===0)m.beam(point(x,s,-.137),point(x,t,-.137),.087,.094,ox)
      }
    }
  }
  for(const [l,r,parts] of [[west.lip,a,3],[a,b,1],[b,east.lip,3]]){
    m.beam(point(l,0,.055),point(r,0,.055),.235,.154,0x52645b,'stone',true)
    for(let k=-3;k<=3;k++){
      const t=k/3,rim=abs(k)===3,drop=rim?-.082:-.228
      m.beam(point(l,t,drop),point(r,t,drop),rim?.164:.143,rim?.217:.145,rim?ox:ink,'wood',true)
      if(rim)m.beam(point(l,t,.018),point(r,t,.018),.192,.074,slate,'stone',true)
    }
    // Follow the sloping cover with elevated contact bands. The original
    // paving and stair contacts remain the only walking surfaces below.
    const pitch=(r-l)/parts,strip=edge/4.5
    for(let j=0;j<parts;j++)for(let k=-4;k<=4;k++){
      const [x,y,v]=point(l+pitch*(j+.5),k/4.5)
      let bottom=y-.45
      if(parts===1&&abs(k)<=1)bottom=head-.46
      if(parts===1&&abs(k)===4)bottom=head-1.36
      block(x,v,pitch,strip,y+(k===0?.135:.035),bottom)
    }
  }
  for(const end of [west,east]){
    m.box(end.lip,end.head-.18,0,.13,.18,2*edge+.1,ox)
    for(const s of [-1,1])m.beam([end.wall,end.head-.51,s*row],
      [end.post,head-1.19,s*row],.208,.216,ox,'wood',true)
  }

  // Continuous side girders and short braces support the wider street bay.
  for(const s of [-1,1]){
    const v=s*row
    m.box(mid,head-1.19,v,span+.28,.29,.3,green)
    for(const h of [1.04,1.34])m.box(mid,head-h,v,span+.32,.041,.332,gold,'gilt')
    for(const dir of [-1,1])m.beam([dir*gap,head-1.94,v],
      [dir*(gap-1.52),head-1.19,v],.152,.166,red,'wood',true)
  }
  for(const face of [0,2]){
    m.face(face,mid,0)
    for(const v of [-row,row])m.panel('beamPaint',0,head-1.19,v+.158,
      span,.213,0xf1d7ad,[0,0,Math.round(span/2.7),1])
  }
  m.face(0)
  for(const x of columns){
    // Raised central ties leave the tablet and the open doorway in view.
    for(let k=-3;k<3;k++)m.beam(point(x,k/3,-.302),point(x,(k+1)/3,-.302),
      .204,.176,ox,'wood',true)
    m.box(x,head-.325,0,.228,.223,2*edge/3+.27,green)
    m.box(x,head,0,.146,.51,.168,red)
    for(const face of [1,3]){
      m.face(face,x,0)
      m.panel('beamPaint',0,head-.325,.122,2*edge/3,.163,0xf1d7ad)
    }
    m.face(0)
    for(const s of [-1,1]){
      const v=s*row
      m.lathe(x,0,v,[[.22,0],[.22,.115],[.18,.162],[.202,.215],[.151,.27]],stone,'stone',10)
      m.lathe(x,.25,v,[[.152,0],[.158,.26],[.134,head-1.78]],red,'wood',12)
      for(const y of [.306,head-1.76])m.lathe(x,y,v,
        [[.133,0],[.164,.011],[.164,.054],[.133,.065]],gold,'gilt',12)
      m.box(x,head-1.52,v,.43,.17,.43,green)
      m.box(x,head-1.405,v,.68,.145,.46,ox)
      m.box(x,head-1.29,v+s*.18,.224,.163,.97,red)
      m.box(x,head-1.159,v+s*.47,.62,.147,.3,blue)
      m.beam([x,head-1.25,v],[x,head-.325,s*edge/3],.139,.15,red,'wood',true)
      block(x,v,.44,.44,.24)
      block(x,v,.316,.316,head-1.32)
    }
  }
  place(root,m.finish('宣祐门内·进膳柱廊'),street,0,z)
}

// The supplied historical relationship identifies the two galleries.
// The timberwork and roof proportions are a game interpretation.
function shenglongFrames(root,materials){
  const xuande=axis.宣德门-courtOffset,section=xuande-35
  const daqing=courtGates.find(([name])=>name==='大庆门')
  if(!daqing)return

  // gallery() places its terminal posts at +/- half the run length.
  // Read both bearings from the old runs, keeping their stone feet intact.
  function opening(x){
    let north=-Infinity,south=Infinity
    for(const [u,z,w,side=0] of galleries){
      if(u!==x||abs(side)%2!==1)continue
      const lo=z-w/2,hi=z+w/2
      if(hi<section)north=Math.max(north,hi)
      else if(lo>section)south=Math.min(south,lo)
      else return
    }
    // The old roof projects .61 m beyond each terminal post.
    if(north>daqing[2]&&south<xuande&&south-north>1.22)return {north,south}
  }
  const lines=[-46,46]
  const [west,east]=lines.map(opening)
  if(!west||!east||west.north!==east.north||west.south!==east.south)return
  const {north,south}=west
  if(courtGates.some(([,x,z])=>lines.includes(x)&&z>=north&&z<=south))return

  const span=south-north,center=(north+south)/2,row=1.05
  const bays=Math.max(2,Math.ceil(span/2.7)),eave=4.78
  const m=meshWriter(materials)
  // Local X follows the gallery. Both ends sit on the old post heads.
  // High returns receive the lower tiled eaves beneath the raised cap.
  for(const t of [-1,1]){
    const u=t*span/2
    m.box(u,3.6,0,.33,.28,3.26,ox)
    m.box(u,4.09,0,.24,.74,3.18,red)
    m.box(u,4.56,0,.42,.25,4.24,green)
  }
  for(let j=1;j<bays;j++){
    const u=span*(j/bays-.5)
    m.box(u,4.54,0,.18,.19,4.36,ox)
  }
  m.box(0,eave-.085,0,span+1.12,.19,3.9,ink)

  // Two finished elevations share an unobstructed east-west passage.
  for(const face of [0,2]){
    m.face(face)
    m.box(0,3.56,row,span+.34,.26,.42,ox)
    m.box(0,3.86,row,span+.2,.36,.36,green)
    m.panel('beamPaint',0,3.86,row+.19,span-.5,.29,0xf1d7ad,[0,0,bays,1])
    for(const y of [3.68,4.04])m.box(0,y,row,span+.36,.05,.44,gold,'gilt')
    for(const t of [-1,1]){
      const u=t*span/2
      m.box(u,3.39,row,.51,.4,.54,red)
      m.beam([u,3.24,row],[u-t*Math.min(1.12,span*.18),3.56,row],.18,.17,red,'wood',true)
    }
    // Four projecting lintel pins distinguish the gate from an ordinary bay.
    for(const k of [-3,-1,1,3]){
      const u=k*Math.min(.44,span/12)
      m.box(u,3.55,row+.26,.17,.17,.2,red)
      m.box(u,3.55,row+.37,.108,.108,.036,gold,'gilt')
    }
    for(let j=0;j<=bays;j++){
      const u=span*(j/bays-.5)
      m.box(u,4.13,row,.46,.18,.48,ox)
      m.box(u,4.28,row+.33,.24,.18,1.12,red)
      m.box(u,4.41,row+.64,.81,.14,.34,blue)
    }
    m.box(0,4.56,row+.64,span+1.04,.21,.38,ox)
  }
  m.face(0)
  tiledRoof(m,span+2,5.38,1.75,'jade',eave)
  const frame=m.finish('宫廊·升龙横门')
  // Visual additions only. The original gallery owns all contacts.
  for(const x of lines)place(root,frame.clone(),x,0,center,PI/2)
}

// The short runs, fork joints and dimensions are game interpretations.
// Only the inner shoulder beside each south stair receives a trestle.
function pavilionTrestles(root,materials,obstacle){
  const {offset,z,cap}=xuandePavilion
  const span=1.44,foot=.68
  const lacquer=0xb33b25,shade=0x842d1e,iron=0x493b31,wear=0xc35e38
  const m=meshWriter(materials)
  m.box(0,.83,0,span-.08,.16,.14,lacquer)
  m.box(0,.919,0,span-.106,.021,.116,wear)
  m.box(0,.376,0,span-.24,.09,.094,shade)
  for(const side of [-1,1]){
    const x=side*(span/2-.18)
    m.box(side*(span/2-.024),.83,0,.048,.178,.158,iron)
    m.box(x,.064,0,.212,.128,foot,shade)
    // A transverse bearer seats the lower tie between the splayed legs.
    m.box(x,.31,0,.15,.08,.446,shade)
    for(const t of [-1,1]){
      const u=x+side*t*.049
      m.beam([u,.105,t*.27],[u,1.09,-t*.15],.099,.1,lacquer,'wood',true)
      m.box(u,.14,t*.255,.109,.065,.119,iron)
    }
    m.box(x,.72,0,.23,.08,.16,iron)
  }
  // Align the inner end with the coping and set the feet south of it.
  const center=offset-(cap-span)/2,front=z+(cap+foot)/2
  const rail=m.finish('阙亭·台下朱红杈子')
  for(const s of [-1,1]){
    place(root,rail.clone(),s*center,0,front).name=(s<0?'西':'东')+rail.name
    obstacle(s*center,front+courtOffset,span,foot,1.11)
  }
}

function buildCourt({root,props,courtProps,materials,kit,market,obstacle,structures,low,palace,daqing}){
  function frame(x,z,side=0,floor=0){
    const a=side*PI/2,c=Math.round(cos(a)),s=Math.round(sin(a))
    const m=meshWriter(materials)
    function block(u,v,w,d,top,min=0,roof=null){
      obstacle(x+c*u+s*v,z-s*u+c*v,s?d:w,s?w:d,top+floor,min+floor,roof&&{...roof,side:!!s})
    }
    function finish(name,w,d,floors=1,plinth=0){
      const group=place(root,m.finish(name),x,floor,z,a)
      palace?.frames?.add(group)
      if(w)structures.push({x,z,w:s?d:w,d:s?w:d,floors,plinth,kind:'hall',sign:name,ward:true})
    }
    return {m,block,finish}
  }
  function post(m,x,z,y,top,r,rich,custom=false){
    m.lathe(x,y,z,[[r*1.52,0],[r*1.52,.12],[r*1.23,.17],[r*1.38,.23],[r,.3]],stone,'stone',10)
    m.lathe(x,y+.27,z,[[r,0],[r*1.04,.34],[r*.89,top-y-.3]],red,'wood',12)
    for(const h of [y+.34,top-.61])m.lathe(x,h,z,[[r*1.1,0],[r*1.1,.077]],gold,'gilt',12)
    if(!custom)courtPostHead(m,x,top,z,rich)
  }
  function lintel(m,w,y,z){
    m.box(0,y-.51,z,w+.37,.49,.26,green)
    m.panel('beamPaint',0,y-.51,z+.14,w,.39,0xf1d7ad,[0,0,w/2.5,1])
    for(const v of [-.76,-.27])m.box(0,y+v,z,w+.39,.058,.31,gold,'gilt')
  }
  function dais(m,block,w,d,h,major){
    const depth=d+1.8,span=w+(major?3.5:1.6),n=Math.round(h/.18),stair=major?9:Math.min(w*.53,5)
    m.box(0,h*.47,0,span-.16,h*.94,depth-.1,ash,'stone')
    m.box(0,h-.064,0,span,.128,depth,stone,'stone')
    block(0,0,span,depth,h)
    if(h>=1.08){
      // Projecting courses and recessed joints along the front of the dais.
      const run=(span-stair)/2,n=Math.ceil(run/2.5)
      for(const s of [-1,1]){
        const x=s*(stair+run)/2
        for(const y of [.12,h-.27])m.box(x,y,depth/2,run,.19,.19,0xa59784,'stone')
        for(let j=0;j<n;j++){
          const u=s*(stair/2+(j+.5)*run/n)
          m.box(u,h/2-.07,depth/2-.02,run/n-.04,h-.57,.106,j%2?0xad9f8c:0xb6a998,'stone')
          if(major)m.panel('stone',u,h/2-.07,depth/2+.04,run/n-.32,h-.84,0x998c7c)
        }
      }
    }
    for(let i=0;i<n;i++){
      const v=depth/2+.38*(n-i-.5),b=.18*(i+1)
      m.box(0,b/2,v,stair,b,.38,i%2?stone:0xb6aa96,'stone')
      block(0,v,stair,.38,b)
    }
    for(const s of [-1,1]){
      if(n>1)m.beam([s*stair/2,h+.12,depth/2],[s*stair/2,.19,depth/2+n*.38],.32,.27,stone,'stone',true)
      if(!major)continue
      const steps=10,delta=(span-stair-.7)/2/steps
      for(let j=0;j<=steps;j++){
        const x=s*(stair/2+.18+j*delta),z=depth/2-.13
        m.lathe(x,h,z,[[.17,0],[.139,.94],[.186,1.03],[.091,1.21],[0,1.31]],stone,'stone',8)
        if(j<steps){
          m.box(x+s*delta/2,h+.48,z,delta,.48,.16,0xa99880,'stone')
          for(const t of [.23,.82])m.box(x+s*delta/2,h+t,z,delta,.11,.22,stone,'stone')
        }
      }
      block(s*(span+stair)/4,depth/2-.13,(span-stair)/2,.24,h+1.05)
    }
  }
  function interior(m,block,hall){
    const {w,d,h,type,bays,eave}=hall
    furnishHall(hall,block,props,courtProps)
    const great=type==='state',formal=great||type==='audience'||type==='ritual'
    const y=h+eave
    const [level]=floorsFor(hall)
    if(level){
      loftCeiling(m,level,w,d,bays)
      fitLoft(hall,null,block)
    }else{
      m.box(0,y-.13,0,w,.19,d,ink)
      for(let i=1;i<bays;i++){
        const x=w*(i/bays-.5)
        m.box(x,y-.31,0,.2,.23,d,ox)
        m.box(x,y-.445,0,.13,.045,d,gold)
      }
    }
    if(!formal){
      const rear=-d/2+.34,quiet=type==='study'||type==='office'||type==='library'
      const rows=Math.ceil((d-.5)/.37),step=(d-.5)/rows
      // The continuous stone plinth already closes the floor below.
      // Share exact board boundaries to avoid bright cracks at grazing angles.
      if(type!=='service')for(let j=0;j<rows;j++){
        const x=(w-.41)/2,y=h+.0095,z=(j-rows/2)*step,v=(j+1-rows/2)*step
        const tone=[0x835139,0x794b33,0x87563b,0x78472e,0x855237][j%5]
        m.quad('wood',tone,[-x,y,v],[x,y,v],[x,y,z],[-x,y,z],[0,0,x*.96,step])
      }
      // A low dado and recessed panels stop short of the door leaves.
      for(const f of [1,2,3]){
        m.face((f+2)%4)
        const length=f===2?w:d,b=.32-(f===2?d:w)/2
        m.box(0,h+.45,b,length-.57,.87,.084,ink)
        for(const q of [.16,.92,eave-.67])m.box(0,h+q,b+.045,length-.54,.082,.121,ox)
        const n=Math.ceil(length/2.55)
        for(let j=0;j<=n;j++)m.box((length-.72)*(j/n-.5),h+eave*.5,b+.04,.133,eave,.149,ox)
        if(f===2&&type!=='service'&&type!=='reserve'&&(type!=='office'||hall.name==='中书省')||f===1&&type==='residence'){
          const width=Math.min(2.3,.4*length),height=Math.min(1.93,eave-.98)
          const y=h+.53*eave
          m.panel('courtSilk',0,y,b+.132,width+.22,height+.24,0xb89063,[0,0,5,5])
          m.panel('landscape',0,y,b+.147,width,height,0xfff5df)
          for(const s of [-1,1])m.box(0,y+s*(height/2+.116),b+.144,width+.43,.068,.064,gold)
        }
      }
      m.face(0)
      for(const s of [-1,1]){
        const u=w*(type==='residence'&&s<0?.158:.274)*s,v=-d*.15
        m.beam([u,y-.12,v],[u,h+2.63,v],.031,.031,ink)
        m.lathe(u,h+2.21,v,[[.18,0],[.25,.1],[.25,.44],[.17,.54]],0xffcb86,'lantern',8)
        for(const t of [2.23,2.73])m.box(u,h+t,v,.4,.074,.4,ink)
        if(quiet){
          const a=s*(w/2-1.08)
          for(let j=0;j<4;j++){
            const z=rear+.39
            m.box(a+.025*sin(j),h+1.37+.055*j,z,.61,.052,.23,j%2?0x446460:cream)
          }
        }
      }
      if(type!=='banquet'&&type!=='service'&&type!=='reserve'&&type!=='office'){
        const top=h+(type==='residence'?.8:.86)
        const v=rear+(type==='residence'?.39:.56)
        for(let j=0;j<3;j++){
          m.box(.21+.023*j,top+.023+j*.059,v,.48,.056,.28,j%2?0x3b5851:cream)
          m.box(.21+.023*j,top+.023+j*.059,v+.141,.44,.031,.007,cream)
        }
        m.lathe(.51,top,v,[[.063,0],[.074,.21],[.067,.224]],0x866344,'wood',10)
        for(let j=-1;j<=1;j++)m.beam([.51,top+.13,v],[.51+j*.062,top+.4+.033*j,v+.04*j],.014,.014,ink)
      }
    }
    if(formal){
      for(const s of [-1,1]){
        const x=s*w*.24
        m.panel('courtSilk',x,h+eave*.52,-d/2+.33,1.18,eave*.62,0xe0bd96,[0,0,1,3])
        for(const a of [-1,1])m.box(x,h+eave*(.52+a*.31),-d/2+.335,1.36,.09,.09,gold)
        for(const t of [-1,1]){
          const u=s*(w*.24+t*.72)
          m.lathe(u,h,-d/2+.22,[[.17,0],[.135,.3],[.13,eave-.26]],red,'wood',10)
        }
      }
      // Recessed coffer, gilt curb and radial centrepiece above the seat.
      for(let j=0;j<5;j++){
        const span=3.2-j*.43
        for(const s of [-1,1]){
          m.box(0,y-.43-j*.085,s*span/2,span+.12,.105,.14,j%2?gold:green)
          m.box(s*span/2,y-.43-j*.085,0,.14,.105,span,j%2?gold:blue)
        }
      }
      m.lathe(0,y-1.04,0,[[0,0],[.42,.12],[.61,.19],[.67,.24]],gold,'gilt',12)
      const v=-d*.22
      audienceWalls(m,block,hall)
      throneSetting(m,block,hall,v)
      ceremony(m,block,hall)
      m.box(0,h+.105,v,4.18,.21,2.02,ox)
      m.box(0,h+.225,v,4.23,.049,2.08,gold)
      block(0,v,4.23,2.08,h+.25)
      for(let j=-2;j<=2;j++){
        const x=j*.78,b=2.79-.16*j*j
        m.box(x,h+b/2+.22,v-.86,.78,b,.14,ox)
        m.panel('courtSilk',x,h+b/2+.22,v-.78,.69,.69,0xd8bd91)
        for(const t of [-1,1]){
          const height=(b-.92)/2
          m.panel('loom',x,h+b/2+.22+t*(.38+height/2),v-.78,.655,height,0xa05932)
        }
        for(const a of [-1,1])m.box(x+a*.375,h+b/2+.22,v-.763,.034,b,.042,gold,'gilt')
        m.box(x,h+b+.23,v-.86,.8,.083,.22,gold,'gilt')
      }
      block(0,v-.86,3.9,.18,h+3)
      for(const s of [-1,1]){
        for(const t of [-1,1])m.box(.61*s,h+.52,v+t*.31,.105,.59,.105,ink)
        m.box(.61*s,h+1,v,.095,.51,.78,red)
        m.box(.61*s,h+1.26,v,.13,.066,.82,gold)
      }
      m.box(0,h+.82,v,1.33,.14,.82,red)
      m.box(0,h+1.23,v-.39,1.32,.98,.09,ox)
      m.panel('courtSilk',0,h+1.27,v-.336,1.15,.8,0xfff0cd)
      for(const a of [-1,1]){
        m.lathe(a*.61,h+1.28,v+.34,[[.06,0],[.103,.056],[.067,.14],[0,.168]],gold,'gilt')
        m.box(a*1.52,h+.38,v+.87,.88,.19,.16,ox)
        m.box(a*1.52,h+.49,v+.87,.92,.04,.19,gold)
      }
      m.box(0,h+.94,v+.04,1.09,.13,.65,0xc08248,'loom')
      m.box(0,h+.62,v+.412,1.26,.18,.054,gold,'gilt')
      block(0,v,1.34,.86,h+1.71)
    }
    if(!formal)fitRooms(m,block,hall)
    if(type==='service'||type==='reserve')return
    const carpet=formal?2.36:1.15
    const start=formal?-d*.22+1.045:-d*.055,end=d*.495
    const centre=(start+end)/2
    m.box(0,h+.024,centre,carpet,.02,end-start,formal?0xa32219:0x835234,'loom')
    for(const s of [-1,1]){
      m.box(s*(carpet/2-.07),h+.039,centre,.045,.01,end-start,gold)
      const x=s*w*.31,z=-.22*d
      if(formal){
        m.lathe(x,h,z,[[.39,0],[.35,.13],[.18,.24],[.13,.78],[.44,.88],[.45,.96],[.28,1.24],[.1,1.35],[.09,1.52],[0,1.6]],0x977244,'gilt',12)
        block(x,z,.88,.88,h+1.52)
      }
    }
  }
  for(const hall of halls){
    const {name,x,z,w,d,bays,eave,h,type,side}=hall
    const {m,block,finish}=frame(x,z,side)
    const great=type==='state',rich=great||type==='audience'||type==='ritual'
    const custom=great&&daqing
    const y=h+eave,over=great?1.88:rich?1.34:type==='library'?1.18:.88
    const quiet=['study','office','service'].includes(type)
    const domestic=type==='residence'||type==='banquet'
    dais(m,block,w,d,h,great)
    interior(m,block,hall)
    for(let face=0;face<4;face++){
      m.face(face)
      const span=face%2?d:w,b=face%2?w/2:d/2
      const count=face%2?(great?5:3):bays,bay=span/count
      lintel(m,span,y,b)
      if(rich&&!custom)rafterEnds(m,span,b,y,over,.61,true)
      for(let j=0;j<=count;j++){
        const u=-span/2+bay*j
        if(!(face%2)||j>0&&j<count)post(m,u,b,h,y,great?.244:rich?.194:.145,rich,custom)
        if(j===count)continue
        const a=u+bay/2
        if(face===0&&abs(a)<bay*(great?1.45:.48)){
          if(rich){
            m.box(a,y-1.12,b-.08,bay-.24,.86,.21,ink)
            m.panel('beamPaint',a,y-1.08,b+.041,bay-.38,.49,0xb39465,[0,0,2,1])
            m.box(a,y-1.52,b,bay,.14,.27,ox)
            block(a,b-.08,bay-.24,.31,y-.69,y-1.59)
          }
          for(const s of [-1,1]){
            // Folded leaves against each jamb leave a full-height centre aisle.
            const px=a+s*(bay*.5-.19)
            m.box(px,h+(eave-.88)/2,b-.54,.112,eave-.88,1.03,ox)
            for(let k=0;k<4;k++)m.box(px,h+.44+k*(eave-1.45)/3,b-.54,.14,.077,1.04,gold)
          }
          continue
        }
        m.box(a,h+(eave-.75)*.5,b-.17,bay,eave-.75,.18,
          quiet?0xe4d7bb:domestic?0x734433:face===2?ox:red,quiet?'lime':'wood')
        if(quiet&&face!==0){
          m.box(a,h+.35,b-.055,bay,.7,.13,ash,'stone')
          if(face%2&&j===1)m.panel('paper',a,h+eave*.53,b-.065,bay*.72,.9,cream)
          continue
        }
        if(domestic&&face===0){
          m.panel('mulberry',a,h+eave*.53,b-.061,bay-.23,eave*.56,0xe5c998)
          for(const t of [-1,1]){
            m.box(a+t*bay*.29,h+eave*.53,b,.094,eave*.59,.12,ink)
            m.box(a,h+eave*(.53+t*.27),b,bay,.1,.12,ink)
          }
          for(let k=0;k<8;k++){
            const angle=k*PI/4,next=angle+PI/4,r=Math.min(.64,bay*.21)
            m.beam([a+r*cos(angle),h+eave*.53+r*sin(angle),b],[a+r*cos(next),h+eave*.53+r*sin(next),b],.082,.075,ox)
          }
          continue
        }
        if(rich&&face===0){
          audienceBay(m,a,b,h,eave,bay,great)
          continue
        }
        m.panel('paper',a,h+eave*.54,b-.073,bay-.29,eave*.47,rich?0xe8bd79:cream,[0,0,1,1])
        for(let k=1;k<=7;k++)m.box(u+bay*k/8,h+eave*.54,b-.043,.043,eave*.48,.075,ink)
        for(const q of [.3,.39,.68,.78])m.box(a,h+eave*q,b-.038,bay,.067,.094,ox)
        m.box(a,h+.3,b-.034,bay,.1,.1,gold)
        if(rich&&face%2)for(const s of [-1,1])for(const t of [-1,1])
          m.beam([a,h+(.54+t*.125)*eave,b+.015],[a+s*bay*.19,h+.54*eave,b+.015],.037,.041,0xbe8841)
      }
      if(!face)signboard(m,materials,name,0,y-.8+(custom?tabletOffset.y:0),b+.26+(custom?tabletOffset.z:0),
        Math.min(w*.6,great?4.46:rich?2.94:2.55),great?1.14:rich?.77:.68)
    }
    m.face(0)
    const opening=w/bays*(great?3:1)-.56
    for(const s of [-1,1]){
      block(s*w/2,0,.34,d,y)
      block(s*(w+opening)/4,d/2-.24,(w-opening)/2,.74,y)
      if(great)block(s*w/bays/2,d/2-.38,.7,1.21,y)
    }
    block(0,-d/2,w,.39,y)
    const tiers=hallCrown(m,block,hall,over,low,lintel,custom)
    finish(name,w,d,tiers,h)
  }

  for(const [name,x,z,w,side] of courtGates){
    const {m,block,finish}=frame(x,z,side)
    const main=name==='大庆门',height=main?6.35:4.69,d=main?5:3.18
    for(const s of [-1,1]){
      m.face(s===1?0:2)
      for(const k of (main?[-.5,-.18,.18,.5]:[-.5,.5])){
        post(m,w*k,d/2,0,height,.181,true)
        block(w*k,d/2*s,.41,.41,height)
      }
      lintel(m,w,height,d/2)
      signboard(m,materials,name,0,height-.81,d/2+.36,main?3.82:2.76,main?.98:.74)
      for(const t of [-1,1]){
        const a=t*(w/2-.66)
        m.box(a,(height-.76)/2,d/2,1.22,height-.76,.24,red)
        for(let i=0;i<4;i++)for(let j=0;j<7;j++)
          m.box(a+(i-1.5)*.26,.46+j*.408,d/2+.146,.069,.069,.058,gold,'gilt')
        block(a,s*d/2,1.22,.24,height)
      }
    }
    m.face(0)
    tiledRoof(m,w+2,d+2.2,main?2.64:1.75,'jade',height)
    block(0,0,w+2,d+2.2,height+(main?2.64:1.75),height-1.49)
    finish(name,w,d)
  }
  // Freestanding time towers on the Daqing court. The western court
  // carries its own smaller pair, with the drum on the east.
  for(const [x,z,w,top,s] of towers){
    const {m,block,finish}=frame(x,z)
    timeTower({m,block},w,top,s)
    for(let f=0;f<4;f++){
      m.face(f)
      post(m,-w/2,w/2,0,top,.176,false)
      lintel(m,w,top,w/2)
    }
    m.face(0)
    tiledRoof(m,w+1.83,w+1.83,w*.52,'spire',top)
    finish(s<0?'钟楼':'鼓楼',w,w,2,.24)
  }

  // Open colonnades stop short of the cross-street. Each gallery keeps
  // the space below the roof clear for walkers, including the side gates.
  function gallery(x,z,w,side=0,bays=Math.ceil(w/2.7)){
    const {m,block,finish}=frame(x,z,side)
    for(const s of [-1,1]){
      m.face(s===1?0:2)
      lintel(m,w,3.68,1.05)
      for(let j=0;j<=bays;j++){
        const u=w*(j/bays-.5)
        m.box(u,.19,1.05,.45,.38,.45,stone,'stone')
        m.box(u,1.81,1.05,.24,2.98,.24,red)
        m.box(u,2.98,1.05,.42,.27,.46,green)
        m.box(u,3.15,1.05,.66,.13,.64,ox)
        block(u,s*1.05,.3,.3,3.68)
      }
    }
    tiledRoof(m,w+1.22,3.64,1.19,'house',3.68)
    block(0,0,w+1.22,3.64,4.87,2.83)
    finish('宫廊')
  }
  for(const args of galleries)gallery(...args)
  courtGrounds(frame,root,kit)
  const {m,finish,block}=frame(0,0)
  for(const s of [-1,1]){
    for(let j=0;j<168;j++){
      const z=-108.8-j*1.15
      for(const x of [1.79,5.74])m.box(s*x,.036,z,.23,.063,1.135,stone,'stone')
      m.box(.9*s,.025,z,1.778,.037,1.13,j%3===0?0xb7a891:0xaa9d87,'stone')
    }
    for(const z of [-197,-215,-233,-251,-269,-287]){
      const x=11.25*s
      m.lathe(x,0,z,[[.52,0],[.52,.23],[.38,.33],[.25,.59],[.29,.71],[.12,.82],[.08,5.91],[0,6.32]],red,'wood',12)
      m.lathe(x,5.86,z,[[.08,0],[.2,.14],[.1,.37],[0,.73]],gold,'gilt',10)
      m.box(x,5.69,z,1.46,.087,.087,gold)
      m.hanging(5.64,3.12)
      const pt=(i,a)=>[x+a*.56+.11*sin(i*.52),5.64-i*.26,z+.12+.12*sin(i*.59+a)]
      for(let i=0;i<12;i++)m.quad('courtSilk',0xfff2d9,
        pt(i+1,-1),pt(i+1,1),pt(i,1),pt(i,-1),[0,i/4,1,(i+1)/4])
      m.hanging()
      block(x,z,.79,.79,6.4)
    }
    // Preserve the archived draw and collision order: each row of
    // processional poles is immediately followed by its own lamp posts.
    for(const light of processionalLights)if(light[0]===8.45*s)lampPost(light)
  }
  for(const light of processionalLights)if(Math.abs(light[0])!==8.45)lampPost(light)
  function lampPost([x,z,h]){
    const axis=Math.abs(x)===8.45
    const profile=axis?[[.36,0],[.29,.27],[.11,.36],[.11,1.47],[.31,1.58]]:[[.45,0],[.43,.27],[.2,.47],[.13,1.4],[.42,1.58]]
    m.lathe(x,0,z,profile,stone,'stone',8)
    place(root,market.lantern(0),x,h,z)
    const width=axis?.62:.68
    block(x,z,width,width,h)
  }
  // The two gate-side pavilions return towards the city, flanking the
  // five unobstructed passages. Each door is depicted folded open.
  for(const s of [-1,1]){
    const {offset,z,cap}=xuandePavilion
    const q=frame(offset*s,z)
    q.m.box(0,1.1,0,5.7,2.2,5.7,ash,'stone')
    q.m.box(0,2.2,0,cap,.23,cap,stone,'stone')
    for(let f=0;f<4;f++){
      q.m.face(f)
      for(const u of [-2.4,-.8,.8])post(q.m,u,2.4,2.3,6.74,.154,true)
      lintel(q.m,4.8,6.74,2.4)
      for(const y of [2.49,3.13]){
        if(f)q.m.box(0,y,2.4,4.8,.1,.14,red)
        else for(const j of [-1,1])q.m.box(j*1.6,y,2.4,1.6,.1,.14,red)
      }
      for(let j=0;j<14;j++){
        const x=-2.34+j*.35
        if(f||abs(x)>.77)q.m.box(x,2.82,2.4,.07,.67,.07,ox)
      }
    }
    q.m.face(0)
    watchPlatform(q,s)
    tiledRoof(q.m,7.35,7.35,2.78,'spire',6.74)
    q.finish('阙亭',5.91,5.91,1,2.315)
  }
  // City-side hinges, with the studded faces turned into the passage.
  for(const [left,right] of imperialOpenings(24)){
    const length=(right-left)/2,z=-106+1.82-length/2
    const columns=Math.round(length/.42)
    for(const side of [-1,1]){
      const x=(side===1?left:right)+side*.09
      m.box(x,3.65,z,.16,7.28,length,red)
      for(let i=0;i<columns;i++){
        const a=z+length*((i+.5)/columns-.5)
        m.box(x+side*.08,3.65,a,.018,7.24,length/columns-.012,ox)
        for(let k=0;k<9;k++)
          m.box(x+side*.115,.51+k*.78,a,.086,.129,.129,gold,'gilt')
      }
      block(x+side*.04,z,.24,length,7.29)
    }
  }
  finish('御道与仪仗')
  const [gx,gz]=garden
  const pavilion=frame(gx,gz,0,.0925)
  for(const s of [-1,1])for(const a of [-1,1]){
    post(pavilion.m,1.86*s,1.86*a,0,3.46,.13,false)
    pavilion.block(1.86*s,1.86*a,.3,.3,3.46)
  }
  tiledRoof(pavilion.m,5.84,5.84,2.27,'spire',3.46)
  pavilion.block(0,0,5.84,5.84,5.73,3)
  // A small garden Go table. The east and south sides stay open.
  const table=pavilion.m
  for(const side of [2,3]){
    table.face(side)
    for(let j=-4;j<=4;j++)table.box(j*.415,.53,1.86,.081,.87,.09,ox)
    for(const h of [.17,.74,.98])table.box(0,h,1.86,3.72,.095,.14,red)
    table.box(0,.32,1.65,3.42,.125,.48,ink)
    if(side===2)pavilion.block(0,-1.7,3.72,.56,1.02)
    else pavilion.block(-1.7,0,.56,3.72,1.02)
  }
  table.face(0)
  table.lathe(0,0,0,[[.48,0],[.44,.12],[.22,.24],[.2,.54],[.49,.66]],ash,'stone',12)
  table.box(0,.737,0,1.31,.16,1.31,stone,'stone')
  table.box(0,.838,0,1.08,.061,1.08,0xd69b53)
  for(let n=-9;n<=9;n++){
    table.box(.054*n,.87,0,.005,.004,.98,ink)
    table.box(0,.87,.054*n,.98,.004,.005,ink)
  }
  for(const [j,[a,b]] of [[6,6],[-6,-6],[6,-5],[-6,6],[5,7],[3,6],[4,6],[4,5],[5,5],[3,5],[-5,3],[-6,4]].entries())
    table.lathe(a*.054,.871,b*.054,[[.018,0],[.025,.011],[.018,.02],[0,.023]],j%2?cream:0x221d1a,'glaze',10)
  pavilion.block(0,0,1.32,1.32,.87)
  for(const s of [-1,1]){
    table.lathe(s*1.13,0,0,[[.25,0],[.21,.06],[.26,.26],[.21,.44],[.27,.48],[0,.49]],0x507166,'glaze',14)
    pavilion.block(s*1.13,0,.49,.49,.49)
  }
  pavilion.finish('后苑亭',4,4)
  // Low scholar-stone groups, with a clear approach from the east.
  for(const [x,z,h] of [[gx-5,gz+4,.93],[gx-3.7,gz+3.8,1.52],[gx-2.7,gz+4.2,.72],[gx+5.2,gz-2.2,1.13]]){
    const rock=frame(x,z)
    rock.m.lathe(0,0,0,[[.66,0],[.52,.39*h],[.69,.54*h],[.38,.71*h],[.3,h],[0,h*1.07]],0x706c5c,'stone',7)
    rock.block(0,0,1.2,1.2,h)
    rock.finish('苑石')
  }
}
