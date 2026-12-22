import {datum} from './relief.js'
// Field modules are built once. The planting strip, gate, worker, roof and
// water share the plot transform, even on the oblique canal-side streets.
import {Color} from 'three'
import {plantedPages} from './livedYards.js'
import {lotusNames,lotusModule,lotusModel} from './lotusBeds.js'
import {marshKits} from './marshKits.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {rng} from '../craft.js'

const bamboo=0xb59157,old=0x785037,light=0xe0bb77,dark=0x492d20,earth=0x684b32
const leaves=[0x597031,0x91a447,0x526a39,0x778042,0x9ca756,0x506235]
const stone=[0x8d8475,0xb4a692,0x79766e,0x766956,0x9a9079]
export const leaf=(m,x,y,z,t,l,h,w,col,curl,flex=1)=>{
  const a=Math.sin(t),b=Math.cos(t),blade=w<.055
  const curve=blade?.12+.4*curl:.19+.32*curl
  const at=(f,k)=>{
    const breadth=(blade?Math.sqrt(1-f):Math.sin(f**.85*Math.PI)**.69)*w
    const off=breadth*k+w*.34*f*f*Math.sin(t*17)
    const arch=h*(f+curve*4*f*(1-f))
    return [x+a*l*f+b*off,y+arch-Math.abs(k)*breadth*.28+off*Math.sin(t)*.29,z+b*l*f-a*off]
  }
  if(!m.fine){
    m.quad('vine',col,at(0,0),at(.53,1),at(1,0),at(.57,-1),[.5,0,1,.52*flex,.5,flex,0,.63*flex])
    return
  }
  // A curved blade tapers to one vertex. Wide leaves also have a central
  // vein and a turn at the margin. Keep the root fixed in the wind field.
  m.shadowPatch('vine',()=>{
    const n=blade?4:3,strip=[]
    for(let k=0;k<n;k++){
      const u=k/n,v=(k+1)/n
      for(let a=-1;a<1;a+=blade?2:1){
        const b=blade?1:a+1
        strip.push(m.quad('vine',col,at(u,a),at(u,b),at(v,b),at(v,a),[0,u*flex,1,v*flex],(.59+.41*v)*(a<0?.9:1)))
      }
    }
    const root=strip[0],tip=strip.at(-1)+2
    if(blade){
      const l=strip[1]+3,r=strip[1]+2
      return [root,root+1,r,root,r,l,l,r,tip]
    }
    const a=strip[0]+3,b=strip[1]+2,c=strip[2]+3,d=strip[3]+2
    return [root,b,a,a,b,d,a,d,c,c,d,tip]
  })
}
function bloom(m,x,y,z,r,size,pink,fine){
  const col=pink?[0xe98896,0xfbd3ae,0xcf5160]:[0xffcc59,0xf59e31,0xffeca1]
  const n=fine?10:5
  for(let k=0;k<n;k++){
    const l=size*(.71+r()*.36)
    leaf(m,x,y,z,k*2.4,l,l*(k<n*.61?.28:.81),l*(fine?.37:.72),col[k%3],.25,.42)
  }
  if(fine)m.lathe(x,y+.008,z,[[.029,0],[.021,.034],[0,.041]],0xd68221,'vine',5)
}
function bed(m,key,r,fine){
  const flowers=key==='pink'||key==='gold',beans=key==='beans'
  for(const f of [-1,1]){
    const a=f>0?2.1:-2.1,b=-a
    m.quad('stone',0x6f543b,[f*.86,-.1,a],[f*.86,-.1,b],[f*.58,.15,b],[f*.58,.15,a],[0,0,2.2,.23])
    m.quad('stone',earth,[a*.39,-.1,-f*2.1],[b*.39,-.1,-f*2.1],[b*.28,.151,-f*2.1],[a*.28,.151,-f*2.1])
  }
  m.quad('stone',earth,[-.59,.15,2.1],[.59,.15,2.1],[.59,.15,-2.1],[-.59,.15,-2.1],[0,0,.68,2.25])
  if(beans){
    for(let j=0;j<=(fine?5:2);j++){
      const b=3.65*(j/(fine?5:2)-.5)
      for(const f of [-1,1])m.beam([.45*f,0,b],[-.12*f,1.87,b+.057],.046,.048,bamboo)
      if(fine)m.box(0,1.49,b+.05,.129,.068,.086,dark)
    }
    m.box(0,1.57,0,.065,.06,4.2,light)
    if(fine)for(let i=0;i<4;i++)m.box(.28-i*.15,.53+i*.32,0,.039,.043,4.1,old)
    for(let k=0;k<(fine?13:8);k++){
      const f=k%2?1:-1,z=r()*3.9-1.95
      for(let j=0;j<(fine?15:5);j++){
        const h=.15+r()*1.55
        leaf(m,(.42-h*.24)*f,h,z,r()*6.28,.25,.11,.116,leaves[j%6],.57)
        if(fine&&j%5===1)m.beam([.21*f,h,z],[.29*f,h-.29,z+.046],.034,.027,0x647224,'vine')
      }
    }
    return
  }
  const n=fine?8:6
  for(const sign of [-1,1])for(let j=0;j<n;j++){
    const x=sign*(.24+r()*.14),z=((j+.25+.53*r())/n-.5)*4.1
    const k=.76+.39*r(),y=.14+r()*.04
    if(key==='leek'){
      for(let a=0;a<(fine?18:9);a++)
        leaf(m,x+r()*.18,y,z+r()*.13,2.42*a,k*.28*r(),k*(.29+.4*r()),fine?.017:.061,leaves[a%5],.32)
    }else if(flowers){
      const h=.34+r()*.52
      if(fine)m.beam([x,y,z],[x,y+h+.025,z],.022,.024,0x5b6a2b,'vine')
      for(let a=0;a<(fine?14:5);a++)
        leaf(m,x,y+a*h/(fine?17:8),z,a*2.4,.222*k,.19*k,fine?.082:.16,leaves[a%5],.49)
      for(let l=0;l<(fine?4:2);l++){
        const px=x+Math.cos(l*2.45)*.15,pz=z+Math.sin(l*2.45)*.14
        const py=y+h-.124*l
        if(fine)m.beam([x,py-.14,z],[px,py,pz],.015,.018,0x66732c,'vine')
        bloom(m,px,py,pz,r,k*.128,key==='pink',fine)
      }
    }else{
      for(let a=0;a<(fine?15:6);a++){
        const t=a/(fine?15:6),l=k*(.134+.27*t)
        leaf(m,x,y,z,a*2.4+r()*.58,l,k*(.413-.29*t),k*(.092+.086*t),
          a<3?0xadc969:leaves[a%5],.32+.45*r())
      }
    }
  }
  if(fine)for(let k=0;k<44;k++){
    const f=k%2?1:-1
    m.box(f*(.59+.18*r()),.072+r()*.068,r()*4-2,.089,.066,.12,k%4?earth:old,'stone')
  }
}
function fence(m,r,fine){
  for(let k=0;k<=4;k++){
    const x=k-2
    m.beam([x,-.13,0],[x+r()*.05,1.08+.09*r(),r()*.061],.089,.084,k%2?old:bamboo,'wood',true)
    if(fine)for(const y of [.23,.88])m.box(x+.016,y,.012,.106,.079,.143,dark)
  }
  for(const y of [.21,.91])m.box(0,y,-.042,4.1,.073,.072,bamboo)
  if(!fine)return
  for(let k=0;k<30;k++){
    const x=k*.131-1.93
    m.beam([x,.114,.013],[x+(r()-.5)*.089,.938+.081*r(),.046],.032,.024,k%4?bamboo:old)
  }
  for(let l=0;l<7;l++)for(let k=0;k<8;k++){
    const at=i=>[i*.5-2,.304+l*.081+.022*Math.sin(i*3.4+l),.031+((i+l)%2?.05:-.05)]
    m.beam(at(k),at(k+1),.022,.041,l%2?old:bamboo)
  }
  for(let k=0;k<22;k++){
    const x=r()*4-2,z=(r()-.5)*.23
    for(let j=0;j<6;j++)leaf(m,x,-.04,z,r()*6.28,.33*r(),.1+.38*r(),.031,leaves[k%5],.51)
  }
}
function well(m,fine){
  m.lathe(0,-.12,0,[[1.14,0],[1.05,.21],[.82,.26],[.82,.75],[.5,.75],[.49,.14],[0,.14]],0x6d6857,'stone',12)
  if(fine){
    for(let k=0;k<12;k++){
      const p=(t,h)=>[.756*Math.sin(t*.5236),h,.756*Math.cos(t*.5236)]
      m.beam(p(k,.65),p(k+.982,.65),.517,.21,stone[k%5],'stone',true)
      for(let j=0;j<3;j++)m.beam(p(k+j%2*.5,.21+.121*j),p(k+.96+j%2*.5,.21+.121*j),.24,.111,stone[(j+k)%5],'stone')
    }
    m.lathe(0,.14,0,[[.51,0],[0,.02]],0x323937,'glaze',14)
  }
  for(const s of [-1,1]){
    m.box(.94*s,.96,0,.143,2.03,.15,old)
    if(fine)m.beam([.94*s,.3,.42],[.94*s,1.25,0],.091,.086,bamboo)
  }
  m.box(0,1.73,0,2.36,.135,.15,dark)
  for(let i=0;i<(fine?19:1);i++){
    const t=i/(fine?19:1)*6.283
    m.box(0,1.73+.133*Math.cos(t),.133*Math.sin(t),.6,.042,.044,bamboo)
  }
  m.beam([0,1.74,.13],[0,.21,.13],.023,.023,light)
  m.box(1.16,1.54,0,.081,.42,.09,old)
  m.box(1.32,1.35,0,.41,.092,.089,old)
  m.lathe(-.69,.08,.76,[[.176,0],[.225,.43],[.196,.43],[.155,.077],[0,.077]],old,'wood',11)
  if(fine){
    for(const y of [.21,.46])m.lathe(-.69,y,.76,[[.23,0],[.23,.034]],dark)
    for(const s of [-1,1])m.box(-.69+.21*s,.55,.76,.028,.26,.037,old)
    m.box(-.69,.68,.76,.43,.042,.051,old)
  }
}
function bench(m,r,flowers,fine){
  for(const x of [-1.11,1.11])for(const z of [-.37,.37])m.box(x,.31,z,.091,.76,.092,old)
  for(let i=0;i<4;i++)m.box(0,.7,i*.25-.375,2.88,.079,.236,i%2?bamboo:old)
  for(let j=0;j<4;j++){
    const x=.7*(j-1.5),z=Math.sin(j*8)*.141
    if(flowers){
      m.lathe(x,.74,z,[[.168,0],[.235,.274],[.259,.284],[.25,.315],[.207,.321],[0,.297]],
        [0x98b9a9,0xb16644,0x7f644a,0xb39a6c][j],'glaze',fine?16:6)
      for(let a=0;a<(fine?25:7);a++)leaf(m,x,1.041,z,a*2.39,.26,.266*r(),.076,leaves[a%5],.79)
      for(let a=0;a<(fine?7:3);a++)
        bloom(m,x+.14*Math.sin(2.4*a),1.24+.11*r(),z+.136*Math.cos(2.4*a),r,.119,j%2,fine)
    }else{
      m.lathe(x,.74,z,[[.199,0],[.309,.244],[.32,.269],[.299,.287],[.257,.152],[0,.152]],bamboo,'wood',fine?13:7)
      if(fine)for(let a=0;a<5;a++){
        const w=.239+.019*a
        m.lathe(x,.79+.048*a,z,[[w,0],[w+.006,.016]],a%2?old:light)
      }
      for(let a=0;a<(fine?16:4);a++){
        const u=x+r()*.4-.2,v=z+r()*.38-.19
        m.lathe(u,.938+r()*.097,v,[[.04,0],[.086,.07],[.063,.119],[0,.136]],j%2?0xc78b36:0x9eae57,'vine',5)
      }
    }
  }
}

