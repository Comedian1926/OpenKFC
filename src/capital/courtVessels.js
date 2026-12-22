import {meshWriter} from '../architecture/mesh.js'
import {place} from '../craft.js'
import {courtOffset} from './scale.js'

// Stand the pair beyond the 9 m stair, inside the line of silk standards.
// Keep them in the short-range prop batch for both live and archived halls.
export function courtVessels(props,materials,obstacle,low){
  const m=meshWriter(materials),n=low?16:32
  const bronze=0x514d3b,patina=0x42645a,rim=0x917347
  const ring=(profile,color)=>m.lathe(0,0,0,profile,color,'gilt',n)
  m.lathe(0,0,0,[[1.02,0],[1.02,.14],[.95,.19],[.85,.19],[.79,.31],[.94,.37],[.94,.45],[0,.45]],0x968c7b,'stone',8)
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3
    const leg=(r,y)=>[r*Math.sin(a),y,r*Math.cos(a)]
    m.beam(leg(.55,.47),leg(.4,1.14),.18,.17,bronze,'gilt',true)
    m.lathe(.55*Math.sin(a),.45,.55*Math.cos(a),[[.147,0],[.139,.09],[.09,.14],[0,.14]],patina,'gilt',8)
  }
  ring([[0,.89],[.36,.94],[.62,1.04],[.75,1.23],[.79,1.46],[.715,1.62],[.68,1.71],[.821,1.74],[.821,1.81],[0,1.81]],patina)
  for(const [r,h] of [[.769,1.29],[.795,1.43],[.743,1.58],[.827,1.755]])
    ring([[r,h],[r+.015,h+.022],[r,h+.042]],rim)
  for(const s of [-1,1]){
    const handle=[[.69,1.48],[.93,1.55],[.97,2.05],[.755,2.05],[.72,1.76]]
    for(let j=1;j<handle.length;j++){
      const at=k=>[s*handle[k][0],handle[k][1],0]
      m.beam(at(j-1),at(j),.129,.099,bronze,'gilt',true)
    }
  }
  ring([[.75,1.81],[.73,1.91],[.46,2.025],[.24,2.25],[.15,2.32],[0,2.32]],bronze)
  ring([[.157,2.27],[.216,2.34],[.145,2.41],[.188,2.53],[.12,2.63],[0,2.77]],rim)
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6,pt=(r,y)=>[r*Math.sin(a),y,r*Math.cos(a)]
    m.beam(pt(.737,1.92),pt(.47,2.039),.046,.036,patina,'gilt')
    m.beam(pt(.47,2.039),pt(.21,2.3),.046,.036,patina,'gilt')
  }
  const vessel=m.finish('大庆殿·铜炉')
  for(const s of [-1,1]){
    const x=s*7.36,z=courtOffset-301
    place(props,s===1?vessel:vessel.clone(),x,0,z)
    obstacle(x,z,2.06,2.04,2.77)
  }
}
