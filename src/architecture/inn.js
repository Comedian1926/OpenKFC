import {fitFanlou,innCeiling} from './fanlouRooms.js'
import * as T from 'three'

const { sin, cos, PI } = Math
const lacquer=0x753b2c, dark=0x44271f, elm=0x976245, rim=0xb5925b
const jade=0x47615c, ivory=0xe8d5b0, bronze=0x89633e, silk=0x943f32
const joinery='detail:wood', pottery='detail:stone'

// The counter screen, woven runner and ceiling flower are cut from one sheet.
function paintHall(c) {
  let seed=49
  const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  function dot(x,y,rx,ry,color,angle=0) {
    c.beginPath()
    c.ellipse(x,y,rx,ry,angle,0,PI*2)
    c.fillStyle=color
    c.fill()
  }
  function stroke(points,color,size) {
    c.strokeStyle=color
    c.lineWidth=size
    c.beginPath()
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
    c.stroke()
  }
  c.fillStyle='#bc9962'
  c.fillRect(0,0,1536,1536)
  const sky=c.createLinearGradient(0,0,0,512)
  for(const [y,color] of [[0,'#aa885f'],[.54,'#efdbb2'],[1,'#bfaa78']])sky.addColorStop(y,color)
  c.fillStyle=sky
  c.fillRect(0,0,1536,512)
  dot(1012,133,57,57,'#a64a30')
  for(let layer=0;layer<4;layer++){
    c.beginPath()
    c.moveTo(0,401)
    const phase=layer*7.13
    for(let x=0;x<=1536;x+=3){
      const t=x/1536
      const high=Math.abs(t-.56)*1.9
      const y=206+layer*57-122*high+(.51+.83*high)*(48*sin(21*t+phase)+30*sin(51*t+phase)+16*sin(132*t+phase)+rnd()*6)
      c.lineTo(x,y)
    }
    c.lineTo(1536,401)
    const mist=c.createLinearGradient(0,86+57*layer,0,402)
    mist.addColorStop(0,['#938c76','#73766b','#495e56','#273932'][layer])
    mist.addColorStop(1,'#d4be97')
    c.fillStyle=mist
    c.fill()
  }
  for(let i=0;i<680;i++){
    const x=rnd()*1536,y=400+rnd()*111
    stroke([[x,y],[x+rnd()*48,y]],i%2?'#433f2836':'#fff5d558',.7+rnd()*1.5)
  }
  // Pine-covered banks and a pavilion in silhouette.
  for(const [x,dir,n] of [[0,1,37],[1536,-1,29]]){
    for(let i=0;i<n;i++){
      const a=x+dir*i*13, y=453+21*sin(i*.17)
      dot(a,y,99,54-i*.92,'#424737')
      const h=(n-i)*(2.8+4*rnd())
      stroke([[a,y],[a+3,y-h*.64],[a+dir*13,y-h]],'#31372a',4)
      for(let j=0;j<12;j++){
        const k=rnd()-.5
        dot(a+13*dir+k*h*.41,y-h+h*(Math.abs(k)*.9+rnd()*.34),7+rnd()*29,3+rnd()*11,'#303529cc',k*.52)
      }
    }
  }
  for(let j=0;j<3;j++){
    const y=383-33*j,w=68-j*9
    c.fillStyle='#454332'
    c.fillRect(413-w*.57,y-24,w*1.14,28)
    for(let i=-2;i<=2;i++) {
      c.fillStyle='#ddb47c'
      c.fillRect(409+i*w*.195,y-16,6,11)
    }
    stroke([[413-w,y-31],[413-w*.72,y-24],[413,y-39],[413+w*.72,y-24],[413+w,y-31]],'#393529',9)
  }
  stroke([[413,284],[413,241]],'#3d392f',4)
  for(const x of [647,866]){
    const y=x===647?437:464
    stroke([[x-46,y-6],[x-24,y],[x+28,y],[x+41,y-7]],'#463622',6)
    stroke([[x-16,y],[x-15,y-15],[x+12,y-15],[x+19,y]],'#6f4e2a',7)
  }
  for(let i=0;i<10;i++){
    const x=725+rnd()*250,y=64+rnd()*81
    stroke([[x-12,y-3],[x,y+2],[x+10,y-6]],'#4f4835',2)
  }
  c.fillStyle='#923c29'
  c.fillRect(125,100,36,36)
  c.strokeStyle='#efc883'
  c.strokeRect(130,105,26,26)

  function medallion(x,y,r,tones) {
    c.save()
    c.translate(x,y)
    c.scale(r,r)
    dot(0,0,1,1,tones[1])
    for(let j=0;j<3;j++) {
      const k=1-j*.276
      dot(0,0,k*.972,k*.972,tones[0])
      for(let i=0;i<16;i++) {
        c.rotate(PI/8)
        dot(0,.815*k,.116*k,.139*k,tones[1])
        dot(0,.813*k,.097*k,.127*k,tones[2])
        dot(0,.78*k,.043*k,.081*k,tones[1])
      }
      c.rotate(PI/16)
    }
    dot(0,0,.298,.298,tones[1])
    dot(0,0,.23,.23,tones[0])
    dot(0,0,.137,.137,tones[1])
    c.restore()
  }
  const rug=['#783429','#c9975e','#34413e']
  c.fillStyle='#692a24'
  c.fillRect(0,512,512,1024)
  for(let i=0;i<5;i++){
    const p=5+i*9
    c.strokeStyle=['#b88e56','#4a2a20','#bca065','#4a2a20','#b88e56'][i]
    c.lineWidth=i===2?11:3
    c.strokeRect(p,512+p,512-2*p,1024-2*p)
  }
  for(let i=0;i<16;i++)for(let j=0;j<7;j++) {
    const x=66+j*63, y=576+i*59
    stroke([[x,y-11],[x+12,y],[x,y+11],[x-12,y],[x,y-11]],'#d89d626e',2)
  }
  for(const y of [681,1024,1367]){
    c.save()
    c.translate(256,y)
    c.scale(1,.72)
    medallion(0,0,y===1024?168:117,rug)
    c.restore()
  }
  for(let i=516;i<1535;i+=3)stroke([[0,i],[512,i]],'#140e0c37',1)
  c.fillStyle='#334945'
  c.fillRect(512,512,1024,1024)
  medallion(1024,1024,492,['#2a423f','#d7ac67','#7e3421'])
  const image=c.getImageData(0,0,1536,1536)
  for(let i=0;i<image.data.length;i+=4) {
    const grain=(rnd()+rnd()-1)*33
    for(let k=0;k<3;k++)image.data[i+k]+=grain
  }
  c.putImageData(image,0,0)
}

