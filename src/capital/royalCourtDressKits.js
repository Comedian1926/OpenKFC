import {facing} from './bearing.js'

const red=0x9e3224,dark=0x50271f,elm=0x94603a,gold=0xe4b467,jade=0x275c59
const stone=0xc4b79f,ash=0x8b8477,cream=0xffdda2,both=[-1,1],tau=Math.PI*2
const {sin,cos}=Math

// A suspended border shares all edge vertices with the folded field.
// The lower hem has some freedom, while the rail has zero displacement.
function cloth(m,at,cols,rows,dye,length){
  const top=at(0,0)[1]
  m.hanging(([,y])=>Math.max(0,(top-y)/length),Math.min(length,1.38))
  for(let i=0;i<cols;i++)for(let j=1;j<rows.length;j++){
    const a=i/cols,b=(i+1)/cols,u=rows[j-1],v=rows[j]
    const c=j===rows.length-1?gold:j===1?jade:dye
    m.quad('windCloth',c,at(a,v),at(b,v),at(b,u),at(a,u),[a,1-v,b,1-u])
  }
  m.hanging()
}

function curtain({m,n,far,low,block},{kind,count}){
  const full=kind==='veil',pitch=full?3.62:3.35,w=count*pitch,h=full?4.95:4.18
  const dye=full?0xb33825:0x477b74
  for(let i=0;i<=count;i++){
    const x=i*pitch-w/2
    m.box(x,.17,0,.65,.34,1.56,ash,'stone')
    m.box(x,h/2+.2,0,.21,h,.21,red)
    for(const s of both)m.beam([x,.33,s*.62],[x,1.47,0],.116,.116,dark)
    m.lathe(x,h,0,[[.21,0],[.25,.14],[.13,.26],[.19,.45],[0,.72]],gold,'gilt',8)
    n.box(x,h-.13,0,.37,.27,full?.81:.33,jade)
    n.box(x,.37,0,.49,.11,1.32,stone,'stone')
    far.box(x,(h+.53)/2,0,.24,h+.53,.24,red)
    block(x,0,.65,1.56,.34)
    block(x,0,.25,.25,h+.72,.34)
    block(x,0,.14,1.12,1.12,.34)
    if(i===count)continue
    const centre=x+pitch/2,span=pitch-.21
    // Open swags hang above a rigid brocade screen. The full-height
    // version is pleated on both sides of a low stretcher.
    const fall=full?h-.57:1.35
    function at(t,f){
      const fold=sin(t*tau*4),arc=sin(t*Math.PI)
      const drop=full?fall-.23*arc:fall*(.38+.61*arc)
      return [x+.105+t*span,h-.09-f*drop,.04+f*(.11*fold+.13*arc)]
    }
    cloth(m,at,low?12:20,[0,.078,.32,.63,.93,1],dye,fall)
    if(!full){
      m.box(centre,1.52,0,span,2.15,.13,dark)
      for(const s of both){
        m.quad('courtSilk',0xfff4d0,[centre-s*1.45,.56,s*.073],[centre+s*1.45,.56,s*.073],
          [centre+s*1.45,2.48,s*.073],[centre-s*1.45,2.48,s*.073])
        n.box(centre,2.55,s*.083,span,.078,.077,gold,'gilt')
      }
    }else{
      // Gilt cords gathered into downward loops, attached to the fixed rail.
      for(const s of both)for(let j=0;j<6;j++){
        const pt=t=>[x+t*pitch,h-.14-.83*sin(t*Math.PI),s*.35]
        n.beam(pt(j/6),pt((j+1)/6),.043,.043,gold,'gilt')
      }
    }
    m.box(centre,.44,0,pitch,.19,.22,red)
    far.box(centre,h/2+.18,0,span,h-.5,.115,full?dye:red)
    if(!full)for(const s of both){
      const flap=t=>[x+t*pitch,h-.09-1.35*(.38+.61*sin(t*Math.PI)),s*.12]
      for(let j=0;j<4;j++){
        const a=s>0?j/4:(j+1)/4,b=s>0?(j+1)/4:j/4
        far.quad('wood',dye,flap(a),flap(b),[x+b*pitch,h,s*.12],[x+a*pitch,h,s*.12])
      }
    }
    block(centre,0,span,full?.46:.28,h,.34)
  }
  m.box(0,h,0,w+.57,.22,.24,dark)
  n.box(0,h+.12,0,w+.63,.045,.26,gold,'gilt')
  block(0,0,w+.57,.24,h+.11,h-.11)
}

