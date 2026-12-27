import {bridgeFrame,keyBay} from './bridgeFrame.js'
import {riverfront} from './quayHalls.js'
import {canalMaterials,deckWindow} from '../architecture/canalMaterials.js'
// Original open timber span. The alternating polygonal ribs are an
// interpretation of woven arch construction, not a surveyed reconstruction.
import {Group} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {hanging,porcelain,teaService,table} from '../architecture/shops.js'
import {bake,place,rng} from '../craft.js'
import {deckY} from '../layout.js'
import {rainbow as b,pier,storehouses,ferryStalls} from './bridgeMarket.js'

const sides=[-1,1],lacquer=0xa73321,rust=0x822e1b,wood=0x78412a,oak=0x542f20
const hemp=0xc3965d,ash=0x85776a,black=0x382721
const height=z=>deckY(b,b.z+z)
const crest=[-12.5,0,12.5]
export const bridgeLights=sides.flatMap(s=>crest.map(z=>[b.x+s*5.21,height(z)+2.92,b.z+z]))
export const wovenLights=[
  [-5.22,-14.3,2.42],[-5.24,-2.1,2.22],[-5.19,9.55,2.36],
  [5.2,-9.55,2.28],[5.27,2.1,2.39],[5.21,14.3,2.45]
].map(([x,z,y])=>[b.x+x,height(z)+y,b.z+z])
const beam=(m,a,c,w,h,color)=>m.beam(a,c,w,h,color,'wood',true)

function span(m,n){
  const edge=b.width/2-.14,rand=rng(6652)
  bridgeFrame(m,n,height)
  for(const s of sides){
    for(let j=0;j<5;j++)for(let i=-5;i<=5;i++){
      const x=i*.998+(j%2-.5)*.41
      n.box(x,.553-j*.41,s*(14.57+rand()*.063),.98,.396,.364,j===4?0x4e4b42:rand()>.58?0x908573:ash,'stone')
    }
  }
  for(let j=-16;j<16;j++){
    const z=j*1.25,t=z+1.25,ay=height(z),by=height(t)
    beam(m,[0,ay-.293,z],[0,by-.293,t],b.width-.15,.276,oak)
    const mid=(z+t)/2,h=(ay+by)/2,open=keyBay(z,t)
    if(j%2===0)m.box(0,ay-.448,z,10.05,.27,.192,rust)
    for(const s of sides){
      const x=edge*s
      for(const [y,w,h,c] of [[-.46,.315,.32,rust],[.121,.188,.195,wood],[.45,.087,.106,rust],[1.06,.153,.135,lacquer]])
        beam(m,[x,ay+y,z],[x,by+y,t],w,h,c)
      for(const dir of sides){
        const k=dir===1?z:t,y=dir===1?ay:by
        if(open){
          const u=k+dir*.24,base=height(u)
          beam(n,[x,base+.45,u],[x,base+1.06,u],.11,.105,rust)
          beam(n,[x,y+.51,k],[x,base+.932,u],.074,.08,lacquer)
          n.box(x,base+.734,u,.153,.129,.143,hemp)
          continue
        }
        beam(n,[x,y+.476,k],[x,h+.954,mid],.066,.089,lacquer)
        beam(n,[x,y+.954,k],[x,h+.476,mid],.059,.061,wood)
      }
      if(!open){
        n.box(x,h+.72,mid,.117,.586,.094,rust)
        n.box(x,h+.735,mid,.153,.129,.128,hemp)
      }
      if(j%2===0){
        for(let k=0;k<3;k++)n.box(x+s*.235,ay-.45,z+k*.045-.045,.103,.335,.028,hemp)
      }
    }
  }
  // Each top face follows the same height field used by travel and actors.
  // Split a few boards at staggered stringers. Do not leave a slit to water.
  const deck=deckWindow(b.x,b.z,b.width,2*b.run,false,144)
  for(let j=0;j<144;j++){
    const z=(j/72-1)*b.run,t=z+b.run/72
    const seam=rand()>.45?0:j%2?1.97:-1.97
    for(const s of sides){
      const left=s<0?-b.width/2:seam+.004,right=s<0?seam-.004:b.width/2
      const col=[0xb27a4b,0x986645,0xad7754,0x925a38,0x945e3e,0xa26c48][Math.floor(rand()*6)]
      const y=height(z),h=height(t),mid=(z+t)/2
      rand() // Preserve the seeded joinery and stall sequence.
      m.quad('deck',col,[left,h,t-.004],[right,h,t-.004],[right,y,z+.004],[left,y,z+.004],[deck.u(left),deck.v(t),deck.u(right),deck.v(z)])
      m.quad('wood',oak,[left,h-.195,t],[right,h-.195,t],[right,h,t-.004],[left,h,t-.004])
      m.quad('wood',oak,[right,y-.195,z],[left,y-.195,z],[left,y,z+.004],[right,y,z+.004])
      m.quad('wood',rust,[left,y-.195,z],[right,y-.195,z],[right,h-.195,t],[left,h-.195,t])
      const x=s<0?left:right
      const endGrain=[[x,y,z],[x,h,t],[x,h-.195,t],[x,y-.195,z]]
      m.quad('wood',rust,...(s>0?endGrain:endGrain.reverse()),[0,0,.31,.19],.76)
      if(j%3===1)n.box(s*4.13,(h+y)*.5,mid,.049,.011,.046,0x543a27)
    }
  }
  for(const s of sides)for(let j=-16;j<=16;j++){
    const x=s*edge,z=j*1.25,h=height(z)
    m.box(x,h+.42,z,.186,1.624,.17,j%3?rust:lacquer)
    n.box(x,h+.216,z,.231,.202,.237,black)
    n.box(x,h+1.175,z,.223,.063,.209,hemp)
    n.lathe(x,h+1.21,z,[[.104,0],[.117,.055],[.082,.123],[0,.174]],0x995933,'wood',8)
    if(!crest.includes(z))continue
    m.box(x,h+1.648,z,.23,3.685,.24,rust)
    m.box(x+s*.33,h+3.329,z,1.285,.143,.152,lacquer)
    beam(m,[x,h+2.77,z],[x+s*.56,h+3.325,z],.099,.099,wood)
    n.box(x,h+3.519,z,.36,.104,.36,oak)
    for(let k=0;k<4;k++)n.box(x,h+2.68+k*.049,z,.272,.037,.282,hemp)
    n.lathe(x,h+3.581,z,[[.12,0],[.117,.11],[.057,.208],[0,.32]],hemp,'wood',8)
    m.face(s>0?1:3,s*edge,z)
    silkLamp(m,0,h+3.329,.55,.88)
    m.face(0)
  }
}

