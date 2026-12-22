import {meshWriter} from '../architecture/mesh.js'
import {rng} from '../craft.js'

const {sin,cos,PI}=Math
const sides=[-1,1],red=0x913824,oak=0x653e29,iron=0x43372e,gold=0xc48d47,grey=0x918272

// Hide heads on both faces of a bowed shell, two stud rings and crossed
// beaters under a shallow swept roof. The back faces the patrol lane.
function drum(m,fine){
  m.box(0,.07,0,3.32,.42,1.68,grey,'stone')
  m.box(0,.32,0,3.09,.14,1.51,0x62564d,'stone')
  for(const s of sides){
    m.box(s*1.28,1.84,0,.26,2.97,.29,red)
    m.box(s*1.28,.51,0,.43,.26,.46,oak)
    m.box(s*1.28,3.17,0,.42,.21,1.47,oak)
    m.box(s*1.28,3.31,0,.33,.14,2.23,red)
    m.box(0,3.484,s*1.052,3.86,.36,.105,oak)
    m.beam([s*.92,1.88,0],[s*1.3,1.88,0],.19,.2,iron)
    for(const t of sides)m.beam([s*1.28,.45,.68*t],[s*1.28,1.45,0],.16,.15,oak,'wood',true)
    if(fine){
      m.box(s*1.28,1.88,0,.32,.23,.36,iron)
      for(const y of [.68,1.71,2.05,3])m.box(s*1.28,y,0,.28,.045,.31,gold)
      m.beam([s*.91,.387,.51],[-s*.07,.91,.53],.067,.073,oak,'wood',true)
      m.box(-s*.07,.91,.53,.146,.124,.13,red)
    }
  }
  m.box(0,3.06,0,3.22,.17,.29,red)
  m.box(0,.61,0,2.52,.14,.28,oak)
  const n=fine?20:10
  const ring=(i,r,z)=>[cos(2*PI*i/n)*r,1.88+sin(2*PI*i/n)*r,z]
  for(let i=0;i<n;i++)for(const s of sides){
    const j=i+s
    const strip=(r,a,w,b,c)=>m.quad('wood',c,ring(i,r,s*a),ring(j,r,s*a),ring(j,w,s*b),ring(i,w,s*b))
    strip(1.065,0,.96,.47,i%2?red:0x782e1e)
    strip(.96,.47,.91,.51,iron)
    if(fine)strip(.91,.51,.79,.51,0xc9904a)
    strip(fine?.79:.91,.51,0,.51,0xd2a76b)
    if(fine){
      const [x,y,z]=ring(i,.849,.516*s),r=.035
      m.quad('wood',gold,[x-r,y,z],[x,y-s*r,z],[x+r,y,z],[x,y+s*r,z])
    }
  }
  for(const s of sides){
    const eave=(t,f)=>[t*(1.87+.34*f),4.52-1.35*f+.36*f*f+.22*t**4*f,1.34*f*s]
    const count=fine?10:4
    for(let i=0;i<count;i++){
      const a=2*i/count-1,b=2*(i+1)/count-1
      const edge=(t,f)=>eave(s*t,f)
      for(const [l,h] of [[0,.54],[.54,1]]){
        m.quad('stone',i%2?0x535451:0x484946,edge(a,l),edge(a,h),edge(b,h),edge(b,l))
        if(fine){
          const rib=(t,f)=>{const p=edge(t,f);p[1]+=.026;return p}
          m.quad('stone',0x686962,edge(a,l),edge(a,h),rib(a+.016,h),rib(a+.016,l))
          m.quad('stone',0x686962,rib(a+.016,l),rib(a+.016,h),edge(a+.032,h),edge(a+.032,l))
        }
      }
      const lip=t=>{const p=edge(t,1);p[1]-=.132;return p}
      m.quad('wood',oak,lip(a),lip(b),edge(b,1),edge(a,1))
    }
    // Close the gables and underside.
    for(const [l,h] of [[0,.54],[.54,1]]){
      const under=(t,f)=>{const p=eave(t,f);p[1]-=.132;return p}
      for(const t of [-1,-.5,0,.5])
        m.quad('wood',oak,under(s*t,l),under(s*(t+.5),l),under(s*(t+.5),h),under(s*t,h))
      for(const t of sides)m.beam(eave(t,l),eave(t,h),.11,.138,red)
    }
    m.box(s*1.83,4.57,0,.19,.34,.2,0x71675a,'stone')
  }
  m.box(0,4.53,0,3.81,.22,.225,0x635f58,'stone')
}

