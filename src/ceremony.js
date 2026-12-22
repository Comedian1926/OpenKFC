import * as T from 'three'
import {paint,place,rng} from './craft.js'
import {meshWriter} from './architecture/mesh.js'

const {PI,sin,cos}=Math
const oak=0x6c402b, lacquer=0x9d3326, ink=0x352a23, gilt=0xc19a53
const bronze=0x5d654f, edge=0x938253, pale=0xb4aa96, grey=0x8e8c80

// The drum skin, notice papers and two loom patterns occupy a single atlas.
function textiles(c,n){
  const random=rng(415)
  c.fillStyle='#d2af77'
  c.fillRect(0,0,n,n)
  function medallion(x,y,r,trim) {
    c.save()
    c.translate(x,y)
    c.strokeStyle=trim
    c.lineWidth=r*.043
    for(const a of [.19,.86,1]){
      c.beginPath()
      c.arc(0,0,a*r,0,PI*2)
      c.stroke()
    }
    for(let i=0;i<12;i++){
      c.rotate(PI/6)
      c.beginPath()
      c.moveTo(0,-r*.19)
      c.bezierCurveTo(-r*.23,-r*.61,-r*.078,-r*.64,0,-r*.79)
      c.bezierCurveTo(r*.078,-r*.64,r*.23,-r*.61,0,-r*.19)
      c.stroke()
    }
    c.restore()
  }
  const head=c.createRadialGradient(256,256,30,256,256,256)
  head.addColorStop(0,'#bc8b59')
  head.addColorStop(.5,'#e4bd85')
  head.addColorStop(.93,'#c69154')
  head.addColorStop(1,'#60351d')
  c.fillStyle=head
  c.fillRect(0,0,512,512)
  medallion(256,256,96,'#8b4228')
  for(const r of [211,217,229]){
    c.strokeStyle='#73391e'
    c.lineWidth=3
    c.beginPath();c.arc(256,256,r,0,PI*2);c.stroke()
  }
  c.fillStyle='#34251d'
  c.fillRect(0,512,512,512)
  for(let i=0;i<3;i++){
    const x=11+i*166,y=541+random()*41
    c.fillStyle=['#edcf99','#dec398','#e7ca9a'][i]
    c.fillRect(x,y,153,399)
    c.strokeStyle='#a05b35'
    c.lineWidth=2
    c.strokeRect(x+10,y+11,133,375)
    c.fillStyle='#472e21'
    c.font='700 33px Kai, Song, serif'
    c.fillText('府封開',x+27,y+59)
    for(let j=0;j<7;j++){
      const lines=10+Math.floor(7*random())
      for(let k=0;k<lines;k++)for(let l=0;l<4;l++){
        c.fillRect(x+20+j*17+random()*5,y+77+k*16+random()*7,3+random()*6,1+random()*4)
      }
    }
    c.fillStyle='#9a341e'
    c.fillRect(x+19,y+334,37,37)
    c.strokeStyle='#db9962'
    c.strokeRect(x+23,y+338,29,29)
  }
  for(const temple of [false,true]){
    const x=temple?768:512
    c.fillStyle=temple?'#c58730':'#86281e'
    c.fillRect(x,0,256,1024)
    c.strokeStyle=temple?'#722d17':'#d8b264'
    for(const a of [14,28,35]){
      c.lineWidth=a===14?10:3
      c.strokeRect(x+a,a,256-2*a,1024-2*a)
    }
    c.fillStyle='#f5d594'
    c.font='700 151px Kai, Song, serif'
    c.textAlign='center'
    c.textBaseline='middle'
    if(!temple)Array.from('開封府').forEach((v,i)=>c.fillText(v,x+128,307+201*i))
    for(const y of temple?[152,390,631,870]:[128,892])medallion(x+128,y,temple?81:58,temple?'#762e1a':'#eaca81')
  }
  for(let i=0;i<32000;i++){
    c.fillStyle=random()>.5?'#35180917':'#fff3c01d'
    c.fillRect(random()*n,random()*n,1+random()*3,1+random()*11)
  }
}

