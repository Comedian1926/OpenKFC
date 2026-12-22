import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {screen,corbel,rafterEnds} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table} from '../architecture/shops.js'

const oak=0x532e23,elm=0x915939,red=0x953e2b,stone=0x908371,lime=0xd3c2a5
const gold=0xc79953,paper=0xe5ce9d,blue=0x304b68,jade=0x3e6a62
const silks=[blue,red,jade,gold,0x966064],signs=[-1,1],floor=.16,storey=3.2

// The warp runs from the low beam up through a suspended heddle to the
// breast beam. The shuttle lies crosswise on the finished web.
function loom(m,n,block,x,color){
  for(const s of signs){
    m.box(x+s*.91,1.36,0,.14,2.4,.16,oak)
    m.box(x+s*.91,.43,0,.16,.19,3.5,elm)
    for(const t of signs)m.box(x+s*.91,.67,t*1.52,.14,1.02,.16,elm)
    n.box(x+s*.41,.31,.76,.16,.08,1.16,elm)
  }
  for(const [y,z] of [[2.52,0],[.87,-1.52],[1.13,1.52]])m.box(x,y,z,2.14,.15,.16,oak)
  for(const h of [.86,1.76])n.box(x,h,0,1.58,.077,.096,elm)
  for(let i=-8;i<=8;i++){
    const u=x+i*.088
    n.beam([u,.92,-1.52],[u,1.13+i%2*.13,0],.023,.021,paper)
    n.box(u,1.31,0,.018,.89,.018,gold)
  }
  for(const s of signs)n.box(x+s*.74,2.11,0,.028,.73,.028,gold)
  m.box(x,1.16,.8,1.48,.037,1.56,color,'loom')
  m.box(x,.91,1.61,1.48,.54,.042,color,'loom')
  n.box(x-.12,1.22,.67,.72,.073,.118,elm)
  block(x,0,2.14,3.5,2.6,floor)
}

function reel(m,n,block,x){
  // Two hexagonal end frames rotate around a single supported spindle.
  const point=(i,s,r)=>[x+r*Math.cos(i*Math.PI/3),1.43+r*Math.sin(i*Math.PI/3),s*.47]
  for(const s of signs){
    m.box(x,.28,s*.68,1.87,.24,.18,oak)
    m.box(x,.95,s*.68,.15,1.58,.18,elm)
    for(let i=0;i<6;i++){
      m.beam(point(i,s,0),point(i,s,.92),.078,.081,elm)
      m.beam(point(i,s,.92),point(i+1,s,.92),.087,.083,oak)
      if(s<0)continue
      m.beam(point(i,-1,.92),point(i,1,.92),.087,.087,elm)
      for(const t of [-.54,-.27,.34])
        n.beam(point(i,t,.97),point(i+1,t,.97),.13,.044,paper)
    }
  }
  m.box(x,1.43,0,.1,.12,1.94,oak)
  n.box(x,1.65,.95,.08,.46,.08,elm)
  n.box(x,1.86,1.1,.064,.067,.35,oak)
  block(x,.14,2,2.29,2.37,floor)
}