function bale(m,x,y,z,w,d,h,col){
  // Raised edges, woven bands and a central binding on a cloth-wrapped load.
  m.box(x,y+h*.5,z,w,h,d,col)
  for(const s of sides){
    m.box(x+w*s*.31,y+h*.5,z,.037,h+.021,d+.019,oak)
    m.box(x+w*s*.31+.043,y+h*.5,z,.024,h+.021,d+.018,hemp)
  }
  m.box(x,y+h*.5,z,w+.012,h+.031,.048,0x795028)
}
function quay(m,n,obstacle,customQuays){
  const {x,z,w,d}=pier,rand=rng(1265)
  m.box(x,-.228,z,w,.211,d,oak)
  for(let i=0;i<40;i++)
    m.box(x-w/2+.175+i*.35,-.078,z,.342,.156,d+.012+rand()*.072,rand()>.4?0x986f50:0x855533)
  for(let i=-3;i<=3;i++){
    const u=x+2.14*i
    m.box(u,-.74,z-2.021,.296,2.56,.285,wood)
    n.box(u,.518,z-2.021,.334,.054,.343,oak)
    for(let j=0;j<4;j++)n.box(u,.113+.053*j,z-2.021,.354,.041,.345,hemp)
    if(i%2)beam(n,[u,-1.24,z-1.92],[u,-.285,z-.53],.177,.177,wood)
    obstacle(b.x+u,b.z+z-2.021,.32,.33,.545)
  }
  for(const [u,v,rows] of [[-24,12.13,3],[-13.45,12.29,2],[-24.71,15.56,2]]){
    for(let j=0;j<rows;j++)for(let k=0;k<rows-j;k++){
      const offset=rand()*.118 // Keep the same paving joints in both versions.
      if(!customQuays)bale(n,u+.83*(k-(rows-j-1)*.5),j*.498,v+offset,.812,.869,.486,j%2?0xa48551:0xcaa466)
    }
    if(!customQuays)obstacle(b.x+u,b.z+v,rows*.835,.94,rows*.5)
  }
  // Approaches widen into a working apron at the wharf. Variable joints
  // interrupt the running bond, leaving a worn centre and rough edges.
  for(const sign of sides)for(let j=0;j<31;j++){
    const v=sign*(20.27+.555*j)
    const w=4-Math.max(0,j-19)*.19+rand()*.423
    let a=-w
    while(a<w-.13){
      const len=Math.min(.67+.59*rand(),w-a)
      const col=rand()>.7?0x968973:rand()>.35?0x80766b:0x746656
      n.box(a+len*.5,-.099+rand()*.015,v,len-.018,.211,.538,col,'stone')
      a+=len
    }
  }
}

