// Dongjing menghua lu, juan 3, places brushes, ink and preserves near
// the Buddha hall. The two stands and their arrangement are our design.
import {table,porcelain} from './shops.js'

const wood=0x642f21,brass=0xbf9553,ink=0x241f20,paper=0xdbbf8f
const glaze='detail:glaze'
function samples(m,x,y,z){
  // Raised open case. Two stepped banks of narrow, flat ink sticks.
  m.box(x,y+.027,z,.58,.054,.326,wood)
  for(const s of [-1,1]){
    m.box(x+s*.28,y+.079,z,.02,.084,.326,wood)
    m.box(x,y+.079,z+s*.153,.54,.084,.02,wood)
  }
  for(let j=0;j<2;j++){
    const v=z+.068-j*.136,h=y+.076+j*.028
    m.box(x,(y+.054+h)/2,v,.54,h-y-.054,.136,0xa24b34)
    for(let i=0;i<10;i++){
      if(!j&&i===2)continue
      const u=x+(i-4.5)*.051
      m.box(u,h+.006,v,.027,.012,.083,ink)
      m.box(u,h+.013,v,.03,.002,.023,i%3?paper:brass,'fibrePaper')
    }
  }
}
function brushes(m,x,y,z){
  for(const s of [-1,1]){
    m.box(x+s*.332,y+.033,z,.102,.066,.27,wood)
    m.box(x+s*.332,y+.31,z,.043,.56,.043,wood)
    m.box(x+s*.332,y+.577,z,.051,.026,.051,brass)
  }
  m.box(x,y+.544,z,.801,.034,.039,wood)
  for(let j=0;j<9;j++){
    const u=x+(j-4)*.071,v=z+.036,h=y+.115+(j%3)*.026
    const r=j%3===0?.015:.01
    // Tied at the butt, with a tapered hair bundle below the binding.
    m.beam([u,y+.53,z],[u,h+.313,v],.006,.006,0x8c3929)
    m.lathe(u,h,v,[[0,0],[r*.94,.036],[r,.064],[r,.079]],j%3?0xc9af80:0x46352b,'wood',8)
    m.lathe(u,h,v,[[r,.079],[r,.103],[r*.78,.109],[r*.78,.313],[0,.313]],j%2?0xb88042:0x895228,'wood',8)
    for(const k of [.092,.297])m.lathe(u,h+k,v,[[r*1.04,0],[r*1.04,.012]],ink,'wood',8)
  }
}
function tasting(m,x,y,z){
  for(const s of [-1,1]){
    porcelain(m,x+s*.193,y,z-.185,.142,.243,s<0?0x42685f:0x92512d)
    const u=x+s*.19,v=z+.17
    m.lathe(u,y,v,[[.075,0],[.08,.018],[.151,.078],[.153,.094],[.14,.094],[.122,.066],[0,.043]],0xa7bb98,glaze,16)
    for(let j=0;j<7;j++){
      const a=j*Math.PI/3,r=j===6?0:.077
      m.lathe(u+r*Math.cos(a),y+(r?.058:.078),v+r*Math.sin(a),
        [[.022,0],[.041,.024],[.035,.045],[.018,.056],[0,.053]],s<0?0xb14620:0xd38b28,glaze,8)
    }
  }
}

export function templeFair(m,block){
  const x=3.88,z=8.45,b=5.461
  if(block){
    block(x,z,2.04,.89,1.35,0)
    block(b,z,.89,.89,1.06,0)
    return
  }
  const h=table(m,x,0,z,2.04,.89)
  brushes(m,x-.512,h,z-.207)
  samples(m,x+.616,h,z+.18)
  porcelain(m,x+.782,h,z-.213,.11,.182,0x42685f)
  // A customer has taken the missing stick to the stone beside the paper.
  m.box(x-.273,h+.008,z+.181,.712,.016,.409,paper,'fibrePaper')
  for(let j=0;j<4;j++)m.beam([x-.501+.084*j,h+.018,z+.056],
    [x-.546+.084*j,h+.018,z+.276-.023*j],.004,.018+.005*j,j===3?0x876f52:ink)
  m.box(x+.228,h+.031,z+.137,.207,.062,.297,0x484243,'stone')
  m.box(x+.228,h+.064,z+.097,.148,.006,.162,ink,'stone')
  m.box(x+.229,h+.068,z+.226,.083,.012,.027,ink)
  tasting(m,b,table(m,b,0,z,.89,.89,true),z)
}
