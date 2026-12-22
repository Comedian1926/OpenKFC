import {table,teaService,porcelain,branch} from '../architecture/shops.js'
import {courtDisplay} from './sutraCourtsPlan.js'

const elm=0x94613c,oak=0x523226,red=0x973726,bronze=0x896638,gold=0xc59a56
const paper=0xebd7a9,ink=0x393632,blue=0x385065,jade=0x48756d,ash=0x868073
const both=[-1,1],silk=[red,blue,jade,gold]

// A fixed octagonal scripture cabinet. The axle, sockets and radially
// laid volumes are visible under the flared canopy from the central aisle.
function wheel(m,n,y){
  m.lathe(0,y,0,[[1.25,0],[1.25,.17],[1.02,.3],[.32,.39],[.19,.46],[.19,2.54],
    [1.21,2.54],[1.37,2.67],[.79,2.83],[.21,2.91],[0,2.96]],oak,'wood',8)
  for(let j=0;j<4;j++){
    const h=y+.47+j*.655
    m.lathe(0,h,0,[[.17,0],[1.13,0],[1.13,.103],[.17,.103]],red,'wood',8)
    n.lathe(0,h+.051,0,[[1.136,0],[1.136,.028]],gold,'stone',8)
  }
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4,c=Math.cos(a),s=Math.sin(a)
    m.lathe(c,y+.42,s,[[.064,0],[.064,2.16]],red,'wood',8)
    for(let k=0;k<3;k++)for(let p=0;p<5;p++){
      const u=a+.185+p*.105,h=y+.675+k*.655
      const pt=r=>[r*Math.cos(u),h,r*Math.sin(u)]
      n.beam(pt(.42),pt(1.01),.083,.174,(k+j)%2?blue:paper)
      n.beam(pt(.85),pt(.89),.096,.19,gold)
    }
  }
}

function hanging(m,n,y,kind){
  const bell=kind==='bell',gong=kind==='chimes',drum=kind==='drum'
  const a=bell?1.43:drum?1.08:.86,top=y+(bell?3.53:2.55)
  for(const t of both){
    m.box(t*a,(top+y)/2,0,.134,top-y,.156,red)
    m.box(t*a,y+.11,0,.255,.22,.84,oak)
    n.beam([t*a,top-.67,0],[t*(a-.53),top,0],.084,.136,elm)
  }
  m.box(0,top,0,2*a+.35,.17,.19,oak)
  if(bell){
    m.lathe(0,y+.54,0,[[.93,.08],[1.02,0],[1.06,.135],[.89,.34],[.79,1.88],[.6,2.11],
      [.25,2.22],[.095,2.41],[.095,2.98]],bronze,'stone',24)
    for(const [r,h] of [[1.02,.13],[.92,.36],[.87,1.1],[.81,1.85]])
      n.lathe(0,y+.54+h,0,[[r,0],[r,.046]],gold,'stone',24)
    for(let i=0;i<16;i++)for(let k=0;k<3;k++){
      const a=i*Math.PI/8
      n.lathe(.815*Math.cos(a),y+1.86+k*.13,.815*Math.sin(a),[[.049,0],[.049,.085],[0,.097]],gold,'stone',6)
    }
    for(const t of both)n.beam([t*.77,top,.02],[t*.77,y+1.13,1.21],.024,.024,oak)
    m.beam([-1.24,y+1.13,1.21],[1.24,y+1.13,1.21],.17,.18,elm)
  }else if(drum){
    const ring=(j,r,z)=>[r*Math.cos(j*Math.PI/12),y+1.52+r*Math.sin(j*Math.PI/12),z]
    for(let j=0;j<24;j++){
      for(const t of both){
        const a=t>0?j:j+1,b=t>0?j+1:j
        m.quad('wood',red,ring(a,.82,0),ring(b,.82,0),ring(b,.74,t*.43),ring(a,.74,t*.43))
        const mid=[0,y+1.52,t*.43]
        m.quad('paper',paper,ring(a,.74,t*.43),ring(b,.74,t*.43),mid,mid)
      }
    }
    for(const t of both){
      n.beam([t*.77,y+1.49,0],[t*a,y+1.49,0],.145,.145,gold)
    }
    for(let i=0;i<18;i++){
      const u=i*Math.PI/9
      n.box(.67*Math.cos(u),y+1.52+.67*Math.sin(u),.432,.047,.047,.021,bronze)
    }
  }else if(gong){
    for(let i=-2;i<=2;i++){
      const x=i*.31,h=y+1.1+i*.14
      m.lathe(x,h,0,[[.152,0],[.114,.33],[.036,.43],[.014,.49],[.014,top-h]],bronze,'stone',9)
      n.lathe(x,h+.05,0,[[.149,0],[.149,.028]],gold,'stone',9)
    }
  }else{
    const cloth=kind==='silk'||kind==='banners'
    for(let j=-1;j<=1;j++){
      const x=j*.52,h=1.64-j*.135
      m.box(x,top-h/2-.055,0,.47,h,.027,cloth?silk[j+1]:paper,cloth?'loom':'paper')
      n.box(x,top-h-.05,0,.52,.062,.074,bronze)
      for(let k=0;k<6;k++){
        const b=top-.29-k*.18
        if(cloth){
          for(const t of both)n.beam([x,b,.018],[x+t*.17,b-.14,.018],.021,.029,gold)
        }else n.box(x-.15+k*.06,top-.67,.023,.021,.96-.1*((j+k+3)%4),.016,ink)
      }
    }
  }
}