function bower(m,fine){
  m.box(0,.07,0,5.09,.48,5.09,0x928771,'stone')
  m.box(0,.24,0,5.1,.141,5.1,0xbab09a,'stone')
  for(let a=0;a<4;a++){
    m.face(a)
    const x=2.08
    m.lathe(x,.31,x,[[.255,0],[.251,.11],[.169,.2],[.164,.25]],0x978875,'stone')
    m.lathe(x,.47,x,[[.16,0],[.142,2.41]],0x7b3a22,'wood',fine?12:5)
    m.box(0,2.96,x,4.72,.272,.213,dark)
    if(!fine)continue
    m.box(0,2.851,x+.096,4.33,.074,.067,0x9d6833)
    m.box(0,3.17,x,5.33,.116,.24,old)
    m.box(x,2.75,x,.43,.193,.43,0x703822)
    for(let t=-1;t<=1;t++){
      const u=1.22*t
      m.box(u,3.074,x+.12,.24,.25,.72,0x793b28)
      m.box(u,3.169,x+.214,.78,.127,.27,0x9f6d3e)
    }
    for(const f of [-1,1]){
      m.beam([f*2.02,2.33,x],[f*1.42,2.862,x],.139,.13,0x6c3825,'wood',true)
      m.beam([f*2.02,2.22,x],[f*1.33,2.852,x],.079,.062,0xaf7944)
    }
    for(let i=-10;i<=10;i++){
      const u=i*.231
      m.beam([u*.47,3.76,1.14],[u,2.997+.115*(u/2.31)**4,2.9],.096,.126,old,'wood',true)
    }
  }
  m.face(0)
  tiledRoof(m,6.24,6.24,1.95,fine?'slate':'house',3.22,0,null,fine,0,0,false,0,
    {wing:.37,hip:1,tint:0x687474})
  // The near roof already carries the turned finial from tiledRoof.
  if(!fine)m.lathe(0,5.16,0,[[.33,0],[.33,.24],[.18,.39],[.206,.63],[0,1.04]],0xb48c50,'stone')
}
function remnant(m,r,fine){
  for(let k=0;k<5;k++){
    const x=.8*(k-2),h=[.48,.96,1.51,1.18,.68][k]
    m.box(x,(h-.26)/2,0,.81,h+.022,.556,0x9f8b6b,'lime')
    for(const f of [-1,1]){
      m.box(x,.085,f*.24,.799,.28,.232,stone[k],'stone')
      if(fine){
        for(let i=0;i<4;i++){
          const u=x+i*.196-.293
          m.box(u,h-.114-r()*.07,.033*f,.193,.252,.526,stone[Math.floor(r()*5)],'stone')
          for(let j=0;j<6;j++)leaf(m,u,.083,.315*f,r()*6.28,.33,.12+.37*r(),.044,leaves[i],.35)
        }
        for(let j=0;j<14;j++){
          const v=x+r()*.66-.33,z=f*(.28+r()*.02)
          const y=(h-.29)*r()+.123
          m.box(v,y,z,.057+r()*.122,.045+r()*.141,.033,j%2?0x75664e:0xb29771,'stone')
        }
      }
    }
  }
}
function wild(m,key,r,fine){
  if(key==='rubble'){
    for(let k=0;k<(fine?21:5);k++){
      const x=(r()-.5)*1.69,z=r()-.5
      m.beam([x,-.008,z],[x+.12+r()*.28,.014+r()*.15,z+r()*.17],.237,.15,stone[k%5],'stone',true)
    }
  }else if(key==='lily'){
    for(let k=0;k<(fine?11:5);k++){
      const l=r()*.66,t=6.28*r(),x=l*Math.cos(t),z=l*Math.sin(t)
      const w=.12+.13*r(),y=.025+k*.0027,col=[0x6a863a,0x918a39,0x477548,0x537a3c][k%4]
      const rim=a=>[x+w*Math.sin(a+t),y+.02+.014*Math.cos(a*3),z+w*Math.cos(a+t)]
      const n=fine?12:6
      for(let j=0;j<n;j++)m.quad('vine',col,rim(j*5.89/n),rim((j+1)*5.89/n),[x,y,z],[x,y,z],[0,.34,1,.19])
    }
    if(fine)bloom(m,.18,.079,.06,r,.156,true,true)
  }else{
    const reeds=key==='rush'
    const amount=fine?(reeds?132:79):26
    for(let k=0;k<amount;k++){
      const t=k*2.399,u=r()*.62,f=Math.cos(t),g=Math.sin(t)
      const h=(reeds?1.22:.63)*(.39+r()*.81-u*.56)
      const x=u*f,z=u*g
      leaf(m,x,-.067,z,1.571-t+(r()-.5)*2.38,.16+r()*.38,h,
        fine?(reeds?.008+r()*.017:.022+r()*.041):.05,
        k%9===2?0xb89b58:leaves[k%6],.17+r()*.46)
      if(reeds&&fine&&k%33===1){
        const stalk=1.02+r()*.54
        const a=x+f*.082,b=z+g*.083
        m.beam([x,-.07,z],[a,stalk,b],.011,.012,0x918643,'wood',true)
        m.lathe(a,stalk-.19,b,[[.008,0],[.017,.019],[.021,.114],[.015,.186],[.003,.209],[0,.264]],0x79472b,'wood',8)
      }
    }
    if(reeds&&fine)for(let j=0;j<7;j++){
      const a=r()*6.28,w=.069+r()*.141
      m.lathe(.7*Math.sin(a),-.115,.64*Math.cos(a),[[w,0],[w*1.14,.079],[w*.81,.12+w*.23],[0,.145+w*.22]],stone[j%4],'stone',6)
    }

  }
}

