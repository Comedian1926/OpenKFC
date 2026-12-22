import {table} from '../architecture/shops.js'

const paper=0xedd7ae,ink=0x282329,indigo=0x364d68,seal=0xb94a34,elm=0x905737
const jade=0x53796a,oak=0x502d20,clay=0x975332,mat=0xcdab73,both=[-1,1]

function volumes({m,n},x,y,z,count){
  for(let i=0;i<count;i++){
    const h=y+.083*i,u=x+(i%2)*.043
    m.box(u,h+.036,z,.67,.072,.51,paper,'paper')
    m.box(u,h+.077,z,.69,.011,.52,i%2?jade:indigo)
    n.box(u+.19,h+.085,z,.072,.006,.32,paper)
    for(const s of both)n.box(u-.293,h+.043,z+s*.17,.022,.087,.029,mat)
  }
}

function casework(work,x,y,z){
  const {m,block}=work
  m.box(x,y+1.12,z-.305,1.94,2.24,.06,oak)
  for(const s of both)m.box(x+s*.94,y+1.12,z,.116,2.24,.68,oak)
  for(let j=0;j<4;j++){
    const h=y+.11+j*.68
    m.box(x,h,z,1.88,.082,.67,elm)
    if(j<3)for(const s of both)volumes(work,x+s*.418,h+.041,z,2+(j+s+1)%3)
  }
  block(x,z,2,.68,y+2.24,y)
}

// A mounted teaching sheet, with a pole sight over the two survey rods.
// Its diagonal is also laid out in red counting rods in the west classroom.
function chart({m,n,block},x,y,z,geometry){
  m.box(x,y+1.28,z,1.84,2.01,.08,indigo)
  m.box(x,y+1.29,z+.05,1.57,1.78,.025,paper,'paper')
  for(const s of both){
    m.box(x+s*.91,y+1.21,z,.1,2.42,.11,oak)
    m.box(x+s*.91,y+.055,z,.18,.11,.59,oak)
    m.box(x,y+1.28+s*1.03,z,2.16,.082,.14,elm)
  }
  if(geometry){
    const a=[x-.62,y+.64,z+.075],b=[x+.62,y+.64,z+.075],c=[x+.62,y+1.92,z+.075]
    for(const [u,v] of [[a,b],[b,c],[a,c]])n.beam(u,v,.028,.026,ink)
    for(let i=1;i<=4;i++)n.box(x+.62-i*.22,y+.64+(1.28-i*.227)/2,z+.076,.024,1.28-i*.227,.021,seal)
  }else{
    for(let i=-3;i<=3;i++)for(let j=0;j<5;j++)
      n.box(x+i*.184,y+1.89-.261*j,z+.074,.034,.095+.023*((i+j+4)%4),.017,ink)
  }
  n.box(x+.58,y+.58,z+.08,.16,.16,.015,seal)
  block(x,z,2.16,.59,y+2.42,y)
}

function bench({m,block},x,z,width,y=.16){
  m.box(x,y+.39,z,width,.086,.36,elm)
  for(const t of both)m.box(x+t*(width/2-.13),y+.18,z,.11,.36,.29,oak)
  block(x,z,width,.36,y+.433,y)
}
function bowl(n,x,y,z){
  n.lathe(x,y,z,[[.07,0],[.08,.036],[.15,.146],[.133,.146],[.069,.055],[0,.055]],jade,'stone',10)
  n.lathe(x,y+.106,z,[[.119,0],[.087,.048],[0,.054]],paper,'stone',9)
}

function desk(work,x,y,z,w,kind){
  const {m,n,block}=work,top=table(m,x,y,z,w,.96)
  let height=.21
  if(kind==='meal'){
    for(const s of both)for(const t of both){
      const a=x+s*w*.28,b=z+t*.24
      bowl(n,a,top,b)
      for(const d of [0,.045])n.box(a+.21+d,top+.012,b,.016,.024,.31,oak)
    }
  }else if(kind==='strings'){
    m.box(x,top+.08,z,1.88,.16,.39,ink)
    for(const s of both)n.box(x+s*.85,top+.18,z,.041,.061,.36,elm)
    for(let j=-3;j<=3;j++)n.box(x,top+.215,z+j*.044,1.72,.008,.009,paper)
    for(let j=-6;j<=6;j++)n.box(x+j*.11,top+.165,z+.16,.018,.012,.018,mat)
    height=.22
  }else if(kind==='print'){
    m.box(x,top+.081,z,1.54,.162,.78,elm)
    for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++)n.box(x+i*.146,top+.175,z+j*.127,.083,.029,.068,ink)
  }else if(kind==='reckon'){
    m.box(x,top+.032,z,1.71,.064,.79,mat)
    for(let i=0;i<6;i++)for(let j=0;j<=i;j++)n.box(x-.66+i*.25,top+.083,z-.28+j*.103,.205,.035,.036,i%2?ink:seal)
  }else if(kind==='paper'){
    for(let j=0;j<4;j++)m.box(x+.03*j,top+.044+j*.088,z,w-.34,.088,.82,paper,'paper')
    for(const s of both)n.box(x+s*.57,top+.37,z,.061,.04,.85,oak)
    height=.39
  }else{
    m.box(x,top+.012,z,1.16,.024,.71,paper,'paper')
    for(let i=-3;i<=3;i++)n.box(x+i*.124,top+.027,z,.009,.005,.65,seal)
    m.box(x-.74,top+.052,z,.24,.104,.38,ink)
    n.beam([x-.66,top+.13,z],[x-.07,top+.04,z+.19],.036,.039,elm)
  }
  block(x,z,w,.96,top+height,y)
}

