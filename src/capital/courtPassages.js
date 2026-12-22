import {place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {volumes} from '../architecture/sanctuary.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {localGates,garden} from './courtPlan.js'
import {courtOffset} from './scale.js'

const red=0x8c2e21,dark=0x45221c,ochre=0xc49853,green=0x325750,elm=0x805037
const sides=[-1,1]

// Playable interpretation of gate duty. Keep the through lane clear, including
// both side passages in the larger ceremonial gate.
export function mountPassages(parent,materials,obstacle){
  for(const [name,x,z,w,side] of localGates){
    const m=meshWriter(materials),a=side*Math.PI/2
    const c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a))
    const main=w===23,d=main?5:3.18,h=main?6.35:4.69
    function block(u,v,width,depth,top,min=0){
      obstacle(x+c*u+s*v,z+courtOffset-s*u+c*v,s?depth:width,s?width:depth,top,min)
    }
    const axis=w/2-1.794
    for(const t of sides){
      const p=t*(w/2-.263)
      m.box(p,(h-.29)/2,0,.184,h-.29,d,red)
      m.box(p,.27,0,.31,.54,d,0x978a75,'stone')
      block(p,0,.31,d,h)
      for(const y of [.742,2.74,h-.522])m.box(p,y,0,.267,.134,d,green)
      for(let j=-3;j<=3;j++)m.box(p-t*.103,1.73,j*d/10,.062,1.901,.068,elm)
      for(const k of sides){
        const q=t*(w/2-1.182)
        m.box(q,(h-.412)/2,k*d*.5,.128,h-.412,.291,dark)
        for(let j=0;j<7;j++)m.box(q,1.14+.321*j,k*(d*.5+.173),.084,.142,.064,ochre,'gilt')
        m.beam([q,h-1.512,k*d*.5],[q-1.022*t,h-.413,k*d*.5],.148,.16,red)
      }
      silkLamp(m,t*(w/2-.964),h-.41,.124,main?1.32:.931)
      m.box(p-t*.53,h-.387,0,1.352,.171,.23,green)
    }
    // The clerk faces the lane. Paper, sealed slips and the folded register
    // all sit on the gate's side table instead of obstructing the doors.
    m.face(1,-axis,0)
    for(const t of sides)for(const k of sides)m.box(t*.706,.412,k*.294,.093,.824,.103,dark)
    for(const t of sides)m.box(0,.689,t*.294,1.46,.137,.084,red)
    m.box(0,.823,0,1.618,.108,.771,elm)
    volumes(m,-.404,.88,0,2,green)
    m.box(.318,.892,0,.643,.024,.525,0xd6bf92,'mulberry')
    for(let j=-2;j<=2;j++)m.box(.289+j*.084,.908,0,.014,.008,j%2?.302:.391,dark)
    m.box(.578,.966,.157,.094,.117,.102,red)
    m.box(.578,1.033,.157,.067,.024,.06,ochre,'gilt')
    block(-axis,0,.771,1.618,1.091)
    m.face(3,axis,0)
    const ceremony=main||name.includes('长庆')
    for(const t of sides){
      m.box(.684*t,.088,0,.212,.176,.622,red)
      m.box(.684*t,.88,0,.097,1.674,.131,elm)
    }
    for(const y of [.211,1.416])m.box(0,y,0,1.55,.126,.172,dark)
    for(let j=-2;j<=2;j++){
      const p=j*.247
      m.box(p,1.31,.08,.053,2.31,.062,red)
      for(const y of [.367,1.63,2.236])m.box(p,y,.08,.072,.068,.079,ochre,'gilt')
      if(ceremony){
        m.box(p,2.49,.08,.177,.68,.061,green)
        for(const y of [2.206,2.78])m.box(p,y,.08,.189,.039,.073,ochre,'gilt')
      }else{
        m.lathe(p,2.373,.08,[[.051,0],[.066,.101],[0,.409]],ochre,'gilt',8)
        m.box(p+.092,2.092,.081,.167,.247,.023,j%2?green:red)
      }
    }
    block(axis,0,.622,1.55,2.84)
    m.face(0)
    const obj=place(parent,m.finish(name+'·门值'),x,0,z,a)
    obj.userData.passage=true
  }
  const m=meshWriter(materials)
  for(const t of sides){
    const x=t*.513,z=.542*t
    m.lathe(x,.826,z,[[.069,0],[.108,.036],[.12,.092],[.103,.137],[.088,.137],[0,.108]],0x68432e,'wood',16)
    for(let j=0;j<7;j++){
      const a=j*Math.PI/3.5
      m.lathe(x+.061*Math.cos(a),.936,z+.061*Math.sin(a),[[.021,0],[.024,.012],[0,.023]],t===1?0xe5d9bc:0x27211d,'glaze',8)
    }
    m.lathe(x,.826,-z,[[.112,0],[.11,.027],[.051,.039],[0,.044]],elm,'wood',16)
  }
  place(parent,m.finish('后苑亭·棋奁'),garden[0],.0925,garden[1])
}
