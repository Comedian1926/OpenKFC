import {tiledRoof,roofLantern} from '../architecture/roof.js'
import {lanternRoof} from '../architecture/rooflines.js'

// Keep the original street seed independent from the location and the
// order of construction. Each trade has its own permissible profiles.
export function marketRoof(lot,form){
  const {x,w,d,eave,rise,use,id}=lot
  let key=2166136261
  for(const ch of id)key=Math.imul(key^ch.charCodeAt(0),16777619)
  const pick=(key>>>0)%7
  const roof={...form,hw:w/2+1,hd:d/2+1,rise,eave,side:false}
  if(use==='dye')return roof
  if((use==='store'&&pick<=4)||(['home','cloth','cook'].includes(use)&&pick<3)){
    roof.gable=use==='store'?'loft':use==='cook'?'brick':'round'
    roof.hip=roof.wing=0
    roof.tint=use==='store'?0x807564:0x797c75
  }else if(['inn','hostel','tea','exchange'].includes(use)&&pick<4){
    roof.crown=pick<2
    roof.sweep=pick===0?.42:.27
    roof.hip=pick%2?.54:.94
    roof.wing=pick%2?.91:1.14
  }else if(['fruit','shed'].includes(use)&&pick>=3){
    roof.hip=.17
    roof.wing=.28
  }
  if((use==='store'&&pick%2===0)||(use==='cook'&&pick>=4)){
    const hw=use==='store'?w*.208:1.38
    const dx=use==='store'?0:Math.sign(x)*Math.min(1.73,w/2-2.51)
    roof.vent={x:dx,hw,hd:1.09,wall:use==='store'?.87:.68,rise:.66,hip:.49,wing:.18}
  }
  return roof
}

export function coverMarket(m,far,block,lot,form){
  const {x,z,w,d,rise,eave:h,dir= -Math.sign(z)}=lot
  const roof=marketRoof(lot,form),peak=h+rise
  block(0,0,w+2,d+2,peak,h-.4,roof)
  if(roof.vent){
    const cap=lanternRoof(roof.vent,peak)
    block(cap.x,0,2*cap.hw,2*cap.hd,cap.eave+cap.rise,peak-.67,cap)
  }
  for(const out of [m,far]){
    const rich=out===m&&(lot.use==='inn'||lot.use==='hostel'||roof.crown)
    tiledRoof(out,w+2,d+2,rise,rich?'slate':'house',h,x,null,false,z,0,false,0,roof)
    if(roof.vent)roofLantern(out,{...roof.vent,x:x+dir*roof.vent.x},peak,z)
    out.face(dir>0?0:2,x,z)
  }
}
