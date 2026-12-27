import {CatmullRomCurve3,Vector3} from 'three'
import {rng} from '../craft.js'

const greens=[0x486431,0x587937,0x718d41,0x86994b,0xa3ae5a]
const radial=(a,y=0)=>new Vector3(Math.cos(a),y,Math.sin(a))

// Pass each fork through its support points. Carry the seam along the cane
// so a bend over a spar doesn't open a notch in the bark.
export function cane(m,points,radius,fine){
  const curve=new CatmullRomCurve3(points.map(p=>new Vector3(...p)))
  const count=(points.length-1)*(fine?3:1),n=fine?4:3
  let side=new Vector3(1,0,0),prev
  for(let i=0;i<=count;i++){
    const t=i/count,p=curve.getPoint(t),axis=curve.getTangent(t)
    if(Math.abs(axis.dot(side))>.98)side.set(0,0,1)
    const back=axis.clone().cross(side).normalize()
    side=back.clone().cross(axis)
    const r=radius*(1-.83*t),ring=[]
    for(let j=0;j<n;j++){
      const a=j*2*Math.PI/n
      ring.push(p.clone().addScaledVector(side,r*Math.cos(a)).addScaledVector(back,r*Math.sin(a)).toArray())
    }
    if(prev)for(let j=0;j<n;j++){
      const k=(j+1)%n
      m.quad('leaf',t<.64?0x72522e:0x777233,prev[j],prev[k],ring[k],ring[j])
    }
    prev=ring
  }
}

// Raised midrib and a bent tip. At distance a broader outline stands in
// for neighbouring leaflets, retaining the gaps between sprays.
function blade(m,root,a,pitch,roll,len,width,color,fine){
  const u=radial(a,pitch).normalize(),v=radial(a+Math.PI/2).applyAxisAngle(u,roll)
  const normal=v.clone().cross(u)
  function at(t,s,h){
    const p=root.clone().addScaledVector(u,t*len).addScaledVector(v,s*width*len).addScaledVector(normal,h*len)
    p.y-=t*t*len*.36
    return p.toArray()
  }
  const base=root.toArray(),tip=at(1,.09,0)
  if(!fine){
    m.quad('leaf',color,base,at(.39,1.2,.12),tip,at(.48,-1.2,.1))
    return
  }
  const mid=at(.42,0,.205)
  for(const s of [-1,1]){
    const edge=at(.21,s*.81,.083),wing=at(.585,s,.063)
    m.quad('leaf',color,base,edge,wing,mid,undefined,.87)
    m.quad('leaf',color,mid,wing,tip,tip)
  }
}

export function spray(m,origin,angle,pitch,size,seed,fine){
  const rand=rng(seed),p=new Vector3(...origin)
  const middle=p.clone().addScaledVector(radial(angle,pitch).normalize(),size*.75)
  const tip=middle.clone().addScaledVector(radial(angle+.21,pitch-.79).normalize(),size*.68)
  const count=rand()<.46?5:7
  if(fine){
    m.beam(origin,middle.toArray(),.005,.005,0x788742,'leaf')
    m.beam(middle.toArray(),tip.toArray(),.004,.004,0x899346,'leaf')
  }else{
    const edge=v=>v.clone().addScaledVector(radial(angle+Math.PI/2),.009).toArray()
    for(const [a,b] of [[p,middle],[middle,tip]])m.quad('leaf',0x73833c,a.toArray(),edge(a),edge(b),b.toArray())
  }
  for(let i=0;i<count;i++){
    const t=(i+.52)/count,root=t<.5?p.clone().lerp(middle,2*t):middle.clone().lerp(tip,2*t-1)
    const a=angle+(i===count-1?.17:(i%2?1:-1)*(1.37-.62*t+.34*rand()))
    const slope=pitch*.43+.86*rand()-.56*t,roll=(rand()-.5)*1.72
    const length=size*(1.12-.29*t)*(.85+.35*rand()),width=.28+.13*rand()
    const color=greens[Math.floor(t*2.4+rand()*2.6)]
    if(fine||i%3!==1)blade(m,root,a,slope,roll,length*(fine?1:1.24),width,color,fine)
  }
}

// A loose taper of lilac bells. The smallest, unopened buds hang lowest.
export function bloom(m,[x,y,z],length,seed){
  const rand=rng(seed),n=Math.ceil(length*55)
  const at=t=>[x+.032*t,y-length*t,z+.043*t]
  m.beam(at(0),at(1),.005,.005,0x7a803e,'leaf')
  for(let i=0;i<n;i++){
    const t=(i+.7)/n,a=i*2.4+seed,r=(.062-.044*t)*(.86+.38*rand())
    const base=at(t),c=Math.cos(a),s=Math.sin(a)
    const petal=(u,v,h)=>[base[0]+r*(c*u-s*v),base[1]-r*h,base[2]+r*(s*u+c*v)]
    const lip=petal(1.13,0,.63),rim=petal(.68,0,.92)
    for(const k of [-1,1])m.quad('leaf',i%3?0xd1b8db:0xf7e5e2,base,petal(.73,k*.53,.23),lip,rim)
  }
}