// A trestle with sharpened reserve piles and two iron binding straps.
function rack(m,fine){
  for(const s of sides){
    m.box(1.24*s,.09,0,.32,.39,1.76,grey,'stone')
    for(const t of sides)m.beam([1.24*s,.22,.69*t],[1.24*s,2.15,-.23*t],.17,.17,oak,'wood',fine)
    m.box(1.24*s,1.61,0,.23,.23,.68,iron)
  }
  m.box(0,.048,0,3.62,.19,.91,oak)
  for(const s of sides)m.box(0,.73,s*.39,3.7,.18,.19,oak)
  for(let i=-5;i<=5;i++){
    const x=i*.32,h=1.95+.21*cos(i*4),z=.22*(i%2?1:-1)
    if(fine){
      m.lathe(x,.12,z,[[.148,0],[.148,h-.32],[.002,h]],
        i%2?0x97623b:0xb38350,'wood',5)
    }else{
      for(const s of sides){
        const a=[x-.14*s,h-.2,z+s*.1],b=[x+.14*s,h-.2,z+s*.1],p=[x,h+.12,z]
        m.quad('wood',0x99693d,[a[0],.12,a[2]],[b[0],.12,b[2]],b,a)
        m.quad('wood',0xc29966,a,b,p,p)
      }
    }
  }
  for(const s of sides)m.box(0,1.44,.39*s,3.68,.103,.11,iron)
}

// Half-round timbers are lashed in the transverse direction at three
// stations. Opposing shoes and the bottom walers disappear under water.
function boom(m,fine){
  for(let i=0;i<4;i++){
    const z=.155+i*.235,c=[0x735136,0x8b643e,0x69432b,0x926843][i]
    if(!fine){m.box(0,-.173,z,.986,.236,.221,c);continue}
    const at=(x,j)=>[x,-.167+.119*cos(j*PI/4),z+.117*sin(j*PI/4)]
    for(let j=0;j<8;j++){
      m.quad('wood',c,at(-.495,j),at(-.495,j+1),at(.495,j+1),at(.495,j),[0,0,.09,2.85])
      for(const s of sides){
        const x=s*.495,p=[x,-.167,z]
        m.quad('wood',0xb88a58,at(x,j),at(x,j+s),p,p)
      }
    }
  }
  for(const x of [-.407,0,.407]){
    m.box(x,-.36,.51,.046,.2,.96,oak)
    m.box(x,-.041,.51,.037,.12,.96,0x64432c)
    m.box(x,-.36,.92,.035,.83,.142,oak)
    if(fine)for(const d of [-.012,.012]){
      m.box(x+d,.012,.5,.006,.036,.916,0xb38b55)
      m.box(x+d,-.174,.958,.006,.387,.033,gold)
    }
  }
}

function drain(m,fine){
  // Two open stone chutes, stained beds, projecting noses and a comb
  // grate at the coping. All below the existing walking surface.
  m.box(0,-.49,.24,.99,.4,.437,0x544941,'stone')
  for(const s of sides){
    const x=s*.215
    m.beam([x,-.241,.036],[x,-.337,.98],.353,.13,grey,'stone',true)
    m.beam([x,-.168,.047],[x,-.265,.98],.243,.027,0x50483c,'stone',true)
    for(const u of sides)m.beam([x+u*.159,-.15,.04],[x+u*.159,-.247,.978],.065,.14,0xa69780,'stone',true)
    m.box(s*.438,-.274,.236,.112,.37,.424,grey,'stone')
    if(fine)for(let j=-3;j<=3;j++){
      const a=x+j*.037
      m.quad('stone',iron,[a-.008,-.102,.038],[a-.008,-.102,.315],[a+.008,-.102,.315],[a+.008,-.102,.038])
    }
  }
}

