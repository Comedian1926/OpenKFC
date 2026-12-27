import {fittedShell} from './southwestRooms.js'
import {washPanel} from './southwestWash.js'
import {northHatch,northSash} from './northJoinery.js'
import {rng} from '../craft.js'

const oak=0x805337,ink=0x5a3b2c,elm=0xaa7749,stone=0x75695e
const signs=[-1,1]

// The fibre map is a 2:1 sheet, not the ward's four-row lattice atlas.
// Supply its final UVs here so both node backends read the same paper.
// The even U offset preserves the light slot for the legacy room shader.
function paperSheet(m,{id,x,y,w,h},z,tint,inside=false){
  const span=Math.min(.97,w/h*.484)
  const u=id*2+(1-span)*(id%2?.77:.26)
  m.panel('room',inside?-x:x,y,z,w,h,tint,[inside?u+span:u,.016,inside?u:u+span,.984])
}

// The fitted fronts are built as walls with openings. A dark panel in front
// of a standard wall would occlude the worktop when looking back out.
function opening(m,[l,r,lo,hi,style],fine,lights,ward){
  const x=(l+r)/2,y=(lo+hi)/2,w=r-l,h=hi-lo
  for(const u of [l,r])m.box(u,y,2.936,.114,h+.18,.259,ink)
  m.box(x,hi,2.924,w+.204,.119,.245,oak)
  if(style==='counter'||style==='open'){
    // The solid worktop and lintel already belong to the shared shell.
    if(ward==='north')return northHatch(m,style,l,r,lo,hi,fine)
    if(style==='open')m.box(2.272,y,3.046,.094,h,.306,ink)
    if(!fine)return
    for(const s of signs){
      const u=x+s*(w/2-.15)
      m.beam([u,lo-.32,3.025],[u,lo-.045,style==='counter'?3.253:3.195],.093,.085,oak,'wood',true)
    }
    if(style==='counter'){
      // A three-leaf screen is stacked against one jamb of the serving hatch.
      for(let i=0;i<3;i++){
        const u=l+.189+i*.064,z=3.039-i*.079
        m.box(u,y,z,.27,h-.069,.067,[oak,elm,oak][i])
        for(const v of [lo+.11,hi-.11])m.box(u,v,z+.039,.289,.079,.029,ink)
      }
      m.box(x,hi-.105,3.016,w,.096,.095,ink)
    }
    return
  }
  m.box(x,lo,2.928,w+.214,.123,.337,oak)
  if(style==='boards'){
    const n=fine?5:1
    for(let i=0;i<n;i++)m.box(l+(i+.5)*w/n,y,2.93,w/n-.009,h,.072,i%2?oak:0x805737)
    for(const v of [lo+.16,hi-.16])m.box(x,v,2.98,w,.118,.044,ink)
    if(fine)m.beam([l,lo+.22,2.986],[r,hi-.22,2.986],.047,.078,oak)
    return
  }
  // An inner sheet and the exterior paper share one wick and sit behind
  // the actual muntins. The work hatches above remain entirely open.
  const paper=lights.find(a=>a.x===x)
  const depth=style==='flower'?2.929:2.901
  paperSheet(m,paper,depth,0xe7dbbf)
  m.face(2)
  paperSheet(m,paper,.045-depth,0xd7cdb4,true)
  m.face(0)
  if(ward==='north')return northSash(m,style,x,y,w,h,fine)
  if(style==='flower'){
    // Reserve the diamond for the upper light.
    for(const v of [lo+.35,hi-.42])m.box(x,v,2.923,w,.052,.148,oak)
    for(const u of [l+w/3,r-w/3])m.box(u,y,2.917,.068,h,.166,oak)
    if(!fine)return
    for(let i=0;i<3;i++){
      const u=l+w*(i+.5)/3
      for(const a of signs){
        m.box(u+a*w/19,y-.031,2.952,.024,h-.087,.046,oak)
        for(const b of signs)m.beam([u+a*w/6,hi-.217,2.979],[u,hi-.217+b*.173,2.979],.035,.031,elm)
      }
    }
    return
  }
  // Narrow, upright splints in a deeper, shaded frame.
  const n=Math.ceil(w/(fine?.159:.37))
  for(let i=1;i<n;i++)m.box(l+w*i/n,y,2.965,.046,h,.08,oak)
  if(fine){
    m.box(x,lo+.141,3.005,w,.037,.046,elm)
    // A few wider rails on the interior carry the splints and paper.
    for(const s of signs)m.box(x,y+s*(h/2-.031),2.845,w,.062,.09,oak)
    const leaves=Math.ceil(w/.715)
    for(let i=1;i<leaves;i++)m.box(l+w*i/leaves,y,2.848,.037,h,.068,ink)
  }
}