function cot({m,n,block},x,y,z){
  m.box(x,y+.225,z,2.36,.45,1.22,oak)
  m.box(x,y+.505,z,2.33,.11,1.19,mat)
  for(let j=-5;j<=5;j++)n.box(x+j*.18,y+.565,z,.02,.01,1.16,elm)
  m.box(x-.82,y+.677,z,.38,.23,.84,paper,'paper')
  m.box(x+.67,y+.64,z,.88,.16,1.17,indigo)
  n.box(x+.32,y+.72,z,.061,.012,1.17,jade)
  block(x,z,2.36,1.22,y+.8,y)
}

// Rotate both the model and its footprint. Display fronts face the aisle,
// including the two teaching sheets on opposite sides of the entrance.
function inward({m,n,block},x,y,build,geometry){
  const side=x<0?1:3,sign=x<0?1:-1
  for(const out of [m,n])out.face(side,x)
  build({m,n,block:(u,v,w,d,h,lo)=>block(x+sign*v,-sign*u,d,w,h,lo)},0,y,0,geometry)
  for(const out of [m,n])out.face(0)
}
function brushRack({m,n,block},_,y){
  for(const s of both)m.box(s*1.05,1.14,0,.105,1.96,.44,oak)
  m.box(0,2.07,0,2.32,.124,.21,elm)
  m.box(0,.54,0,2.24,.76,.55,elm)
  for(let i=-5;i<=5;i++){
    const x=.185*i
    n.lathe(x,1.07,0,[[0,0],[.063,.17],[.043,.29]],i%2?paper:ink,'wood',7)
    m.box(x,1.69,0,.064,.66,.066,mat)
    n.box(x,1.38,0,.076,.085,.076,seal)
  }
  block(0,0,2.32,.55,2.14,y)
}

export function academyRoom(work,l){
  const {m,n,block}=work,{key,deck:[y,up]}=l
  switch(key){
    case 'brush':
      desk(work,2.43,y,0,2.2,'write')
      inward(work,-2.44,y,brushRack)
      break
    case 'paper':
      for(const s of both){
        desk(work,s*4.2,y,1.19,3.48,'paper')
        desk(work,s*3.18,y,-1.29,2.66,'write')
      }
      break
    case 'books':
      for(const x of [-5,-2.64,2.64,5])casework(work,x,y,-1.62)
      for(const s of both){
        const h=table(m,s*3.4,y,.11,3.45,1.04)
        for(let i=-1;i<=1;i++)volumes(work,s*3.4+i*.93,h,.11,3+i)
        block(s*3.4,.11,3.45,1.04,h+.34,y)
      }
      break
    case 'print':
      for(const s of both){
        desk(work,s*3.35,y,0,2.94,s<0?'print':'write')
        casework(work,s*5.68,y,-2.09)
        bench(work,s*3.35,1.14,2.04)
      }
      break
    case 'loan':
      for(const x of [-4.87,-2.54,0,2.54,4.87])casework(work,x,y,-2.53)
      inward(work,-3.62,y,casework)
      desk(work,3.92,y,.18,2.94,'write')
      break
    case 'gate':
      for(const s of both){
        inward(work,s*3.8,y,chart,s>0)
        bench(work,s*3.8,-1.44,3.48)
      }
      break
    case 'teach':
      for(const z of [-2.49,0,2.49]){
        desk(work,-2.7,y,z,2.43,'write')
        bench(work,-2.7,z+.82,2.08)
      }
      inward(work,-2.84,up,chart,true)
      desk(work,-2.84,up,-1.92,2.33,'reckon')
      bench(work,-2.84,1.51,2.5,up)
      break
    case 'span':
      for(const s of both)for(const t of both){
        m.beam([s*3.53,5.53,t*1.6],[s*2.38,6.34,t*1.6],.14,.14,elm)
        n.box(s*3.41,5.68,t*1.6,.23,.1,.24,mat)
      }
      break
    case 'debate':
      for(const z of [-1.28,1.28])bench(work,-2.4,z,2.3)
      desk(work,-2.4,y,0,2.07,'write')
      inward(work,-2.57,up,casework)
      for(const s of both)desk(work,-2.41,up,s*2.13,2.21,'write')
      break
    case 'strings':
    case 'reckon':
      for(const s of both){
        desk(work,s*(key==='reckon'?3.4:3.13),y,0,2.71,key)
        bench(work,s*3.2,.97,2.06)
      }
      if(key==='reckon')chart(work,0,y,-1.72,true)
      break
    case 'rest':
      for(const z of [-3.42,0,3.42]){
        cot(work,-2.74,y,z)
        m.box(-3.26,1.46,z-1.19,3.48,2.6,.12,elm)
        block(-3.26,z-1.19,3.48,.12,2.76,y)
        desk(work,-2.77,up,z,2.42,'write')
        bench(work,-2.77,z+1.09,2.14,up)
      }
      break
    case 'meal':
      for(const s of both){
        desk(work,s*3.66,y,0,4.05,'meal')
        for(const t of both)bench(work,s*3.66,t*1.02,3.95)
      }
      break
    case 'stove':
      m.box(-3.59,.67,0,3.44,1.02,1.53,0x9e8a72,'stone')
      for(const s of both){
        const x=-3.59+s*.77
        m.lathe(x,1.18,0,[[.42,0],[.64,.23],[.54,.32]],ink,'stone',12)
        m.lathe(x,1.5,0,[[.51,0],[.51,.62],[.21,.77],[0,.77]],mat,'wood',12)
        for(const h of [1.55,1.81,2.06])n.lathe(x,h,0,[[.52,0],[.52,.045]],clay,'wood',12)
        m.box(x,.58,.773,.48,.44,.045,ink)
      }
      block(-3.59,0,3.44,1.53,2.27,y)
      desk(work,3.7,y,0,3.52,'meal')
  }
}
