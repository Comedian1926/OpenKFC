import {meshWriter} from '../architecture/mesh.js'
import {deck,walkZ,landing,outlets,soil,lever,stroke} from './sluiceFieldsPlan.js'

const oak=0x815135,heart=0xa37347,wet=0x483124,grey=0x8d806b,rope=0xc1a168,
  split=0xd1b775,culm=0x8e8a45,iron=0x4e4237,water=0x74978b
const sides=[-1,1]
const link=(m,a,b,w,h,color)=>m.beam(a,b,w,h,color,'wood',true)
function lash(m,x,y,z,w,d){
  for(let k=-1;k<=1;k++)m.box(x,y+k*.034,z,w,.028,d,k?rope:0xb18b56)
  link(m,[x-w*.32,y-.066,z+d*.5],[x+w*.32,y+.066,z+d*.5],.023,.024,split)
}

function pier({m,n,f,block}){
  // A high split-plank crossing over the sedge fringe, a return to the
  // gate pins and a separate low washing bench in the open water.
  function boards(x,z,w,d,y,along=false){
    const length=along?d:w,width=along?w:d,count=Math.ceil(length/.292)
    const at=(a,b)=>along?[x+b,z+a]:[x+a,z+b]
    const box=(out,a,b,h,l,r,k,c)=>{
      const [u,v]=at(a,b)
      out.box(u,h,v,along?r:l,k,along?l:r,c)
    }
    for(let j=0;j<count;j++){
      const a=length*((j+.5)/count-.5)
      box(m,a,0,y-.052,length/count-.009,width+.024*Math.sin(j*8),.104,
        [0x907053,0x84634a,0x98795c,0x77614d,0x906746][j%5])
      for(const s of sides)box(n,a,s*(width/2-.24),y+.004,.027,.027,.009,iron)
    }
    f.box(x,y-.121,z,w,.242,d,oak)
    block('deck',x,z,w,d,y,y-.29)
    for(const s of sides)box(m,0,s*(width/2-.24),y-.187,length,.143,.173,wet)
    const spans=Math.ceil(length/2.82)
    for(let i=0;i<=spans;i++){
      const a=(length-.42)*(i/spans-.5)
      box(m,a,0,y-.344,.19,width+.08,.154,oak)
      for(const s of sides){
        const b=s*(width/2-.24),[u,v]=at(a,b),foot=soil(u,v)-.23
        for(const out of [m,f])box(out,a,b,(y+foot-.19)/2,.17,.17,y-foot-.19,wet)
        if(y<.8)continue
        lash(n,u,y-.47,v,.196,.197)
        const [p,q]=at(a+(i===spans?-1:1)*.68,b)
        link(m,[u,.31,v],[p,y-.2,q],.102,.105,heart)
      }
    }
  }
  boards(.5,walkZ,20,2,deck)
  boards(7.5,2.075,2,5.85,deck,true)
  boards(5.3,4,2.4,2,deck)
  boards(14.91,walkZ,4.5,3.68,landing)
  function rail(x,a,z){
    const k=Math.ceil((a-x)/2.6)
    for(let i=0;i<=k;i++){
      const u=x+(a-x)*i/k
      for(const out of [m,f])out.box(u,deck+.33,z,.122,1.16,.128,oak)
      n.box(u,deck+.92,z,.147,.071,.151,wet)
      lash(n,u,deck+.68,z,.137,.147)
    }
    for(const out of [m,f])out.box((x+a)/2,deck+.79,z,a-x+.21,.107,.122,heart)
    m.box((x+a)/2,deck+.31,z,a-x,.068,.089,oak)
    block('rail',(x+a)/2,z,a-x+.21,.15,deck+.94,deck)
  }
  rail(-9.3,10.32,walkZ-.93)
  rail(-9.3,6.42,walkZ+.93)
  rail(8.58,10.32,walkZ+.93)
  for(const s of sides){
    const start=s<0?-9.5:10.5,rise=(deck-(s<0?soil(-12,walkZ)+.04:landing))/7
    for(let j=0;j<6;j++){
      const x=start+s*(j+.5)*.36,y=deck-(j+1)*rise
      m.box(x,y-.064,walkZ,.354,.128,2.01,heart)
      n.box(x-s*.142,y-.13,walkZ,.064,.19,1.91,wet)
      block('step',x,walkZ,.36,2,y,y-.23)
    }
    for(const b of sides){
      const z=walkZ+.74*b
      link(m,[start,deck-.12,z],[start+s*2.17,deck-6*rise-.16,z],.167,.19,wet)
      m.box(start+s*1.96,.05,z,.15,.69,.15,oak)
    }
    link(f,[start,deck-.12,walkZ],[start+s*2.17,deck-6*rise-.16,walkZ],2,.19,oak)
  }
}

