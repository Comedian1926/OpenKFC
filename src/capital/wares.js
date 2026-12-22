import {food,jar,bowl,parcel} from '../architecture/autumnFair.js'
import {porcelain,branch,teaService,hanging,moonWindow} from '../architecture/shops.js'
import {screen} from '../architecture/joinery.js'

const oak=0x93603d,ink=0x3f261e,flax=0xd8b57d,jade=0x558479
const glazes=[0xc8d4bd,0x68988f,0x465d50,0xd6cdb3,0x91462b]
const {sin,cos,PI}=Math
const top=1.066

// Motif from the South Street inlay sheets, sign palette, counter display.
export const wares={
  綾羅:['silk','张记绸庄','silk'],花絹:['silk','汴绣坊','silk'],
  生藥:['herbs','同春堂','medicine'],香藥:['herbs','墨香阁','medicine'],
  藥鋪:['herbs','春和楼','medicine'],熟藥:['herbs','陈家茶坊','medicine'],
  筆墨:['stage','blue','ink'],書畫:['stage','墨香阁','scroll'],紙畫:['stage','paper','scroll'],
  茶坊:['inn','陈家茶坊','tea'],素茶:['inn','松月茶寮','tea'],
  花果:['cake','丰乐楼','fruit'],果子行:['cake','梨香斋','fruit'],
  蒸餅:['noodles','vermilion','bread'],湯餅:['noodles','五味斋','soup'],
  米行:['wine','清风客栈','grain'],糧斛:['wine','paper','grain'],邸店:['inn','孙羊正店','cargo'],
  客店:['inn','清风客栈','luggage'],腳店:['wine','长庆酒肆','wine'],酒肆:['wine','三元楼','wine'],
  竹器:['herbs','陈家茶坊','bamboo'],瓷器:['feast','blue','pots']
}

// These interiors use the same specialist benches as the eight master shops.
export const benches={medicine:'herbs',silk:'silk',wine:'wine',soup:'noodles',bread:'cake',pots:'feast',luggage:'inn'}
export function bayType(trade){
  const bench=benches[wares[trade]?.[2]]
  return !bench?'doors':['herbs','silk','wine'].includes(bench)?'counter':'workroom'
}
function hamper(m,x,y,z,r,h){
  m.lathe(x,y,z,[[r*.73,0],[r,h],[r-.023,h],[r*.69,.042],[0,.042]],0xc99753,'reed',18)
  for(const t of h<.19?[.18,.83]:[.11,.22,.8,.96]){
    const a=r*(.73+.27*t)
    m.lathe(x,y+h*t,z,[[a+.004,-.013],[a+.014,0],[a+.005,.014]],t===.8?ink:flax,'wood',18)
  }
  for(let j=0;j<14;j++){
    const angle=j*PI/7,pt=t=>[x+r*t*sin(angle),y+(t-.73)*h/.27,z+r*t*cos(angle)]
    m.beam(pt(.73),pt(1),.017,.014,oak)
  }
}
function sack(m,x,y,z,h){
  const r=.24
  m.lathe(x,y,z,[[r*.78,0],[r,h*.17],[r*.95,h*.65],[r*.71,h*.81],[.052,h*.86],[.115,h],[0,h]],flax,'reed',12)
  m.lathe(x,y+.865*h,z,[[.089,-.024],[.092,.027]],ink,'wood')
  m.beam([x,y+.86*h,z+.064],[x+.135,y+.66*h,z+.195],.018,.019,oak)
}
function flowerPot(m,x,y,z,seed){
  porcelain(m,x,y,z,.174,.429,jade)
  branch(m,x,y+.414,z,.67,seed)
}
function racks(m,x,levels){
  for(const s of [-1,1])m.box(x+s*1.39,1.845,-.953,.081,1.565,.431,ink)
  for(const y of levels)m.box(x,y-.036,-.961,2.86,.072,.51,oak)
}
export function books(m,x,z,n,base=top){
  for(let i=0;i<n;i++){
    const u=x+.042*cos(i*4.3),y=base+i*.075
    m.box(u,y+.035,z,.52,.062,.347,0xeed5a3)
    m.box(u,y+.068,z,.536,.014,.36,i%2?jade:0x474455)
    m.box(u-.216,y+.036,z,.045,.076,.364,ink)
  }
}
function painting(m,x,z,i){
  const w=.692
  m.box(x,1.908,z,w+.105,1.266,.047,i%2?jade:flax)
  m.panel('scroll',x,1.916,z+.026,w,1.086,0xfff1d4,[.03,.009+i/3,.97,(i+1)/3-.009])
  for(const y of [1.289,2.523])m.box(x,y,z+.04,w+.215,.052,.067,ink)
}
export function brushRack(m,x,z){
  for(const s of [-1,1]){
    m.box(x+s*.474,top+.448,z,.044,.896,.048,ink)
    m.box(x+s*.474,top+.025,z,.1,.05,.295,oak)
  }
  m.box(x,top+.825,z,1.116,.058,.061,ink)
  for(let i=0;i<8;i++){
    const a=x+(i-3.5)*.103,b=top+.225+.096*sin(i*5)
    m.lathe(a,b,z+.025,[[0,-.096],[.038,-.028],[.021,.025]],0xf1dbb1,'wood')
    m.box(a,(b+top+.816)/2,z+.025,.033,top+.816-b,.036,i%3?oak:ink)
    m.box(a,b+.03,z+.025,.039,.05,.039,flax)
  }
}
function medicine(m,x,s){
  for(let i=-3;i<=3;i++)for(let j=0;j<5;j++){
    const a=x+i*.388,y=1.238+j*.269
    m.box(a,y,-.941,.372,.249,.447,(i+j)%3?0x8c4e2e:0xa76136)
    m.box(a,y+.037,-.707,.124,.079,.026,flax)
    m.box(a,y-.034,-.679,.062,.038,.07,ink)
  }
  for(let j=-1;j<=1;j++){
    if(j*s<0)food(m,x+j*.84,top,-.19,.338,[0xc2874c,0x966640,0xbbaa64],'herbs')
    else porcelain(m,x+j*.794,top,-.196,.16,.312+.035*j,glazes[1+j])
  }
}
function fabric(m,x,s,offset){
  for(let j=0;j<3;j++){
    const a=x+(j-1)*.922
    hanging(m,a,2.584,-.657,.885,1.414-.228*((j+offset)%3),(j+offset)%4,.09)
    for(let k=0;k<=j;k++){
      const y=top+k*.112+.059
      m.box(a+.026*sin(k),y,-.203,.762,.106,.435,ink)
      m.panel('loom',a,y,.020,.75,.102,0xffffff,[(k+offset)%4/4,.43,(k+offset)%4/4+.249,.58])
      m.box(a+s*.18,y,-.198,.044,.112,.447,flax)
    }
  }
}
function steamer(m,x,n){
  for(let i=0;i<n;i++)hamper(m,x,top+.12*i,-.223,.31,.125)
  food(m,x,top+.12*n,-.223,.316,[0xffe4ae],'cakes')
}