function canopy({m,n,far,low,block}){
  const h=5.17,r=2.64,steps=low?12:20
  m.lathe(0,0,0,[[.84,0],[.84,.22],[.61,.31],[.48,.72],[.6,.87],[0,.87]],stone,'stone')
  m.lathe(0,0,0,[[.16,.83],[.109,h+.7],[.24,h+1],[.12,h+1.33],[0,h+1.8]],red)
  m.lathe(0,h+.95,0,[[.29,0],[.31,.19],[.14,.26],[.21,.48],[0,.97]],gold,'gilt')
  far.box(0,h/2,0,.25,h,.25,red)
  far.box(0,.42,0,1.27,.84,1.27,stone)
  far.lathe(0,0,0,[[r,h-.67],[r,h],[.61,h+.66],[0,h+1.75]],0xe19c39,'wood',12)
  const pt=(i,d,y)=>[d*sin(i*tau/steps),y,d*cos(i*tau/steps)]
  const rings=[[r,h],[2.39,h+.12],[1.18,h+.34],[.54,h+.7],[.12,h+1]]
  for(let i=0;i<steps;i++){
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j]
      m.quad('loom',j===1?red:j===4?jade:i%2?0xf4b544:0xffcd68,
        pt(i,...a),pt(i+1,...a),pt(i+1,...b),pt(i,...b))
      n.beam(pt(i,...a),pt(i,...b),.038,.041,gold,'gilt')
    }
    m.beam([0,h-.55,0],pt(i,r,h),.059,.065,dark)
    const edge=(u,f)=>pt(i+u,r-.07*f,h-(.5+.22*sin(u*Math.PI))*f)
    cloth(m,edge,4,[0,.14,.84,1],i%2?0xc64225:0xaa2b1b,.72)
    if(i%2===0){
      const [x,,z]=pt(i,r-.07,h)
      n.lathe(x,h-1.14,z,[[.09,0],[.04,.36],[.093,.46],[.04,.55],[.04,.72]],gold,'gilt',6)
    }
  }
  block(0,0,1.68,1.68,.87)
  block(0,0,.32,.32,h+.97,.87)
  block(0,0,2*r,2*r,h+.34,h-.72)
  block(0,0,2.36,2.36,h+.97,h+.34)
  block(0,0,.62,.62,h+1.92,h+.97)
}

