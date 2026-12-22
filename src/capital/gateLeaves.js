import {meshWriter} from '../architecture/mesh.js'
import {place} from '../craft.js'
import {walls} from './plan.js'
import {datum} from './relief.js'

const gateways=new Set(['南薰门','新封丘门','顺天门','新宋门'])
const dark=0x462b21,iron=0x3a3733,brass=0x98734c

// Wall-local +Z faces the city. Two half-width leaves fold inward from
// the outer lintel. Their pivots and collision slabs follow the wall yaw.
export function gateLeaves(props,materials,solid,low){
  for(const {ring,yaw,u,v,portals} of walls){
    if(ring!==0)continue
    for(const {name,w,x,z,water} of portals){
      if(water||!gateways.has(name))continue
      const m=meshWriter(materials),half=w/2,start=-3.76,mid=start+half/2
      const pigment=name==='南薰门'||name==='新封丘门'?0x863c2b:0x68372a
      function block(t,depth,width,length,h,min=0){
        solid.push({x:x+u*t-v*depth,z:z+v*t+u*depth,w:width/2,d:length/2,h,min,axis:[u,v]})
      }
      for(const s of [-1,1]){
        const edge=s*half
        m.face(s<0?1:3,edge,mid)
        for(let i=0;i<12;i++){
          const dx=(i-5.5)*half/12
          m.box(dx,3.12,.137,half/12-.014,6.08,.224,i%4?pigment:0x713426)
        }
        for(const k of [-1,1])m.box(k*(half/2-.111),3.12,.253,.216,6.1,.123,dark)
        for(const y of [.29,1.78,3.12,4.46,5.92]){
          m.box(0,y,.304,half,.201,.115,iron,'gilt')
          for(let i=-3;i<=3;i++){
            const a=i*(half-.87)/6
            m.beam([a,y,.355],[a,y,.427],.096,.096,brass,'gilt',true)
          }
        }
        const hinge=-s*(half/2-.18)
        m.lathe(hinge,0,.31,[[.17,0],[.17,.23],[.132,.31],[.132,6.05],[.17,6.11],[.17,6.29]],dark,'wood',low?8:14)
        for(const y of [.35,1.67,4.35,5.81])
          m.lathe(hinge,y,.31,[[.149,0],[.149,.159]],iron,'gilt',10)
        const a=s*(half/2-.77)
        m.box(a,2.48,.275,.51,.61,.093,iron,'gilt')
        m.beam([a,2.55,.31],[a,2.55,.484],.12,.106,brass,'gilt',true)
        const n=low?10:18
        const pt=i=>[a+.204*Math.cos(i*2*Math.PI/n),2.37+.204*Math.sin(i*2*Math.PI/n),.439]
        for(let i=0;i<n;i++)m.beam(pt(i),pt(i+1),.053,.05,brass,'gilt')
        const t=s*(half-.25)
        block(t,mid,.5,half,6.29)
      }
      m.face(0)
      for(const depth of [-3.72,-1.1,1.5,3.75]){
        m.box(0,6.235,depth,w,.32,.42,dark)
        block(0,depth,w,.42,6.4,6.075)
        for(const s of [-1,1]){
          block(s*(half-.82),depth,1.64,.49,6.15,5.88)
          m.box(s*(half-.57),5.98,depth,1.14,.2,.46,pigment)
          m.box(s*(half-.82),6.079,depth,1.64,.138,.49,dark)
        }
      }
      // Alternate the joints at the outer jambs. The wider footing meets
      // the battered rampart below 2.16 m without clipping the post shoes.
      m.face(2)
      for(const s of [-1,1]){
        const pier=s*(half+1.22)
        for(let i=0;i<14;i++){
          const course=i%2?2:1,span=1.74/course
          for(let j=0;j<course;j++){
            const a=pier+s*((j+.5)*span-.87)
            const depth=i<5?.86:.53
            m.box(a,.226+i*.454,4.115+depth*.5,span-.016,.438,depth,
              [0x908b7f,0x827e75,0xa29a8d,0x94897d][(i*3+j)%4],'stone')
          }
        }
        m.box(pier,.181,4.61,1.96,.362,.95,0x726e68,'stone')
        m.box(pier,2.247,4.52,1.88,.135,.92,0x9b9181,'stone')
        m.box(pier,6.417,4.478,2.07,.186,.817,0x998f7c,'stone')
        m.box(pier,6.597,4.506,2.21,.174,.926,0x81796e,'stone')
        block(-pier,-4.65,1.96,.88,2.315)
        block(-pier,-4.46,1.74,.4,6.33,2.315)
        block(-pier,-4.59,2.21,.76,6.69,6.32)
        // Timber sockets support a short staff and a split-tail silk signal.
        const staff=pier+s*.24
        for(const h of [5.15,5.71]){
          m.box(staff,h,4.76,.43,.22,.41,dark)
          m.box(staff,h,4.973,.46,.079,.057,iron,'gilt')
        }
        m.beam([staff,4.97,4.83],[staff,7.82,5.65],.127,.131,dark,'wood',true)
        m.box(staff,7.56,5.578,1.56,.083,.091,brass,'gilt')
        const point=(a,t)=>[staff+(a-.5)*1.28,7.53-t*(3.47-.56*(1-Math.abs(2*a-1))),
          5.63+.084*Math.sin(13*a+2*t)*t]
        const hue=name==='南薰门'||name==='顺天门'?0xb5452c:0x466766
        m.hanging(7.53,3.47)
        for(let i=0;i<8;i++)for(let j=0;j<9;j++){
          const a=i/8,b=(i+1)/8,t=j/9,r=(j+1)/9
          const col=i===0||i===7||j===0||j===8?0xc8a063:hue
          m.quad('windCloth',col,point(a,r),point(b,r),point(b,t),point(a,t),
            [.255+a*.24,.99-.98*r,.255+b*.24,.99-.98*t])
        }
        m.hanging()
      }
      if(name==='南薰门')hitchingRail(m,block,low)
      place(props,m.finish(name+'·门扇'),x,datum(x,z),z,yaw)
    }
  }
}