function cupboard(m,n,y,drawers){
  for(const t of both)m.box(t*.93,y+1.08,0,.11,2.16,.76,oak)
  m.box(0,y+1.08,-.34,1.86,2.16,.045,oak)
  for(let k=0;k<=4;k++){
    const h=y+.14+.48*k
    m.box(0,h,0,1.86,.09,.77,elm)
    if(k===4)continue
    for(let i=-1;i<=1;i++){
      const x=i*.58
      if(drawers){
        m.box(x,h+.24,.04,.55,.36,.68,(k+i)%2?elm:oak)
        n.box(x,h+.28,.389,.186,.102,.02,paper)
        n.box(x,h+.164,.415,.067,.07,.048,gold)
      }else for(let j=0;j<2+(k+i+3)%2;j++){
        const b=h+.108+j*.124
        m.box(x,b,.04,.483,.12,.56,silk[(k+i+4)%4],'loom')
        n.box(x,b,.324,.42,.073,.018,paper,'paper')
        n.box(x+.11,b,.039,.032,.122,.59,elm)
      }
    }
  }
}

function bench(m,n,y,kind){
  const h=table(m,0,y,0,1.66,.86)
  if(kind==='tea')return teaService(n,0,h,0)
  if(kind==='lotus'){
    porcelain(n,0,h,0,.18,.62,jade)
    branch(n,0,h+.58,0,.65,23)
  }else if(kind==='incense'||kind==='bowls'||kind==='censer'){
    for(let i=-1;i<=1;i++){
      const x=i*.51
      if(kind==='incense')porcelain(n,x,h,0,.17,.26+.09*i,silk[i+2])
      else{
        m.lathe(x,h,0,[[.115,0],[.081,.083],[.21,.16],[.21,.31],[.188,.32],[.178,.27],[0,.16]],
          kind==='censer'?bronze:jade,'stone',12)
        if(kind==='censer'&&!i)for(let k=-2;k<=2;k++)
          n.beam([x,h+.21,0],[x+k*.056,h+.86,0],.019,.019,red)
      }
    }
  }else if(kind==='bolts'||kind==='scrolls'||kind==='sewing'){
    for(let j=0;j<5;j++){
      const x=(j-2)*.27
      if(kind==='sewing'){
        n.lathe(x,h,0,[[.11,0],[.11,.04],[.064,.04],[.064,.38],[.11,.38],[.11,.42],[0,.42]],elm,'wood',9)
        n.lathe(x,h+.04,0,[[.094,0],[.094,.34]],silk[j%4],'loom',12)
      }else{
        const roll=(i,z)=>[x+.114*Math.cos(i*Math.PI/5),h+.115+.114*Math.sin(i*Math.PI/5),z]
        for(let i=0;i<10;i++){
          m.quad('loom',kind==='bolts'?silk[j%4]:paper,roll(i,-.36),roll(i+1,-.36),roll(i+1,.36),roll(i,.36))
          for(const t of both){
            const centre=[x,h+.115,t*.36]
            n.quad('paper',paper,roll(t*i,t*.36),roll(t*(i+1),t*.36),centre,centre)
          }
        }
        n.beam([x,h+.12,.36],[x,h+.12,.419],.082,.082,bronze,'wood',true)
      }
    }
  }else if(kind==='press'||kind==='block'){
    m.box(0,h+.083,0,1.28,.16,.68,ink)
    for(let j=-6;j<=6;j++)for(let k=-3;k<=3;k++)
      n.box(j*.085,h+.174,k*.078,.051,.026,(k+j)%3?.044:.016,elm)
    if(kind==='press'){
      for(const t of both)m.box(t*.72,h+.67,0,.09,1.33,.14,oak)
      m.box(0,h+1.26,0,1.55,.17,.16,oak)
      m.box(0,h+.814,0,.126,.81,.126,red)
      m.box(0,h+.4,0,1.23,.16,.69,elm)
      n.beam([-.51,h+1.07,.09],[.51,h+1.07,-.09],.069,.068,bronze)
    }
  }else if(kind==='case'){
    for(const t of both){
      m.box(t*.38,h+.22,0,.72,.44,.59,blue,'loom')
      n.box(t*.38,h+.23,.299,.73,.035,.016,gold)
      n.box(t*.38,h+.24,.314,.089,.114,.028,bronze)
    }
  }else{
    const tally=kind==='tally'
    if(kind==='lectern')m.box(0,h+.063,0,1.52,.126,.71,red)
    const base=h+(kind==='lectern'?.127:0)
    for(let j=0;j<8;j++){
      const x=(j-3.5)*.156,lo=base+(j%2?.09:0),hi=base+(j%2?0:.09)
      m.beam([x-.078,lo+.013,0],[x+.078,hi+.013,0],.59,.026,tally?elm:paper)
      for(let k=-2;k<=2;k++)n.box(x,base+.078,k*.091,.078,.016,.02,ink)
    }
  }
}

