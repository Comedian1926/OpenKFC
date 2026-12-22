import {meshWriter} from '../architecture/mesh.js'
import {wheel} from '../architecture/landmarks.js'
import {teaService} from '../architecture/shops.js'
import {sack} from './quayRooms.js'

const oak=0x573523,elm=0x99643c,bamboo=0xc9934c,reed=0xe1b56f,iron=0x464039,
  linen=0xe6cda1,blue=0x43586a,red=0x994436,jade=0x547066,both=[-1,1]

// Sink the feet through the shallow crossfall. Keep the boards level.
function stand(m,w,d,h){
  for(const s of both){
    for(const t of both)m.box(s*(w/2-.12),h/2-.05,t*(d/2-.09),.115,h+.06,.12,oak)
    m.box(s*(w/2-.12),h-.135,0,.135,.11,d,oak)
  }
  m.box(0,h-.05,0,w,.1,d,elm)
}
function folded(m,n,x,y,z,count){
  for(let i=0;i<count;i++){
    const w=.69-.021*i,u=x+(i%2?.018:-.012),h=y+.066+i*.132
    m.box(u,h,z,w,.132,.624,[blue,jade,red,linen][i%4],'loom')
    for(const s of both)n.box(u,h-.014,z+s*.313,w-.046,.017,.009,oak)
  }
  for(const s of both){
    const u=x+s*.205
    n.box(u,y+count*.132+.009,z,.049,.018,.654,reed)
    for(const t of both)n.box(u,y+count*.066,z+t*.322,.049,count*.132,.02,reed)
  }
}

function cart(m,n,block,cloth){
  // Spoked wheels sit on either side of the bed. Separate collision on
  // the handles keeps the projecting ends as low as the actual shafts.
  m.box(-.68,.43,0,.135,.135,1.46,iron)
  m.box(-.68,.585,0,1.68,.13,1.01,elm)
  for(const s of both){
    wheel(m,[-.68,.43,s*.586],.403,.08,false,10)
    n.box(-.68,.43,s*.64,.205,.2,.16,oak)
    for(const x of [-1.44,.073])m.box(x,.872,s*.48,.084,.72,.084,oak)
    for(const h of [.786,1.045])m.box(-.68,h,s*.48,1.57,.117,.062,elm)
    m.beam([-.55,.5,s*.405],[1.5,.737,s*.32],.082,.095,elm,'wood',true)
    m.box(.73,.29,s*.353,.085,.72,.08,oak)
    n.box(1.35,.72,s*.326,.32,.098,.099,oak)
    n.box(.73,.58,s*.353,.114,.105,.116,reed)
    block(.839,s*.36,1.37,.195,.79)
  }
  m.box(-1.46,.871,0,.065,.47,.95,elm)
  if(cloth){
    folded(m,n,-1.033,.65,0,5)
    folded(m,n,-.29,.65,0,3)
  }else{
    sack(m,-1.045,.65,-.04,false)
    sack(m,-.279,.65,.034,false)
  }
  block(-.68,0,1.68,1.05,cloth?1.33:1.45)
  for(const s of both)block(-.68,s*.63,.89,.22,.875)
}
function grain(m,n,block){
  stand(m,1.72,.92,.27)
  sack(m,-.415,.27,-.046,false)
  sack(m,.394,.27,.056,true)
  // The next measure still lies in the grain.
  n.lathe(.39,1.015,.061,[[.088,0],[.119,.112],[.097,.112],[.076,.042],[0,.042]],elm)
  n.beam([.47,1.09,.08],[.725,1.27,.13],.048,.055,bamboo,'wood',true)
  block(0,0,1.72,.92,1.079)
  block(.505,.066,.489,.259,1.295,1.04)
}
function scale(m,n,block){
  stand(m,2.28,1.04,.31)
  for(const s of both){
    m.box(s*1.04,1.29,0,.104,2.02,.12,oak)
    n.beam([s*1.04,1.87,0],[s*.65,2.248,0],.085,.071,elm)
    m.beam([-.31+s*.23,2.25,0],[-.31,1.961,0],.041,.04,reed)
  }
  m.box(0,2.263,0,2.31,.14,.14,elm)
  m.beam([-.916,1.916,0],[.91,2.05,0],.077,.081,bamboo,'wood',true)
  for(let i=0;i<16;i++)n.box(-.19+i*.065,1.969+i*.00477,.04,i%5?.014:.025,i%5?.032:.066,.01,iron)
  // A heavy short arm over the pan, a single movable poise on the long arm.
  m.box(.731,1.734,0,.029,.614,.03,reed)
  m.lathe(.731,1.121,0,[[.142,0],[.104,.24],[.042,.32],[0,.32]],iron)
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3
    m.beam([-.544,1.942,0],[-.544+.446*Math.sin(a),.683,.446*Math.cos(a)],.026,.026,reed)
  }
  m.lathe(-.544,.562,0,[[.02,0],[.37,.026],[.449,.122],[.395,.122],[0,.07]],iron,'wood',12)
  // Low split basket clears all three suspension cords.
  m.lathe(-.544,.649,0,[[.214,0],[.28,.213],[.253,.24],[0,.24]],bamboo)
  n.lathe(-.544,.882,0,[[.245,0],[.124,.069],[0,.085]],linen)
  for(let i=0;i<3;i++)m.lathe(.23+i*.257,.31,.166,[[.11,0],[.09,.107+i*.073],[0,.13+i*.073]],iron)
  block(0,0,2.28,1.04,.31)
  block(0,0,2.31,.153,2.333,.31)
  block(-.544,0,.925,.925,1.96,.553)
  block(.731,0,.29,.29,2.04,1.121)
  block(.488,.166,.743,.22,.59,.31)
}