// The large round fans have a bound silk centre and a separate feather
// border. The neighbouring rack has a much narrower stepped spear profile.
function insignia({m,n,far,low,block},{kind}){
  const fan=kind==='fans',w=fan?5.86:6.32
  m.box(0,.16,0,w,.32,1.25,ash,'stone')
  m.box(0,.41,0,w-.22,.2,.78,red)
  for(const s of both){
    m.box(0,.94,s*.17,w-.4,.19,.13,dark)
    m.box(s*(w/2-.34),.97,0,.2,1.19,.48,red)
    block(s*(w/2-.34),0,.2,.48,1.565,.51)
    n.box(0,1.04,s*.17,w-.3,.047,.158,gold,'gilt')
  }
  far.box(0,.39,0,w,.78,.96,red)
  block(0,0,w,1.25,.51)
  block(0,0,w-.26,.51,1.11,.51)
  const k=fan?1:3
  for(let i=-k;i<=k;i++){
    const x=i*(fan?2.02:.82),h=fan?4.76-.99*Math.abs(i):4.41-.31*Math.abs(i)
    for(const out of [m,far])out.box(x,(h+.49)/2,0,.106,h-.49,.106,red)
    block(x,0,.13,.13,h,.51)
    n.lathe(x,h-.9,0,[[.12,0],[.12,.09],[.074,.16],[.074,.6],[.13,.71],[0,.8]],gold,'gilt')
    if(!fan){
      for(const out of [m,far])out.lathe(x,h-.12,0,[[.063,0],[.22,.36],[0,1.16]],gold,out===m?'gilt':'wood',5)
      for(const s of both){
        m.beam([x,h-.2,0],[x+s*.28,h+.09,0],.073,.1,gold,'gilt')
        m.beam([x+s*.28,h+.09,0],[x+s*.28,h+.48,0],.078,.087,gold,'gilt',true)
      }
      m.lathe(x,h-.58,0,[[.21,0],[.095,.41],[.12,.51],[0,.6]],i%2?red:jade,'wood',6)
      block(x,0,.64,.33,h+1.04,h-.55)
      continue
    }
    const r=i?.71:.88,steps=low?16:24
    const pt=(a,d,z)=>[x+r*d*sin(a),h+r*d*cos(a),z]
    for(let j=0;j<steps;j++){
      const a=j*tau/steps,b=(j+1)*tau/steps
      const uv=t=>[.5+.5*sin(t),.5+.5*cos(t)]
      m.quad('courtSilk',0xffedc5,pt(b,1,.08),pt(a,1,.08),pt(a,0,.15),pt(a,0,.15),
        [...uv(b),...uv(a),.5,.5,.5,.5])
      m.quad('loom',j%2?0x427d76:jade,pt(a,.93,.04),pt(a,1.12,.02),
        pt((a+b)/2,1.26,0),pt(b,.93,.04))
      n.beam(pt(a,1,.08),pt(b,1,.08),.073,.073,gold,'gilt')
      if(j%2===0)n.beam(pt(a,0,-.076),pt(a,1,0),.05,.042,elm)
    }
    const tip=pt(0,0,0)
    for(let j=0;j<10;j++){
      const a=j*tau/10,b=(j+1)*tau/10
      far.quad('wood',red,pt(b,1.2,0),pt(a,1.2,0),tip,tip)
      far.quad('wood',red,pt(a,1.2,0),pt(b,1.2,0),tip,tip)
    }
    block(x,0,r*2.52,.33,h+r*1.26,h-r*1.26)
  }
}

// Grow a low mound around each raised porcelain bowl. Leaf rosettes
// alternate with cupped, double flowers rather than a row of billboards.
function peonies({m,n,far,low},x,y,r,seed){
  const count=low?13:21
  for(const out of [m,far]){
    const layer=out===m?'leaf':'wood'
    out.lathe(x,y,0,[[r*.7,-.06],[r,.26],[r*.73,.58],[0,.84]],0x3d5c39,layer,9)
    if(out===far)for(let j=0;j<6;j++){
      const a=seed+j*2.4
      out.lathe(x+r*.65*sin(a),y+.47,r*.65*cos(a),[[.25,0],[.29,.21],[0,.29]],j%3?0xd74942:cream,'wood',5)
    }
  }
  for(let j=0;j<count;j++){
    const a=seed+j*2.4,b=Math.sqrt((j+.4)/count)
    const u=x+r*.91*b*sin(a),v=r*.91*b*cos(a),h=y+.86-.47*b*b+.089*sin(3*a)
    const pt=(t,d,k)=>[u+d*sin(t),h+k,v+d*cos(t)]
    const c=[0xdf5754,0xffdb95,0xbc3443,0xf98476,0xf9e4bc][(j+seed)%5]
    const petals=low?5:7
    for(let i=0;i<petals;i++){
      const t=tau*i/petals+a
      m.quad('leaf',c,pt(t,0,-.083),pt(t-.62,.19,.065),pt(t,.235,.16),pt(t+.62,.19,.066))
      if(i%2===0){
        const end=pt(t,.405,.016)
        m.quad('leaf',i%4?0x6d853e:0x477246,pt(t,0,-.24),pt(t-.47,.24,-.064),end,pt(t+.47,.24,-.095))
      }
      if(!low)n.quad('leaf',j%2?0xffbb8b:0xf67a67,pt(t,0,-.043),pt(t-.2,.118,.15),
        pt(t+.52,.136,.186),pt(t+.89,.096,.145))
    }
    n.lathe(u,h,v,[[.065,0],[.084,.16],[0,.19]],0xffbc41,'leaf',5)
  }
}

