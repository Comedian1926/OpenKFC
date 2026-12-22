import {flowerPanel} from './flowerPanel.js'
import {drape,laneWork} from './laneWork.js'

// All four lean-tos face the lower-Z alley. Positive local X points west.
// First two numbers locate the workbench, the last pair place the upper bay.
export const laneBays={
  五味斋:{x:1.24,w:3.92,d:1.29,upper:-1.65,span:3.23,kind:'noodles'},
  张记绸庄:{x:-.65,w:4.76,d:1.39,upper:.77,span:4.46,kind:'silk'},
  清风客栈:{x:-1.15,w:3.69,d:1.21,upper:1.74,span:2.56,kind:'inn'},
  同春堂:{x:.9,w:4.54,d:1.51,kind:'herbs'}
}
const oak=0x99643d,dark=0x482a1b
function leanTo(m,x,w,y,d,upper){
  const l=x-w/2,r=x+w/2,rise=upper?.63:.49
  const at=(px,t,h=0)=>[px,y+rise*(1-t)**1.45+h,t*d]
  const n=Math.ceil(w/.196)
  for(let j=0;j<3;j++){
    const a=j/3,b=(j+1)/3
    m.quad('tiles',0x716f65,at(l,b),at(r,b),at(r,a),at(l,a),[0,1-b,w/1.92,1-a])
    m.quad('wood',dark,at(l,a,-.1),at(r,a,-.1),at(r,b,-.1),at(l,b,-.1))
    for(const px of [l,r])m.beam(at(px,a,-.042),at(px,b,-.042),.104,.167,oak,'wood',true)
    for(let k=0;k<=n;k++){
      const px=l+w*k/n
      m.beam(at(px,a,.008),at(px,b,.008),.073,.057,k%7===0?0x626761:0x83857d,'stone',true)
    }
  }
  m.box(x,y-.042,d,w+.16,.152,.141,dark)
  m.box(x,y-.07,d+.079,w+.21,.032,.042,0xc28e55)
  m.box(x,y+rise-.079,.072,w+.17,.169,.19,dark)
}

function upperBay(m,{upper:x,span:w,kind}){
  const silk=kind==='silk',d=silk?1.66:kind==='inn'?1.23:1.48
  const floor=4.225
  for(const s of [-1,1]){
    const px=x+s*(w/2-.109)
    m.beam([px,3.275,.23],[px,4.109,d-.089],.169,.207,dark)
    m.box(px,4.064,d/2,.167,.224,d+.218,oak)
    m.box(px,5.381,d-.115,.127,2.553,.124,dark)
    m.box(px,4.594,d/2,.077,.663,d-.14,oak)
    m.box(px,4.98,d/2,.134,.124,d+.033,dark)
    if(!silk){
      const span=d-.168,face=px+s*.056
      m.box(px,5.765,d/2,.079,1.555,span,dark)
      const left=d/2+s*(span-.167)/2,right=d-left
      const corner=(t,y)=>[face,y,t]
      m.quad('paper',0xe7c38a,corner(left,5.088),corner(right,5.088),
        corner(right,6.407),corner(left,6.407),[0,.003,.83,.246])
      for(let k=0;k<=5;k++)
        m.box(face,5.75,left+(right-left)*k/5,.076,1.419,.04,oak)
      for(const y of [5.064,5.309,6.208,6.427])
        m.box(face,y,d/2,.096,.053,span,oak)
      m.box(px,6.599,d/2,.131,.209,d,dark)
    }
  }
  m.box(x,floor,d/2,w,.141,d,dark)
  const count=silk?12:kind==='inn'?3:4
  for(let j=0;j<count;j++){
    const pitch=(w-.316)/count,px=x+pitch*(j+.5-count/2)
    m.box(px,4.636,d-.1,pitch-.027,.655,.097,dark)
    m.box(px,4.63,d-.038,pitch-.072,.49,.062,oak)
    if(silk)continue
    m.box(px,5.776,d-.119,pitch,1.551,.121,dark)
    m.panel('paper',px,5.77,d-.046,pitch-.12,1.371,0xf4cb94,[0,.005,.58,.247])
    for(let i=-1;i<=1;i++)m.box(px+i*(pitch-.104)*.25,5.77,d-.012,.031,1.391,.052,oak)
    for(const v of [-.463,.463])m.box(px,5.77+v,d-.011,pitch-.059,.032,.061,oak)
    m.box(px-pitch*.5,5.762,d,.083,1.639,.116,oak)
  }
  m.box(x,4.985,d-.045,w+.162,.124,.196,dark)
  if(silk){
    for(const s of [-1,1])m.beam([x+s*2.11,6.52,d-.12],[x+s*2.11,6.27,d+.36],.069,.071,oak)
    m.box(x,6.293,d+.32,w+.393,.074,.076,oak)
    for(const [dx,h,c] of [[-1.58,1.64,1],[-.68,2.34,2],[.56,1.87,0],[1.53,1.43,3]])
      drape(m,x+dx,6.257,d+.329,.781,h,c,.058)
  }
  m.box(x,6.55,d-.134,w+.083,.22,.254,dark)
  leanTo(m,x,w+.55,6.716,d+.34,true)
  if(!silk)flowerPanel(m,x,4.603,d+.064,w-.334,kind)
}

export function laneBay(m,art,bay,side,wall,high){
  // m.face offsets are expressed in the building frame.
  m.face(side,side===1?wall:-wall,0)
  const {x,w,d,kind}=bay
  if(high&&bay.span)upperBay(m,bay)
  leanTo(m,x,w,2.949,d,false)
  for(const s of [-1,1]){
    const px=x+s*(w/2-.226)
    m.box(px,2.396,.149,.133,1.383,.146,dark)
    m.beam([px,1.872,.176],[px,2.767,d-.219],.12,.127,oak)
    m.box(px,2.733,d/2,.153,.208,d+.081,dark)
    m.box(px,2.736,d+.049,.099,.132,.048,0xce9355)
  }
  flowerPanel(m,x,2.636,d-.15,w-.713,kind)
  laneWork(m,art,x,kind)
  m.face(0)
}
