import {meshWriter} from '../mesh.js'
import {shopProfiles} from './profiles.js'

// Reconstruct the section of fronts.py's 7.154 m shop roof in the first
// fitted frame. The other three shops retain the exact same relative matrices.
export function marketRoof(material){
  const m=meshWriter({wood:material})
  const half=3.577*1.20349323,run=3.556*1.15958744,centre=.152467625
  const point=(u,t,s,h=0)=>[half*u,3.66+.99811542*(1.557*(.57*t+.43*t*t)+(.59-.35*t)*u**8+h),centre+s*run*(1-t)]
  const tile=0x22252a
  for(const s of [-1,1]){
    for(let i=0;i<28;i++){
      const a=i/14-1,b=(i+1)/14-1
      for(let j=0;j<6;j++){
        const t=j/6,v=(j+1)/6
        const colour=[0x292b2f,0x24272b,0x2f3237][(i*5+j*7)%3]
        const pan=[point(a,t,s,.038),point(b,t,s,.038),point(b,v,s,.038),point(a,v,s,.038)]
        m.quad('wood',colour,...(s>0?pan:pan.reverse()))
        for(const side of [-1,1]){
          const u=a+side*.018
          const strip=[point(a,t,s,.102),point(u,t,s,.036),point(u,v,s,.036),point(a,v,s,.102)]
          m.quad('wood',side>0?tile:0x41434a,...(s*side>0?strip:strip.reverse()))
        }
      }
      m.beam(point(a,0,s,-.057),point(b,0,s,-.057),.16,.23,0x3e2d25)
      // A continuous dark soffit masks the underside of the pan tiles.
      for(let j=0;j<3;j++){
        const t=j/3,v=(j+1)/3
        m.quad('wood',0x281b16,point(a,t,s,-.14),point(b,t,s,-.14),point(b,v,s,-.14),point(a,v,s,-.14))
      }
      if(s>0)m.beam(point(a,1,s,.23),point(b,1,s,.23),.41,.47,tile)
    }
    for(const u of [-1,1])for(let i=0;i<8;i++)
      m.beam(point(u,i/8,s,-.036),point(u,(i+1)/8,s,-.036),.19,.39,tile)
    const tip=t=>{
      const x=half+1.20349323*(-.31+.48*t+.09*Math.sin(Math.PI*t))
      return [s*x,3.66+.99811542*(1.557+.24+.25+.62*t*t),centre]
    }
    for(let i=0;i<5;i++)m.beam(tip(i/5),tip((i+1)/5),.44-.054*i,.43-.051*i,tile,'wood',true)
  }
  return m.finish('青石市·远瓦').children[0]
}

// Keep a recessed, open centre bay instead of swapping to the generic
// parcel with a projecting awning. Preserve the two steps and rear wall.
export function marketShell(material,name,frame){
  const {sx,sy,sz,fruit}=shopProfiles[name]
  const m=meshWriter({wood:material}),wood=0x523326,stone=0x47433f
  const front=2.8+.49*sz,h=.3*sy
  m.box(0,h/2,(front-2.8)/2,7.67,h,front+2.8,stone)
  for(let i=0;i<2;i++)m.box(0,h*(2-i)/4,front+.382*sz*(i+.5),1.64*sx,h*(2-i)/2,.382*sz,stone)
  m.box(0,1.91,-2.69,7.6,3.5,.2,0xafa18a)
  m.box(0,3.48,.05,7.7,.24,5.85,wood)
  m.box(0,3.21,2.99,7.7,.21,.23,wood)
  for(const s of [-1,1]){
    // Close the gable below the same curved section as the instanced roof.
    const [scaleY,scaleZ,z0]=frame?[frame.elements[5],frame.elements[10],frame.elements[14]]:[1,1,0]
    const edge=(side,t)=>[s*3.77,3.66+scaleY*.99811542*(1.557*(.57*t+.43*t*t)-.045),
      z0+scaleZ*(.152467625+side*3.556*1.15958744*(1-t))]
    for(const side of [-1,1])for(let j=2;j<6;j++){
      const a=edge(side,j/6),b=edge(side,(j+1)/6)
      m.quad('wood',0x867b6f,[a[0],3.55,a[2]],[b[0],3.55,b[2]],b,a)
      m.beam(a,b,.14,.15,wood)
    }
    m.box(s*3.69,1.87,0,.21,3.56,5.6,0x8c8173)
    for(const u of [1.19,3.56])m.box(s*u,1.78,2.8+.14*sz,.26,3.07,.26,wood)
    m.box(s*2.36,.68,2.35,2.42,.8,.12,wood)
    for(let j=-4;j<=4;j++)m.box(s*2.36+.25*j,2.04,2.35,.068,2.02,.075,wood)
    m.box(s*2.91,2.83,2.8+.54*sz,.27,.39,.27,0xd7bb8e)
  }
  m.box(0,2.89,3.66,2.36,.61,.14,0x37251f)
  m.box(-1.25,.64,2.8-1.53*sz,3.42,.78,.74,wood)
  for(let i=0;i<4;i++)m.box(-2.5+i*.81,1.13,2.8-1.53*sz,.54,.19,.42,fruit?0x995226:0xb59767)
  return m.finish(name+'·远铺')
}