function flowers(work,{kind,x,z}){
  const {m,n,far,block}=work,solo=kind==='bowl',w=solo?3.46:8.88,d=solo?3.46:3.58
  const seed=Math.abs(Math.round(x+z))%41
  m.box(0,.155,0,w,.31,d,ash,'stone')
  m.box(0,.55,0,w-.36,.48,d-.36,stone,'stone')
  m.box(0,.86,0,w-.07,.16,d-.07,0xd9cfb8,'stone')
  far.box(0,.47,0,w,.94,d,stone)
  block(0,0,w,d,.94)
  for(const s of both){
    for(const t of both)n.box(s*(w/2-.33),.55,t*(d/2-.22),.21,.45,.19,ash,'stone')
    const count=solo?3:8
    for(let i=0;i<count;i++){
      const u=(i-(count-1)/2)*(w-.75)/count
      n.box(u,.52,s*(d/2-.18),(w-.91)/count-.06,.28,.036,ash,'stone')
      n.box(u,.52,s*(d/2-.153),(w-.91)/count-.155,.21,.054,stone,'stone')
    }
  }
  for(const i of solo?[0]:[-1,0,1]){
    const u=i*2.83,r=solo?1.46:i?1.04:1.34,h=solo?2.21:i?1.48:2.04
    const a=h-.94
    m.lathe(u,.94,0,[[r*.63,0],[r*.68,.14*a],[r*.4,.29*a],[r*.69,.39*a],
      [r*.87,.62*a],[r*.94,a*.89],[r,a*.95],[r,a],[r*.86,a],[0,a-.14]],i?0x5d7770:0x39746c,'glaze',12)
    n.lathe(u,h-.061,0,[[r,0],[r+.023,.038],[r,.077]],gold,'gilt',12)
    far.lathe(u,.94,0,[[r*.55,0],[r,a],[0,a]],jade,'wood',8)
    block(u,0,r*2,r*2,h,.94)
    peonies(work,u,h-.035,r,seed+i+1)
  }
}

function wheel({m,n,far,low},z){
  const steps=low?12:18
  const pt=(a,r,b)=>[-.5+r*sin(a),.79+r*cos(a),z+b]
  for(let j=0;j<steps;j++){
    const a=j*tau/steps,b=(j+1)*tau/steps
    m.quad('gilt',0x745736,pt(a,.79,-.082),pt(a,.79,.082),pt(b,.79,.082),pt(b,.79,-.082))
    m.quad('wood',dark,pt(a,.66,.082),pt(a,.66,-.082),pt(b,.66,-.082),pt(b,.66,.082))
    for(const s of both){
      const u=s*.082
      const l=s===1?b:a,r=s===1?a:b
      m.quad('wood',elm,pt(l,.66,u),pt(l,.79,u),pt(r,.79,u),pt(r,.66,u))
    }
    m.beam(pt(a,.06,0),pt(a,.68,0),.064,.072,elm)
    n.beam(pt(a,.16,0),pt(a,.23,0),.082,.09,gold,'gilt')
  }
  const rim=.79-.08*cos(tau/16)
  for(let i=0;i<8;i++)far.beam(pt(i*tau/8,rim,0),pt((i+1)*tau/8,rim,0),.15,.16,dark)
  m.box(-.5,.79,z,.27,.27,.37,red)
}