export function climber(m,fine){
  // Weave through the split bamboo, crest the rear rail and follow the
  // first spar to the street. A second runner returns along the front.
  const trunk=[[-1.04,.351,.126],[-1.088,.565,.098],[-1.025,.754,-.102],[-1.07,.883,-.244],
    [-1.017,1.07,-.253],[-.988,1.255,-.31],[-1.052,1.396,-.326],[-1.081,1.583,-.262],
    [-.998,1.778,-.201],[-.816,1.94,-.24],[-.855,2.104,-.24],[-.697,2.204,-.209],
    [-.456,2.275,-.149],[-.389,2.384,-.152],[-.318,2.452,-.059],[-.277,2.431,.094],
    [-.251,2.355,.232],[-.33,2.326,.302],[-.379,2.346,.419],[-.428,2.2,.429],
    [-.392,2.071,.38],[-.448,1.881,.35]]
  const rear=[trunk[6],[-.848,1.449,-.239],[-.696,1.554,-.252],[-.603,1.752,-.207],
    [-.49,1.813,-.14],[-.444,1.711,-.106]]
  const lateral=[trunk[10],[-1.065,2.162,-.176],[-1.204,2.185,-.143],[-1.311,2.106,-.079],[-1.284,1.933,-.064]]
  const rail=[trunk[17],[-.195,2.292,.293],[-.078,2.351,.286],[-.009,2.394,.344],
    [.083,2.383,.425],[.192,2.297,.416],[.22,2.138,.375]]
  const low=[trunk[1],[-1.211,.694,.195],[-1.294,.895,.186],[-1.236,1.019,.121]]
  const pot=[[-.086,.981,-.09],[-.121,1.193,-.051],[-.041,1.338,-.041],
    [-.014,1.492,-.102],[.102,1.615,-.076],[.177,1.671,-.106]]
  const left=[pot[1],[-.236,1.252,.027],[-.313,1.409,.078],[-.426,1.484,.102]]
  const right=[pot[2],[.114,1.314,.082],[.247,1.406,.112],[.29,1.509,.134]]
  for(const [path,r] of [[trunk,.028],[rear,.013],[lateral,.014],[rail,.011],[low,.014],
    [pot,.02],[left,.012],[right,.012]])cane(m,path,r,fine)

  // Shoot angle, rise and leaflet length. Keep the centre of the lattice
  // open, pinch back the shoots nearest the lantern and let tips trail.
  function dress(path,seed,shoots){
    for(const [i,a,h,s] of shoots)spray(m,path[i],a,h,s,seed+137*i,fine)
  }
  dress(trunk,927,[[3,.52,.36,.121],[4,2.7,.55,.113],[7,2.1,.56,.14],[8,.91,-.13,.128],
    [9,2.36,.14,.15],[10,.49,.09,.144],[11,1.34,-.47,.149],[12,.51,-.28,.13],
    [13,2.8,-.29,.126],[15,.81,-.87,.111],[16,2.76,-.09,.146],[17,.27,-.65,.108],
    [18,3.66,-.64,.112],[19,-.32,-1.44,.09],[20,3.83,-1.12,.092],[21,.23,-1.06,.068]])
  dress(rear,657,[[1,.91,.19,.103],[2,1.88,.13,.12],[3,.18,.7,.116],[4,1.06,-.29,.11],[5,2.77,-1,.091]])
  dress(lateral,484,[[1,1.54,.29,.14],[2,2.54,.57,.123],[3,1.3,-.39,.132],[4,.78,-1.08,.103]])
  // Older shoots spread back across the shady corner where the two
  // rails meet. Leave the return to the lamp almost bare.
  dress(trunk,143,[[5,1.06,.31,.149],[6,2.72,.028,.123],[8,2.97,.24,.164],
    [10,1.64,.54,.176],[11,2.76,.48,.154],[12,1.63,-.41,.16],[16,3.49,-.42,.16]])
  dress(lateral,827,[[1,.36,-.22,.169],[2,1.12,.23,.147]])
  dress(rail,304,[[1,3.42,-.79,.117],[2,.86,-.42,.104],[4,3.68,-.56,.095],[5,-.44,-.43,.105],[6,3.4,-1.23,.069]])
  dress(low,509,[[1,.64,.28,.127],[2,2.33,.44,.113],[3,.54,.57,.115]])
  dress(pot,751,[[2,1.56,.04,.136],[3,2.56,.43,.121],[4,.62,.36,.112],[5,2.78,.65,.106]])
  dress(left,168,[[1,.67,.46,.098],[2,2.12,.29,.112],[3,.66,.51,.1]])
  dress(right,192,[[1,.2,.12,.116],[2,1.81,.64,.102],[3,2.63,.28,.112]])
  if(fine)for(const [i,p] of [trunk[11],trunk[18],trunk[19],rail[4],lateral[3],rear[4]].entries())
    bloom(m,p,[.29,.395,.204,.264,.307,.17][i],351+i*63)
}