function wash({m,n,f,block}){
  // Fluted scrub board, pegged tool rest, wooden tubs, paddle and hoe.
  for(const x of [13.18,15.34]){
    m.box(x,landing+.65,-.29,.116,1.58,.12,oak)
    lash(n,x,landing+1.23,-.29,.13,.14)
  }
  for(const out of [m,f])out.box(14.26,landing+1.33,-.29,2.61,.098,.11,heart)
  for(let j=0;j<3;j++){
    const x=13.6+j*.54
    link(m,[x-.17,landing,-.63],[x,landing+1.54,-.36],.049,.049,heart)
    n.box(x,landing+1.39,-.37,.091,.042,.14,rope)
    if(j===0){
      n.box(x-.18,landing+.09,-.7,.26,.057,.21,iron)
      n.box(x-.18,landing+.08,-.83,.27,.02,.093,grey)
    }else for(let k=-2;k<=2;k++)link(n,[x-.16,landing+.24,-.58],
      [x-.19+.061*k,landing+.012,-.69],.052,.085,j===1?split:oak)
  }
  block('rack',14.26,-.43,2.48,.66,1.88,landing)
  for(const x of [14.4,15.22]){
    link(m,[x,landing+.09,-2.96],[x,.046,-3.98],.68,.073,oak)
    for(let i=0;i<13;i++)n.box(x,landing+.131-i*.024,-2.99-i*.074,.59,.041,.028,heart)
    block('scrub',x,-3.45,.68,1.05,.44,0)
  }
  for(const [x,z,r] of [[16.4,-3.03,.391],[15.69,-2.89,.228],[16.71,-.57,.29]]){
    const y=landing
    m.lathe(x,y,z,[[r*.78,0],[r,r],[r*.92,r],[r*.71,.04],[0,.04]],heart,'wood',16)
    for(const t of [.21,.84]){
      const a=r*(.78+.22*t)+.012
      n.lathe(x,y+r*t,z,[[a-.017,-.021],[a,-.018],[a,.018],[a-.01,.021]],wet,'wood',16)
    }
    for(const s of sides)n.box(x+s*r,y+r,z,.043,.14,.105,oak)
    block('tub',x,z,r*2,r*2,y+r+.07,y)
  }
  link(n,[16.05,.74,-3.26],[16.74,.74,-2.86],.055,.054,oak)
}

