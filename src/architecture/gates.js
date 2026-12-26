import { tiledRoof } from './roof.js'

const { sin, cos, PI } = Math
const sides = [-1,1]
const stone = 0x989182, chalk = 0xc2b9a6
const dark = 0x41281f, bronze = 0x997042, gilt = 0xd0a462, celadon = 0x829184
const fine = 'detail:wood', carved = 'detail:stone'

// A stepped or curved timber sawn from a solid plank. Every row gives
// a horizontal station and the heights of the lower and upper edges.
function profile(m,x,y,z,depth,rows,color,layer='wood') {
  const at=(i,k,side)=>[x+rows[i][0],y+rows[i][k],z+side*depth*.5]
  const face=(a,b,c,d)=>m.quad(layer,color,a,b,c,d)
  for(let i=0;i<rows.length-1;i++) {
    const j=i+1
    face(at(i,1,1),at(j,1,1),at(j,2,1),at(i,2,1))
    face(at(j,1,-1),at(i,1,-1),at(i,2,-1),at(j,2,-1))
    face(at(i,2,1),at(j,2,1),at(j,2,-1),at(i,2,-1))
    face(at(j,1,1),at(i,1,1),at(i,1,-1),at(j,1,-1))
  }
  const end=rows.length-1
  face(at(0,1,-1),at(0,1,1),at(0,2,1),at(0,2,-1))
  face(at(end,1,1),at(end,1,-1),at(end,2,-1),at(end,2,1))
}

// Alternating gilt petals, a darker recessed field and a copper centre pin.
function rosette(m,x,y,z,r,n=8,layer=fine) {
  const p=(u,d,h=0)=>[x+cos(u)*r*d,y+sin(u)*r*d,z+h*r]
  const center=[x,y,z+.27*r]
  for(let i=0;i<n;i++) {
    const a=i*PI*2/n, b=(i+1)*PI*2/n, t=(a+b)*.5
    m.quad(layer,bronze,p(a,.84),p(b,.84),center,center)
    const u=p(t,.19,.29),v=p(t,1,.04)
    m.quad(layer,i%2?gilt:chalk,u,p(a,.56,.11),v,p(b,.56,.11))
  }
}

// The two sloping struts terminate in stone cheeks, leaving the middle
// of each bay clear. Lotus drums carry the shafts above the wet paving.
function column(m,x,top,wood,green) {
  const z=0
  m.box(x,.112,z,.758,.229,.836,stone,'stone')
  m.box(x,.256,z,.704,.085,.758,chalk,'stone')
  m.lathe(x,.296,z,[[.357,0],[.357,.061],[.297,.102],[.281,.176],
    [.347,.254],[.35,.305],[.288,.34]],stone,'stone',12)
  m.lathe(x,.639,z,[[.261,0],[.268,.148],[.23,top-1.32],[.236,top-.639]],wood,'wood',16)
  for (const [y,r,c] of [[.632,.286,bronze],[.784,.279,bronze],[3.57,.257,green],[top-.316,.264,gilt]]) {
    m.lathe(x,y,z,[[r-.026,0],[r,.016],[r,.071],[r-.026,.089]],c,'wood',12)
  }
  for(let i=0;i<12;i++) {
    const a=PI*i/6
    const petal=(d,r,h)=>[x+sin(a+d)*r,.296+h,z+cos(a+d)*r]
    m.quad(carved,chalk,petal(0,.322,.075),petal(.23,.335,.179),
      petal(0,.35,.265),petal(-.23,.335,.179))
  }
  for(const s of sides) {
    m.box(x,.166,s*.538,.51,.342,.66,stone,'stone')
    m.box(x,.375,s*.578,.492,.103,.605,chalk,'stone')
    m.box(x,.554,s*.617,.396,.296,.444,stone,'stone')
    m.lathe(x,.689,s*.659,[[.196,0],[.197,.048],[.153,.094],[0,.116]],chalk,'stone',8)
    m.beam([x,.531,s*.693],[x,2.322,s*.094],.223,.231,wood)
    m.beam([x,.776,s*.746],[x,2.204,s*.27],.076,.032,bronze,fine)
    m.box(x,1.97,s*.213,.305,.157,.248,dark)
  }
}

