import {mountTimber} from './mountTimber.js'
import {folded,halfPanel,smokeSlats} from './sideShutterData.js'

// Keep the open through halls bare. Boarded workrooms use the short
// double fold, while a louvred leaf lets the stove room vent when closed.
function leaf({type,style,windows,upper,mass,shade}){
  if(type===15&&upper){
    if(shade)return
    if(upper.some(w=>w[4]==='boards'))return folded
    if(style===0||style===2)return halfPanel
    return
  }
  if(style===1)return
  switch(type){
    case 18:
      if(style===0)return smokeSlats
      if(style===2&&!mass)return folded
      return
    case 14:
      if(style===0)return windows.length>1?folded:smokeSlats
      if(style===4)return halfPanel
      if(style===5&&!mass)return folded
      return
    case 5:
      if(style===0&&mass!==2)return windows[0][4]==='bars'?folded:halfPanel
      if(style===3&&windows[0][4]==='boards')return folded
      return
    case 2:
      if(style===3)return halfPanel
      if(windows.some(w=>w[4]==='boards'))return folded
  }
}

export function sideShutters(m,p,fine){
  const kit=leaf(p)
  if(!kit)return
  // The existing light, not the address or the wall length, determines
  // the hinge. Open away from the central stud on a shortened return.
  const lights=p.upper?p.highFaces:p.lightFaces
  const face=lights[1].length?1:3
  const {x,y,w,h}=lights[face][0]
  const s=Math.sign(x),u=x+s*w/2,z=p.width/2
  const sx=s*w/1.23,sy=(h-.108)/.646
  m.face(face)
  if(fine)mountTimber(m,kit,u,y-h/2+.054,z,sx,sy)
  else{
    // Simplify the folded panel to a slab with one raised cleat.
    // The stove-room blades run into the stiles, leaving open slits.
    const sw=Math.abs(sx)
    if(kit===smokeSlats){
      for(const a of [.069,.589])m.box(u+a*sx,y,z+.046,.092*sw,h-.108,.057,0x503226)
      for(let i=-2;i<=2;i++)
        m.panel('wood',u+.329*sx,y+i*.12*sy,z+.054,.464*sw,.088*sy,0x90603c)
    }else{
      const width=kit===folded?.336:.612
      const center=u+sx*(.023+width/2),span=width*sw
      m.box(center,y,z+.045,span,h-.108,.052,kit===folded?0x95623b:0x794b30)
      m.box(center,y+.193*sy,z+.073,span,.075*sy,.035,0x472d22)
    }
  }
  m.face(0)
}
