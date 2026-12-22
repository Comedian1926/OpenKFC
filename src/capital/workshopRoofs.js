import {facing} from './bearing.js'
import {datum} from './relief.js'
import {sections} from './workshopRoofsData.js'

// A cross-section is a sorted list of alternating map coordinate and
// elevation (relative to the threshold). Clamp foot probes at the drip edge.
export function sectionHeight(r,x,z){
  const t=r.side?x:z,p=r.section
  if(t<=p[0])return p[1]
  for(let i=2;i<p.length;i+=2){
    if(t<=p[i])return p[i-1]+(p[i+1]-p[i-1])*(t-p[i-2])/(p[i]-p[i-2])
  }
  return p[p.length-1]
}

export function workshopRoofs(lot){
  const [c,s]=facing(lot),base=datum(lot.x,lot.z)
  // Axis 0 spans local X, axis 2 spans local Z. The longer street eave
  // often moves the footprint centre away from the ridge.
  return sections[lot.id].map(([axis,lo,hi,crest,ridgeWidth,...curve])=>{
    const along=(lo+hi)/2,across=(curve[0]+curve.at(-2))/2
    const u=axis?across:along,v=axis?along:across
    const x=lot.x+c*u+s*v,z=lot.z-s*u+c*v
    const side=axis?!!c:!!s,sign=axis?c-s:c+s
    const hw=(hi-lo)/2,hd=(curve.at(-2)-curve[0])/2
    const section=[]
    let eave=Infinity,h=-Infinity
    for(let i=0;i<curve.length;i+=2){
      const j=sign>0?i:curve.length-2-i,y=curve[j+1]
      section.push((side?x:z)+sign*(curve[j]-across),y)
      eave=Math.min(eave,y)
      h=Math.max(h,y)
    }
    const roof={section,side,hw,hd,hip:0,wing:0,eave,rise:h-eave,ridgeWidth,
      ridgeOffset:sign*(crest-across)}
    return {source:lot.id,x,z,w:side?hd:hw,d:side?hw:hd,h,min:eave-.12,shift:base-datum(x,z),roof}
  })
}