function house(m,n,index,obstacle){
  const {x,z,w,d,eave:h,rise,side}=storehouses[index]
  const tea=index===0,barn=index===1,open=index===2
  const plinth=barn?.585:.266,depth=d*.5,half=w*.5
  const front=side===2?-1:1
  const profile={hip:tea?.68:.46,wing:open?.453:barn?.37:.79,sweep:tea?.228:.107,tint:tea?0x758183:barn?0x726a5e:0x777571}
  tiledRoof(m,w+2.28,d+2.28,rise,'slate',h,x,null,false,z,0,false,0,profile)
  const roof={...profile,hw:half+1.14,hd:depth+1.14,rise,eave:h,side:false}
  obstacle(b.x+x,b.z+z,w+2.28,d+2.28,h+rise,h-.39,roof)
  m.face(side,x,z)
  n.face(side,x,z)
  m.box(0,plinth*.5-.01,0,w+.29,plinth+.02,d+.29,ash,'stone')
  obstacle(b.x+x,b.z+z,w+.29,d+.29,plinth+.01)
  const retreat=open?d-.38:barn?1.42:2.18
  const faceZ=depth-retreat
  const panel=barn?0xd2b793:0xdec7a8
  const solid=(u,v,width,length,top,min=0)=>obstacle(b.x+x+front*u,b.z+z+front*v,width,length,top,min)
  if(open){
    m.box(0,h*.5,-retreat*.5,w,h,d-retreat,wood,'lime')
    solid(0,-retreat*.5,w,d-retreat,h)
  }else{
    // A service door faces the back lane. Keep the centre bay clear from
    // the landing steps to the rear threshold, including the cargo stacks.
    const pass=w/(barn?5:3),span=half-pass/2
    for(const s of sides){
      const u=s*(half-span/2)
      for(const v of [-depth,faceZ]){
        m.box(u,h/2,v,span,h,.16,panel,'lime')
        solid(u,v,span,.16,h)
        if(s>0)m.box(0,h-.39,v,w,.37,.22,oak)
      }
      m.box(s*half,h/2,-retreat/2,.16,h,d-retreat,panel,'lime')
      solid(s*half,-retreat/2,.18,d-retreat,h)
      const tx=s*half*.61
      if(barn){
        for(let j=0;j<3;j++)for(let k=0;k<3-j%2;k++)
          bale(m,tx+(k-1+.5*(j%2))*1.16,plinth+j*.75,-.84,1.12,3.64,.75,j===1?0xa67e52:0xc6a268)
        solid(tx,-.84,3.48,3.64,plinth+2.25)
      }else{
        const top=table(m,tx,plinth,-1.12,2,.95,true)
        teaService(n,tx,top,-1.12)
        solid(tx,-1.12,2,.95,top)
        for(const v of [-2.07,-.17]){
          m.box(tx,plinth+.22,v,1.76,.44,.31,wood)
          solid(tx,v,1.76,.31,plinth+.44)
        }
      }
    }
    for(const v of [-depth,faceZ])solid(0,v,w,.23,h,h-.6)
  }
  for(const s of sides){
    m.box(0,h-.401,s*depth,w+.51,.342,.235,oak)
    m.box(s*half,h-.397,0,.225,.31,d+.369,wood)
    for(let j=0;j<4;j++){
      const v=-depth+d*j/3
      m.box(s*half,h*.5,v,.211,h,.212,wood)
      n.box(s*half,h-.684,v,.546,.182,.256,tea?rust:wood)
      if(v>faceZ)obstacle(b.x+x+s*half,b.z+z+front*v,.23,.23,h)
    }
  }
  const bays=barn?5:3
  for(let j=0;j<=bays;j++){
    const u=-half+w*j/bays
    m.box(u,h*.485,depth,.231,h*.971,.252,tea?rust:wood)
    n.box(u,plinth+.118,depth,.38,.236,.39,0x877c70,'stone')
    obstacle(b.x+x+front*u,b.z+z+front*depth,.24,.25,h)
    for(let k=0;k<3;k++)n.box(u,h-.783+.145*k,depth+.128*k,.366+.239*k,.141,.29,k===1?0x956847:oak)
    for(const s of sides)beam(n,[u,h-1.16,depth],[u+s*.739,h-.46,depth],.116,.141,wood)
    if(j===bays)continue
    const center=u+w/(2*bays),dz=faceZ+.032,pane=w/bays-.32
    m.box(u,h*.5,dz,.179,h,.169,oak)
    if(barn&&j!==2||open&&j===1){
      m.box(center,plinth+1.432,dz,pane,2.857,.135,oak)
      for(let l=0;l<10;l++){
        const a=center+pane*((l+.5)/10-.5)
        n.box(a,plinth+1.433,dz+.074,pane/10-.011,2.819,.08,l%2?wood:0x835238)
      }
      for(const y of [.245,1.05,2.42])m.box(center,plinth+y,dz+.136,pane+.122,.121,.107,black)
    }else if(tea&&j!==1){
      m.panel('paper',center,1.948,dz+.063,pane,1.797,0xd4bc8a,[0,.251,1.5,.496])
      for(let l=-2;l<=2;l++)n.box(center+l*pane*.235,1.954,dz+.078,.053,1.912,.061,wood)
      for(const y of [1.07,2.87])m.box(center,y,dz+.071,pane+.153,.086,.09,wood)
    }
    if(open||tea&&j!==1){
      const a=depth-.643
      n.box(center,plinth+.728,a,1.95,.088,.746,wood)
      for(const s of sides)n.box(center+.837*s,plinth+.362,a,.128,.695,.64,oak)
      if(tea){
        teaService(n,center,plinth+.772,a)
        porcelain(n,center+.652,plinth+.772,a,.099,.287,0x849587)
      }else bale(n,center,plinth+.778,a,.864,.61,.523,0xc2a473)
      obstacle(b.x+x+front*center,b.z+z+front*a,1.95,.746,plinth+(tea?1.03:1.301))
    }
    if(j!==1||barn){
      const lamp=tea||barn&&j%2
      if(lamp)silkLamp(m,center,h-.469,depth+.476,.95)
      else hanging(n,center,h-.56,depth+.154,pane*.668,.916,open?1:3,.05,true)
    }
  }
  if(barn)for(const s of sides)for(let j=0;j<3;j++){
    const step=s*(depth+.33+j*.35),top=.195*(3-j)
    m.box(0,top*.5,step,3.01,top,.375,ash,'stone')
    obstacle(b.x+x,b.z+z+front*step,3.01,.375,top)
  }
  m.face(0)
  n.face(0)
}