export function innFinish() {
  let map=null
  if(typeof document!=='undefined'){
    const sheet=document.createElement('canvas')
    sheet.width=sheet.height=1536
    paintHall(sheet.getContext('2d',{willReadFrequently:true}))
    map=new T.CanvasTexture(sheet)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
  }
  const finish=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.8})
  finish.name='樊楼·屏画与团花'
  return finish
}

function pavement(m,w,d) {
  const colors=[0xc7bca4,0xb5a78e,0xbfac96,0xb0a38c]
  m.box(0,.239,0,w-.12,.014,d-.12,0x4c4033,'stone')
  const nx=Math.ceil(w/1.18),nz=Math.ceil(d/.76)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const x=(w-.16)*(i/nx-.5),z=(d-.16)*(j/nz-.5),X=x+(w-.16)/nx-.011,Z=z+(d-.16)/nz-.011
    const shade=.96-.24*(Math.abs(2*x/w)**3+Math.abs(2*z/d)**3)
    m.quad('stone',colors[(i*41+j*23+i*j*j)%4],[x,.248,Z],[X,.248,Z],[X,.248,z],[x,.248,z],
      [i*.43,j*.4,i*.43+.42,j*.4+.38],shade)
  }
  const p=d/2-.31,q=-d/2+1.883
  m.box(0,.254,(p+q)/2,3.32,.012,p-q,0x58301e)
  m.quad('inn',0xf8e6ce,[-1.65,.266,p],[1.65,.266,p],[1.65,.266,q],[-1.65,.266,q],[.002,.002,.331,.664])
  for(let j=0;j<61;j++)m.quad(joinery,0xc6a875,[-1.59+j*.052,.25,p+.079],[-1.567+j*.052,.25,p+.071],
    [-1.567+j*.052,.263,p-.006],[-1.59+j*.052,.263,p-.006])
}

