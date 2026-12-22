import {innSupports} from './courtArcade.js'
import {parcel,food} from '../architecture/autumnFair.js'
import {meshWriter} from '../architecture/mesh.js'
import {loadingRamp} from './teaCourt.js'
import {datum} from './relief.js'
import {marketZ,innDelivery,courtDelivery,inCourt} from './stoneMarketPlan.js'

const dark=0x412b24,elm=0x795039,reed=0xb38a51,gold=0xd9ae6e
const teal=0x415e58,clay=0x914535,slate=0x555655
const {cos,sin,PI}=Math

export function paperLamp(m,x,y,z,k){
  m.box(x,y-.135*k,z,.026,.28*k,.026,dark)
  const base=y-.96*k,r=.182*k
  m.lathe(x,base,z,[[r*.82,0],[r,.079*k],[r,.61*k],[r*.82,.708*k]],0xffedcb,'mulberry',12)
  for(const h of [0,.7])m.lathe(x,base+h*k,z,[[r*.9,-.04],[r*.91,.026],[0,.027]],dark,'wood',12)
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3
    m.box(x+r*Math.sin(a),base+.35*k,z+r*Math.cos(a),.012,.644*k,.012,reed)
  }
  m.lathe(x,base,z,[[.03,-.22],[.012,-.07],[.048,-.046],[0,-.02]],clay)
}

// A projecting gallery rests on cantilevered beams, leaving the shop sign
// below it and the existing inner balcony as the rear of the walkway.
function gallery(m,lot,block){
  const wine=lot.trade==='酒肆',s=lot.side===0?1:-1
  const inn=lot.house==='inn'
  const front=inn?5.02:wine?5.12:5.69,z=marketZ-s*front,y=datum(lot.x,lot.z)
  const depth=Math.abs(lot.z-marketZ)-lot.d-front-.74
  const w=lot.w-(inn?.72:.44),bays=inn?3:wine?5:4,span=2*w/bays
  const floor=y+(inn?4.47:wine?5.02:4.93),eave=floor+(inn?2.26:wine?2.38:2.22)
  m.face(lot.side,lot.x,z)
  if(inn)innSupports(m,lot,block,w,z,depth,floor,y)
  for(let j=0;j<5;j++)m.box(0,floor-.064,-depth*(j+.5)/5,2*w+.26,.128,depth/5-.007,elm)
  for(let j=0;j<=bays;j++){
    const x=j*span-w
    m.box(x,floor-.183,-depth/2,.154,.208,depth+.56,dark)
    m.box(x,floor-.18,.253,.19,.21,.073,reed)
    m.box(x,(floor+eave)/2,0,.133,eave-floor,.133,wine?clay:elm)
    m.box(x,floor+.105,0,.184,.218,.184,dark)
    m.beam([x,eave-.51,0],[x,eave+.035,.49],.091,.092,elm)
    m.beam([x,eave-.51,0],[x+(j===bays?-1:1)*.42,eave-.114,0],.085,.094,elm)
    if(j===bays)break
    for(let k=1;k<8;k++){
      const u=x+k*span/8
      m.box(u,floor+.44,0,.044,.619,.052,elm)
      if(k%2)m.box(u,floor+.529,0,.076,.094,.068,reed)
    }
    if(wine&&(j===0||j===bays-1)){
      const u=x+span/2
      m.beam([u,eave,.14],[u,eave,.712],.079,.072,elm)
      paperLamp(m,u,eave,.675,.81)
    }
    if(wine||j===0||j===bays-1){
      // Scalloped, double-bound valance cut from the brocade atlas.
      for(let k=0;k<12;k++){
        const edge=u=>[x+u*span,eave-.205-.15*sin(u*PI),.513+.033*cos(6*u*PI)]
        const a=k/12,b=(k+1)/12
        m.quad('loom',wine?teal:clay,edge(a),edge(b),[x+b*span,eave,.52],[x+a*span,eave,.52],
          [.502+.22*a,0,.502+.22*b,.41])
        m.beam(edge(a),edge(b),.022,.026,gold)
      }
    }
  }
  for(const h of [.153,.695,.813])m.box(0,floor+h,0,2*w,.073,.093,dark)
  for(const t of [-1,1]){
    for(const h of [.153,.813])m.box(t*w,floor+h,-depth/2,.085,.071,depth,elm)
    for(let k=1;k<6;k++)m.box(t*w,floor+.48,-depth*k/6,.051,.64,.042,dark)
    m.beam([t*w,floor-.21,0],[t*w,floor-1.04,-depth],.155,.139,elm)
  }
  m.box(0,eave-.088,0,2*w+.26,.21,.19,dark)
  m.panel('beamPaint',0,eave-.094,.097,2*w,.158,0x95aba2,[0,0,bays,.78])
  const back=-depth-(inn?1.68:.57),lip=.55,run=lip-back,half=w+.32
  const at=(x,t)=>[x,eave+.115+.42*t*t+.18*(x/half)**6,lip-run*t]
  // A separate plank soffit faces the street below the single-sided tiles.
  // Keep the same pitch breaks at the fascia, soffit and verge boards.
  const underside=(x,t)=>{
    const [u,v,r]=at(x,t)
    return [u,v-.086,r]
  }
  const n=Math.ceil(2*half/.29)
  for(let j=0;j<n;j++){
    const l=(2*j/n-1)*half,r=(2*(j+1)/n-1)*half
    for(let k=0;k<3;k++){
      const a=k/3,b=(k+1)/3
      m.quad('tiles',slate,at(l,a),at(r,a),at(r,b),at(l,b),[0,a,.165,b])
      m.quad('wood',0x916041,underside(l,a),underside(l,b),underside(r,b),underside(r,a),[0,0,1.13,.29])
      m.beam(at(l,a),at(l,b),.052,.064,0x777871,'stone')
      if(j%3===0)m.beam(underside(l,a),underside(l,b),.082,.096,elm)
      if(j===0||j===n-1){
        const edge=j===0?l:r
        m.beam(at(edge,a),at(edge,b),.119,.196,dark,'wood',true)
      }
    }
    m.beam(at(l,0),at(r,0),.128,.122,dark)
  }
  block(lot.x,z-s*depth/2,w+.14,depth/2+.14,floor-y,floor-y-.32,y)
  block(lot.x,z+s*(back+lip)/2,half,run/2,eave-y+.42,eave-y-.25,y)
  block(lot.x,z,w,.074,floor-y+.86,floor-y,y)
  for(const t of [-1,1])block(lot.x+t*w,z-s*depth/2,.06,depth/2,floor-y+.86,floor-y,y)
}