function fittings(n,obstacle){
  // Wooden winch on two trestles. The hawser runs to the outer bollard.
  const u=-19.7,v=11.91
  for(const side of sides){
    const x=u+.63*side
    n.box(x,.519,v,.147,1.031,.162,oak)
    for(const s of sides)beam(n,[x,.075,v+s*.433],[x,.826,v],.093,.116,wood)
    n.box(x,.062,v,.159,.117,1.08,wood)
    n.box(u+side*.46,.87,v,.074,.485,.473,wood)
  }
  n.box(u,.87,v,1.95,.228,.231,wood)
  for(let j=-8;j<=8;j++){
    const x=u+.048*j
    n.box(x,.87,v,.039,.336,.336,j%3?hemp:0xa3744c)
  }
  for(const s of sides){
    const x=u+s*.887
    beam(n,[x,.39,v-.185],[x,1.35,v+.185],.054,.068,wood)
    n.box(x+s*.111,1.325,v+.178,.299,.078,.076,oak)
  }
  beam(n,[u+.18,.979,v-.13],[-19,.232,10.789],.045,.041,hemp)
  obstacle(b.x+u,b.z+v,2.18,1.12,1.38)
  // Suspended balance, two shallow wooden pans, and a low fence winding
  // back to either side of the north track. Leave the approach unobstructed.
  const [,,shed]=storehouses
  const z=shed.z+shed.d/2
  const x=shed.x
  beam(n,[x,3.26,z],[x,2.422,z],.031,.033,oak)
  beam(n,[x-.813,2.373,z],[x+.813,2.471,z],.086,.062,wood)
  for(const s of sides){
    const c=x+s*.665,y=1.38+s*.039
    for(let j=0;j<3;j++){
      const a=j*2*Math.PI/3
      beam(n,[c,2.42+s*.039,z],[c+.287*Math.cos(a),y,z+.287*Math.sin(a)],.018,.017,hemp)
    }
    n.lathe(c,y,z,[[0,-.107],[.17,-.084],[.299,0],[.271,0],[.162,-.066],[0,-.094]],0x885235,'wood',12)
  }
  const rand=rng(287)
  for(const [start,len,side] of [[33.7,11,-1],[29.7,7,1]]){
    let last
    for(let i=0;i<=len;i++){
      const z=-start-1.72*i,x=side*(4.1+.191*Math.sin(i*.83))+.133*(Math.abs(z)-33.7)
      const h=.879+rand()*.24
      // Cart crossing between the two back streets.
      if(Math.abs(z+34)<2.1){last=null;continue}
      n.box(x,h/2,z,.122,h,.124,wood)
      n.box(x,.776,z,.144,.067,.157,hemp)
      if(last){
        for(const y of [.359,.772])beam(n,[x,y,z],[last.x,y,last.z],.077,.064,y>.6?0x95613e:wood)
        obstacle(b.x+(x+last.x)/2,b.z+(z+last.z)/2,.257,1.745,h)
      }
      last={x,z}
    }
  }
}

