import {meshWriter} from '../architecture/mesh.js'
import {split} from '../architecture/storeyLining.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {tiledRoof} from '../architecture/roof.js'
import {place} from '../craft.js'
import {courtOffset} from './scale.js'
import {ritualLots} from './ritualPlan.js'

const red=0x923523,ox=0x6d291f,ink=0x3a211c,blue=0x3a635f,gold=0xc49750
const stone=0xb6ab96,bronze=0x73734d,elm=0x925337,sides=[-1,1]
const y=4.32

function musicFrame(m,n,block,drums){
  for(const s of sides){
    for(const t of sides){
      const x=s*3.64+t*2.94
      m.box(x,y+2.1,0,.24,4.2,.28,ox)
      m.box(x,y+.18,0,.49,.36,2.37,ink)
      m.box(x,y+3.94,0,.66,.26,.56,blue)
      for(const a of sides)n.beam([x,y+.36,a*1.09],[x,y+1.79,0],.139,.108,elm)
      n.beam([x,y+3.28,0],[x-t*.82,y+4.09,0],.125,.12,elm)
      block(x,0,.5,2.37,y+.36,y)
    }
    const x=s*3.64
    m.box(x,y+4.21,0,6.92,.272,.37,red)
    m.box(x,y+4.34,0,6.97,.064,.39,gold,'gilt')
    block(x,0,6.13,drums?1.91:.96,y+4.39,y)
    if(drums){
      // One hollow barrel hung horizontally. Both end skins face outwards,
      // and the painted hoops follow the bulge rather than a cylinder.
      const cy=y+2.11
      const sample=(i,r,v)=>[x+r*Math.cos(i*Math.PI/16),cy+r*Math.sin(i*Math.PI/16),v]
      for(let j=0;j<32;j++){
        for(const t of sides){
          const p=(i,r,v)=>sample(i,r,v*t)
          const strip=(r,a,u,b,color,mat)=>m.quad(mat,color,p(j,r,a),p(j+t,r,a),p(j+t,u,b),p(j,u,b))
          strip(1.61,0,1.52,.62,red,'wood')
          strip(1.52,.62,1.31,.93,ox,'wood')
          strip(1.315,.93,1.2,.94,red,'wood')
          // Planar hide UVs continue across the fan. A sector of the
          // window-paper atlas on each triangle would form a radial grille.
          const a=p(j,1.2,.94),b=p(j+t,1.2,.94),center=p(j,0,.94)
          const uv=q=>[(q[0]-x)/2.5+.5,(q[1]-cy)/2.5+.5]
          m.quad('lime',0xe2b97e,a,b,center,center,[...uv(a),...uv(b),.5,.5,.5,.5])
          strip(1.538,.57,1.53,.63,gold,'gilt')
          strip(1.358,.88,1.32,.93,gold,'gilt')
          const [u,h,v]=p(j,1.258,.948)
          n.box(u,h,v,.061,.063,.041,gold,'gilt')
        }
      }
      for(const t of sides){
        m.beam([x+t*1.36,cy+.79,0],[x+t*1.89,y+4.18,0],.086,.118,gold,'gilt')
        m.beam([x+t*1.39,cy-.73,0],[x+t*2.94,cy-.73,0],.155,.17,elm)
      }
    }else{
      for(let row=0;row<2;row++){
        const top=y+2.31+row*1.88,count=row?8:6
        if(!row)m.box(x,top,0,6.04,.185,.28,red)
        for(let j=0;j<count;j++){
          const f=(j+.5)/count,u=x+s*(f-.5)*5.38,r=(row?.186:.251)+.124*f
          const h=top-.47-2.79*r
          m.box(u,top-.26,0,.062,.55,.077,gold,'gilt')
          m.lathe(u,h,0,[[r,0],[r,.16*r],[.87*r,.93*r],[.76*r,2.28*r],[.35*r,2.59*r],[.28*r,2.81*r],[0,2.81*r]],bronze,'gilt',14)
          for(const [radius,v] of [[1.01,.14],[.854,1.38],[.792,2.01]])
            n.lathe(u,h+v*r,0,[[radius*r,0],[radius*r,.044]],gold,'gilt',14)
        }
      }
    }
  }
}

