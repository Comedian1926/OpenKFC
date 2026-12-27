// The two continuous courses used to read like one unbroken strip. Keep the
// masonry core for travel and carry individual Blender caps across the joints.
import {saddle,folded,seam} from './ridgeCapData.js'
import {ridgeLift} from '../architecture/rooflines.js'
import {halfWidth,height} from './roofPlan.js'

// Houses share the roof profile already chosen for their street. A long hall
// or a brick threshold takes the folded course. Shorter bays use a saddle.
export function courseFor(style){
  if(style===undefined)return
  return style===1||style===4?'folded':'saddle'
}

export function streetRidge(m,f,course){
  const half=halfWidth*f.ratio
  const limit=half+.105,wide=course==='folded'
  const n=Math.round(2*limit/(wide?.785:.648))
  // Two groups of repairs, separated by untouched caps. The band on each
  // repair bridges the preceding joint. Keep the last stones plain where
  // the ridge ends or the timber bargeboards emerge through the course.
  const phase=f.id*1.347+(wide?1.37:.23)
  let start=-limit
  for(let i=0;i<n;i++){
    const next=i+1
    const step=next===n?n:next+.105*Math.sin(next*1.13+phase)+.045*Math.cos(next*.69)
    const end=(2*step/n-1)*limit
    const repair=i===Math.floor(n*.32)||n>12&&i===Math.floor(n*.74)
    const kit=repair?seam:wide?folded:saddle
    const scale=(end-start-.017)/720,centre=(start+end)*.5
    const short=i>n*.27&&i<n*.54
    const shade=(short?.825:1)+.068*Math.cos(phase+i*.76)+.031*Math.sin(i*2.19)
    const lift=.004*Math.sin(i*2.1+phase)
    for(const [color,xyz,loops] of kit){
      const points=[]
      for(let j=0;j<xyz.length;j+=3){
        const x=centre+xyz[j]*scale
        points.push([x,height+ridgeLift(f,x,half,1)+xyz[j+1]*.001+lift,xyz[j+2]*.001])
      }
      for(let j=0;j<loops.length;j+=9){
        const t=points[loops[j+6]]
        m.quad('stone',color,points[loops[j]],points[loops[j+3]],t,t,[
          loops[j+1]*.001,loops[j+2]*.001,loops[j+4]*.001,loops[j+5]*.001,
          loops[j+7]*.001,loops[j+8]*.001,0,0],shade)
      }
    }
    start=end
  }
}
