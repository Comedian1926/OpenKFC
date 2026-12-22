import {table,teaService} from '../architecture/shops.js'
import {waterGateGoods} from './waterGateWardGoods.js'
import {roomX} from './bridgeBackstreetVisits.js'

const oak=0x503327,elm=0x956442,hemp=0xcc9b59,ink=0x332c27,iron=0x635e54
const white=0xe5d8bb,red=0xa34430,jade=0x4a7263,both=[-1,1]
const shared={seats:'bench',bed:'bed',slips:'slips',lantern:'lamps',jars:'jars',
  hooks:'hooks',clogs:'shoes',hearth:'pot',quilt:'cloth',wick:'straw'}

function catchTray(n,x,y,z){
  // A crease at the gills and a forked tail break up the glint of each
  // silver side. All fish stay on a board or on the drying frame.
  const stations=[[-.53,0],[-.37,.09],[-.08,.12],[.32,.034],[.49,.12]]
  for(const s of both)for(let j=0;j<4;j++){
    const p=(k,t)=>[x+stations[k][0],y+(t?.024:.09),z+s*t*stations[k][1]]
    const a=p(j,0),b=p(j,1),c=p(j+1,1),d=p(j+1,0)
    n.quad('glaze',s>0?0xbcc5ba:0x647876,...(s>0?[a,b,c,d]:[d,c,b,a]))
  }
  n.box(x-.35,y+.088,z,.034,.014,.034,ink)
}

function fitting(m,n,block,kind,x,y){
  const stop=(w,d,h)=>block(x,0,w,d,y+h,y)
  if(['tub','trap','hoop','urn','salt','grind','tray'].includes(kind)){
    const profile={
      tub:[[.68,0],[.78,.79],[.72,.79],[.72,.66],[0,.66]],
      trap:[[.42,0],[.6,.62],[.28,1.08],[.35,1.36],[.29,1.36],[.22,1.1]],
      hoop:[[.62,0],[.62,.11],[.56,.11],[.56,0]],
      urn:[[.39,0],[.64,.7],[.33,1.21],[.46,1.25],[.38,1.29],[0,1.16]],
      salt:[[.54,0],[.71,.62],[0,.62]],
      grind:[[.46,0],[.48,.67],[.74,.68],[.74,.94],[0,.94]],
      tray:[[.49,0],[.68,.16],[.61,.19],[0,.08]]
    }[kind]
    const count=kind==='hoop'?7:kind==='tray'?5:1
    for(let j=0;j<count;j++)m.lathe(x,y+j*(kind==='hoop'?.13:.12),0,profile,
      kind==='grind'?0x928a76:kind==='urn'?jade:kind==='trap'?hemp:elm,
      kind==='grind'?'stone':kind==='urn'?'glaze':'wood',14)
    if(kind==='tub'){
      n.lathe(x,y+.68,0,[[.72,0],[0,0]],0x537676,'glaze',14)
      for(const h of [.12,.63])n.lathe(x,y+h,0,[[.69+h*.13,0],[.7+h*.13,.07]],iron,'stone',14)
    }
    if(kind==='trap')for(let j=0;j<8;j++){
      const h=.12*j,r=.43+.29*Math.min(h,1.24-h)
      n.lathe(x,y+h,0,[[r,0],[r,.04]],oak,'wood',12)
    }
    if(kind==='salt')m.lathe(x,y+.62,0,[[.68,0],[.3,.19],[0,.22]],white,'stone',10)
    if(kind==='grind'){
      m.box(x,y+1.03,0,1.46,.13,.12,elm)
      m.box(x+.64,y+1.21,0,.11,.42,.11,oak)
    }
    return stop(1.58,1.58,Math.max(kind==='grind'?1.42:.91,profile.at(-1)[1],profile.at(-2)[1]))
  }
  if(['rack','yoke','rod','stave','bamboo','keys'].includes(kind)){
    const tall=kind==='rod'||kind==='bamboo',h=tall?1.58:2.12
    for(const t of both){
      m.box(x,y+.09,t*1.1,1.25,.18,.23,oak)
      m.box(x,y+h/2,t*1.1,.13,h,.13,elm)
    }
    m.box(x,y+h,0,.17,.16,2.44,oak)
    if(tall||kind==='stave'){
      const count=tall?8:5
      for(let j=0;j<count;j++){
        const z=(j-(count-1)/2)*1.86/count,w=tall?.076:.26
        const top=y+(tall?2.55:1.94)-j*.06
        m.beam([x+.57,y,z],[x-.15,top,z],w,.083,j%2?hemp:elm)
        if(tall)for(let i=1;i<5;i++)n.box(x+.57-.72*i/5,y+(top-y)*i/5,z,.102,.047,.1,oak)
      }
    }else if(kind==='yoke'){
      for(const t of both){
        m.beam([x,y+h,0],[x,y+h-.24,t*1.36],.11,.12,hemp)
        for(const s of both)n.beam([x,y+h-.24,t*1.27],[x+s*.44,y+.59,t*.94],.041,.042,hemp)
        m.lathe(x,y+.13,t*.94,[[.35,0],[.49,.46],[.45,.46],[0,.26]],elm,'wood',10)
      }
    }else for(let j=-2;j<=2;j++){
      const z=j*.39
      n.box(x,y+1.86,z,.032,.49,.03,hemp)
      if(kind==='rack'){
        m.beam([x,y+1.65,z],[x-.24,y+.59,z],.22,.13,j%2?0x965439:0xae8150)
        n.box(x-.24,y+.56,z,.1,.18,.25,hemp)
      }else{
        m.box(x,y+1.44,z,.09,.41,.24,j%2?red:hemp)
        n.box(x,y+1.19,z,.13,.16,.1,iron)
      }
    }
    return stop(1.42,3,tall?2.58:h+.09)
  }
  const top=table(m,x,y,0,1.56,2.16)
  if(kind==='tea'){
    teaService(n,x,top,0)
    for(const t of both)m.box(x,top+.04,t*.82,.62,.08,.36,jade,'glaze')
  }else if(kind==='fish'){
    m.box(x,top+.045,0,1.36,.09,1.96,elm)
    for(let j=-2;j<=2;j++)catchTray(n,x,top+.09,j*.36)
  }else if(kind==='music'){
    m.box(x,top+.09,0,.54,.18,1.83,ink)
    for(const t of both)m.box(x,top+.19,t*.72,.53,.07,.08,hemp)
    for(let j=-3;j<=3;j++)n.box(x+j*.066,top+.23,0,.012,.012,1.61,white)
  }else if(kind==='go'){
    m.box(x,top+.068,0,1.24,.136,1.24,hemp)
    for(let i=-9;i<=9;i++){
      n.box(x+.062*i,top+.138,0,.007,.004,1.12,ink)
      n.box(x,top+.138,.062*i,1.12,.004,.007,ink)
      n.lathe(x+.062*(i*7%9),top+.14,.062*i,[[.028,0],[0,.025]],i%2?ink:white,'stone',6)
    }
  }else if(kind==='blade'||kind==='float'||kind==='whisk'){
    for(let i=-2;i<=2;i++){
      const z=i*.35
      m.box(x-.28,top+.06,z,.64,.11,.074,oak)
      if(kind==='whisk')for(let j=-3;j<=3;j++)n.beam([x,top+.06,z],[x+.53,top+.13,z+j*.044],.033,.032,hemp)
      else if(kind==='blade')m.box(x+.29,top+.06,z,.64,.046,.22,0x96968c,'stone')
      else n.box(x+.11,top+.07,z,.28,.17,.17,i%2?red:white)
    }
  }else if(['leaf','bait','cake'].includes(kind)){
    for(const t of both){
      m.lathe(x,top,t*.51,[[.34,0],[.47,.12],[0,.09]],elm,'wood',10)
      for(let j=-1;j<=1;j++)n.lathe(x+j*.19,top+.11,t*.51,[[.1,0],[.088,.12],[0,.12]],
        kind==='leaf'?jade:kind==='cake'?white:0xa86d41,'stone',8)
    }
  }else throw Error('Unknown bridge market fitting '+kind)
  stop(1.56,2.16,1.04)
}

