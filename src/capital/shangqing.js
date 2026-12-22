import {offering,lotus,volumes} from '../architecture/sanctuary.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table,porcelain} from '../architecture/shops.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {columnBase,corbel,doorLeaf,rafterEnds,screen} from '../architecture/joinery.js'
import {signboard} from '../architecture/signboard.js'
import {place} from '../craft.js'
import {datum} from './relief.js'

// 《东京梦华录》卷三 places Shangqing Palace north of the street inside
// New Song Gate. The footprint and the arrangement below are our design.
const cx=3315.7,gateZ=-27.3,hallZ=-46.4
const stone=0xaca293,oak=0x543124,red=0x86362a,green=0x335751,ochre=0xac8551
const sides=[-1,1]
const base=datum(cx,hallZ)+.82

function column(m,x,y,z,h){
  columnBase(m,x,y,z,true)
  m.lathe(x,y+.18,z,[[.228,0],[.21,.23],[.19,h-.25]],red,'wood',12)
  corbel(m,x,y+h-.25,z,true,false)
}
function lintel(m,w,y,z){
  m.box(0,y,z,w,.51,.38,green)
  for(const h of [-.27,.27])m.box(0,y+h,z,w+.16,.1,.42,oak)
  for(const h of [-.192,.192])m.box(0,y+h,z+.21,w,.026,.034,ochre)
}
function portal(m){
  m.box(0,3.78,0,10.76,1.06,3.4,oak)
  for(const s of sides){
    for(const x of [1.97,5.07])for(const z of [-1.72,1.72])column(m,x*s,-.13,z,4.44)
    m.box(3.55*s,1.57,0,3.12,3.4,3.22,0xc7b599,'lime')
    m.box(3.55*s,.25,0,3.15,.76,3.33,stone,'stone')
    m.box(3.55*s,1.95,1.63,2.24,1.74,.13,oak)
    m.box(3.55*s,1.95,1.71,2.04,1.54,.04,0x2e332a)
    screen(m,3.55*s,1.95,1.75,2.04,1.54,5,true)
    m.box(1.89*s,1.62,-.52,.18,3.19,2.02,red)
    for(const y of [.37,1.49,2.76])m.box(1.78*s,y,-.52,.09,.12,2.07,oak)
    // Side boundary, low enough to keep the sanctuary visible beyond.
    m.box(7.29*s,1.16,0,4.5,2.54,.43,0xc3b197,'lime')
    m.box(7.29*s,.27,0,4.5,.69,.53,stone,'stone')
    m.box(7.29*s,2.48,0,4.5,.24,.79,0x52554f,'stone')
    for(let i=0;i<22;i++)m.box(s*(5.15+i*.204),2.64,0,.105,.114,.82,0x525554,'stone')
  }
  lintel(m,10.72,3.67,1.73)
  rafterEnds(m,10.6,1.74,4.31,1.22,.64,true)
  tiledRoof(m,13.16,5.98,1.96,'slate',4.31,0,null,false,0,0,true,231)
}
// Shared drawing and collision dimensions. The rear flight rises behind the
// altar screen. Only the last fifteen treads interrupt the library floor.
function interior(m,volume){
  const deck=5.04
  function solid(x,z,w,d,low,high,c,layer='wood'){
    if(m)m.box(x,(low+high)/2,z,w,high-low,d,c,layer)
    else volume(cx+x,hallZ+z,w,d,base+high,base+low)
  }
  solid(0,-3.693,13.85,.294,0,deck,0xd4c2a0,'lime')
  solid(0,2.06,13.58,.28,3.44,deck,oak)
  solid(0,2.06,3.21,.35,0,.087,oak)
  for(const s of sides){
    solid(s*6.76,-.81,.33,5.76,0,deck,0xd4c2a0,'lime')
    solid(s*4.19,2.06,5.2,.28,0,3.44,oak)
    solid(s*1.54,2.99,.145,1.56,0,3.33,red)
    solid(s*5.02,-.76,.26,5.74,deck,8.51,green)
  }
  for(const z of [-3.48,1.93])solid(0,z,10.04,.23,deck,8.51,0xbfa882,'lime')
  solid(0,0,13.44,3.96,deck-.216,deck,oak)
  solid(-4.23,-2.763,4.98,1.566,deck-.216,deck,oak)
  solid(4.88,-2.763,3.68,1.566,deck-.216,deck,oak)
  solid(0,-.77,10.12,5.91,8.43,8.56,oak)
  for(let j=0;j<26;j++){
    const x=-4.61+j*.3,h=(j+1)*deck/26
    solid(x,-2.735,.3,1.52,0,h,oak)
    if(m)m.box(x-.012,h-.032,-2.735,.326,.067,1.56,0x965e38)
  }
  if(!m)solid(.65,-1.964,4.78,.095,deck,deck+1.02,green)
  if(!m)solid(-1.74,-2.7,.12,1.52,deck,deck+1.02,green)
  solid(0,-1.61,5.52,.162,0,4.61,green)
  function furnish(x,z,w,d,y,h,draw){
    if(m)draw()
    else volume(cx+x,hallZ+z,w,d,base+y+h,base+y)
  }
  furnish(0,-.806,4.62,1.09,0,1.93,()=>{
    const h=table(m,0,0,-.806,4.62,1.09,true)
    offering(m,0,h,-.806)
    for(const s of sides){
      lotus(m,s*1.884,h,-.833,.76)
      porcelain(m,s*.923,h,-.731,.161,.258,0xbfcab3)
    }
  })
  furnish(0,-.58,2.67,.948,deck,1.24,()=>{
    const h=table(m,0,deck,-.58,2.67,.948)
    volumes(m,-.88,h,-.58,4,green)
    m.box(.124,h+.013,-.58,1.07,.026,.713,0xddc698,'fibrePaper')
    for(const s of sides)m.box(.124+s*.53,h+.042,-.58,.062,.068,.819,oak)
    porcelain(m,1,h,-.58,.144,.251,green)
    for(const a of [-1,0,1])m.beam([1,h+.147,-.58],[1+a*.096,h+.512,-.58],.021,.021,oak)
  })
  for(const s of sides){
    const x=s*3.67
    furnish(x,-.58,.94,.817,0,1.45,()=>{
      m.lathe(x,0,-.58,[[.446,0],[.46,.131],[.307,.23],[.227,.65],[.441,.753],[0,.753]],stone,'stone',8)
      lotus(m,x,.753,-.58,.59)
    })
    furnish(s*4.47,.11,.61,2.46,deck,2.24,()=>{
      m.face(s===1?3:1,s*4.47,.11)
      for(const t of sides)m.box(1.16*t,deck+1.12,0,.108,2.24,.61,oak)
      for(let j=0;j<=4;j++){
        const y=deck+.142+j*.513
        m.box(0,y,0,2.31,.071,.575,red)
        if(j<4)for(let k=-1;k<=1;k++)volumes(m,.715*k,y+.036,0,2+(k+3+j)%3,k===0?green:oak)
      }
      m.face(0)
    })
  }
  if(!m)return
  for(const s of sides){
    m.face(s===1?3:1,s*1.54,2.99)
    doorLeaf(m,0,.184,.083,1.51,s,'temple',oak)
    m.face(0)
    for(const x of [2.93,5.74])m.box(s*x,4.69,-.767,.192,.286,5.33,red)
    silkLamp(m,2.93*s,4.53,.79,.88)
    silkLamp(m,2.88*s,8.18,1.19,.78)
    for(const z of [-3.338,1.79]){
      m.box(s*2.88,6.742,z,.18,3.41,.189,red)
      m.box(s*1.431,6.874,z,2.52,1.8,.068,0xe6c798,'paper')
      screen(m,s*1.431,6.874,z+(z<0?.051:-.051),2.5,1.76,6,true)
    }
  }
  for(let j=-1;j<=1;j++){
    const x=j*1.73
    m.box(x,2.89,-1.485,1.38,2.842,.084,red)
    m.box(x,2.89,-1.43,1.249,2.65,.036,0x343e46)
    for(const h of [1.45,4.34])m.box(x,h,-1.419,1.55,.082,.116,ochre)
    // Gilded stars and connecting lines on the three votive panels.
    let prev
    for(let k=0;k<7;k++){
      const a=x+.38*Math.sin(k*1.18+j),b=2.021+k*.303
      if(prev)m.beam(prev,[a,b,-1.381],.021,.021,ochre)
      m.box(a,b,-1.372,.086,.086,.057,0xe6c381)
      prev=[a,b,-1.381]
    }
  }
  for(const z of [-3.431,-2.039]){
    for(let j=0;j<26;j+=5)m.box(-4.61+j*.3,(j+1)*deck/26+.454,z,.078,.91,.078,red)
    m.beam([-4.61,deck/26+.9,z],[2.89,deck+.9,z],.108,.091,red)
  }
  for(let j=0;j<9;j++)m.box(-1.74+j*.597,deck+.5,-1.964,.071,1,.071,red)
  for(const y of [deck+.23,deck+.968]){
    m.box(.65,y,-1.964,4.82,.104,.108,green)
    m.box(-1.74,y,-2.7,.112,.104,1.5,green)
  }
}
function sanctuary(m){
  m.box(0,-.53,0,15.62,1.06,8.61,stone,'stone')
  m.box(0,-.11,0,16.16,.22,9.08,0xc0b39c,'stone')
  interior(m)
  for(const s of sides){
    for(const x of [1.74,4.28,6.93]){
      column(m,x*s,0,3.77,5.22)
      m.box(x*s,2.29,2.18,.21,4.58,.29,red)
    }
    for(const x of [3.01,5.6]){
      m.box(x*s,2.48,2.221,2.33,2.67,.09,0x958065,'paper')
      screen(m,x*s,2.48,2.28,2.32,2.65,4,true)
    }
    for(const z of [-3.71,-1.12,1.46])column(m,s*6.93,0,z,5.22)
    for(let i=0;i<4;i++){
      const x=s*(2.82+i*1.61)
      m.box(x,.55,4.17,.19,1.19,.19,stone,'stone')
      m.lathe(x,1.14,4.17,[[.13,0],[.17,.126],[.09,.26],[0,.31]],stone,'stone')
      if(i<3)for(const h of [.18,.85])m.box(x+s*.8,h,4.17,1.56,.16,.155,stone,'stone')
    }
  }
  lintel(m,14.22,4.62,3.81)
  rafterEnds(m,14.21,3.77,5.22,1.68,.82,true)
  tiledRoof(m,17.76,11.04,2.02,'slate',5.22,0,[10.55,7.36],false,0,0,true,143)
  m.face(0)
  m.box(0,7.132,3.034,10.6,.245,1.52,green)
  for(const s of sides)m.box(s*5.18,7.132,-.69,.32,.245,6.12,green)
  for(const z of [-3.62,2.23])m.box(0,7.67,z,10.12,1.42,.35,green)
  for(const z of [-3.73,2.62]){
    lintel(m,10.65,8.13,z)
    for(let j=-3;j<=3;j++){
      m.box(j*1.62,7.77,z,.23,1.37,.26,red)
      corbel(m,j*1.62,8.28,z,true,false)
    }
  }
  rafterEnds(m,10.55,2.62,8.56,1.46,.7,true)
  tiledRoof(m,13.42,8.23,2.76,'jade',8.56,0,null,false,-.533)
}
function burner(m){
  const patina=0x547064
  m.lathe(0,-.1,0,[[.92,0],[.92,.2],[.83,.31],[0,.31]],stone,'stone',8)
  for(let i=0;i<3;i++){
    const a=i*2*Math.PI/3
    m.beam([.62*Math.sin(a),.2,.62*Math.cos(a)],[.41*Math.sin(a),.91,.41*Math.cos(a)],.14,.14,patina,'gilt',true)
  }
  m.lathe(0,0,0,[[0,.63],[.47,.72],[.67,.91],[.65,1.12],[.59,1.23],[.71,1.31],[.7,1.38],[.56,1.38],[.56,1.21],[0,1.21]],patina,'gilt',24)
  m.lathe(0,1.25,0,[[.56,0],[0,0]],0x86796b,'stone',24)
  for(const s of sides){
    m.box(s*.77,1.31,0,.083,.59,.128,ochre,'gilt')
    for(const y of [1.05,1.56])m.box(s*.7,y,0,.22,.09,.126,ochre,'gilt')
  }
  for(let i=-2;i<=2;i++)m.beam([i*.039,1.25,0],[i*.057,1.69+.05*Math.sin(i),0],.013,.013,red,'wood',true)
}
export function shangqing({root,homes,trees,plants,materials,structures,obstacle}){
  function volume(x,z,w,d,top,min){
    const lift=datum(x,z)
    obstacle(x,z,w,d,top-lift,min===undefined?0:min-lift)
  }
  function add(parent,name,build,z,y){
    const m=meshWriter(materials,1377)
    build(m)
    place(parent,m.finish(name),cx,y,z)
  }
  const apron=datum(cx,gateZ)
  add(homes,'上清宫山门',portal,gateZ,apron)
  add(root,'上清宫正殿',sanctuary,hallZ,base)
  add(homes,'香炉',burner,-35,datum(cx,-35))
  const tx=cx+6.32,tz=-34.06,by=-35.32
  place(trees,plants.tree('scholar',267),tx,datum(tx,tz)-.07,tz).scale.multiplyScalar(.73)
  for(const [u,v,k] of [[.58,-.51,.64],[.26,.56,.42],[-.46,.48,.57],[1.89,-3.4,.88],[2.12,-3.06,.46]]){
    const t=place(trees,plants.tree('understory',267),tx+u,datum(tx+u,tz+v),tz+v,2.6*u)
    t.scale.multiplyScalar(k)
  }
  obstacle(tx,tz,.56,.56,4.8)
  add(homes,'槐下坐石',m=>{
    m.face(0,6.32)
    for(const s of sides){
      m.box(1.09*s,.032,0,.2,.23,2.24,stone,'stone')
      m.box(0,.032,1.03*s,1.98,.23,.2,0x887f71,'stone')
      m.box(-1.42,.18,.72*s,.35,.43,.28,stone,'stone')
    }
    m.box(-1.42,.435,0,.56,.142,2.08,stone,'stone')
  },tz,datum(tx,tz))
  obstacle(tx-1.42,tz,.56,2.08,.51)
  add(homes,'廊下悬钟',m=>{
    m.face(0,-6.4)
    m.box(0,.09,0,3.12,.29,2.6,stone,'stone')
    for(const s of sides){
      for(const z of [-.97,.97]){
        columnBase(m,s*1.19,.2,z,false)
        m.box(s*1.19,1.86,z,.19,3.11,.19,red)
        m.beam([s*1.19,2.63,z],[s*.43,3.34,z],.131,.142,oak,'wood',true)
      }
      m.box(s*1.19,3.38,0,.23,.28,2.53,oak)
      m.box(0,3.38,s*.97,2.87,.25,.21,oak)
    }
    m.box(0,3.26,0,.25,.24,2.33,oak)
    m.lathe(0,.91,0,[[.56,.24],[.64,0],[.73,0],[.735,.1],[.61,.31],[.53,1.38],[.43,1.62],[.17,1.74],[.08,1.78],[.067,2.29]],0x62604b,'gilt',24)
    for(const [h,r] of [[.12,.734],[.34,.611],[.97,.577],[1.35,.55]])
      m.lathe(0,.91,0,[[r,h],[r+.021,h+.028],[r,h+.064]],0x8b7754,'gilt',24)
    tiledRoof(m,4.42,3.94,1.31,'slate',3.53,-6.4)
  },by,datum(cx-6.4,by))
  obstacle(cx-6.4,by,3.12,2.6,4.84)
  volume(cx,-35,1.7,1.7,datum(cx,-35)+1.4)
  volume(cx,gateZ,10.76,3.65,apron+6.27,apron+3.23)
  for(const s of sides){
    volume(cx+s*3.48,gateZ,3.5,3.82,apron+3.24)
    volume(cx+s*7.33,gateZ,4.52,.47,apron+2.67)
  }
  structures.push({x:cx,z:hallZ,w:15.62,d:8.61,floors:2,kind:'hall',sign:'上清宫',ward:true})
  volume(cx,hallZ,16.16,9.08,base)
  interior(null,volume)
  volume(cx,hallZ-.533,13.42,8.23,base+11.32,base+8.43)
  for(const s of sides){
    volume(cx+s*5.27,hallZ+4.17,5.09,.2,base+1.23)
    for(const x of [1.74,4.28,6.93])volume(cx+x*s,hallZ+3.77,.46,.46,base+5.22)
  }
  add(homes,'院垣与踏道',m=>{
    for(const s of sides){
      for(let i=0;i<5;i++){
        const z=gateZ-2.54-i*5.08,x=cx+s*9.35,y=datum(x,z)
        // The old eastern return now has a real postern towards the rear
        // court. Keep the flanking walls and the original temple steps.
        if(s===1&&i===2){
          for(const t of sides){
            m.box(x-cx,y+1.38,z+1.97*t,.43,3.01,1.14,0xd0bda0,'lime')
            m.box(x-cx,y+1.44,z+1.42*t,.56,3.11,.19,red)
            volume(x,z+1.97*t,.56,1.29,y+3.04)
            m.box(x-cx+.46*t,y+3.01,z,.18,.21,5.32,oak)
          }
          m.box(x-cx,y+2.98,z,.81,.39,5.31,green)
          volume(x,z,1.17,5.31,y+3.47,y+2.78)
          m.face(1,x-cx,z)
          m.box(0,y+3.27,0,5.31,.16,1.57,0x585752,'stone')
          for(let k=-12;k<=12;k++)m.box(k*.214,y+3.39,0,.119,.104,1.61,0x64635e,'stone')
          m.face(0)
          continue
        }
        m.box(x-cx,y+1.12,z,.37,2.59,5.08,0xd0bda0,'lime')
        m.box(x-cx,y+.24,z,.46,.74,5.08,stone,'stone')
        m.box(x-cx,y+2.47,z,.65,.16,5.08,0x61605c,'stone')
        m.box(x-cx,y+1.23,z-2.5,.55,2.78,.36,oak)
        volume(x,z,.45,5.08,y+2.55)
      }
    }
    const z=-52.7,y=datum(cx,z)
    m.box(0,y+1.13,z,18.7,2.59,.42,0xbfac91,'lime')
    m.box(0,y+2.49,z,19,.21,.68,0x545653,'stone')
    volume(cx,z,18.7,.42,y+2.56)
    for(let i=0;i<5;i++){
      const z=hallZ+4.75+i*.42,h=base-.155*(i+1)
      m.box(0,h-.17,z,4.62,.34,.42,stone,'stone')
      volume(cx,z,4.62,.42,h)
    }
  },0,0)
}
export function shangqingSign(parent,materials){
  const m=meshWriter(materials,1377)
  signboard(m,materials,'上清宮',0,3.71,2.04,3.32,.85)
  place(parent,m.finish('上清宫匾额'),cx,datum(cx,gateZ),gateZ)
}
