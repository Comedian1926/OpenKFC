import {table,teaService,porcelain,branch} from '../architecture/shops.js'
import {station} from './pagodaQuarterVisits.js'

const elm=0x9c6540,oak=0x533223,red=0x983b2e,gold=0xc59b4e,bronze=0x867044
const jade=0x507a6a,blue=0x38526c,paper=0xeddab2,ink=0x343332,stone=0x90877c
const both=[-1,1],colours=[blue,red,jade,gold]

// A horizontal striker and an open bell mouth, seen from the gallery.
// The smaller set downstairs is graded in both diameter and drop.
function bells(m,n,y,single){
  const h=single?3.43:2.52,a=single?1.21:.69,b=single?1.22:1.51
  for(const t of both){
    m.box(0,y+h/2,t*b,.18,h,.16,red)
    m.box(0,y+.12,t*b,2*a,.24,.29,oak)
    for(const k of both)n.beam([k*a*.85,y+.19,t*b],[0,y+.96,t*b],.081,.11,elm)
    n.beam([0,y+h-.71,t*b],[0,y+h,t*(b-.56)],.15,.12,elm)
  }
  m.box(0,y+h,0,.23,.24,2*b+.41,red)
  for(let j=0;j<(single?1:5);j++){
    const scale=single?1:.249-.023*j,z=single?0:(j-2)*.56,base=y+h-(single?2.8:1.42-.11*j)
    m.lathe(0,base,z,[[.87,.27],[.94,0],[1,.08],[.87,.34],[.74,1.77],[.59,2],[.26,2.14],[.09,2.26]]
      .map(([r,v])=>[r*scale,v*scale]),bronze,'stone',single?24:12)
    m.box(0,(base+2.26*scale+y+h)/2,z,.067,y+h-base-2.26*scale,.065,ink)
    for(const [r,v] of [[.99,.072],[.886,.34],[.826,1.05],[.76,1.77]])
      n.lathe(0,base+v*scale,z,[[r*scale,0],[r*scale,.043*scale]],gold,'stone',16)
    if(!single)continue
    for(let k=0;k<16;k++)for(let p=0;p<3;p++){
      const r=.803-p*.013
      n.lathe(r*Math.cos(k*Math.PI/8),base+1.23+p*.15,r*Math.sin(k*Math.PI/8),
        [[.048,0],[.052,.063],[0,.09]],gold,'stone',6)
    }
    for(const t of both)n.beam([0,y+h,t*.83],[1.12,y+1.33,t*.83],.036,.036,oak)
    m.beam([1.12,y+1.33,-1.39],[1.12,y+1.33,1.39],.18,.19,elm)
  }
}

