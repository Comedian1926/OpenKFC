import {rearOpening} from '../capital/shopBacks.js'
import {place,rng} from '../craft.js'
import {meshWriter} from './mesh.js'
import {tiledRoof} from './roof.js'
import {silkLamp} from './silkLamp.js'

const {PI,sin,cos}=Math
const lime=0xeadcbf,grey=0x878578,slate=0x535a59,oak=0x72442b,dark=0x412719

// Lateral shoots cling to the damp edge of the cap. Leaves bend away
// from the plaster, alternating between olive, copper and muted green.
function creeper(m,x,h,z,roll){
  const dyes=[0x74773a,0x9d872f,0x788349,0x596735,0xaa5823,0x9a7227]
  const s=Math.sign(z)
  for(let i=0;i<12;i++){
    const a=x+(roll()-.5)*1.56
    const length=(.35+roll()*1.57)*(1-.66*Math.abs(a-x))
    const drift=roll()-.5
    let last=[a,h,z]
    for(let j=0;j<length/.091;j++){
      const node=[a+drift*j*.047+sin(j*.73+i)*.048,h-.091*(j+1),z+.026*s*sin(i+j)]
      m.beam(last,node,.012,.012,0x544929,'detail:wood')
      last=node
      const w=(j%2?1:-1)*(.077+.059*roll()),l=.086+roll()*.115
      const p=(t,b)=>[node[0]+t*w+b*l*.43,node[1]-l*t+b*w*.56,node[2]+s*(.084*sin(t*2.3)+.016*b)]
      const c=dyes[Math.floor(roll()*dyes.length)]
      for(const d of [-1,1]){
        m.quad('leaf',c,node,p(.14,d*.77),p(.57,d),p(.5,0),undefined,.72)
        m.quad('leaf',c,p(.5,0),p(.57,d),p(1,0),p(1,0))
      }
    }
  }
}

// Cut the opening right through the wall. Each radial course terminates on
// the same rectangle on both faces, with a deep reveal between the two lips.
function moonDoor(m){
  const cy=1.22,h=3.44,w=3.63
  const corners=[-PI/2,-Math.atan(cy/w),Math.atan((h-cy)/w),PI/2,
    PI-Math.atan((h-cy)/w),PI+Math.atan(cy/w),1.5*PI]
  const at=(a,r,z)=>[cos(a)*r,cy+sin(a)*r,z]
  function outer(a,z){
    const r=Math.min(w/Math.abs(cos(a)),(sin(a)>0?h-cy:cy)/Math.abs(sin(a)))
    return at(a,r,z)
  }
  for(let i=1;i<corners.length;i++){
    const n=Math.ceil((corners[i]-corners[i-1])*10)
    for(let j=0;j<n;j++){
      const span=(corners[i]-corners[i-1])/n,a=corners[i-1]+j*span,b=a+span
      const stone=[0x77776b,0x686961,0x87857a,0x777467][(j+i)%4]
      for(const s of [-1,1]){
        const [u,v]=s>0?[a,b]:[b,a]
        const z=.193*s
        const panel=[at(u,1.65,z),outer(u,z),outer(v,z),at(v,1.65,z)]
        if(panel.some(p=>p[1]>0))
          m.quad('lime',lime,...panel,panel.flatMap(([x,y])=>[x*.57,y*.57]))
        const course=(r,t,d,e,col)=>m.quad('stone',col,at(u,r,d*s),at(u,t,e*s),at(v,t,e*s),at(v,r,d*s),[0,0,.17,.13])
        course(1.59,1.64,.231,.265,grey)
        course(1.64,1.85,.265,.265,stone)
        course(1.85,1.87,.265,.19,slate)
        const k=u+s*.004
        m.quad('detail:stone',slate,at(u,1.65,.267*s),at(u,1.85,.267*s),at(k,1.85,.267*s),at(k,1.65,.267*s))
      }
      m.quad('stone',stone,at(a,1.59,-.231),at(a,1.59,.231),at(b,1.59,.231),at(b,1.59,-.231))
    }
  }
  for(const s of [-1,1]){
    m.box(s*2.61,.2,0,2.066,.4,.488,grey,'stone')
    m.box(s*2.67,.429,0,1.94,.061,.53,slate,'stone')
    m.box(s*3.51,1.78,0,.263,3.56,.475,grey,'stone')
    m.box(s*2.81,3.29,.36,.093,.27,.112,oak)
    silkLamp(m,s*2.81,3.21,.64,1.14)
  }
  m.box(0,3.405,0,7.46,.148,.6,dark)
  for(let j=-16;j<=16;j++)m.box(.225*j,3.504,0,.09,.11,1.39,oak)
  tiledRoof(m,7.96,1.6,.59,'porch',3.57)
}