// Doubled selvedges and the heavier dipped hem break up the hanging
// strips. Draw both sides as the galleries can be crossed end to end.
function silk(m,x,y,z,w,h,color){
  function at(i,t){
    const fold=Math.sin(i*1.76+t*.54)
    return [x+w*(i/8-.5),y-h*t+.045*t*fold,z+(.025+.09*t)*fold]
  }
  for(let i=0;i<8;i++)for(const [a,b,tint] of [[0,.88,color],[.88,.91,gold],[.91,1,color]]){
    const A=at(i,b),B=at(i+1,b),C=at(i+1,a),D=at(i,a)
    m.quad('loom',tint,A,B,C,D)
    m.quad('loom',tint,B,A,D,C)
  }
}
function goods(m,n,block,{use,w,d,h}){
  for(const s of signs){
    const x=s*w/3
    if(use==='loom')loom(m,n,block,x,s<0?blue:red)
    if(use==='reel')reel(m,n,block,x)
    if(use==='dye'){
      for(const t of signs){
        const z=t*1.37
        m.lathe(x,floor,z,[[.76,0],[1,.51],[.94,1.04],[.81,1.04],[.77,.87]],0x715043,'stone',12)
        m.lathe(x,floor,z,[[.81,.88],[0,.88]],t===1?blue:jade,'glaze',12)
        n.beam([x-.31,.99,z],[x+.69,2.21,z+.36],.086,.086,elm)
        block(x,z,2,2,1.21,floor)
      }
      m.box(x,3.33,0,2.82,.12,.12,oak)
      for(const t of signs)m.box(x+t*1.29,(h+3.1)/2,0,.064,h-3.1,.07,oak)
      silk(m,x,3.33,0,1.68,1.98,s<0?blue:jade)
      block(x,0,2.75,.17,3.39,1.32)
    }
    if(use==='dry'){
      for(const t of signs){
        const z=t*(d/2-.42)
        m.box(x,3.04,z,3.82,.104,.11,oak)
        for(const a of signs)m.box(x+a*1.76,3.33,z,.07,.63,.07,elm)
        for(let i=0;i<3;i++)silk(m,x+(i-1)*1.22,3.04,z,1.11,2.18-.24*i,silks[i+1+s])
        block(x,z,3.77,.24,3.13,.81)
      }
    }
    if(use==='chest'||use==='pack'){
      const rows=use==='chest'?3:1
      for(const t of signs){
        const z=t*(d/2-.65),width=use==='pack'?1.49:2.22
        for(let j=0;j<rows;j++){
          const y=floor+.29+j*.58
          m.box(x,y,z,width,.58,.96,j===1?elm:oak)
          for(const a of signs)n.box(x+a*width*.3,y,z,.064,.59,.98,gold)
          n.box(x,y,z-t*.489,.17,.33,.022,paper,'paper')
        }
        block(x,z,width,.97,floor+rows*.58,floor)
      }
    }
    if(use==='cord'||use==='measure'||use==='home'||use==='exchange'){
      if(use==='home'&&s>0)continue
      const u=use==='exchange'||use==='home'?s*2.71:x
      const span=use==='cord'?1.88:2.36
      const y=table(m,u,floor,.8,span,.98)
      for(let i=0;i<4;i++){
        const a=u+span*(i-1.5)*.218
        for(let j=0;j<=i%3;j++)n.box(a,y+.063+.126*j,.79,span*.2,.122,.76,silks[i+j],'loom')
        n.box(a,y+.129*(1+i%3),.79,.046,.018,.78,gold)
      }
      block(u,.8,span,.98,y+.39,floor)
      if(use==='cord'){
        m.box(x,2.94,-.92,2.13,.12,.16,elm)
        for(const t of signs)m.box(x+t*.96,1.57,-.92,.09,2.82,.13,oak)
        for(let i=-3;i<=3;i++)silk(n,x+i*.24,2.93,-.92,.171,1.64+.12*(i%3),silks[(i+3)%5])
        block(x,-.92,2.13,.23,3,floor)
      }else{
        m.box(u,2.66,-1.24,span,.12,.14,oak)
        for(const t of signs)m.box(u+t*(span/2-.07),1.41,-1.24,.1,2.5,.14,elm)
        silk(m,u,2.66,-1.24,span-.39,1.78,s===1?red:blue)
        block(u,-1.24,span,.25,2.72,floor)
        n.box(u,y+.025,1.24,span,.047,.084,elm)
        for(let i=0;i<=20;i++)n.box(u+(i/20-.5)*(span-.12),y+.052,1.24,.017,.01,i%5?.044:.08,paper)
      }
    }
  }
}

// The same 16 risers serve a two-storey household and the two opposing
// flights of the guild. No floor, handrail or transom cuts a stair landing.
function upstairs(m,n,block,{w,d,levels}){
  const a=w/2,b=d/2
  for(let level=1;level<levels;level++){
    const y=floor+level*storey,hand=level===1?1:-1,x=hand*5.1
    function deck(l,r,p,q){
      const u=(l+r)/2,v=(p+q)/2
      m.box(u,y-.1,v,r-l,.2,q-p,elm)
      block(u,v,r-l,q-p,y,y-.2)
    }
    deck(-a,a,-b,-2.4)
    deck(-a,a,2.4,b)
    deck(-a,x-1,-2.4,2.4)
    deck(x+1,a,-2.4,2.4)
    for(const h of [.12,.99])m.box(x,y+h,hand*2.4,2,.11,.114,oak)
    for(let j=1;j<5;j++)n.box(x+j*.4-1,y+.54,hand*2.4,.073,.93,.073,elm)
    block(x,hand*2.4,2,.114,y+1.05,y)
    for(const s of signs){
      const u=x+s
      for(const h of [.12,.99])m.box(u,y+h,0,.114,.11,4.8,oak)
      for(let j=0;j<=10;j++)n.box(u,y+.54,j*.48-2.4,.073,.93,.073,elm)
      m.box(u,y-storey/2,0,.14,storey,4.8,lime,'lime')
      block(u,0,.14,4.8,y+1.05,y-storey)
    }
    for(let i=0;i<16;i++){
      const z=hand*(2.25-i*.3),top=y-storey+.2*(i+1)
      m.box(x,(y-storey+top)/2,z,2,.2*(i+1),.3,elm)
      n.box(x,top-.027,z+hand*.122,2,.054,.056,oak)
      block(x,z,2,.3,top,y-storey)
    }
    for(const s of signs){
      m.box(0,y-.16,s*b,w+.37,.31,.43,red)
      m.box(0,y+.91,s*b,w,.125,.16,oak)
      for(let i=0;i<32;i++)n.box(w*((i+.5)/32-.5),y+.44,s*b,.074,.91,.08,elm)
      block(0,s*b,w,.23,y+.98,y-.31)
    }
    if(level===levels-1){
      const u=hand===1?-3.4:3.4
      m.box(u,y+.25,0,2.12,.5,3.05,oak)
      m.box(u,y+.56,0,2.05,.12,2.97,jade,'loom')
      n.box(u,y+.72,-1.09,1.27,.22,.4,paper,'loom')
      block(u,0,2.12,3.05,y+.83,y)
      m.box(u/2,y+1.23,-.39,.11,2.46,3.64,elm)
      block(u/2,-.39,.11,3.64,y+2.46,y)
    }else{
      const top=table(m,2.58,y,0,1.94,1.12)
      for(let j=0;j<4;j++)n.box(2.58,top+.064+.128*j,0,1.52,.128,.84,silks[j],'loom')
      block(2.58,0,1.94,1.12,top+.52,y)
    }
  }
}