function coffer(m) {
  const oct=(i,r,y)=>[r*sin(PI*(i+.5)/4),y,r*cos(PI*(i+.5)/4)]
  for(let i=0;i<8;i++){
    m.beam(oct(i,2.49,3.33),oct(i,2.49,3.723),.161,.141,dark)
    m.beam(oct(i,2.505,3.32),oct(i,1.935,3.637),.101,.116,elm)
  }
  // A nested octagon steps up from the beams to the painted ceiling.
  for(const [r,y,b,g] of [[2.47,3.35,.141,lacquer],[2.33,3.415,.103,rim],[2.17,3.479,.164,jade],
    [2.03,3.563,.093,rim],[1.92,3.608,.129,dark]]) {
    for(let i=0;i<8;i++) {
      m.beam(oct(i,r,y),oct(i+1,r,y),b,.139,g,'wood',true)
      if(g===jade) for(let k=0;k<5;k++) {
        const angle=PI*(i+.6+k*.2)/4
        m.beam([2.23*sin(angle),3.375,2.23*cos(angle)],[1.977*sin(angle),3.524,1.977*cos(angle)],.058,.099,elm,joinery)
      }
    }
  }
  m.quad('inn',0xffefcd,[-1.98,3.704,-1.98],[1.98,3.704,-1.98],[1.98,3.704,1.98],
    [-1.98,3.704,1.98],[.335,.002,.998,.665])
  // A six-sided palace light with a rice-paper body and gilt wire stays.
  m.hanging(3.724,-1,0,0)
  m.lathe(0,3.228,0,[[.071,0],[.052,.496]],bronze)
  const h=2.716
  m.lathe(0,h,0,[[.33,0],[.437,.09],[.436,.435],[.304,.539]],ivory,'lantern',6)
  for(const y of [h+.039,h+.491])m.lathe(0,y,0,[[.327,-.046],[.46,-.019],[.467,.028],[.27,.052]],lacquer,'wood',6)
  for(let i=0;i<6;i++){
    const x=.439*sin(i*PI/3),z=.439*cos(i*PI/3)
    m.box(x,2.946,z,.032,.445,.032,rim)
    m.lathe(x,2.45,z,[[.032,0],[.012,.155],[.034,.191],[.012,.218],[.014,.285]],silk,'wood',6)
  }
  m.lathe(0,2.634,0,[[0,0],[.16,.025],[.347,.084]],bronze,'wood',8)
  m.hanging()
}