function wheel(m,y,z){
  const pt=a=>[.193+.438*cos(a),y+.46+.438*sin(a),z]
  for(let j=0;j<24;j++){
    const a=j*PI/12,b=(j+1)*PI/12
    m.beam(pt(a),pt(b),.07,.052,dark)
    if(j%2===0)m.beam([.193,y+.46,z],pt(a),.038,.04,reed)
  }
  m.box(.193,y+.46,z,.146,.148,.123,elm)
}

// Two shafts rest on a trestle. The pair of spoked wheels straddles the
// crate floor. A slatted chest and a cargo cart share the same underframe.
function cart(m,y,covered){
  for(const s of [-1,1]){
    wheel(m,y,s*.462)
    m.box(-.023,y+.558,s*.276,2.57,.115,.084,elm)
    m.box(-.595,y+.24,s*.276,.083,.538,.092,dark)
    m.box(-1.232,y+.56,s*.276,.19,.088,.106,reed)
    for(const x of [-.56,.96])m.box(x,y+.812,s*.371,.065,.47,.062,dark)
    for(let i=0;i<3;i++)m.box(.2,y+.719+i*.105,s*.394,1.624,.09,.048,elm)
    m.box(s*.76+.2,y+.827,0,.058,.325,.745,elm)
  }
  m.box(.193,y+.465,0,.094,.09,1.098,elm)
  m.box(.2,y+.639,0,1.593,.075,.748,elm)
  if(!covered){
    for(let i=0;i<2;i++){
      const x=-.149+i*.69
      parcel(m,x,y+.687,0,.634,.445,i?teal:reed)
      parcel(m,x,y+1.189,0,.536,i?.184:.326,i?clay:elm)
    }
    return
  }
  for(const s of [-1,1]){
    m.box(.2+s*.687,y+1.283,0,.064,1.22,.722,elm)
    m.panel('paper',.2,y+1.34,s*.325,1.32,.76,0xbda982,[0,.502,1,.748])
    for(let j=-6;j<=6;j++)m.box(.2+j*.104,y+1.38,s*.348,.033,.83,.039,dark)
    for(const h of [1.06,1.54,1.78])m.box(.2,y+h,s*.35,1.37,.048,.053,elm)
    for(let j=-8;j<=8;j++)m.beam([.2+j*.092,y+2.052,0],[.2+j*.092,y+1.79,s*.481],.087,.065,slate,'wood',true)
  }
  m.box(.2,y+2.055,0,1.65,.091,.09,dark)
}

