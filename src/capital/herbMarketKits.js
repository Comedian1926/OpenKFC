import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {apron,corbel,screen,rafterEnds} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {herbStair} from './herbMarketPlan.js'
import {furnish,plant} from './herbMarketGoods.js'

const dark=0x4a3025,cedar=0x905538,green=0x355951,red=0x813929
const stone=0xa19885,lime=0xdfd1b5,gold=0xc39b5e,both=[-1,1]

function kit(art){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...part)=>contacts.push(part)
  const finish=name=>({body:m.finish(name),detail:n.finish(name+'·细作'),shell:far.finish(name+'·远景'),contacts})
  return {m,n,far,block,finish}
}

function rail({m,n,far,block},x,z,w,d,y){
  for(const out of [m,far])out.box(x,y+.96,z,w+.14,.12,d+.14,green)
  m.box(x,y+.19,z,w+.1,.107,d+.1,dark)
  const count=Math.ceil((w+d)/.56)
  for(let i=0;i<=count;i++){
    const u=x+w*(i/count-.5),v=z+d*(i/count-.5)
    m.box(u,y+.51,v,.088,.94,.088,cedar)
    if(i===count)continue
    n.beam([u,y+(i%2?.87:.27),v],[u+w/count,y+(i%2?.27:.87),v+d/count],.05,.049,cedar)
  }
  block(x,z,w+.14,d+.14,y+1.02,y)
}

function loft(work,l){
  const {m,far,block,n}=work,{w,d,deck:[base,y]}=l
  const {x,width,half,steps}=herbStair,run=2*half/steps
  function board(u,v,a,b){
    m.box(u,y-.1,v,a,.2,b,cedar)
    block(u,v,a,b,y,y-.2)
  }
  far.box(0,y-.1,0,w,.2,d,cedar)
  for(const t of both){
    const edge=x+t*width/2
    board((edge+t*w/2)/2,0,w/2-t*edge,half*2)
    board(0,t*(d/2+half)/2,w,d/2-half)
    m.box(edge,(base+y)/2,0,.09,y-base,half*2,dark)
    block(edge,0,.09,half*2,y,base)
    rail(work,edge,0,0,half*2,y)
    rail(work,0,t*d/2,w,0,y)
    rail(work,t*w/2,0,0,d,y)
    for(const out of [m,far]){
      out.box(0,y-.13,t*d/2,w+.48,.29,.39,red)
      out.box(t*w/2,y-.13,0,.39,.29,d,red)
      out.box(0,y-.03,t*d/2,w+.58,.072,.5,gold)
    }
  }
  rail(work,x,half,width,0,y)
  for(let i=1;i<=steps;i++){
    const h=base+(y-base)*i/steps,z=half-(i-.5)*run
    m.box(x,(h+base)/2,z,width,h-base,run,cedar)
    n.box(x,h-.025,z+run/2-.023,width,.05,.046,dark)
    block(x,z,width,run,h,base)
  }
}

function face(work,l,t){
  const {m,n,far,block}=work,{w,d,bays,pitch,roof,formal,deck,ends}=l
  const b=d/2,h=roof.eave,head=deck[1]?deck[1]-.31:h-.49
  const row=t===1?l.front:l.rear,r=formal?.143:.117
  for(const out of [m,n,far])out.face(t===1?0:2)
  for(const out of [m,far]){
    out.box(0,h-.31,b,w+.37,.36,.32,formal?green:dark)
    out.box(0,h-.096,b,w+.42,.08,.38,cedar)
  }
  block(0,t*b,w+.37,.32,h,h-.49)
  rafterEnds(n,w,b,h,l.over,roof.wing,formal)
  for(let i=0;i<=bays;i++){
    const u=i*pitch-w/2,x=t*u
    m.lathe(x,.16,b,[[r+.052,0],[r+.052,.09],[r+.023,.15],[r,.23]],stone,'stone',8)
    m.lathe(x,.38,b,[[r,0],[r*.88,h-.57]],formal?red:dark,'wood',9)
    far.box(x,h/2,b,2*r,h,2*r,formal?red:dark)
    block(u,t*b,2*r+.102,2*r+.102,h)
    corbel(n,x,h-.19,b+l.over-(formal?1.06:.84),formal,false)
    if(i===bays)continue
    const kind=row[i],v=u+pitch/2,k=t*v,a=pitch-2*r+.018
    if(kind==='D'){
      if(ends)continue
      m.box(k,.034,b+.365,a,.1,.34,stone,'stone')
      block(v,t*(b+.365),a,.34,.084)
      m.box(k,.189,b,a,.058,.185,dark)
      block(v,t*b,a,.185,.218)
      for(const s of both){
        const edge=k+s*(a/2-.057)
        m.box(edge,(head+.16)/2,b,.114,head-.16,.235,cedar)
        n.box(edge,.35,b,.129,.23,.249,gold)
        if(t>0&&formal)silkLamp(n,k+s*pitch/2,head+.11,b+.43,.72)
      }
      m.box(k,head-.071,b,a,.142,.23,green)
      block(v,t*b,a,.23,head,head-.142)
    }else if(kind!=='R'){
      const sale=kind==='C',light=kind==='W',sill=sale?1.04:light?1.13:head
      m.box(k,(.16+sill)/2,b,a,sill-.16,.18,sale?cedar:lime,sale?'wood':'lime')
      if(sale)apron(n,k,.62,b+.096,a-.16,true)
      if(light){
        m.box(k,(head+sill)/2,b,a,head-sill,.071,0xe4d4ae,'paper')
        screen(n,k,(head+sill)/2,b+.04,a,head-sill,6,formal?2:1)
        for(let j=-2;j<=2;j++)n.box(k+j*a/6,(head+sill)/2,b-.06,.045,head-sill,.059,dark)
      }
      m.box(k,sill,b,a,.112,sale?.74:.23,dark)
      const top=sale?sill+.056:head
      block(v,t*b,a,sale?.74:.23,top,.16)
      far.box(k,top/2,b,a,top,.18,sale?cedar:lime,sale?'wood':'lime')
    }
  }
  for(const out of [m,n,far])out.face(0)
  for(let i=0;i<bays;i++)if(row[i]==='R')rail(work,(i+.5)*pitch-w/2,t*b,pitch-.26,0,.16)
}

