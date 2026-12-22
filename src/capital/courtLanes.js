import {meshWriter} from '../architecture/mesh.js'
import {facing} from './bearing.js'
import {datum} from './relief.js'
import {courtLaneGroups} from './courtLanesPlan.js'

const oak=0x503123,elm=0x966141,cane=0xc29255,straw=0xffe4ae,rope=0x543d27
const sides=[-1,1]

// Atlas quarters are crane, peony, bamboo and brocade. Fold the cloth over
// the pole with a short return. The border follows the uneven weighted hem.
function cloth(m,x,y,z,w,h,panel){
  const at=(u,t)=>[x+w*(u-.5),y-t*(h+.038*Math.sin(u*6.28+panel)),
    z+.09+t*.045+.031*Math.sin(14*u+t*.71)]
  const uv=(u,t)=>[panel*.25+.006+.238*u,.99-.98*t]
  for(let i=0;i<8;i++){
    const a=i/8,b=(i+1)/8
    for(const [p,q] of [[0,.48],[.48,1]]){
      m.quad('loom',0xfff6e6,at(a,p),at(a,q),at(b,q),at(b,p),
        [...uv(a,p),...uv(a,q),...uv(b,q),...uv(b,p)])
    }
    const back=u=>[x+w*(u-.5),y,z-.09]
    const tail=u=>[x+w*(u-.5),y-h*.41,z-.13]
    m.quad('loom',straw,back(a),at(a,0),at(b,0),back(b),[...uv(a,.08),...uv(a,0),...uv(b,0),...uv(b,.08)])
    m.quad('loom',straw,tail(a),back(a),back(b),tail(b),[...uv(a,.48),...uv(a,.08),...uv(b,.08),...uv(b,.48)])
  }
}

function dye(m,n,{tone,width},y,block){
  for(const s of sides){
    const x=s*1.72
    m.box(x,y+.04,0,.21,.24,1.08,oak)
    for(const t of sides)m.beam([x,y+.14,t*.44],[x,y+2.84,-.17],.113,.117,elm)
    n.box(x,y+2.59,-.11,.15,.11,.32,cane)
  }
  m.box(0,y+2.84,-.17,width,.13,.13,cane)
  for(let i=0;i<3;i++){
    const k=(i+tone)%3
    cloth(m,(i-1)*1.05,y+2.905,-.17,.98,[1.87,2.29,1.63][k],k)
  }
  // Two stave tubs at the low end. The third length is still dripping.
  for(const s of sides){
    const x=s*1.06
    m.lathe(x,y-.06,.14,[[.31,0],[.39,.57],[.32,.57],[.31,.48],[0,.48]],elm,'wood',10)
    for(const a of [.12,.39])n.lathe(x,y+a,.14,[[.345+a*.14,0],[.352+a*.14,.045]],rope,'wood',10)
  }
  block(0,-.04,3.56,.51,2.91)
  for(const s of sides)block(s*1.06,.14,.78,.78,.51)
}

function baskets(m,n,x,y,z,r,h,lid){
  const rim=h*.92
  m.lathe(x,y,z,[[r*.76,0],[r,rim],[r*.94,h],[r*.82,h],[r*.8,lid?h*.97:h*.43],[0,lid?h*.97:h*.43]],straw,'reed',10)
  n.lathe(x,y,z,[[r*1.009,rim-.03],[r*1.015,rim+.019]],rope,'wood',10)
  if(lid)n.box(x,y+h+.006,z,.17,.045,.062,oak)
}

// The shelf terminates below the lowest sill. Domestic wash baskets,
// sorting trays and folded lengths of cloth share the same trestles.
function lowBench(m,n,{lot,width},y,block){
  const tea=lot.use==='teaHall'||lot.use==='school',single=lot.use==='chamber'
  const top=single?.23:.45
  for(const s of sides)m.box(.62*s,y+top/2-.09,0,.13,top+.02,.64,oak)
  m.box(0,y+top-.055,0,width,.11,.74,elm)
  if(tea){
    for(const s of sides){
      baskets(m,n,s*.415,y+top,0,.36,s<0?.19:.32,false)
      n.lathe(s*.415,y+top+(s<0?.09:.15),0,[[.287,0],[.21,.076],[0,.097]],0x6f713a,'wood',10)
    }
  }else{
    baskets(m,n,-.42,y+top,0,.367,single?.68:.44,true)
    if(single)baskets(m,n,.4,y+top,0,.321,.37,false)
    else{
      for(let i=0;i<3;i++){
        m.box(.4,y+top+.061+i*.122,0,.74-i*.04,.122,.57,[0x52696a,0xd5b280,0x934635][i])
        n.box(.4,y+top+.061+i*.122,.289,.65-i*.04,.02,.02,oak)
      }
    }
  }
  block(0,0,width,.74,top+(tea?.32:single?.68:.47))
}