export function furnish(m,n,block,l){
  // Reuse small household objects, keeping the work stands and sales
  // displays in the outer bays. Leave both stair landings clear.
  const rooms=l.rooms.map((row,i)=>{
    const common=[]
    row.forEach((kind,j)=>{
      if(shared[kind])common[j]=shared[kind]
      else fitting(m,n,block,kind,(j?-1:1)*roomX(l,i),l.deck[i])
    })
    return common
  })
  waterGateGoods(m,n,block,{...l,rooms})
  // Keep the middle of each guest room open from the door to the stairs.
  // A folding screen separates the sleeping platform from its trunk.
  if(['guest','night','rest'].includes(l.use)){
    const y=l.deck[1],x=3.05-l.w/2
    for(const s of both){
      m.box(x,y+.95,s*.65,.11,1.9,1.26,elm)
      n.box(x+.06,y+1.03,s*.65,.032,1.44,1.1,white,'paper')
      for(let j=-2;j<=2;j++)n.box(x+.09,y+1.03,s*.65+j*.19,.034,1.45,.034,oak)
    }
    block(x,0,.21,2.6,y+1.9,y)
    m.box(2,y+.39,0,1.18,.78,1.92,red)
    for(const s of both)n.box(2,y+.79,s*.68,1.2,.05,.08,iron,'stone')
    n.box(1.4,y+.54,0,.05,.25,.18,hemp)
    block(2,0,1.23,1.92,y+.82,y)
  }
  if(['tea','music','tiles','look','lamp'].includes(l.use)){
    const y=l.deck.at(-1),x=l.levels===3?3.4:2
    fitting(m,n,block,l.use==='tea'?'go':'tea',x,y)
    for(const t of both){
      m.box(x,y+.42,t*1.65,1.56,.13,.48,elm)
      for(const s of both)m.box(x+s*.56,y+.18,t*1.65,.13,.36,.42,oak)
      block(x,t*1.65,1.56,.48,y+.49,y)
    }
  }
}
