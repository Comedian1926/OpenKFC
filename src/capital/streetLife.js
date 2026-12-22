import {hallStock} from './shopHall.js'
import {shopProfiles} from '../architecture/qingshi/profiles.js'
import {meshWriter} from '../architecture/mesh.js'
import {counter,wares} from './wares.js'
import {entry} from './frontages.js'
import {tradeFlag} from '../architecture/shopSigns.js'
import {lettering} from './lintels.js'
import {drumBase} from '../architecture/masonry.js'
import {workshop} from '../architecture/workshops.js'

import {trades} from './trades.js'

export function shopSign(art,trade){
  const m=meshWriter(art),n=trades.indexOf(trade)
  lettering(m,art,trade,n%3===0)
  return m.finish('行招·'+trade)
}

export function shopGoods(art,kind){
  const m=meshWriter(art)
  counter(m,art,kind)
  return m.finish('货架·'+kind)
}

const cedar=0x6e3621,brass=0xc99a59
export function shopFrame(art,style,seed=null){
  const m=meshWriter(art,seed)
  entry(m,style,true)
  for(const s of [-1,1]){
    for(const a of [1.45,4.84])drumBase(m,s*a,.039,style)
    const x=s*3.15
    // Framed kick panels and sloping shutters below the sales ledge.
    for(let j=-5;j<=5;j++){
      m.box(x+j*.269,.622,.059,.246,.584,.074,j%3?cedar:0x874733)
      m.box(x+j*.269,.882,.104,.037,.037,.02,brass)
    }
    for(const y of [.37,.918])m.box(x,y,.103,3.04,.077,.092,0x452a1e)
    m.beam([1.5*s,2.23,.15],[2.12*s,2.596,.15],.119,.096,cedar)
    m.beam([4.8*s,2.23,.15],[4.18*s,2.596,.15],.119,.096,cedar)
  }
  return m.finish('铺面·'+style)
}
export function shopBench(art,style,loft=false,through=false){
  const m=meshWriter(art)
  hallStock(m,style,loft,through)
  if(!loft&&style!=='stage'){
    m.face(0,2.92,-1.82)
    workshop(m,style,1.366,-.827,true)
  }
  return m.finish('作坊·'+style)
}
export function shopKits(art,batch){
  const lower=new Map(),supply=new Map(),upper=new Map(),passing=new Map()
  const labels=new Map(),flags=new Map(),goods=new Map(),frames=new Map(),benches=new Map()
  // Allocate the reusable display cases once, before lighting patches scene
  // materials. No geometry creation or texture painting during travel.
  for(const trade of trades){
    const [style,palette,kind]=wares[trade]
    labels.set(trade,batch(shopSign(art,trade),96,false))
    const m=meshWriter(art)
    tradeFlag(m,art,trades.indexOf(trade)%2?4.64:-4.64,3.115,trade,palette,.958,.629)
    flags.set(trade,batch(m.finish('铺旗·'+trade),96,false))
    if(!goods.has(kind))goods.set(kind,batch(shopGoods(art,kind),48,false))
    if(!frames.has(style))frames.set(style,batch(shopFrame(art,style),64,true))
    if(!benches.has(style)){
      benches.set(style,batch(shopBench(art,style),48,false))
      passing.set(style,batch(shopBench(art,style,false,true),24,false))
      supply.set(style,batch(shopBench(art,style,true,true),24,false))
      lower.set(style,batch(shopBench(art,style,true),36,false))
      const loft=meshWriter(art)
      loft.face(2,-2.85,-3.56)
      workshop(loft,style,1.365,-.56,true)
      upper.set(style,batch(loft.finish('楼上·'+style),36,false))
    }
  }
  // The inn and the tea shop share a single painted frame variant.
  const courtFrame=batch(shopFrame(art,'inn',713),2,true)
  return {labels,flags,goods,frames,courtFrame,benches,lower,upper,passing,supply,wares}
}

// Each bay follows the stockroom shelf coordinates in market.py, after
// fit-shops.py removes the two upper rows of ceramic storage jars.
// Positions are measured on the decoded fitted kit in metres. Keep the
// inscriptions in the city atlas, outside the frozen market archive.
function shelfLabels(m,art,stock){
  if(stock==='incense'){
    const kinds=['沉香','檀香','丁香','乳香','安息','木香','甘松','藿香','龍腦']
    for(let col=0;col<9;col++)for(let row=0;row<7;row++){
      const x=-2.8652+.456*col,y=.52875+.29167*row
      m.panel('plaque',x,y,-1.399,.111,.052,0xffe8b8,art.label(kinds[col],'paper',false,true))
      // A vermilion mark distinguishes the open lot of each aromatic.
      if(row===(col*3+1)%7)m.panel('wood',x+.047,y-.013,-1.398,.014,.014,0xa23c23)
    }
  }else{
    const subjects=['經','史','子','集']
    for(const [i,subject] of subjects.entries()){
      const x=-2.58+1.026*i
      m.box(x,1.487,-1.39,.15,.152,.03,0x783524)
      m.panel('plaque',x,1.487,-1.373,.116,.12,0xffdfab,art.label(subject,'paper',false,true))
    }
    for(const y of [.892,1.502,2.112])for(const x of [-2.067,-.015]){
      m.box(x,y,-1.398,1.935,.013,.019,0xc39558)
    }
  }
}

