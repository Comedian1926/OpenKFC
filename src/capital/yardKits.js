import {serviceKit} from './workyardKits.js'
import {courtTrades} from './shopWorkyards.js'
import {cottageKit} from './cottageArt.js'
import {cottagePlots} from './cottagePlots.js'
import {courtKit} from './innerCourtArt.js'
import * as T from 'three'
import {expand,unpack} from '../loading/archive.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {meshWriter} from '../architecture/mesh.js'
import {hanging,porcelain,branch} from '../architecture/shops.js'
import {rng} from '../craft.js'

export async function loadYardGates(){
  const file=await fetch(new URL('./yard-gates.bin',import.meta.url))
  if(!file.ok)throw Error('院门构件读取失败 '+file.status)
  return decodeGates(await expand(file))
}
export async function decodeGates(bytes){
  const gltf=await new GLTFLoader(new T.LoadingManager()).parseAsync(unpack(bytes).buffer,'')
  const gates={}
  gltf.scene.traverse(o=>{
    if(!o.isMesh)return
    const [name,slot]=o.name.split('_')
    const group=gates[name]??=new T.Group()
    group.name='院门·'+name
    // Blender lays out the kits on a contact sheet. Mesh-local origins
    // coincide with each gate threshold, irrespective of that sheet layout.
    const mesh=new T.Mesh(o.geometry,o.material)
    mesh.name=slot
    mesh.castShadow=slot!=='lantern'
    mesh.receiveShadow=true
    group.add(mesh)
  })
  return gates
}

