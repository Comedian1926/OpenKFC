import {parasolHeight,parasolRadius} from './rowProps.js'
import {meshWriter} from '../architecture/mesh.js'
import {facing} from './bearing.js'
import {linenMaterial} from './southwestCloth.js'

// Only open basket tables under a plain wall need this extra cover.
// A wheelwright requires clear height. Existing gables carry their own
// shade. The rear tie follows the house, the posts stay beside the table.
const fits=new WeakMap()
export const awningWidth=3.55
export function basketShade(o){
  const item=o.stoops?.[0]
  if(o.type!==5||o.roof?.rowStyle!==0||o.roof.mass||item?.id!==3||item.finish%3===2)return
  if(fits.has(o))return fits.get(o)
  const [c,s]=facing(o),a=item.x-o.x,b=item.z-o.z
  const x=c*a-s*b,back=3.035,front=s*a+c*b+o.roof.setback+.144
  const fit={x,z:(back+front)/2,d:front-back,front}
  fits.set(o,fit)
  return fit
}

// Across runs from -1 to 1. Each end bears on a pole of a different
// height. Let the fabric belly between the rails and between two seams.
export function awningLevel(across,along){
  const u=Math.max(-1,Math.min(1,across)),t=Math.max(0,Math.min(1,along))
  const pull=Math.sin(Math.PI*t),fold=Math.sin(16*u+1.62*t)+.47*Math.sin(29*u-1.42*t)
  const sag=(.081+.085*(1-u*u))*pull
  return 3.179+(.076*u-.707)*t-sag+.022*fold*(.22+.78*pull)
}

export function awningModel(art,fine){
  const m=meshWriter(art),a=awningWidth/2,n=fine?32:12
  const flax=0xe1be88,rust=0xc69b66,blue=0x49636a,oak=0x68442b,cord=0xb59662
  const point=(u,t)=>[a*u,awningLevel(u,t),2.067*t-1]
  for(const sign of [-1,1]){
    const x=sign*1.74,y=awningLevel(sign,1)
    m.box(x,y/2-.014,1,.096,y+.22,.101,oak)
    m.box(x,3.102,-.968,.098,.209,.182,oak)
    m.beam([x,y-.366,1],[x-sign*.334,y-.072,1],.067,.069,oak)
    if(!fine)continue
    m.box(x,.093,1,.127,.316,.114,0x483527)
    for(let j=0;j<4;j++)m.box(x,y-.114+.024*j,1,.127,.015,.163,cord)
    for(const t of [0,1]){
      const p=point(.93*sign,t)
      m.beam([x,p[1]+.07,p[2]],p,.026,.028,cord)
    }
  }
  for(const t of [0,1]){
    const end=u=>[u*(a+.045),awningLevel(u,t)-.047,t*2-1]
    m.beam(end(-1),end(1),.091,.088,oak,'wood',true)
  }
  // A basket maker can hang the lightest work on the front beam.
  // Each hoop is tied at its crown. The cord returns over the timber.
  for(const [x,r,slope,drop] of [[-1.394,.213,.313,.144],[-1.087,.159,-.41,.082]]){
    const y=awningLevel(x/a,1)-drop-r-.055
    const at=i=>{
      const t=i*Math.PI*2/(fine?21:11),u=r*Math.cos(t)
      return [x+u*Math.cos(slope),y+r*Math.sin(t),.921+u*Math.sin(slope)]
    }
    for(let i=0;i<(fine?21:11);i++)m.beam(at(i),at(i+1),.025,.027,0xd7a352)
    m.beam([x,y+r-.014,.921],[x,y+r+drop+.058,.957],.017,.014,cord)
    if(fine){
      for(let j=0;j<3;j++)m.box(x,y+r+.02*j,.921,.039,.012,.045,0xa3733d)
      for(let j=0;j<6;j++)m.beam(at(j*3.5),at(10.5+j*3.5),.009,.01,0xc6944b)
    }
  }
  const hem=(u,t)=>{
    const [x,y,z]=point(u,1)
    const pull=.17*Math.exp(-(((u-.644)/.26)**2))
    const drift=.046*Math.sin(14*u+1.62*t)+.017*Math.sin(37*u-2.21*t)
    return [x-.047*t*(u+.13),y-t*(.235+.038*Math.cos(8*u)-pull)+.016*t*Math.sin(26*u),
      z+.079*t+drift*t]
  }
  for(let i=0;i<n;i++){
    const u=2*i/n-1,v=2*(i+1)/n-1
    const edge=!i||i===n-1,colour=edge?rust:i>n*.625?0xd6b787:flax
    const rows=fine?9:4
    for(let j=0;j<rows;j++){
      const t=j/rows,b=(j+1)/rows
      m.quad('linen',colour,point(u,b),point(v,b),point(v,t),point(u,t),[u*2,b,v*2,t],.95+.047*Math.sin(i*.52))
    }
    for(const [t,b,col] of [[0,.57,colour],[.57,.759,blue],[.759,.912,flax],[.912,1,0xa24c38]])
      m.quad('linen',col,hem(u,b),hem(v,b),hem(v,t),hem(u,t),[u*2,1+b*.22,v*2,1+t*.22])
  }
  if(fine)for(const u of [-1,-.38,.3125,1]){
    for(let i=0;i<9;i++)m.beam(point(u,i/9),point(u,(i+1)/9),.013,.015,cord)
  }
  return m.finish('竹器摊·牵篷')
}