function head({m,n,f,block}){
  // Paired mortised cheeks leave the long arm and its stone weight free.
  for(const s of sides){
    const z=s*.42
    for(const out of [m,f]){
      out.box(0,1.62,z,.229,2.82,.2,oak)
      out.box(0,.131,z,.61,.61,.5,grey,'stone')
    }
    m.box(0,2.83,z,.45,.31,.261,wet)
    m.box(0,3.064,z,.52,.127,.32,heart)
    lash(n,0,2.64,z,.255,.242)
    for(const t of sides){
      m.box(t*1.23,.083,z,.44,.482,.42,grey,'stone')
      link(m,[t*1.23,.28,z],[0,2.36,z],.152,.15,heart)
      n.box(t*1.23,.32,z,.25,.078,.247,wet)
    }
    m.box(0,.38,z,3,.172,.18,wet)
    block('fork',0,z,2.91,.24,3.14)
  }
  block('sweep',1.51,0,7.51,.61,6.77)
  // High trough leading south into a two-bay header. Freeboard above
  // both outlets keeps the water inside the box on the return stroke.
  for(const [x,z] of [[2.8,-.27],[3.48,-.27],[2.8,1.78],[3.48,1.78],
    [2.49,2.73],[3.66,2.73],[2.49,4.69],[3.66,4.69]]){
    m.box(x,.06,z,.36,.53,.36,grey,'stone')
    for(const out of [m,f])out.box(x,.895,z,.142,1.64,.143,wet)
    lash(n,x,1.31,z,.176,.176)
  }
  for(const z of [-.27,1.78,2.73,4.69])m.box(3.12,1.414,z,1.52,.14,.159,heart)
  for(const s of sides){
    link(m,[3.13+s*.31,.32,-.27],[3.13+s*.31,1.35,1.78],.105,.112,oak)
    link(m,[3.13+s*.57,.32,2.73],[3.13+s*.57,1.35,4.69],.105,.112,oak)
    m.box(3.13+s*.397,1.719,1.09,.086,.36,3.14,heart)
  }
  m.box(3.13,1.72,-.44,.87,.36,.087,oak)
  m.box(3.13,1.56,1.085,.85,.14,3.05,wet)
  m.box(3.13,1.724,1.099,.714,.026,3.02,water,'water')
  m.box(3.07,1.55,3.68,1.48,.142,2.23,wet)
  m.box(3.07,1.722,3.69,1.38,.026,2.16,water,'water')
  for(const [x,z,w,d] of [[3.76,3.68,.096,2.28],[3.06,4.77,1.46,.096],
    [2.55,2.61,.41,.096],[3.63,2.61,.35,.096],[2.65,3.7,.66,.086]]){
    for(let i=0;i<3;i++)m.box(x,1.62+i*.128,z,w,.124,d,i===1?oak:heart)
  }
  f.box(3.13,1.707,1.083,.87,.375,3.1,oak)
  f.box(3.07,1.69,3.7,1.46,.39,2.28,oak)
  block('feed',3.13,1.065,1.09,3.15,1.9)
  block('gate',3,3.7,1.8,2.4,2.61)
  for(const {z} of outlets){
    for(const s of sides){
      const b=z+s*.411
      m.box(2.4,1.87,b,.194,1.16,.155,wet)
      for(const t of sides)n.box(2.4+t*.086,2.037,b-s*.088,.074,.76,.096,heart)
      link(m,[1.63,1.49,b],[2.35,2.24,b],.089,.092,oak)
      m.box(2,1.67,b,.89,.31,.093,oak)
    }
    m.box(2,1.523,z,.95,.102,.85,wet)
    m.box(2,1.608,z,.922,.024,.719,water,'water')
    m.box(2.4,2.4,z,.21,.126,1.04,heart)
    for(let i=0;i<4;i++)m.box(2.4,1.743+i*.113,z,.085,.109,.781,i%2?oak:wet)
    m.box(2.4,2.172,z,.098,.861,.087,heart)
    n.box(2.4,2.577,z,.083,.064,.364,wet)
    for(const b of [-.23,.23]){
      n.box(2.34,1.915,z+b,.055,.444,.069,heart)
      for(const y of [1.765,2.065])n.box(2.302,y,z+b,.031,.032,.033,iron)
    }
    f.box(2.36,2.01,z,.19,.83,.87,heart)
  }
}

