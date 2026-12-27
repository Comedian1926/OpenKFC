// Street and side-wall storage share the same lashings and timber.
// Everything stays inside the projection of the existing side window hood.
const oak=0x745039,dark=0x553b2d,reed=0xcda364,straw=0xb08749

// Dry bulbs tied up by the stalk in a tapering braid. Each one has a
// fluted skin, a short neck and a flat root where the thread turns back.
function braid(m,x,y,z,count,lean){
  const pt=t=>[x+lean*t+.015*Math.sin(t*7),y-.124-.046*count*t,z+.012*Math.sin(t*8)]
  for(const s of [-1,1])m.beam([x+s*.039,y+.029,z],pt(0),.014,.017,straw)
  for(let j=0;j<count;j++){
    const p=pt(j/count),q=pt((j+1)/count)
    const a=2.4*j+x,u=q[0]+.036*Math.sin(a),v=q[2]+.041*Math.cos(a)
    const r=.052+.006*Math.cos(j*5.87)-.009*j/count
    m.beam(p,q,.027,.025,j%3?reed:straw)
    m.beam(p,[u,q[1]-.042,v],.021,.022,straw)
    const color=[0xc9b08b,0xb7976a,0xd8c5a1,0xceb58a][j%4]
    const shape=[[.19,-.951],[.687,-.84],[.943,-.55],[1,-.228],[.851,.074],[.282,.431],[.186,.933]]
    m.lathe(u,q[1],v,shape.map(([w,h])=>[r*w,r*h,.089]),color,'stone',9,(i,angle,c)=>{
      const light=(i<2?.67:i===5?.77:.92)+.124*Math.sin(4*angle+j)
      return {r:c.r*light,g:c.g*light,b:c.b*light}
    })
    if(j%3!==1)m.beam([u,q[1]-.036,v],[u+.006,q[1]-.063,v-.01],.016,.021,straw)
  }
  for(let i=0;i<4;i++){
    const a=pt(.008),b=[x-.092+i*.054,y-.078+Math.sin(i)*.085,z+.036*Math.cos(i)]
    m.beam(a,b,.016,.018,i%2?straw:reed)
    m.beam(b,[b[0]+i*.039-.05,b[1]-.121,b[2]+.026],.014,.01,straw)
  }
}

// A rain-sheltered rail on the kitchen wall. The back apron carries a
// split kindling rack separated from the main fuel store in the yard.
function drying(m,fine){
  m.face(1)
  m.box(-1.669,2.277,4.039,1.789,.154,.091,dark)
  for(const x of [-2.376,-1.109])m.box(x,2.277,4.121,.079,.076,.229,oak)
  m.box(-1.662,2.331,4.148,1.901,.059,.065,oak)
  if(fine){
    braid(m,-2.122,2.345,4.161,13,.037)
    braid(m,-1.827,2.345,4.14,8,-.017)
    braid(m,-1.393,2.345,4.173,11,-.025)
    m.face(0)
    braid(m,.165,2.654,3.901,9,.014)
  }
  m.face(2)
  for(const x of [-3.296,-1.276]){
    m.box(x,1.318,3.048,.118,1.644,.124,oak)
    m.box(x,1.091,3.133,.124,.114,.256,dark)
    m.beam([x,.778,3.083],[x,1.112,3.234],.083,.081,dark)
    m.box(x,1.429,3.221,.087,.771,.081,oak)
  }
  const stock=[[-3.681,-1.12,.022],[-3.417,-.864,-.025],[-3.605,-1.083,.011],
    [-3.681,-1.172,-.04],[-3.48,-1.069,.012]]
  for(const [i,[a,b,slant]] of stock.entries()){
    const v=1.199+i*.107
    m.beam([a,v,3.139],[b,v+slant,3.143],.101,.114,[0x785035,0x96633e,oak,0xa8774d,0x70472e][i],'wood',fine)
    if(fine&&i!==3)m.beam([a+.014,v-.018,3.188],[b-.029,v-.029+slant,3.194],.019,.012,dark)
  }
}

// Unsplit poles on two upturned pegs, with the raw end and thinner
// tips alternating. The end bindings sit on the outside of the bundle.
function cane(m,fine){
  m.face(3)
  for(const x of [-1.719,1.262]){
    m.box(x,2.314,4.036,.145,.631,.103,dark)
    m.box(x,2.221,4.109,.09,.088,.221,oak)
    m.beam([x,2.011,4.052],[x,2.246,4.192],.068,.072,oak)
    m.box(x,2.311,4.21,.074,.248,.066,dark)
  }
  for(const [i,[a,b,h,d,lift]] of [
    [-2.264,2.146,2.294,4.105,.01],[-2.411,1.728,2.305,4.152,-.009],
    [-2.23,2.46,2.353,4.132,.005],[-2.619,1.862,2.408,4.126,-.012]
  ].entries()){
    const pt=t=>[a+(b-a)*t,h+t*lift,d]
    const color=[0x806135,0xba8944,0x996a36,0x9d864a][i]
    m.beam(pt(0),pt(1),.051,.053,color,'wood',fine)
    if(fine)for(let j=0;j<9;j++){
      const t=(j+.195+i*.174)/9
      m.beam(pt(t),pt(t+.005),.061,.063,j%2?straw:0x795638)
    }
  }
  if(!fine)return
  for(const x of [-1.469,1.04])for(const dx of [-.047,-.021,.013,.037])
    m.beam([x+dx,2.264,4.18],[x+dx-.031,2.448,4.158],.024,.022,dx>0?reed:straw)
  // Thin split stock hangs in a loose hank. The short ties gather the
  // top of the loop, leaving the leading end free below the coil.
  const hook=.317
  m.box(hook,2.099,4.079,.066,.066,.18,oak)
  for(let j=0;j<4;j++){
    const pt=i=>{
      const a=i*Math.PI/12
      return [hook+(.316+j*.016)*Math.sin(a)*(1-.29*Math.cos(a)),2.103-(.417+j*.01)*(1-Math.cos(a)),
        4.127+.014*Math.sin(a+j)+.011*j]
    }
    for(let i=0;i<24;i++)m.beam(pt(i),pt(i+1),.015,.019,j===2?reed:straw)
  }
  m.box(hook,2.063,4.135,.195,.077,.083,dark)
  m.beam([.663,1.638,4.171],[.581,.999,4.142],.016,.017,reed)
}
export function northStorage(m,cook,fine){
  if(cook)drying(m,fine)
  else cane(m,fine)
  m.face(0)
}
