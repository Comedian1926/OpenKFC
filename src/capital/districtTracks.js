// Apply surface wear after roadside planting. Including court lanes during
// placement would also put random kerb stones and grass through the halls.
import {distance} from './survey.js'
import {ruralIndex} from './ruralIndex.js'
import {sectionSize,streetSection} from './verges.js'

export function trackField(lines){
  const nearby=ruralIndex(lines),sections=new Map()
  const radius=sectionSize*Math.SQRT2/4+6
  return (x,z,paths)=>{
    for(const line of nearby(x,z,radius)){
      if(distance(x,z,line)>radius)continue
      if(!sections.has(line))sections.set(line,streetSection(line,true))
      paths.push(sections.get(line))
    }
  }
}
