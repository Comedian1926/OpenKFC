import {tiledRoof} from '../architecture/roof.js'
import {ridgeLift} from '../architecture/rooflines.js'

import {crownWings,wingRoof,wingPosts} from './xuandeCrownPlan.js'

const sides=[-1,1],red=0xa23b25,ox=0x712b21,pine=0x305654,jade=0x55827b
const bronze=0xbc8e4a,stone=0xb7ac97,cream=0xffd681

// No sill or platform. Paired posts, transverse ties, cantilever sets
// and two purlins leave every bay open, including the end approaches.
export function gallery(m,n,solid,lot,low){
  const {x,z,w,depth,bays,pitch,roof}=lot
  const {hw,hd,eave:e,rise,wing}=roof,b=depth/2
  const lip=u=>wing*(Math.abs(u)/hw)**4.5
  tiledRoof(m,2*hw,2*hd,rise,'jade',e,x,null,false,z,0,false,0,roof)
  solid.push({x,z,w:hw,d:hd,h:e+rise,min:e-1.08,roof})
  // A one-sided strip follows each raised hip, including the five
  // segments of the outer cap. Keep the original roof as the ceiling.
  const run=hd*roof.hip,length=Math.hypot(run,hd)
  for(const a of sides)for(const b of sides){
    const section=[]
    for(let i=0;i<=5;i++){
      const t=a>0?1-i/5:i/5,u=hw-run*t
      section.push(x+a*u,e+rise*t*(.53+.47*t)+wing*(1-t)**2+
        ridgeLift(roof,u,hw-run,t)+.201)
    }
    solid.push({x:x+a*(hw-run/2),z:z+b*hd/2,w:length/2,d:.085,min:e-.12,h:e+rise+.35,
      axis:[a*run/length,b*hd/length],roof:{section,eave:e,rise,hip:0,hw:.085,hd:length/2,side:true,ridgeWidth:0}})
  }
  n.face(0,x,z)
  for(let i=0;i<=bays;i++){
    const u=i*pitch-w/2
    m.box(u,e-.56,0,.28,.34,depth+.49,ox)
    const t=Math.min(1,(hw-Math.abs(u))/(hd*roof.hip))
    const top=e+rise*t*(.53+.47*t)+ridgeLift(roof,u,hw-hd*roof.hip,t)
    m.box(u,(e-.41+top-.15)/2,0,.208,top-e+.26,.221,red)
    for(const s of sides){
      const v=s*b
      m.lathe(u,0,v,[[.318,0],[.318,.182],[.23,.31],[0,.31]],stone,'stone',8)
      m.lathe(u,.27,v,[[.204,0],[.178,e-.93]],red,'wood',low?8:10)
      solid.push({x:x+u,z:z+v,w:.23,d:.23,min:0,h:e-.63})
      m.box(u,e-.913,v,.44,.287,.48,ox)
      m.beam([u,e-.897,v],[u,e-.382+lip(u),s*(hd-.32)],.24,.21,red,'wood',true)
      m.box(u,e-.445+lip(u),s*(hd-.407),1.28,.189,.26,jade)
      m.beam([u,e-.53,v],[u,Math.min(e+rise*.48,top-.31),0],.16,.19,pine)
      if(i===0||i===bays){
        m.beam([u,e-.61,v],[Math.sign(u)*(hw-.07),e+wing-.31,s*(hd-.07)],.205,.24,ox,'wood',true)
      }
      n.box(u,e-.679,v+s*.41,.82,.153,.21,pine)
      for(const t of sides){
        n.box(u+t*.32,e-.56,v+s*.41,.17,.12,.19,bronze)
        n.beam([u+t*.32,e-.55,v+s*.41],[u+t*.48,e-.37+lip(u),s*(hd-.42)],.13,.148,red)
      }
    }
  }
  for(const s of sides){
    m.box(0,e-.71,s*b,w+.36,.465,.334,pine)
    const edge=u=>[u,e-.313+lip(u),s*(hd-.41)]
    n.face(s===1?0:2,x,z)
    for(let i=0;i<bays;i++){
      const u=i*pitch-w/2
      m.beam(edge(u),edge(u+pitch),.191,.175,ox,'wood',true)
      n.panel('beamPaint',u+pitch/2,e-.725,b+.172,pitch-.51,.31,0xf7d399,[0,0,2,1])
      for(let j=0;j<(low?4:7);j++){
        const a=u+pitch*(j+.5)/(low?4:7)
        n.beam([a,e+.09,b],[a,e-.267+lip(a),hd-.073],.12,.12,j%2?ox:red,'wood',true)
      }
    }
  }
}