export function furnish({m,n,block},l){
  for(const [i,y] of l.deck.entries()){
    const {kind,x,z}=courtDisplay(l,i)
    const side=l.transverse?2:1
    m.face(side,x,z)
    n.face(side,x,z)
    let w=1.68,d=.89,h=1.28
    if(kind==='wheel'){
      wheel(m,n,y)
      w=d=2.73;h=2.97
    }else if(['drum','bell','chimes','silk','banners','broadsides','map'].includes(kind)){
      hanging(m,n,y,kind)
      w=kind==='bell'?3.09:kind==='drum'?2.34:1.86
      d=kind==='bell'?2.59:.94
      h=kind==='bell'?3.64:2.64
    }else if(kind==='library'||kind==='drawers'){
      cupboard(m,n,y,kind==='drawers')
      w=2;h=2.12
    }else if(kind==='stele'||kind==='stone'){
      m.box(0,y+.14,0,1.7,.28,.94,ash,'stone')
      m.box(0,y+1.33,0,1.28,2.1,.39,ink,'stone')
      m.box(0,y+2.38,0,1.47,.16,.54,ash,'stone')
      n.box(0,y+1.31,.204,.96,1.57,.017,paper,'paper')
      for(let j=-3;j<=3;j++)n.box(j*.115,y+1.33,.217,.034,1.28-.076*(j+3),.012,ink)
      h=2.46
    }else if(kind==='vat'||kind==='basin'){
      const r=kind==='vat'?.95:.51
      m.lathe(0,y,0,[[.72*r,0],[.72*r,.28],[r,.58],[r,.8],[r-.075,.8],[r-.075,.66],[0,.66]],
        kind==='vat'?elm:ash,'stone',16)
      n.lathe(0,y+.68,0,[[r-.081,0],[0,0]],jade,'glaze',16)
      if(kind==='vat')for(const s of both){
        n.box(s*.49,y+.83,0,.056,.069,1.53,oak)
        n.box(0,y+.83,s*.73,1,.069,.056,oak)
      }
      w=d=2*r;h=.87
    }else{
      bench(m,n,y,kind)
      if(kind==='press')h=2.11
      if(kind==='lotus'||kind==='censer')h=1.72
    }
    block(x,z,side===1?d:w,side===1?w:d,y+h,y)
    m.face(0);n.face(0)
  }
  if(l.transverse&&l.w>=11){
    const x=l.w*.28,z=l.d/2-.86
    const work={east:['bolts','sewing'],drum:['incense','case'],print:['scrolls','block'],lecture:['tea','case']}
    for(const [i,y] of l.deck.entries()){
      m.face(2,x,z)
      n.face(2,x,z)
      bench(m,n,y,work[l.key][i])
      block(x,z,1.66,.87,y+1.24,y)
    }
  }
  // The long bays tell a sequence across the room, leaving the middle
  // and the stair circuit open. No extra street pitches or new residents.
  const other={silk:'sewing',air:'broadsides',incense:'incense',veil:'sewing',paper:'press',
    rubbing:'block',wash:'censer',shade:'scrolls',receipt:'case'}
  const kind=other[l.key]
  if(!kind)return
  const x=l.w/2-.91
  for(const out of [m,n])out.face(3,x,0)
  if(kind==='broadsides')hanging(m,n,.16,kind)
  else bench(m,n,.16,kind)
  block(x,0,.92,1.88,kind==='broadsides'?2.82:kind==='press'?2.29:1.81,.16)
}