export function stoneLaneKit(art,lot){
  const {name,w,d,h,over,use,bays,levels,hip,rise,wing,width}=lot
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const a=w/2,b=d/2,pitch=w/bays,high=levels>1,open=use==='pack'||use==='dry'
  const roof={hw:a+over,hd:b+over,eave:h,rise,hip,wing,tint:high?0x5a7073:open?0x807c71:0x737877}
  if(!hip)Object.assign(roof,{gable:use==='loom'?'loft':'brick',local:true,lined:true})
  if(high)roof.sweep=levels===3?.28:.13
  tiledRoof(m,roof.hw*2,roof.hd*2,rise,high?'slate':'house',h,0,null,false,0,0,false,0,roof,over)
  block(0,0,2*roof.hw,2*roof.hd,h+rise,h-.4,roof)
  tiledRoof(far,2*roof.hw,2*roof.hd,rise,'house',h,0,null,false,0,0,false,0,
    {...roof,gable:null,hip:hip||.06,sweep:0})
  m.box(0,0,0,w+.54,.32,d+.54,stone,'stone')
  block(0,0,w+.54,d+.54,floor)

  for(const s of signs){
    const z=s*b,lintel=high?2.94:h-.51
    if(!open){
      m.box(s*a,h/2,0,.19,h,d,lime,'lime')
      m.box(s*a,.43,0,.24,.54,d,stone,'stone')
      block(s*a,0,.22,d,h)
      far.box(s*(w+width)/4,h/2,0,(w-width)/2,h,d,lime,'lime')
    }
    m.box(0,h-.27,z,w+.46,.38,.36,high?jade:oak)
    if(high)m.box(0,3.07,z,w+.21,.26,.4,oak)
    block(0,z,w,.36,high?3.2:h,lintel)
    far.box(0,h-.32,z,w+.26,.46,.37,oak)
    for(let j=1;j<levels;j++)far.box(0,floor+storey*j,z,w+.31,.49,.44,red)
    n.face(s>0?0:2)
    if(use!=='pack')rafterEnds(n,w,b,h,over,wing,high)
    for(let i=0;i<=bays;i++){
      const x=i*pitch-a
      m.box(x,h/2,z,.24,h,.24,high?red:elm)
      block(x,z,.24,.24,h)
      n.box(x,.29,b,.33,.26,.33,stone,'stone')
      if(high||use==='measure')corbel(n,x,h-.16,b-.16,high,false)
      if(open)far.box(x,h/2,z,.23,h,.23,elm)
      if(i===bays||i===(bays-1)/2||open)continue
      const u=x+pitch/2,low=use==='chest'?2.04:1.03
      m.box(u,(floor+low)/2,z,pitch,low-floor,.17,use==='chest'?oak:elm)
      m.box(u,(low+lintel)/2,z,pitch,lintel-low,.071,paper,'paper')
      m.box(u,low,z,pitch,.104,.23,oak)
      block(u,z,pitch,.22,lintel,floor)
      screen(n,s*u,(low+lintel)/2,b+.06,pitch-.2,lintel-low,6,high?2:1)
    }
    if(s===1&&(high||use==='measure'||use==='cord'))silkLamp(n,-pitch/2,high?3.14:h-.31,b+.36,.8)
    n.face(0)
    m.box(0,.01,s*(b+.55),width,.14,.56,stone,'stone')
    block(0,s*(b+.55),width,.56,.08,-.06)
  }
  for(let j=0;j<=bays;j++)m.box(j*pitch-a,h-.24,0,.17,.33,d+.89,oak)
  goods(m,n,block,lot)
  upstairs(m,n,block,lot)
  return {body:m.finish(name),detail:n.finish(name+'·细部'),shell:far.finish(name+'·远檐'),contacts}
}