// The pole stands behind the embroidered face. The top edge is sewn to
// the projecting crossbar. Edge stripes, split hem and curved folds share
// vertices along their seams and use the existing cloth/depth wind binding.
export function standard(m,solid,{x,z,bar,width,fall,base,field,s}){
  m.face(0,x,z)
  const r=base?.296:.433
  m.lathe(0,base,0,[[r,0],[r,.39],[r*.77,.54],[r*.77,.75],[.19,.87]],stone,'stone',8)
  m.lathe(0,base+.82,0,[[.185,0],[.102,bar-base-.5]],red,'wood',10)
  m.lathe(0,bar+.25,0,[[.13,0],[.248,.17],[.166,.45],[.18,.59],[0,1.09]],bronze,'stone',10)
  m.box(0,bar,0,.17,.165,.59,ox)
  m.box(0,bar,.32,width+.41,.134,.132,bronze)
  for(const t of sides)m.beam([0,bar+.57,0],[t*width*.464,bar,.32],.042,.042,bronze)
  solid.push({x,z,w:r,d:r,h:base+.85,min:base},
    {x,z,w:.157,d:.157,h:bar+1.34,min:base+.8},
    {x,z:z+.32,w:width/2+.205,d:.077,h:bar+.12,min:bar-.07})
  const tint=field==='red'?0xd44728:0x407886,hem=field==='red'?0x85281c:0x1d444f
  const point=(u,t)=>{
    const drop=t+Math.max(0,(t-.73)/.27)*(.145*Math.abs(u)-.145)
    return [u*width/2+.08*t*t,bar-.035-fall*drop,
      .32+t*(.29+.156*Math.sin(u*5.8+3.4*t+s*.53)+.095*Math.sin(7.3*t-u))]
  }
  const cols=[-1,-.88,-.76,-.4,0,.4,.76,.88,1],rows=[0,.053,.096,.23,.37,.51,.66,.73,.87,.93,1]
  m.hanging(bar-.035,fall)
  for(let i=1;i<cols.length;i++)for(let j=1;j<rows.length;j++){
    const a=cols[i-1],b=cols[i],u=rows[j-1],v=rows[j]
    const band=Math.min(i,cols.length-i,j,rows.length-j)
    const tone=band===1?hem:band===2?cream:tint
    m.quad('windCloth',tone,point(a,v),point(b,v),point(b,u),point(a,u),
      [(a+1)/2,2*(1-v),(b+1)/2,2*(1-u)])
  }
  m.hanging()
}

// A hollow, swept ceramic fan on a short shoe beyond the original
// inward curl. The shoe follows the exposed end pitch. All four faces
// converge towards the returned tip, including the narrow gilt edge.
export function fin(m,solid,host){
  const {x,z,hw,hd,hip,eave,rise,size:k}=host
  const run=hd*hip,end=hw-run
  const peak=eave+rise+ridgeLift(host,end,end,1)
  const left=.71,right=left+1.1*k
  const bed=u=>{
    const t=1-u/run
    return eave+rise*t*(.53+.47*t)+ridgeLift(host,end+u,end,t)-.083
  }
  const bands=[
    [left,bed(left),right,bed(right),.236],
    [left,peak+.11*k,right,peak-.17*k,.27],
    [.76,peak+.51*k,left+1.04*k,peak+.38*k,.236],
    [.65,peak+.99*k,left+.78*k,peak+1.07*k,.185],
    [.57,peak+1.34*k,left+.52*k,peak+1.51*k,.128],
    [.4,peak+1.63*k,.93,peak+1.85*k,.082],
    [.26,peak+1.99*k,.39,peak+2.01*k,.04]
  ]
  for(const sign of sides){
    m.face(sign===1?0:2,x,z)
    const point=(i,f,t)=>{
      const [a,y,b,h,d]=bands[i]
      return [end+a+(b-a)*f,y+(h-y)*f,t*d]
    }
    for(let i=1;i<bands.length;i++){
      for(const t of sides){
        const a=t>0?i-1:i,b=t>0?i:i-1
        for(const [u,v,c] of [[0,.16,bronze],[.16,.7,pine],[.7,1,jade]])
          m.quad('stone',c,point(a,u,t),point(a,v,t),point(b,v,t),point(b,u,t))
        const f=t>0?1:0
        m.quad('stone',t>0?jade:bronze,point(i-1,f,t),point(i-1,f,-t),point(i,f,-t),point(i,f,t))
      }
    }
    const i=bands.length-1
    m.quad('stone',bronze,point(i,0,1),point(i,1,1),point(i,1,-1),point(i,0,-1))
    solid.push({x:x+sign*(end+(left+right)/2),z,w:(right-left)/2,d:.245,
      min:bed(right),h:peak+1.05*k},
      {x:x+sign*(end+.635),z,w:.375,d:.158,min:peak+.84*k,h:peak+2.01*k})
  }
}


// Gather the silk between the exposed south purlins, not on the
// windows. Anchor the two edges of each scallop to the same timber.
export function gateSilk(m,{z},viewingBay=false){
  function swag(x,left,right,y,depth,drop){
    m.face(0,x,z)
    const point=(t,q)=>{
      const bow=4*t*(1-t)
      return [left+(right-left)*t,y(t)-drop*(.31*bow+q*(.19+.5*bow)),
        depth+bow*(.096+.047*Math.sin(q*9+t*3))]
    }
    for(let i=0;i<10;i++){
      const a=i/10,b=(i+1)/10
      for(const [u,v,c] of [[0,.39,0xbc3824],[.39,.72,0xe05330],[.72,.88,cream],[.88,1,0x932919]])
        m.quad('courtSilk',c,point(a,v),point(b,v),point(b,u),point(a,u),[2*a,1-v,2*b,1-u])
    }
  }
  // Existing upper and lower eaves have different post grids. The wing
  // centre bays remain completely open on both sides of the wall.
  for(const [count,w,y,d,drop,lift] of [[8,29*.885,18.13,4.31,1.09,.8],[9,29,13.91,4.2,.87,.71]]){
    const h=u=>y+lift*(Math.abs(u)/(w/2+(count===8?1.915:1.46)))**4.5
    for(let j=0;j<count;j++){
      // On the projecting viewing bay let the joinery show. Retain
      // three central lengths below and the returns on the pavilion wings.
      if(viewingBay&&(count===8||Math.abs(j-4)>1))continue
      const a=w*(j/count-.5),b=a+w/count
      swag(0,a,b,t=>h(a)*(1-t)+h(b)*t,d,drop)
    }
  }
  for(const {x} of crownWings)for(const i of [0,2])
    swag(x,wingPosts[i],wingPosts[i+1],()=>wingRoof.eave-.41,wingRoof.hd-.39,.74)
}
