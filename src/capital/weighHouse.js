import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table} from '../architecture/shops.js'
import {volumes} from '../architecture/sanctuary.js'

// Two raised bins on either side of a carriageway. At the upper level
// a lower, transverse roof shelters the measuring walk between them.
const oak=0x865336,dark=0x502e21,ash=0x90867a,plaster=0xc6b393
const pine=0x435353,red=0x8c432e,straw=0xb39150,signs=[-1,1]
export function weighHouse(art,{name,h}){
  const m=meshWriter(art),n=meshWriter(art),contacts=[],floor=4.32
  function box(x,z,w,d,lo,hi,col=oak,mat='wood'){
    m.box(x,(lo+hi)/2,z,w,hi-lo,d,col,mat)
    contacts.push([x,z,w,d,hi,lo])
  }
  function cover(x,hw,hd,y,rise,hip){
    const roof={hw,hd,eave:y,rise,hip,wing:hip?.84:0,tint:hip?0x6c706e:0x807669}
    if(!hip)Object.assign(roof,{gable:'brick',local:true,lined:true})
    tiledRoof(m,2*hw,2*hd,rise,'slate',y,x,null,false,0,0,false,0,roof,hip?0:.76)
    m.face(0)
    contacts.push([x,0,2*hw,2*hd,y+rise,y-.4,roof])
  }
  function rail(x,z,w,d,base){
    m.box(x,base+1,z,w,.12,d,dark)
    m.box(x,base+.21,z,w,.085,d,oak)
    const l=Math.ceil(Math.max(w,d)/.38)
    for(let j=0;j<=l;j++){
      const a=j/l-.5
      m.box(x+(w>d?w*a:0),base+.5,z+(d>w?d*a:0),.078,1,.086,j%4?oak:red)
    }
    contacts.push([x,z,w,d,base+1.06,base])
  }
  function bins(x,z,y){
    box(x,z,2.24,2.28,y,y+.32,dark)
    for(const s of signs){
      box(x+s*1.04,z,.13,2.25,y+.31,y+1.64)
      box(x,z+s*1.08,2.22,.13,y+.31,y+1.64)
      for(const t of signs)m.box(x+s*1.03,y+.9,z+t*1.05,.18,1.78,.186,dark)
      for(const a of [.53,1.36])n.box(x,y+a,z+s*1.15,2.21,.084,.09,dark)
    }
    box(x,z,2.04,2.09,y+.31,y+1.44,straw,'reed')
    for(let j=-3;j<=3;j++)n.box(x+.29*j,y+1.429,z,.29,.05+.21*(1-(j/4)**2),1.74,straw,'reed')
  }
  cover(0,3.449,3.96,7.58,1.81,0)
  box(0,0,8.84,6.2,floor-.34,floor)
  for(const s of signs){
    rail(0,s*2.99,8.9,.141,floor)
    m.box(0,7.26,s*2.99,8.92,.47,.268,pine)
    m.box(0,3.84,s*2.99,8.92,.4,.31,dark)
    const x=s*9.1
    cover(x,5.65,7.72,h,3.08,.49)
    box(x,0,9.4,13.2,-.34,.16,ash,'stone')
    if(s<0)box(x,0,9.4,13.2,floor-.34,floor)
    for(const a of [4.56,13.62]){
      const u=s*a
      for(const z of [-6.37,-3.05,3.05,6.37]){
        box(u,z,.32,.32,.16,h,red)
        m.box(u,.41,z,.51,.5,.51,ash,'stone')
        n.box(u,h-.64,z,.58,.196,.55,dark)
        n.box(u,h-.45,z,.76,.24,.82,oak)
        n.box(u,h-.23,z,1.1,.23,1.04,pine)
        n.beam([u,3.18,z],[u+(a<9?-s:s)*1.03,3.96,z],.138,.139,dark)
      }
      m.box(u,h-.31,0,.37,.46,13.57,pine)
      m.box(u,floor-.36,0,.3,.36,13.49,dark)
      if(a>9)box(u,0,.18,13.2,.16,h,plaster,'lime')
      else for(const t of signs)box(u,t*4.88,.19,3.47,floor,floor+2.08,oak)
    }
    for(const t of signs){
      const v=t*6.37
      m.box(x,h-.35,v,9.82,.54,.41,pine)
      m.box(x,floor-.41,v,9.82,.42,.39,oak)
      box(x,v,9.02,.19,floor,floor+1.18,oak)
      for(let i=-10;i<=10;i++)m.box(x+i*.409,floor+2.52,v,.078,2.69,.11,dark)
      for(const y of [1.24,3.82])m.box(x,floor+y,v,9.04,.115,.19,oak)
      for(const a of [5.22,12.98])silkLamp(n,s*a,3.42,v+.36*t,1.08)
      bins(6.39*s,3.89*t,.16)
      bins(6.46*s,4.51*t,floor)
      if(s<0)bins(-11.58,t*4.51,floor)
    }
    silkLamp(n,x,h-.56,0,1.4)
  }
  // Cut the stair well into the eastern floor, leaving a complete
  // landing beyond the top riser and a clear route to the gallery.
  box(6.95,0,5.1,13.2,floor-.34,floor)
  box(12.85,0,1.9,13.2,floor-.34,floor)
  for(const t of signs)box(10.7,t*5.1,2.4,3,floor-.34,floor)
  for(let i=0;i<24;i++){
    const y=.16+(floor-.16)*(i+1)/24,v=3.45-i*.3
    box(10.7,v,2.4,.3,.16,y,i%2?oak:dark)
    n.box(10.7,y-.029,v,2.42,.06,.342,oak)
  }
  for(const x of [9.5,11.9]){
    rail(x,0,.116,7.2,floor)
    m.beam([x,1.14,3.6],[x,floor+.98,-3.6],.13,.13,dark)
    for(let i=0;i<=12;i++)m.box(x,.66+i*(floor-.16)/12,3.6-i*.6,.082,1,.084,oak)
    contacts.push([x,0,.11,7.2,floor,.16])
  }
  rail(10.7,3.6,2.4,.132,floor)
  const desk=table(m,-11.58,floor,0,2.39,1.11,true)
  volumes(n,-11.58,desk,0,4,pine)
  contacts.push([-11.58,0,2.39,1.11,desk+.38,floor])
  for(const z of [-3.74,0,3.74])bins(-11.47,z,.16)
  return {body:m.finish(name),detail:n.finish(name+'·仓架'),contacts}
}