function ceiling(m,w,d,hang,upper) {
  if(upper)innCeiling(m,w-.28,d-.28,3.83,.231,dark)
  else m.box(0,3.83,0,w-.28,.231,d-.28,dark)
  const px=w*.284, span=d*.319
  for(const s of [-1,1]){
    const x=px*s
    m.box(x,3.445,0,.29,.335,d-.29,lacquer)
    for(const z of [-span,0,span]){
      m.box(x,.338,z,.537,.18,.537,0x998773,'stone')
      m.lathe(x,.426,z,[[.245,0],[.234,.056],[.181,.101],[.158,.296],[.144,2.588]],lacquer,'wood',12)
      for(const y of [.606,2.87])m.lathe(x,y,z,[[.188,0],[.194,.038],[.182,.054]],rim)
      m.box(x,3.063,z,.385,.21,.382,dark)
      for(const f of [-1,1]){
        m.box(x+.303*f,3.178,z,.402,.17,.247,jade)
        m.box(x+.433*f,3.265,z,.186,.098,.356,rim)
        m.box(x,3.241,z+.308*f,.277,.166,.353,elm)
      }
      m.box(x,3.329,z,.983,.139,.54,lacquer)
    }
    for (const dx of (upper&&s<0?[2.77,8.32,10.21]:[2.77,4.67,8.32,10.21]))m.box(s*dx,3.566,0,.14,.28,d-.36,elm)
    m.box(s*(w/4+1.16),3.398,0,w/2-2.44,.264,.277,lacquer)
    for(const z of [-span,span]) {
      m.box(s*2.722,3.323,z+.135,.205,.134,.33,dark)
      hang(m,s*2.722,3.211,z+.286,.748)
    }
  }
  for(const z of [-span,span]){
    m.box(0,3.466,z,w-.345,.292,.376,lacquer)
    for(const s of [-1,1]){
      m.face(s===1?0:2,0,z)
      m.panel('beamPaint',0,3.467,.193,w-.48,.235,0xfff3dc,[0,0,14,1])
      m.box(0,3.321,.185,w-.405,.032,.03,rim)
    }
    m.face(0)
  }
  coffer(m)
}

function wine(m,x,y,z,s,color) {
  const profile=[[.105,0],[.124,.04],[.171,.205],[.164,.257],[.09,.319],[.088,.371]]
  m.lathe(x,y,z,profile.map(([r,h])=>[r*s,h*s]),color,pottery,9)
  m.lathe(x,y+.32*s,z,[[.123*s,0],[.092*s,.071*s],[0,.079*s]],silk,joinery,9)
  m.lathe(x,y+.348*s,z,[[.117*s,0],[.114*s,.019*s]],rim,joinery,9)
}

function decanter(m,x,y,z,s,color) {
  m.lathe(x,y,z,[[.045,0],[.048,.024],[.086,.071],[.091,.122],[.059,.182],
    [.027,.223],[.024,.31],[.042,.332],[.036,.34],[.022,.34],[.018,.296]]
    .map(([r,h])=>[r*s,h*s]),color,pottery,11)
  m.lathe(x,y+.157*s,z,[[.076*s,0],[.069*s,.012*s]],bronze,pottery,11)
}

function cup(m,x,y,z,color) {
  m.lathe(x,y,z,[[.035,0],[.036,.014],[.064,.039],[.086,.082],[.076,.082],
    [.05,.038],[0,.024]],color,pottery,9)
}

