import {basket,greens,mandarins} from './rowHarvest.js'

const oak=0x84532e,elm=0xb27e4a,iron=0x493c32,hemp=0xe3bc81
const tau=2*Math.PI
const axle=.467,r=.376

// Two stave wheels on a common axle. The strakes, spokes, hub and keeper
// are visible through the gap under the slatted bed.
function wheel(m,s,fine){
  const n=fine?24:12,z=s*.347
  function at(t,d,v){return [axle+d*Math.cos(t),r+d*Math.sin(t),z+v*s]}
  for(let i=0;i<n;i++){
    const t=tau*i/n,u=tau*(i+1)/n
    const a=(d,v)=>at(t,d,v),b=(d,v)=>at(u,d,v)
    // A replaced felloe and a strip of worn iron along the running edge.
    const repaired=t>1.9&&t<2.72
    for(const [d1,v1,d2,v2,color] of [
      [.303,.034,.361,.034,repaired?0xc58e53:0x986239],[.361,.034,r,.034,iron],
      [r,.034,r,-.034,i%5===2?0x716053:0x605043],[r,-.034,.303,-.034,oak],[.303,-.034,.303,.034,oak],
      [.014,.071,.083,.065,elm],[.083,.065,.092,-.064,oak],[.092,-.064,.014,-.064,oak]
    ]){
      // The small hub needs fewer chords than the tyre.
      const hub=d1<.1,stride=2
      if(hub&&i%stride)continue
      const end=hub?(d,v)=>at(t+stride*tau/n,d,v):b
      const p=a(d1,v1),q=a(d2,v2),l=end(d2,v2),k=end(d1,v1)
      if(s>0)m.quad('wood',color,p,q,l,k)
      else m.quad('wood',color,k,l,q,p)
    }
    if(fine&&i%3===0){
      const p=a(.31,.036),q=a(.35,.036),l=at(t+.032,.35,.036),k=at(t+.032,.31,.036)
      if(s>0)m.quad('wood',iron,p,q,l,k)
      else m.quad('wood',iron,k,l,q,p)
    }
    if(i%2===0)m.beam(a(.065,0),a(.324,0),.039,.038,repaired?0xca9660:elm)
  }
  m.box(axle,r,z+s*.059,.046,.044,.045,iron)
}

function axles(m,fine){
  m.box(axle,r,0,.103,.108,.657,oak)
  for(const s of [-1,1]){
    wheel(m,s,fine)
    const z=s*.212
    m.box(.403,.489,z,1.508,.121,.086,oak)
    // The folding props bear the handle end of the parked cart.
    m.beam([-.306,.476,z],[-1.111,.628,z*1.07],.062,.078,elm,'wood',true)
    m.beam([-.216,.473,z],[-.323,.005,z],.064,.081,oak,'wood',true)
    m.beam([.039,.484,z],[-.291,.144,z],.049,.053,elm)
    m.beam([-1.101,.626,z*1.07],[-1.313,.667,z*1.09],.067,.075,0x634327,'wood',true)
    if(fine){
      // Dirt at the foot, a through-pin at the folding joint and two
      // turns of binding before the palm-polished part of the grip.
      m.beam([-.321,.013,z],[-.303,.093,z],.069,.085,0x513d30)
      m.box(-.221,.474,z+s*.044,.043,.043,.024,iron)
      for(const x of [-1.151,-1.123])
        m.box(x,.626-.19*(x+1.101),z*1.073,.021,.084,.078,0xb88c58)
    }
  }
  if(fine)for(let i=0;i<7;i++)m.box(-.235+.212*i,.574,0,.204,.058,.594,i%2?elm:0x9e7247)
  else m.box(.401,.574,0,1.476,.058,.594,elm)
  for(const s of [-1,1]){
    const z=s*.277
    for(const x of [-.293,.096,1.053]){
      m.box(x,.771,z,.059,.458,.05,oak)
      if(fine)for(const y of [.642,.846])
        m.box(x,y,z,.068,.034,.069,0xbe965d)
    }
    m.box(.397,.681,z,1.477,.105,.041,elm)
    m.box(.397,.88,z,1.49,.061,.051,elm)
    m.box(.758,.772,z, .558,.074,.036,0xa16b3a)
  }
  for(const x of [-.301,1.059])for(const y of [.68,.873])
    m.box(x,y,0,.061,.089,.594,x<0?oak:elm)
}

