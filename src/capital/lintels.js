import {facing} from './bearing.js'
import {meshWriter} from '../architecture/mesh.js'
import {hanging} from '../architecture/shops.js'
import {addressKey} from './trades.js'
import {wares} from './wares.js'

const {sin,cos,PI}=Math
const ink=0x45251d,elm=0x995931,metal=0xd29e58,flax=0xe6c58b
const colours=[0x993329,0x43756b,0x445362,0x974156,0x996936,0x65352a]
const stock={
  wine:[0,'gourd'],luggage:[0,'lantern'],tea:[1,'lantern'],medicine:[1,'herbs'],
  ink:[2,'brush'],scroll:[2,'scroll'],silk:[3,'silk'],pots:[2,'chime'],
  bamboo:[4,'basket'],cargo:[4,'basket'],grain:[4,'basket'],
  bread:[5,'reed'],soup:[5,'reed'],fruit:[5,'basket']
}
export const frames=['飞檐','叠涩','卷轴','垂锦','叉手','挑梁']
const variants=[[0,5],[1,4],[2,1],[3,2],[4,5],[5,3]]
const cache=new WeakMap()
export function lintelPlan(lot){
  if(cache.has(lot))return cache.get(lot)
  const [family,sample]=stock[wares[lot.trade][2]],key=addressKey(lot.x,lot.z)
  const id=variants[family][(key>>>15)%3===0?1:0]
  const side=lot.stand?-lot.stand.sign:(key&1?1:-1)
  // Coordinates relative to the shop wall, with a canonical 10 m front.
  const y=(lot.type===8||lot.type===9||lot.type===17||lot.type===22?3.56:3.34)+.16
  const tone=(key>>>21)&7
  const scale=Math.min((lot.trade.length===3?.91:.78)+.009*tone,lot.type===16?.68:lot.type===23?.797:lot.type===9?.815:lot.type===17?.87:lot.type===7?.91:1)
  const tea=lot.house==='tea'
  const plan={id,sample,side,y:tea?3.18:y,tone,scale,reach:tea?3.63:projection}
  cache.set(lot,plan)
  return plan
}

// Keep the sign and suspended sample in the same local frame for both
// travel and rendering. Outer bounds include the cap timbers and ties.
export const projection=2.04
export const sampleOffset=.276
export function shopVolumes(lot){
  const plan=lintelPlan(lot)
  if(plan.volumes)return plan.volumes
  const {x,z,side,w,d,axis}=lot,[c,s]=facing(lot),swap=side%2
  const along=swap?d:w,out=(swap?w:d)+plan.reach
  function volume(u,a,b,min,h){
    return {x:x+c*u+s*out,z:z-s*u+c*out,w:swap?b:a,d:swap?a:b,axis,min:plan.y+min,h:plan.y+h}
  }
  plan.volumes=[
    volume(0,[2.05,1.99,1.99,2.05,1.94,2.06][plan.id]*plan.scale,.395,-.54,[1.08,.51,.54,.98,1.06,.53][plan.id]),
    volume(plan.side*along*2*sampleOffset,along*.171,.33,-1.21,-.077)
  ]
  return plan.volumes
}

// One physical sign sits just beyond the cloth edge. The original font
// atlas stays shared with the flags and central shops.
export function lettering(m,art,trade,split){
  const [,style]=wares[trade]
  if(!split)m.panel('plaque',0,0,.206,2.39,.657,0xffffff,art.label(trade,style))
  else{
    const w=trade.length===2?.83:.778
    if(trade.length===2)for(const s of [-1,1]){
      m.box(s*.886,0,.218,.025,.663,.03,metal)
      for(let k=0;k<4;k++){
        const a=k*PI/2,b=a+PI/2
        m.beam([s*1.047+.113*cos(a),.195*sin(a),.221],
          [s*1.047+.113*cos(b),.195*sin(b),.221],.024,.024,metal)
      }
    }
    for(const [i,ch] of [...trade].reverse().entries())
      m.panel('plaque',(i-(trade.length-1)*.5)*w,0,.206,w-.02,.658,0xffffff,art.label(ch,style))
  }
}

