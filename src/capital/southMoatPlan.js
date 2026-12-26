import {rng} from '../craft.js'
import {addressKey} from './trades.js'
import {gateBridges,moatRuns} from './moatPlan.js'
import {moatRushes} from './moatRushes.js'
import {datum} from './relief.js'

// The south curtain slopes down towards the west. Both Cai outlets and
// the double dogleg at Nanxun have different mitres on the two lips.
// Local X follows the coping, local +Z faces the open channel.
const banks=[[],[]],gates=gateBridges.filter(b=>b.edge===2)
for(const {edge,loop:[a,b,c,d]} of moatRuns){
  if(edge!==2)continue
  for(const [side,p,q] of [[0,a,b],[1,d,c]]){
    const slope=(q[1]-p[1])/(q[0]-p[0]),u=(side?-1:1)/Math.hypot(1,slope)
    const at=x=>p[1]+(x-p[0])*slope
    banks[side].push({side,lo:q[0],hi:p[0],at,u,v:u*slope,yaw:-Math.atan2(u*slope,u)})
  }
}
const bank=(x,side=0)=>banks[side].find(o=>o.lo<=x&&o.hi>=x)
const lip=(x,side=0)=>bank(x,side).at(x)

// Bare shoulders between existing scarp crowns, measured from the town
// lip. The paired positions hold reserve piles beside the alarm drums.
const drums=[-3190,-2198,-1734,-1440,-1067,-603,-292,160,303,551,1072,1300,1749,1980,2245,2584]
const racks=[-3175,-2656,-2512,-2165,-2105,-2026,-1519,-1284,-1133,-1058,-998,-855,-584,-523,
  -405,242,314,485,988,1082,1112,1155,1510,1835,2024,2236,2360,2575]
// Only the 3.6 m uncultivated margin outside the cut. Keep the little
// bridge to the fish village and the entire waterside house page entrance free.
const grasses=[
  [-3355,-3290],[-3264,-3215],[-3200,-3121],[-3097,-2621],[-2597,-2219],[-2193,-2141],
  [-2115,-1997],[-1978,-1836],[-1811,-1545],[-1519,-1372],[-1347,-1321],[-1295,-1123],
  [-1078,-899],[-874,-788],[-741,-379],[-357,-111],[-59,-23],[88,100],[121,201],[215,473],
  [494,544],[568,653],[677,828],[886,1292],[1316,1594],[1614,1635],[1650,1752],
  [1776,1904],[1920,2613],[2652,2670],[2688,2721]
]

// Dimensions in kit space. Two independent clearances allow a visitor
// under the eaves without losing the upper surface for roof travel.
export const southMoatContacts={
  drum:[[0,0,1.66,.84,-.16,3.32],[0,0,2.28,1.41,3.23,4.74]],
  rack:[[0,0,1.94,.88,-.16,2.36]],
  boom:[[0,.51,.5,.49,-.78,.055]],
  drain:[[0,.51,.5,.49,-.69,-.076]]
}