// Laced sack, pinched at the neck. Offset each course towards the
// heavier side and gather the cloth into short flutes at the tie.
function sack(m,x,y,z,w,h,fine){
  const n=fine?14:7
  const profile=[[.769,0],[.953,.073],[.986,.324],[.863,.66],[.663,.752],[.238,.817],[.173,.846],
    [.292,.99],[.177,.949],[0,.874]]
  const point=(k,j)=>{
    const [r,t]=profile[k],a=tau*j/n
    const b=w*r*(1+.047*Math.sin(3*a+t*2.9)+.025*Math.sin(4*a-t*6)+(k>3?.132*Math.cos(7*a):0))
    return [x+b*Math.cos(a)-t*t*w*.39,y+h*t+.012*Math.cos(3*a+t*3),z+.925*b*Math.sin(a)]
  }
  for(let i=0;i<n;i++)for(let j=1;j<profile.length;j++)
    m.quad('lime',i%3?0xcfa873:0xd8b27b,point(j-1,i),point(j,i),point(j,i+1),point(j-1,i+1))
  m.lathe(x-w*.269,y+h*.815,z,[[w*.255,0],[w*.248,.024]],0x6d4630,'wood',10)
  if(fine)for(let i=0;i<7;i++)m.beam(point(i,2),point(i+1,2),.011,.009,hemp)
}

function produce(m,fine){
  sack(m,.828,.604,-.043,.198,.754,fine)
  sack(m,.581,.606,.103,.138,.552,fine)
  basket(m,.259,.606,-.018,.224,.326,fine)
  mandarins(m,.259,.864,-.018,.212,fine)
  for(const [x,y,z,d] of [[-.135,.605,.088,.135],[-.098,.605,-.103,.123],[-.077,.764,.031,.166],
    [.514,.606,-.138,.124],[.87,.603,.169,.093]])if(fine||d>.13)greens(m,x,y,z,d,fine)
  // A hemp rope pulls the rear load down to both ends of the crossbar.
  for(const s of [-1,1]){
    const points=[[1.058,.795,s*.298],[1.013,.916,s*.266],[.874,1.091,s*.169-.03],
      [.823,1.164,s*.134-.043],[.814,1.206,s*.066-.043],[.828,1.228,-.043]]
    for(let k=1;k<points.length;k++)m.beam(points[k-1],points[k],.018,.019,hemp)
    if(fine){
      m.box(1.055,.794,s*.28,.083,.038,.083,hemp)
      m.beam([1.024,.791,s*.312],[1.077,.76,s*.317],.014,.013,0xad7c41)
      m.beam([1.077,.76,s*.317],[1.103,.669,s*.321],.013,.011,hemp,'wood',true)
    }
  }
  if(fine){
    m.box(.822,1.23,-.043,.031,.039,.045,0xa3713e)
    m.beam([.823,1.228,-.041],[.857,1.21,.018],.013,.018,hemp)
    m.beam([.857,1.21,.018],[.901,1.111,.041],.013,.016,hemp,'wood',true)
  }
}

