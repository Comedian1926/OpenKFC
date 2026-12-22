import {silkLamp} from './silkLamp.js'
import {rng} from '../craft.js'

const {cos,sin,PI}=Math
const red=0x873d29,bronze=0xc79d5a,ink=0x422a20,cedar=0xba8864,green=0x436759

// Recessed moon window. The flower is cut through and the paper is set
// behind both lips so parallax survives a walk past the shop.
function rosette(m,cx,y,z,r,petals){
  const point=(a,rho,d)=>[cx+cos(a)*r*rho,y+sin(a)*r*rho,z+d]
  for(let j=0;j<48;j++){
    const a=j*PI/24,b=(j+1)*PI/24
    m.quad('paper',0xe8b97f,point(a,.968,-.067),point(b,.968,-.067),[cx,y,z-.067],[cx,y,z-.067])
    for(const [radius,depth,size,color] of [[1,.023,.083,red],[.923,.051,.022,bronze],[.216,.026,.034,bronze]]){
      m.beam(point(a,radius,depth),point(b,radius,depth),size,size,color)
    }
    const flower=t=>point(t,.55+.244*cos(t*petals),.022)
    m.beam(flower(a),flower(b),.036,.052,cedar)
  }
  for(let j=0;j<petals;j++){
    const a=j*PI*2/petals
    m.beam(point(a,.2,0),point(a,.924,0),.033,.047,red)
    for(const side of [-1,1])
      m.beam(point(a,.39,.039),point(a+side*PI/petals,.924,.039),.017,.024,bronze,'detail:wood')
  }
}

// A single projecting oriel at the end of the dye loft. The turned cheeks
// and folded silk are visible from the street as well as the side alley.
export function silkOriel(m){
  const x=2.63
  for(const s of [-1,1]){
    m.beam([x+s*.981,3.503,.24],[x+s*.981,4.121,1.412],.137,.173,red)
    m.box(x+s*.981,4.071,.682,.171,.178,1.793,ink)
    for(const z of [.36,1.29])m.box(x+s*1.12,5.551,z,.115,2.81,.124,red)
    for(let j=0;j<5;j++){
      const z=.42+.17*j
      m.box(x+s*1.121,5.697,z,.051,2.122,.047,cedar)
    }
    for(const y of [4.43,5.24,6.51])m.box(x+s*1.113,y,.575,.09,.088,1.413,bronze)
  }
  m.box(x,4.208,.582,2.535,.197,1.849,0xd7b4a5,'elm')
  m.box(x,5.646,1.219,2.25,2.731,.128,0x7f4638,'elm')
  rosette(m,x,5.842,1.38,.826,8)
  for(const y of [4.341,4.921,6.804])m.box(x,y,1.332,2.496,.103,.184,red)
  for(let j=-4;j<=4;j++){
    const a=x+.23*j
    m.panel('loom',a,4.641,1.293,.197,.448,0xc49174,[.26,.02,.49,.39])
    m.box(a+.112,4.643,1.326,.033,.45,.057,bronze)
  }
  for(let j=0;j<20;j++){
    const p=(i,t)=>[x+(i-10)*.155,7.413-.87*t+.372*t*t+.248*((i-10)/10)**6*t,.097+1.718*t]
    for(let k=0;k<4;k++){
      const a=k/4,b=a+.25
      m.quad('tiles',0x748384,p(j,b),p(j+1,b),p(j+1,a),p(j,a),[j/8,1-b,(j+1)/8,1-a])
      m.beam(p(j,a),p(j,b),.061,.069,0x777b77,'stone',k===3)
      if(j===19)m.beam(p(20,a),p(20,b),.079,.089,0x777b77,'stone',k===3)
      if(j%2===0){
        const under=t=>{const v=p(j,t);v[1]-=.084;return v}
        m.beam(under(a),under(b),.091,.113,ink,'wood',k===3)
      }
    }
    m.beam(p(j,1),p(j+1,1),.129,.121,red)
  }
  for(const s of [-1,1])silkLamp(m,x+s*1.22,6.851,1.761,.676)
}

