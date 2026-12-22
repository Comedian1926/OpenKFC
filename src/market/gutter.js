import {rng} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'

// Irregular stone shoulders flank a narrow recessed watercourse. The bed
// stays just above the underlying soil and level with the walking surface.
export function gutter(town,materials){
  const m=meshWriter(materials)
  const palette=[0x72665a,0x7e786e,0x97836b,0x948e7b,0x6b685c,0x867a65]
  for(const s of [-1,1]){
    const r=rng(2719+s)
    const x=5.223*s
    m.box(x,.001,62.992,.407,.006,89,0x39342a,'stone')
    let z=18.5
    while(z<107.45){
      const length=Math.min(107.5-z,.62+1.027*r())
      const crossing=(z>26&&z<33)||(z>48.5&&z<52.3)||(z>74&&z<80)||r()>.84
      const shoulders=crossing?[[0,.381]]:[[-.143,.113],[.143,.118]]
      for(const [dx,width] of shoulders){
        const w=width*(.87+r()*.18),depth=length-.015
        const px=x+dx+(r()-.5)*.027,h=.033+.026*r()
        const patina=palette[Math.floor(r()*palette.length)]
        m.box(px,h*.5,z+length*.5,w,h,depth,patina,'stone')
      }
      if(!crossing&&r()<.23){
        for(let j=0;j<4;j++)m.box(x,.017,z+.094+j*.076,.188,.026,.038,0x504335,'wood')
      }
      z+=length
    }
  }
  town.add(m.finish('御街·石渠'))
}
