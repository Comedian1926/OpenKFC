import {place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {colonnade,platform} from './forecourt.js'
import {gardenHall} from './royalGarden.js'
import {lakeBridges,lakeLots,lakeRows,spanLevel} from './jinmingPlan.js'
import {islandRails} from './lakeCourt.js'
import {plantQionglinApproach} from './qionglinApproach.js'

const red=0x8d3322,elm=0x895334,ink=0x4c2d1e,pine=0x36605b,bronze=0xba9253
const stone=0xb3a795,ash=0x82796e,old=0x706455,sides=[-1,1]
function bridge(m,n,block,site){
  const {run,width,rise,z}=site,h=t=>spanLevel(site,z+t)
  const a=width/2,count=Math.ceil(run/.52)*2
  const y=t=>h(t)-.084
  for(let i=0;i<count;i++){
    const b=run*(2*i/count-1),c=run*(2*(i+1)/count-1)
    m.beam([0,y(b),b],[0,y(c),c],width,.174,i%3?elm:0x9d6d4b,'wood',true)
    n.box(0,h(b)+.012,b,width-.38,.035,.048,ink)
    for(const s of sides){
      const x=s*(a-.125)
      for(const offset of [.29,1.046,-.31]){
        const w=offset<0?.31:.131
        m.beam([x,h(b)+offset,b],[x,h(c)+offset,c],w,w,offset<0?ink:red)
      }
      block(x,(b+c)/2,.19,c-b,Math.max(h(b),h(c))+1.11,-1.38)
      if(i%2===0)n.box(x,h(b)+.566,b,.099,.892,.105,elm)
    }
  }
  for(const s of sides){
    const x=s*(a-.125)
    for(let i=-8;i<=8;i++){
      const q=run*i/8
      m.lathe(x,h(q)-.25,q,[[.099,0],[.106,1.35],[.09,1.52],[0,1.55]],red,'wood',8)
      m.box(x,h(q)+1.23,q,.236,.126,.24,bronze,'gilt')
      if(i%4===0){
        m.box(x,h(q)+1.72,q,.138,1.27,.144,ink)
        m.box(x+s*.384,h(q)+2.34,q,.99,.095,.126,ink)
        silkLamp(n,x+s*.73,h(q)+2.32,q,.95)
      }
    }
    for(const x of [0,s*(a-.15)]){
      // Two compound timber arches with a clear central span.
      if(!x&&s===1)continue
      for(const t of sides){
        m.beam([x,-1.52,t*run*.775],[x,rise-.59,t*4.16],.39,.39,ink)
        m.beam([x,-1.11,t*run*.735],[x,rise-.66,t*6.2],.26,.32,elm)
      }
      m.box(x,rise-.62,0,.38,.371,9.36,ink)
    }
    for(const t of [-.79,-.64,.64,.79]){
      const q=run*t
      m.box(x,h(q)/2-.84,q,.34,h(q)+1.49,.36,ink)
      m.beam([x,-1.33,q],[x*.6,h(q)-.289,q],.26,.27,elm)
      if(s===1)m.box(0,h(q)-.331,q,width+.38,.28,.39,red)
    }
  }
}

function viewingStand(m,n,block,{w,d,bays}){
  const main=w>30,a=w/2,b=d/2,floor=2.34
  const eave=main?8.84:6.72,rise=main?4.05:2.55,depth=b+1.75
  const roof={hw:a+1.71,hd:depth,hip:main?.87:.53,wing:main?1.06:.61,eave,rise,tint:main?0x577069:0x707372}
  m.box(0,.44,0,w+.57,3.47,d+.35,ash,'stone')
  m.box(0,2.23,0,w+.86,.22,d+.61,stone,'stone')
  block(0,0,w+.86,d+.61,floor,-1.45)
  colonnade(m,n,block,w,d,floor,eave,bays)
  tiledRoof(m,2*roof.hw,2*depth,rise,'jade',eave,0,null,false,0,0,false,0,roof)
  block(0,0,2*roof.hw,2*depth,eave+rise,eave-.42,roof)
  // Deep central court steps and seven open tiers facing the finish.
  for(let i=0;i<12;i++){
    const y=(i+1)*.18,z=b+.305+(11.5-i)*.367
    m.box(0,y/2,z,3.61,y,.367,stone,'stone')
    n.box(0,y-.024,z+.17,3.59,.048,.037,ash,'stone')
    block(0,z,3.61,.367,y)
  }
  for(const s of sides){
    m.beam([s*1.96,.18,b+4.7],[s*1.96,floor+.17,b+.3],.31,.36,stone)
    block(s*1.96,b+2.5,.31,4.41,floor+.19)
    for(let i=0;i<=bays;i++){
      const x=-a+i*w/bays
      if(i!==bays){
        const u=x+w/bays*.5
        if(Math.abs(u)>1.7){
          silkLamp(n,u,eave-.89,s*(b+.36),1.52)
          if(main){
            const h=eave-1.13
            for(let j=0;j<6;j++){
              const q=u+(j-2.5)*.395
              n.box(q,h-.69-.071*(j%2),s*(b+.84),.386,1.39+.14*(j%2),.045,j%5?red:bronze,'loom')
            }
          }
        }
      }
      if(s<0)m.box(x,-.64,-b-5.1,.33,1.73,.33,ink)
    }
    for(const z of [b,-b]){
      const l=a-2.17,x=s*(2.17+l/2)
      m.box(x,floor+.32,z,l,.14,.17,red)
      if(z<0)continue
      m.box(x,floor+1.04,z,l,.14,.17,red)
      for(let i=0;i<l/.44;i++)m.box(s*(2.17+i*.44),floor+.53,z,.08,1.06,.094,elm)
      block(x,z,l,.17,floor+1.11,floor)
    }
    m.box(a*s,floor+.91,0,.174,.139,d,red)
    block(a*s,0,.18,d,floor+1.01,floor)
  }
  for(let j=0;j<7;j++){
    const y=floor-(j+1)*.32,z=-b-.675-j*.736
    m.box(0,y-.141,z,w+.62,.282,.74,elm)
    block(0,z,w+.62,.74,y,-1.39)
    for(const s of sides){
      const x=s*(1.81+(a-2)/2)
      m.box(x,y+.126,z+.194,a-2,.255,.296,ink)
      n.box(x,y+.26,z+.195,a-2,.046,.339,j%2?pine:red,'loom')
      block(x,z+.194,a-2,.296,y+.281,y)
      m.box(a*s,y-.59,z,.279,1.15,.282,ink)
    }
    // Half-height treads through the middle of each bench row.
    m.box(0,y+.079,z+.183,3.59,.16,.368,stone,'stone')
    block(0,z+.183,3.59,.368,y+.16,y)
  }
  m.box(0,.98,-b-5.374,w+.62,.126,.163,red)
  block(0,-b-5.374,w+.62,.163,1.05,-1.46)
  for(let i=0;i<=bays*2;i++)m.box(w*(i/(2*bays)-.5),.49,-b-5.374,.138,1.11,.134,ink)
  for(let i=0;i<=bays;i++){
    const x=w*(i/bays-.5)
    m.beam([x,-1.33,-b],[x,.05,-b-5.22],.286,.312,old)
    m.beam([x,2,-b],[x,-.02,-b-5.24],.272,.341,ink)
  }
}

function slip(m,n,block,{w,d,bays}){
  const a=w/2,b=d/2,rail=a-3.22,h=5.58
  const form={hw:a+1.04,hd:b+1.2,hip:.18,wing:.24,eave:h,rise:3.08,tint:0x646b62}
  const rear=b-3
  // The central slip is open water. A U-shaped timber walk joins the
  // two workbenches at the landward end without sealing the launch.
  function platform(x,z,width,depth){
    m.box(x,-.064,z,width,.32,depth,elm)
    block(x,z,width,depth,.096,-1.35)
    for(let j=0;j<depth/.52;j++)n.box(x,.094,z-depth/2+j*.52,width,.015,.026,ink)
  }
  platform(0,b-1.5,w,3)
  for(const s of sides){
    const x=s*(a-1.61),edge=s*(rail+.112)
    platform(x,-1.5,3.22,d-3)
    for(let i=0;i<=bays;i++){
      const z=-b+i*d/bays
      m.box(s*(a-.15),2.013,z,.28,6.87,.28,ink)
      block(s*(a-.15),z,.28,.28,h,-1.46)
      if(s===1)m.box(0,h-.34,z,w+.97,.357,.234,oakTint)
      m.beam([s*(a-.16),h-1.92,z],[s*(a-2.12),h-.48,z],.234,.28,elm)
      if(i<bays)m.box(edge,-.64,z,.26,1.54,.26,ink)
    }
    for(const z of [-b,0,rear]){
      m.box(edge,.442,z,.178,1.22,.178,ink)
      n.box(edge,1.024,z,.224,.128,.226,bronze,'gilt')
    }
    m.box(edge,.853,-1.5,.115,.135,d-3,red)
    block(edge,-1.5,.17,d-3,1,-1.36)
    m.box(x,.522,-b,.132,.819,.133,ink)
    m.box(x,.878,-b,3.24,.166,.133,ink)
    block(x,-b,3.24,.13,.978,-1.36)
    for(const z of [-4.8,1.56]){
      m.box(s*(a-.78),.492,z,1.19,.85,1.78,oakTint)
      block(s*(a-.78),z,1.19,1.78,.97)
    }
    for(let i=0;i<6;i++){
      const z=-3.22+.46*i
      m.beam([s*(a-.68),.078,z],[s*(a-.31),3.61,z],.085,.089,elm)
      m.box(s*(a-.617),.575,z,.153,.86,.251,pine)
    }
    for(const z of [-b,b])silkLamp(n,x,h-.5,z,1.33)
  }
  tiledRoof(m,2*form.hw,2*form.hd,form.rise,'slate',h,0,null,false,0,0,false,0,form)
  block(0,0,2*form.hw,2*form.hd,h+form.rise,h-.51,form)
}
const oakTint=0x704531

// 桥南立门。单间双柱、乌头和棂格的尺度取自游戏场地。
function lingxingGate(m,n,block){
  const half=3.55,span=2*half,black=0x392821
  const low=3.8,high=4.22,mid=(low+high)/2,step=(half-.19)/12
  // 横材只在实际高度占位，门下不铺台基或门槛。
  function crosspiece(x,bottom,top,w,d,tint){
    m.box(x,(bottom+top)/2,0,w,top-bottom,d,tint)
    block(x,0,w,d,top,bottom)
  }
  for(const s of sides){
    const x=s*half
    // 方石座上收作圆柱础，底层略埋入岸土。
    m.box(x,.05,0,.60,.18,.50,ash,'stone')
    m.box(x,.17,0,.55,.07,.47,stone,'stone')
    m.lathe(x,.20,0,[[.23,0],[.23,.044],[.198,.092],[.221,.14],[.221,.177],[.18,.22],[0,.22]],stone,'stone',16)
    block(x,0,.60,.50,.42,-.04)
    m.lathe(x,.41,0,[[.19,0],[.19,.19],[.172,2.8],[.164,4.12],[0,4.12]],red,'wood',16)
    m.lathe(x,.41,0,[[.185,0],[.205,.018],[.205,.123],[.186,.15]],ink,'wood',16)
    m.lathe(x,4.50,0,[[.16,0],[.209,.036],[.209,.103],[.148,.138],[.172,.192],[.149,.264],[.071,.338],[0,.42]],black,'wood',16)
    block(x,0,.38,.38,4.92,.41)
    for(const [y,r] of [[.52,.211],[3.122,.184],[4.546,.216]]){
      n.lathe(x,y,0,[[r-.03,0],[r,.009],[r,.043],[r-.03,.052]],bronze,'gilt',16)
    }
    // 柱肩两侧短栱承托下枋，中央视线保持敞开。
    crosspiece(x,3.18,3.31,.47,.43,pine)
    crosspiece(x,3.31,3.39,.62,.36,red)
    for(const t of sides){
      const end=x+t*.46
      m.beam([x+t*.2,3.34,0],[end,3.49,0],.24,.128,red,'wood',true)
      crosspiece(end,3.44,3.55,.23,.35,pine)
    }
    n.box(s*(half+.50),3.65,0,.065,.216,.337,bronze,'gilt')
    n.box(s*(half+.59),4.295,0,.061,.168,.296,bronze,'gilt')
    n.box(0,3.61,s*.161,span-.44,.024,.018,bronze,'gilt')
  }
  crosspiece(0,3.55,3.75,span+1.24,.32,red)
  crosspiece(0,3.75,low,span+1.10,.26,pine)
  crosspiece(0,high,4.37,span+1.40,.28,red)
  crosspiece(0,4.37,4.44,span+1.56,.36,black)
  // 枋间直棂分成三组菱花，正反两面共用同一套穿透木构。
  for(const s of sides){
    for(const i of [3,4,5,11])m.box(s*i*step,mid,0,.054,high-low+.014,.095,red)
    for(const i of [-8,0,8]){
      const x=(i+2*s)*step
      m.box(x,mid,0,.081,high-low+.014,.136,pine)
      for(const y of [low,high]){
        const a=[i*step,y,0],b=[x,mid,0]
        m.beam(a,b,.119,.064,pine,'wood',true)
        if(i===0)n.beam(a,b,.138,.021,bronze,'gilt',true)
      }
    }
  }
  block(0,0,span-.38,.138,high,low)
}

// 门内两楼相对。开间、架空高度、帷色与架鼓均为游戏推演。
function bridgeMusicLoft(m,n,block,s){
  const side=s<0?1:3,a=1.1,b=1.12,floor=3.36,eave=6.52
  const vermilion=0xbd3927,blue=0x246967,gold=0xe4af54,ivory=0xf1d9a2
  // 局部 +Z 朝桥轴。碰撞与楼身使用同一旋转，交换宽深。
  m.face(side)
  n.face(side)
  const hit=(u,v,w,d,h,min)=>block(-s*v,s*u,d,w,h,min)
  function box(u,y,v,w,h,d,c,layer='wood'){
    m.box(u,y,v,w,h,d,c,layer)
    hit(u,v,w,d,y+h/2,y-h/2)
  }

  // 下层只落四座柱础，挑台及承枋从各自底标高起算。
  box(0,floor-.11,.16,2.82,.22,3.10,elm)
  box(0,floor-.315,.16,2.74,.19,3.02,blue)
  n.box(0,floor-.207,.16,2.84,.042,3.12,gold,'gilt')
  box(0,eave-.16,0,2.78,.32,3.24,blue)
  n.box(0,eave-.24,0,2.8,.045,3.26,gold,'gilt')
  for(const t of sides)for(const v of [-b,b]){
    const u=t*a
    m.box(u,.095,v,.46,.27,.46,ash,'stone')
    m.lathe(u,.23,v,[[.19,0],[.19,.05],[.146,.12],[0,.12]],stone,'stone',12)
    hit(u,v,.46,.46,.35,-.04)
    m.lathe(u,.34,v,[[.14,0],[.13,2.58],[.116,eave-.62],[0,eave-.62]],red,'wood',12)
    hit(u,v,.28,.28,eave-.28,.34)
    for(const y of [floor-.41,eave-.32]){
      box(u,y-.08,v,.42,.16,.44,red)
      n.box(u,y-.106,v,.435,.042,.455,bronze,'gilt')
    }
    n.lathe(u,.4,v,[[.135,0],[.151,.012],[.151,.072],[.135,.084]],bronze,'gilt',12)
  }

  // 深色后屏只收住台后，南北两侧留空，便于从岸上和桥上看入。
  const clear=eave-.32-floor,mid=floor+clear/2
  box(0,mid,-b,2*a,clear,.074,0x254b49,'loom')
  for(const t of sides){
    box(t*a,mid,-b+.32,.074,clear,.64,0x962f25,'loom')
    n.box(t*(a+.044),mid,-b+.55,.019,clear,.055,gold,'loom')
    n.box(t*.88,mid,-b+.046,.052,clear,.022,gold,'loom')
  }

  // 三面低栏，正面的栏杆低于鼓面。
  function rail(u,v,du,dv){
    const w=2*du+.09,d=2*dv+.09
    m.box(u,floor+.65,v,w,.09,d,red)
    m.box(u,floor+.13,v,w,.084,d,pine)
    for(let i=-3;i<=3;i++)m.box(u+du*i/4,floor+.33,v+dv*i/4,.063,.64,.063,red)
    hit(u,v,w,d,floor+.695,floor)
  }
  const railX=1.26,railZ=1.56
  rail(0,railZ,railX,0)
  for(const t of sides){
    const u=t*railX
    rail(u,(railZ-b)/2,0,(railZ+b)/2)
    for(const v of [-b,railZ]){
      box(u,floor+.375,v,.13,.75,.13,red)
      n.box(u,floor+.758,v,.165,.082,.165,gold,'gilt')
    }
  }

  // 彩绢沿檐垂弧，正面分两幅收向柱边，露出中央表演面。
  function swag(u,v,du,dv){
    const at=(i,drop)=>[u+du*i/6,eave-.36-drop-.28*Math.sin(i*Math.PI/6),v+dv*i/6]
    for(let i=0;i<6;i++){
      m.beam(at(i,0),at(i+1,0),.09,.21,vermilion,'loom',true)
      n.beam(at(i,.09),at(i+1,.09),.105,.041,gold,'loom',true)
    }
  }
  for(const t of sides){
    swag(0,1.59,t*1.33,0)
    swag(t*1.36,-1.4,0,2.88)
    for(let j=0;j<2;j++){
      const v=1.3+j*.068,tie=[t*(1.01+.13*j),floor+1.02,v]
      const dye=j?0x922b25:vermilion
      m.beam([t*(.8+.31*j),eave-.29,v],tie,.09,.34,dye,'loom',true)
      m.beam(tie,[t*(.87+.28*j),floor+.27,v],.09,.27,dye,'loom',true)
    }
    m.box(t*1.075,floor+1.02,1.34,.48,.11,.19,gold,'loom')
  }

  // 静置双面架鼓，鼓皮朝向对楼。鼓座、立木与鼓身分别占位。
  const drumY=floor+1.5,drumZ=.8
  const rim=(i,r,d)=>[r*Math.cos(i*Math.PI/8),drumY+r*Math.sin(i*Math.PI/8),drumZ+d]
  for(const t of sides){
    const u=t*.74
    box(u,floor+.075,drumZ,.185,.15,.86,ink)
    box(u,floor+.91,drumZ,.12,1.54,.14,red)
    m.box(t*.64,drumY,drumZ,.23,.1,.094,bronze)
    for(const q of sides)n.beam([u,floor+.12,drumZ+q*.36],[u,floor+.83,drumZ],.067,.08,elm)
    const centre=rim(0,0,t*.375)
    for(let i=0;i<16;i++){
      const l=t*i,r=t*(i+1)
      m.quad('wood',vermilion,rim(l,.62,0),rim(r,.62,0),rim(r,.54,t*.36),rim(l,.54,t*.36))
      m.quad('wood',gold,rim(l,.54,t*.36),rim(r,.54,t*.36),rim(r,.48,t*.375),rim(l,.48,t*.375))
      m.quad('wood',ivory,rim(l,.48,t*.375),rim(r,.48,t*.375),centre,centre)
      if(t>0)n.box(...rim(l,.51,.374),.036,.036,.028,ink)
    }
  }
  hit(0,drumZ,1.24,.76,drumY+.62,drumY-.62)

  // 瓦顶按世界轴建造，屋面接触范围与瓦顶共用同一轮廓。
  m.face(0)
  n.face(0)
  const roof={hw:2.16,hd:1.7,hip:.64,wing:.34,eave,rise:1.32,tint:0x55716a}
  tiledRoof(m,2*roof.hw,2*roof.hd,roof.rise,'slate',eave,0,null,false,0,0,false,0,roof)
  block(0,0,2*roof.hw,2*roof.hd,eave+roof.rise,eave-.28,roof)
}

// 北岸奥屋的方位和藏船用途据题给记载。四开间、构架及尺度为游戏推演。
// 局部 +Z 朝水心殿，后栈接岸，船位沿用原池水。
function boathouse(m,n,block){
  const outer=5.9,clear=3.55,col=5.6,pitch=3.3
  const back=-7,head=-4.6,lip=7,floor=.096,eave=6.72
  const roof={hw:6.72,hd:7.34,hip:.49,wing:.36,eave,rise:2.66,tint:0x5b6862}
  const rope=0xc99757
  function timber(x,z,w,d,low,high,color){
    m.box(x,(low+high)/2,z,w,high-low,d,color)
    block(x,z,w,d,high,low)
  }
  function walk(x,w,a,b){
    const d=b-a,z=(a+b)/2,count=Math.ceil(d/.46)
    m.box(x,floor-.21,z,w-.024,.24,d-.018,ink)
    for(let i=0;i<count;i++){
      m.box(x,floor-.045,a+(i+.5)*d/count,w,.09,d/count-.012,i%3?elm:0x996441)
    }
    block(x,z,w,d,floor,-1.52)
  }
  function rail(x,z,w,d){
    m.box(x,.36,z,w,.11,d,ink)
    m.box(x,.91,z,w,.14,d,red)
    block(x,z,w,d,.98,floor)
  }
  // 临水柱上的缆绳只垂在柱前，不跨过船口。
  function coil(x,z){
    const peg=2.7
    timber(x,z+.24,.12,.38,peg-.05,peg+.05,ink)
    for(let k=0;k<3;k++){
      const cord=k===1?m:n
      const point=i=>{
        const a=i*Math.PI/8
        return [x+(.185+.035*k)*Math.sin(a)*(1-.42*Math.cos(a)),
          peg+.073-(.52+.03*k)*(1-Math.cos(a)),z+.222+.052*k]
      }
      for(let i=0;i<16;i++)cord.beam(point(i),point(i+1),.05,.05,rope,'wood',true)
    }
    block(x,z+.274,.6,.16,peg+.1,peg-1.12)
  }

  // 一道横栈和两道边栈分别占位，中央水槽及南口不铺板。
  walk(0,2*outer,back,head)
  m.box(0,-.35,head-.16,2*outer,.28,.32,oakTint)
  for(const s of sides){
    const x=s*col,u=s*(clear+.21),v=s*(outer+clear)/2
    const a=head+.24,b=lip-.24
    walk(v,outer-clear,head,lip)
    m.box(x,-.38,0,.33,.31,lip-back,ink)
    m.box(u,-.38,(head+lip)/2,.32,.31,lip-head,ink)
    m.box(s*(clear+.075),-.83,(head+lip)/2,.15,.19,lip-head,oakTint)
    // 护舷桩下入水中，桩头绕缆。边栏只收住各自的栈头。
    for(let j=0;j<=3;j++){
      const z=a+(b-a)*j/3
      m.lathe(u,-1.52,z,[[.18,0],[.165,2.5],[.2,2.54],[.2,2.66],[0,2.66]],ink,'wood',12)
      block(u,z,.4,.4,1.14,-1.52)
      for(let k=0;k<3;k++)n.lathe(u,.53+k*.074,z,[[.16,0],[.197,.017],[.197,.054],[.16,.074]],rope,'wood',12)
    }
    rail(u,(a+b)/2,.13,b-a)
    rail(v,b,outer-clear,.14)

    timber(x,0,.34,4*pitch+.43,eave-.68,eave-.22,pine)
    m.box(s*(col+.38),eave-.015,0,.31,.39,4*pitch+.44,oakTint)
    m.box(0,eave-.12,s*(2*pitch+.14),2*col+1.02,.32,.29,red)
    // 靠岸两间下设板壁、上设透棂，临池两间敞开供斜向看入。
    for(let j=-2;j<2;j++){
      const z=(j+.5)*pitch
      if(j>=0){
        rail(x,z,.15,pitch)
        continue
      }
      const sill=3.24,top=eave-.68
      m.box(x,(floor+sill)/2,z,.15,sill-floor,pitch-.16,oakTint)
      m.box(x,sill,z,.215,.17,pitch-.1,red)
      for(let k=1;k<10;k++){
        const q=(j+k/10)*pitch
        n.box(x,(floor+sill)/2,q,.17,sill-floor,.028,ink)
        m.box(x,(sill+top)/2,q,.105,top-sill,.089,elm)
      }
      block(x,z,.215,pitch-.1,top,floor)
    }
  }

  // 五榀排架只在两边落柱。岸端与水端的中轴视线均留在高梁下。
  for(let j=-2;j<=2;j++){
    const z=j*pitch
    timber(0,z,2*col+1.16,.34,eave-.7,eave-.17,Math.abs(j)===2?red:oakTint)
    n.box(0,eave-.62,z,2*col+1.19,.042,.36,bronze,'gilt')
    for(const s of sides){
      const x=s*col,y=floor+.32
      m.box(x,-.84,z,.4,1.36,.4,ink)
      m.box(x,floor+.1,z,.5,.2,.5,ash,'stone')
      m.lathe(x,floor+.2,z,[[.227,0],[.227,.051],[.187,.126],[0,.126]],stone,'stone',12)
      block(x,z,.5,.5,floor+.326,floor)
      m.lathe(x,y,z,[[.19,0],[.19,.16],[.163,eave-.52-y],[0,eave-.52-y]],red,'wood',12)
      block(x,z,.38,.38,eave-.52,y)
      timber(x,z,.55,.53,eave-1.05,eave-.7,pine)
      const heel=eave-2.12,reach=1.5
      m.beam([x,heel,z],[x-s*reach,heel+reach,z],.22,.23,elm,'wood',true)
      // 斜撑分段占位，避免将整片梁下空间封死。
      for(let k=0;k<4;k++){
        const t=(k+.5)*reach/4,r=reach/8+.082
        block(x-s*t,z,2*r,.22,heel+t+r,heel+t-r)
      }
      if(j===2)coil(x,z)
    }
  }
  tiledRoof(m,2*roof.hw,2*roof.hd,roof.rise,'slate',eave,0,null,false,0,0,false,0,roof)
  block(0,0,2*roof.hw,2*roof.hd,eave+roof.rise,eave-.31,roof)
}

// 四岸石砌据题给记载。砌层、石长和削棱尺度均为游戏推演。
// 方区取 lakeCourt 的旧岛预留范围，南侧收口取现有栏杆内端。
function islandStoneFacing(materials){
  const half=10,back=half-.022
  const beds=[-.08,-.39,-.84,-1.31]
  const tones=[
    [0xd8ccb3,0xbcb49f,0xcfc4ae,0xb1ad9f,0xc7bba3],
    [0xbdb7a4,0x98998c,0xafa995,0x8e9289,0xa6a08f],
    [0x909487,0x69746e,0x7d8479,0x606d6b,0x767d74]
  ]
  // 贴面共用原石材的纹理。深度偏移只属于这组临水石面。
  const facing=materials.stone.clone()
  facing.name='金明池·水心殿岸石'
  facing.vertexColors=true
  facing.polygonOffset=true
  facing.polygonOffsetFactor=-.75
  facing.polygonOffsetUnits=-2
  const m=meshWriter({stone:facing})

  function ashlar(l,r,low,high,tint){
    const left=l===-half,right=r===half
    const u=left?-half:l+.057,v=right?half:r-.057
    const rearL=left?-back:l,rearR=right?back:r
    // 石面留在方区边线上，四道斜棱向内退至缝底。
    // 转角两片在同一条斜接线上相交，角部不切竖缝。
    const a=[u,low+.058,half],b=[v,low+.058,half]
    const c=[v,high-.044,half],d=[u,high-.044,half]
    const e=[rearL,low,back],f=[rearR,low,back]
    const g=[rearR,high,back],h=[rearL,high,back]
    function surface(p,q,s,t,shade=1){
      const uv=[p,q,s,t].flatMap(([x,y])=>[x*.48,y])
      m.quad('stone',tint,p,q,s,t,uv,shade)
    }
    surface(a,b,c,d)
    surface(e,f,b,a,.42)
    surface(d,c,g,h,1.09)
    if(!left)surface(e,a,d,h,.62)
    if(!right)surface(b,f,g,c,.51)
  }

  islandRails(0,0,(x,z,w,d)=>{
    const side=d>w?(x>0?1:3):(z>0?0:2)
    const start=side===0&&x>0?x-w/2:-half
    const end=side===0&&x<0?x+w/2:half
    m.face(side)
    for(let row=0;row<tones.length;row++){
      // 相邻岸面及上下两层交替使用长、短角石。
      // 整面先排缝，再按桥口截断，保持两段南岸的砌层一致。
      const count=9+(side+row)%2,cuts=[-half]
      for(let j=0;j<=count;j++){
        const shift=j===0||j===count?0:.115*Math.sin(2.41*j+1.37*side+3.6*row)
        cuts.push((j-count/2)*1.84+shift)
      }
      cuts.push(half)
      for(let j=1;j<cuts.length;j++){
        const l=Math.max(start,cuts[j-1]),r=Math.min(end,cuts[j])
        if(r<=l)continue
        const corner=l===-half||r===half
        const tone=corner?0:1+(j+Math.floor(j/4)+2*side+row)%4
        ashlar(l,r,beds[row+1],beds[row],tones[row][tone])
      }
    }
  })
  const group=m.finish('jinming/水心殿临水石岸')
  // 原台体继续承担投影和通行，岸石只接收场景光影。
  for(const mesh of group.children)mesh.castShadow=false
  return group
}

export function buildJinming(root,props,materials,solid){
  // 桥轴接路从 z=6 起，沿岸游路中线在 z=9，柱础止于 z=7.4。
  const gate={id:'jinming/仙桥南棂星门',use:'lingxing',x:-4000,z:7.15}
  // 桥轴两侧各八米处南岸为 z=3。柱础限于 z=3.57 至 6.23，留出门南岸路。
  const musicLofts=sides.map(s=>({
    id:'jinming/仙桥'+(s<0?'西':'东')+'彩楼',use:'musicLoft',s,
    x:gate.x+s*8,z:gate.z-2.25
  }))
  // 取仙桥与水心殿共轴的北岸站点。横栈后缘在岸线以北一米，留出原岸路。
  // 独立建造，避免触发原三坞的接路、护桩与植被生成规则。
  const [,north]=lakeRows.find(([x])=>x===gate.x)
  const shelter={id:'jinming/北岸奥屋',use:'boathouse',x:gate.x,z:north+6}
  for(const o of [...lakeLots,...lakeBridges,gate,...musicLofts,shelter]){
    const m=meshWriter(materials),n=meshWriter(materials)
    const block=(x,z,w,d,h,min=0,roof)=>solid.push({x:x+o.x,z:z+o.z,w:w/2,d:d/2,h,min,roof})
    if(o.run)bridge(m,n,block,o)
    else if(o.use==='lingxing')lingxingGate(m,n,block)
    else if(o.use==='musicLoft')bridgeMusicLoft(m,n,block,o.s)
    else if(o.use==='stand')viewingStand(m,n,block,o)
    else if(o.use==='slip')slip(m,n,block,o)
    else if(o.use==='boathouse')boathouse(m,n,block)
    else{
      m.box(0,-.79,0,o.w+.76,1.59,o.d+.76,ash,'stone')
      // Carry the water-facing flight down to the bed.
      const depth=o.use==='drum'?1.66:.92
      const z=(o.z< -40?1:-1)*(o.d/2+.36+depth/2)
      m.box(0,-.79,z,3.34,1.58,depth,ash,'stone')
      block(0,z,3.34,depth,0,-1.58)
      gardenHall(m,n,block,o,platform,colonnade)
    }
    place(root,m.finish(o.id),o.x,0,o.z)
    place(props,n.finish(o.id+'·彩檐'),o.x,0,o.z)
  }
  // 旧岛与仙桥共轴，岛心沿用 lakeCourt 和 twinBridgeWalk 的位置。
  place(root,islandStoneFacing(materials),gate.x,0,-28)
  plantQionglinApproach(root,materials,solid,gate)
}