function desk(m,w,d,hang){
  const z=-d/2+1.2, width=w*.51
  m.face(0,0,z)
  m.box(0,.785,0,width-.144,1.074,.928,lacquer)
  m.box(0,.333,0,width-.074,.152,1.043,dark)
  m.box(0,1.357,0,width,.113,1.091,dark)
  m.box(0,1.333,.55,width-.079,.014,.018,rim)
  const bays=10, span=(width-.235)/bays
  for(let i=0;i<bays;i++) {
    const x=(i-(bays-1)*.5)*span
    m.box(x,.836,.476,span-.063,.776,.057,elm)
    m.box(x,.838,.51,span-.172,.668,.042,dark)
    m.box(x,.838,.534,span-.235,.586,.018,i%2?jade:lacquer)
    m.panel('beamPaint',x,.83,.548,span-.304,.314,0xe6ba83,[0,0,1,1])
    m.box(x,1.064,.549,span-.39,.014,.017,rim,joinery)
    m.box(x,.608,.549,span-.39,.014,.017,rim,joinery)
  }
  // Cabinet backs are set in from the street wall. Shelves land on the
  // counter behind a clear work strip for the trays, accounts and utensils.
  const art=4.36
  m.box(0,2.368,-.829,art+.253,1.881,.124,dark)
  m.box(0,2.355,-.741,art+.105,1.664,.061,rim)
  for(let j=0;j<6;j++){
    const x=(j-2.5)*art/6
    m.box(x,2.351,-.694,art/6-.019,1.573,.056,lacquer)
    m.panel('inn',x,2.357,-.661,art/6-.048,1.493,0xfff7ea,
      [.002+j*.166,.669,.002+(j+1)*.166,.997])
  }
  m.box(0,3.227,-.548,width-.18,.116,.62,elm)
  m.panel('beamPaint',0,3.227,-.231,width-.283,.106,0xe6c488,[0,0,16,1])
  const ware=[0x584136,0x936044,0x416b6c,0x43302c]
  for(const s of [-1,1]){
    const x=s*(width/4+1.067),span=width/2-2.367
    m.box(x,2.292,-.844,span,1.743,.091,dark)
    m.panel('paper',x,2.302,-.788,span-.06,1.664,0xb89162,[0,.502,2,.748])
    for(const offset of [-.5,0,.5])m.box(x+offset*span,2.294,-.559,.078,1.763,.447,elm)
    for(let row=0;row<3;row++){
      const y=1.439+row*.568
      m.box(x,y,-.556,span+.084,.072,.517,elm)
      m.box(x,y+.007,-.29,span+.052,.015,.023,rim)
      for(let i=0;i<6;i++) {
        const k=i+row*7+(s===1?0:5)
        const px=x+(i-2.5)*span/6
        if (k%4===0) decanter(m,px,y+.036,-.52,1.33,0xbdd1b4)
        else wine(m,px,y+.036,-.521,.848+(k%3)*.147,ware[k%4])
      }
    }
    // Lanterns framing the painted landscape hang from the upper lintel.
    m.box(s*2.337,3.324,-.049,.107,.139,.546,lacquer)
    hang(m,s*2.337,3.194,.153,.976)
    const u=s*4.758
    m.box(u,1.448,.131,1.137,.067,.581,dark,joinery)
    wine(m,u-.285,1.4815,.122,1.18,ware[1])
    wine(m,u+.113,1.4815,.231,.922,ware[3])
    decanter(m,u+.375,1.4815,.099,1.162,ivory)
    // Small footed desk lamps.
    const px=s*1.689
    m.lathe(px,1.414,.214,[[.151,0],[.152,.029],[.077,.061],[.046,.236],[.172,.264]],bronze)
    m.lathe(px,1.678,.214,[[.141,0],[.166,.24],[.127,.319]],ivory,'lantern',8)
    m.lathe(px,1.994,.214,[[.181,0],[.17,.031],[.045,.069],[0,.125]],dark)
  }
  // Bound ledgers and a counting board on the reception desk.
  for(let i=0;i<3;i++) {
    const x=-.981+i*.024,y=1.414+i*.051
    m.box(x,y+.024,.091,.458,.048,.327,ivory,joinery)
    m.box(x,y+.048,.091,.47,.007,.346,i===1?lacquer:jade,joinery)
    m.box(x-.215,y+.024,.091,.039,.049,.335,bronze,joinery)
  }
  m.box(.087,1.433,.099,.671,.039,.335,dark,joinery)
  for (const s of [-1,1])m.box(.087,1.475,.099+s*.153,.671,.05,.03,elm,joinery)
  for (let i=0;i<11;i++) {
    const x=-.202+i*.058
    m.box(x,1.471,.099,.011,.011,.28,i%4===0?rim:elm,joinery)
    for(let j=0;j<5;j++)m.box(x,1.47,.001+.043*j+(i%3===0?.027:0),.035,.032,.029,
      j===4?bronze:0x80432a,joinery)
  }
  for(let j=0;j<3;j++)cup(m,.65+j*.219,1.414,.213,j===0?ivory:0x88a794)
  decanter(m,1.044,1.414,-.066,1.16,0xb7c5aa)
  m.face(0)
}

