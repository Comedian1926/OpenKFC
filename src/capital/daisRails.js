import {daisTreads} from './daisTreads.js'
import {meshWriter} from '../architecture/mesh.js'
import {place} from '../craft.js'
import {halls} from './courtPlan.js'

// The lower rail follows the existing cheek. All new posts sit outside
// the 9 m tread and line up with the first pair of terrace balusters.
export function daisRails(props,materials,obstacle,low){
  const {x,z,h,d}=halls.find(o=>o.type==='state')
  const front=z+(d+1.8)/2,steps=Math.round(h/.18),run=steps*.38
  const m=meshWriter(materials),stone=0xb3a591,light=0xc5bba9,shadow=0x887964
  const level=t=>h+.12-(h-.07)*t/run
  const rail=(a,b,w,r,c)=>m.beam(a,b,w,r,c,'stone',true)
  for(const side of [-1,1]){
    const u=side*4.69
    for(let j=0;j<3;j++){
      const start=run*j/3,end=run*(j+1)/3
      // Side blocks fill the void between the projected courses and
      // the landing. The courses align with the treads.
      for(let k=0;k<4;k++){
        const t=start+.38*k,top=level(t+.19)
        m.box(u,top/2-.017,t+.19,.286,top+.034,.376,stone,'stone')
      }
      for(const [y,w,r,c] of [[.01,.36,.23,shadow],[.141,.354,.078,light],
        [.315,.169,.09,stone],[.837,.192,.118,light],[.73,.114,.104,shadow]])
        rail([u,level(start)+y,start],[u,level(end)+y,end],w,r,c)
      for(let k=1;k<4;k++){
        const t=start+.38*k,base=level(t)
        m.box(u,base+.516,t,.112,.351,.105,stone,'stone')
        if(!low)m.box(u,base+.55,t,.157,.103,.15,light,'stone')
      }
      if(!j)continue
      m.lathe(u,level(start),start,[[.175,0],[.18,.24],[.115,.31],[.116,.88],
        [.167,.92],[.17,1.008],[.116,1.04],[.054,1.14],[0,1.165]],stone,'stone',8)
    }
    // Octagonal terminal with a lotus bud and double collar.
    m.lathe(u,0,run,[[.19,0],[.19,.172],[.159,.212],[.184,.27],[.16,.343],
      [.135,1.014],[.194,1.072],[.198,1.143],[.121,1.176],
      [.114,1.221],[.155,1.277],[.131,1.343],[.059,1.401],[0,1.468]],stone,'stone',8)
    for(const y of [.315,1.122])
      m.lathe(u,y,run,[[.164,0],[.208,.016],[.196,.048]],shadow,'stone',8)
    for(let i=0;i<steps;i++)
      obstacle(x+u,front+.38*(i+.5),.38,.38,level(.38*i)+1.19)
    obstacle(x+u,front+run,.38,.4,1.47)
  }
  if(!low)daisTreads(m,steps)
  return place(props,m.finish('大庆殿·正阶石栏'),x,0,front)
}
