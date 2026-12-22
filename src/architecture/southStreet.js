import {carvedBand} from './inlay.js'
import {lintel,carvedScreen,wainscot} from './carving.js'
import {drumBase} from './masonry.js'
import {upperGallery} from './gallery.js'
import {trades} from './autumnFair.js'
import {shopfront,shopType,hanging,porcelain} from './shops.js'
import {silkLamp} from './silkLamp.js'
import {merchantSign,tradeFlag,tassel} from './shopSigns.js'

const {cos,sin,PI}=Math
const oak=0x956546,ink=0x3e2720,red=0xa03123,straw=0xdeae61,jade=0x48746a
// Each entry is indexed by the original plot, keeping the existing road,
// intersection and roof traversal coordinates independent of the dressing.
export const frontage={
  五味斋:{flag:'热汤饼',side:-1,trim:0x6d3525,shop:'noodles'},
  张记绸庄:{flag:'染织',side:1,trim:0x763447,shop:'silk'},
  三元楼:{flag:'今夜说书',side:-1,trim:0x893029,shop:'stage'},
  清风客栈:{flag:'客舍',side:1,trim:0x4b4a38,shop:'inn'},
  同春堂:{flag:'施茶',side:1,trim:0x314f44,shop:'herbs'},
  丰乐楼:{flag:'菊花酿',side:1,trim:0xb04122,shop:'feast'},
  孙羊正店:{flag:'新酒',side:-1,trim:0x712f1e,shop:'wine'},
  梨香斋:{flag:'重阳糕',side:-1,trim:0x96582d,shop:'cake'}
}

function strip(m,art,x,y,z,w,h,text,style='paper'){
  m.box(x,y,z,w+.058,h+.076,.062,ink)
  m.panel('plaque',x,y,z+.035,w,h,0xffffff,art.label(text,style,true,true))
}
function note(m,art,x,y,z,w,text,style='paper'){
  const h=w/(text.length+.3)
  m.box(x,y,z,w+.074,h+.066,.073,ink)
  m.panel('plaque',x,y,z+.041,w,h,0xffffff,art.label(text,style,false,true))
}

// One cantilevered canopy per selected bay, with scalloped hems and
// alternating folds. The two struts under each end meet its leading spar.
export function awning(m,x,y,z,w,depth,color,pattern){
  m.hanging(([a,,b])=>b>z+depth+.015?1:.51*sin(PI*(b-z)/depth)*Math.cos(PI*(a-x)/w),.29)
  const n=Math.round(w/.574)
  for(let i=0;i<n;i++){
    const via=(u,v)=>{
      const k=i+u
      return [x+w*(k/n-.5),y-.45*v-.146*sin(v*PI)+.04*sin(u*PI)-.085*sin(k*PI/n),z+depth*v]
    }
    const col=i%2?color:0xf3d8aa
    for(let j=0;j<4;j++)for(let k=0;k<4;k++){
      const u=j/4,v=(j+1)/4,a=k/4,b=(k+1)/4
      const uv=t=>pattern*.25+.007+t*.236
      m.quad('loom',col,via(u,b),via(v,b),via(v,a),via(u,a),[uv(u),.99-.71*b,uv(v),.99-.71*a])
      if(k!==3)continue
      const hem=t=>{
        const [px,py,pz]=via(t,1)
        return [px,py-.163-.107*sin(PI*t),pz+.044]
      }
      m.quad('loom',col,hem(u),hem(v),via(v,1),via(u,1),[uv(u),.016,uv(v),.273])
      m.beam(hem(u),hem(v),.013,.024,straw,'detail:wood')
    }
  }
  m.hanging()
  m.box(x,y-.541,z+depth-.02,w+.19,.062,.073,oak)
  for(const s of [-1,1]){
    const px=x+s*(w/2-.087)
    m.beam([px,y-.024,z],[px,y-.527,z+depth],.064,.064,ink)
    m.beam([px,y-1.25,z],[px,y-.525,z+depth-.121],.084,.07,oak)
    tassel(m,px,y-.656,z+depth,.277)
  }
}

function swag(m,x,y,z,w,d,col){
  m.hanging(([a,b])=>(y-d*(1-4*((a-x)/w)**2)-b)/.47,.47)
  const point=(u,t)=>[x+w*(u-.5),y-d*4*u*(1-u)-(.158+.31*sin(PI*u))*t,
    z+.086*sin(u*PI*18+.56*t)+.21*sin(u*PI)]
  for(let j=0;j<48;j++){
    const a=j/48,b=(j+1)/48
    m.quad('loom',col,point(a,1),point(b,1),point(b,0),point(a,0),[.255+a*.238,.234,.255+b*.238,.562])
    m.beam(point(a,1),point(b,1),.024,.03,straw)
  }
  m.hanging()
  for(const s of [-1,1])tassel(m,x+s*w/2,y-.108,z,.438)
}