// A cantilevering bracket set. Interlocking cross arms cradle the purlin.
// The outer arm is backed by a sloping lever and tipped with a gilt end.
function dougong(m,x,y,z,scale,wood,green) {
  const arm=(h,reach,span,tone)=>{
    const stations=[[-1,.14,.24],[-.84,.06,.24],[-.62,.015,.207],
      [-.34,0,.185],[.34,0,.185],[.62,.015,.207],[.84,.06,.24],[1,.14,.24]]
    profile(m,x,y+h*scale,z+reach*scale,.174*scale,
      stations.map(([t,a,b])=>[t*span*scale,a*scale,b*scale]),tone)
  }
  const block=(u,v,w,a,b,c,tone,layer)=>m.box(x+u*scale,y+v*scale,z+w*scale,
    a*scale,b*scale,c*scale,tone,layer)
  block(0,.071,.063,.315,.16,.294,wood)
  block(0,.148,.068,.384,.073,.352,bronze,fine)
  arm(.166,.11,.452,green)
  block(0,.328,.298,.175,.169,.811,wood)
  for(const s of sides) {
    block(s*.323,.395,.182,.157,.144,.316,wood)
    block(s*.323,.441,.289,.181,.054,.267,gilt,fine)
  }
  arm(.419,.422,.56,green)
  m.beam([x,y+.25*scale,z+.034*scale],
    [x,y+.539*scale,z+.799*scale],.131*scale,.14*scale,wood)
  block(0,.54,.79,.155,.146,.082,bronze,fine)
  block(0,.553,.837,.089,.082,.026,gilt,fine)
  block(0,.663,.672,.302,.142,.438,wood)
  for(const s of sides) block(s*.414,.671,.445,.161,.112,.184,wood)
}

// Scroll-cut knee braces carry the heavy lintel over each opening. The
// mirrored gold bands sit on both faces and are visible from street level.
function knee(m,x,y,dir,reach,h,wood,green) {
  const curve=[[0,-1],[.22,-1],[.25,-.86],[.303,-.81],[.38,-.784],
    [.407,-.64],[.496,-.528],[.632,-.476],[.681,-.398],
    [.695,-.311],[.872,-.264],[.948,-.169],[1,-.083]]
  const shape = curve.map(([u,v])=>[u*dir*reach,v*h,.035])
  if (dir<0) shape.reverse()
  profile(m,x,y,0,.223,shape,wood)
  for(const face of sides) {
    for(let i=2;i<shape.length-2;i++){
      const pt=j=>[x+shape[j][0],y+shape[j][1]+.043,face*.121]
      m.beam(pt(i),pt(i+1),.024,.026,bronze,fine)
    }
    m.beam([x+dir*.168*reach,y-.705*h,face*.112],
      [x+dir*.684*reach,y-.095*h,face*.112],.081,.097,green)
  }
}

// A bell hung on a short chain beneath the flying corner, with a leaf clapper.
function bell(m,x,y,z) {
  m.beam([x,y,z],[x,y-.301,z],.019,.021,dark)
  m.lathe(x,y-.552,z,[[.138,0],[.141,.04],[.114,.062],[.091,.201],
    [.055,.254],[0,.261]],0xac874e,'wood',8)
  m.lathe(x,y-.628,z,[[.026,0],[.048,.032],[.017,.123]],bronze,fine,6)
  m.quad(fine,bronze,[x,y-.802,z],[x+.065,y-.684,z],[x,y-.594,z],[x-.065,y-.684,z])
}

