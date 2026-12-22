import {place,rng} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {carving} from '../architecture/guilds.js'
import {hanging,porcelain,table,teaService} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'

const {sin,cos,PI}=Math
const oak=0x73442c,bamboo=0xb17e42,flax=0xe0b775
// In local metres the stall faces +Z. Its four posts share the same
// coordinates as the obstacle list, leaving a passage behind the counter.
function shelter(m,w,h,cloth,row,post){
  const reach=1.29
  m.hanging(([x,,z])=>z>reach+.012?1:.54*cos(PI*z/(2*reach))*cos(PI*x/w),.29)
  const edge=(u,v)=>[(u-.5)*w,h+.58*(1-v)-.19*sin(v*PI)-.13*sin(u*PI)
    +.036*sin(u*PI*12)*sin(v*PI)+.089*(u-.5),reach*(2*v-1)]
  for(let j=0;j<6;j++){
    for(let k=0;k<6;k++){
      const u=(j+k/6)/6,b=u+1/36
      const left=.25*row+.007+.236*k/6,right=left+.236/6
      for(let i=0;i<5;i++){
        const v=i/5,next=v+.2
        m.quad('loom',cloth,edge(u,next),edge(b,next),edge(b,v),edge(u,v),[left,.986-.69*next,right,.986-.69*v])
      }
      const hem=(u,t)=>{
        const [x,y,z]=edge(u,1)
        return [x,y-.133-.127*sin(t*PI),z+.046+.026*sin(t*PI)]
      }
      const a=hem(u,k/6),c=hem(b,(k+1)/6)
      m.quad('loom',cloth,a,c,edge(b,1),edge(u,1),[left,.015,right,.29])
      m.beam(a,c,.016,.024,flax,'detail:wood')
    }
  }
  m.hanging()
  for(const s of [-1,1]){
    const x=s*(w*.5-.105)
    m.beam(edge(s>0?1:0,0),edge(s>0?1:0,1),.069,.072,oak)
    for(const t of [-1,1]){
      const z=t*(reach-.119),y=h+(t<0?.58:0)+s*.044
      post(x,z,y+.16)
      m.lathe(x,0,z,[[.127,0],[.127,.154],[.065,.21],[.049,y+.109],[0,y+.168]],bamboo)
      m.beam([x,y-.62,z],[x-s*.564,y-.107,z],.057,.057,oak)
      for(let i=0;i<4;i++)m.lathe(x,y-.186+i*.03,z,[[.073,0],[.073,.022]],flax,'detail:wood')
    }
    m.beam(edge(0,s>0?1:0),edge(1,s>0?1:0),.076,.089,oak)
  }
  const along=row%2?1:-1
  silkLamp(m,along*(w/2-.33),h-.12,reach+.2,.674)
  m.box(-along*(w/2-.37),h-.207,reach-.075,.756,.089,.153,oak)
  hanging(m,-along*(w/2-.37),h-.22,reach-.046,.57,1.015,row,.061,true)
}