// Three ages in a clump. Near and far tiers share root, inclination and
// branching offsets. The existing vine shader bends each leaf at its base.
function culms(m,fine){
  const jade=[0x3e5731,0x556931,0x738445,0x839051,0x536737]
  for(let j=0;j<4;j++){
    const h=[6.78,5.26,6.12,3.87][j],a=j*2.4,dx=Math.cos(a),dz=Math.sin(a)
    const at=t=>[dx*(.34+.61*t*t),h*t-.11,dz*(.34+.61*t*t)]
    const width=.089-.007*j
    const steps=fine?13:3
    for(let i=0;i<steps;i++){
      const p=at(i/steps),q=at((i+1)/steps),w=width*(1-.51*i/steps)
      m.beam(p,q,w,w,j%2?0x7f8141:0x5a6d3c)
      if(fine)m.box(...p,w+.015,.037,w+.015,0x9e995c)
    }
    for(let i=0;i<10;i++){
      const t=.35+.061*i+.036*Math.cos(j)
      const p=at(t),b=a+i*2.399,len=(.85+.22*Math.sin(i+2*a))*(1.47-.8*t)
      const q=[p[0]+len*Math.sin(b),p[1]+len*.32,p[2]+len*Math.cos(b)]
      if(fine)m.beam(p,q,.025,.024,0x63703a)
      const n=fine?11:4
      for(let k=0;k<n;k++){
        const f=k/n,theta=b+(k%2?-1:1)*(.31+.91*Math.cos(3*f+j))
        const y=p[1]+(q[1]-p[1])*f
        leaf(m,p[0]+(q[0]-p[0])*f,y,p[2]+(q[2]-p[2])*f,theta,
          (fine?.44:.74)+.18*Math.sin(i+a+2*f),.29*Math.cos(i*8+j+4*f)-.098,
          fine?.041:.127,jade[(k+j+i)%5],.66,.83)
      }
    }
  }
}
const names={culms:'斑竹',fence:'篱落',lily:'浮叶',rush:'香蒲',bower:'临池小亭',beans:'瓜架',leek:'葱畦',greens:'青菜',
  pink:'红菊',gold:'黄菊',remnant:'残垣',brush:'蒿草',rubble:'碎瓦',pots:'花案',baskets:'收菜筐',well:'井台',
  ...lotusNames}
