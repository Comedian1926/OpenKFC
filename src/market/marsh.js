import {meshWriter} from '../architecture/mesh.js'
import {place,rng} from '../craft.js'
import {wharves} from '../riverFlow.js'

const {sin,cos,PI}=Math
// Wet shelves sit below the low point of the swell. Individual leaves
// curl back to the river, with a second row of tawny seed heads above.
function sedge(m,r,x,z,scale){
  const green=[0x65763b,0x778742,0xa7a354,0x697438,0xa98844]
  for(let i=0;i<12;i++){
    const a=i*2.4+r()*.5, dx=cos(a),dz=sin(a)
    const l=scale*(.46+r()*.74),w=.014+r()*.019,spread=.14+r()*.69
    const start=.085*r(),tilt=.29*(r()-.5)
    const p=(t,s)=>[x+dx*(start+l*spread*t*t)-dz*w*(1-t*t)*s,
      l*t*(1-.84*spread*t*t)+w*s*tilt,z+dz*(start+l*spread*t*t)+dx*w*(1-t*t)*s]
    const layer=i%3?'detail:vine':'vine'
    const color=green[Math.floor(r()*green.length)]
    for(let k=0;k<4;k++){
      const u=k*.25,v=u+.25
      m.quad(layer,color,p(u,-1),p(u,1),p(v,1),p(v,-1),[0,u,1,v],.46+.69*v)
    }
  }
  if(r()>.36)return
  const h=scale*(.96+.43*r())
  const point=t=>[x+t*t*.18,h*t,z+t*.113]
  for(let k=0;k<3;k++)m.beam(point(k/3),point((k+1)/3),.011,.011,0x99804b,'detail:wood')
  for(let i=0;i<10;i++){
    const a=i*2.4,base=point(1+i*.012),end=[base[0]+.044*cos(a),base[1]+.093,base[2]+.044*sin(a)]
    m.quad('detail:leaf',i%2?0xd1b777:0xf0d598,base,[end[0]-.017,end[1]-.054,end[2]],end,[end[0]+.018,end[1]-.054,end[2]])
  }
}

export function marsh({town,materials}){
  for(const side of [-1,1]){
    const rand=rng(side===1?436:939)
    for(const x of [-112,-95,-72,-61,-54.4,-35,-29,-17,-9,10,19,40,44,53,69,94,102,117]){
      if(wharves.some(p=>Math.abs(x-p)<8))continue
      const m=meshWriter(materials),run=2.2+rand()*2.67
      for(let i=0;i<6;i++){
        const a=run*((i+.5)/6-.5)
        const band=.23+.37*rand()
        const count=3+Math.floor(rand()*6)
        for(let j=0;j<count;j++){
          const u=a+.64*(rand()-.5),v=band+.52*rand()
          sedge(m,rand,u,-side*v,.52+.6*rand()-.26*v)
        }
        m.lathe(a,.055,-side*.246,[[.39,0],[.414,.124],[.262,.224+.139*rand()],[0,.377]],0x646149,'stone',7)
      }
      place(town,m.finish('汴岸葦叢'),x,-1.267,side*13.97)
    }
  }
}