function distant(materials,custom){
  const far=meshWriter(materials)
  for(const {x,z,w,d,eave,rise} of storehouses){
    tiledRoof(far,w+2.28,d+2.28,rise,'house',eave,x,null,false,z)
    far.face(0)
    far.box(x,eave/2,z,w,eave,d,0xa18462,'stone')
    far.box(x,eave-.569,z,w+.41,.411,d+.415,oak)
  }
  if(!custom)bridgeFrame(far,null,height)
  if(!custom)for(let k=-8;k<8;k++){
    const z=k*2.5,t=z+2.5
    beam(far,[0,height(z)-.266,z],[0,height(t)-.266,t],b.width,.54,rust)
    for(const s of sides){
      const x=4.66*s
      far.box(x,height(z)+.482,z,.221,1.243,.203,lacquer)
      beam(far,[x,height(z)+1,z],[x,height(t)+1,t],.174,.206,lacquer)
      if(crest.includes(z))far.box(x,height(z)+1.67,z,.255,3.61,.255,rust)
    }
  }
  far.box(pier.x,-.215,pier.z,pier.w,.43,pier.d,wood)
  return far.finish('虹桥·远影')
}

// Keep distant market instances out of the city centre's shadow batches.
// Bake all five stands together so pots, fabric and supports switch together.
function pitches(market,shade,obstacle,customQuays){
  const goods=new Group()
  goods.position.set(40,0,40)
  place(goods,market.cart(1),-10.49,0,20.76,Math.PI/2)
  obstacle(b.x-10.18,b.z+20.76,2.64,1.48,1.13)
  shade(-10.49,20.76,3.78,2.22,goods)
  for(const [i,[x,z,type]] of ferryStalls.entries()){
    if(!customQuays){
      place(goods,market.stall(type,i),x,0,z,-Math.sign(x)*Math.PI/2)
      obstacle(b.x+x,b.z+z,2.26,3.3,3)
    }
    shade(x,z,3.7,5.7,goods)
  }
  if(customQuays){
    place(goods,market.tradeFlag(2,.525,.984),4.842,2.186,27.959,-Math.PI/2)
    place(goods,market.tradeFlag(4,.545,1.106),-5.113,2.391,29.525,Math.PI/2)
  }
  for(const {x,z,w,d} of storehouses)shade(x,z,w+7,d+7,goods)
  for(const [x,z,text] of [[-4.8,27.28,'茶'],[7.8,21.91,'酒'],[-9,-18.98,'秤']]){
    place(goods,market.stand(text),x,0,z,z<0?0:Math.PI)
    obstacle(b.x+x,b.z+z,.7,.4,3.13)
  }
  const group=bake(goods,80)
  group.position.set(-40,0,-40)
  group.name='虹桥·摊市'
  for(const mesh of group.children)if(!mesh.material.userData.glow)mesh.layers.set(1)
  return group
}
function stallRoofs(materials){
  const m=meshWriter(materials)
  for(const [x,z,type] of ferryStalls){
    m.face(x<0?1:3,x,z)
    const dye=[0xc49c60,0x587375,0xc4ac87,0x9d483a,0x6b5967][type]
    m.quad('stone',dye,[-1.68,2.47,1.06],[1.68,2.47,1.06],[1.68,2.94,-1.06],[-1.68,2.94,-1.06])
    m.box(0,2.381,1.06,3.35,.184,.03,wood)
    m.box(0,.434,.54,2.76,.869,.791,wood)
    for(const s of sides)for(const t of sides){
      const h=t>0?2.48:2.94
      m.box(s*1.48,h/2,t*.945,.081,h,.084,oak)
    }
  }
  return m.finish('虹桥·远棚')
}