// The paper pulls in between the bamboo tips. Fine ribs stop just
// beyond the oilcloth and meet the lower collar through short stretchers.
export function parasolModel(art,fine){
  const m=meshWriter(art),n=fine?28:14,oak=0x62391f,bamboo=0xb58145
  m.lathe(0,-.03,0,[[.06,0],[.052,.141],[.046,2.794],[.087,2.813],[.086,2.886],
    [.042,2.892],[.042,3.332],[.083,3.362],[.054,3.421],[0,3.48]],oak,'wood',fine?12:7)
  m.lathe(0,.004,0,[[.126,0],[.131,.078],[.086,.173],[.046,.181]],0x6a6153,'stone',9)
  const point=(j,t,dy=0)=>{
    const angle=j*2*Math.PI/n,r=t*parasolRadius
    const fold=j%1===0?0:1
    const y=parasolHeight(Math.max(.076,r))
    return [r*Math.cos(angle),y+dy-fold*.027*t,r*Math.sin(angle)]
  }
  const bands=fine?[.044,.321,.613,.852,.879,.932,.968,1]:[.041,.597,.858,.946,1]
  for(let i=0;i<n;i++){
    const tint=i%7===2?0xf4c277:i%2?0xe4a153:0xe8a959
    for(let j=1;j<bands.length;j++){
      const b=bands[j],a=bands[j-1]
      const hue=b===1?0x813823:b>.955?0xe1b470:b>.903?0xb6492c:b>.853?0x9b3f28:tint
      for(let k=i;k<i+1;k+=.5){
        m.quad('linen',hue,point(k,a),point(k+.5,a),point(k+.5,b),point(k,b),
          [k*4/n,a,(k+.5)*4/n,b],k===i?1:.957)
      }
    }
    const edge=t=>point(i,t,-.023)
    const divisions=fine?[.032,.312,.618,.884,1.007]:[.047,.616,1.002]
    for(let j=1;j<divisions.length;j++)m.beam(edge(divisions[j-1]),edge(divisions[j]),.022,.019,bamboo,'wood',true)
    m.beam([0,2.816,0],edge(.618),.018,.021,0x926031)
    if(fine){
      m.beam(edge(.854),point(i+1,.854,-.023),.009,.008,0x9e7239)
      m.beam(point(i,.96,-.014),point(i,1.007,-.024),.018,.026,oak,'wood',true)
    }
  }
  return m.finish('花摊·桐油纸伞')
}

export function awningKits(art,batch){
  const fabric={...art,linen:linenMaterial(art)}
  const kits=builder=>[false,true].map(fine=>batch(builder(fabric,fine),8,fine))
  return {basket:kits(awningModel),flower:kits(parasolModel)}
}
