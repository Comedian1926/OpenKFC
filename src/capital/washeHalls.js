import {tiledRoof} from '../architecture/roof.js'
import {columnBase,corbel,screen} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {washeGalleryPlan} from './washeGalleryPlan.js'
import {washeGallery} from './washeGallery.js'
import {shopFit} from './washeShops.js'

const oak=0x522e20,cedar=0x925339,pine=0x30554e,red=0x8c3023
const gold=0xc7964d,stone=0x938574,sides=[-1,1]
const styles={
  dance:{hip:.85,wing:1.03,tint:0x526666,collar:[4.75,2.25]},
  rake:{hip:.73,wing:.79,sweep:.26,tint:0x697973},
  robes:{hip:0,wing:0,gable:'loft',local:true,lined:true,tint:0x777265},
  entry:{hip:.53,wing:.71,tint:0x676d69},
  tea:{hip:.88,wing:.79,sweep:.18,tint:0x5f7477},
  scores:{hip:0,wing:0,gable:'round',local:true,lined:true,tint:0x827d72}
}

// Two short weather covers span between the end posts below the unequal
// eaves. The three shop roofs themselves remain independent and clear.
export function washeLinks(m,n,far,obstacle,lots){
  for(const out of [m,n,far])out.face(0)
  const row=lots.filter(l=>l.side===3).sort((a,b)=>a.z-b.z)
  for(let i=1;i<row.length;i++){
    const north=row[i-1],south=row[i]
    const start=north.z+north.w/2-.2,end=south.z-south.w/2+.2
    const x=(north.x+south.x)/2,z=(start+end)/2,d=end-start
    for(const out of [m,far])out.box(x,3.17,z,4.84,.12,d,0x576562,'tiles')
    obstacle(x,z,4.84,d,3.23,2.93)
    for(const s of sides){
      m.beam([north.x+s*2.1,3.03,start],[south.x+s*2.1,3.03,end],.17,.19,oak)
      n.box(x+2.39*s,3.12,z,.081,.17,d,cedar)
    }
    for(let j=0;j<=5;j++)n.box(x,3.066,start+d*j/5,4.74,.092,.078,cedar)
  }
}

// Roof patches reset the writer's face for each pitch. Rotate those four
// frames as well as the contacts when turning a stall down the east lane.
export function washeHall(m,n,far,obstacle,lot){
  const {x,z,w,d,side,use,eave:h,rise}=lot
  const u=[1,0,-1,0][side],v=[0,-1,0,1][side]
  const block=(a,b,width,depth,...rest)=>obstacle(x+u*a-v*b,z+v*a+u*b,
    side%2?depth:width,side%2?width:depth,...rest)
  const gallery=washeGalleryPlan(lot)
  if(gallery)return washeGallery(m,n,far,block,lot,gallery)
  const stage=use==='dance',stand=use==='rake',a=w/2-.2,b=d/2-.2
  const timber=stage||use==='entry'?red:oak
  function roof(hw,hd,eave,rise,profile,over){
    const shape={hw,hd,eave,rise,side:!!(side%2),...profile}
    block(0,0,2*hw,2*hd,eave+rise,eave-.46,shape)
    const inset=shape.collar?.map(r=>r*2)
    for(const out of [m,far]){
      const local={...out,face:i=>out.face((side+i)%4,x,z)}
      // Keep the long ridge without drawing the tiny gable vents
      // and their carved cheeks in the distant mesh.
      const form=out===far&&shape.gable?{...shape,gable:null,hip:.12}:shape
      const style=out===m&&(stage||stand||use==='entry')?'slate':'house'
      tiledRoof(local,hw*2,hd*2,rise,style,eave,0,inset,false,0,0,false,0,form,over)
      out.face(side,x,z)
    }
  }
  const over=stage?1.12:.78
  roof(w/2+over,d/2+over,h,rise,styles[use],over)
  if(stage)roof(5.95,3.45,10.25,2.53,
    {hip:.84,wing:1.08,sweep:.45,crown:true,bell:true,tint:0x5d7978},1.2)
  n.face(side,x,z)
  const level=stage?1.26:.04
  for(const out of [m,far]){
    const top=stage&&out===m?level-.048:level
    out.box(0,top/2-.09,0,w+.36,top+.18,d+.36,stone,'stone')
    for(const s of sides){
      out.box(0,h-.28,s*b,w+.45,.43,.31,timber)
      out.box(s*a,h-.23,0,.31,.36,d+.26,timber)
    }
  }
  block(0,0,w+.36,d+.36,level)
  function post(i,j){
    const size=stage?.39:.24,y=level+.28
    for(const out of [m,far])out.box(i,(h+level)/2,j,size,h-level,size,timber)
    m.box(i,level+.14,j,size+.16,.28,size+.16,stone,'stone')
    block(i,j,size+.16,size+.16,y)
    block(i,j,size,size,h,y)
    columnBase(n,i,level,j,stage)
    m.box(i,h-.52,j,size+.18,.26,size+.23,pine)
    m.box(i,h-.3,j,size+.52,.19,size+.73,cedar)
    if(j===b)corbel(n,i,h-.24,j,stage,false)
    for(const s of sides)if(Math.abs(i+s*.65)<a)
      n.beam([i,h-1.02,j],[i+s*.69,h-.42,j],.128,.16,cedar)
  }
  const row=stage?[-a,-5.58,5.58,a]:stand?[-a,-4.39,-1.42,1.42,4.39,a]:
    use==='robes'?[-a,-3.27,-1.37,1.37,3.27,a]:
    use==='entry'?[-a,-2.01,2.01,a]:[-a,-a/3,a/3,a]
  for(const i of row){
    post(i,b)
    post(stage&&Math.abs(i)<a?Math.sign(i)*3.32:i,-b)
    m.box(i,h-.21,0,.24,.36,d+1.1,cedar)
  }
  for(const s of sides){
    block(0,s*b,w+.45,.32,h,h-.51)
    n.box(0,h-.497,s*b,w+.18,.063,.33,gold)
  }
  if(stage)dance(m,n,far,block,h,b)
  else if(stand)rake(m,n,far,block,a,b)
  else shopFit(m,n,far,block,lot,a,b)
}