export function herbHouse(art,l){
  const work=kit(art),{m,far,block}=work,{w,d,roof,formal}=l
  const {hw,hd,eave,rise}=roof
  for(const out of [m,far]){
    // The walkable cap in travel.top occupies the last 2.4% of each pitch.
    const writer={...out,box(x,y,z,w,h,d,color,layer){
      if(layer==='stone'&&y>eave+rise)d=Math.min(d,.046*hd)
      out.box(x,y,z,w,h,d,color,layer)
    }}
    const shape=out===m?roof:{...roof,local:false}
    tiledRoof(writer,2*hw,2*hd,rise,out===m&&formal?'slate':'house',eave,0,null,false,0,0,false,0,shape,l.over)
    out.box(0,-.116,0,w+.36,.47,d+.36,stone,'stone')
  }
  block(0,0,2*hw,2*hd,eave+rise,eave-.33,roof)
  m.box(0,.139,0,w+.33,.042,d+.33,cedar)
  block(0,0,w+.36,d+.36,.16)
  for(const t of both){
    face(work,l,t)
    const x=t*w/2,h=l.deck[1]??eave
    m.box(x,eave-.31,0,.27,.36,d+.3,dark)
    block(x,0,.27,d+.3,eave,eave-.49)
    if(l.ends)continue
    for(const out of [m,far]){
      out.box(x,.38,0,.3,.46,d-.18,stone,'stone')
      out.box(x,(h+.4)/2,0,.19,h-.74,d-.15,lime,'lime')
      out.box(x,.62,0,.24,.127,d-.15,dark)
    }
    block(x,0,.3,d,h)
    if(l.tower){
      m.box(x,(h+eave)/2,0,.21,eave-h,.21,red)
      block(x,0,.21,.21,eave,h)
    }
  }
  if(l.tower)loft(work,l)
  for(let i=1;i<l.bays;i++)m.box(i*l.pitch-w/2,eave-.29,0,.186,.31,d+.34,dark)
  furnish(work,l)
  return work.finish(l.name)
}

export function herbWall(art,w,h,open){
  const {m,far,n,block,finish}=kit(art)
  for(const out of [m,far]){
    out.box(0,.086,0,w,.51,.37,stone,'stone')
    out.box(0,h-.19,0,w,.082,.46,dark)
    for(const t of both)out.beam([0,h-.036,0],[0,h-.178,t*.28],w,.086,0x646c6b,'tiles',true)
    out.box(0,h-.042,0,w,.1,.138,0x79817e,'stone')
    if(!open)out.box(0,h/2+.06,0,w,h-.45,.237,lime,'lime')
    else{
      out.box(0,.586,0,w,.49,.235,lime,'lime')
      out.box(0,h-.287,0,w,.14,.24,green)
      const count=Math.ceil(w/2.6)
      for(let i=0;i<=count;i++){
        const x=(w-.26)*(i/count-.5)
        out.box(x,h/2+.21,0,.25,h-.75,.28,lime,'lime')
        if(i===count||out===far)continue
        const a=(w-.26)/count
        for(let j=0;j<6;j++)n.beam([x+j*a/6,j%2?.817:h-.34,0],[x+(j+1)*a/6,j%2?h-.34:.817,0],.071,.073,cedar)
      }
      out.box(0,.826,0,w,.075,.28,green)
    }
  }
  block(0,0,w,.37,h)
  return finish('药院·瓦墙')
}

export function herbBed(art,bed){
  const work=kit(art)
  plant(work,bed)
  return work.finish('药圃·畦田')
}
