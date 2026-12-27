// Coordinates are relative to the existing front station. Its top and
// working side stay fixed, including when the same room is seen from outside.
const oak=0x67442e,elm=0xa07346,ink=0x34352d,paper=0xe5cda2
const signs=[-1,1]

// Narrow timber ribs carry the paper shade. UVs wrap the entire lantern
// once, so individual panels never repeat a full bamboo silhouette.
const shades={
  table:[4,.216,.19,0xeac28c],
  bed:[6,.177,.171,0xffe5bd],
  cane:[8,.15,.24,0xf2bb72]
}
export function paperShade(m,kind){
  const spec=shades[kind]
  if(!spec)return
  const [n,r,h,tint]=spec
  const p=(i,y)=>[r*Math.sin((2*i+1)*Math.PI/n),y,r*Math.cos((2*i+1)*Math.PI/n)]
  for(let i=0;i<n;i++){
    m.quad('mulberry',tint,p(i,-h),p(i+1,-h),p(i+1,h),p(i,h),[i/n,0,(i+1)/n,1])
    m.beam(p(i,-h),p(i,h),.014,.014,oak)
    for(const s of signs){
      const y=s*h,hub=[0,y,0]
      m.beam(p(i,y),p(i+1,y),.026,.038,oak)
      m.quad('wood',elm,p(i,y),p(i+s,y),hub,hub)
    }
    if(kind==='cane')for(const y of [-.173,.173])
      m.beam(p(i,y),p(i+1,y),.017,.015,elm)
  }
  return true
}

function study(m){
  // Half-unrolled handscroll, two spindles and an inkstone. The shelf
  // begins behind the top edge of the sheet, leaving room for the brushes.
  m.box(.06,.846,-.258,1.104,.012,.489,paper,'fibrePaper')
  m.quad('scroll',0xe6d0a5,[-.405,.855,-.036],[.525,.855,-.036],
    [.525,.855,-.463],[-.405,.855,-.463],[.096,.671,.856,.993])
  for(const s of signs){
    const x=.06+s*.544
    m.beam([x,.887,-.555],[x,.887,.039],.036,.036,oak,'wood',true)
    m.beam([x,.887,-.504],[x,.887,-.011],.089,.093,paper,'fibrePaper',true)
  }
  m.box(-.81,.868,-.356,.208,.056,.321,ink,'stone')
  m.lathe(-.815,.897,-.309,[[.065,0],[.073,.013],[.049,.012],[0,.002]],0x27241d,'glaze',16)
  m.lathe(-.843,.84,-.003,[[.079,0],[.091,.197],[.084,.222],[.069,.214],[0,.113]],0x67857b,'glaze',18)
  for(let i=0;i<5;i++){
    const t=i*2.4,x=-.841+.13*Math.cos(t),z=.121*Math.sin(t)
    const y=1.22+.034*i
    m.beam([-.841,.96,0],[x,y,z],.022,.021,i%2?elm:oak,'wood',true)
    m.beam([x,y-.039,z],[x,y+.011,z],.024,.024,ink,'wood',true)
  }
  // A crop of the project's river landscape hangs from a peg in the end wall.
  m.face(3)
  const x=-.49,z=-1.443
  m.box(x,1.699,z,.87,1.927,.05,0x52634e)
  m.panel('scroll',x,1.719,z+.028,.738,1.544,0xe8d3af,[.095,.67,.401,.997])
  for(const s of signs){
    m.box(x,1.699+s*.949,z,1.01,.049,.055,oak)
    m.beam([x+s*.33,2.651,z],[x,2.879,z],.011,.014,ink)
  }
  m.box(x,2.886,-1.451,.054,.057,.107,elm)
  m.face(0)
}

function serving(m){
  // Near the shutter, a shallow draining tray and nested cups. All
  // dishes sit on the table, clear of the open service sill behind it.
  const y=.84
  m.box(.356,y+.019,-.097,.902,.038,.596,oak)
  for(const s of signs){
    m.box(.356,y+.061,-.097+s*.279,.901,.071,.038,elm)
    m.box(.356+s*.432,y+.061,-.097,.038,.071,.542,elm)
  }
  // Darken the deep wells and retain a pale turned lip, even in shade.
  function glaze(values){
    return (i,a,c)=>{
      const k=values[i]*(.93+.16*Math.sin(a+.4)+.045*Math.cos(4*a))
      return {r:c.r*k,g:c.g*k,b:c.b*k}
    }
  }
  const celadon=glaze([.44,.62,.98,1.06,1.34,.91,.56,.32,.19])
  function cup(x,z,h,tint){
    m.lathe(x,h,z,[[.051,0],[.051,.016],[.097,.074],[.106,.108],
      [.104,.118],[.094,.116],[.079,.071],[.048,.032],[0,.022]],tint,'glaze',18,celadon)
  }
  cup(.181,-.217,.878,0x82a89d)
  cup(.187,-.218,.923,0xccbe9b)
  cup(.551,-.139,.878,0xa2b7a1)
  cup(.327,.029,.878,0x94b7ac)
  const brown=glaze([.44,.57,.92,1,1.16,1.05,.93,.62,1.24,.83,.73,1.28,1.08,.35,.19])
  m.lathe(-.516,y,.108,[[.126,0],[.143,.039],[.193,.158],[.207,.225],[.206,.273],
    [.194,.332],[.161,.382],[.117,.406],[.098,.417],[.071,.441],[.064,.543],
    [.085,.568],[.078,.588],[.052,.588],[0,.528]],0x8a5c39,'glaze',24,brown)
  m.lathe(-.516,y+.572,.108,[[.049,0],[.057,.082],[0,.082]],elm,'wood',12)
  m.beam([-.714,.871,-.314],[-.182,.901,-.19],.03,.029,elm,'wood',true)
  m.lathe(-.245,.842,-.204,[[.046,0],[.087,.066],[.081,.073],[0,.018]],oak,'wood',14)
  // Peg rail on the blind return. Long-handled scoops hang bowl-down.
  m.face(1)
  m.box(.188,2.068,-1.671,1.408,.096,.087,oak)
  for(const [u,h] of [[-.416,.551],[.058,.391],[.519,.673]]){
    m.box(u,2.072,-1.616,.042,.053,.171,elm)
    m.beam([u,2.091,-1.57],[u-.063,2.042-h,-1.57],.038,.042,elm)
    for(let i=0;i<10;i++){
      const p=k=>[u-.063+.111*Math.cos(k*Math.PI/5),2.04-h+.135*Math.sin(k*Math.PI/5),-1.566]
      const hub=[u-.063,2.04-h,-1.517]
      m.quad('wood',i%3?elm:0x936437,p(i),p(i+1),hub,hub,[0,0,.21,.2])
    }
  }
  m.face(0)
}