function pull(m,x,y,z,s,reed){
  const brass=0xa78751,plate=0x58432f
  m.box(x,y,z,.025,.158,.107,plate)
  for(const t of signs)m.box(x-s*.016,y+t*.056,z,.023,.022,.021,brass)
  m.beam([x,y,z],[x-s*.061,y,z],.032,.032,brass,'wood',true)
  const point=i=>{
    const a=i*Math.PI/6
    return [x-s*(.049+.008*Math.sin(a)),y-.076+.078*Math.cos(a),z+(reed?.047:.078)*Math.sin(a)]
  }
  for(let i=0;i<12;i++)m.beam(point(i),point(i+1),.016,.016,reed?plate:brass)
}

function entry(m,{door,half,head,recess,station},fine){
  const z=3-recess
  m.box(door,head+.047,z+.029,2*half+.4,.163,.252,ink)
  m.box(door,.155,z-.051,2*half+.094,.076,.187,0x78543b)
  for(const s of signs){
    const x=door+s*(half+.054)
    m.box(x,head/2,z-.061,.124,head,.271,oak)
    if(!fine)continue
    // A folded plank face, three cross-rails, and a latch on the inside.
    const pullY=station==='bed'?1.095:station==='cane'?1.137:1.233
    for(const y of [.372,pullY,head-.184])
      m.box(x-s*.074,y,z-.16-half/2,.054,.101,half-.036,ink)
    for(let i=1;i<4;i++)m.box(x-s*.07,head/2+.063,z-.154-i*half/4,.011,head-.196,.013,ink)
    pull(m,x-s*.109,pullY,z-half,s,station==='bed'||station==='cane')
  }
  if(!recess)return
  // The exposed joists and return boards measure the actual depth of the recess.
  m.box(door,2.87,3.019,half*2+.809,.21,.226,ink)
  m.box(door,2.84,3-recess/2,half*2+.422,.144,recess,oak)
  for(const s of signs){
    const x=door+s*(half+.176)
    m.box(x,.335,3-recess/2,.106,.396,recess,stone,'stone')
    m.box(x,2.694,3-recess/2,.116,.157,recess,ink)
  }
  if(fine){
    for(let j=-2;j<=2;j++)m.box(door+j*.319,2.745,3-recess/2,.081,.107,recess+.093,elm)
    for(let i=0;i<4;i++)
      m.box(door+(i-1.5)*half*.5,.151,3-recess/2,half*.5-.01,.034,recess,0x9b8e7d,'stone')
  }
}

// The joints are shallow shaded edges on a continuous surface. A physical
// gap here would flash the light slab below at grazing angles.
function flooring(m,station,floor){
  const tiled=station==='table'||station==='oven',across=station==='cane'
  const n=tiled?10:across?24:station==='bed'?17:21
  const span=across?2.826:3.835,depth=across?3.835:2.826
  const palette=tiled?[0x978572,0x887d70,0x9c8975,0x827668]:
    station==='cane'?[0xa57d58,0x9e7754,0xb38968,0x987453]:[0x987456,0xa47a58,0x966b4e,0x996f54]
  const layer=tiled?'stone':'wood',joint=tiled?.023:.016
  const pt=(x,z)=>[x,floor+.008,z]
  if(across)m.face(1)
  const rand=rng(729+n)
  for(let j=0;j<n;j++){
    const back=(j*2/n-1)*depth,front=((j+1)*2/n-1)*depth
    let l=-span
    while(l<span-.01){
      const step=tiled?(j%2&&l===-span?.48:.94):l===-span?1.3+rand()*3:2.6+rand()*2
      const r=span-l-step<.44?span:l+step
      const u=rand(),v=rand(),col=palette[Math.floor(rand()*palette.length)]
      const rate=tiled?.78:.39
      const strip=(a,b,c,d,shade)=>m.quad(layer,col,pt(a,d),pt(b,d),pt(b,c),pt(a,c),
        [u+(a-l)*rate,v+front-d,u+(b-l)*rate,v+front-c],shade)
      strip(l,r-joint,back,front-joint,1)
      strip(r-joint,r,back,front-joint,.62)
      strip(l,r,front-joint,front,.58)
      l=r
    }
  }
  m.face(0)
  for(const s of signs){
    m.box(s*3.819,.307,0,.088,.316,5.69,0x6e4935)
    m.box(s*3.798,.468,0,.11,.042,5.69,0xa47b50)
  }
}

