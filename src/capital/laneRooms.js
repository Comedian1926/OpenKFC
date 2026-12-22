// Survey ids survive relocation. Keep existing trade, name and address,
// including the two wide workshops facing the prefectural courts.
import {porcelain,table,teaService} from '../architecture/shops.js'
import {earthenPot,steamer} from '../architecture/fireside.js'
import {silkLamp} from '../architecture/silkLamp.js'

const addresses=new Map([
  [709345416,['竹器','reedYard']],[43406484,['瓷器','kilnYard']],
  [4064821046,['蒸餅','bread']],[137534336,['茶坊','kettle']],
  [1129935842,['茶坊','teaLoft']],[1340695536,['茶坊','teaWindow']],
  [772332853,['瓷器','porcelain']],[150688119,['竹器','wicker']],
  [2658390332,['竹器','loomShop']]
])
export function laneRoom(p){
  if(!p?.shop||p.ward!=='里巷人家')return
  const entry=addresses.get(p.id)
  if(entry&&p.trade===entry[0])return entry[1]
}
export const laneUp=shop=>['teaLoft','bread','porcelain','loomShop'].includes(shop)
const ink=0x432820,oak=0x925634,reed=0xc89351,cream=0xd7c39a,jade=0x70a19a
const signs=[-1,1]
export function wicker(m,x,y,z,r,h,unfinished){
  m.lathe(x,y,z,[[0,0],[r*.73,0],[r,h],[r-.034,h],[r*.71,.047],[0,.047]],reed,'wood',16)
  for(let j=1;j<=4;j++){
    const a=j/4,u=r*(.73+.27*a)
    m.lathe(x,y+h*a,z,[[u+.006,-.019],[u+.011,0],[u+.005,.01]],j%2?oak:0x966c37,'wood',16)
  }
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,u=r*Math.cos(a),v=r*Math.sin(a),t=unfinished&&i%2?.22:0
    m.beam([x+u*.73,y,z+v*.73],[x+u*(1+t),y+h+t,z+v*(1+t)],.018,.023,0xdcb375,'wood',true)
  }
}

// The street case sells two kinds of cakes. The room above holds the
// separate portioning board, so neither bench obstructs the stair.
function cakeService(m,x,y,z){
  // Two shallow trays with a bare corner where a cake was just taken.
  for(const side of signs){
    const u=x+.48*side
    m.lathe(u,y,z,[[.343,0],[.421,.039],[.423,.061],[.411,.07],[.388,.047],[.354,.031],[0,.031]],side<0?oak:0x843326,'wood',24)
    const pattern=side<0?[[0,.137],[-.139,-.103],[.139,-.103]]:
      [[-.147,-.126],[.116,-.147],[-.076,.142]]
    for(const [a,b] of pattern){
      const h=y+.031
      if(side<0){
        m.lathe(u+a,h,z+b,[[.105,0],[.118,.045],[.109,.082],[.078,.111],[0,.12]],0xe5cca0,'stone',12)
      }else{
        m.lathe(u+a,h,z+b,[[.102,0],[.121,.014],[.119,.04],[.108,.052],[.087,.055],[0,.055]],0xc88437,'stone',16)
        m.lathe(u+a,h+.055,z+b,[[.063,0],[.055,.005],[.049,.005],[.042,0]],0x87401d,'stone',16)
        m.lathe(u+a,h+.055,z+b,[[.025,0],[0,.006]],0xebc274,'stone',10)
      }
    }
  }
}

function portionBoard(m,x,y,z){
  m.box(x-.23,y+.027,z,1.63,.054,.78,reed)
  const h=y+.054
  for(const [u,v,r] of [[-.83,-.18,.106],[-.57,-.16,.098],[-.78,.118,.122],[-.49,.161,.103]]){
    m.lathe(x+u,h,z+v,[[r*.83,0],[r,.043],[r*.78,.087],[0,.107]],0xe5c493,'stone',12)
  }
  m.lathe(x+.167,h,z+.016,[[.233,0],[.246,.014],[.221,.029],[0,.035]],0xf2d9b2,'stone',18)
  // An actual round pin lies along the board rather than crossing the dough.
  const pin=x+.818
  for(let j=0;j<12;j++){
    const pt=(n,end)=>[pin+.054*Math.cos(n*Math.PI/6),y+.054+.054*Math.sin(n*Math.PI/6),z+end]
    m.quad('wood',j%3?oak:reed,pt(j,-.302),pt(j+1,-.302),pt(j+1,.302),pt(j,.302))
    for(const s of signs)m.quad('wood',oak,pt(j*s,.302*s),pt((j+1)*s,.302*s),
      [pin,y+.054,z+.302*s],[pin,y+.054,z+.302*s])
  }
  for(const s of signs)m.beam([pin,y+.054,z+s*.301],[pin,y+.054,z+s*.417],.046,.046,ink,'wood',true)
}