function sleeping(m){
  m.box(0,.605,0,2.26,.13,1.14,0x92a696,'damask')
  // A soft headrest, with the piping following the turned corners.
  const cross=[[-.214,.673],[-.21,.772],[-.178,.824],[-.083,.859],
    [.028,.863],[.157,.842],[.203,.798],[.216,.674]]
  const pillow=(i,z)=>[-.84+cross[i][0],cross[i][1],z]
  for(let i=0;i<cross.length-1;i++){
    m.quad('damask',0xecd0a2,pillow(i,.43),pillow(i+1,.43),pillow(i+1,-.43),
      pillow(i,-.43),[i/14,0,(i+1)/14,.91])
    for(const s of signs){
      const a=pillow(i,s*.43),b=pillow(i+1,s*.43),mid=[-.84,.7,s*.43]
      m.quad('damask',0xbd8d67,s>0?b:a,s>0?a:b,mid,mid)
      m.beam(a,b,.011,.013,0x835639,'damask')
    }
  }
  // A folded cover over the foot of the bed. Turn the outer fold down
  // the near edge rather than painting another pattern on the whole bed.
  const folds=[[-.58,.429],[-.582,.596],[-.551,.679],[-.394,.708],
    [-.16,.691],[.149,.703],[.377,.691],[.551,.684],[.582,.618],[.584,.47]]
  const point=(j,k)=>{
    const [z,y]=folds[k],t=j/13
    return [-.186+t*1.19+.021*Math.cos(z*4.7),y+.015*Math.sin(t*13+z*1.68),z]
  }
  for(let i=0;i<13;i++)for(let j=1;j<folds.length;j++){
    m.quad('damask',i===1||i===11?0xe3caa3:0x7faba7,
      point(i,j),point(i+1,j),point(i+1,j-1),point(i,j-1),
      [.479*i/13,j/9,.479*(i+1)/13,(j-1)/9])
  }
  // One indigo length rolled up for mending, next to a smaller red bundle.
  for(const [x,y,w,d,c] of [[.666,.753,.636,.727,0x718298],[.718,.838,.488,.68,0xad6452]]){
    m.box(x,y,.029,w,.081,d,c,'damask')
    m.box(x-.119,y+.005,.029,.053,.089,d+.009,0xddc5a3,'damask')
  }
  m.face(3)
  m.box(-.309,2.143,-1.432,1.675,.088,.098,oak)
  for(const u of [-.979,-.631,-.293,.056,.366])m.box(u,2.147,-1.361,.041,.048,.127,elm)
  // A narrow cloth sags between two pegs, with an open gap at the top.
  for(let j=0;j<12;j++){
    const p=(k,t)=>{
      const u=k/12,drop=1.174+.14*u
      return [-.979+u*.687,2.17-drop*t-.282*Math.sin(u*Math.PI)*(1-t),
        -1.325+.044*Math.cos(15*u+t)*(.25+t)]
    }
    m.quad('damask',0xbc7552,p(j,1),p(j+1,1),p(j+1,0),p(j,0),[.04*j,0,.04*(j+1),1])
  }
  m.face(0)
}

function hoops(m){
  m.face(3)
  m.box(-.278,2.336,-1.462,1.366,.114,.078,oak)
  for(const [x,r,z] of [[-.723,.393,-1.392],[-.673,.301,-1.352],[.11,.244,-1.386]]){
    m.box(x,2.347,-1.403,.048,.056,.171,elm)
    const p=i=>[x+r*Math.cos(i*Math.PI/12),2.389-r+r*Math.sin(i*Math.PI/12),z]
    for(let i=0;i<24;i++)m.beam(p(i),p(i+1),.029,.036,i===6?ink:0xc0965d)
  }
  m.face(0)
}

export const roomDetails={study,table:serving,bed:sleeping,cane:hoops}
