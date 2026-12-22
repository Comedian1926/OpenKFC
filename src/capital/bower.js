import {meshWriter} from '../architecture/mesh.js'
import {hanging} from '../architecture/shops.js'
import {rng} from '../craft.js'
import {leaflet} from './trellis.js'

// Set against the wall at local z=-.92. The furnishing in front is shared
// with the freestanding version. Keep the three silhouettes at middle range.
export const contents={fuel:'woodpile',wash:'basin',pots:'garden'}
const cedar=0x81553a,oak=0x503221,hemp=0xb49765
function timber(m,kind,near){
  const fuel=kind==='fuel',wash=kind==='wash'
  const h=fuel?1.54:wash?1.83:1.86,z=wash?.288:.48
  for(const sign of [-1,1]){
    const x=1.376*sign
    m.box(x,h*.5,z,.114,h,.117,cedar)
    if(!wash)m.box(x,(h+(fuel?.26:0))*.5,-.65,.102,h+(fuel?.26:0),.105,oak)
    if(!near)continue
    m.box(x,.084,z,.212,.193,.212,0x7d786c,'stone')
    m.box(x,.187,z,.177,.053,.176,0x918d7c,'stone')
    m.beam([x,h-.44,z],[x-sign*.39,h-.068,z],.071,.084,cedar,'wood',true)
    for(let j=0;j<3;j++)m.box(x,h-.174+j*.029,z,.129,.019,.133,hemp)
    if(wash)m.beam([x,.035,-.56],[x,h-.2,z],.058,.071,oak,'wood',true)
  }
  m.box(0,h-.049,z,3.13,.111,.126,oak)
  if(!wash)m.box(0,h-.049+(fuel?.26:0),-.65,3.13,.111,.126,oak)
}

function kilnTiles(m,near){
  const cols=18,rand=rng(851)
  const top=(x,z,r=0)=>[x,1.767-.237*z+r,z]
  const panel=(a,b,f,k,c,r=0)=>m.quad('tiles',c,top(a,f,r),top(b,f,r),top(b,k,r),top(a,k,r),[a*.56,-f*.55,b*.56,-k*.55])
  panel(-1.625,1.625,.79,-.834,0x6a6a61)
  m.box(0,1.53,.735,3.27,.12,.084,oak)
  if(!near){
    m.box(0,.535,0,1.79,.92,1.04,0x734b2c)
    return
  }
  for(let i=-4;i<=4;i++){
    const x=i*.384
    m.beam(top(x,-.812,-.064),top(x,.817,-.064),.085,.103,cedar,'wood',true)
  }
  for(let i=0;i<cols;i++){
    const x=-1.62+.18*i
    for(let j=0;j<5;j++){
      const f=.821-j*.325-rand()*.023,k=f-.351
      const color=[0x60635d,0x595e59,0x696e6b,0x515550][Math.floor(rand()*4)]
      panel(x,x+.18,f,k,color,.006+.002*j)
      // The projecting lip casts a narrow shadow on the preceding pan.
      const cap=(u,t)=>top(x+u,t,.067-Math.abs(u)*.87+.003*j)
      for(const a of [-.056,0]){
        m.quad('tiles',color,cap(a,f),cap(a+.056,f),cap(a+.056,k),cap(a,k),[.1,0,.2,.44])
      }
      m.roundCrown('tiles')
      m.quad('tiles',0x343731,cap(-.056,f),cap(.056,f),cap(0,f),cap(0,f))
    }
  }
  for(const sign of [-1,1])m.beam(top(sign*1.606,-.812),top(sign*1.606,.805),.072,.127,oak,'wood',true)
}

function laundry(m,near){
  for(const [i,x] of [-.755,.41].entries()){
    const w=i?.94:.76,l=i?.782:1.037
    if(near)hanging(m,x,1.836,.328,w,l,i?2:0,.046,true)
    else m.panel('wood',x,1.84-l/2,.33,w,l,i?0xd3c39e:0x536477)
  }
  if(!near){
    m.box(-.4,.235,0,.96,.47,.91,0x908573)
    m.box(.61,.35,0,.48,.7,.45,0x556962)
    return
  }
  // A wooden dipper rests across the stone rim.
  m.lathe(-.281,.513,.266,[[.066,0],[.109,.07],[.095,.081],[.055,.026],[0,.024]],0xb68b51,'wood',12)
  m.beam([-.193,.577,.266],[.189,.633,.363],.029,.034,0x916534,'wood',true)
}

function arbor(m,near){
  const rand=rng(369)
  for(let i=-4;i<=4;i++)m.box(i*.363,1.896,-.036,.056,.064,1.556,cedar)
  if(!near){
    m.box(0,.52,0,2.48,.156,.8,cedar)
    for(const x of [-.82,0,.82])m.box(x,.875,0,.37,.53,.39,0x6e753f)
    return
  }
  for(let j=0;j<4;j++)m.box(0,1.951,-.523+j*.332,3.125,.037,.037,hemp)
  for(const sign of [-1,1]){
    let a=[sign*1.37,.023,.577]
    for(let j=0;j<31;j++){
      const t=j/10
      const b=[sign*(1.37-.68*Math.max(0,t-1))+.064*Math.sin(j),Math.min(1.928,.209*(j+1))+.067*Math.sin(j*.81),.541+.085*Math.sin(j*.61)]
      m.beam(a,b,.015,.014,oak)
      for(const s of [-1,1]){
        const dx=s*(.068+.113*rand()),dy=rand()*.177-.112
        leaflet(m,b,dx,dy,rand()*.093,.064,[0x809034,0xb9a840,0x465b29,0x929743][j%4])
      }
      a=b
    }
  }
}

export function bower(art,kind,near){
  const m=meshWriter(art)
  timber(m,kind,near)
  if(kind==='fuel')kilnTiles(m,near)
  if(kind==='wash')laundry(m,near)
  if(kind==='pots')arbor(m,near)
  if(near){
    // Flagstones sit a little below the soil. Break the straight front edge.
    const rand=rng(155+kind.length)
    for(let i=0;i<5;i++)m.box(.624*(i-2),-.039,.047,.612-rand()*.025,.12,1.39+rand()*.17,
      [0x827668,0x777168,0x8d8474][i%3],'stone')
  }
  return m.finish('后院·'+kind+(near?'·近':'·远'))
}
