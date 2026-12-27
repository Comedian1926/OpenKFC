import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {lineY,shades,strandLength} from './rowLightPlan.js'

// A narrow upper spar is lashed to each existing drying post. The ends
// are clamped to the rack, and every hanging loop begins on the catenary.
export function lampsModel(art,fine){
  const m=meshWriter(art),l=strandLength,hemp=0xbd9456,oak=0x96663b
  for(const t of [0,1]){
    const x=t*l,h=lineY(t)
    m.lathe(x,2.279,0,[[.061,0],[.047,.336],[.039,h-2.27],[.046,h-2.222],[.046,h-2.152],[0,h-2.152]],oak,'wood',8)
    for(const y of [2.374,2.524,h-.047]){
      if(fine)for(let i=0;i<3;i++)m.lathe(x,y+.025*i,0,[[.067,0],[.071,.012],[.067,.021]],hemp,'wood',8)
      else m.box(x,y,0,.12,.045,.12,hemp)
    }
    m.beam([x,h+.008,0],[x+(2*t-1)*.147,h-.288,.032],.019,.02,hemp,'wood',true)
  }
  const line=t=>[l*t,lineY(t),0]
  let last=0
  for(const [t,size,drop] of [...shades,[1]]){
    const n=fine?4:1
    for(let i=0;i<n;i++)m.beam(line(last+(t-last)*i/n),line(last+(t-last)*(i+1)/n),.021,.025,hemp)
    last=t
    if(t===1)break
    const [x,y,z]=line(t)
    m.beam([x,y+.015,z],[x,y-drop-.02,z],.019,.019,0x533320)
    if(fine)m.box(x,y,z,.052,.059,.041,0xc4a261)
    silkLamp(m,x,y-drop,z,size,false)
  }
  return m.finish('染坊·过街绢灯')
}

export function lampLineKits(art,batch){
  const kits=[false,true].map(fine=>batch(lampsModel(art,fine),4,fine))
  return (strand,low,r,zoom,t,place)=>{
    const {from,len,rise,yaw}=strand
    t.position.set(from.x,0,from.z)
    t.rotation.y=yaw
    t.scale.set(len/strandLength,1,1)
    t.updateMatrix()
    t.matrix.elements[1]=rise/strandLength
    place(kits[Number(r<(low?24:37)*Math.min(zoom,1.5))])
  }
}