function load(work,{kind}){
  const {m,n,far,block}=work
  const cart=kind==='cart',opened=kind==='open',slim=kind==='case'||opened
  const y=cart?1.06:slim?.73:.46,w=cart?3.06:slim?2.65:3.81,d=slim?1.08:1.65
  const shift=cart?-.43:0
  for(const s of both){
    if(cart){
      wheel(work,s*.99)
      block(-.5,s*.99,1.58,.29,1.58)
      m.box(.76,.86,s*.61,5.65,.127,.14,elm)
      m.beam([.9,.86,s*.61],[1.12,.03,s*.61],.15,.15,dark,'wood',true)
      far.box(.76,.86,s*.61,5.65,.15,.15,elm)
      block(2.35,s*.61,2.48,.14,.925,.795)
      block(1.07,s*.61,.28,.16,.86)
    }else{
      m.box(s*(w/2-.34),(y-.15)/2,0,.28,y-.15,d-.12,dark)
      far.box(s*(w/2-.34),(y-.15)/2,0,.28,y-.15,d-.12,dark)
      block(s*(w/2-.34),0,.28,d-.12,y-.15)
    }
  }
  if(cart)m.box(-.5,.79,0,.19,.19,2.2,elm)
  else m.box(0,y-.21,0,w-.18,.19,d-.21,elm)
  m.box(shift,y-.078,0,w,.156,d,red)
  far.box(shift,y-.16,0,w,.32,d,red)
  block(shift,0,w,d,y,cart?.74:y-.31)
  function chest(u,v,b,width,depth,h,c,open=false){
    const z=v+depth/2
    if(open){
      for(const s of both){
        m.box(u,b+h/2,v+s*(depth-.055)/2,width,h,.055,c)
        m.box(u+s*(width-.066)/2,b+h/2,v,.066,h,depth-.11,c)
      }
      m.box(u,b+h+depth/2,v-depth/2,width,depth,.091,c)
      n.quad('courtSilk',cream,[u-.42,b+h+.06,v-depth/2+.047],[u+.42,b+h+.06,v-depth/2+.047],
        [u+.42,b+h+depth-.06,v-depth/2+.047],[u-.42,b+h+depth-.06,v-depth/2+.047])
      far.box(u,b+h+depth/2,v-depth/2,width,depth,.091,c)
      block(u,v-depth/2,width,.095,b+h+depth,b+h)
      for(let j=-2;j<=2;j++)m.box(u+.218*j,b+.25,v,.2,.5,depth-.14,j%2?jade:cream,'loom')
    }else{
      m.box(u,b+h/2,v,width,h,depth,c)
      m.box(u,b+h-.115,v,width+.04,.065,depth+.035,dark)
    }
    far.box(u,b+h/2,v,width,h,depth,c)
    block(u,v,width,depth,b+(open?.5:h),b)
    for(const s of both){
      const x=u+s*width*.36
      n.box(x,b+h/2,open?z:v,.055,h+.007,open?.021:depth+.021,gold,'gilt')
      if(!open)n.box(x,b+h+.009,v,.061,.018,depth+.02,gold,'gilt')
    }
    m.box(u,b+h-.15,z,.128,.214,.041,gold,'gilt')
    n.box(u,b+h-.18,z+.032,.067,.11,.051,dark)
  }
  if(cart){
    for(const i of [-1,0,1])chest(shift+i*.96,0,y,.9,1.39,.68,i?dark:red)
    chest(shift,0,y+.68,1.72,1.13,.55,jade)
    for(const s of both){
      m.box(shift,y+.31,s*.79,w,.097,.084,elm)
      for(const i of [-1,0,1])m.box(shift+i*1.42,y+.25,s*.79,.087,.56,.083,elm)
      for(const t of both)n.beam([shift+s*.77,y,t*.79],[shift+s*.77,y+1.24,t*.57],.06,.052,cream)
      n.box(shift+s*.77,y+1.25,0,.056,.04,1.17,cream)
    }
  }else if(opened){
    chest(-.51,0,y,1.36,.81,.38,red,true)
    chest(.71,.02,y,.79,.76,.51,dark)
  }else if(slim){
    chest(0,0,y,2.46,.84,.49,jade)
    for(const s of both)m.box(s*.83,y+.54,0,.17,.1,.87,red)
    m.box(0,y+.65,0,2.33,.12,.12,elm)
    block(0,0,2.33,.17,y+.71,y+.49)
  }else{
    chest(-.78,0,y,1.95,1.4,.74,dark)
    chest(-.78,0,y+.74,1.68,1.24,.43,red)
    for(const s of both)chest(1.02,s*.37,y,1.32,.66,.63,s===1?jade:elm)
  }
}

export function dressLot(work,lot){
  const {x,z,id,side,kind}=lot,[c,s]=facing(lot)
  for(const out of [work.m,work.n,work.far])out.face(side,x,z)
  function block(u,v,w,d,h,min=0){
    work.contacts.push({owner:id,x:x+c*u+s*v,z:z-s*u+c*v,
      w:(s?d:w)/2,d:(s?w:d)/2,h,min})
  }
  const build=kind==='veil'||kind==='swag'?curtain:kind==='parasol'?canopy:
    kind==='fans'||kind==='arms'?insignia:kind==='flowers'||kind==='bowl'?flowers:load
  build({...work,block},lot)
}
