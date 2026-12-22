import {table} from '../architecture/shops.js'

const ink=0x282224,red=0xb23b25,green=0x356557,indigo=0x374863,ochre=0xd69a48
const leaf=0xf2daaa,wood=0x76432a,dark=0x502e22,clay=0x795142,base=.16,upper=3.36
const signs=[-1,1]

// One cut of a running horse. The same blocks appear in reverse on the
// bench. The first pull is black, followed by the saddle and the bridle.
function impression(n,point,pass){
  function patch(tint,...pairs){
    const p=pairs.map(([u,v])=>point(u,v))
    const [a,b,c,d=c]=p
    n.quad('wood',tint,a,b,c,d)
    n.quad('wood',tint,c,b,a,d===c?a:d)
  }
  const stroke=(tint,w,x,y,u,v)=>{
    const r=w/Math.hypot(u-x,v-y),a=(v-y)*r,b=(x-u)*r
    patch(tint,[x+a,y+b],[u+a,v+b],[u-a,v-b],[x-a,y-b])
  }
  patch(ink,[.23,.46],[.64,.42],[.72,.62],[.28,.65])
  patch(ink,[.55,.53],[.69,.51],[.81,.79],[.68,.83])
  patch(ink,[.7,.75],[.91,.68],[.88,.77],[.74,.83])
  patch(ink,[.69,.81],[.76,.78],[.72,.9])
  patch(ink,[.24,.62],[.31,.55],[.1,.71],[.07,.64])
  patch(ink,[.1,.71],[.13,.59],[.04,.5])
  for(const [x,y,u,v,p,q] of [[.29,.48,.18,.36,.08,.21],[.37,.49,.3,.31,.43,.15],
    [.58,.48,.69,.34,.6,.19],[.66,.5,.83,.47,.9,.33]]){
    stroke(ink,.033,x,y,u,v)
    stroke(ink,.017,u,v,p,q)
    stroke(ink,.021,p,q,p+.042,q-.016)
  }
  stroke(leaf,.012,.787,.77,.803,.77)
  if(pass>0){
    patch(red,[.32,.58],[.53,.56],[.56,.71],[.35,.72])
    stroke(red,.016,.69,.64,.83,.77)
    stroke(red,.013,.14,.1,.86,.1)
  }
  if(pass>1){
    patch(ochre,[.36,.62],[.49,.61],[.51,.68],[.38,.69])
    stroke(green,.013,.54,.61,.77,.71)
    stroke(green,.015,.64,.53,.73,.5)
    patch(red,[.12,.79],[.2,.79],[.2,.88],[.12,.88])
  }
}
export function festivalSheet(m,n,x,y,z,w,pass){
  const h=w*1.2
  m.box(x,y-h/2,z,w,h,.034,leaf,'paper')
  m.box(x,y-h,z,w+.06,.046,.055,wood)
  for(const s of signs)n.box(x+s*.463*w,y-h/2,z+.019,.018,h*.94,.009,red)
  let layer=0
  impression(n,(u,v)=>[x+w*(u-.5),y+h*(v-1),z+.02+.00003*layer++],pass)
}

function bench(m,n,block,x,z,task,y=base,w=2.06){
  const top=table(m,x,y,z,w,1.12),left=x-.24
  block(x,z,w,1.12,top+.26,y)
  if(task==='books'||task==='fold'){
    for(const s of signs){
      const u=x+s*.46
      for(let j=0;j<(s===1?3:2);j++){
        const h=top+.088*j
        m.box(u,h+.041,z,.77,.082,.88,leaf,'paper')
        n.box(u,h+.084,z,.79,.009,.88,task==='fold'?leaf:indigo)
        n.box(u-.29,h+.09,z,.032,.01,.89,wood)
        n.box(u+.21,h+.093,z-.17,.11,.013,.38,leaf)
      }
    }
    return
  }
  const carve=task==='carve'
  m.box(left,top+.059,z,1.25,.118,.88,carve?0xbb8050:dark)
  if(!carve)m.box(left,top+.134,z,1.17,.032,.84,leaf,'paper')
  if(task==='rule'){
    for(let i=-4;i<=4;i++)n.box(left+i*.114,top+.154,z,.009,.008,.73,red)
    for(const t of signs)n.box(left,top+.154,z+t*.365,1.02,.008,.01,ink)
  }else{
    let layer=0
    impression(n,(u,v)=>[left+(carve?-1:1)*(u-.5)*1.05,top+(carve ? .12 : .153)+.00003*layer++,z+.8*(.5-v)],
      carve?0:task==='red'?1:2)
  }
  for(let j=0;j<3;j++){
    const u=x+.51+j*.14
    n.beam([u,top+.04,z-.28],[u+.09,top+.04,z+.13],.06,.065,wood)
    n.beam([u+.09,top+.04,z+.13],[u+.13,top+.04,z+.24],.034,.036,carve?ink:red)
  }
}