const wood=0x73442b,dark=0x42291c,hemp=0xb78d55
function rack(m){
  for(const s of [-1,1]){
    for(const t of [-1,1])m.beam([1.16*s,.03,.46*t],[1.16*s,2.12,-.035*t],.079,.09,wood,'wood',true)
    for(let i=0;i<4;i++)m.box(1.16*s,1.88+i*.034,0,.123,.021,.15,hemp)
  }
  m.box(0,2.02,0,2.91,.098,.11,wood)
  hanging(m,-.58,2.01,0,.88,1.46,2,.083,true)
  hanging(m,.46,2.012,0,.97,1.17,0,.067,true)
  m.lathe(.36,.009,.1,[[.255,0],[.317,.366],[.292,.383],[.226,.077],[0,.075]],hemp,'reed',14)
  for(const y of [.068,.31])m.lathe(.36,y,.1,[[.27+.15*y,0],[.27+.15*y,.036]],dark,'wood',14)
}
function woodpile(m,partial=false){
  const rand=rng(partial?738:133)
  for(const x of [-1,1]){
    m.box(x,.1,0,.16,.2,1.18,dark)
    m.box(x,.62,-.426,.12,1.21,.12,wood)
  }
  // Roughly split billets. Keep one flat face on some logs, leave bark
  // on the curved faces and expose lighter heartwood at both cuts.
  for(let row=0;row<6;row++)for(let j=0;j<11-row;j++){
    if(row===5&&j===4)continue
    if(partial&&(row>3||j+row>7))continue
    const x=(j-5+row*.5)*.165,y=.278+row*.14+.012*rand()
    const z=.36+rand()*.27,back=-.58+.21*rand(),lean=.055*(rand()-.5)
    const phase=rand()*6.283,r=.078+.009*rand(),split=rand()<.54
    const bark=[0x714730,0x513427,0x694330,0x825538][Math.floor(rand()*4)]
    const cut=[0xd49b63,0xb67844,0xce905f,0xe2b67d][Math.floor(rand()*4)]
    const sides=split?6:7,ring=[]
    for(let k=0;k<sides;k++){
      const a=phase+(split?4.46*k/(sides-1):6.283*k/sides)
      const radius=r*(.89+.17*rand())
      ring.push([radius*Math.cos(a),radius*Math.sin(a)])
    }
    for(let k=0;k<sides;k++){
      const [a,b]=ring[k],[c,d]=ring[(k+1)%sides]
      const p=[x+a,y+b,z],q=[x+c,y+d,z],u=[x+a+lean,y+b,back],v=[x+c+lean,y+d,back]
      const bare=split&&k===sides-1
      m.quad('wood',bare?cut:bark,u,v,q,p,[.12*k,0,.12*k+.09,z-back])
      const l=[x+a*.76,y+b*.76,z+.003],h=[x+c*.76,y+d*.76,z+.003]
      m.quad('wood',bare?cut:0x96613b,p,q,h,l,[0,0,.12,.026])
      m.quad('wood',cut,l,h,[x,y,z+.003],[x,y,z+.003],[0,0,.1,.1],k===1?.72:1)
      m.quad('wood',cut,v,u,[x+lean,y,back],[x+lean,y,back],[0,0,.1,.1],.86)
    }
  }
  for(const x of [-1,1])for(let j=0;j<4;j++)
    m.box(x,.953+j*.031,-.426,.136,.024,.145,hemp)
  m.beam([1.23,0,.33],[1.04,1.17,-.41],.102,.092,wood,'wood',true)
  if(!partial)return
  // Basket of kindling occupies the cleared end of the log rack.
  m.lathe(.685,.02,.225,[[.185,0],[.283,.445],[.283,.466],[.241,.464],[.161,.053],[0,.048]],hemp,'reed',16)
  for(const [y,r] of [[.094,.21],[.368,.269],[.463,.29]])m.lathe(.685,y,.225,[[r,0],[r,.027]],dark,'wood',16)
  for(let i=0;i<27;i++){
    const a=i*2.4,r=.174*Math.sqrt(rand()),x=r*Math.cos(a),z=r*Math.sin(a)
    m.beam([.685+.78*x,.155,.225+z],[.685+1.55*x,.593+rand()*.42,.225+z*1.56],
      .024+rand()*.037,.043,i%3?0x986234:0xc78d52,'wood',true)
  }
}
function basin(m){
  m.lathe(-.4,.01,0,[[.4,0],[.532,.395],[.529,.477],[.448,.482],[.372,.196],[0,.193]],0x908573,'stone',18)
  m.lathe(-.4,.392,0,[[.41,0],[0,.002]],0x526e69,'glaze',18)
  m.beam([-1,.55,.289],[.21,.505,.08],.124,.055,wood,'wood',true)
  porcelain(m,.594,0,.136,.314,.775,0x6c7b62)
  porcelain(m,.852,0,-.335,.213,.472,0x704834)
  m.box(.485,.021,-.169,1.39,.051,1.09,0x8d7b69,'stone')
}
function garden(m){
  for(const s of [-1,1])m.box(.847*s,.26,0,.29,.52,.78,0x817564,'stone')
  m.box(0,.55,0,2.51,.14,.82,wood)
  const random=rng(4581)
  for(const [i,x] of [-.83,-.09,.784].entries()){
    const z=[-.044,.068,-.034][i],r=[.204,.282,.213][i],h=[.297,.193,.351][i]
    const col=[0xb0643f,0x628574,0xa67647][i]
    const belly=i===1?1:.82
    const profile=[[.58,0],[.6,.08],[belly,.52],[.91,.84],[1,.89],[1,1],[.87,1],[.85,.83],[0,.82]]
    m.lathe(x,.62,z,profile.map(([u,v])=>[r*u,h*v]),col,'glaze',24)
    m.lathe(x,.62+h*.83,z,[[r*.86,0],[0,.011]],0x372212,'wood',18)
    m.lathe(x,.62+h*.9,z,[[r+.002,0],[r+.002,.013]],i===1?0xb1b794:0x623925,'glaze',24)
    const top=.62+h*.84
    if(i!==1)branch(m,x,top,z,i?.343:.414,777+i,.036)
    for(let j=0;j<(i===1?58:24);j++){
      const a=j*2.4,c=Math.cos(a),s=Math.sin(a)
      const l=(i===1?.38:.22)*(.53+.56*random()),w=.013+random()*.022
      const rise=(i===1?.44:.25)*(.47+.45*random()),bend=.37+random()*.84
      const pt=(u,v)=>[x+c*l*u-s*w*v,top+rise*(1.78*u-bend*u*u),z+s*l*u+c*w*v]
      const tint=[0x72843d,0x546429,0x93984d,0x446333][j%4]
      for(let k=0;k<4;k++){
        const u=k/4,v=u+.25
        m.quad('leaf',tint,pt(u,-1+u),pt(u,1-u),pt(v,1-v),pt(v,v-1))
      }
    }
  }
}
function path(m){
  verges(m,82)
  const rand=rng(82)
  for(let row=0;row<24;row++){
    const split=row%4===1||row%4===2
    for(const step of split?[-1,1]:[0]){
      const x=step*.404+(rand()-.5)*.06,z=(row-11.5)*.66
      const w=(split?.79:1.593)-rand()*.042
      m.box(x,-.037+rand()*.01,z,w,.09,.615+rand()*.032,rand()>.32?0xb2aba0:0xa39d93,'stone')
    }
  }
}