// Split culms run continuously downhill. Each saddle sits at an actual
// splice. Local width is perpendicular to the run even on the south fork.
function flume({m,n,f,block},{z,end:[a,b]}){
  const x=1.84,length=Math.hypot(a-x,b-z),u=(a-x)/length,v=(b-z)/length
  const count=Math.ceil(length/3.13),step=length/count
  const at=(t,h=0,w=0)=>[x+t*u+w*v,1.617-.91*t/length+h,z+t*v-w*u]
  const ring=(t,i,r)=>at(t,-r*Math.cos(Math.PI*i/8),r*Math.sin(Math.PI*i/8))
  function skin(out,start,end,r,col,inside=false){
    for(let i=-4;i<4;i++){
      const points=[ring(start,i,r),ring(end,i,r),ring(end,i+1,r),ring(start,i+1,r)]
      out.quad('wood',col,...(inside?points:points.reverse()),[0,0,end-start,.08])
    }
  }
  function saddle(t){
    const [c,y,d]=at(t),foot=soil(c,d)
    for(const s of sides){
      const [px,,pz]=at(t,0,s*.19)
      m.box(px,foot+.019,pz,.209,.256,.231,grey,'stone')
      link(m,[px,foot+.108,pz],at(t,.03,s*.133),.083,.092,oak)
    }
    link(m,at(t,-.195,-.31),at(t,-.195,.31),.125,.082,heart)
    link(n,at(t,-.29,-.21),at(t,-.29,.21),.069,.052,rope)
    f.box(c,(y+foot)/2,d,.16,y-foot,.2,oak)
    block('saddle',c,d,.32,.61,y+.057,foot-.1,[u,v])
  }
  for(let j=0;j<count;j++){
    const l=j*step,r=l+step
    skin(m,l,r,.159,j%3?culm:0x999953)
    skin(m,l,r,.136,split,true)
    for(const s of sides){
      const q=s*4
      const lip=[ring(l,q,.159),ring(r,q,.159),ring(r,q,.136),ring(l,q,.136)]
      m.quad('wood',split,...(s>0?lip.reverse():lip))
    }
    for(let i=1;i<=6;i++){
      const t=l+step*i/7
      skin(n,t-.019,t+.019,.169,i%2?0xa39b53:0x756a36)
    }
    for(const t of [l+.022,l+.068,l+.114])skin(n,t,t+.034,.182,rope)
    saddle(l+.12)
    const [cx,h,cz]=at(l+step*.5)
    block('bamboo',cx,cz,step,.33,h+.49/count,h-.2-.49/count,[u,v])
  }
  saddle(length-.98)
  for(let i=-4;i<4;i++)m.quad('wood',split,ring(length,i,.159),ring(length,i+1,.159),
    ring(length,i+1,.136),ring(length,i,.136))
  link(f,at(0,-.07),at(length,-.07),.33,.164,culm)
  // The two small stop boards taper the wide outlet to the bamboo bore.
  for(const s of sides)m.box(1.54,1.618,z+s*.274,.091,.214,.242,wet)
  m.quad('water',0x9bb9ac,at(.29,.004,-.104),at(.5,-.087,-.104),
    at(.5,-.087,.104),at(.29,.004,.104))
  m.quad('water',water,at(0,-.087,-.104),at(length,-.087,-.104),
    at(length,-.087,.104),at(0,-.087,.104))
  const level=soil(a,b)+.29
  for(const out of [m,f])out.box(a,level-.269,b,1.47,.456,1.21,grey,'stone')
  for(const s of sides){
    m.box(a+s*.655,level,b,.171,.213,1.23,0x98917c,'stone')
    m.box(a,level,b+s*.534,1.14,.208,.152,0x837966,'stone')
  }
  m.box(a,level+.022,b,1.15,.031,.931,water,'water')
  for(let j=0;j<6;j++){
    const drop=(t,w)=>[a+t*u*.21+w*v,.62-(.62-level-.033)*t*t,b+t*v*.21-w*u]
    const q=j/6,r=(j+1)/6
    m.quad('water',0x93b1a5,drop(q,-.043),drop(r,-.043),drop(r,.043),drop(q,.043))
  }
  block('basin',a,b,1.49,1.24,level+.12)
}

export function works(art){
  const contacts=[]
  function block(kind,x,z,w,d,h,min=-.32,axis){
    contacts.push({kind,x,z,w:w/2,d:d/2,h,min,axis})
  }
  const kit={m:meshWriter(art,3480),n:meshWriter(art,3493),f:meshWriter(art),block}
  pier(kit)
  wash(kit)
  head(kit)
  for(const outlet of outlets)flume(kit,outlet)
  return {contacts,body:kit.m.finish('陂田·架笕与分水闸'),detail:kit.n.finish('陂田·绞缚与洗具'),
    far:kit.f.finish('陂田·远渡')}
}