function rack(m,n,block,x,z,kind,y=base){
  const boards=kind==='board',roll=kind==='roll'
  for(const s of signs)m.box(x+s*.91,y+1.17,z,.11,2.34,.65,dark)
  for(let i=0;i<4;i++){
    const h=y+.15+i*.68
    m.box(x,h,z,1.8,.086,.66,wood)
    if(i===3)continue
    if(roll){
      for(let j=-4;j<=4;j++){
        const u=x+j*.18
        n.lathe(u,h+.043,z,[[.077,0],[.077,.53],[0,.53]],leaf,'paper',7)
        n.box(u,h+.57,z,.055,.14,.055,wood)
        n.box(u,h+.31,z,.158,.063,.158,j%2?red:green)
      }
    }else for(let j=-1;j<=1;j++){
      const u=x+j*.55
      m.box(u,h+.29,z,.5,.49,.57,boards?dark:indigo)
      n.box(u,h+.29,z+.29,.126,.37,.016,leaf,'paper')
      for(let k=1;k<4;k++)n.box(u,h+.043+.12*k,z+.286,.52,.015,.009,boards?wood:leaf)
    }
  }
  block(x,z,1.94,.66,y+2.34,y)
}

function vat(m,n,block,x,z,color,r){
  m.lathe(x,base,z,[[r*.77,0],[r,.48],[r,.69],[r*.86,.69],[r*.85,.56]],clay,'stone',12)
  m.lathe(x,base,z,[[r*.86,.57],[0,.57]],color,'glaze',12)
  n.beam([x-.12,.74,z],[x+.33,1.71,z-.16],.067,.072,wood)
  block(x,z,2*r,2*r,.86,base)
}
function samples(m,n,block,u,v,pass,y=base){
  // Face the printed side towards the aisle, including the return wings.
  const across=Math.abs(u)>Math.abs(v),side=across?(u>0?3:1):(v>0?2:0)
  m.face(side,u,v);n.face(side,u,v)
  for(const s of signs){
    m.box(s*.91,y+1.26,0,.088,2.52,.12,dark)
    m.box(s*.91,y+.06,0,.18,.12,.76,wood)
  }
  m.box(0,y+2.43,0,2.04,.097,.11,wood)
  festivalSheet(m,n,0,y+2.39,.05,1.52,pass)
  m.face(0);n.face(0)
  block(u,v,across ? .76 : 2.04,across ? 2.04 : .76,y+2.53,y)
}