// A sheltered solid side against the cookhouse and the granary. Reserve the
// small shaded openings for the garden-facing sides and the rear sleeping bay.
function returns(m,plan,h,fine){
  const {pier,lights}=plan.elevation
  for(const side of [1,2,3]){
    const rear=side===2,a=rear?4:3,z=rear?3:4
    m.face(side)
    m.box(0,.333,z+.038,a*2,.454,.105,stone,'stone')
    m.box(0,.565,z+.067,a*2,.085,.134,ink)
    m.box(0,h-.196,z,a*2,.278,.209,ink)
    if(rear)m.box(-pier,h/2,z,.169,h,.172,oak)
    const [light]=lights[side]
    if(!light)continue
    const {x,w,y}=light,b=light.h/2
    paperSheet(m,light,z+.039,0x91765a)
    m.box(x,y-b,z+.079,w+.253,.124,.224,oak)
    m.box(x,y+b,z+.072,w+.232,.134,.179,ink)
    const n=fine?Math.floor(w/.146):4
    for(let i=0;i<=n;i++)m.box(x+w*(i/n-.5),y,z+.091,i&&i<n?.044:.091,2*b,.085,0x805738)
    if(!fine)continue
    // Only the window needs a short weather board. Stop short of the side passage.
    const slope=u=>[u,y+b+.093,z+.287]
    m.quad('wood',0x725641,slope(x-w*.62),slope(x+w*.62),
      [x+w*.62,y+b+.259,z-.01],[x-w*.62,y+b+.259,z-.01])
    m.beam(slope(x-w*.62),slope(x+w*.62),.083,.097,ink,'wood',true)
    m.face((side+2)%4)
    m.box(-x,y,-z+.172,w+.17,2*b+.182,.052,ink)
    if(plan.ward==='north'){
      // Use the same light and paper on the inner face. Give the two
      // rear rooms different rails rather than printing a second grille.
      paperSheet(m,light,.204-z,0xc8ad83,true)
      const pane=plan.elevation.station==='oven'?3:4
      for(let k=0;k<=pane;k++)m.box(-x+w*(k/pane-.5),y,.238-z,.052,2*b,.054,oak)
      for(const h of rear?[y-b+.24,y+b-.246]:[y])
        m.box(-x,h,.242-z,w,.046,.053,ink)
    }else m.panel('paper',-x,y,-z+.204,w,b*2,0xcead76,[0,.257,.74,.492])
    m.box(-x,y-b,-z+.213,w+.211,.098,.13,oak)
  }
  m.face(0)
}

export function fittedHouse(m,plan,eave,floor,fine){
  const p=plan.elevation
  fittedShell(plan,eave,floor,(x,z,w,d,top,base,col,layer,side)=>{
    if(side!==undefined&&washPanel(m,plan,side,x,z,w,d,base,top,col))return
    m.box(x,(base+top)/2,z,w,top-base,d,col,layer)
  })
  for(const x of [-3.964,3.964])for(const z of [2.961,-2.961]){
    m.box(x,eave/2,z,.195,eave,.19,ink)
    m.box(x,.296,z,.24,.534,.24,stone,'stone')
  }
  m.box(p.pier,eave/2,3,.162,eave,.216,oak)
  m.box(0,eave-.186,3,8,.346,.254,ink)
  if(fine){
    flooring(m,p.station,floor)
    m.box(0,eave-.13,0,7.92,.207,.187,oak)
    for(const x of [p.pier-1.67,p.pier+1.64])m.box(x,eave-.222,0,.168,.223,5.95,ink)
    m.box(0,.26,-2.817,7.82,.218,.065,ink)
    for(const x of [-3.831,3.831])m.box(x,eave/2,.094,.142,eave,.163,ink)
    // End grain visible above the front beam, following the supporting bays.
    for(const [a,b,n] of [[-3.89,p.pier,8],[p.pier,3.89,7]])
      for(let k=0;k<n;k++)m.box(a+(b-a)*k/n,eave-.118,3.135,.122,.151,.567,oak)
  }
  returns(m,plan,eave,fine)
  entry(m,p,fine)
  for(const window of p.windows)opening(m,window,fine,p.lights[0],plan.ward)
}
