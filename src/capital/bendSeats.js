import {meshWriter} from '../architecture/mesh.js'
import {rng} from '../craft.js'
import {contact} from './teaCourt.js'

// Keep the opening between the trunks aligned with the service lane.
// All collision dimensions here are full widths, like capitalRecipe.obstacle.
export function bendSeats(trees,materials,obstacle){
  const m=meshWriter(materials,417)
  const courses=[0x8d8479,0x797166,0x918879,0x706959,0x867d72]
  for(const {x,z} of trees){
    if(z<19)continue
    const seat=x> -261,half=seat?.875:.693,rand=rng(seat?483:173)
    m.face(0,x,z)
    contact(m,0,.026,seat?-.14:0,half+.19,seat?1.24:.94)
    // Soil covers the stone joints and meets the roots below the kerb lip.
    m.box(0,.013,0,2*half-.19,.085,1.31,0x55432d,'stone')
    for(let i=0;i<47;i++){
      const a=rand()*6.28,r=.43+rand()*.19,u=Math.cos(a)*r*(seat?1.26:1),v=Math.sin(a)*r
      const w=.035+rand()*.094,h=.012+rand()*.042
      m.box(u,.049+h*.5,v,w,h,w*(.38+rand()*.56),[0x68523f,0x55422e,0x66613d,0x49392b][i%4],'stone')
    }
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const h=.131+rand()*.047
        m.box(s*(half-.083),h*.5-.012,(j-1)*.423,.166,h+.024,.41,courses[j+(s>0?1:0)],'stone')
      }
      obstacle(x+s*(half-.083),z,.166,1.26,.174)
      if(seat&&s<0)continue
      for(let j=0;j<3;j++){
        const h=.124+.047*rand()
        m.box((j-1)*2*half/3,h*.5-.013,s*.715,2*half/3-.014,h+.026,.18,courses[4-j],'stone')
      }
      obstacle(x,z+s*.715,2*half,.18,.17)
    }
    if(!seat)continue
    // Two weathered planks on three capped piers, open below for drainage.
    for(const u of [-.69,0,.69]){
      m.box(u,.128,-.843,.238,.328,.366,0x766756,'stone')
      m.box(u,.306,-.843,.28,.052,.404,0x998a77,'stone')
      m.box(u,.361,-.843,.118,.062,.388,0x583624)
    }
    for(const v of [-.956,-.732]){
      m.box(.007,.424,v,1.778,.071,.215,v<-.84?0x906043:0x79482a)
      for(const u of [-.69,0,.69])m.box(u,.46,v,.027,.006,.027,0x39281e)
    }
    obstacle(x+.007,z-.844,1.778,.44,.46)
  }
  return m.finish('汴河南岸·双槐歇脚处')
}