export function printFittings(m,n,block,{use}){
  const desk=(...args)=>bench(m,n,block,...args)
  const shelf=(...args)=>rack(m,n,block,...args)
  const frame=(...args)=>samples(m,n,block,...args)
  const pot=(...args)=>vat(m,n,block,...args)
  // Short board-and-lattice returns separate the damp benches, paper
  // stocks and drawing bays without closing the central working aisle.
  function partition(x,start,end,y=base){
    const z=(start+end)/2,d=end-start
    m.box(x,y+.49,z,.11,.98,d,wood)
    m.box(x,y+1.63,z,.054,1.3,d,leaf,'paper')
    for(const v of [start,end])m.box(x,y+1.16,v,.14,2.32,.13,dark)
    for(const h of [.97,2.27])m.box(x,y+h,z,.15,.10,d,dark)
    for(let i=1;i<7;i++)n.box(x,y+1.63,start+d*i/7,.09,1.26,.045,wood)
    block(x,z,.15,d+.13,y+2.32,y)
  }
  switch(use){
    case 'quire':
      desk(-3.36,.92,'fold')
      shelf(3.51,-1.7,'book')
      break
    case 'register':
      partition(-1.9,-3.92,-.84)
      desk(-3.27,.74,'books')
      shelf(-3.63,-1.87,'book')
      for(const z of [-1.55,1.46])shelf(-3.11,z,'book',upper)
      break
    case 'thread':
      for(const x of [-2.64,2.64]){
        const top=table(m,x,base,0,2,1.08)
        for(let j=-3;j<=3;j++){
          const u=x+j*.231
          n.lathe(u,top,0,[[.103,0],[.103,.09],[.083,.1],[.083,.32],[.104,.33],[.104,.4],[0,.4]],
            [green,red,indigo,leaf][(j+3)%4],'loom',8)
        }
        block(x,0,2,1.08,top+.4,base)
      }
      break
    case 'rule':
      desk(2.97,.57,'rule')
      frame(-3.08,-.47,0)
      break
    case 'cut':{
      partition(-2.12,-3.02,-.54)
      const y=table(m,3.42,base,0,2.21,2.78)
      m.box(3.42,y+.083,0,1.86,.166,2.3,leaf,'paper')
      n.box(3.73,y+.214,0,.12,.096,2.58,dark)
      n.beam([3.2,y+.22,-1.07],[3.2,y+.39,1.13],.071,.115,ink)
      block(3.42,0,2.21,2.78,y+.4,base)
      desk(-3.36,-1.38,'fold')
      break
    }
    case 'archive':
      for(const s of signs)partition(s*3.31,2.23,4.14)
      for(const s of signs){
        shelf(s*4.41,1.5,'board')
        shelf(s*3.86,1.9,'board',upper)
      }
      desk(0,2.39,'carve',upper)
      break
    case 'stamp':
      for(const t of signs){
        const x=t*1.83,z=t*1.07,y=table(m,x,base,z,1.82,.85)
        for(let i=-2;i<=2;i++){
          m.box(x+i*.29,y+.09,z,.236,.18,.29,red)
          n.box(x+i*.29,y+.24,z,.14,.12,.14,wood)
        }
        block(x,z,1.82,.85,y+.3,base)
      }
      break
    case 'horse':
      desk(-2.59,.25,'proof')
      frame(-2.59,-1.64,1)
      for(const z of [-1.52,1.23])frame(2.62,z,2)
      break
    case 'pearl':
      partition(1.66,-2.65,-.77)
      desk(2.77,1.11,'carve')
      shelf(2.91,-1.63,'board')
      frame(2.79,.25,0,upper)
      break
    case 'air':
      for(const s of signs)frame(s*3.6,0,s<0?1:2)
      break
    case 'grind':
      pot(-1.67,-1.26,ink,.72)
      for(const [r,y,h,c] of [[.86,base,.58,0x705f51],[.78,.74,.21,0x514439],[.6,.95,.09,ink]])
        m.lathe(-1.61,y,1,[[r,0],[r,h],[0,h]],c,'stone',16)
      n.box(-1.61,1.11,1,.18,.14,1.54,wood)
      block(-1.61,1,1.72,1.72,1.18,base)
      break
    case 'wash':
      for(const s of signs)pot(-s*1.78,s*1.13,green,.72)
      break
    case 'paste':
      for(const s of signs)pot(s*2.13,-.2,leaf,.56)
      break
    case 'colour':
      for(const s of signs)partition(s*1.22,-2.31,-.76)
      for(const [i,x] of [-4.53,0,4.53].entries()){
        frame(x,i===1?-1.52:-1.19,i)
        pot(x,1.27,[ink,red,ochre][i],.41)
      }
      break
    case 'proof':
      for(const s of signs)partition(s*2.42,-3.21,-.81)
      for(const s of signs){
        desk(s*3.57,1.04,s<0?'red':'proof')
        frame(s*3.57,-1.54,s<0?1:2)
      }
      break
    case 'roll':
      shelf(-3,-1.69,'roll')
      frame(3,.41,2)
      break
    case 'design':
      partition(-2.3,-3.98,-.71,upper)
      desk(1.47,-.87,'rule')
      frame(1.52,1.62,1)
      desk(1.5,.33,'proof',upper)
      frame(-3.57,-1.68,2,upper)
      break
    case 'pack':
      desk(-3.55,0,'books')
      for(let i=0;i<3;i++){
        m.box(3.55,.45+i*.58,0,1.83,.58,1.42,wood)
        for(const s of signs)n.box(3.55+s*.56,.45+i*.58,0,.061,.6,1.44,ochre)
      }
      block(3.55,0,1.83,1.42,1.9,base)
  }
}