function counter(m,w,row){
  const y=table(m,0,0,.732,w,.83,row!==0)
  carving(m,3,0,.612,1.101,1.047,.172)
  if(row===0){
    // Wrapped bolts and a row of wound bobbins.
    m.box(-.43,y+.102,.569,.641,.204,.31,oak)
    for(let i=0;i<5;i++){
      const x=(i<3?i-1:i-3.5)*.272-.43,z=i<3?.879:.569
      const b=y+(i<3?0:.203)
      m.lathe(x,b,z,[[.122,0],[.13,.027],[.128,.448],[.12,.47],[.042,.47],[.04,.39]],
        [0x477770,0xc67558,0xd9bb7a,0x873533,0x637d85][i],'damask',12)
      m.lathe(x,b+.213,z,[[.132,0],[.132,.031]],flax,'wood')
    }
    for(let i=0;i<7;i++){
      const x=.176+.204*(i%4),z=.902-.35*Math.floor(i/4)
      m.lathe(x,y,z,[[.09,0],[.086,.025],[.069,.036],[.069,.21],[.09,.22],[.086,.24],[0,.24]],i%2?bamboo:oak)
    }
    return
  }
  if(row===2){
    const rand=rng(423)
    for(let i=-1;i<=1;i++){
      const x=.654*i
      m.lathe(x,y,.753,[[.211,0],[.31,.123],[.294,.124],[.226,.051],[0,.051]],bamboo,'reed',14)
      for(let j=0;j<38;j++){
        const a=j*2.4,r=.24*Math.sqrt(rand())
        m.lathe(x+cos(a)*r,y+.151-.29*r,.753+sin(a)*r,[[.042,-.03],[.044,0],[0,.049]],
          [0x697737,0xab3822,0xe2a946][i+1],'detail:leaf',5)
      }
    }
    return
  }
  teaService(m,-.42,y,.821)
  for(let k=0;k<3;k++)porcelain(m,.247+.235*k,y,.56+.233*(k%2),.129,k===0?.323:.235,k===1?0x4a3929:0x92ad8e)
}

function laundry({town,materials,obstacle,shade}){
  const m=meshWriter(materials)
  const line=t=>[4.6*t-2.3,2.89-.276*sin(PI*t)+.123*t,.77+.08*t]
  for(let i=0;i<16;i++)m.beam(line(i/16),line((i+1)/16),.019,.019,bamboo)
  for(const s of [-1,1]){
    const top=line(s>0?1:0)
    m.beam([top[0],top[1]-.12,-.032],top,.08,.071,oak,'wood',true)
    m.beam([top[0],top[1]-.629,0],top,.065,.059,oak)
  }
  for(let i=0;i<4;i++){
    const [x,y,z]=line(.132+i*.237)
    hanging(m,x,y-.03,z,.77+.094*(i%2),[1.31,.76,1.41,1.13][i],i,.077,true)
  }
  for(let i=0;i<3;i++){
    const x=.786+i*.568
    porcelain(m,x,.016,.683,.253,.46+i*.111,i===0?0x95653c:0x577063)
  }
  for(const s of [-1,1])m.beam([-1.674+s*.25,.02,1.061],[-1.674+s*.25,3.33,.195],.069,.072,oak,'wood',true)
  for(let j=1;j<=9;j++)m.box(-1.674,.336*j,1.061-.088*j,.524,.057,.072,bamboo)
  place(town,m.finish('後巷曬場'),-26.62,0,34.5)
  obstacle(-28.294,35.179,.58,.893,3.33)
  obstacle(-25.265,35.183,1.689,.53,.73)
  shade(-25.265,35.183,2.62,1.31)
}

export function marketArcade(ctx){
  const {town,materials,obstacle,shade}=ctx
  // (side, distance down street, width, front beam, fabric, pattern)
  for(const [s,z,w,h,cloth,row] of [[1,44.72,3.63,3.06,0xb6ccc6,0],[-1,68.92,3.24,3.19,0xd6ac72,1],
    [1,70.21,4.08,2.88,0x99c5ab,2],[-1,85.27,3.82,3.02,0xe5c490,3]]){
    const m=meshWriter(materials),x=5.45*s
    shelter(m,w,h,cloth,row,(a,b,y)=>obstacle(x-s*b,z+s*a,.206,.206,y))
    const offset=row===0?.309:0
    m.face(0,0,offset)
    const width=w-(row===3?1.25:.87)
    counter(m,width,row)
    place(town,m.finish('街棚'),x,0,z,-s*PI/2)
    obstacle(x,z,2.59,w,h+.61,h-.29)
    obstacle(x-s*(.732+offset),z,.83,width,row===0?1.468:1.08)
    shade(x,z,3.95,w+1.39)
    shade(x-s*(.732+offset),z,1.422,w)
  }
  laundry(ctx)
}