// A sheltered receiving bay at the east jamb of the north inn. The
// front is set behind the wheel line and the side lane remains open.
function receivingBay(m,x,z,block){
  const y=datum(x,z)
  m.face(0,x,z)
  for(const s of [-1,1]){
    const u=s*.87
    for(const v of [-.8,.8]){
      const h=v>0?2.39:2.81
      m.box(u,y+h/2,v,.105,h,.105,elm)
      m.box(u,y+.096,v,.192,.22,.186,0x988977,'stone')
      m.beam([u,y+h-.46,v],[u-s*.38,y+h-.08,v],.07,.078,dark)
      block(x+u,z+v,.096,.093,h,0,y)
    }
    m.beam([u,y+2.87,-1],[u,y+2.33,1.04],.101,.09,elm)
    m.box(0,y+(s>0?2.34:2.76),s*.8,2.04,.116,.12,dark)
  }
  // Cut the sagging canopy and valance from the existing woven cloth.
  const cloth=(u,t)=>[u,y+2.42+.53*t-.122*sin(PI*t)-.043*cos(u*PI/2),1.06-2.08*t]
  for(let i=0;i<12;i++){
    const l=(i-6)*.18,r=l+.18
    for(let j=0;j<6;j++){
      const a=j/6,b=(j+1)/6
      m.quad('loom',teal,cloth(l,a),cloth(r,a),cloth(r,b),cloth(l,b),[i/12,a,(i+1)/12,b])
    }
    const fringe=u=>[u,y+2.16-.065*cos(u*PI*2.8),1.07+.025*cos(u*16)]
    m.quad('loom',teal,fringe(l),fringe(r),cloth(r,0),cloth(l,0),[i/12,0,(i+1)/12,.24])
    m.beam(fringe(l),fringe(r),.025,.029,reed)
  }
  block(x,z,1.08,1.06,2.96,2.09,y)
  // Slatted back, low pallet, tied packages and a coopered carrying tub.
  for(let i=-5;i<=5;i++)m.box(i*.148,y+1.04,-.8,.128,2.06,.056,i%2?elm:dark)
  for(const h of [.39,1.84])m.box(0,y+h,-.73,1.74,.098,.087,reed)
  block(x,z-.8,.83,.081,2.07,0,y)
  for(const u of [-.61,.61])m.box(u,y+.061,0,.135,.14,1.23,dark)
  for(let i=-2;i<=2;i++)m.box(0,y+.167,i*.238,1.57,.078,.229,elm)
  for(const [u,v,w,h,c] of [[-.41,0,.68,.51,reed],[.32,-.21,.621,.44,clay]])
    parcel(m,u,y+.238,v,w,h,c)
  parcel(m,-.396,y+.814,-.04,.596,.38,teal)
  parcel(m,-.421,y+1.26,-.06,.498,.249,reed)
  m.lathe(.4,y+.207,.332,[[.208,0],[.232,.471],[.203,.471],[.18,.08],[0,.08]],reed,'reed',12)
  for(const h of [.28,.61])m.lathe(.4,y+h,.332,[[.235,0],[.235,.034]],dark,'wood',12)
  block(x-.4,z,.388,.59,1.57,0,y)
  block(x+.39,z,.39,.59,.74,0,y)
}

