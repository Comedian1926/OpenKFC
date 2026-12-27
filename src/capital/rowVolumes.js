import {facing} from './bearing.js'
import {laneForms} from './laneForms.js'
import {rowForms} from './rowForms.js'

export const streetTypes={...laneForms,14:rowForms}

// A setback belongs to the house, not to the plot. Keep the shop stools,
// local plans, centimetre keys and address tints at the surveyed positions.
const bodies=new WeakMap()
export function streetBody(o){
  const move=o.roof?.setback
  if(!move)return o
  if(bodies.has(o))return bodies.get(o)
  const [c,s]=facing(o)
  const body={...o,x:o.x-s*move,z:o.z-c*move}
  bodies.set(o,body)
  bodies.set(body,body)
  return body
}

export function massOptions(type,style){
  if(type===5&&style===3)return [0,3]
  if(type!==5&&type!==14&&type!==18||style===1||style===3)return [0]
  return style===0?[0,1,2,3]:[0,2,3]
}

// Local plates in the existing lot frame. A full roof uses half-spans
// on its own axes. A lean-to uses full width and run, including the lip.
// Rear and side alignments remain inside the original development pad.
export function streetVolume(type,style,mass,a,b,h){
  if(!mass)return
  const p=streetTypes[type][style]
  // Put the return in the pier between the door and the first light.
  // It must also stay left of the through-screen in the dining room.
  const jamb=p.door+p.half+(p.recess?.22:0)
  const cut=Math.min(-.135,(jamb+p.windows[0][0])/2)
  if(mass===1){
    // The higher ridge stays back. Let the long porch pitch run out to
    // the street over a lower front wall instead of adding a second gable.
    const step=1.59,foot=b-step-.22,lip=b+.57
    const main={x:0,z:-step/2,hw:a+.324,hd:b-step/2+.368,side:0}
    const lean={x:0,z:(foot+lip)/2,w:2*a+.592,d:lip-foot,side:0,peak:h-.091,edge:h-.884}
    // Draw just the door and its wall back under the long pitch. A
    // timber corner and the outside beam carry the open end of the eave.
    return {main,lean,inset:type===18?1.078:1.268,cut,recess:0,ceiling:h-.824}
  }
  // Borrow part of a deep vestibule for the open court, so the folded
  // leaves still stop ahead of the first interior screen.
  const inset=mass===2?(type===18?.894:style===4?.987:1.12):type===18?1.016:1.315
  const recess=p.recess?Math.max(.075,p.recess-inset*.92):0
  if(mass===2){
    const main={x:(cut-a)/2,z:-inset/2,hw:b-inset/2+.346,hd:(a+cut)/2+.311,side:1}
    const foot=cut-.173,lip=a+.327
    const lean={x:(foot+lip)/2,z:.037,w:b*2+.743,d:lip-foot,side:1,peak:h-.093,edge:h-.782}
    return {main,lean,inset,recess,cut,ceiling:h-.785}
  }
  // A low cross-gable over the street room dies into the long back pitch.
  // Its wall stands forward of the door. The notch remains open to the sky.
  const main={x:0,z:-inset/2,hw:a+.324,hd:b-inset/2+.36,side:0}
  const rear=-.67,front=b+.433
  const wing={x:(cut+a)/2,z:(front+rear)/2,hw:(front-rear)/2,hd:(a-cut)/2+.224,side:1}
  return {main,wing,inset,recess,cut,ceiling:h-.39}
}