// Empty carrying hamper. Rotate its tapered wall around the lower stave,
// which bears on the bed. The low side of its mouth sits on the end rail.
function hamper(m,fine){
  const n=fine?20:12,s=.722,c=Math.sqrt(1-s*s)
  const at=(i,r,h)=>{
    const a=tau*i/n,u=r*Math.sin(a)
    return [.259+c*u-s*h,.603+.173*s+s*u+c*h,r*Math.cos(a)]
  }
  const shell=fine?
    [[.173,0],[.178,.054],[.229,.465],[.238,.486],[.236,.512],[.212,.512],[.204,.474],[.155,.036]]:
    [[.173,0],[.236,.48],[.236,.512],[.208,.512],[.155,.036]]
  for(let i=0;i<n;i++){
    for(let j=1;j<shell.length;j++){
      const lower=shell[j-1],upper=shell[j],lip=upper[1]>=.48
      const col=lip?(i%5===2?0x80532d:0xc18d4d):upper[0]<lower[0]?0xc69a63:0xffdf9a
      m.quad('reed',col,at(i,...lower),at(i+1,...lower),at(i+1,...upper),at(i,...upper),
        [i/n,lower[1]*1.38,(i+1)/n,upper[1]*1.38+(lower[1]===upper[1]?.04:0)])
    }
    for(const [r,h] of [shell[0],shell.at(-1)]){
      const centre=at(0,0,h)
      m.quad('reed',0xcfaa75,at(h?i:i+1,r,h),at(h?i+1:i,r,h),centre,centre)
    }
    if(!fine)continue
    m.beam(at(i,.174,.006),at(i,.237,.491),.014,.012,i%4?0xb17a3d:hemp)
    for(const [r,h] of [[.183,.063],[.221,.361],[.233,.451]]){
      m.beam(at(i,r,h),at(i+1,r,h),.014,.015,h>.4?oak:0xbf8d51)
    }
  }
  // A loose loop falls into the mouth. Its two roots are tied to the lip.
  const point=t=>at(n*.082*Math.cos(t),.226-.083*Math.sin(t),.499-.161*Math.sin(t))
  const steps=fine?10:4
  for(let j=0;j<steps;j++)m.beam(point(j*Math.PI/steps),point((j+1)*Math.PI/steps),.017,.016,oak)
}

// A faded cover wraps the last bound parcel and folds back over the side
// rail. The crease follows the rail before the free edge drops outside.
function cover(m,fine){
  const n=fine?12:4
  const profile=[[.792,-.222],[.826,-.158],[.841,.039],[.898,.213],
    [.924,.263],[.92,.299],[.887,.322],[.804,.336],[.757,.349]]
  function pt(i,j){
    const t=i/n,[h,z]=profile[j],free=Math.max(0,(j-5)/3)
    const ripple=.009*Math.sin(18*t+.65*j)+.005*Math.cos(28*t)
    return [.696+.317*t+.028*Math.sin(j*.61)+free*(.07*t-.071),
      h+ripple*(1-free)+free*(.102*t+.014*Math.sin(10*t)),z+free*ripple*2.2]
  }
  for(let i=0;i<n;i++)for(let j=1;j<profile.length;j++){
    const a=pt(i,j-1),b=pt(i+1,j-1),c=pt(i+1,j),d=pt(i,j)
    const col=j===8?0x9a9c82:i===0?0x485b5e:0x58757b
    m.quad('lime',col,d,c,b,a,[i/n,j/8,(i+1)/n,(j-1)/8])
    m.quad('lime',col,a,b,c,d,undefined,.73)
  }
}

function unloading(m,fine){
  hamper(m,fine)
  // Leave the centre slats clear. Two short runners keep the bound
  // packet above the bed, with one lifted corner under the cloth.
  for(const z of [-.147,.129])m.box(.8,.629,z,.395,.052,.054,oak)
  const count=fine?5:2
  for(let i=0;i<count;i++){
    const t=(i+.5)/count
    m.box(.795+.012*Math.cos(2*i),.733,-.209+t*.403,.433,.156,.403/count-.006,
      [0xdcb073,0xd6a165,0xeac486][i%3],'reed')
  }
  for(const x of [.634,.933]){
    m.box(x,.816,-.007,.026,.018,.412,oak)
    for(const z of [-.211,.198])m.box(x,.735,z,.026,.177,.016,oak)
  }
  cover(m,fine)
}

export function handcart(m,fine,variant=0){
  axles(m,fine)
  if(variant===1)unloading(m,fine)
  else produce(m,fine)
}
