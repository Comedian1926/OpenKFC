// Fictional shop plans, keyed to the original survey even after a lot moves.
// All fixtures use the door as z=0. The floor is .258 above the street.
import {basket} from '../architecture/fruitReturn.js'
import {bowl} from '../architecture/autumnFair.js'
import {earthenPot,steamer} from '../architecture/fireside.js'
import {silkLamp} from '../architecture/silkLamp.js'

export const foodRooms={
  brew:{id:2605860456,trade:'酒肆',name:'州桥酿酒肆'},
  broth:{id:779923162,trade:'酒肆',name:'州桥羹酒肆'},
  fruit:{id:2969124924,trade:'果子行',name:'州桥果子行'}
}
export function foodRoom(plot){
  if(!plot?.shop||plot.ward!=='州桥西街')return
  return Object.keys(foodRooms).find(k=>foodRooms[k].id===plot.id&&foodRooms[k].trade===plot.trade)
}

const dark=0x49291e,oak=0x955735,reed=0xd9ad67,jade=0x629182
const floor=.258,top=1.066
export function crock(m,x,y,z,r,sealed){
  const turn=(points,color)=>m.lathe(x,y,z,points.map(([a,b])=>[r*a,r*b]),color,'glaze',18)
  turn([[.59,0],[.68,.09],[.96,.84],[1,1.39],[.9,1.71],[.55,1.95],[.58,2.06],[.48,2.06],[.46,1.84],[0,1.82]],sealed?0x573427:0x344a40)
  turn([[.94,1.63],[.955,1.66],[.93,1.69]],0xb68147)
  if(sealed){
    turn([[.77,1.86],[.6,2.03],[.53,2.13],[0,2.14]],0xab3822)
    turn([[.65,1.98],[.64,2.04]],reed)
  }else{
    m.beam([x,y+1.84*r,z],[x+.39,y+2.94*r,z+.09],.044,.044,reed)
  }
}
export function panelBack(m,w,shop){
  for(const s of [-1,1]){
    m.box(s*(w/2-.05),1.47,.04,.092,2.31,.082,dark)
    m.box(0,1.47+s*1.11,.04,w,.092,.082,dark)
  }
  for(let i=-3;i<=3;i++)m.box(i*w/8,1.5,.045,.047,2.09,.054,oak)
  for(const y of [.78,1.94,2.13])m.box(0,y,.082,w,.06,.067,shop==='fruit'?jade:dark)
}
function seat(m,x,z){
  m.box(x,.699,z,.55,.086,.46,oak)
  for(const s of [-1,1]){
    m.box(x+s*.19,.457,z,.08,.398,.345,dark)
    m.box(x,.4,z+s*.113,.45,.058,.055,oak)
  }
}
function pickles(m,x,z){
  bowl(m,x,top,z)
  for(let i=0;i<13;i++){
    const a=i*2.4,r=.027*Math.sqrt(i)
    const u=x+r*Math.sin(a),v=z+r*Math.cos(a),y=top+.148-.003*i
    m.beam([u-.036,y,v-.014],[u+.032,y+.024,v+.027],.026,.032,
      [0x87913f,0xc9b55c,0xb96629][i%3],'detail:glaze',true)
  }
}
function feast(m,x,z,hot){
  for(const s of [-1,1]){
    if(!hot&&s<0)pickles(m,x+s*.49,z+.08*s)
    else bowl(m,x+s*.49,top,z+.08*s,hot?'broth':'tea')
    m.lathe(x+s*.49,top,z-.29*s,[[.046,0],[.074,.115],[.065,.118],[.05,.048],[0,.046]],jade,'glaze',12)
  }
  earthenPot(m,x,top,z-.08,.178)
}
function balance(m,x,z){
  // The beam hangs by its central cord. Pan and counterweight hang separately.
  m.box(x,top+.04,z,.59,.08,.34,dark)
  m.box(x,1.66,z-.092,.081,1.09,.077,oak)
  m.box(x,2.185,z,.104,.069,.336,oak)
  m.box(x,2.063,z+.077,.018,.23,.018,reed)
  m.box(x,1.95,z+.077,1.57,.048,.04,oak)
  for(let i=0;i<11;i++)m.box(x+.09+i*.059,1.952,z+.099,.009,.038,.007,reed)
  m.box(x+.53,1.778,z+.077,.019,.335,.019,reed)
  m.lathe(x+.53,1.49,z+.077,[[.106,0],[.068,.132],[0,.132]],0x443c30,'glaze',12)
  const a=x-.57,b=z+.077
  for(let i=0;i<3;i++){
    const t=i*2*Math.PI/3
    m.beam([a,1.94,b],[a+.263*Math.sin(t),1.475,b+.263*Math.cos(t)],.013,.013,reed)
  }
  m.lathe(a,1.39,b,[[.125,0],[.278,.087],[.262,.093],[.12,.026],[0,.026]],0xbb8346,'glaze',20)
}
export function stock(m,x,z,shop,base=0){
  for(const s of [-1,1])m.box(x+s*1.39,base+1.45,z,.11,2.39,.76,dark)
  for(let j=0;j<3;j++){
    const y=base+.41+j*.738
    m.box(x,y-.044,z,2.84,.088,.814,oak)
    for(let i=-1;i<=1;i++){
      const u=x+.834*i
      if(shop==='fruit')basket(m,u,z,.34,.13,(i+j+1)%3,y)
      else if(shop==='brew')crock(m,u,y,z,.276-.024*j,true)
      else if(j===0)earthenPot(m,u,y,z,.243)
      else for(let k=0;k<3+(i+j)%3;k++)
        m.lathe(u,y+k*.061,z,[[.09,0],[.18,.12],[.167,.124],[0,.055]],j===1?jade:0xdccba7,'glaze',12)
    }
  }
}

