import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel,screen,apron,rafterEnds} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {taoFlight} from './taoCourtPlan.js'
import {taoRooms} from './taoCourtRooms.js'

const elm=0x925936,red=0x883829,pine=0x32564e,oak=0x512e21,gold=0xc09851
const lime=0xd0bd9c,stone=0xa99b87,paper=0xe9ce99,both=[-1,1]

// Cut an actual stairwell through each deck. The stringers run down to
// the lower floor, preventing entry through the sides of the treads.
function flight(m,n,block,l,i){
  const {x,half,span,hand}=taoFlight(l,i),a=l.w/2,b=l.d/2
  const y=l.deck[i],top=l.deck[i+1]
  function part(x,z,w,d,lo,hi,col){
    m.box(x,(lo+hi)/2,z,w,hi-lo,d,col)
    block(x,z,w,d,hi,lo)
  }
  function guard(x,z,w,d){
    for(const h of [.18,.97])m.box(x,top+h,z,w+.12,.12,d+.12,red)
    const count=Math.ceil((w+d)/.45)
    for(let j=0;j<=count;j++)n.box(x+w*(j/count-.5),top+.57,z+d*(j/count-.5),.075,.83,.075,elm)
    block(x,z,w+.12,d+.12,top+1.03,top)
  }
  for(const t of both){
    const edge=x+t*span/2
    part(0,t*(b+half)/2,l.w,b-half,top-.2,top,elm)
    part((edge+t*a)/2,0,a-t*edge,2*half,top-.2,top,elm)
    part(edge,0,.11,2*half,y,top,oak)
    guard(edge,0,0,2*half)
    part(0,t*b,l.w+.3,.43,top-.36,top,pine)
    part(t*a,0,.34,l.d,top-.3,top,red)
    guard(0,t*b,l.w,0)
    guard(t*a,0,0,l.d)
  }
  guard(x,hand*half,span,0)
  for(let j=0;j<17;j++){
    const z=hand*(half-.3*(j+.5)),h=y+.2*(j+1)
    part(x,z,span,.3,y,h,elm)
    n.box(x,h-.026,z+hand*.121,span,.052,.062,oak)
  }
}

function frame(m,n,far,block,l,t){
  const {w,d,roof,levels,bays,pitch,over}=l,b=d/2,h=roof.eave
  const formal=levels>1||h>4.5,row=t===1?l.front:l.rear
  const post=formal?red:oak,r=formal?.165:.13,head=levels>1?l.deck[1]-.36:h-.51
  for(const out of [m,n,far])out.face(t===1?0:2)
  for(const out of [m,far]){
    out.box(0,h-.31,b,w+.28,.42,.39,formal?pine:oak)
    out.box(0,h-.1,b,w+.39,.13,.41,post)
  }
  block(0,t*b,w,.39,h,h-.52)
  rafterEnds(n,w,b,h,over,roof.wing,formal)
  for(let i=0;i<=bays;i++){
    const u=i*pitch-w/2,x=u*t
    m.lathe(x,.14,b,[[r+.051,0],[r+.054,.11],[r,.24],[r,.29]],stone,'stone',8)
    m.lathe(x,.41,b,[[r,0],[r*.89,h-.54]],post,'wood',8)
    far.box(x,h/2,b,2*r,h,2*r,post)
    block(u,t*b,2*r+.08,2*r+.08,h)
    if(formal||i%2===0)corbel(n,x,h-.2,b+(formal?-.36:-.34),formal,false)
    if(i===bays)continue
    const kind=row[i],v=u+pitch/2,k=t*v,span=pitch-2*r+.03
    if(kind==='D'||kind==='P'){
      if(t===1&&kind==='D'){
        silkLamp(n,k-pitch/2,head+.09,b+.36,.78)
        if(formal)silkLamp(n,k+pitch/2,head+.09,b+.36,.78)
      }
      const low=l.use==='stars'&&v>9
      m.box(k,low?-.28:.008,b+.41,span,low?.64:.144,.34,stone,'stone')
      block(v,t*(b+.41),span,.34,low?.04:.08,low?-.6:0)
      if(low){
        m.box(k,-.35,b+.74,span,.46,.34,stone,'stone')
        block(v,t*(b+.74),span,.34,-.12,-.58)
      }
      continue
    }
    const rail=kind==='R',counter=kind==='C',sill=rail?1.05:counter?1:kind==='W'?1.19:head
    if(rail){
      m.box(k,.35,b,span,.14,.17,red)
      for(let j=-2;j<=2;j++)n.box(k+j*span/6,.69,b,.07,.73,.082,elm)
    }else{
      m.box(k,(sill+.16)/2,b,span,sill-.16,.18,counter?elm:lime,counter?'wood':'lime')
      if(counter)apron(n,k,.62,b+.096,span-.17,false)
      if(kind==='W'){
        m.box(k,(sill+head)/2,b,span,head-sill,.09,paper,'paper')
        screen(n,k,(sill+head)/2,b+.054,span,head-sill,6,formal?2:1)
      }
    }
    m.box(k,sill,b,span,.12,counter?.57:.23,oak)
    const height=counter||rail?sill+.06:head
    block(v,t*b,span,counter?.57:.23,height,.16)
    far.box(k,height/2,b,pitch,height,.15,counter||rail?elm:lime,counter||rail?'wood':'lime')
  }
  for(const out of [m,n,far])out.face(0)
}