function banquet(m,x,z) {
  m.face(0,x,z)
  m.box(0,1.019,0,1.827,.095,.948,elm)
  m.box(0,.94,0,1.746,.081,.888,lacquer)
  for(const s of [-1,1]){
    m.box(0,.864,s*.386,1.51,.091,.083,dark)
    m.box(0,.959,s*.448,1.725,.022,.019,rim,joinery)
    for(const t of [-1,1]){
      m.box(.747*t,.642,s*.389,.093,.788,.088,dark)
      m.box(.747*t,.352,s*.389,.107,.082,.098,lacquer)
    }
    m.box(s*.747,.453,0,.068,.058,.777,elm)
    // Stools with aprons and mortised lower stretchers.
    for(const t of [-1,1]){
      const u=t*.485,v=s*.921
      m.box(u,.672,v,.473,.078,.429,lacquer)
      m.box(u,.718,v,.421,.019,.381,0x88553a,joinery)
      for(const k of [-1,1]){
        m.box(u+k*.167,.554,v,.061,.057,.378,dark,joinery)
        for (const l of [-1,1])m.box(u+k*.167,.451,v+l*.145,.057,.406,.056,elm,joinery)
      }
      m.box(u,.419,v+.145,.339,.043,.035,dark,joinery)
      cup(m,u,1.067,s*.307,t===s?ivory:0x79a58f)
      for (const k of [-1,1])m.box(u+.133+k*.012,1.073,s*.289,.011,.012,.248,dark,joinery)
    }
  }
  const plates=[[-.473,0,.152],[.013,.07,.189],[.496,-.05,.137]]
  for(const [u,v,r] of plates) {
    m.lathe(u,1.067,v,[[r*.53,0],[r,.04],[r*.92,.046],[r*.74,.031],[0,.021]],ivory,pottery,10)
    m.lathe(u,1.089,v,[[r*.724,.004],[r*.51,.047],[0,.069]],r>.17?0x936034:0x70824b,pottery,8)
  }
  decanter(m,-.737,1.067,.061,.92,0xa3c6aa)
  m.face(0)
}

function screen(m,x,z) {
  m.face(0,x,z)
  // A low, two-sided lattice partition divides each pair of private seats.
  m.box(0,.594,0,2.879,.564,.088,lacquer)
  m.box(0,.855,0,3.019,.086,.134,dark)
  m.box(0,2.249,0,3.078,.097,.151,dark)
  m.box(0,2.177,0,3,.037,.118,rim,joinery)
  for(let i=-2;i<=2;i++)m.box(i*.719,1.296,0,.074,2.096,.101,elm)
  m.panel('paper',0,1.529,0,2.829,1.287,0xeac891,[.001,.252,1.995,.497])
  for(const s of [-1,1]){
    m.box(s*1.362,.316,0,.152,.136,.419,dark)
    m.box(0,1.189,s*.032,2.864,.047,.053,lacquer,joinery)
    for (let j=-1;j<=1;j++){
      const a=j*.719
      m.beam([a,2.135,s*.052],[a+.358,1.743,s*.052],.042,.048,dark,joinery)
      m.beam([a+.358,1.743,s*.052],[a+.718,2.135,s*.052],.042,.048,dark,joinery)
    }
  }
  m.face(0)
}