// Officials' gates use through-posts with stone caps above the side ridges.
function finial(m,x,y,wood) {
  m.lathe(x,y,0,[[.216,-.36],[.193,.42]],wood,'wood',12)
  m.lathe(x,y,0,[[.195,.19],[.239,.216],[.225,.306],[.192,.323]],bronze,'wood',10)
  m.lathe(x,y,0,[[.194,.335],[.267,.394],[.282,.466],[.178,.536],
    [.144,.677],[0,.814]],stone,'stone',10)
  m.lathe(x,y,0,[[.27,.427],[.288,.45],[.275,.484]],chalk,carved,10)
}

// Each rafter follows the same corner lift as the hip surface in tiledRoof.
// Painted end grain caps the projected timber teeth behind the drip line.
function rafters(m,x,y,w,d,rise,rich) {
  const half=w*.5, front=d*.5
  const lift=Math.min(rich ? 1.08 : .68,front*.25,rise*.5)
  // The high purlin sits above the visible bracket ends. The rafters run
  // beneath the pitch and bear on its forward edge, even at the lifted hips.
  m.box(x,y-.135,front*.612,w-.893,.325,.368,dark)
  const n=Math.round(w/.293)
  for(let i=0;i<n;i++) {
    const u=2*(i+.5)/n-1, h=y+lift*Math.abs(u)**4.5
    const pos=x+half*u
    m.beam([pos*.967+x*.033,h-.157,front*.68],[pos,h-.285,front-.048],
      .099,.096,i%3?dark:0x703f2a,fine,true)
    m.panel(fine,pos,h-.292,front-.027,.067,.065,i%4?celadon:gilt)
  }
}

function ribbon(m,x,y,z,w,h,tone) {
  m.hanging(y,h)
  const point=(u,t)=>[x+(u-.5)*w+.063*sin(t*4.8),y-h*t-.128*t*t*Math.abs(u*2-1),
    z+.044*cos(u*9.42+t*3)+.094*t*t]
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const a=i/6,b=(i+1)/6,p=j/6,q=(j+1)/6
    m.quad('damask',tone,point(a,q),point(b,q),point(b,p),point(a,p),
      [.005+.488*a,1-q,.005+.488*b,1-p])
  }
  for(const u of [.046,.954]) {
    const [px,py,pz]=point(u,1)
    m.lathe(px,py-.18,pz,[[.036,0],[.027,.108],[.041,.15],[.014,.184]],bronze,fine,5)
  }
  m.hanging()
}

// The corner newels belong to the long elevations. The short rails
// return into them, leaving a continuous sill when viewed obliquely.
function templeLoftRail(m,half,z,y,end,red,green) {
  const n=end?2:6, pitch=2*half/n
  const length=2*half+(end ? -.104 : .104)
  m.box(0,y+.155,z,length,.08,.076,green)
  m.box(0,y+.512,z,length,.092,.104,red)
  m.box(0,y+.544,z+.053,length-.024,.023,.019,bronze,fine)
  for(let i=0;i<=n;i++) {
    const x=i*pitch-half
    if(!end || (i>0 && i<n)) {
      m.box(x,y+.291,z,.109,.582,.107,red)
      m.box(x,y+.594,z,.137,.066,.137,gilt)
    }
    if(i<n)for(const s of sides)
      m.box(x+pitch*(.5+s*.157),y+.325,z,.053,.312,.066,red)
  }
}