// Low hanging skirts leave the interior unobstructed. The upper lantern
// sits on two cross beams. Its four screens catch light above the street.
function observatory(m,n,far,l,cover){
  const {w,d,deck,roof}=l,[a,b]=roof.collar,y=roof.eave+roof.rise
  for(const [i,h] of deck.slice(1).entries()){
    const over=i===0?1.38:i===1?.84:1.04
    cover({hw:w/2+over,hd:d/2+over,eave:h-.44,rise:.76,wing:.44,
      hip:.7,collar:[w/2,d/2],tint:0x526964},'porch')
    for(const s of both)for(let j=0;j<=l.bays;j++){
      n.face(s>0?0:2)
      corbel(n,j*l.pitch-w/2,h-.56,d/2-.16,i===0,false)
    }
    n.face(0)
  }
  const top=y+1.91
  for(const t of both){
    m.box(t*a,roof.eave-.28,0,.31,.39,d+.28,red)
    for(const s of both)m.box(t*a,(top+roof.eave)/2,s*b,.28,top-roof.eave+.44,.28,red)
  }
  for(let i=0;i<4;i++){
    const u=i%2?b:a,v=i%2?a:b
    for(const out of [m,far]){
      out.face(i)
      out.box(0,y+.92,v,2*u,1.88,.15,paper,'paper')
      for(const h of [y,top-.23])out.box(0,h,v,2*u+.31,.33,.36,pine)
    }
    n.face(i)
    for(let j=-1;j<=1;j++){
      const x=j*u*2/3
      screen(n,x,y+.94,v+.081,2*u/3-.12,1.46,6,2)
      m.box(x-u/3,y+.91,v,.14,1.86,.22,red)
      corbel(n,x-u/3,top-.2,v,true,false)
    }
  }
  n.face(0)
  cover({hw:a+1.34,hd:b+1.34,eave:top,rise:3.88,hip:.94,wing:1.04,
    tint:0x476961,bell:true,sweep:.33},'jade')
  // Gilt pierced sun wheel with a vertical jade spindle on the ridge.
  for(const out of [m,far]){
    const peak=top+3.88
    out.lathe(0,peak,0,[[.45,0],[.43,.45],[.2,.67],[.065,.89],[.065,2.38],[0,2.62]],gold,'stone',10)
    const pt=j=>[.79*Math.cos(j*Math.PI/10),peak+1.45+.79*Math.sin(j*Math.PI/10),0]
    for(let i=0;i<20;i++)out.beam(pt(i),pt(i+1),.117,.11,gold,'stone')
  }
}

export function taoCourtKit(art,l){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...p)=>contacts.push(p)
  const {w,d,roof,levels,deck,name}=l
  function cover(r,style){
    const {hw,hd,eave,rise,collar}=r,inset=collar?.map(x=>2*x)
    tiledRoof(m,2*hw,2*hd,rise,style,eave,0,inset,false,0,0,false,0,r,l.over)
    tiledRoof(far,2*hw,2*hd,rise,'house',eave,0,inset,false,0,0,false,0,
      {hip:r.hip||.07,wing:r.wing,tint:r.tint,sweep:r.sweep})
    block(0,0,2*hw,2*hd,eave+rise,eave-.32,r)
  }
  cover(roof,levels===4?'jade':roof.eave>=5?'slate':'house')
  if(levels===4)observatory(m,n,far,l,cover)
  const plinth=l.use==='stars'?.83:.39
  for(const out of [m,far])out.box(0,.16-plinth/2,0,w+.5,plinth,d+.5,stone,'stone')
  if(l.use==='stars'){
    for(let i=0;i<2;i++){
      const x=w/2+.44+i*.38,h=-.02-.18*i
      m.box(x,(h-.65)/2,0,.38,h+.65,d,stone,'stone')
      block(x,0,.38,d,h,-.65)
    }
  }
  block(0,0,w+.5,d+.5,.16)
  for(const t of both){
    frame(m,n,far,block,l,t)
    const x=t*w/2,head=deck[1]??roof.eave
    if(!l.ends){
      for(const out of [m,far]){
        out.box(x,.39,0,.29,.55,d,stone,'stone')
        out.box(x,(head+.64)/2,0,.19,head-.64,d,lime,'lime')
      }
      block(x,0,.29,d,head)
    }
    for(let i=1;i<levels;i++){
      const y=deck[i]
      far.box(0,y+.27,t*d/2,w,1.4,.21,red)
      far.box(x,y+.27,0,.23,1.4,d,red)
      // Alternate solid and open ends on the galleries. Keep a view
      // of the north gate from the entire top level of the tower.
      if(l.use==='library'||l.use==='banner'||levels===4&&i===2){
        const h=(deck[i+1]??roof.eave)-y-1.37
        m.box(x,y+1+h/2,0,.12,h,d,paper,'paper')
        block(x,0,.16,d,y+1+h,y+1)
        n.face(t===1?1:3)
        screen(n,0,y+1+h/2,w/2+.065,d,h,15,1)
        n.face(0)
      }
    }
  }
  for(let i=0;i<=l.bays;i++)m.box(i*l.pitch-w/2,roof.eave-.31,0,.19,.34,d+.44,oak)
  for(let i=0;i<levels-1;i++)flight(m,n,block,l,i)
  taoRooms(m,n,block,l)
  return {body:m.finish(name),detail:n.finish(name+'·细作'),shell:far.finish(name+'·屋影'),contacts}
}