// Both ledges sit behind the street line. Nothing bulky projects into the
// walking lanes, even on the narrow return faces of the temple buildings.
export function counter(m,art,kind){
  if(kind==='home'||kind==='tea'||kind==='luggage'){
    moonWindow(m,-3.15,1.477,-.18,3.204,.687)
    flowerPot(m,-3.883,top,-.053,381)
  }
  for(const s of [-1,1]){
    const x=3.154*s
    if(s<0&&['home','tea','luggage'].includes(kind))continue
    switch(kind){
      case 'garden':
        if(s<0){
          hamper(m,x-.56,top,-.193,.314,.31)
          hamper(m,x+.4,top,-.21,.375,.425)
          hanging(m,x,2.582,-.566,2.774,.96,2,.052)
          break
        }
        moonWindow(m,x,1.477,-.18,3.204,.778)
        flowerPot(m,x+.764,top,-.042,951)
        break
      case 'shutters':
        if(s<0)break
        // A timber screen fills the bay beside the patched brick wall.
      case 'home':
        m.box(x,1.88,-.195,3.08,1.62,.084,ink)
        m.panel('paper',x,1.854,-.136,2.833,1.392,0xefd2a7,[0,.256,1,.493])
        screen(m,x,1.855,-.113,2.834,1.393,6,2)
        m.panel('reed',x,2.303,-.072,2.917,.691,0xd5ad75)
        flowerPot(m,x+.512,top,-.039,73)
        break
      case 'silk':fabric(m,x,s,s>0?0:2);break
      case 'medicine':medicine(m,x,s);break
      case 'scroll':
      case 'ink':
        for(let i=0;i<3;i++)painting(m,x+(i-1)*.895,-.905,(i+(s>0?1:0))%3)
        books(m,x+.912,-.238,4)
        if(s<0||kind==='ink')brushRack(m,x-.333,-.206)
        else for(let j=-5;j<=3;j++)m.lathe(x+j*.147,top,-.25,[[.052,0],[.052,.425+.084*cos(j)],[.023,.45+.084*cos(j)],[0,.45+.084*cos(j)]],j%3?flax:jade,'wood')
        break
      case 'fruit':
        for(let j=-1;j<=1;j++)food(m,x+j*.872,top,-.195,.354,
          j===0?[0x8c9a45,0xc6b454]:s*j>0?[0xb33018,0xe15017]:[0xf2a62b,0xdb7017],'fruit')
        hamper(m,x,top,-.99,.385,.47)
        break
      case 'pots':
      case 'tea':
        racks(m,x,[1.078,1.592,2.088,2.598])
        for(let j=0;j<3;j++)for(let i=-3;i<=3;i++){
          const y=[1.078,1.592,2.088][j],r=.116+.028*sin(i+j)
          porcelain(m,x+i*.367,y,-.94,r,j===1?.408:.29,glazes[(4+s*i+j)%5])
        }
        if(kind==='tea')for(const a of [-.885,0,.885])teaService(m,x+a,top,-.18)
        else for(let i=-2;i<=2;i++)porcelain(m,x+i*.54,top,-.203,.187,.413+.197*cos(i),glazes[2+i])
        break
      case 'wine':
        for(let j=-2;j<=2;j++)jar(m,art,x+j*.571,top,-.324,.71)
        break
      case 'bread':
      case 'soup':
        for(let j=-1;j<=1;j++){
          if(kind==='soup'&&s>0)bowl(m,x+j*.72,top,-.146,'broth')
          else steamer(m,x+.808*j,2+j+(s>0?1:0))
        }
        break
      case 'luggage':
      case 'cargo':
        for(let j=-2;j<=2;j++)parcel(m,x+j*.557,top,-.265,.473,.281+.123*cos(2*j),glazes[j+2])
        if(kind==='luggage')hanging(m,x,2.613,-.951,2.734,1.15,0)
        break
      case 'grain':
        for(let j=-2;j<=2;j++)sack(m,x+.557*j,top,-.255,.495+.135*sin(j))
        for(let j=-1;j<=1;j++)sack(m,x+.75*j,top,-.876,.862)
        break
      case 'bamboo':
        for(let j=-1;j<=1;j++){
          hamper(m,x+.861*j,top,-.246,.358,.415+.118*j)
          hamper(m,x+.861*j,top,-.945,.314,.797-.127*j)
        }
        break
    }
  }
}