export function teaWindows(m){
  // Two pairs of open shutters flank the central bay, leaving the sign
  // and the line of sight into the ground-floor reception hall clear.
  for(const s of [-1,1]){
    const x=s*3.74
    m.box(x,5.977,-.138,2.244,2.109,.17,0xaa5941,'elm')
    // A folding fan of carved ribs echoes the curved waterside canopy.
    const pt=(t,r,z)=>[x+1.448*r*sin(t),5.108+1.596*r*cos(t),z]
    for(let i=0;i<24;i++){
      const a=(i-12)*.062,b=a+.062
      m.quad('paper',0xf3dbac,pt(a,.312,.003),pt(b,.312,.003),pt(b,1,.003),pt(a,1,.003))
      for(const [r,c] of [[.308,red],[.918,bronze],[1,green]]){
        m.beam(pt(a,r,.059),pt(b,r,.059),.044,.061,c)
      }
      if(i%2===0)m.beam(pt(a,.187,.041),pt(a,1,.041),.032,.039,cedar)
      if(i%4===0){
        m.beam(pt(a,.88,.069),pt(a+.124,.71,.069),.025,.034,bronze)
        m.beam(pt(a+.124,.71,.069),pt(a+.248,.88,.069),.025,.034,bronze)
      }
    }
    m.beam(pt(.744,.187,.041),pt(.744,1,.041),.032,.039,cedar)
    for(const y of [5.193,5.322])m.box(x,y,.082,2.05,.041,.052,bronze)
    for(const side of [-1,1]){
      const a=x+side*1.122
      for(const y of [5.114,5.977,6.834])m.beam([a,y,-.074],[a+side*.638,y,.456],.066,.088,green)
      for(let i=0;i<=6;i++){
        m.box(a+side*.106*i,5.976,-.074+.088*i,.057,1.806,.062,i%3?cedar:red)
      }
    }
    m.box(x,4.995,.063,2.62,.139,.41,red)
    m.box(x,7.027,.106,2.671,.149,.559,red)
    for(let i=0;i<4;i++){
      const a=x-.816+.531*i
      m.beam([a,6.984,-.29],[a,7.118,.619],.106,.125,green,'wood',true)
    }
  }
}

export function dryingBay(m){
  const rand=rng(1471),cx=2.862
  // Split-cane drying screen supported on two through-tenons.
  for(const s of [-1,1]){
    const x=cx+s*1.243
    m.beam([x,1.954,.091],[x,2.763,1.292],.083,.099,ink)
    m.box(x,2.751,.621,.117,.113,1.639,0xdbb799,'elm')
  }
  for(let j=0;j<6;j++){
    const x=cx+(j-2.5)*.461
    const y=2.393+.119*sin(3.1*j+.93)
    m.panel('twill',x,(2.774+y)/2,1.36,.433,2.774-y,0xe8cfab,[.132*j,0,.132*j+.125,.34])
    m.box(x,y,1.365,.447,.047,.057,cedar)
  }
  m.box(cx,2.843,1.317,2.984,.178,.134,0xc2a070,'elm')
  m.quad('twill',0xc4c59a,[cx-1.49,2.89,1.406],[cx+1.49,2.89,1.406],
    [cx+1.49,3.243,.018],[cx-1.49,3.243,.018],[0,0,1.5,1.3])
  for(let k=0;k<=6;k++){
    const x=cx+(k-3)*.496
    m.beam([x,2.874,1.429],[x,3.232,.026],.049,.051,cedar,'wood',true)
  }
  for(let j=0;j<8;j++){
    const x=cx-.945+j*.271,y=2.298-rand()*.194
    m.box(x,(2.799+y)/2,1.207,.017,2.799-y,.017,ink)
    for(let k=0;k<9;k++){
      const angle=k*2.4,length=.167+.226*rand()
      const end=[x+cos(angle)*.128,y-length,1.207+sin(angle)*.117]
      m.beam([x,y,1.207],end,.013,.016,cedar,'detail:wood')
      const p=(t,s)=>[x+(end[0]-x)*t+s*sin(angle),y-length*t,1.207+(end[2]-1.207)*t+s*cos(angle)]
      m.quad('vine',j%3?0x8c823d:0xb36625,p(.12,0),p(.61,-.046),end,p(.67,.035),[.5,0,0,.6,.5,1,1,.6])
    }
    m.lathe(x,y-.036,1.207,[[.038,0],[.038,.043]],0xc49451,'detail:wood',6)
  }
}
