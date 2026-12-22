import {meshWriter} from '../architecture/mesh.js'
import profiles from './portals.json' with {type:'json'}

// Viewed above the alley, keep the eave span, open doorway and the two
// supporting jambs. Reuse the stone batch for the whole assembly.
export function gateOutline(art,id){
  const m=meshWriter(art)
  const {hw,hd,eave,wing,rise,cap}=profiles[id]
  const post=id===2?0x973b27:0x593223,ash=id===2?0x536955:0x575851
  for(const s of [-1,1])m.box(s*1.59,(eave-.42)*.5,-.31,.55,eave-.42,1.322,post,'stone')
  m.box(0,eave-.29,0,hw*1.81,.58,hd*1.24,post,'stone')
  for(const face of [0,2]){
    m.face(face)
    const edge=(x,t)=>[x*hw,eave+(t?rise+cap:0)+wing*Math.abs(x)**4*(t?.52:1),t?0:hd]
    for(const [a,b] of [[-1,-.64],[-.64,.64],[.64,1]]){
      const l=edge(a,0),r=edge(b,0)
      m.quad('stone',ash,l,r,edge(b,1),edge(a,1),[a,0,b,1])
      m.quad('stone',0x443329,[l[0],l[1]-.17,hd],[r[0],r[1]-.17,hd],r,l)
    }
    m.face(face+1)
    const tip=[0,eave+rise+cap+wing*.52,hw]
    m.quad('stone',post,[-hd,eave+wing,hw],[hd,eave+wing,hw],tip,tip)
  }
  return m.finish('院门轮廓·'+id)
}

export function returnOutline(art,royal){
  const m=meshWriter(art)
  for(const face of [0,2]){
    m.face(face)
    m.panel('stone',0,1.12,.21,9,2.24,royal?0x963728:0xdcc9a8)
    m.quad('stone',0x575851,[-4.62,2.21,.47],[4.62,2.21,.47],[4.62,2.5,0],[-4.62,2.5,0])
  }
  return m.finish('院墙转角')
}