function pastries(m,x,y,z,north,offset){
  // A shallow lacquer tray, folded liner and rows of stamped cakes.
  m.box(x,y+.021,z,.518,.042,.421,0x883420)
  m.box(x,y+.045,z,.484,.007,.403,0xf2daac,'glaze')
  for(const s of [-1,1]){
    m.box(x+s*.252,y+.059,z,.015,.045,.421,0xbb7437)
    m.box(x,y+.059,z+s*.203,.49,.045,.015,0xb96129)
  }
  for(let k=0;k<6;k++){
    const u=x+(k%3-1)*.156,v=z+(k<3?-.091:.091)
    const layers=1+((k+offset+6)%3===0?1:0)
    for(let l=0;l<layers;l++){
      const h=y+.048+l*.072
      const colour=north?(k%2?0xd38932:0xf8be68):(k%2?0xf4d193:0x93a74e)
      m.lathe(u,h,v,[[.056,0,.09],[.067,.012,.09],[.067,.058,.09],[.055,.072,.09],[0,.072]],colour,'glaze',12)
      if(l===layers-1)m.lathe(u,h+.072,v,[[.031,0,.33],[.023,.004,.33],[0,.005]],north?0x962e18:0xbf7023,'glaze',12)
    }
  }
}

export function marketStock(art,name,north=false){
  const m=meshWriter(art)
  const {fruit,title,sy:scale,sz,stock}=shopProfiles[name]
  if(stock){
    shelfLabels(m,art,stock)
    return m.finish(title+'·架签')
  }
  const pear=name.endsWith('-06'),cake=name.endsWith('-14')
  const depth=-2.8+1.05*sz
  if(fruit){
    // Mount the landscape on timber battens, with an overhanging roller.
    for(const y of [1.03,2.57])m.box(2.128,y*scale,-2.8+.385*sz,2.07,.057,.065,0x694731,'wood')
    for(const x of [1.178,3.078])m.box(x,1.8*scale,-2.8+.38*sz,.036,1.54*scale,.04,0x926741,'wood')
  }
  const colours=pear?[[0xd8d456,0xb6bf38],[0xa9bc4a,0x84a732]]:
    north?[[0x8b2e30,0xb42923],[0x9f2428,0xdc5927]]:[[0xf08218,0xe89620],[0xf4a62c,0xef7622]]
  for(let row=1;row<=2;row++)for(let bay=0;bay<2;bay++){
    const y=(.342+row*.68+.0355)*scale
    const centre=-1.0412+(bay?1:-1)*1.026
    const sparse=(row===2&&bay===(fruit?1:0))
    for(let i=-1;i<=1;i++){
      if(sparse&&i===1)continue
      const x=centre+(sparse?(i+.5)*.68:i*.61)
      const z=depth+.034*Math.sin(row*4.67+bay+i*2.1)
      if(fruit){
        const tones=colours[(i+bay+row)%2]
        m.lathe(x,y,z,[[.2,0],[.276,.145],[.247,.155],[.215,.075],[0,.075]],0xb7824c,'reed',14)
        for(const h of [.06,.125])m.lathe(x,y+h,z,[[.202+h*.52,0],[.212+h*.52,.012],[.21+h*.52,.02]],0x785435,'wood',14)
        const quantity=6+(i+row+bay*2)%4
        for(let j=0;j<quantity;j++){
          const angle=(j<6?j:j-6+.5)*Math.PI/3+i+row*.75,d=j<6?.162:.088
          const py=y+(j<6?.075:.195),u=x+d*Math.sin(angle),v=z+d*Math.cos(angle)
          const shape=pear?[[.038,0],[.075,.05],[.067,.091],[.032,.159],[0,.166]]:
            [[.039,0],[.076,.06],[.072,.106],[.034,.14],[0,.133]]
          m.lathe(u,py,v,shape,tones[j%2],'glaze',8)
          if(j<6&&j%2)continue
          const h=py+(pear?.164:.136),s=j%2?-1:1
          m.beam([u,h-.01,v],[u+s*.017,h+.035,v],.009,.009,0x62401d)
          m.quad('glaze',j%2?0x63832d:0x3d6b23,[u,h+.014,v],[u+s*.045,h+.036,v-s*.025],
            [u+s*.106,h+.012,v],[u+s*.05,h+.024,v+s*.021])
        }
      }else if(cake){
        pastries(m,x,y,z,north,row+i+bay)
      }else{
        const count=[[1,3,2,3,1,2],[2,1,0,1,3,3]][row-1][bay*3+i+1]
        for(let layer=0;layer<count;layer++){
          const h=y+layer*.107
          m.lathe(x,h,z,[[.239,0],[.256,.021],[.25,.089],[.262,.103],[.233,.108],[0,.108]],layer%2?0xac7345:0xc18b54,'reed',16)
          m.lathe(x,h,z,[[.256,.016],[.259,.032],[.254,.036]],0x714025,'wood',16)
        }
        for(let k=0;k<7;k++){
          const a=k*Math.PI/3,d=k===6?0:.153
          m.lathe(x+d*Math.cos(a),y+count*.107,z+d*Math.sin(a),
            [[.051,0],[.071,.025],[.065,.059],[.043,.084,.19],[.016,.095,.26],[0,.087]],0xffdfad,'glaze',12)
        }
      }
    }
  }
  return m.finish(title+(fruit?'·竹篮鲜果':cake?'·印花糕盘':'·叠笼'))
}