export function backLanes({town,materials,building,tree,obstacle,shade}){
  const roll=rng(34121)
  const gate=meshWriter(materials)
  moonDoor(gate)
  creeper(gate,2.36,3.34,.31,roll)
  creeper(gate,-2.31,3.34,-.31,roll)
  gate.face(2)
  silkLamp(gate,-2.82,3.28,.62,1)
  place(town,gate.finish('槐庭月門'),-18.72,0,79.5,PI/2)
  for(const s of [-1,1])obstacle(-18.72,79.5+s*2.33,.478,2.61,3.57)
  obstacle(-18.72,79.5,1.6,7.96,4.16,2.57,{side:true,hw:3.98,hd:.8,hip:.49,eave:3.57,rise:.59})
  shade(-18.72,79.5,3.6,10)

  // The north hall sits higher than the back lane. The landing and all
  // three steps share their dimensions with the walking surface.
  building(-25.8,73.4,9.8,6.6,2,'shop','',0,.63)
  const m=meshWriter(materials)
  function paving(x,z,w,d,h,c){
    m.box(x,h/2,z,w,h,d,c,'stone')
    obstacle(x,z,w,d,h)
  }
  paving(-25.8,74.07,10.3,8.48,.63,grey)
  // The back door opens onto the lower lane. Carry the timber sill
  // past the plinth and step down from +.756 to the existing paving.
  const [lo,hi]=rearOpening('locust'),back=-25.8+(lo+hi)*.5
  paving(back,69.54,hi-lo+.51,.55,.63,grey)
  for(let i=0;i<4;i++)paving(back,69.075-.39*i,hi-lo+.51+.096*i,.39,.6-.15*i,i%2?grey:0xa39a89)
  for(let k=0;k<3;k++)paving(-25.8,78.54+.46*k,3.13+.14*k,.46,.475-.158*k,k%2?grey:0xa39a89)
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=-25.8+s*(1.77+i*1.07)
      m.lathe(x,.63,78.08,[[.134,0],[.135,.083],[.07,.127],[.071,.76],[.102,.81],[.012,.91]],grey,'stone')
    }
    for(const y of [.85,1.24])m.box(-25.8+s*3.38,y,78.08,3.27,.095,.114,oak)
    obstacle(-25.8+s*3.38,78.08,3.34,.2,1.49)
    silkLamp(m,-25.8+s*3.61,3.81,77.18,1.32)
  }
  tree(-24.55,84.55,'scholar',1.19,197,-1)
  tree(-29.07,80.08,'ginkgo',.78,591,-1)
  tree(21.47,77.26,'ginkgo',.91,375,1)

  // Out-of-square garden walls. Short overlapping collision slices track
  // the actual coping instead of blocking the open wedge with one large box.
  function wall(x,z,X,Z,h,windows=0,door=null){
    const w=Math.hypot(X-x,Z-z),angle=Math.atan2(z-Z,X-x)
    const b=meshWriter(materials)
    const gap=door&&door.map(v=>v-(z+Z)/2)
    const panels=gap?[[-w/2,gap[0]],[gap[1],w/2]]:[[-w/2,w/2]]
    for(const [left,right] of panels){
      const mid=(left+right)/2,run=right-left
      b.box(mid,h/2,0,run+.07,h,.29,lime,'lime')
      b.box(mid,.18,0,run+.1,.36,.38,grey,'stone')
      b.box(mid,.373,0,run+.14,.059,.41,slate,'stone')
    }
    if(gap){
      for(const a of gap)b.box(a,1.17,0,.164,2.34,.429,oak)
      b.box((gap[0]+gap[1])/2,2.354,0,gap[1]-gap[0]+.29,.16,.41,oak)
      obstacle(x,(door[0]+door[1])/2,.45,door[1]-door[0],h+.326,2.274)
    }
    b.box(0,h,0,w+.21,.15,.52,dark)
    b.box(0,h+.26,0,w+.28,.132,.114,slate,'stone')
    const n=Math.ceil(w/.187)
    for(const s of [-1,1]){
      const e=s*(w/2+.124)
      b.quad('tiles',grey,[-e,h,s*.386],[e,h,s*.386],[e,h+.247,0],[-e,h+.247,0],[0,0,w*.55,.38])
      for(let i=0;i<=n;i++){
        const u=w*(i/n-.5)
        b.beam([u,h+.262,0],[u,h+.01,s*(.397+.037*roll())],.072,.066,i%3?slate:grey,'stone',true)
      }
      for(let i=1;i<=windows;i++){
        const u=w*(i/(windows+1)-.5)
        b.box(u,1.59,.159*s,1.28,1.12,.049,0x271e17)
        for(const j of [-1,1]){
          b.box(u+j*.652,1.59,.21*s,.089,1.17,.107,oak)
          b.box(u,1.59+j*.573,.21*s,1.44,.091,.117,oak)
        }
        if(i%2===0){
          for(const dir of [-1,1])for(let k=-3;k<=3;k++){
            const line=f=>[u+dir*f,1.59+f+k*.288,.19*s]
            b.beam(line(Math.max(-.614,-.55-k*.288)),line(Math.min(.614,.55-k*.288)),.037,.05,oak)
          }
        }else for(let j=-3;j<=3;j++)b.box(u+.16*j,1.59,.19*s,.032,1.06,.057,oak)
        for(const j of [-1,1])b.box(u,1.59+j*.31,.213*s,1.25,.042,.06,oak)
        b.box(u,1,.21*s,1.59,.1,.301,grey,'stone')
      }
    }
    if(windows){
      const side=x>0?1:-1
      creeper(b,-w*.36,h-.035,.27*side,roll)
      if(w>9)creeper(b,w*.32,h-.035,.27*side,roll)
    }
    place(town,b.finish('花窗夾巷'),(x+X)/2,0,(z+Z)/2,angle)
    const slices=Math.ceil(w/.25)
    for(let i=0;i<slices;i++){
      const t=(i+.5)/slices
      if(door&&z+t*(Z-z)>door[0]&&z+t*(Z-z)<door[1])continue
      obstacle(x+t*(X-x),z+t*(Z-z),.34+Math.abs(X-x)/slices,.34+Math.abs(Z-z)/slices,h+.326)
    }
  }
  wall(-31.18,76.3,-31.18,87.1,2.64,3)
  wall(-31.18,87.1,-26.9,90.7,2.32)
  wall(-26.9,90.7,-18.67,90.7,2.52,2)
  wall(-18.72,83,-18.72,90.7,2.42,0,[86.92,89.1])
  wall(-18.72,76,-20.97,75.9,2.36)
  wall(15.82,76.18,23.76,80.7,2.66,2)
  wall(23.76,80.7,30.56,80.7,2.05)
  wall(15.37,82.84,21.63,85.61,1.82)
  wall(21.63,85.61,23.4,89.1,2.34)
  silkLamp(m,18.46,2.62,78.14,.95)
  silkLamp(m,23.73,2.62,81.14,1.04)

  // A low garden well with a worn stone lip, wooden pulley and rope.
  const wx=-27.98,wz=85.83
  m.lathe(wx,0,wz,[[.95,0],[.95,.13],[.78,.19],[.78,.65],[.86,.69],[.85,.81],[.55,.81],[.53,.13]],grey,'stone',12)
  m.lathe(wx,0,wz,[[.55,.23],[0,.23]],0x26372e,'glaze',16)
  for(const s of [-1,1])m.box(wx+s*.938,1.02,wz,.16,2.04,.174,oak)
  m.box(wx,1.77,wz,2.37,.15,.16,dark)
  for(let i=-5;i<=5;i++)m.box(wx+i*.047,1.77,wz,.044,.226,.227,0xb28954)
  m.box(wx,1,wz+.099,.032,1.55,.035,0xa4855a)
  m.box(wx+1.21,1.575,wz,.071,.456,.078,oak)
  m.box(wx+1.346,1.376,wz,.29,.056,.057,dark)
  // A spare hooped bucket and a bent willow handle beside the winch.
  const bx=wx+1.08,bz=wz-.58
  m.lathe(bx,0,bz,[[.19,0],[.245,.44],[.214,.44],[.16,.038],[0,.038]],0x996434,'wood',12)
  for(const h of [.069,.341]){
    const r=.204+h*.124
    m.lathe(bx,0,bz,[[r,h],[r,.041+h]],0x343233,'stone',12)
  }
  const handle=a=>[bx+.23*cos(a),.385+.27*sin(a),bz+.092*sin(a)]
  for(let i=0;i<10;i++)m.beam(handle(i*PI/10),handle((i+1)*PI/10),.025,.024,oak)
  obstacle(bx,bz,.45,.45,.58)
  obstacle(wx,wz,1.76,1.59,.81)
  obstacle(wx,wz,2.42,.234,2.04)
  shade(wx,wz,3.61,3.61)
  place(town,m.finish('槐庭井臺'),0,0,0)
}