export function southMoatPlanting(){
  const placements=[],pages=new Map()
  function install(kind,b,x,width,depth,offset=0,tone=1){
    const {side,u,v,yaw,at}=b,z=at(x)-offset
    const rise=offset?0:datum(x+u*width/2,z+v*width/2)-datum(x-u*width/2,z-v*width/2)
    placements.push({kind,side,x,z,y:datum(x,z),yaw,width,height:1,depth,rise,tone,dry:!!offset})
  }
  for(const x of drums)install('drum',bank(x),x,1,1,7)
  for(const x of racks)install('rack',bank(x),x,1,1,7,.93+.11*Math.sin(x))
  // Splayed twin scuppers outside all four bridge corners. Move past the
  // old pads west of Chenzhou and the rushes west of Dailou.
  for(const g of gates)for(const side of [0,1])for(const sign of [-1,1]){
    const x=g.x+sign*(side&&sign<0&&g.x>800?12:15)
    install('drain',bank(x,side),x,2.84,1.31)
  }
  function shoot(kind,x,z,side,r,dry,size){
    const age=r(),width=size*(.69+.31*age),height=width*(.78+.52*age)
    placements.push({kind,side,x,z,y:datum(x,z)-(dry?0:.347),dry,width,height,depth:width,
      age,yaw:r()*Math.PI*2,tone:.76+.36*r()})
  }
  for(const [a,b] of grasses){
    const r=rng(addressKey(a,b))
    for(let x=a;x<b;){
      const length=4+r()*16,end=Math.min(b,x+length),ripe=r()
      for(let t=x;t<end;t+=.66+r()*.76){
        const f=Math.sin(Math.PI*(t-x)/length)
        shoot(r()<ripe?'plume':'blade',t,lip(t,1)+2,1,r,true,(.36+.29*f)*(.84+.16*r()))
      }
      x=end+2+r()*10
    }
  }
  function oldRoots(x,z){
    const roots=[]
    for(let i=Math.floor((x-16)/144);i<=Math.floor((x+16)/144);i++)
      for(let j=Math.floor((z-16)/144);j<=Math.floor((z+16)/144);j++){
        const key=i*1024+j
        if(!pages.has(key))pages.set(key,(moatRushes(i,j)??[]).flatMap(o=>o.parts))
        roots.push(...pages.get(key))
      }
    return roots
  }
  function populate(b,left,end){
    const {side,u,v,at}=b,r=rng(addressKey(left,at(left)))
    // Ranks of logs protect the town face. Along the farms crescent
    // ridges nearly enclose pockets of the existing reflective water.
    while(end-left>3.9){
      const approach=gates.some(g=>Math.abs(g.x-left)<53)
      const logs=r()<(approach?.78:side?.08:.29)
      const span=Math.min(end-left,(logs?4.8+2*r():9+7*r())*Math.abs(u))
      const x=left+span/2,z=at(x),width=span/Math.abs(u)
      left+=span+.35+r()*1.37+(r()<.09?r()*6:0)
      const old=oldRoots(x,z)
      let depth=logs?.98:1.33+.86*r()
      for(const p of old){
        const dx=p.x-x,dz=p.z-z
        if(Math.abs(dx*u+dz*v)>width/2+1.12)continue
        depth=Math.min(depth,-v*dx+u*dz-(p.model==='lily'?1.05:.15))
      }
      const boom=logs&&depth>=.96
      const kind=boom?'boom':r()<(side?.73:.28)?'pool':'delta'
      if(depth>.126)install(kind,b,x,width,depth,0,.82+.32*r())
      if(boom)continue
      const flowers=r(),n=Math.floor(width*(.46+.66*r()))
      for(let i=0;i<n;i++){
        const f=(i+.16+.68*r())/n-.5,s=width*f
        const d=Math.max(.82,Math.min(2.23,depth*(.67+.32*Math.cos(5*f))+.17+.45*r()))
        const a=x+u*s-v*d,c=z+v*s+u*d
        if(old.some(o=>(o.x-a)**2+(o.z-c)**2<(o.model==='lily'?1.59:.94)**2))continue
        const pick=r(),type=pick<flowers*.46?'arrow':pick<.69?'blade':'cattail'
        shoot(type,a,c,side,r,false,.47+.29*r())
      }
    }
  }
  // X limits for each bank follow its own intersection with Z=2300.
  // Reserve full strips at the house, the two waterways and all bridges.
  const openings=[...gates.map(g=>[g.x-17.4,g.x+17.4]),[-104,-66],[44,81],[2614,2651]]
    .sort(([a],[b])=>a-b)
  for(const b of banks.flat()){
    let left=Math.max(b.lo+1.36,b.side?-3370:-3292)
    const end=Math.min(b.hi-1.36,2723)
    for(const [a,c] of openings){
      if(c<=left||a>=end)continue
      populate(b,left,a)
      left=c
    }
    populate(b,left,end)
  }
  return placements
}