export function gardenModule(art,key,fine){
  const m=meshWriter(art),r=rng(11359+key.charCodeAt(0)*129+key.length)
  m.fine=fine
  if(lotusNames[key])lotusModule(m,key)
  else if(key==='culms')culms(m,fine)
  else if(key==='fence')fence(m,r,fine)
  else if(key==='well')well(m,fine)
  else if(key==='bower')bower(m,fine)
  else if(key==='baskets'||key==='pots')bench(m,r,key==='pots',fine)
  else if(key==='remnant')remnant(m,r,fine)
  else if(['rush','lily','rubble','brush'].includes(key))wild(m,key,r,fine)
  else bed(m,key,r,fine)
  return m.finish('里坊·'+names[key])
}
export function gardenKits(art,batch){
  const models={},tint=new Color()
  for(const key of Object.keys(names)){
    const large=['bower','remnant','fence','beans','well','culms'].includes(key)
    models[key]={
      near:batch(gardenModule(art,key,true),96,true),
      far:batch(gardenModule(art,key,false),192,false),
      end:key==='bower'?375:large?212:key==='lily'?69:lotusNames[key]?108:136
    }
  }
  const marsh=marshKits(art,batch)
  return (i,j,p,view,low,zoom,transform,place,pool,reflect,season='autumn')=>{
    const focus=Math.min(zoom,1.55)
    if(j>=22)marsh(i,j,p,view,low,focus,transform,place,season)
    for(const g of plantedPages(i,j)){
      const d=Math.hypot(p.x-g.x,p.z-g.z)
      if(!view.inView(g.x,g.z,d,31)||d>(g.kind===3?410:274))continue
      for(const o of g.parts){
        const model=g.lotus?lotusModel(o,season):o.model
        if(!model)continue
        const kit=models[model],span=Math.hypot(p.x-o.x,p.z-o.z,p.y-1)
        if(span>kit.end*(low?.7:1)*focus)continue
        const fine=span<(o.model==='bower'?(low?37:64):(low?19:33))*focus
        transform.position.set(o.x,o.shift??datum(o.x,o.z),o.z)
        transform.rotation.y=o.yaw
        if(g.lotus&&season==='spring')transform.scale.set(.77*o.l,.62*o.height,.77*o.depth)
        else transform.scale.set(o.l,o.height,o.depth)
        transform.updateMatrix()
        tint.setRGB(o.tone,.91*o.tone+.09,1.157-.16*o.tone)
        place(fine?kit.near:kit.far,tint)
        if(pool&&!g.lotus&&g.x===pool.x&&g.z===pool.z&&o.model!=='lily')reflect(kit.far,tint)
      }
    }
  }
}