function curtains(m,x,z,side,span) {
  m.face(side<0?1:3,x,z)
  const w=span-.337
  const tone=side>0 ? 0x96503e:0x884331
  function silkPanel(cols,rows,pt) {
    m.hanging(([x,y])=>rows===3?(3.184-.169*sin(PI*(x/w+.5))-y)/.43:
      Math.min(1,Math.abs(y-1.53)*1.13,Math.max(0,3.149-y)),rows===3?.36:.48)
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++) {
      const a=i/cols,b=(i+1)/cols,c=j/rows,d=(j+1)/rows
      m.quad('damask',tone,pt(a,d),pt(b,d),pt(b,c),pt(a,c),[a*.487+.006,1-d,b*.487+.006,1-c])
    }
    m.hanging()
  }
  m.box(0,3.168,0,w+.38,.128,.127,dark)
  silkPanel(36,3,(u,v)=>[(u-.5)*w,3.184-.169*sin(PI*u)-v*(.171+.263*Math.abs(sin(2*PI*u))),
    .052*cos(PI*18*u)+.045*v+.069])
  for(const s of [-1,1]){
    const pos=(u,v)=>{
      const width=.173+.793*(v-.657)**2*2.71
      return [s*(w*.5-.095-width*u),3.149-2.502*v-.057*v*u,.076*sin(u*PI*7)*(.42+width)+.096*sin(PI*v)]
    }
    silkPanel(16,8,pos)
    const [u,h]=pos(.5,.64)
    m.box(u,h,.103,.255,.069,.132,rim,joinery)
    m.lathe(u,h-.385,.201,[[.039,0],[.014,.196],[.031,.244],[.011,.271],[.012,.386]],rim,joinery,6)
  }
  m.face(0)
}

function innerWindows(m,s,w,d) {
  const n=Math.max(2,Math.round(d/3.12)),bay=d/n
  m.face(s<0?1:3,s*(w/2-.249),0)
  // The inner sashes share the exterior window spacing. A narrow gallery
  // remains open between the back of each screen and the sill.
  for(let i=0;i<n;i++) {
    const x=(i-(n-1)/2)*bay
    m.box(x,.656,0,bay-.125,.795,.067,elm)
    m.box(x,.652,.046,bay-.31,.525,.048,lacquer,joinery)
    m.box(x,1.061,.067,bay-.042,.122,.205,dark)
    m.box(x,2.64,.048,bay-.042,.127,.143,lacquer)
    m.panel('paper',x,1.846,.041,bay-.182,1.46,0xd4b783,
      [0,.002+(i%2)*.25,1.5,.248+(i%2)*.25])
    for(const a of [-.235,0,.235])m.box(x+a*bay,1.847,.075,.051,1.48,.068,elm,joinery)
    m.box(x,2.289,.11,bay-.118,.058,.056,dark,joinery)
    for(const a of [-1,1]) {
      const dx=x+a*(bay*.5-.101)
      m.box(dx,1.867,.055,.084,1.529,.137,dark)
      m.beam([dx,2.001,.126],[dx-.309*a,2.289,.126],.041,.045,lacquer,joinery)
    }
    if(i===1||i===n-2){
      m.panel('reed',x,2.406,.155,bay-.196,.358,0xc29d6d,[0,0,1.5,.52])
      m.box(x,2.222,.167,bay-.167,.047,.044,elm)
      for(const a of [-1,1])m.box(x+a*.738,2.4,.171,.024,.347,.032,bronze,joinery)
    }
  }
  for(let i=0;i<=n;i++){
    const x=bay*(i-n/2)+(i===0?.151:i===n?-.151:0)
    m.box(x,1.892,.03,.127,3.288,.147,lacquer)
  }
  m.box(0,2.972,.041,d-.24,.492,.094,jade)
  m.panel('beamPaint',0,2.983,.095,d-.331,.364,0xffecd6,[0,0,n*2,1])
  m.face(0)
}

export function innInterior(m,w,d,hang,upper=false) {
  m.face(0)
  pavement(m,w,d)
  ceiling(m,w,d,hang,upper)
  if(upper)fitFanlou(m)
  desk(m,w,d,hang)
  const span=d*.319
  for(const s of [-1,1]){
    const x=s*w*.343
    innerWindows(m,s,w,d)
    for(const z of [-span,0,span])screen(m,x,z)
    for(const z of [-span/2,span/2]){
      banquet(m,x,z)
      curtains(m,s*w*.28,z,s,span)
      hang(m,s*8.32,3.411,z,.985)
    }
  }
  m.face(0)
}