export function bridgeMarket(scene,materials,low,obstacle,market,shade,landmarks){
  const spanMaterials=Object.create(materials)
  spanMaterials.deck=canalMaterials(materials).wood
  const m=meshWriter(spanMaterials,591),n=meshWriter(materials,627)
  const custom=landmarks?.place('rainbow',scene,obstacle,b.x,0,b.z)
  // A partial download must leave the other bank or bridge playable.
  // The docks and awnings share the cut-off of their supporting buildings.
  // Keep a common parent at the origin so both still take world coordinates.
  const banksScene=new Group()
  banksScene.name='虹桥 · 沿河街市'
  scene.add(banksScene)
  const customQuays=landmarks?.place('quays',banksScene,obstacle,b.x,0,b.z)
  if(!custom)span(m,n)
  quay(m,n,obstacle,customQuays)
  fittings(n,obstacle)
  for(let i=0;i<storehouses.length;i++)house(m,n,i,obstacle)
  const root=place(banksScene,new Group(),b.x,0,b.z)
  root.name='东水门外'
  const main=m.finish('虹桥·木拱与河岸'),fine=n.finish('虹桥·编梁及铺面')
  const far=distant(materials,custom)
  const goods=pitches(market,shade,obstacle,customQuays)
  const roofs=customQuays?null:stallRoofs(materials)
  root.add(main,fine,far,goods)
  if(roofs)root.add(roofs)
  const banks=riverfront(root,materials,obstacle,low,customQuays)
  for(const o of fine.children){
    o.layers.set(1)
    o.castShadow=false
  }
  return (p,zoom=1)=>{
    const d=Math.hypot(p.x-b.x,p.y-3,p.z-b.z)
    banksScene.visible=d<(low?310:493)*Math.min(zoom,2)+Math.max(0,p.y-30)*.65
    banks(p,zoom)
    main.visible=d<(low?115:156)*zoom+(main.visible?10:0)
    far.visible=!main.visible
    goods.visible=main.visible&&d<(low?52:84)*Math.min(zoom,1.45)+(goods.visible?5:0)
    if(roofs)roofs.visible=!goods.visible
    fine.visible=main.visible&&d<(low?75:112)*zoom+(fine.visible?8:0)
  }
}
