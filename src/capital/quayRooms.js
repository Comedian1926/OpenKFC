import {rearOpening} from './shopBacks.js'
import {table,porcelain,teaService} from '../architecture/shops.js'
import {bowl,parcel} from '../architecture/autumnFair.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {crock} from './zhouFood.js'
import {wicker} from './laneRooms.js'

// Historic functions, fictional tenants. Preserve the survey's individual
// addresses. Multiple depots handle different types of river freight.
const lots=[
  [3887233634,'酒肆','boatmen',9,1],[2735890414,'竹器','fishTraps',9,2],
  [1614727439,'邸店','clayDepot',10,1],[3764693060,'邸店','clothDepot',9,1],
  [2195650415,'竹器','sieves',10,1],[1067587370,'竹器','hampers',10,2],
  [3602195199,'酒肆','winePort',10,2],[28032621,'竹器','reedMats',10,1],
  [1146956245,'邸店','porterInn',10,2],[2407583516,'竹器','poles',10,1],
  [3552990909,'竹器','creels',9,2],[2082522390,'米行','ricePort',9,2],
  [1409282491,'邸店','teaDepot',10,1]
]
const surveys=new Map(lots.map(([id,trade,key])=>[id,{trade,key}]))
const specs=new Map(lots.map(([,trade,key,w,f])=>[key,{trade,w,f}]))
export function quayRoom(p){
  if(p?.ward!=='汴河埠头'||!p.shop)return
  const lot=surveys.get(p.id)
  if(lot&&lot.trade===p.trade)return lot.key
}
export const quayLoft=k=>specs.get(k)?.f===2?specs.get(k).w:0
const dark=0x46281d,elm=0xa47244,bamboo=0xc59253,brass=0xd3ae63
const sides=[-1,1]
export function sack(m,x,y,z,open){
  m.lathe(x,y,z,[[.21,0],[.351,.12],[.367,.416],[.316,.616],[open?.325:.082,.719],[open?.301:.143,.791],[open?.286:0,.719]],0xb89a69,'wood',12)
  m.lathe(x,y+.697,z,[[open?.331:.116,0],[open?.336:.101,.036]],dark,'wood',12)
  if(open)m.lathe(x,y+.676,z,[[.289,0],[.155,.081],[0,.128]],0xede0af,'stone',16)
}

// Cai Xiang, Cha lu, "Cha long": keep sealed tea in a raised basket.
// The covered baskets are cold storage, with no brazier underneath.
function teaBasket(m,x,y,z,r,h){
  const turn=(base,profile,c)=>m.lathe(x,y+base,z,profile,c,'wood',12)
  turn(0,[[.86*r,0],[r,h],[.94*r,h]],0x9b7945)
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,u=r*Math.cos(a),v=r*Math.sin(a)
    m.beam([x+.86*u,y,z+.86*v],[x+u,y+h,z+v],.012,.014,bamboo,'wood',true)
  }
  for(const t of [.09,.67]){
    const w=(.86+.14*t)*r+.012
    turn(t*h,[[w,0],[w+.003,.02]],dark)
  }
  turn(h,[[r+.013,-.031],[r+.013,.019],[r*.79,.047],[0,.047]],0x87824d)
  m.box(x,y+h+.056,z,r*.86,.026,.033,dark)
}

function clothShelf(m,x,y,z,slot){
  const hues=[0x4f6c77,0xa9543c,0xb4965a,0x6b7661,0x6b4149]
  const n=2+slot%3
  for(let i=0;i<n;i++){
    const w=1.06-.052*i,u=x+(i%2?.061:-.046),v=y+.057+.114*i
    m.box(u,v,z,w,.114,.32,hues[(slot+i)%5])
    const p=(slot+i)%4
    m.panel('loom',u,v,z+.162,w-.008,.107,0xffe9c9,[p*.25+.01,.03,p*.25+.24,.97])
    for(const s of sides)m.box(u+s*(w/2-.08),v,z+.167,.032,.111,.008,0xc5ac76)
  }
}

