import {lineIndex} from './lineIndex.js'

// lineIndex preserves survey order and includes a 144 m apron. Use the
// whole survey for wider searches, including future changes to lane widths.
export function ruralIndex(lines){
  const nearby=lineIndex(lines)
  const width=lines.reduce((w,l)=>Math.max(w,l[4]),0)
  return (x,z,radius)=>radius+width<=144?nearby(x,z):lines
}