export function lintel(art,id){
  const m=meshWriter(art),lacquer=colours[id]
  const bar=(x,y,u,v,d=.058,c=elm,z=.155)=>m.beam([x,y,z],[u,v,z],d,d,c,'wood',true)
  m.box(0,0,.09,2.615,.838,.225,ink)
  for(const s of [-1,1]){
    m.box(0,s*.371,.217,2.55,.068,.063,lacquer)
    m.box(0,s*.34,.254,2.48,.018,.025,metal)
    m.box(s*1.236,0,.221,.066,.764,.07,metal)
    m.box(s*1.316,0,.148,.112,.93,.21,lacquer)
    // Tenoned arms connect the projecting frame back into the canopy.
    m.box(s*1.11,-.144,-.148,.143,.147,.474,ink)
    m.beam([s*1.3,-.26,.062],[s*1.82,-.15,-.088],.14,.099,elm)
    for(const k of [-1,1])m.box(s*1.307,k*.35,.262,.047,.046,.032,flax)
    if(id===0){
      m.box(s*1.37,.442,.121,.49,.13,.34,lacquer)
      m.box(s*1.37,.56,.118,.79,.11,.4,elm)
      for(let j=0;j<3;j++)bar(s*(1.31+.138*j),.43,s*(1.51+.134*j),.62,.06,metal)
    }else if(id===1){
      for(let j=0;j<3;j++)m.box(s*(1.37+j*.145),.33-j*.115,.105,.41,.147,.217,j===1?metal:lacquer)
      bar(s*1.37,-.34,s*1.84,.094,.093,lacquer)
      bar(s*1.37,-.19,s*1.69,.098,.036,metal)
    }else if(id===2){
      m.lathe(s*1.388,0,.137,[[.061,-.496],[.119,-.47],[.119,.47],[.061,.496]],elm,'wood',12)
      for(const t of [-1,1])m.lathe(s*1.388,t*.484,.137,[[.086,-.047],[.105,.008],[.078,.048]],metal)
      for(const j of [0,1,2])bar(s*(1.47+.15*j),.26,s*(1.64+.15*j),-.048,.047,lacquer)
    }else if(id===3){
      for(let j=0;j<6;j++){
        const a=j*PI/6,b=a+PI/6
        bar(s*(1.36+.44*sin(a)),.39*cos(a),s*(1.36+.44*sin(b)),.39*cos(b),.073,metal)
        bar(s*1.36,0,s*(1.36+.44*sin(a)),.39*cos(a),.033,lacquer)
      }
    }else if(id===4){
      bar(0,.97,s*1.87,.243,.138,elm)
      bar(0,.8,s*1.64,.22,.047,metal)
      bar(s*.49,.422,s*.061,.868,.091,ink)
      m.box(s*1.514,.187,.094,.52,.115,.285,ink)
    }else{
      bar(s*1.33,-.34,s*1.91,.433,.134,lacquer)
      bar(s*1.33,-.112,s*1.762,.431,.055,metal)
      m.box(s*1.92,.433,.134,.262,.178,.32,elm)
    }
  }
  if(id===0||id===3){
    const tip=x=>.595+(id===0?.24:.13)*(x/2)**4
    for(let i=-8;i<8;i++){
      const a=i/4,b=a+.25
      bar(a,tip(a),b,tip(b),.128,lacquer,.139)
      bar(a,tip(a)-.06,b,tip(b)-.06,.03,metal,.22)
      m.quad('tiles',0x667574,[a,tip(a)+.04,.32],[b,tip(b)+.04,.32],[b,tip(b)+.193,-.21],[a,tip(a)+.193,-.21])
      m.beam([a,tip(a)+.04,.32],[a,tip(a)+.203,-.216],.044,.06,0x73817a,'tiles',true)
    }
    m.box(0,.476,.057,2.72,.164,.25,ink)
  }else if(id===4)m.box(0,.696,.11,.113,.626,.157,elm)
  else m.box(0,.44,.109,id===2?2.76:3.94,.116,.255,lacquer)
  return m.finish('檐招·'+frames[id])
}

