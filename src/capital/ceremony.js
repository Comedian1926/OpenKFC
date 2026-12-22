// Northern Song court uses and the limits of the evidence are documented
// in docs/rebuild/court-sources.md. +X east, +Z south, units in metres.
const lacquer=0x843729,black=0x382422,gold=0xd9aa62,green=0x426860,ivory=0xf0deac
const sides=[-1,1]

function stand(m,x,y,z,w,d,tone){
  m.box(x,y-.044,z,w,.088,d,tone)
  for(const s of sides){
    m.box(x,y-.163,z+s*(d/2-.092),w-.15,.154,.083,black)
    if(s>0)m.panel('beamPaint',x,y-.162,z+d/2-.048,w-.24,.104,ivory,[0,0,3,1])
    m.box(x,y-.071,z+s*(d/2),w,.021,.013,gold,'gilt')
    const u=x+s*(w/2-.145)
    m.box(u,y-.35,z,.064,.074,d-.11,tone)
    for(const t of sides){
      const v=z+t*(d/2-.105)
      m.box(u,y-.502,v,.093,.84,.098,tone)
      m.box(u,y-.882,v,.128,.076,.13,black)
      m.beam([u,y-.466,v],[u-.26*s,y-.166,v],.044,.055,gold)
    }
  }
}

// Three sections and four vertical flanges. Keep the mouth hollow.
function zun(m,x,y,z,scale){
  const profile=[[.078,0],[.078,.011],[.052,.072],[.052,.088],[.063,.101],
    [.066,.135],[.051,.154],[.044,.176],[.058,.237],[.087,.285],[.087,.29],
    [.081,.29],[.051,.235],[.038,.176],[0,.146]]
  const tone=0x918052
  m.lathe(x,y,z,profile.map(([a,b])=>[a*scale,b*scale]),tone,'gilt',16)
  for(const [r,t] of [[.074,.012],[.055,.082],[.058,.15],[.086,.284]]){
    m.lathe(x,y+t*scale,z,[[r*scale,0],[(r+.003)*scale,.004*scale]],gold,'gilt',16)
  }
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
    for(const [r,t,u,v] of [[.076,.006,.049,.082],[.057,.085,.06,.147],[.044,.155,.086,.287]]){
      m.beam([x+a*r*scale,y+t*scale,z+b*r*scale],[x+a*u*scale,y+v*scale,z+b*u*scale],
        .009*scale,.018*scale,gold,'gilt',true)
    }
  }
}

// Late Northern Song antiquarian interpretation, not a surviving palace object.
// The channel and pointed tail rise out of the same hollow wall.
function jue(m,x,y,z){
  const bronze=0xb98444,shade=0x784627
  const p=(a,b,c)=>[x+a,y+b,z+c]
  function profile(i){
    const t=i*Math.PI/16,a=Math.cos(t),b=Math.sin(t)
    const lip=a<0?a**8:a**12
    const u=a*(.065+(a<0?.076:.055)*lip),v=.058*b,h=.202+.042*lip
    return [p(.038*a,.089,.038*b),p(.052*a,.108,.052*b),
      p(.052*a,.161,.052*b),p(u,h,v),p(u*.963,h,v*.925),
      p(.047*a,.16,.047*b),p(.046*a,.112,.046*b),p(0,.098,0)]
  }
  for(let i=0;i<32;i++){
    const a=profile(i),b=profile((i+1)%32)
    for(let j=0;j<6;j++)m.quad('gilt',j===3?gold:j>3?shade:bronze,
      a[j],a[j+1],b[j+1],b[j])
    m.quad('gilt',shade,b[6],a[6],a[7],a[7])
  }
  m.lathe(x,y+.089,z,[[0,0],[.039,0]],shade,'gilt',16)
  m.lathe(x,y+.134,z,[[.053,0],[.053,.008]],gold,'gilt',32)
  for(const t of [0,2*Math.PI/3,-2*Math.PI/3]){
    const a=Math.cos(t),b=Math.sin(t)
    m.beam(p(.077*a,.003,.077*b),p(.035*a,.1,.035*b),.015,.013,bronze,'gilt',true)
  }
  for(const s of sides)m.lathe(x-.045,y+.185,z+s*.039,
    [[.005,0],[.005,.056],[.013,.061],[.013,.067],[0,.071]],gold,'gilt',10)
  const handle=[p(0,.17,.05),p(0,.177,.085),p(0,.149,.096),p(0,.11,.081),p(0,.112,.049)]
  for(let i=1;i<handle.length;i++)m.beam(handle[i-1],handle[i],.014,.012,bronze,'gilt',true)
}