// A recessed bowl on the field side floods through the low saddles of
// its rim. A pair of divergent fingers on the town side trap pale sand.
function mud(m,pool,fine){
  const n=fine?20:10
  let prev
  for(let i=0;i<=n;i++){
    const t=i/n,x=t-.5,f=sin(PI*t)**.6,s=.05*sin(31*t)
    const ridge=f*(pool?.94+.06*sin(19*t):.74+.26*cos(4*PI*t+.6))
    const row=(pool?[
      [0,.64],[.19*f,.82],[.41*f,.07],[.56*f,.04],[.76*f,.58+.22*sin(t*13)],[.99*f,0]
    ]:[[0,.93],[.3*ridge,.86],[.61*ridge,.61],[.85*ridge,.39],[.98*ridge,0]])
      .map(([z,h],j)=>[x,-.441+ridge*h*.294+.014*sin(31*t+j),.019+z*(.92+s)])
    if(prev)for(let j=0;j<row.length-1;j++){
      const c=(pool?[0x75733f,0x93744e,0x524236,0x78634d,0xa99061]:[0x776643,0x967a53,0xb29a69,0x62503d])[j]
      m.quad('stone',c,prev[j],prev[j+1],row[j+1],row[j],[0,5*(i-1)/n,.21,5*i/n],.9+.1*cos(i+j))
    }
    prev=row
  }
}

// V is the existing street wind weight. The same curves and attachment
// points drive both tiers. Young blades, broad arrow leaves, old brown
// cattails in the water and long pale seed plumes on dry ground.
function herb(m,kind,fine){
  const r=rng({blade:919,arrow:56,cattail:38,plume:197}[kind])
  const stem=kind!=='blade',dry=kind==='plume'
  const paint=(c,a,b,d,e,shade=1)=>{
    const v=p=>Math.max(0,p[1])*.71
    m.quad('vine',c,a,b,d,e,[0,v(a),1,v(b),1,v(d),0,v(e)],shade)
  }
  for(let i=0;i<(fine?14:6);i++){
    const angle=2.4*i+r()*.61,u=cos(angle),v=sin(angle),l=.2+r()*.46
    const h=(stem?1.36:.86)-l+r()*.22
    function point(t,s){
      const w=(fine?.041:.068)*s*(1-t)*(.47+t*2.2),d=l*(.12+.88*t)
      return [u*d-v*w,h*t+.76*l*sin(PI*t)-.136,v*d+u*w]
    }
    const c=[0x53783d,0x839647,0x63864e,0x999a59][i%4]
    if(fine){
      paint(c,point(0,-1),point(0,1),point(.52,1),point(.52,-1),.68)
      paint(c,point(.52,-1),point(.52,1),point(1,0),point(1,0))
    }else paint(c,point(0,0),point(.46,1),point(1,0),point(.46,-1))
  }
  if(!stem)return
  for(let i=0;i<(fine?5:3);i++){
    const a=2.4*i,u=cos(a),v=sin(a),h=(kind==='arrow'?1.04:1.78)-i*.13
    const at=(t,w=0,d=0)=>[u*(.31*t+d)-v*w,h*t-.14,v*(.31*t+d)+u*w]
    paint(0x839146,at(0,-.014),at(0,.014),at(.82,.012),at(.82,-.012))
    if(kind==='arrow'){
      for(const s of sides)paint(s>0?0x769a4a:0x61853d,at(.8),at(.6,s*.151,.047),at(.91,s*.123,.137),at(1.15,0,.226))
    }else if(dry){
      for(const s of sides)for(let j=0;j<(fine?4:1);j++){
        const t=.8+.047*j
        paint(j%2?0xe2c18a:0xcba86e,at(t),at(t+.09,s*.079),at(t+(fine?.18:.32),s*.042,.089),at(t+.11,0,.033))
      }
    }else{
      for(const d of [0,1]){
        const p=(t,w)=>at(t,d?0:w,d?w:0)
        paint(0x8c4829,p(.79,-.04),p(.79,.04),p(.977,.037),p(.977,-.037))
        paint(0xc69954,p(.977,-.012),p(.977,.012),p(1.061,0),p(1.061,0))
      }
    }
  }
}

export function southMoatKits(art){
  const kits={drum,rack,boom,drain,pool:(m,f)=>mud(m,true,f),delta:(m,f)=>mud(m,false,f)}
  for(const kind of ['blade','plume','arrow','cattail'])kits[kind]=(m,f)=>herb(m,kind,f)
  return Object.fromEntries(Object.entries(kits).map(([kind,build])=>[kind,[true,false].map(fine=>{
    const m=meshWriter(art)
    build(m,fine)
    return m.finish('南濠·'+kind).children
  })]))
}