// All ledges, racks, stools and work benches use the same footprint in
// the mesh and in player collision. z is relative to the threshold.
export function fitLane(shop,m,block,upper=false){
  const y=upper?4.2335:.258
  const wide=shop==='reedYard'||shop==='kilnYard'
  const tea=['teaLoft','teaWindow','kettle'].includes(shop)
  const ware=shop==='kilnYard'||shop==='porcelain'
  const bun=shop==='bread'
  function put(x,z,w,d,h,draw){
    if(block)block(x,z,w,d,y+h,y)
    else draw()
  }
  function work(x,z,mode){
    const w=mode==='meal'?1.89:2.43,d=mode==='meal'?.84:1.08
    put(x,z,w,d,mode==='stove'?1.72:1.29,()=>{
      const top=table(m,x,y,z,w,d,mode==='meal')
      if(mode==='meal'){
        teaService(m,x,top+.009,z)
        porcelain(m,x-.66,top,z,.117,.21,cream)
        porcelain(m,x+.65,top,z,.094,.198,jade)
      }else if(mode==='kettle'){
        earthenPot(m,x-.68,top,z,.247)
        teaService(m,x+.354,top,z)
      }else if(mode==='stove'){
        steamer(m,x-.68,top,z)
        earthenPot(m,x+.057,top,z,.231)
        for(const s of signs)m.lathe(x+.71,top,z+s*.212,[[.141,0],[.18,.087],[.164,.092],[0,.064]],cream,'glaze',12)
      }else if(mode==='dough'){
        if(upper)portionBoard(m,x,top,z)
        else cakeService(m,x,top,z)
      }else if(mode==='ware'){
        for(let j=0;j<5;j++)porcelain(m,x-.91+j*.45,top,z+(j%2?-.181:.186),.173,.27+(j%3)*.123,[cream,jade,0x516d76][j%3])
      }else{
        wicker(m,x-.64,top,z,.383,.276,true)
        for(let j=0;j<8;j++)m.beam([x-.06,top+.026,z-.39+j*.085],[x+1.08,top+.02,z-.31+j*.067],.018,.039,j%2?reed:oak)
      }
    })
    if(mode==='meal')for(const s of signs){
      const a=z+s*.908
      put(x,a,1.49,.345,.474,()=>{
        m.box(x,y+.43,a,1.49,.088,.345,oak)
        for(const t of signs)m.box(x+t*.55,y+.198,a,.134,.396,.256,ink)
      })
    }
  }
  function rack(x,z){
    put(x,z,2.47,.78,2.21,()=>{
      for(const s of signs)m.box(x+s*1.19,y+1.09,z,.094,2.18,.78,ink)
      for(let j=0;j<4;j++){
        const a=y+.13+j*.67
        m.box(x,a,z,2.38,.074,.747,oak)
        if(j===3)continue
        for(let k=-1;k<=1;k++){
          const b=x+k*.731
          if(tea||ware)porcelain(m,b,a+.037,z,.198,.27+((k+j+2)%3)*.126,tea?(j?jade:0x995a39):[jade,cream,0x77543a][k+1])
          else if(bun)for(let i=0;i<3;i++)m.lathe(b,a+.037+i*.162,z,[[.287,0],[.301,.142],[.278,.162],[0,.152]],i%2?reed:oak,'wood',14)
          else wicker(m,b,a+.037,z,.297,.26+j*.061,false)
        }
      }
    })
  }
  if(upper){
    work(-1.81,-2.62,tea?'meal':bun?'dough':ware?'ware':'weave')
    rack(-1.87,-5.03)
    if(!tea)rack(2.35,-1.61)
    else work(2.47,-2.51,'meal')
    return
  }
  if(m)for(const s of signs)silkLamp(m,s*2.61,3.06,-3.16,.74)
  if(tea){
    work(-2.54,-3.91,shop==='kettle'?'kettle':'meal')
    work(2.57,-3.99,shop==='teaLoft'?'kettle':'meal')
  }else if(bun){
    work(-2.72,-3.83,'dough')
    work(2.56,-4.48,'stove')
  }else{
    work(wide?-3.05:-2.42,-3.56,ware?'ware':'weave')
    rack(wide?3.41:2.47,-4.91)
    if(wide){
      rack(-5.53,-5.81)
      work(5.63,-3.17,ware?'ware':'weave')
    }
  }
  if(!laneUp(shop)){
    const z=wide?-6.17:-7.15
    rack(0,z)
    if(tea)work(shop==='kettle'?2.71:-2.71,-6.69,'kettle')
  }
}