function cup(m,x,y,z,r){
  m.lathe(x,y,z,[[r*.51,0],[r*.51,.024],[r*.8,.051],[r,.111],[r*.93,.111],[r*.68,.052],[0,.03]],
    0xd9e1bd,'glaze',12)
}

function audience(m,x,y,z,s,rolls){
  const tone=rolls?green:lacquer
  m.box(x,y+.012,z,1.75,.023,.68,tone,'loom')
  if(rolls){
    // A register in use and rolled papers in a lipped tray.
    const u=x-s*.41
    m.box(u,y+.033,z,.78,.018,.51,ivory,'stone')
    for(const t of sides)m.beam([u+t*.39,y+.064,z-.296],[u+t*.39,y+.064,z+.296],.053,.054,gold,'wood',true)
    for(let i=-4;i<=4;i++)m.box(u+i*.069,y+.043,z-.023,.018,.002,.34-i%3*.028,black)
    const v=x+s*.49
    m.box(v,y+.061,z,.62,.074,.568,black)
    for(const t of sides)m.box(v+t*.294,y+.13,z,.038,.137,.565,lacquer)
    for(let j=0;j<5;j++){
      const a=v+(j<3?j-1:j-3.5)*.151,b=y+(j<3?.171:.311)
      m.beam([a,b,z-.259],[a,b,z+.259],.145,.145,ivory,'stone',true)
      m.box(a,b,z,.152,.153,.043,j%2?lacquer:green)
    }
  }else{
    // Lidded lacquer cases, with the nearer dispatch left open.
    for(let j=0;j<2;j++){
      const u=x+(j-.5)*.826
      m.box(u,y+.057,z,.751,.07,.576,black)
      for(const t of sides){
        m.box(u+t*.351,y+.177,z,.046,.181,.576,lacquer)
        m.box(u,y+.177,z+t*.266,.663,.181,.044,lacquer)
      }
      if(j===0){
        m.box(u,y+.184,z,.62,.184,.432,ivory,'stone')
        m.box(u,y+.286,z,.64,.024,.457,green,'loom')
        m.box(u,y+.301,z,.039,.01,.46,gold)
      }else{
        m.box(u,y+.299,z,.784,.076,.611,lacquer)
        m.panel('courtSilk',u,y+.176,z+.291,.134,.134,gold)
        m.box(u,y+.346,z,.766,.022,.594,black)
      }
    }
  }
}

export function ceremony(m,block,{type,h,name}){
  m.face(0)
  const state=type==='state',ritual=type==='ritual',records=name==='文德殿'
  // Keep the east-west crossing at z=-.45 clear of the player radius.
  const y=h+.92,z=ritual?-.85:-1.72
  for(const s of sides){
    const x=s*(state?6.3:ritual?2.82:5.35)
    const w=state?2.48:ritual?1.65:2.12,d=ritual?.79:.96
    stand(m,x,y,z,w,d,records?green:lacquer)
    let height=.411
    if(state&&s>0){
      // The vessel is north of the cup rest, not on the central carpet.
      zun(m,x,y,z-.17,1.75)
      m.box(x,y+.078,z+.208,.385,.156,.313,black)
      m.box(x,y+.173,z+.208,.411,.034,.341,gold,'gilt')
      jue(m,x,y+.19,z+.208)
      height=.51
    }else if(state){
      for(const j of [-1,0,1]){
        const a=x+j*.764
        m.box(a,y+.047,z,.688,.094,.664,black)
        m.box(a,y+.106,z,.645,.024,.622,lacquer)
        for(const t of sides)cup(m,a+t*.159,y+.118,z+.113,.121)
        cup(m,a,y+.118,z-.144,.146)
      }
      height=.23
    }else if(ritual){
      for(const t of sides){
        const u=x+t*.346
        m.box(u,y+.055,z,.48,.11,.486,black)
        zun(m,u,y+.11,z,1.28)
      }
      height=.482
    }else audience(m,x,y,z,s,records)
    block(x,z,w,d+.013,y+height)
  }
}