function upper(m,art,kind){
  if(kind==='stage'){
    for(const x of [-4.28,-1.57,1.57,4.28])m.box(x,6.991,.405,.055,.396,.052,ink)
    for(const x of [-2.166,2.166])swag(m,x,6.87,.144,4.33,.58,0xffc797)
    for(const x of [-4.28,-1.57,1.57,4.28])silkLamp(m,x,6.801,.485,1.16)
    for(const x of [-3.53,3.53])hanging(m,x,6.63,.082,1.639,2.399,1)
    for(const s of [-1,1])m.box(.794*s,6.218,.176,.025,1.225,.033,straw)
    note(m,art,0,5.59,.186,2.026,'今夜说书','vermilion')
  }else if(kind==='inn'){
    // Linen hung out from the guests' rooms.
    for(const s of [-1,1])m.box(s*3.73,6.32,.34,.083,.088,1.087,oak)
    const line=u=>[u*3.72,6.32-.28*(1-u*u),.794]
    for(let j=0;j<16;j++)m.beam(line(j/8-1),line((j+1)/8-1),.022,.021,straw)
    for(const [u,w,h,p] of [[-.774,1.01,1.059,0],[-.241,1.72,1.788,2],[.279,.84,1.137,3]]) {
      const [x,y,z]=line(u)
      hanging(m,x,y,z,w,h,p,.073)
      for(const t of [-1,1])m.box(x+t*.34*w,y+.04,z,.046,.185,.054,oak)
    }
    silkLamp(m,3.49,6.96,.293,1.064)
  }else if(kind==='noodles'){
    // Weighted rolled shades reveal the open shutter and the drying rack.
    for(const [x,w,h] of [[-3.414,1.477,.633],[-1.826,1.582,.368]]){
      m.panel('reed',x,6.96-h/2,.212,w,h,0xe8c995,[0,0,w*.52,h])
      m.beam([x-w/2,6.96-h,.21],[x+w/2,6.96-h,.21],.121,.112,oak,'wood',true)
      for(const s of [-1,1])m.box(x+s*w*.33,6.98-h/2,.282,.018,h+.235,.021,ink)
    }
    m.box(2.01,6.89,-.01,2.642,.104,.117,ink)
    for(const x of [1.24,3.07])m.box(x,7.03,.002,.062,.298,.064,oak)
    for(const x of [1,2.01,3.02])silkLamp(m,x,6.88,.211,.927)
  }else if(kind==='silk'){
    m.box(-1.799,6.74,.437,4.984,.067,.071,oak)
    for(const x of [-4.112,-1.889,.417])m.box(x,6.944,.437,.03,.438,.03,straw)
    for(let i=0;i<4;i++)hanging(m,-3.46+i*1.127,6.703,.441,1.107,2.262-.206*i,i,.081)
    swag(m,2.408,5.088,.308,3.473,.279,0xf5bbac)
  }
}