function banner(m,temple){
  const height=temple?4.91:5.33
  m.box(0,.13,0,.743,.26,.743,grey,'stone')
  m.box(0,.327,0,.536,.157,.536,pale,'stone')
  m.lathe(0,.37,0,[[.183,0],[.165,.21],[.091,.31],[.064,height-.21]],oak)
  m.lathe(0,height+.121,0,[[.092,0],[.121,.097],[.06,.17],[0,.21]],gilt,'metal')
  m.box(0,height,.134,1.731,.072,.097,ink)
  for(const s of [-1,1]){
    m.beam([0,height+.174,0],[s*.78,height+.031,.124],.019,.017,gilt)
    m.box(s*.829,height,.136,.089,.097,.133,gilt)
    m.box(s*.645,height-.135,.13,.036,.239,.036,gilt)
  }
  m.hanging(height-.174,3.46)
  const cloth=(u,t)=>[(u-.5)*1.27+t*.196,height-.174-3.46*t+.042*sin(5*u)*t,
    .2+.086*sin(7*u+4*t)*(.24+t)+.163*sin(PI*t)]
  const uv=u=>(temple ? .752 : .502)+.246*u
  for(let i=0;i<9;i++)for(let j=0;j<10;j++){
    const a=i/9,b=(i+1)/9,t=j*.1,q=(j+1)*.1
    const p=cloth(a,q),r=cloth(b,q),s=cloth(b,t),v=cloth(a,t)
    m.quad('textile',0xffffff,p,r,s,v,[uv(a),1-q,uv(b),1-t])
    m.quad('textile',0xffffff,r,p,v,s,[uv(1-b),1-q,uv(1-a),1-t])
  }
  for(const u of [.047,.18,.82,.953]){
    const [x,y,z]=cloth(u,1)
    m.beam([x,y,z],[x+.079,y-.46,z+.039],.067,.027,u<.1||u>.9?lacquer:gilt)
  }
  m.hanging()
}

function censer(m){
  m.box(0,.092,0,1.739,.184,1.475,grey,'stone')
  m.box(0,.233,0,1.545,.106,1.329,pale,'stone')
  for(let i=0;i<3;i++){
    const a=i*2*PI/3,x=sin(a),z=cos(a)
    m.lathe(x*.525,.279,z*.525,[[.153,0],[.157,.084],[.076,.214],[.091,.373],[.165,.526]],bronze,'metal')
    m.lathe(x*.525,.38,z*.525,[[.13,0],[.134,.054]],gilt,'metal')
  }
  m.lathe(0,0,0,[[.02,.596],[.459,.64],[.674,.759],[.827,.942],[.85,1.168],
    [.776,1.32],[.745,1.472],[.893,1.507],[.893,1.594],[.739,1.625],[.687,1.528],[.691,1.411]],bronze,'metal',24)
  m.lathe(0,1.445,0,[[.7,0],[.362,.041],[0,.052]],grey,'stone',24)
  for(const [h,r] of [[.78,.709],[1.006,.838],[1.213,.838],[1.562,.899]]){
    m.lathe(0,h,0,[[r,0],[r+.018,.035],[r,.059]],edge,'metal',24)
  }
  for(let i=0;i<20;i++){
    const a=i*PI/10
    m.box(.855*sin(a),1.137,.855*cos(a),.062,.078,.068,gilt,'metal')
  }
  for(const s of [-1,1]){
    const path=[[.606,1.29],[.931,1.33],[1.023,1.641],[.969,1.91],[.809,1.982],[.749,1.808],[.841,1.741]]
    for(let i=1;i<path.length;i++){
      const p=j=>[s*path[j][0],path[j][1],0]
      m.beam(p(i-1),p(i),.127,.108,edge,'metal',true)
    }
  }
  for(let i=-4;i<=4;i++){
    const x=i*.064,h=2.19+.146*cos(9*i)
    m.beam([x*.54,1.44,0],[x,h,x*.281],.018,.018,lacquer)
    m.beam([x,h,x*.281],[x,h+.035,x*.281],.023,.022,0xffb164,'wick')
  }
}

function lamp(m){
  m.box(0,.083,0,1.01,.166,1.01,grey,'stone')
  m.lathe(0,.16,0,[[.467,0],[.452,.184],[.277,.266],[.177,.29],[.148,1.175],
    [.38,1.271],[.511,1.346],[.511,1.452],[.372,1.47]],pale,'stone',8)
  m.box(0,1.985,0,.548,.727,.548,0xf5c58b,'wick')
  for(const s of [-1,1])for(const k of [-1,1]){
    m.box(s*.316,1.987,k*.316,.117,.746,.117,grey,'stone')
    m.box(s*.102,1.987,k*.292,.033,.74,.034,bronze,'metal')
    m.box(k*.292,1.987,s*.102,.034,.74,.033,bronze,'metal')
  }
  m.box(0,2.35,0,.861,.102,.861,pale,'stone')
  m.lathe(0,2.38,0,[[.377,0],[.688,.046],[.654,.14],[.421,.23],[.167,.436],
    [.128,.54],[.176,.601],[.111,.756],[0,.858]],grey,'stone',8)
}