// 三门上有阁. The bay divisions, depth and height are a game design.
// The transverse ties carry two rows of posts from the existing gate frame.
function templeGateLoft(m,{inner,floor,eave,width,depth,rise,red,green}) {
  const wallZ=.74, posts=[-inner,-inner*.36,inner*.36,inner]
  const cutX=inner+.46, cutZ=1.04
  const deckX=cutX+.13, deckZ=cutZ+.19
  m.face(0)
  for(const x of posts)m.box(x,floor-.39,0,.286,.28,2*cutZ-.048,red)
  m.box(0,floor-.26,0,2*cutX+.044,.19,2*cutZ+.034,green)
  m.box(0,floor-.145,0,2*deckX,.172,2*deckZ,dark)
  m.box(0,floor-.042,0,2*deckX+.064,.084,2*deckZ+.064,red)

  // Close the room behind the recessed screens. Its head follows the
  // jade roof pitch and terminates inside the timber soffit.
  const hw=inner-.075, hd=wallZ-.075
  const hip=(width*.5-hw)/(depth*.5*.72)
  m.face(1)
  profile(m,0,eave,0,2*hw,[-hd,-hd*.5,0,hd*.5,hd].map(u=>{
    const t=Math.min(hip,1-2*Math.abs(u)/depth)
    return [u,floor-eave,rise*t*(.53+.47*t)-.11]
  }),dark)

  const scale=.78, seat=eave-.276-.723*scale
  const sill=floor+.61, top=seat-.16, h=top-sill
  for(let side=0;side<4;side++) {
    m.face(side)
    const end=side%2===1, half=end?wallZ:inner, z=end?inner:wallZ
    const marks=end?[-wallZ,wallZ]:posts
    const tie=2*half+(end ? -.25 : .326)
    m.box(0,seat-.08,z,tie,.19,.25,red)
    m.panel('beamPaint',0,seat-.08,z+.129,tie-.08,.126,0xffefd2,[0,0,end?1:4,1])
    m.box(0,sill-.047,z,2*half+(end ? -.18 : .23),.114,.18,red)
    for(let i=1;i<marks.length;i++) {
      const w=marks[i]-marks[i-1]-.177, x=(marks[i]+marks[i-1])*.5
      const n=end?4:i===2?8:6
      m.box(x,floor+.305,z-.039,w,.523,.104,green)
      m.box(x,floor+.304,z+.015,w-.152,.326,.043,red)
      m.panel('paper',x,sill+h*.5,z-.06,w,h,i===2?0xf0d5a5:0xe3c594,[0,.002,1,.248])
      for(let k=1;k<n;k++) {
        const middle=k*2===n
        m.box(x+w*(k/n-.5),sill+h*.5,z-.029,middle ? .084 : .047,h,.076,middle?red:dark)
      }
      for(const s of sides)m.box(x,sill+h*(.5+s*.305),z+.013,w,.047,.046,dark)
    }
    if(end) {
      dougong(m,0,seat,z,scale,red,green)
    } else for(const x of posts) {
      m.lathe(x,floor,z,[[.136,0],[.136,.115],[.113,.17],
        [.104,seat-floor-.241],[.122,seat-floor-.165],[.122,seat-floor-.137]],red,'wood',12)
      m.box(x,floor+.136,z,.269,.061,.267,bronze)
      dougong(m,x,seat,z,scale,red,green)
    }
    const span=end?2*(wallZ+.54)-.2:width-.842
    m.box(0,eave-.217,z+.54,span,.152,.2,green)
    m.box(0,eave-.211,z+.648,span-.029,.044,.04,bronze,fine)
    if(end)m.box(0,eave-.015,z+.54,span,.277,.23,dark)
    const railX=deckX-.123, railZ=deckZ-.115
    templeLoftRail(m,end?railZ:railX,end?railX:railZ,floor,end,red,green)
  }
  m.face(0)
  return [2*cutX,2*cutZ]
}