// A continuous double eave surrounds an open lantern above the playing
// floor. The upper frame lands on two transverse ties, leaving the sight
// line between the two red front columns completely free.
function dance(m,n,far,block,h,b){
  for(const s of sides){
    for(const out of [m,far]){
      out.box(0,h-.2,s*2.25,14.5,.49,.39,red)
      out.box(0,9.46,s*2.25,9.51,1.48,.14,pine)
      out.box(s*4.75,9.46,0,.14,1.48,4.5,pine)
      out.box(0,10.04,s*2.25,10.23,.36,.36,red)
      out.box(s*4.75,10.04,0,.36,.36,5.06,red)
      for(const x of [-4.75,0,4.75])out.box(x,8.77,s*2.25,.32,2.81,.32,red)
    }
    for(let j=-3;j<=3;j++){
      m.box(1.19*j,9.43,2.25*s,.097,1.24,.22,cedar)
      n.box(1.19*j,9.4,2.34*s,1.04,.73,.048,0xe6bf86,'paper')
    }
    for(const t of sides){
      m.beam([4.75*s,7.42,2.25*t],[3.4*s,8.81,2.25*t],.23,.27,pine)
      n.box(4.75*s,9.95,2.25*t,1.4,.18,1.4,gold)
    }
    m.box(s*4.75,8.78,0,.32,.36,4.86,red)
    m.box(0,8.78,s*2.25,9.66,.36,.32,red)
    m.box(0,1.125,s*4.452,14.8,.15,.12,cedar)
    silkLamp(n,s*6.34,h-.43,b+.33,1.39)
    for(let j=0;j<5;j++){
      const x=s*(2.48+j*1.06)
      m.box(x,.64,4.49,.95,.75,.135,red)
      n.box(x,.64,4.564,.78,.58,.036,pine)
      for(const k of sides)n.beam([x,.84,4.6],[x+.28*k,.64,4.6],.046,.05,gold)
    }
    // Balustrades along the two exposed returns.
    m.box(7.1*s,2.16,0,.15,.15,8.43,red)
    block(7.1*s,0,.17,8.43,2.24,1.26)
    for(let j=-6;j<=6;j++)m.box(7.1*s,1.69,j*.61,.088,.9,.088,cedar)
  }
  // Coloured apron boards and three flights share the same deck datum.
  m.box(0,1.23,0,14.76,.06,8.96,cedar)
  for(let j=-12;j<=12;j++)n.box(0,1.263,j*.342,14.47,.006,.014,oak)
  for(const x of [-4.8,0,4.8]){
    const s=x?-1:1,width=x?2.56:3.94
    for(let j=1;j<=6;j++){
      const y=.18*j,z=s*(4.48+(6.5-j)*.34)
      m.box(x,y/2,z,width,y,.34,cedar)
      n.box(x,y-.041,z+.16*s,width+.04,.082,.054,gold)
      block(x,z,width,.34,y)
    }
  }
  // The painted moon and the two entrances are visible from the back
  // benches. No central post or back wall across either actor's stair.
  for(const out of [m,far]){
    out.box(0,4.14,-2.49,6.58,5.76,.23,pine)
    out.box(0,6.69,b,11.04,.62,.42,pine)
  }
  block(0,-2.49,6.58,.24,7.02,1.26)
  m.panel('scroll',0,3.92,-2.365,5.96,4.62,0xefce98,[.02,.67,.98,.99])
  for(const s of sides){
    m.box(3.13*s,4.1,-2.35,.15,5.62,.21,red)
    m.box(0,3.92+s*2.36,-2.34,6.32,.13,.18,gold)
    hangingWing(m,n,s,b)
    block(5.43*s,b+.31,1.49,.32,6.58,1.52)
  }
  // Radial ribs framing a gilded disc, above the landscape.
  const point=(i,r)=>[r*Math.cos(i*Math.PI/24),4.38+r*Math.sin(i*Math.PI/24),-2.31]
  for(let i=0;i<48;i++){
    m.quad('wood',0xe4ba63,point(i,.78),point(i+1,.78),point(i+1,.85),point(i,.85))
    if(i%2===0)n.beam(point(i,.85),point(i,1.12),.039,.056,gold)
  }
  for(let i=0;i<3;i++){
    const start=(i-1.5)*3.58
    const p=(j,k)=>[start+j*3.58/16,6.6-k*(.47+.67*Math.sin(Math.PI*j/16)),b+.24+.067*Math.cos(j*2.36)]
    for(let j=0;j<16;j++){
      m.quad('loom',0xefc88c,p(j,1),p(j+1,1),p(j+1,0),p(j,0),[.26+j*.014,.93,.274+j*.014,.04])
      n.beam(p(j,1),p(j+1,1),.068,.073,gold)
    }
  }
}