function yoke(m,n,block){
  // A fork takes the centre of the pole. One basket still has its lid,
  // the other shows the grain and the loose bands of woven split cane.
  m.box(0,.036,0,.55,.19,.68,oak)
  m.box(0,.739,0,.118,1.32,.136,elm)
  for(const s of both){
    m.beam([0,1.388,0],[s*1.059,1.246,0],.104,.065,bamboo,'wood',true)
    const x=s*.727
    m.lathe(x,-.043,0,[[.238,0],[.368,.56],[.37,.62],[.319,.62],[0,.573]],bamboo,'wood',12)
    for(const h of [.135,.39,.531])n.lathe(x,h,0,[[.255+h*.228,0],[.264+h*.228,.039]],oak,'wood',12)
    for(const t of both){
      m.beam([x,1.29,0],[x,.531,t*.367],.034,.034,reed)
      n.beam([x,1.29,0],[x+t*.367,.531,0],.024,.024,reed)
    }
    if(s>0){
      m.lathe(x,.573,0,[[.361,0],[.31,.04],[.163,.078],[0,.078]],oak)
      n.box(x,.672,0,.146,.054,.054,elm)
    }else m.lathe(x,.545,0,[[.327,0],[.16,.093],[0,.114]],linen)
    block(x,0,.77,.77,1.31)
  }
  block(0,0,.55,.68,.132)
  block(0,0,.123,.14,1.405)
  block(0,0,2.14,.11,1.428,1.211)
}
function bench(m,n,block){
  stand(m,2,.68,.513)
  m.box(0,.177,0,1.8,.094,.084,oak)
  teaService(n,.561,.513,0)
  // A broad straw hat, a narrow sweatband and a bundled shoulder pad.
  m.lathe(-.585,.514,0,[[.365,0],[.37,.027],[.162,.151],[.073,.237],[0,.242]],reed,'wood',12)
  n.lathe(-.585,.64,0,[[.21,0],[.151,.044]],oak,'wood',12)
  m.box(-.079,.57,-.035,.21,.114,.49,blue,'loom')
  block(0,0,2,.68,.514)
  block(-.585,0,.744,.744,.758,.514)
  block(.561,0,.68,.39,.797,.513)
  block(-.079,-.035,.21,.49,.627,.513)
}
function uniform(m,n,block){
  stand(m,1.99,.803,.214)
  for(const s of both)m.box(s*.897,1.005,-.122,.085,1.76,.097,oak)
  m.box(0,1.844,-.122,2.027,.092,.1,elm)
  // The cross collar, cuffs and flared hem face the recipient. The low
  // folded bundle leaves the bottom of the coat visible over the shelf.
  m.box(0,1.268,-.12,.637,1.252,.18,blue,'loom')
  m.box(0,.769,-.12,.739,.266,.21,blue,'loom')
  for(const s of both){
    m.beam([s*.285,1.718,-.12],[s*.803,1.62,-.12],.201,.344,blue,'loom',true)
    m.box(s*.78,1.622,-.12,.069,.353,.214,red,'loom')
    n.beam([s*.129,1.874,-.012],[-s*.071,1.588,-.012],.04,.062,linen,'loom')
  }
  m.box(0,1.177,-.12,.658,.089,.197,red,'loom')
  n.beam([.03,1.18,.011],[.19,.82,.019],.03,.056,red,'loom',true)
  n.box(0,.676,-.12,.749,.049,.22,linen,'loom')
  folded(m,n,-.462,.214,.055,2)
  folded(m,n,.391,.214,.035,3)
  block(0,0,1.99,.81,.631)
  block(0,-.122,2.03,.324,1.908,.631)
}
function bale(m,n,block){
  stand(m,1.654,.864,.242)
  folded(m,n,-.409,.242,0,5)
  for(const [x,z,h,c] of [[.235,-.203,1.23,red],[.567,.002,1.037,blue],[.213,.202,.912,jade]]){
    m.lathe(x,.242,z,[[.188,0],[.188,h],[.063,h],[.063,h-.2],[0,h-.2]],c,'loom',10)
    for(const k of [.21,.79])n.lathe(x,.242+h*k,z,[[.195,0],[.195,.05]],linen,'wood',10)
  }
  block(-.414,0,.828,.864,.924)
  block(.414,0,.828,.864,1.472)
}

export function supplyCargoKit(art,kind){
  const m=meshWriter(art),n=meshWriter(art),blocks=[]
  const build={cart,dray:cart,grain,scale,yoke,bench,coat:uniform,bale}[kind]
  build(m,n,(x,z,w,d,h,min=0)=>blocks.push({x,z,w:w/2,d:d/2,h,min}),kind==='dray')
  return {blocks,body:m.finish(kind).children,detail:n.finish(kind).children}
}