function fitting({m,n,block},l,i,j){
  const {x,z,kind}=station(l,i,j),y=l.deck[i],narrow=l.w<5
  for(const out of [m,n])out.face(0,x,z)
  const stop=(w,d,h)=>block(x,z,w,d,y+h,y)
  if(kind==='bell'||kind==='chimes'){
    bells(m,n,y,kind==='bell')
    return kind==='bell'?stop(2.45,2.84,3.55):stop(1.42,3.43,2.66)
  }
  if(kind==='bed'||kind==='mat'||kind==='bench'){
    const bed=kind==='bed',seat=kind==='bench',w=seat?.59:bed?1.36:1.18
    const d=l.transverse?1.58:2.21,h=seat?.48:bed?.55:.28
    for(const t of both)m.box(0,y+h/2,t*(d/2-.18),w-.17,h,.18,oak)
    m.box(0,y+h-.07,0,w,.14,d,elm)
    if(!seat){
      m.box(0,y+h+.045,0,w-.07,.09,d-.08,bed?0x768d85:0xcda766,'loom')
      n.box(0,y+h+.16,-d*.34,w*.62,.14,.34,paper,'loom')
      for(let p=0;p<3;p++)n.box(0,y+h+.12+p*.075,d*.25,w-.11,.075,.52,p%2?blue:jade,'loom')
    }
    return stop(w,d,h+(seat?0:.32))
  }
  if(kind==='rack'||kind==='shelves'||kind==='net'||kind==='knots'||kind==='shoes'){
    const shelf=['shelves','shoes'].includes(kind),h=kind==='shoes'?1.52:2.29
    const d=l.transverse?1.48:Math.min(2.53,l.d-1.39)
    for(const t of both){
      m.box(0,y+h/2,t*d/2,.1,h,.113,oak)
      m.box(0,y+.085,t*d/2,.84,.17,.21,elm)
    }
    m.box(0,y+h,0,.15,.134,d+.25,oak)
    if(shelf){
      for(let k=0;k<4;k++){
        const v=y+.2+k*(h-.18)/4
        m.box(0,v,0,.68,.079,d,elm)
        for(let p=-2;p<=2;p++){
          const a=d*p*.174
          if(kind==='shoes'){
            for(const t of both)n.box(0,v+.11,a+t*.08,.37,.124,.124,ink)
          }else{
            for(let q=0;q<3;q++)n.box(0,v+.094+q*.112,a,.6,.103,.31,
              q===2?colours[(k+p+2)%4]:paper,'paper')
            n.box(.31,v+.2,a,.04,.34,.05,gold)
          }
        }
      }
    }else if(kind==='net'){
      for(let j=0;j<11;j++)for(const t of both){
        const v=d*(j/12-.41)
        n.beam([0,y+h,v],[0,y+1.33,v+.15*t],.02,.02,paper)
        n.beam([0,y+1.33,v+.15*t],[0,y+.34,v*.79],.022,.024,elm)
      }
      m.box(0,y+1.33,0,.044,.05,d,elm)
    }else for(let j=0;j<5;j++){
      const drop=1.04+.23*(j%3)
      n.box(0,y+h-drop/2,(j-2)*d*.182,.074,drop,d*(kind==='rack'?.17:.09),colours[j%4],'loom')
      n.box(0,y+h-drop+.09,(j-2)*d*.182,.08,.075,d*.14,gold)
    }
    return stop(.86,d+.25,h+.07)
  }
  if(['basin','basket','urn','pestle','mill','steamer','censer'].includes(kind)){
    const r=narrow?.45:.68
    const profiles={
      basin:[[.53,0],[.65,.18],[.39,.34],[.98,.71],[1,.82],[.88,.82],[.81,.69],[0,.57]],
      basket:[[.68,0],[1,.74],[.94,.78],[.86,.69],[0,.25]],
      urn:[[.58,0],[.86,.21],[1,.72],[.74,1.18],[.86,1.24],[.73,1.27],[.65,1.12],[0,.81]],
      pestle:[[.63,0],[.97,.74],[1,.87],[.82,.88],[.53,.51],[0,.44]],
      mill:[[.7,0],[.83,.56],[1,.61],[1,.83],[.89,.87],[.89,1.08],[0,1.08]],
      steamer:[[.75,0],[.87,.44],[1,.49],[1,1.44],[.88,1.53],[0,1.53]],
      censer:[[.66,0],[.53,.23],[.29,.37],[1,.69],[.78,1.04],[.95,1.14],[.72,1.17],[0,.87]]
    }
    const clay=kind==='basin'||kind==='urn',bamboo=kind==='basket'||kind==='steamer'
    m.lathe(0,y,0,profiles[kind].map(([u,v])=>[u*r,v]),clay?jade:bamboo?elm:kind==='censer'?bronze:stone,
      clay?'glaze':bamboo?'wood':'stone',16)
    if(clay)n.lathe(0,y+(kind==='basin'?.71:1.12),0,[[r*.81,0],[0,0]],0x658b88,'glaze',16)
    if(bamboo)for(let j=0;j<5;j++){
      const v=kind==='basket'?.12+.14*j:.55+.21*j,a=kind==='basket'?.7+.062*j:1.01
      n.lathe(0,y+v,0,[[r*a,0],[r*a,.051]],oak,'wood',14)
    }
    if(kind==='mill')m.box(.21,y+1.14,0,1.19,.12,.16,oak)
    if(kind==='pestle')m.beam([0,y+.45,0],[.4,y+1.69,.26],.14,.14,elm)
    if(kind==='censer')for(let j=-3;j<=3;j++)n.beam([0,y+.9,j*.06],[0,y+1.86,j*.09],.033,.033,red)
    return stop(2*r+(kind==='mill'?.69:0),2*r,({pestle:1.71,mill:1.21,censer:1.86}[kind]??
      Math.max(...profiles[kind].map(p=>p[1]))))
  }
  if(kind==='kettle'||kind==='oven'){
    const w=narrow?1.06:1.64
    m.box(0,y+.43,0,w,.86,1.39,stone,'stone')
    m.box(w/2,y+.35,0,.055,.44,.52,ink)
    if(kind==='kettle'){
      m.lathe(0,y+.86,0,[[.21,0],[w*.42,.36],[w*.45,.39],[w*.45,.45],[0,.38]],ink,'stone',16)
      n.lathe(0,y+1.27,0,[[w*.41,0],[0,.02]],paper,'glaze',16)
    }else{
      m.lathe(0,y+.86,0,[[.68,0],[.53,.44],[.3,.55],[0,.55]],0x85503c,'stone',12)
      for(const t of both)n.lathe(.65,y+.86,t*.46,[[.096,0],[.094,.057],[0,.071]],gold,'wood',9)
    }
    return stop(w+.06,1.39,1.42)
  }
  if(kind==='chest'){
    m.box(0,y+.39,0,1.22,.78,1.26,red)
    m.box(0,y+.83,0,1.28,.11,1.32,oak)
    for(const t of both)n.box(0,y+.44,t*.48,1.3,.89,.067,bronze)
    n.box(.63,y+.61,0,.09,.21,.17,gold)
    return stop(1.33,1.33,.9)
  }
  const w=narrow?.87:1.37,d=l.transverse?1.48:Math.min(2.21,l.d-1.45)
  const a=table(m,0,y,0,w,d)
  if(kind==='tea')teaService(n,0,a,0)
  else if(kind==='flowers'){
    porcelain(n,0,a,0,.23,.55,jade)
    branch(n,0,a+.48,0,.72,48)
  }else if(kind==='boat'){
    for(const t of both)for(let j=-1;j<=1;j++){
      n.beam([0,a+.06,j*.61],[0,a+.27,j*.61+t*.29],.38,.085,elm)
      n.lathe(0,a+.12,j*.61,[[.15,0],[.068,.16],[0,.19]],red,'glaze',7)
    }
  }else if(['rice','bowls','greens'].includes(kind)){
    for(let j=-2;j<=2;j++){
      const z=d*j*.183
      n.lathe(0,a,z,[[.083,0],[.17,.13],[.148,.14],[0,.064]],jade,'glaze',12)
      n.lathe(0,a+.1,z,[[.143,0],[.088,.084],[0,.097]],kind==='greens'?0x688044:paper,'stone',9)
    }
  }else if(['incense','candles','tally'].includes(kind)){
    for(let j=-2;j<=2;j++){
      const z=j*d*.166
      m.lathe(0,a,z,[[.113,0],[.136,.18],[0,.18]],bronze,'stone',9)
      for(let k=-2;k<=2;k++)n.beam([k*.035,a+.18,z],[k*.05,a+(kind==='candles'?.65:.49),z+.016*k],
        .034,.039,kind==='incense'?oak:kind==='candles'?red:gold)
    }
  }else if(kind==='seal'||kind==='stamp'||kind==='box'){
    for(let k=-1;k<=1;k++){
      m.box(0,a+.09,k*.46,.61,.18,.41,red)
      n.box(0,a+.18,k*.46,.64,.045,.42,gold)
      if(kind!=='box')n.box(0,a+.29,k*.46,.142,.18,.16,jade)
    }
  }else{
    for(let j=-1;j<=1;j++)for(let p=0;p<3;p++){
      const v=j*d*.29,h=a+.045+p*.086
      n.box(0,h,v,w*.82,.084,d*.25,kind==='silk'||p===2?colours[j+p+1]:paper,kind==='silk'?'loom':'paper')
      n.box(.16,h+.044,v,.062,.01,d*.25,gold)
    }
  }
  stop(w,d,kind==='flowers'?2.4:kind==='candles'?1.43:kind==='tea'?1.04:1.26)
}

// Secondary work surfaces run along both outer bays of the refectory.
// Leave the central walk free between the stone shoes of the arcade.
export function dress(kit,l){
  for(const [i,row] of l.rooms.entries())for(let j=0;j<row.length;j++)fitting(kit,l,i,j)
  const {m,n,block}=kit
  for(const out of [m,n])out.face(0)
  if(l.frame==='hall'){
    for(const t of both){
      const x=t*(l.w/2-1.56),y=table(m,x,.16,0,1.46,4.36)
      for(let j=-4;j<=4;j++)teaService(n,x,y,j*.47)
      block(x,0,1.46,4.36,y+.31,.16)
    }
  }
}