function openHall(m,art,name,eave,kind,trim){
  const stage=kind==='stage', inn=kind==='inn'
  const middle=stage?2.64:inn?1.754:kind==='feast'?1.83:1.44
  const rear=stage?-3.69:-2.83
  for(const s of [-1,1])m.box(s*(5+middle)/2,1.647,rear,5-middle,2.94,.168,ink)
  m.box(0,2.985,rear/2,10,.197,-rear,0x563821)
  m.box(0,.292,rear/2,9.94,.107,-rear,oak)
  for(let i=-4;i<=4;i++)m.box(i*1.051,2.819,rear/2,.135,.17,-rear,oak)
  for(const side of [-1,1]){
    const x=side*(middle+5)/2
    const width=5-middle
    m.panel('paper',x,1.668,rear+.094,width,2.001,0xe0b886,[0,.252,1,.498])
    for(const px of [middle*side,4.864*side]){
      drumBase(m,px,.04,kind)
      m.lathe(px,.513,.04,[[.153,0],[.118,eave-.686]],trim,'wood',24)
      for(const y of [.538,.634,2.661])m.lathe(px,y,.04,[[.157,0],[.157,.052]],straw,'wood',12)
      // The left stay at the inn sits behind the vertical sign.
      if(inn&&px===-middle)m.beam([px,2.274,-.315],[px,eave-.413,.362],.127,.152,trim)
      else m.beam([px,2.274,.139],[px,eave-.413,.788],.127,.152,trim)
      m.box(px,eave-.367,.389,.224,.186,1.14,trim)
      m.box(px,eave-.258,.646,.69,.136,.226,oak)
    }
    // A pair of removable hinged shutters folds against the jamb.
    for(const offset of [.14,.26]){
      const px=side*(middle+offset)
      m.box(px,1.524,-.627,.097,2.32,1.233,ink)
      for(const h of [.587,1.449,2.477])m.box(px,h,-.627,.128,.113,1.223,oak)
    }
    if(stage||inn||kind==='feast'){
      m.box(x,.628,-.196,width,.842,.223,trim)
      carvedScreen(m,kind,x,width,side)
    }else{
      m.box(x,.625,-.123,width,.623,.448,trim)
      wainscot(m,kind,x,.625,.117,width-.3,.443)
      m.box(x,.944,-.107,width,.127,.804,oak)
      for(let j=0;j<2;j++){
        m.box(x-side*.103,1.367+j*.643,-1.33,width-.206,.093,.468,oak)
        for(let k=0;k<4;k++)porcelain(m,x+(k-1.5)*.606,1.419+j*.643,-1.33,.173,.263+.082*((j+k)%3),k%2?jade:0x97532d)
      }
    }
    silkLamp(m,side*(middle-.5),2.87,rear+.687,.885)
    if(!inn||side>0)silkLamp(m,side*(middle+.266),eave-.386,.606,stage?1.157:inn?1.39:.8)
  }
  m.box(0,eave-.549,-.09,10.15,2*(eave-3.173)+.219,.296,trim)
  m.box(0,2.648,.061,10.1,.158,.236,oak)
  m.box(0,eave-.28,.581,10.72,.162,.215,ink)
  carvedBand(m,kind,eave-.261,.695,10.43,.168)
  merchantSign(m,art,name,0,stage?2.889:2.942,.365,3.103,.643)
}

export function streetFace(m,art,name,z,eave,seed,raised){
  const {flag,side,trim,shop}=frontage[name]
  if(raised){
    m.face(0,0,z)
    upperGallery(m,shop)
    m.face(0,0,z+.48)
    upper(m,art,shop)
    m.face(0)
    return
  }
  const type=shopType(name)
  if(type){
    shopfront(m,art,10,z,eave,name,type,seed,true)
  }
  m.face(0,0,z)
  if(!type)openHall(m,art,name,eave,shop,trim)
  lintel(m,shop,eave)
  trades[shop](m,art)
  tradeFlag(m,art,side*4.663,eave-.344,flag,name,flag.length<3?1.577:2.058,flag.length<3?.796:.671)
  if(shop==='stage'){
    for(const s of [-1,1]){
      hanging(m,s<0?-2.71:2.196,2.655,.184,s<0?.415:.79,2.119,1)
      strip(m,art,s*3.765,1.709,.146,.35,2.28,s>0?'一醒千秋梦':'再听汴水声','vermilion')
    }
    swag(m,0,2.648,.173,4.532,.197,0xffdaa8)
  }
  if(shop==='inn'){
    awning(m,2.998,2.638,.121,2.762,1.49,0xafdae0,0)
    note(m,art,0,2.937,.162,1.72,'临河上房','blue')
  }
  if(shop==='silk'||shop==='inn'||shop==='herbs'||shop==='cake'){
    // Lanterns under the front counter canopy pick up the folds from below.
    const px=shop==='cake'?-4.087:shop==='herbs'?3.976:shop==='inn'?3.872:3.597
    silkLamp(m,px,2.496,.552,.742)
  }
  if(shop==='cake')awning(m,-2.998,2.894,.081,3.485,1.866,0xeac3ae,2)
  if(shop==='silk')awning(m,2.966,2.677,.091,3.324,1.345,0xffb7aa,1)
  if(shop==='noodles')awning(m,-3.102,2.685,.062,3.284,1.69,0xe6b994,3)
  if(shop==='wine')for(const s of [-1,1])strip(m,art,s*1.422,1.489,.246,.243,2.04,s<0?'醉里看花开':'坛中藏日月','vermilion')
  if(shop==='herbs')strip(m,art,-1.055,1.388,.24,.254,1.966,'行人请饮茶')
  if(shop==='feast')for(const s of [-1,1])swag(m,2.99*s,2.754,.242,3.043,.295,0xffffee)
  m.face(0)
}
