import {gableEnd,ridgeLift,lanternRoof} from './rooflines.js'
import {barrelTiles,crown,eaveCaps} from './tilework.js'

// Four pitch surfaces meet at identical corner points. The lower pitches of
// a multi-storey building end at the trimmed rectangle of the next balcony.
export function tiledRoof(m, width, depth, rise, style, y=0, offset=0, inset=null,hero=false,offsetZ=0,opening=0,street=false,streetSeed=0,profile=null,over=0) {
  const simple=style==='house'
  const shrine=style==='spire', wingRoof=style==='porch'
  const rich=style==='jade' || shrine
  const hw=width/2, hd=depth/2
  const rx=inset ? inset[0]/2 : style==='spire' ? 0 : Math.max(0,hw-hd*(profile?.hip??(rich ? .72 : .49)))
  const rz=inset ? inset[1]/2 : 0
  const curlFactor=inset ? (rich ? 1.49 : .83) : (wingRoof ? .61 : .5)
  const wing=profile?.wing??Math.min(rich ? 1.08 : .68,Math.min(hw,hd)*.25,rise*curlFactor)
  const tint=profile?profile.tint:style==='jade'?0x808882:style==='ash'?0x938d81:style==='spire'?0x79817d:0x7c8080
  const clay=rich?0x7e8982:0x76797a
  const spans=simple&&!profile?.kiln?[-1,-.55,.55,1]:[-1,-.88,-.68,-.4,0,.4,.68,.88,1]
  const rows=profile?.gable?8:profile?.local?4:profile?.kiln?5:simple || inset ? 2 : wingRoof ? 3 : 5
  const recess=simple ? .18 : .235
  for(let side=0;side<4;side++) {
    m.face(side,offset,offsetZ)
    if(profile?.gable&&side%2){
      gableEnd(m,profile,y,hw,hd,over)
      continue
    }
    const a=side%2?hd:hw,b=side%2?hw:hd,r=side%2?rz:rx,s=side%2?rx:rz
    const pt=(u,v,h=0)=>{
      const end=1-v
      const curl=Math.pow(Math.abs(u),4.5)*end*end
      const x=u*(a*end+r*v),z=b*end+s*v
      return [x,y+h+rise*(.53*v+.47*v*v)+wing*curl+ridgeLift(profile,side%2?z:x,rx,v),z]
    }
    const len=Math.hypot(b-s,rise)
    // Only the street pitch gets full rolled clay. Adjacent hips retain
    // the same intersecting edge and the original walkable slope.
    const rolled=hero||((street||profile?.kiln)&&side===0)
    if(rolled)barrelTiles(m,pt,a,r,len,tint,street?streetSeed:profile?.kiln??null)
    // Cut back the apron where the projecting entrance roof joins it.
    const gap=side===0?opening/a:0
    if(!rolled && (wingRoof || rich || (side===0 && !simple) || (style==='slate' && width<5.5)) && y<9 && (side%2===0 || a>5))
      eaveCaps(m,pt,a,gap*a)
    const edges=gap?[...spans.filter(u=>u < -gap),-gap,gap,...spans.filter(u=>u>gap)]:spans
    for(let i=0;i<edges.length-1;i++){
      const u=edges[i], v=edges[i+1]
      if(gap && u===-gap)continue
      if(!rolled)for(let j=0;j<rows;j++) {
        const l=j/rows,h=(j+1)/rows
        const A=pt(u,l),B=pt(v,l),C=pt(v,h),D=pt(u,h)
        m.quad('tiles',tint,A,B,C,D,
          [A[0]/1.92,l*len/1.92,B[0]/1.92,l*len/1.92,C[0]/1.92,h*len/1.92,D[0]/1.92,h*len/1.92])
      }
      const a0=pt(u,0), a1=pt(v,0)
      m.quad(rolled?'stone':'drip',rolled?0x615b51:rich?0xc3bfb2:0x878a86,pt(u,0,-recess),pt(v,0,-recess),a1,a0,[a0[0]/1.92,0,a1[0]/1.92,1])
      // Even the small houses are seen from below at street level. Reverse
      // the pitch winding for the timber soffit and meet the fascia exactly.
      for(let j=0;j<rows;j++){
        const from=j/rows,to=(j+1)/rows
        // Retain the top diagonal on non-planar quads. A hip converges to
        // a single point at its last row, so emit only one triangle there.
        const left=pt(u,from,-recess),right=pt(v,from,-recess)
        const end=to===1&&r===0?right:pt(v,to,-recess)
        const l=a0[0]/3,h=a1[0]/3
        m.quad('wood',0x734631,left,pt(u,to,-recess),end,right,
          [l,from*len,l,to*len,h,(end===right?from:to)*len,h,from*len],.68)
      }
      if(!simple){
        m.beam(pt(u,0,-recess+.016),pt(v,0,-recess+.016),.11,.066,rich?0xb2965e:0x886849)
      }
    }
    if(!simple&&!profile?.gable) {
      for(let j=0;j<rows;j++){
        m.beam(pt(1,j/rows,.045),pt(1,(j+1)/rows,.045),rich ? .31 : .21,.19,clay,'stone')
        if(rich)m.beam(pt(1,j/rows,.162),pt(1,(j+1)/rows,.162),.172,.078,0x625f52,'stone')
      }
      const tip=pt(1,0,.045)
      m.beam([tip[0]-.055,tip[1]-.046,tip[2]-.055],
        [tip[0]+.145,tip[1]+.22,tip[2]+.145],.14,.16,clay,'stone',true)
      if(shrine||profile?.bell) {
        const [x,h,z]=tip
        m.beam([x,h-.1,z],[x,h-.525,z],.029,.029,0x484333)
        m.lathe(x,h-.77,z,[[.155,0],[.14,.05],[.112,.083],[.092,.237],[.046,.26]],0xb69a59,'stone',7)
        m.lathe(x,h-.863,z,[[.035,0],[.048,.033],[.031,.18]],0x876635,'stone',5)
        if(shrine&&!inset) {
          const chain=t=>[x*t,y+rise+1.47-(rise+1.47-wing)*t-.32*Math.sin(t*Math.PI),z*t]
          for(let i=0;i<5;i++)m.beam(chain(i/5),chain((i+1)/5),.035,.033,0x79522e,'stone')
        }
      }
      if(rich && !inset){
        for(let i=1;i<=3;i++){
          const [x,py,z]=pt(1,i*.072,.194)
          m.lathe(x,py,z,[[.112,0],[.09,.141],[.071,.201],[0,.229]],0x7a7969,'stone',6)
          m.beam([x-.096,py+.1,z-.096],[x+.1,py+.213,z+.1],.104,.107,0x967f54,'stone',true)
          m.beam([x+.033,py+.184,z+.033],[x+.011,py+.32,z-.018],.051,.074,0x766f5a,'stone',true)
        }
      }
    }
  }
  m.face(0,offset,offsetZ)
  if(inset)return
  const top=y+rise
  const lift=x=>ridgeLift(profile,x,rx,1)
  if(rx>.1 && (rich||profile?.crown)) {
    crown(m,rx,top,hero,lift)
  } else if(rx>.1) {
    const bedding=(h,span,d,w,color)=>{
      if(!profile?.sweep)return m.box(0,top+h,0,span*2,w,d,color,'stone')
      const p=j=>{const x=span*(j/6-1);return [x,top+lift(x)+h,0]}
      for(let j=0;j<12;j++)m.beam(p(j),p(j+1),d,w,color,'stone',true)
    }
    bedding(.074,rx+.12,.285,.21,clay)
    if(!simple) {
      bedding(.2,rx+.155,.25,.065,0x99948a)
      for (const dir of [-1,1]) {
        const p=rx*dir,h=top+lift(p)
        m.beam([p-dir*.36,h+.14,0],[p+dir*.22,h+.265,0],.25,.22,clay,'stone')
        m.beam([p+dir*.205,h+.24,0],[p+dir*.365,h+.52,0],.2,.14,clay,'stone',true)
      }
    }
  } else if(!simple) {
    if(shrine) {
      // Stacked bronze discs and the flame-shaped jewel of the pagoda.
      const bronze=0xbd975c
      m.lathe(0,top-.045,0,[[.71,0],[.69,.19],[.43,.25],[.59,.53],[.41,.78],[.135,.92],[.09,2.92],[.26,3.06],[.14,3.28],[0,3.61]],bronze,'stone',12)
      for(let i=0;i<7;i++){
        const r=.559-i*.047
        m.lathe(0,top+.91+i*.274,0,[[.14,0],[r,.053],[r,.131],[.14,.183]],i%2?0xb28d4f:bronze,'stone',12)
      }
      return
    }
    const finial=[[.46,0],[.38,.27],[.22,.32],[.28,.52],[.14,.76],[.12,1.14],[.2,1.23],[.07,1.42],[0,2.08]]
    m.lathe(0,top,0,finial,0xb99052,'stone',10)
  }
}