// Two recessed fire mouths share a masonry hearth. The right end is
// reserved for plating, away from ash and the projecting fuel sticks.
function brothHearth(m,x,z){
  const centre=x-.536
  m.box(centre,.311,z,2.41,.106,1.012,0x564b43,'stone')
  m.box(centre,.664,z-.192,2.38,.60,.605,0x5f5044,'stone')
  for(let row=0;row<5;row++){
    for(const [u,width] of row<4?[[-1.001,.372],[0,.735],[1.001,.372]]:[[0,2.374]]){
      const n=Math.ceil(width/.39)
      for(let i=0;i<n;i++)m.box(centre+u+width*((i+.5)/n-.5),.424+row*.12,z+.299,
        width/n-.008,.115,.379,[0x855a42,0x92654e,0x79513d][(row+i)%3],'stone')
    }
  }
  for(const s of [-1,1]){
    const u=centre+s*.591
    m.box(u,.604,z+.12,.45,.48,.021,0x241815,'stone')
    for(let i=-1;i<=1;i++){
      const a=u+i*.113
      m.beam([a,.419,z+.14],[a+.021,.407,z+.50-i*.018],.086,.089,i?dark:oak,'wood',true)
    }
    m.box(u,.794,z+.319,.45,.044,.322,0x372c27,'stone')
    m.box(u,1.015,z,1.181,.102,1.026,0x928277,'stone')
  }
  tableEnd(m,x+1.191,z)
  steamer(m,centre-.591,top,z)
  earthenPot(m,centre+.591,top,z,.346)
  for(const v of [-.22,.21])bowl(m,x+1.153,top,z+v,'broth')
}
function tableEnd(m,x,z){
  m.box(x,1.023,z,1.098,.086,1.036,oak)
  for(const s of [-1,1]){
    m.box(x,.902,z+s*.416,1.07,.137,.067,dark)
    m.box(x+.441,.619,z+s*.416,.108,.722,.108,dark)
  }
  m.box(x+.432,.416,z,.09,.079,.868,oak)
}

// Visit the same footprints for mesh generation and controller collision.
export function fitFoodRoom(shop,m,table,block){
  const fixture=(x,z,w,d,h,draw)=>{
    if(block)block(x,z,w,d,h)
    else draw(x,z)
  }
  const bench=(x,z,w,d,h,dress)=>fixture(x,z,w,d,h,()=>{
    table(m,x,z,w,d)
    dress()
  })
  const dining=(x,z)=>{
    bench(x,z,1.68,.91,1.35,()=>feast(m,x,z,shop==='broth'))
    for(const s of [-1,1])fixture(x,z+s*.819,.55,.46,.742,(u,v)=>seat(m,u,v))
  }
  const rack=shop==='broth'?2.59:-2.43
  if(shop==='broth')fixture(rack,-6.09,2.9,.82,2.65,(x,z)=>stock(m,x,z,shop))
  if(m)silkLamp(m,rack,3.15,-2.945,.88)
  if(shop==='brew'){
    dining(-2.23,-3.65)
    for(let i=0;i<3;i++)fixture(.64+i*1.24,-5.62,.711,.711,1.025,(x,z)=>crock(m,x,floor,z,.354,i!==0))
    bench(2.25,-3.36,2.26,.97,1.65,()=>{
      crock(m,2.91,top,-3.4,.27,false)
      earthenPot(m,2.18,top,-3.57,.218)
      pickles(m,1.54,-3.18)
      bowl(m,1.54,top,-3.61,'tea')
    })
  }else if(shop==='broth'){
    dining(2.09,-3.64)
    dining(-1.91,-3.42)
    fixture(-2.25,-5.89,3.49,1.04,1.62,(x,z)=>brothHearth(m,x,z))
  }else{
    bench(-2.15,-3.64,2.66,1.06,1.42,()=>{
      for(let i=0;i<3;i++)basket(m,-3+i*.85,-3.64,.367,.12,i,top)
    })
    bench(2.02,-3.9,2.25,1,2.22,()=>balance(m,2.02,-3.9))
    for(const x of [1.04,2.12,3.2])fixture(x,-5.62,.98,.72,1.04,()=>{
      for(let i=0;i<4;i++){
        for(const s of [-1,1]){
          m.box(x+s*.46,.36+i*.185,-5.62,.052,.157,.72,oak)
          m.box(x,.36+i*.185,-5.62+s*.33,.88,.157,.052,i%2?reed:oak)
        }
      }
      m.box(x,.834,-5.62,.89,.053,.67,dark)
      basket(m,x,-5.62,.35,.11,2,.861)
    })
  }
}
