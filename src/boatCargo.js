import {Mesh} from 'three'
import {surface} from './market/craft.js'
import {place} from './craft.js'

// Wrapped loads on the forward deck. The same section is used by the
// envelope and lashings so the bands follow both crown and lower corners.
const outline=[[1,0],[.93,.76],[.68,.96],[0,1],[-.75,.96],[-1,.72],
  [-1,0],[-1,-.72],[-.75,-.96],[0,-1],[.68,-.96],[.93,-.76]]
const sections=[[-1,0],[-1,.70],[-.88,.97],[-.61,.885],[0,1],[.61,.885],[.88,.97],[1,.70],[1,0]]

export function bale(model,wrap,binding,x,y,z,h,seed){
  const angle=.045*Math.sin(12*seed)
  function point(u,t,r){
    const [up,out]=outline[Math.round(u*12)%12]
    const crown=1+.046*Math.sin(seed+5*u*Math.PI*2)*up
    return [.39*t,h*.5*(1+up*r*(up>0?crown:1)),.431*out*r]
  }
  function add(material,rows){
    const g=surface(12,rows.length-1,(u,v,j)=>point(u,...rows[j]))
    if(rows===sections){
      // The end rings collapse to a single point. Keep one face per
      // segment at each end and drop the unused halves of those quads.
      const last=12*(rows.length-2)
      g.setIndex(Array.from(g.index.array).filter((_,i)=>{
        const cell=Math.floor(i/6)
        return cell<12?i%6>=3:cell>=last?i%6<3:true
      }))
      g.computeVertexNormals()
    }
    return place(model,new Mesh(g,material),x,y,z,angle)
  }
  add(wrap,sections)
  for(const t of [-.61,.61])add(binding,[[t-.064,.927],[t+.064,.927]])
}