// West shoulder of the southern approach. All dimensions follow the rampart,
// including the narrow collision strip across the two open tethering bays.
function hitchingRail(m,block,low){
  m.face(0,10.6,-11.3)
  const timber=0x795136,cord=0xb59463,rock=0x93897a
  for(const x of [-2.4,0,2.4]){
    m.box(x,.07,0,.39,.19,.4,0x756f65,'stone')
    m.lathe(x,.16,0,[[.146,0],[.126,.19],[.11,1.24],[.127,1.27],[.127,1.32],[.071,1.38],[0,1.41]],timber,'wood',8)
    for(const y of [.29,1.34])m.lathe(x,y,0,[[.146,0],[.146,.052],[.11,.056]],iron,'gilt')
    for(const s of [-1,1])if(Math.abs(x+s*.51)<2.5)
      m.beam([x,.58,0],[x+s*.51,1.135,0],.101,.113,dark)
  }
  m.beam([-2.72,1.16,0],[2.72,1.16,0],.155,.166,timber,'wood',true)
  block(10.6,-11.3,5.44,.38,1.55)
  // Hollow dressed-stone trough raised on two sleepers, with a recessed surface.
  for(const x of [.44,1.94]){
    m.box(x,.085,-.66,.32,.22,.91,0x686258,'stone')
    m.box(x,.485,-.66,.14,.4,.81,rock,'stone')
  }
  m.box(1.19,.242,-.66,1.64,.14,.81,0x81796f,'stone')
  for(const z of [-1.005,-.315])m.box(1.19,.49,z,1.36,.39,.12,rock,'stone')
  for(const x of [.44,1.94])m.box(x,.692,-.66,.176,.047,.85,0xb2a592,'stone')
  for(const side of [-1,1]){
    m.box(1.19,.692,-.66+side*.345,1.324,.047,.159,0xa89d8f,'stone')
    m.box(1.19,.477,-.66+side*.285,1.36,.096,.012,0x605e49,'stone')
  }
  m.box(1.19,.47,-.66,1.36,.012,.57,0x40534d,'glaze')
  block(11.79,-11.96,1.676,.85,.716)
  // Tapered stave pail with iron hoops and a bent carrying handle.
  m.lathe(2.49,0,-.8,[[.18,0],[.226,.39],[.202,.39],[.166,.037],[0,.037]],0x956340,'wood',12)
  for(const [r,y] of [[.195,.062],[.224,.309]])
    m.lathe(2.49,y,-.8,[[r,0],[r,.033],[r-.01,.035]],iron,'gilt',12)
  block(13.09,-12.1,.45,.45,.39)
  if(low)return
  function loop(n,point,w,color,layer){
    let a=point(0)
    for(let i=1;i<=n;i++){
      const b=point(i*Math.PI*2/n)
      m.beam(a,b,w,w,color,layer)
      a=b
    }
  }
  loop(9,a=>[2.49+.232*Math.cos(a/2),.332+.25*Math.sin(a/2),-.8],.022,iron,'gilt')
  // The bights pass over both upper corners of the rectangular beam,
  // gather below it and fan out again at the bottom of the coil.
  const path=[[.133,1.16],[.11,1.244],[.06,1.269],[-.084,1.269],[-.126,1.225],
    [-.145,1.08],[-.132,.93],[-.214,.73],[-.268,.53],[-.247,.419],
    [-.19,.38],[-.125,.405],[-.09,.51],[-.068,.72],[-.042,.93],[.101,1.06]]
  for(let i=-2;i<=2;i++){
    const pts=path.map(([z,y])=>[-1.16+i*.035+.12*(1-y),y+i*(y<.6?.017:0),z])
    pts.forEach((p,k)=>m.beam(p,pts[(k+1)%pts.length],.032,.032,i%2?cord:0xceac71,'reed'))
  }
  for(let i=0;i<4;i++)loop(10,a=>[-1.15+.105*Math.cos(a),.89+.023*i,
    -.09+.092*Math.sin(a)],.026,0x926338,'reed')
  for(const x of [-2.39,.01,2.41])for(let j=-2;j<=2;j++)
    loop(10,a=>[x+.029*j,1.16+.134*Math.cos(a),.153*Math.sin(a)],.031,cord,'reed')
}