// Raised timber vent set astride the ridge. Embed the skirt into both
// pitches and turn the louvres around the short ends of the enclosure.
export function roofLantern(m,l,peak,offsetZ=0){
  const roof=lanternRoof(l,peak)
  const {x,hw,hd,rise,eave}=roof
  const a=hw-.38,b=hd-.34,bottom=peak-.67
  for(let side=0;side<4;side++){
    m.face(side,x,offsetZ)
    const w=side%2?b:a,d=side%2?a:b
    m.box(0,(bottom+eave)/2,d,2*w,eave-bottom,.105,0x352519)
    const count=Math.ceil(w*1.69)
    for(let i=0;i<count;i++){
      const p=w*(2*i/count-1)
      m.box(p,(bottom+eave)/2,d+.07,.104,eave-bottom,.119,0x8d5130)
      m.beam([p,eave-.48,d+.12],[p,eave-.218,d+.33],.089,.083,0x75462f)
    }
    m.box(0,eave-.223,d+.095,2*w+.16,.116,.188,0x9f6940)
    m.box(0,peak+.147,d+.083,2*w+.094,.069,.148,0x965837)
    for(let h=peak+.234;h<eave-.28;h+=.119){
      m.quad('wood',0x996a45,[-w,h,d+.135],[w,h,d+.135],[w,h+.087,d+.06],[-w,h+.087,d+.06],[0,0,w,.065])
    }
  }
  tiledRoof(m,hw*2,hd*2,rise,'house',eave,x,null,false,offsetZ,0,false,0,roof)
  m.face(0)
}