function hangingWing(m,n,s,b){
  const point=(i,j)=>{
    const f=j/12,tuck=Math.sin(f*Math.PI*.89)**2
    return [s*(5.43+(i/8-.56)*(1.42-tuck)+.21*tuck),6.58-f*5.01,b+.31+.126*Math.sin(2.41*i+f)]
  }
  for(let i=0;i<8;i++)for(let j=0;j<12;j++){
    const u=s>0?i:8-i
    m.quad('loom',0xffdab4,point(u,j+1),point(u+s,j+1),point(u+s,j),point(u,j),
      [.26+i*.029,.09+(j+1)*.072,.289+i*.029,.09+j*.072])
  }
  n.box(s*5.62,3.67,b+.33,.53,.156,.32,gold)
}

// Twin stepped banks leave a level north-south lane under the roof.
// Each outer stair reaches a full-width landing behind its own back row.
function rake(m,n,far,block,a,b){
  for(const s of sides){
    const x=s*3
    for(let i=0;i<4;i++){
      const z=b-.63-i*1.23,y=.04+.36*(i+1)
      m.box(x,y/2,z,2.98,y,1.23,oak)
      block(x,z,2.98,1.23,y)
      m.box(x,y+.21,z-.19,2.77,.42,.44,cedar)
      m.box(x,y+.462,z-.19,2.84,.084,.49,i%2?pine:red,'loom')
      block(x,z-.19,2.84,.49,y+.51,y)
      for(const t of sides)n.box(x+t*1.12,y+.21,z+.035,.13,.42,.126,gold)
      for(let k=0;k<2;k++){
        const top=y-(1-k)*.18,v=z+(.5-k)*.615,u=s*5.65
        m.box(u,top/2,v,2.32,top,.615,cedar)
        block(u,v,2.32,.615,top)
        n.box(u,top-.039,v+.296,2.31,.077,.043,gold)
      }
    }
    for(const out of [m,far]){
      out.box(s*4.16,.74,-2.48,5.3,1.48,2.09,oak)
      out.box(s*4.16,2.07,-b,5.32,1.19,.16,red)
    }
    block(s*4.16,-2.48,5.3,2.09,1.48)
    block(s*4.16,-b,5.32,.17,2.67,1.48)
    m.box(s*4.16,2.68,-b,5.44,.12,.24,cedar)
    for(const u of [1.48,a]){
      m.beam([u*s,1.15,b],[u*s,2.44,-1.46],.14,.17,red)
      block(s*u,-2.43,.16,2.2,2.52)
      m.box(s*u,2.44,-2.43,.14,.15,2.1,red)
      for(let j=0;j<=8;j++){
        const z=b-j*.62,y=.12+.176*j
        m.box(u*s,y+.44,z,.116,.98,.116,cedar)
        block(u*s,z,.13,.13,y+.97)
      }
    }
    screen(n,s*4.16,2.07,-b+.114,4.98,.96,12,1)
  }
}