// A shallow tile hood, projecting timber ends and an apron of dressed
// masonry give the otherwise flat side elevation a second shadow line.
export function sideEaves(m,w,d,f,variant){
  for(const face of [1,3]){
    m.face(face)
    const z=w/2,a=d/2-.08,y=f>1?3.74:2.91
    const depth=[.53,.85,.72][variant]
    if(f>1||variant!==0){
      for(let j=0;j<6;j++){
        const x=-a+j*a/3,r=x+a/3
        const tip=u=>[u,y+.107*(u/a)**4,z+depth]
        m.quad('tiles',0x74716a,tip(x),tip(r),[r,y+.379,z],[x,y+.379,z],[0,0,a/4,1])
        m.beam(tip(x),tip(r),.102,.133,wood)
        if(j%2===0)m.beam([x+.14,y-.36,z],[x+.14,y+.036,z+depth-.11],.109,.115,dark)
      }
    }
    m.box(0,.251,z+.077,d-.071,.482,.187,0x80776b,'stone')
    m.box(0,.504,z+.111,d,.08,.203,0x584941,'stone')
    if(f>=2){
      for(const s of [-1,1])m.box(s*(a-.194),y*.5,z+.123,.174,y,.214,variant===1?0x743526:dark)
    }
  }
  m.face(0)
}

export function yardKits(gates,art,batch){
  const kits={}
  for(const [key,group] of Object.entries(gates??{})){
    for(const part of group.children)part.material=art[part.name]
    kits[key]=batch(group,256,key.startsWith('near'))
  }
  for(const [key,build] of Object.entries({garden,basin,woodpile,kindling:m=>woodpile(m,true),rack,path})){
    const m=meshWriter(art)
    build(m)
    kits[key]=batch(m.finish('院中·'+key),96,key!=='path')
  }
  kits.service=courtTrades.map((_,k)=>[true,false].map(near=>batch(serviceKit(art,k,near),near?12:48,near)))
  kits.innerHall=[0,1].map(k=>[true,false].map(near=>batch(courtKit(art,k,near),near?48:192,near)))
  // Keep bare poles and branches in winter without changing the shared
  // garden material or republishing the entire neighbourhood each frame.
  const vine=art.vine.clone()
  vine.onBeforeCompile=art.vine.onBeforeCompile
  vine.customProgramCacheKey=art.vine.customProgramCacheKey
  vine.userData.orchard='summergreen'
  const leaves={...art,vine}
  kits.croft=cottagePlots.map((_,k)=>[true,false].map(near=>batch(cottageKit(leaves,k,near),near?24:96,near)))
  const collar=meshWriter(art)
  undergrowth(collar)
  kits.collar=batch(collar.finish("树下·草叶"),128,false)
  return kits
}

// Door placement follows the first-storey bay selected by distant().
// Put the landing across the full frontage so off-axis entries also
// connect to the courtyard path without cutting through a tree.
export function houseFront(m,w,d,i,open=false){
  const z=d/2,bays=w>8?3:2,bay=w/bays,door=i%3%bays
  const ink=0x392019,bronze=0xa38551,cedar=[0x613624,0x85432a,0x593527][i%3]
  const rand=rng(287+i*785)
  m.face(0)
  const n=Math.ceil(w/1.23)
  for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*w/n
    m.box(x,.023,z+.48,w/n-.014,.129,.999,rand()>.48?0x807565:0x908679,'stone')
    m.box(x,.037,z+.969,w/n-.018,.136,.099,0x887e72,'stone')
  }
  for(let k=0;k<bays;k++){
    const x=(k-(bays-1)/2)*bay
    if(k===door){
      for(const s of [-1,1]){
        m.box(x+s*.894,1.35,z+.1,.151,2.51,.184,ink)
        m.box(x+s*.894,.242,z+.129,.214,.342,.227,0x847e73,'stone')
        if(open){
          for(const y of [.32,1.25,2.31])m.box(x+s*.806,y,z-.365,.053,.124,.754,ink)
          m.box(x+s*.76,1.25,z-.68,.085,.147,.095,bronze)
          continue
        }
        for(let u=0;u<4;u++)m.box(x+s*(.107+u*.2),1.26,z+.085,.19,2.32,.048,u%2?wood:cedar)
        for(const y of [.267,1.268,2.321]){
          m.box(x+s*.417,y,z+.132,.798,.117,.06,ink)
          for(const t of [.15,.662])m.box(x+s*t,y,z+.172,.034,.039,.04,bronze)
        }
        m.box(x+s*.184,1.23,z+.184,.132,.21,.03,bronze)
        for(let j=0;j<8;j++){
          const pt=a=>[x+s*.184+.062*Math.cos(a),1.185+.072*Math.sin(a),z+.22]
          m.beam(pt(j*Math.PI/4),pt((j+1)*Math.PI/4),.017,.018,0xc09358)
        }
      }
      m.box(x,2.49,z+.18,2.07,.101,.136,cedar)
    }else{
      const variation=(i%3+2*k)%3
      const span=variation===2?1.12:bay*.65
      const y=variation===2?2.09:1.882,h=variation===2?.88:1.49
      for(const s of [-1,1]){
        m.box(x+s*(span/2+.036),y,z+.104,.076,h+.14,.119,cedar)
        m.box(x,y+s*(h/2+.036),z+.106,span+.138,.086,.124,cedar)
      }
      for(let j=-3;j<=3;j++)m.box(x+span*j/8,y,z+.077,.032,h,.048,ink)
      for(const j of [-1,0,1])m.box(x,y+h*j/4,z+.091,span,.031,.039,ink)

    }
  }
}

