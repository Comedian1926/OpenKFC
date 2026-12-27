import {meshWriter} from '../architecture/mesh.js'
import {lowPitch,lowSurface} from './rowPitch.js'

// A light roof suspended between *two* walls. The spot below stays an
// open route to the back plots. Span and run are fitted to each pair,
// but the pitch height and the level of the ties are never scaled.
export const passageRoof={x:0,z:0,w:3.12,d:2.46,peak:3.49,edge:3.132,side:0}
export const passageSoffit=2.775
export function passageLevel(u,v){
  return lowSurface(passageRoof,u*passageRoof.w/2,v*passageRoof.d/2)
}

export function passageModel(art,fine){
  const m=meshWriter(art,fine?167:null)
  const {w,d,peak,edge}=passageRoof
  const a=w/2,b=d/2,oak=0x734b32,ink=0x513524
  lowPitch(m,passageRoof,fine)
  // The two cross ties sit in shallow sockets in the party walls.
  m.box(0,passageSoffit+.098,b-.302,w,.196,.196,ink)
  m.box(0,peak-.299,.205-b,w,.148,.186,oak)
  for(const s of [-1,1]){
    const x=s*(a-.127)
    m.beam([x,peak-.279,.158-b],[x,edge-.266,b-.071],.166,.158,oak,'wood',true)
    if(!fine)continue
    for(const z of [.205-b,b-.298]){
      const y=z<0?peak-.351:passageSoffit+.04
      m.box(s*(a-.114),y,z,.228,.08,.322,ink)
      m.box(s*(a-.182),y+.077,z,.365,.076,.303,oak)
    }
    m.box(x,edge-.266,b+.009,.132,.104,.026,0x9e7045)
  }
  if(fine){
    // Hand-set purlins taper back into the shade.
    m.box(0,2.844,b-.193,w-.523,.042,.033,oak)
    for(const x of [-.837,-.283,.359,.814]){
      m.beam([x,peak-.217,.17-b],[x,edge-.148,b-.122],.085,.083,oak)
    }
  }
  return m.finish(fine?'夹巷·过檐':'远巷·过檐')
}