function deck(m,n,block,s){
  const run=.38,f={x:4.56*s,z:4.7,steps:24,run,half:1.29,dx:-s,dz:0}
  split(20.4,16.4,f,(x,z,w,d)=>{
    m.box(x,y-.21,z,w,.42,d,elm)
    block(x,z,w,d,y,y-.42)
    const count=Math.ceil(w/.45)
    for(let j=0;j<count;j++)
      n.box(x+w*((j+.5)/count-.5),y-.02,z,w/count-.014,.054,d,0x9c6243)
  })
  for(let i=0;i<24;i++){
    const u=s*(4.56-run*(i+.5)),h=.18*(i+1)
    m.box(u,h/2,f.z,run,h,2.58,ox)
    n.box(u,h-.028,f.z,run+.03,.064,2.6,elm)
    block(u,f.z,run,2.58,h)
  }
  for(const t of sides){
    const v=f.z+t*f.half
    m.beam([4.56*s,1.03,v],[-4.56*s,y+1.03,v],.128,.13,red)
    block(0,v,9.13,.147,y+1.07)
    for(let j=0;j<=24;j++){
      const u=s*(4.56-j*run),h=j*.18
      m.box(u,h+.51,v,.097,1.05,.097,red)
      n.box(u,(h+y+1.08)/2,v,.069,y+1.08-h,.074,blue)
    }
    m.box(0,y+1.03,v,9.25,.13,.16,red)
    m.box(0,y+.18,v,9.17,.14,.12,ink)
    // A high tie across the rear span, split outside the stairwell.
    for(const a of sides)m.box(7.38*a,y-.51,v,5.64,.38,.26,blue)
  }
  m.box(f.x,y+.52,f.z,.133,1.04,2.75,red)
  block(f.x,f.z,.133,2.75,y+1.05,y)
  for(const t of sides){
    m.box(t*8.42,y-.59,0,.49,.51,16.12,ox)
    for(const v of [-7,-2.6,7]){
      const x=t*8.42
      m.lathe(x,0,v,[[.59,0],[.59,.23],[.41,.32],[.47,.41],[.32,.5],[0,.5]],stone,'stone',12)
      m.lathe(x,.36,v,[[.315,0],[.324,.64],[.27,3.51]],red,'wood',12)
      block(x,v,1.12,1.12,y)
      for(let i=0;i<3;i++){
        m.box(x,3.13+i*.221,v,1+i*.56,.225,.52, i===1?blue:ox)
        m.box(x,3.17+i*.226,v,.54,.213,1.2+i*.39,red)
      }
    }
    for(const v of [-7,-2.6,7])m.box(t*4.21,y-.57,v,8.48,.47,.36,blue)
    m.box(0,y-.23,t*8.19,20.42,.54,.19,red)
    m.box(t*10.15,y-.23,0,.17,.54,16.42,ox)
    n.face(t>0?0:2)
    n.panel('beamPaint',0,y-.24,8.296,20.35,.431,0xd2aa74,[0,0,7,1])
  }
  n.face(0)
}

export function ritualGalleries(root,props,materials,obstacle,colonnade,railing){
  for(const {x,z,s,name} of ritualLots){
    const m=meshWriter(materials),n=meshWriter(materials),worldZ=z+courtOffset
    const block=(u,v,w,d,h,min=0,roof)=>obstacle(x-s*v,worldZ+s*u,d,w,h,min,roof&&{...roof,side:true})
    deck(m,n,block,s)
    railing(m,n,block,20.25,16.18,y)
    colonnade(m,n,block,17.6,13.4,y,10.48,5)
    musicFrame(m,n,block,s>0)
    const roof={hw:11.25,hd:8.79,eave:10.48,rise:5.28,hip:.84,wing:1.11,sweep:.41,crown:true,tint:0x627d72}
    tiledRoof(m,22.5,17.58,roof.rise,'jade',roof.eave,0,null,false,0,0,false,0,roof)
    block(0,0,22.5,17.58,15.76,10,roof)
    for(const t of sides)for(const u of [-7.04,-3.52,3.52,7.04]){
      silkLamp(n,u,9.72,t*7.41,1.79)
      silkLamp(n,u,3.85,t*7.43,.99)
    }
    place(root,m.finish(name),x,0,worldZ,-s*Math.PI/2)
    place(props,n.finish(name+'·宫悬'),x,0,worldZ,-s*Math.PI/2)
  }
}