export function sweep(art){
  const {arm,pivot}=lever,{pole}=stroke(0)
  const m=meshWriter(art,55),n=meshWriter(art,56),k=meshWriter(art,57)
  // Heavy butt, tapered nose, through axle, stone in a two-strap sling.
  link(m,[-2.1,0,0],[1.34,0,0],.197,.214,oak)
  link(m,[1.29,.018,0],[arm+.13,.018,0],.121,.145,heart)
  link(m,[0,0,-.68],[0,0,.68],.131,.131,wet)
  for(const x of [-1.99,-1.61,1.17,1.24,1.33,1.41,arm-.07,arm+.06]){
    const d=x<1.33?.24:.179
    m.box(x,.008,0,.045,d,d,rope)
  }
  m.box(-1.8,-.299,0,.666,.406,.481,grey,'stone')
  for(const x of [-1.99,-1.61])m.box(x,-.21,0,.064,.647,.515,rope)
  for(const s of sides)m.box(0,0,s*.606,.226,.22,.061,iron)
  n.box(0,pole*.5,0,.057,pole,.057,culm)
  for(let i=0;i<=9;i++)n.box(0,pole*(i+.25)/9.45,0,.065,.024,.065,heart)
  for(const s of sides){
    link(n,[0,.38,0],[0,.244,s*.197],.028,.028,wet)
    link(n,[0,.244,s*.197],[0,0,s*.197],.028,.031,wet)
    n.box(0,0,s*.174,.037,.038,.09,iron)
  }
  lash(n,0,.38,0,.078,.079)
  k.lathe(0,0,0,[[0,-.094],[.126,-.094],[.157,.08],[.14,.08],[.111,-.079],[0,-.079]],heart,'wood',14)
  for(const [y,r] of [[-.069,.137],[.05,.161]])k.lathe(0,y,0,[[r,-.014],[r,.014]],wet,'wood',14)
  const beam=m.finish('桔槔·衡木'),rod=n.finish('桔槔·汲竿'),cup=k.finish('桔槔·翻斗')
  beam.position.y=pivot
  rod.add(cup)
  return {beam,rod,cup}
}

// Small round floating leaves only in open water. Taller lanceolate
// leaves mark the spill aprons, away from the existing marsh plantings.
export function margin(art){
  const m=meshWriter(art)
  const blade=(a,b,c,d,col)=>m.quad('vine',col,a,b,c,d,[0,0,1,0,1,.22,0,.22])
  for(const [x,z] of [[.45,-5.33],[1.65,-5.1],[7.3,-4.15],[8.25,-4.5],[13.4,-6.8],[14.7,-6.3]]){
    for(let i=0;i<13;i++){
      const t=i*2.4+x,u=x+.16*Math.sqrt(i)*Math.cos(t),v=z+.18*Math.sqrt(i)*Math.sin(t)
      const h=.013+.005*(i%3),r=.072+.046*Math.sin(i*1.5+z)**2
      const rim=j=>[u+r*Math.sin(t+j*.66),h+.007*Math.sin(j*2),v+r*Math.cos(t+j*.66)]
      const centre=[u,h-.007,v]
      for(let j=0;j<9;j++)blade(rim(j),rim(j+1),centre,centre,
        [0x788940,0x5a7131,0x829343,0x647c38][i%4])
    }
  }
  for(const {end:[x,z]} of outlets)for(const s of sides)for(let j=0;j<6;j++){
    const u=x+s*(.86+.15*Math.sin(j)),v=z-.5+.18*j,y=soil(u,v)-.032
    for(let i=0;i<10;i++){
      const a=i*2.4+j,c=Math.cos(a),d=Math.sin(a),h=.4+.19*Math.cos(a*3)
      const p=(t,w)=>[u+c*.33*t*t-d*w,y+h*t-.17*t*t*t,v+d*.33*t*t+c*w]
      const col=i%2?0x859239:0x61803b
      blade(p(0,-.009),p(0,.009),p(.61,.037),p(.61,-.037),col)
      blade(p(.61,-.037),p(.61,.037),p(1,0),p(1,0),col)
    }
  }
  return m.finish('陂田·浮叶与笕尾菖蒲')
}