// Volume beneath the steps is already solid in loftContacts. Goods stay
// inside the stringers. Single-storey shops need a separate floor contact.
function receivingBay(k,m,block,stairs){
  const x=stairs?1.12:0,z=stairs?-6.61:-6.36,w=stairs?2.16:4.44,d=stairs?.98:.384
  const rack=['clayDepot','teaDepot','clothDepot','sieves'].includes(k)
  if(block){
    if(!stairs)block(x,z,w,d,rack?2.346:k==='boatmen'?1.594:2.61,.258)
    return
  }
  const h=.478
  for(const side of sides){
    m.box(x+side*(w/2-.18),.334,z,.155,.152,d-.048,dark)
    m.box(x,.394,z+side*(d/2-.07),w-.073,.12,.105,elm)
  }
  for(let i=-1;i<=1;i++)m.box(x,.445,z+i*d/3,w,.066,d/3-.005,i?elm:0x986038)
  // The tall, covered transport vessel follows Meng Yuanlao's description
  // of the shao tong. Hoop count and plug location are reconstructed.
  function wineTub(a,r){
    m.lathe(a,h,z,[[r*.83,0],[r,1.01],[r*.92,1.01],[r*.92,.969],[0,.969]],elm,'wood',14)
    for(const t of [.085,.284,.825,.965]){
      const u=r*(.83+.17*t)+.012
      m.lathe(a,h+t,z,[[u,0],[u+.006,.036]],dark,'wood',14)
    }
    m.lathe(a+r*.42,h+.968,z,[[.077,0],[.071,.068],[0,.068]],dark,'wood',10)
  }
  const wine=k==='boatmen'||k==='winePort'
  if(!stairs){
    if(wine){
      for(let j=-3;j<=3;j++)wineTub(j*.56,j%2?.16:.144)
      return
    }
    if(rack){
      for(const a of [-2.16,-.72,.72,2.16])m.box(a,1.409,z,.096,1.862,.36,dark)
      for(const b of [1.066,1.684,2.302])m.box(0,b,z,w,.074,d,elm)
      for(const [level,b] of [h,1.103,1.721].entries()){
        for(let j=-1;j<=1;j++)for(const i of [-1,0,1]){
          const a=j*1.44+i*.418
          const slot=level*3+j+1
          if(k==='clayDepot'){
            if(i===1&&slot%3===2)continue
            const glaze=(slot+i)%2?0x73948c:0xc8b68f
            if(i===0&&slot%2){
              for(let n=0;n<4;n++)m.lathe(a,b+n*.061,z,[[.082,0],[.17,.085],[.158,.093],[.072,.021],[0,.021]],glaze,'glaze',12)
            }else porcelain(m,a,b,z,.144,i?.224+.046*(slot%3):.463,glaze)
          }
          else if(k==='sieves'){
            if(i!==level-1)wicker(m,a,b,z,.161,.103+i*.021,false)
          }else if(k==='clothDepot'){
            if(i===0)clothShelf(m,a,b,z,slot)
          }else if(level===0){
            // Empty packing trays below, sealed consignments above.
            if(i!==1)wicker(m,a,b,z,.158,.148,false)
          }else if(i!==-1||slot%2)teaBasket(m,a,b,z,.159,.315+.044*((slot+i)%3))
        }
      }
      return
    }
    const poles=k==='poles'
    for(let i=-5;i<=5;i++){
      const a=i*.364,r=poles?.047:.134,b=(poles?2.02:1.38)-.064*Math.abs(i)
      m.lathe(a,h,z,[[r,0],[r,b],[r*.76,b],[r*.76,b-.23]],i%2?elm:bamboo,'wood',10)
      for(const t of [.21,b-.241])m.lathe(a,h+t,z,[[r+.007,0],[r+.007,.03]],dark,'wood',10)
    }
    for(const a of [-2.08,2.08])m.box(a,1.023,z,.097,1.09,.31,dark)
    m.box(0,1.41,z+.161,w,.093,.043,elm)
    return
  }
  for(let i=0;i<2;i++){
    const a=x+(i-.5)*.923
    if(wine){
      if(i===0)crock(m,a,h,z,.39,false)
      else wineTub(a,.31)
    }else if(k==='ricePort')sack(m,a,h,z,i===1)
    else if(k==='porterInn')parcel(m,a,h+.043,z,.8,i?.47:.605,i?0x595d4c:0x924f37)
    else{
      const tall=k==='hampers',r=tall?.391:.327
      wicker(m,a,h,z,r,tall?.803:.47,false)
      if(k==='fishTraps')for(let j=-2;j<=2;j++)
        m.beam([a+.056*j,h+.064,z],[a+.102*j,h+1.14-.04*Math.abs(j),z+.124],.021,.032,bamboo)
      if(k==='creels')wicker(m,a,h+.47,z,r,.356,false)
    }
  }
}