// Split long reaches at shared foot poses. Follow the measured corners
// exactly and turn behind the bridge rails before crossing the road.
export const southMoatWalks=[]
function tour(id,name,stops,side=0){
  const path=[]
  for(const [x,dx=21,dz=side?-4:5,pitch=.04,offset=1.24,absolute] of stops){
    const z=absolute??lip(x,side)+(side?offset:-offset)
    if(path.length){
      const [a,b]=path.at(-1),n=Math.ceil(Math.hypot(x-a,z-b)/26)
      for(let i=1;i<n;i++){
        const u=a+(x-a)*i/n,v=b+(z-b)*i/n
        path.push([u,v,u+20*Math.sign(x-a),v+(side?-2:7),.035,0,0])
      }
    }
    path.push([x,z,x+dx,z+dz,pitch,0,pitch===.04?0:.93])
  }
  const walk={id:'south-moat/'+id,name,district:'南城濠',path}
  if(Math.abs(path.at(-1)[0]-path[0][0])>300)walk.budget=180
  southMoatWalks.push(walk)
}
const near=x=>[x,7,4,-.23],drum=x=>[x-8,8,-4.7,.095]
const apron=(g,sign)=>[g.x+sign*9,8,9,-.14,0,g.z-10.36]
const hub=g=>[g.x,0,43,.08,0,g.z-10.36]
const [chen,xun,dai]=gates
tour('west','西垄入濠望戍鼓',[[-3270],drum(-3190),near(-3111),[-3000,14,-21,.18],[-2900]])
tour('piles','循长堤过备桩架',[[-2900],near(-2830),[-2664,8,-5,.08],[-2530]])
tour('backwater','穿柳看回水浅湾',[[-2530],near(-2456),[-2340,13,25,.01],drum(-2198),[-2175]])
tour('reeds','过西草汊回望城垛',[[-2175],near(-2090),[-1960,-9,-22,.22],[-1820]])
tour('orchard','南田望鼓与蒲滩',[[-1820],drum(-1734),near(-1601),[-1460]])
tour('dai-west','沿木排到戴楼门官桥',[[-1460],drum(-1440),near(-1315),[-1150,49,-30,.17],[-1118],apron(dai,-1),hub(dai)])
tour('dai-east','戴楼门桥头东巡',[hub(dai),apron(dai,1),[-1082],drum(-1067),near(-965),[-870,9,-5,.08],[-755]])
tour('lowland','迎水木排与陂田草色',[[-755],near(-698),drum(-603),[-510,15,33,.02],[-415]])
tour('cai-west','西堤看蔡河由西侧入城',[[-415],near(-352),drum(-292),[-243,18,4,.04,.87],[-230,22,4,.04,.87],[-133],[-107,-12,-27,.21]])
const xunBank=[0,0,-39,.26,0,xun.z+10.5]
tour('xun','南薰门外从西汊到驿市街口',[[-61],[-44,16,-4,-.12],[-16,9,-1,-.21],[-11.7,9,7,.04,0,2736.3],[-8.7,12,16,.08,0,2742.8],xunBank],1)
tour('xun-east','桥南看排雨石槽与东汊',[xunBank,[9,7,-7,-.18,0,2741.3],[13.6,10,-3,.04,0,2739.8],[16,6,-6,-.19],[35,-21,-11,.11],[42,-14,-24,.23]],1)
tour('cai-east','自蔡河东堤看长濠',[[85],[104.9],drum(160),near(224),drum(303),[450]])
tour('chen-west','循南濠入陈州门桥头',[[450],drum(551),near(658),[784,65,-28,.18],[832],apron(chen,-1),hub(chen)])
tour('chen','陈州门过桥望陂田',[hub(chen),[850,17,4,-.14,0,chen.z],[850,0,60,.075,0,chen.z+10.5],
  [859,7,-9,-.17,0,chen.z+10.5],[869],[956.2],[1014.7],[1084.1,-12,-22,.15]],1)
tour('pan','外岸草汀望戍鼓',[[1084.1,-12,-22,.15],[1154.5],[1250,8,-5,-.21],[1307,-7,-17,.08],[1440]],1)
tour('bend','沿曲岸过双湾',[[1440],[1514,10,-6,-.18],[1620.4],[1700.3],[1730],[1749.2,0,-17,.1],[1778.9],[1848.4]],1)
tour('plumes','荻花高岸望城根',[[1848.4],[1971,9,-17,.09],[2073,9,-5,-.19],[2200]],1)
tour('east','东陂回望双架木排',[[2200],[2238,7,-17,.08],[2408,8,-3,-.2],[2576,8,-18,.08],[2608,-26,-8,.04]],1)
tour('hamlet','陂村桥西看归路',[[2656],[2674,9,5,-.2],[2697,35,10,.09],[2718,-26,8,-.08]])

export const southMoatViews=[
  ['戴楼门戍鼓',-1075,0,1.64,-1067,-7,2.1],
  ['南薰门外排雨槽',-18,1,1.58,-15,1,-.22],
  ['陈州官桥东望',850,0,2,865,0,-.13],
  ['石堤备桩',2349,0,1.66,2360,-7,1.1],
  ['陂村桥西回水',2704,0,1.6,2697,1,-.3],
  ['南濠曲岸俯瞰',1740,1,29,1730,1,0]
].map(([name,x,side,h,a,d,y])=>({
  name,
  get eye(){
    const z=x===850?chen.z:lip(x,side)+(side?1.3:-1.3)
    return [x,datum(x,z)+h,z]
  },
  get target(){
    const z=lip(a,side)+(side?-d:d)
    return [a,datum(a,z)+y,z]
  }
}))