function freight(m,n,{kind,width,depth,height,tone},y,block){
  const wide=kind==='pack',a=width/2,b=depth/2,span=a-.19,edge=b-.15
  const high=y+height-.02,low=high-.47
  for(const s of sides){
    const x=s*span
    for(const t of sides){
      const top=(t<0?high:low)-.12
      m.box(x,(top+y-.09)/2,t*edge,.13,top-y+.09,.13,oak)
      n.beam([x,top-.59,t*edge],[x-s*.55,top,t*edge],.085,.085,elm)
    }
    m.beam([x,high-.17,-b+.03],[x,low-.17,b-.03],.11,.12,elm,'wood',true)
    m.box(0,(s<0?high:low)-.22,s*edge,width-.14,.15,.14,elm)
    block(x,0,.15,2*edge+.14,height-.065)
  }
  // A continuous cover with a sag between the laths and a scalloped edge.
  const panels=wide?5:3
  const at=(u,t)=>[width*(u-.5),high-.47*t-.086*Math.sin(Math.PI*t)-.054*Math.sin(u*panels*Math.PI)**2,depth*(t-.5)]
  const start=tone?.257:.507
  for(let i=0;i<panels*2;i++){
    const u=i/(panels*2),v=(i+1)/(panels*2),l=start+.116*(i%2),r=l+.116
    for(let j=0;j<4;j++){
      const p=j/4,q=p+.25
      m.quad('loom',straw,at(u,p),at(u,q),at(v,q),at(v,p),
        [l,.99-.77*p,l,.99-.77*q,r,.99-.77*q,r,.99-.77*p])
      if(i>0&&i%2===0)n.beam(at(u,Math.max(.02,p)),at(u,Math.min(.98,q)),.036,.034,cane)
    }
    const hem=t=>[width*(t-.5),low-.19-.115*Math.sin(t*panels*Math.PI)**2,b]
    m.quad('loom',straw,at(u,1),hem(u),hem(v),at(v,1),[l,.22,l,.01,r,.01,r,.22])
  }
  block(0,0,width,depth,height,height-.78)
  const count=wide?4:2,pitch=(width-.76)/count
  m.box(0,y+.085,0,pitch*count,.33,depth-.36,oak)
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*pitch,open=wide&&i===1+tone
    const layers=open?1:1+(i+tone)%3
    for(let k=0;k<layers;k++){
      const h=y+.49+.48*k
      m.box(x,h,0,pitch-.036,.48,depth-.44,(i+k)%2?straw:0xe4b780,'reed')
      for(const s of sides)n.box(x+s*pitch*.31,h,0,.051,.496,depth-.416,rope)
    }
    // One unbound consignment on the porcelain courts. Keep the pale
    // shoulders and narrow necks legible beyond the near-detail cutoff.
    if(open){
      for(const s of sides){
        const h=s<0?.89:.63,u=x+s*.29
        m.lathe(u,y+.73,0,[[.14,0],[.23,.15],[.26,.55*h],[.19,.76*h],[.089,h-.11],
          [.104,h],[.078,h],[.075,h-.1],[0,h-.14]],tone?0x8bbab1:0xf5e6c6,'glaze',12)
        n.lathe(u,y+.73,0,[[.245,0],[.273,.135],[.225,.135]],cane,'wood',12)
      }
    }
    block(x,0,pitch,depth-.36,open?1.62:.25+.48*layers)
  }
}

// Lean a winnowing tray against the mat. Continuous UVs across the fan
// keep the weave straight, with a raised cane rim and seven bindings.
function tray(m,n,x,y,z,r){
  const point=(a,f)=>[x+r*f*Math.cos(a),y+r*f*Math.sin(a),z-r*f*Math.sin(a)*.21]
  const uv=a=>[.5+.5*Math.cos(a),.5+.5*Math.sin(a)]
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7,b=(i+1)*Math.PI/7,p=point(a,1),q=point(b,1),o=[x,y,z]
    m.quad('reed',straw,p,q,o,o,[...uv(a),...uv(b),.5,.5,.5,.5])
    m.beam(p,q,.055,.05,cane)
    if(i%2===0)n.beam(point(a,.81),p,.035,.032,rope)
  }
}

