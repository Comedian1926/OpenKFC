import {datum} from '../capital/relief.js'
import {facing} from '../capital/bearing.js'

// Both soil resolutions follow the diagonal from front range to kitchen.
// Set the green fringe on the lower side of the court. The local grade
// selects the bank, absolute elevation affects the strength only.
export function yardWear(lot){
  const {x,z,w,d,offset,depth}=lot.plot
  const [c,s]=facing(lot)
  const half=(lot.side%2?d:w)-.28
  const dx=c*half,dz=-s*half
  const west=datum(x-dx,z-dz),east=datum(x+dx,z+dz)
  const sign=west<east?-1:1
  const fall=Math.abs(west-east)
  const low=Math.min(west,east)
  const strength=Math.min(.98,.48+fall*12+.28*Math.max(0,-low))
  const length=Math.hypot(offset,depth)
  // Local +X follows the path toward the back of the house.
  const axis=[(c*offset-s*depth)/length,(-s*offset-c*depth)/length]
  return {axis,length,bank:[x+sign*dx,z+sign*dz],strength}
}