function stock(m,y,kind){
  m.box(0,y+.045,0,2.18,.045,.88,0xae8656,'reed')
  for(let j=-1;j<=1;j++){
    const x=j*.714,h=j===0?.45:j===1?.243:.14
    const tint=kind==='herbs'?0x927553:reed
    m.lathe(x,y+.065,0,[[.238,0],[.327,h],[0,h]],tint,'reed',12)
    for(const v of [.23,.88]){
      const r=.238+.089*v
      m.lathe(x,y+.065+h*v,0,[[r+.006,0],[r+.012,.026]],v>.5?gold:dark,'wood',12)
    }
    if(kind==='cakes'){
      for(let k=0;k<2-j;k++){
        m.lathe(x,y+.065+h+.114*k,0,[[.317,0],[.326,.099],[.333,.114],[0,.114]],reed,'reed',12)
      }
      for(let k=0;k<7;k++){
        const a=k*PI/3,r=k?.17:0
        m.lathe(x+r*cos(a),y+.065+h+.114*(2-j),r*sin(a),[[.057,0],[.077,.048],[.052,.088],[0,.097]],0xffe1af,'glaze',7)
      }
    }else if(kind==='fruit'){
      const fills=[[0x8f4033,0xc27835],[0x98954b,0xcfab54],[0xb85126,0xdf872e]]
      food(m,x,y+.066+h,0,.329,fills[1+j],'fruit')
    }else{
      for(let k=0;k<14;k++){
        const a=k*2.4,r=.055*Math.sqrt(k)
        m.lathe(x+r*cos(a),y+.064+h,r*sin(a),[[.047,0],[.053,.28+.08*(k%3)],[0,.288+.08*(k%3)]],k%2?gold:reed,'reed',6)
      }
    }
  }
}

export function marketBays(root,art,doors,block,street,beginBay){
  const high=meshWriter(art)
  for(const lot of doors){
    beginBay(lot)
    const {trade,stand,side,w}=lot
    if(!stand)continue
    if(lot.house==='inn'||((trade==='酒肆'||trade==='湯餅'||trade==='客店')&&[8,9,17,22].includes(lot.type)&&lot.x< -456))
      gallery(high,lot,block)
    // Put the load in the bay opposite the business counter. Its centre
    // stays clear of the customer standing behind it and the through walk.
    const s=side===0?1:-1,delivery=innDelivery(lot)??courtDelivery(lot)
    // Break up the kerb line opposite the recessed tea shop. Keep the
    // baskets short of the counter visitor and outside the walking lane.
    const setback=trade==='蒸餅'&&lot.x< -510?6.17:trade==='花果'&&lot.x> -510?5.73:5.56
    const x=delivery?.x??lot.x-s*stand.sign*w*.55,z=delivery?.z??marketZ-s*setback
    const y=datum(x,z)
    street.face(side,x,z)
    if(trade==='客店'&&lot.x< -456){
      const covered=!delivery&&(lot.type===16||lot.type===9)
      cart(street,y,covered)
      if(inCourt(lot)){
        loadingRamp(street,x,z,block)
        // Lay a pickup board across the shafts, level with the porter's hands.
        street.box(-1.176,y+.661,0,.342,.079,.674,elm)
        block(x-1.176,z,.171,.337,.701,.63,y)
        receivingBay(street,lot.x+lot.w-.11,marketZ-7.29,block)
      }
      block(x-s*.14,z,1.213,.53,.63,0,y)
      block(x+s*.2,z,.822,.471,covered?2.11:1.55,.63,y)
    }else if(['fruit','cakes','herbs'].includes(stand.kind)&&trade!=='湯餅'){
      stock(street,y,stand.kind)
      block(x,z,1.09,.44,.86,0,y)
    }
  }
  root.add(high.finish('青石市·挑廊'))
}