export function fitQuay(k,m,block,upper=false){
  const {trade,w,f}=specs.get(k)
  const y=upper?4.2335:.258,a=upper?2.46:w/2-1.91
  const wine=trade==='酒肆',rice=trade==='米行',reed=trade==='竹器'
  const left=['boatmen','clothDepot','fishTraps','creels','poles','teaDepot'].includes(k)?-1:1
  const put=(x,z,w,d,h,draw)=>block?block(x,z,w,d,y+h,y):draw()
  function bench(x,z){
    put(x,z,1.84,.334,.46,()=>{
      m.box(x,y+.42,z,1.84,.08,.334,elm)
      for(const j of sides)m.box(x+j*.713,y+.19,z,.111,.38,.24,dark)
    })
  }
  function desk(x,z,service){
    put(x,z,2.41,.975,1.66,()=>{
      const h=table(m,x,y,z,2.41,.975,wine)
      if(service){
        porcelain(m,x,h,z,.158,.319,0x629182)
        for(const j of sides){
          bowl(m,x+j*.686,h,z-j*.154,k==='boatmen'?'broth':'tea')
          m.beam([x+j*.44,h+.025,z-.18],[x+j*.488,h+.025,z+.16],.024,.031,dark)
        }
      }else if(reed){
        wicker(m,x-.65,h,z,k==='sieves'?.414:.361,k==='sieves'?.14:.386,true)
        for(let i=0;i<9;i++)m.beam([x-.15,h+.018,z-.31+i*.073],[x+1.1,h+.021,z-.34+i*.089],.018,.031,i%2?bamboo:elm)
        m.box(x+.23,h+.051,z,.132,.059,.889,dark)
      }else{
        m.box(x-.446,h+.048,z,1.035,.094,.688,0x464e50)
        m.box(x-.447,h+.099,z,.996,.018,.653,0xe4cba2,'fibrePaper')
        for(let j=0;j<6;j++)m.box(x-.778+.125*j,h+.11,z,.014,.004,.426,0x563b28)
        m.lathe(x+.706,h,z,[[.24,0],[.31,.39],[.286,.405],[.23,.056],[0,.054]],elm,'wood',10)
        if(rice)m.lathe(x+.706,h+.361,z,[[.267,0],[0,.139]],0xead7ab,'stone',12)
        else for(let i=-2;i<=2;i++)m.beam([x+.706,h+.09,z],[x+.706+i*.089,h+.75,z+.05*i],.023,.023,bamboo)
      }
    })
    if(service)for(const s of sides)bench(x,z+s*.904)
  }
  function cargo(x,z){
    if(wine)return crock(m,x,y,z,.44,z< -3.52)
    if(rice)return sack(m,x,y,z,z> -3)
    if(reed){
      if(k==='reedMats'||k==='poles'){
        for(let j=-1;j<=1;j++){
          const r=k==='poles'?.055:.126,px=x+j*.253,h=1.88+j*.135
          m.lathe(px,y,z,[[r,0],[r,h],[r*.83,h],[r*.83,h-.18]],j?bamboo:elm,'wood',10)
          for(const u of [.39,1.41])m.lathe(px,y+u,z,[[r+.011,0],[r+.011,.031]],dark,'wood',10)
        }
      }else if(k==='fishTraps'){
        m.lathe(x,y,z,[[.33,0],[.401,.59],[.126,1.13],[.146,1.24],[.094,1.24],[.081,1.016]],bamboo,'wood',14)
        for(let j=0;j<8;j++){
          const r=j<4?.342+j*.018:.411-(j-4)*.074
          m.lathe(x,y+.145*j,z,[[r,0],[r,.028]],dark,'wood',14)
        }
      }else{
        const n=k==='sieves'?6:k==='creels'?2:1,h=k==='sieves'?.127:k==='creels'?.426:.786
        for(let j=0;j<n;j++)wicker(m,x,y+h*j,z,.412,h,false)
      }
    }else if(k==='teaDepot'){
      for(const side of sides)m.box(x+side*.29,y+.31,z,.085,.62,.679,dark)
      m.box(x,y+.668,z,.874,.096,.802,elm)
      teaBasket(m,x,y+.716,z,.342,.634)
    }else{
      for(let j=0;j<(k==='clothDepot'?4:2);j++){
        if(k==='clayDepot'&&j===1)porcelain(m,x,y+.458,z,.312,.71,0x74998e)
        else parcel(m,x,y+.458*j,z,.843,.454,k==='teaDepot'?0x626c4c:j%2?0x964539:elm)
      }
    }
  }
  if(upper&&k==='porterInn'){
    put(-2.32,-3.24,2.74,1.63,1.16,()=>{
      m.box(-2.32,y+.289,-3.24,2.74,.578,1.63,dark)
      m.box(-2.32,y+.646,-3.24,2.68,.136,1.57,0xb49d71)
      m.box(-3.29,y+.792,-3.24,.411,.156,.82,0x849588)
      m.box(-1.79,y+.789,-3.24,1.36,.15,1.58,0x884034)
    })
    put(2.35,-2.94,2.35,.88,1.29,()=>teaService(m,2.35,table(m,2.35,y,-2.94,2.35,.88),-2.94))
    bench(2.35,-3.84)
  }else{
    const z=upper?-3.03:f===2?-3.64:-3.98
    desk(left*a,z,wine)
    for(let i=0;i<3;i++){
      const b=z+(i-1)*1.017
      put(-left*a,b,.923,.937,k==='poles'||k==='reedMats'?2.04:1.93,()=>cargo(-left*a,b))
    }
    if(!upper&&!wine)bench(left*a,z-.868)
  }
  if(!upper)receivingBay(k,m,block,f===2)
  if(!upper&&m){
    for(const s of sides)silkLamp(m,s*1.77,3.044,-3.16,.807)
    if(f===1){
      const z=-6.347
      for(const j of [-2,2]){
        if(Math.sign(rearOpening(k)?.[0])===Math.sign(j))continue
        m.box(j*1.546,1.83,z,1.476,1.87,.092,elm)
        m.panel('paper',j*1.546,1.83,z+.051,1.324,1.72,j%2?0xc69a64:0xc3ab84,[0,.251,1,.495])
        for(const h of [.91,2.72])m.box(j*1.546,h,z+.048,1.54,.093,.072,dark)
        m.box(j*1.546,2.68,z+.094,.127,.084,.023,brass)
      }
    }
  }
}