// Display one trade sample over the unobstructed counter. Keep the centre
// of the doorway open for the player and the opposite bay free for stalls.
export function tradeSample(art,kind){
  const m=meshWriter(art)
  m.box(0,-.173,-.064,1.69,.095,.123,elm)
  for(const s of [-1,1])m.box(.72*s,-.167,-.146,.101,.156,.347,ink)
  if(kind==='silk'||kind==='reed'||kind==='scroll'){
    for(let i=-1;i<=1;i++){
      const x=i*.511,h=.733+.13*cos(i*2.367+.2)
      if(kind==='silk')hanging(m,x,-.21,-.05,.481,h,i+1,.04,true)
      else{
        const scroll=kind==='scroll'
        m.panel(scroll?'scroll':'reed',x,-.21-h/2,-.039,.466,h,scroll?0xffefd8:0xdabb80,
          scroll?[.03,.007+(i+1)/3,.97,(i+2)/3-.007]:[0,0,1,1])
        // From inside the shop the customer sees the sized paper backing,
        // not a mirrored painting. Wrap its two edges up to the front face.
        const l=x-.233,r=x+.233,top=-.21,bottom=top-h,z=scroll?-.044:-.05
        const layer=scroll?'fibrePaper':'reed',back=scroll?[0xcdad7a,0xe0c59b,0xd6b786][i+1]:0xb2905c
        m.quad(layer,back,[r,bottom,z],[l,bottom,z],[l,top,z],[r,top,z],[0,0,1,1])
        for(const side of [-1,1]){
          const u=x+side*.233,a=side>0?-.039:z,b=side>0?z:-.039
          m.quad(layer,back,[u,bottom,a],[u,bottom,b],[u,top,b],[u,top,a],[0,0,.02,1])
        }
        m.box(x,-.21-h,-.05,.5,.054,.063,ink)
        if(!scroll)for(const s of [-1,1])m.box(x+s*.135,-.21-h/2,-.02,.017,h,.014,ink)
      }
    }
  }else if(kind==='herbs'||kind==='brush'){
    const brush=kind==='brush'
    for(let i=-3;i<=3;i++){
      const x=.218*i,h=.54+.16*sin(i*4.372)
      m.box(x,-.21-h/2,-.074,brush?.053:.018,h,.036,brush?elm:flax)
      if(brush){
        m.lathe(x,-.21-h,-.074,[[0,-.265],[.069,-.18],[.065,-.043],[.045,0]],i%2?0xceab7f:ink)
        m.box(x,-.2-h,-.074,.086,.087,.086,metal)
      }else{
        for(let j=-2;j<=2;j++){
          const z=-.052+.042*sin(i+j*3)
          m.beam([x,-.16-h,z],[x+.037*j,-.447-h+.036*cos(j*3),z+.055],.04,.054,j%2?0x798246:0xb5884b,'wood',true)
        }
        m.box(x,-.24-h,-.04,.115,.039,.114,flax)
      }
    }
  }else{
    for(let i=-1;i<=1;i++){
      const x=.503*i,y=-1.087+.16*Math.abs(i),z=-.038
      m.box(x,(y-.202)/2,z,.025,-y-.202,.026,flax)
      if(kind==='basket'){
        m.lathe(x,y,z,[[.096,0],[.18,.077],[.224,.279],[.22,.306],[.2,.306],[.154,.059]],0xd3a65d,'reed',14)
        for(const t of [.079,.259])m.lathe(x,y+t,z,[[t<.1?.19:.226,0],[t<.1?.194:.23,.027]],ink,'wood',14)
        for(const s of [-1,1])m.beam([x,y+.51,z],[x+s*.209,y+.292,z],.027,.026,elm)
      }else if(kind==='gourd'){
        m.lathe(x,y,z,[[0,0],[.12,.048],[.169,.174],[.082,.319],[.113,.42],[.039,.543],[.044,.615]],0xc98234,'wood',14)
        m.lathe(x,y+.299,z,[[.103,0],[.09,.055]],0xb0321e)
      }else if(kind==='chime'){
        m.lathe(x,y+.27,z,[[.145,0],[.113,.07],[.103,.211],[0,.271]],i?0x93b8b3:0xf0e0b7,'glaze',16)
        m.box(x,y+.088,z,.083,.17,.021,0xc25333)
      }else{
        m.lathe(x,y,z,[[.104,0],[.193,.077],[.212,.3],[.182,.397],[.091,.466]],i?0xebb05b:0xc54a28,'lantern',12)
        for(const t of [.02,.461])m.box(x,y+t,z,.228,.048,.205,ink)
      }
    }
  }
  return m.finish('悬样·'+kind)
}

export function lintelKits(art,batch){
  const heads=frames.map((_,id)=>batch(lintel(art,id),128,true))
  const samples=new Map(Object.values(stock).map(([,kind])=>[kind,null]))
  for(const kind of samples.keys())samples.set(kind,batch(tradeSample(art,kind),64,true))
  return {heads,samples}
}