function frame(m){
  for(const s of [-1,1]){
    const x=s*1.098
    m.box(x,.112,0,.477,.224,.898,pale,'stone')
    m.box(x,1.402,0,.175,2.414,.196,lacquer)
    for(const dir of [-1,1])m.beam([x,.224,.375*dir],[x,.898,0],.115,.128,oak)
    for(const y of [.241,2.381])m.box(x,y,0,.233,.132,.242,gilt,'metal')
    m.box(x,2.524,0,.382,.151,.513,oak)
  }
  m.box(0,2.69,0,2.91,.181,.423,lacquer)
  m.box(0,2.812,0,3.027,.078,.529,ink)
  m.box(0,2.751,.222,2.86,.027,.041,gilt,'metal')
  for(const s of [-1,1])m.beam([s*1.27,2.79,0],[s*1.614,2.992,0],.468,.114,ink,'wood',true)
}

function drum(m){
  frame(m)
  m.box(0,1.453,0,2.295,.09,.123,edge,'metal')
  const ring=(i,z,r)=>[r*cos(i*PI/14),1.449+r*sin(i*PI/14),z]
  const profile=[[-.561,.776],[-.435,.869],[0,.956],[.435,.869],[.562,.777]]
  for(let i=0;i<28;i++){
    for(let j=0;j<4;j++){
      const p=(a,b)=>ring(a,...profile[b])
      m.quad('wood',j%3?lacquer:0x733222,p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1))
    }
    for(const s of [-1,1]){
      m.quad('metal',gilt,ring(i,s*.563,.777),ring(i+1,s*.563,.777),ring(i+1,s*.565,.714),ring(i,s*.565,.714))
      const uv=k=>[.25+.244*cos(k*PI/14),.75+.244*sin(k*PI/14)]
      const a=s>0?i:i+1,b=s>0?i+1:i
      const mid=ring(i,s*.565,0)
      m.quad('textile',0xffffff,ring(a,s*.565,.718),ring(b,s*.565,.718),mid,mid,[...uv(a),...uv(b),.25,.75,0,0])
      m.box(...ring(i,s*.548,.803),.044,.052,.062,gilt,'metal')
    }
  }
}

function notices(m){
  frame(m)
  m.box(0,1.515,0,2.105,1.808,.207,ink)
  m.panel('textile',0,1.512,.112,1.942,1.639,0xffffff,[.001,.001,.499,.499])
  for(const y of [.61,2.403])m.box(0,y,.136,2.234,.092,.12,oak)
}

export function courtyards({town,detail,market,kit,obstacle,shade}){
  const paintMap=(size,fn)=>typeof document==='undefined'?null:paint(size,fn)
  const patina=paintMap(128,c=>{
    const rand=rng(83)
    c.fillStyle='#ece6d6'
    c.fillRect(0,0,128,128)
    for(let i=0;i<2400;i++){
      c.fillStyle=i%3?'#28200f28':'#346d514a'
      c.fillRect(rand()*128,rand()*128,.56+rand()**3*8,.84+rand()**3*6)
    }
  })
  const metal=new T.MeshStandardMaterial({vertexColors:true,map:patina,bumpMap:patina,bumpScale:.002,
    roughness:.55,metalness:.32,side:T.DoubleSide})
  const wick=new T.MeshStandardMaterial({vertexColors:true,emissive:0xffb157,emissiveIntensity:.3})
  wick.userData.glow=.82
  const palette={
    metal,wick,
    stone:new T.MeshStandardMaterial({vertexColors:true,map:kit.brick.map??null,roughness:.93}),
    wood:new T.MeshStandardMaterial({vertexColors:true,map:kit.plank.map??null,roughness:.79}),
    textile:new T.MeshLambertMaterial({vertexColors:true,map:paintMap(1024,textiles)})
  }
  function ornament(x,z,name,shape,w,d,h,yaw=0){
    const m=meshWriter(palette)
    shape(m)
    place(detail,m.finish(name),x,0,z,yaw)
    obstacle(x,z,w,d,h)
    shade(x,z,w*1.94,d*2.02,detail)
  }
  for(const s of [-1,1]){
    ornament(47+s*3.58,-45.29,'三足铜炉',censer,2.05,1.731,1.96)
    ornament(47+s*5.02,-36.122,'石灯',lamp,1.12,1.12,3.18)
    ornament(47+s*6.47,-43.31,'莲纹经幡',m=>banner(m,true),.89,.82,5.18,-s*.15)
    ornament(-63+s*6.76,-52.54,'府衙仪旗',m=>banner(m,false),.89,.82,5.56,-s*.11)
  }
  ornament(-67.06,-53.46,'登闻鼓',drum,2.735,1.344,2.88,.126)
  ornament(-58.94,-53.46,'府衙告示',notices,2.735,1.151,2.88,-.126)
}