function weave(m,n,{tone},y,block){
  for(const s of sides){
    m.box(1.33*s,y+1.1,-.31,.104,2.36,.12,oak)
    m.box(1.33*s,y+.04,0,.2,.22,1.06,elm)
  }
  m.box(0,y+2.26,-.31,3.1,.12,.12,cane)
  const sign=tone?-1:1
  const x=-sign*.45
  m.beam([x,y,.25],[x,y+2.29,-.224],1.86,.07,straw,'reed',true)
  for(const s of sides)n.beam([x+s*.81,y,.296],[x+s*.81,y+2.29,-.178],.037,.04,rope)
  tray(m,n,x,y+.57,.19,.573)
  for(let i=0;i<3;i++){
    const u=sign*(.63+.35*i),h=[1.67,2.37,2.02][i]
    m.lathe(u,y-.04,0,[[.165,0],[.126,h*.48],[.167,h],[0,h]],straw,'reed',8)
    for(const t of [.32,.74])n.lathe(u,y+h*t,0,[[.158,0],[.159,.068]],rope,'wood',8)
  }
  block(0,0,2.89,.96,2.33)
}

function stock(m,n,{kind,width,depth,height},y,block){
  const long=kind==='timber',rows=long?6:4,pitch=long?.295:.28
  for(const s of sides){
    const x=s*width*.34
    m.box(x,y+.04,0,.18,.23,depth,oak)
    for(const t of sides)m.box(x,y+height/2-.045,t*(depth/2-.076),.136,height+.09,.14,elm)
    n.beam([x,y+.21,depth/2-.061],[x-s*.6,y+1.13,depth/2-.061],.085,.086,oak)
  }
  for(let i=0;i<rows;i++){
    const h=y+.155+pitch*(i+.5),w=width-.028-.09*((i+1)%3)
    for(const s of sides){
      const z=s*(depth-.32)/4
      m.box(0,h,z,w,pitch,(depth-.33)/2,i%2?cane:elm)
      for(const t of sides)n.box(t*(w/2+.005),h,z,.012,pitch-.045,(depth-.42)/2,0xd7a66b)
    }
  }
  block(0,0,width,depth,.155+pitch*rows)
  for(const s of sides)block(s*width*.34,0,.14,depth,height)
}

const kits={dye,pack:freight,shade:freight,timber:stock,fuel:stock,weave,wash:lowBench,
  linen(m,n,{lot,tone},y){
    const top=y+(lot.use==='loft'?4.53:4.79)
    cloth(m,-.52,top,0,1.51,.93,tone)
    cloth(m,.83,top,0,.96,.67,(tone+2)%4)
  }
}

// Each writer already batches one court into one mesh per material.
// Local dimensions stay full-width until the shared travel grid boundary.
export function courtLanes(scene,art,low,solid){
  const batches=[]
  for(const {id:court,sites} of courtLaneGroups){
    const m=meshWriter(art),n=meshWriter(art)
    for(const site of sites){
      const {x,z,side,lot,kind}=site,[c,s]=facing(site)
      const y=kind==='linen'?datum(lot.x,lot.z):datum(x,z)
      m.face(side,x,z)
      n.face(side,x,z)
      function block(u,v,w,d,h,min=0){
        const a=x+c*u+s*v,b=z-s*u+c*v
        solid.push({x:a,z:b,w:(s?d:w)/2,d:(s?w:d)/2,h,min,shift:y-datum(a,b)})
      }
      kits[kind](m,n,site,y,block)
    }
    const main=m.finish(court+'·院作'),fine=n.finish(court+'·扎结')
    main.userData.sites=sites.map(s=>s.id)
    for(const mesh of fine.children){mesh.castShadow=false;mesh.layers.set(1)}
    scene.add(main,fine)
    const x=sites.reduce((a,b)=>a+b.x,0)/sites.length,z=sites.reduce((a,b)=>a+b.z,0)/sites.length
    const radius=Math.max(...sites.map(s=>Math.hypot(x-s.x,z-s.z)+s.width/2))
    batches.push({x,z,radius,main,fine})
  }
  return (p,zoom=1)=>{
    const scale=Math.max(.85,Math.min(zoom,2))
    for(const {x,z,radius,main,fine} of batches){
      const d=Math.hypot(p.x-x,p.z-z,(p.y??0)-2)-radius
      main.visible=d<(low?74:118)*scale+(main.visible?8:0)
      fine.visible=main.visible&&d<(low?22:38)*scale+(fine.visible?5:0)
    }
  }
}