export function gateAssembly(m,materials,w,sign,hang,plaque) {
  const temple=sign==='相国寺', market=sign==='州桥夜市', court=sign==='开封府'
  const ceremonial=temple||court, through=court||sign==='御街'||sign==='汴京'
  const red=temple ? 0x973e2b : court ? 0x674038 : market ? 0x994631 : 0x86432f
  const green=temple ? 0x41645b : market ? 0x48655c : 0x385458
  const inner=w*.21, outer=w*.46, span=outer-inner, flank=(outer+inner)*.5
  const head=temple?7.485:court?7.27:market?6.64:7.078
  const lower=temple?5.166:market?4.87:5.054
  const width=w*(ceremonial ? .566 : market ? .604 : .557)
  const depth=temple?3.28:market?2.75:3.08
  const rise=temple?1.165:market ? .97 : 1.257
  // The inner edge dies into the post, leaving both ends of the plaque clear.
  const shift=market ? .213 : .169
  const wingWidth=span+1.045-2*shift
  const wingDepth=ceremonial?2.45:2.29
  const wingRise=market ? .708 : temple ? .997 : .852
  const sill=market?4.854:4.982
  const labelLimit=4.51, labelWidth=Math.min(inner*1.53,labelLimit)
  // Restrict the upper room to the full-span temple entrance. Keep the
  // smaller inscription spans and all other gate assemblies unchanged.
  const loft=temple && labelWidth===labelLimit
  const eave=loft ? head+2.64 : head
  const labelHeight=market ? .896 : 1.014
  const signY=sill+.777
  const beamTop=signY+labelHeight*.5+.174

  m.face(0)
  for(const s of sides) {
    column(m,s*inner,head-.43,red,green)
    column(m,s*outer,lower-.31,red,green)
    const x=s*flank
    m.box(x,lower-.718,0,span+.414,.417,.432,green)
    m.box(x,lower-.949,0,span+.385,.146,.383,red)
    m.box(x,lower-.436,0,span+.692,.177,.555,dark)
    m.box(x,lower-.288,0,span+.676,.176,.763,red)
    knee(m,s*inner,lower-1.002,s,span*.305,.62,red,green)
    knee(m,s*outer,lower-1.002,-s,span*.305,.62,red,green)
    knee(m,s*inner,sill-.133,-s,Math.min(1.531,inner*.48),.772,red,green)
  }
  m.box(0,sill,0,2*inner+.711,.302,.531,red)
  m.box(0,signY,0,2*inner,beamTop-sill-.016,.445,green)
  m.box(0,beamTop,0,2*inner+.578,.168,.609,red)
  m.box(0,(head+beamTop-.193)*.5,0,2*inner+.218,head-beamTop-.187,.577,dark)
  for(const side of [0,2]) {
    m.face(side)
    // Mortises and painted scroll bands, laid out in complete repeats.
    m.panel('beamPaint',0,sill,.268,inner*2+.575,.214,0xfff2dc,[0,0,5,1])
    for(const y of [sill-.146,sill+.145,beamTop+.051])
      m.box(0,y,.281,inner*2+.74,.043,.093,bronze)
    m.box(0,signY,.271,labelWidth+.388,labelHeight+.271,.188,dark)
    plaque(m,materials,sign,0,signY,.394,labelWidth,labelHeight)
    for(const s of sides) {
      m.box(0,signY+s*(labelHeight*.5+.093),.437,labelWidth+.321,.058,.149,bronze,fine)
      m.box(s*(labelWidth*.5+.111),signY,.435,.088,labelHeight+.32,.135,red)
      for(const t of sides) {
        const x=s*(labelWidth*.5+.11),y=signY+t*(labelHeight*.5+.08)
        m.box(x,y,.533,.134,.136,.063,bronze,fine)
        rosette(m,x,y,.569,.066,6)
      }
      const x=s*inner, cx=s*flank
      const gap=inner-labelWidth*.5-.21
      if(gap>.16) {
        const pad=s*(inner-gap*.5-.072)
        m.panel('beamPaint',pad,signY,.237,gap,labelHeight*.94,0xedd9b5,[0,0,1,1])
        rosette(m,pad,signY,.251,Math.min(.223,gap*.5))
      }
      m.panel('beamPaint',cx,lower-.703,.219,span-.396,.362,0xf6dfb5,[0,0,2,1])
      for(const y of [lower-.91,lower-.503]) m.box(cx,y,.226,span+.331,.05,.12,bronze)
      for(const edge of sides) {
        const end=cx+edge*(span*.5-.317)
        m.box(end,lower-.698,.254,.132,.394,.105,red)
        rosette(m,end,lower-.692,.314,.089,6)
      }
      // A pair of transverse tie beams runs through each post.
      for(const [u,y] of [[x,sill],[s*outer,lower-.713]]){
        m.box(u,y,.341,.333,.319,.454,red)
        m.box(u,y,.586,.264,.238,.066,green)
        rosette(m,u,y,.623,.103)
        m.box(u,y-.337,.183,.302,.35,.206,dark)
        m.box(u,y-.221,.218,.342,.083,.173,bronze,fine)
        rosette(m,u,y-.37,.291,.096,8)
        rosette(m,u,.566,.841,.112,8,carved)
      }
      for(const t of [-1,1]) dougong(m,cx+span*t*.367,lower-.817,.131,.742,red,green)
      const tileX=cx+s*shift
      m.box(tileX,lower-.337,.768,wingWidth-.441,.12,.146,green)
      rafters(m,tileX,lower,wingWidth,wingDepth,wingRise,false)
      const lanternX=x-s*(market ? .4 : .49)
      m.box(lanternX,sill+.163,.304,.166,.15,.283,red)
      hang(m,lanternX,sill+.166,.824,market?1.11:1.064)
      hang(m,s*(outer-.473),lower-.83,.702,market?1.14:.967)
      if(market) {
        hang(m,s*(inner+.47),lower-.866,.702,.875)
        ribbon(m,s*(outer-.133),lower-1.028,.546,.321,1.028,0xa74332)
      }
      if(temple) {
        bell(m,tileX+s*(wingWidth*.5-.165),lower-.045,wingDepth*.5-.124)
      }
    }
    // The bracket line sits above the inscription rather than covering it.
    const scale=market ? .676 : temple ? .927 : .876
    for(let k=-2;k<=2;k++) {
      const u=k*inner*.5
      dougong(m,u,head-.276-.723*scale,.213,scale,red,green)
    }
    if(!loft) {
      m.box(0,eave-.334,.868,width-.842,.126,.21,green)
      m.box(0,eave-.277,.976,width-.804,.049,.087,bronze,fine)
    }
    rafters(m,0,eave,width,depth,rise,true)
    if(temple)for(const s of sides)bell(m,s*(width*.5-.086),6.665,depth*.5-.043)
  }
  // A temple gate carries a second, skirt-like pitch. The narrower gate
  // over the market has a single low crest so it reads below the shop roofs.
  if(temple) {
    const inset=loft
      ? templeGateLoft(m,{inner,floor:head,eave,width,depth,rise,red,green})
      : [inner*2+.32,.764]
    tiledRoof(m,width+.18,depth+.17,.536,'porch',6.721,0,inset)
  }
  for(const s of sides)tiledRoof(m,wingWidth,wingDepth,wingRise,'slate',lower,s*(flank+shift))
  // The raised centre uses the existing rolled tiles above the height
  // cutoff for automatic eave caps. Its landing uses the same eave below.
  tiledRoof(m,width,depth,rise,'jade',eave,0,null,loft)
  m.face(0)
  if(through)for(const s of sides)finial(m,s*(outer-.214),lower+wingRise+.103,red)
  if(temple) {
    const y=eave+rise+.264
    m.lathe(0,y,0,[[.227,-.137],[.291,0],[.261,.11],[.16,.179],[.271,.303],
      [.166,.456],[.071,.487],[0,.727]],bronze,'stone',12)
    m.lathe(0,y+.091,0,[[.285,0],[.278,.047],[.156,.074]],gilt,carved,12)
  }
  // Walking and landing share the same centre and wing pitches as the mesh.
  return [
    {offset:0,width,depth,rise,eave,hip:.72,clearance:sill-.22},
    ...sides.map(s=>({offset:s*(flank+shift),width:wingWidth,depth:wingDepth,
      rise:wingRise,eave:lower,hip:.49,clearance:lower-1.11}))
  ]
}