export function verges(m,seed){
  const rand=rng(seed)
  for(const s of [-1,1]){
    for(let i=0;i<13;i++){
      const x=s*(.93+rand()*.31),z=(rand()-.5)*15.25
      const size=.12+.27*rand()
      for(let j=0;j<9;j++){
        const angle=rand()*6.283,dx=Math.cos(angle),dz=Math.sin(angle)
        const h=size*(.34+.64*rand()),r=.04+rand()*size*.46
        const p=[x+dx*r*.34,.053,z+dz*r*.34],tip=[x+dx*r*1.48,h,z+dz*r*1.48]
        m.quad('leaf',j%3?0x687036:0xafa35f,[x-dz*.018,-.028,z+dx*.018],[x+dz*.018,-.028,z-dx*.018],
          [p[0]+dz*.012,p[1],p[2]-dx*.012],tip)
      }
    }
    for(let k=0;k<53;k++){
      const x=s*(.49+rand()*1.21),z=(rand()-.5)*15.2
      const a=rand()*6.283,u=.036+.085*rand(),v=u*.376
      const pt=(l,w,h)=>[x+l*u*Math.sin(a)+w*v*Math.cos(a),h,z+l*u*Math.cos(a)-w*v*Math.sin(a)]
      m.quad('leaf',k%2?0xa26a31:0xb39248,pt(-1,0,.014),pt(.19,1,.019),pt(1,0,.028),pt(.1,-1,.024))
    }
  }
}

// Folded basal leaves, dry litter and narrow seed blades in one batch.
// The trunk rotation and size vary per address.
function undergrowth(m){
  const random=rng(90356)
  const leaf=(x,z,a,l,w,h,tint)=>{
    const c=Math.cos(a),s=Math.sin(a)
    const pt=(u,v,y)=>[x+c*l*u-s*w*v,y-.034,z+s*l*u+c*w*v]
    const start=pt(0,0,0),ridge=pt(.43,0,h*.86),tip=pt(1,.24,h)
    m.quad('leaf',tint,start,pt(.47,1,h*.7),tip,ridge,undefined,.85)
    m.quad('leaf',tint,start,ridge,tip,pt(.47,-1,h*.69))
  }
  for(let i=0;i<25;i++){
    const t=random()*6.283,r=.39+.62*random()**2
    const x=r*Math.cos(t),z=r*Math.sin(t),size=.093+.21*random()
    for(let j=0;j<8;j++){
      const broad=i%3===0
      leaf(x,z,t+j*2.39,size*(.46+random()*.53),broad?.034:.012,
        size*(broad?.36+random()*.6:.66+random()*.8),[0x48502b,0x738038,0x8a8539,0x657337,0xa19251][Math.floor(random()*5)])
    }
  }
  for(let i=0;i<62;i++){
    const t=random()*6.283,r=.36+1.25*random()
    leaf(r*Math.cos(t),r*Math.sin(t),random()*6.283,.058+.106*random(),.016+random()*.024,
      .015+.022*random(),[0xa27a37,0x815328,0xb79048,0x64522d][i%4])
  }
}
