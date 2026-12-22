// The night-market account supplies the colour and the foods only.
// Box proportions, trim, packing and the open lids are original.
const red=0x9d2b3d,edge=0xc45345,base=0x57242a,gilt=0xd6a562
function box(m,x,h,z,kind){
  m.box(x,h+.024,z,.592,.048,.414,base)
  m.box(x,h+.055,z,.631,.039,.46,red)
  for(const s of [-1,1]){
    m.box(x,h+.138,z+s*.214,.63,.132,.032,red)
    m.box(x+s*.299,h+.138,z,.032,.132,.396,red)
    m.box(x,h+.195,z+s*.215,.632,.019,.034,edge)
    m.box(x+s*.3,h+.195,z,.034,.019,.398,edge)
    m.box(x+s*.316,h+.135,z,.005,.018,.455,gilt,'detail:wood')
    m.box(x,h+.135,z+s*.231,.634,.018,.005,gilt,'detail:wood')
  }
  if(kind==='closed'){
    m.box(x,h+.224,z,.65,.04,.48,red)
    m.box(x,h+.249,z,.592,.012,.426,edge)
    m.box(x,h+.257,z,.556,.008,.39,red)
    for(const s of [-1,1])m.box(x+s*.166,h+.263,z,.049,.006,.389,0xdab97a,'loom')
    return
  }
  m.box(x,h+.081,z,.56,.014,.39,0xe1bc7f,'fibrePaper')
  if(kind==='apricot'){
    // Overlap the two layers, with one corner already served.
    for(let j=0;j<2;j++)for(let i=0;i<12;i++){
      if(j&&i>8)continue
      const u=x+(i%4-1.5)*.129+.009*j,v=z+(Math.floor(i/4)-1)*.126
      m.lathe(u,h+.088+j*.049,v,[[.048,0],[.062,.026],[.054,.047],[.026,.05],[0,.036]],
        [0xe8983f,0xd77926,0xf1af48][(i+j)%3],'glaze',9)
    }
  }else{
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      const u=x+(i-1.5)*.133,v=z+(j-1)*.127
      m.lathe(u,h+.088,v,[[.033,0],[.057,.041],[.055,.083],[.024,.103],[0,.098]],
        (j+i)%2?0x995036:0x9e6b38,'glaze',9)
      m.beam([u-.044,h+.176,v+.017],[u+.038,h+.2,v-.02],.018,.022,0xf2c777,'detail:wood')
    }
  }
}

export function plumBoxes(m,x,h,z,packing){
  m.box(x,h+.007,z,2.18,.014,.793,0xb79567,'loom')
  for(let i=0;i<3;i++){
    const kind=packing&&i!==0?'closed':['apricot','plum','closed'][i]
    box(m,x+(i-1)*.709,h+.014,z+(i===1?.027:-.031),kind)
  }
}
