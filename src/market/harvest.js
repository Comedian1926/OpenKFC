import * as T from 'three'
import {paint,place,rng} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {tassel} from '../architecture/shopSigns.js'
import {table} from '../architecture/shops.js'

const {PI,sin,cos}=Math
const tau=2*PI, bamboo=0xc78445, dark=0x5e3019, brass=0xd7a651

// One sheet across all the folded sectors. Irregular fruit, split brush
// strokes and a broken wash give the canopy a motif shared with the counter.
function oilPaper(c,n){
  const rand=rng(4193)
  c.translate(n/2,n/2)
  const wash=c.createRadialGradient(0,0,30,0,0,510)
  wash.addColorStop(0,'#bc7437')
  wash.addColorStop(.56,'#f6da99')
  wash.addColorStop(1,'#d7a75b')
  c.fillStyle=wash
  c.fillRect(-512,-512,n,n)
  function line(points,width,ink){
    c.beginPath()
    c.moveTo(...points[0])
    for(const p of points.slice(1))c.lineTo(...p)
    c.lineWidth=width
    c.strokeStyle=ink
    c.stroke()
  }
  for(let i=0;i<18000;i++){
    const x=rand()*n-512,y=rand()*n-512
    line([[x,y],[x+rand()*9,y+1]],rand()*2,rand()<.5?'#fff2b634':'#66350e1b')
  }
  for(const [angle,scale] of [[.11,1],[2.57,.8],[4.32,.63]]){
    c.save()
    c.rotate(angle)
    c.translate(0,504)
    c.scale(scale,scale)
    line([[-153,0],[-100,-103],[8,-165],[60,-241]],14,'#362b1bee')
    line([[3,-158],[123,-161],[197,-223]],7,'#362b1bee')
    line([[-90,-99],[-97,-206],[-146,-262]],6,'#49361fd2')
    line([[53,-227],[57,-288],[101,-327]],4,'#382e21da')
    for(const [x,y] of [[-105,-193],[97,-162],[164,-197],[69,-288],[-32,-139]]){
      for(let k=0;k<4;k++){
        c.save()
        c.translate(x,y)
        c.rotate(k*1.87+rand())
        c.fillStyle=['#294437d5','#566040c7','#3a3326d0','#987132b5'][k]
        c.beginPath()
        c.moveTo(0,0)
        c.bezierCurveTo(-2,-16,41,-31,71,-30)
        c.quadraticCurveTo(42,1,0,0)
        c.fill()
        line([[0,0],[30,-13],[65,-28]],1.5,'#daba807d')
        c.restore()
      }
      for(let j=0;j<3;j++){
        c.fillStyle=['#bb3315','#d84816b5','#eb7a258f'][j]
        c.beginPath()
        c.ellipse(x+rand()*9,y+31-j*3,35-j*4,30-j*2,.12,tau,0,true)
        c.fill()
      }
      line([[x-19,y+9],[x,y+3],[x+19,y+8]],7,'#352d1c')
      line([[x-4,y+5],[x+1,y-7]],5,'#352d1c')
    }
    c.restore()
  }
  for(const [r,w,col] of [[484,38,'#233e40'],[485,3,'#ebb76c'],[461,4,'#93331c'],[454,2,'#372a1a'],[101,10,'#7b301e']]){
    c.strokeStyle=col;c.lineWidth=w
    c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
  }
}

function parasol(m,art){
  const ribs=28, radius=1.61, hub=.19
  m.lathe(0,0,hub,[[.24,0],[.24,.07],[.19,.19],[.11,.24],[0,.24]],0x968671,'stone',10)
  m.lathe(0,.21,hub,[[.05,0],[.039,2.87]],bamboo,'wood',12)
  m.lathe(0,2.115,hub,[[.05,0],[.072,.05],[.07,.17],[.105,.21],[.04,.24]],dark,'wood',12)
  m.lathe(0,3,hub,[[.17,0],[.143,.055],[.058,.096],[.06,.16],[.03,.227],[0,.25]],dark,'wood',14)
  const point=(i,t,dy=0)=>{
    const a=tau*i/ribs
    const fold=sin(PI*(i%1))
    const r=radius*t*(1-.007*fold)
    return [r*sin(a),3.032-.34*t-.364*t*t-.028*t*fold+dy,hub+r*cos(a)]
  }
  const uv=([x,,z])=>[.5+x*.492/radius,.5+(z-hub)*.492/radius]
  for(let i=0;i<ribs;i++){
    const rings=[.033,.21,.46,.69,.88,1]
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j]
      m.beam(point(i,a,-.014),point(i,b,-.014),.019,.023,bamboo)
      for(let k=0;k<2;k++){
        const v=i+k/2
        const p=[point(v,a),point(v,b),point(v+.5,b),point(v+.5,a)]
        m.quad('oiled',k?0xfff9ef:0xefe1cd,...p,p.flatMap(uv))
      }
    }
    m.beam(point(i,1,-.012),point(i,1.025,-.012),.022,.026,dark,'detail:wood',true)
    m.beam([0,2.29,hub],point(i,.46,-.03),.014,.016,bamboo,'detail:wood')
    if(i%7===3)tassel(m,...point(i,1),.21)
  }
  // Suspend the tablet from the same two bamboo ribs as its ties.
  for(const s of [-1,1]){
    m.beam(point(-3+s,.93),[-.92+s*.126,2.29,1.34],.011,.011,dark)
  }
  m.box(-.92,1.952,1.34,.342,.694,.034,dark)
  m.panel('plaque',-.92,1.952,1.36,.31,.657,0xffffff,art.label('秋果','paper',true))
  tassel(m,-.92,1.61,1.34,.209)
}

function fruitSkin(){
  const map=paint(256,(c,n)=>{
    const rand=rng(297)
    const wash=c.createLinearGradient(0,0,0,n)
    for(const [y,col] of [[0,'#915326'],[.16,'#ffc474'],[.34,'#fff7d2'],[.55,'#ffdcad'],[.82,'#c27545'],[1,'#84442a']]){
      wash.addColorStop(y,col)
    }
    c.fillStyle=wash
    c.fillRect(0,0,n,n)
    for(let i=0;i<4900;i++){
      const r=i<26?rand()*1.63:.84
      c.fillStyle=i<26?'#43240f9b':i%2?'#fdf8ce58':'#60291042'
      c.fillRect(rand()*n,rand()*n,r,r)
    }
  })
  return new T.MeshStandardMaterial({name:'霜柿',map,vertexColors:true,roughness:.47,bumpMap:map,bumpScale:.00048})
}

function persimmon(m,x,y,z,r,rand){
  const colors=[0xe16c18,0xf47b27,0xffa52c,0xc94c14,0xe86318]
  const color=new T.Color(colors[Math.floor(rand()*colors.length)])
  const a=rand()*tau
  const geo=new T.SphereGeometry(1,20,12)
  const p=geo.attributes.position, tints=[]
  for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=p.getY(i),w=p.getZ(i)
    const lobes=cos(4*Math.atan2(w,u)+a)*(1-v*v)
    const width=1+.058*v+.05*lobes
    const h=v*(.832-.189*v**14)+.022*u
    p.setXYZ(i,u*width,h,w*width)
    const exposure=(.76+.32*v+.09*lobes)*(.96+.08*rand())
    tints.push(color.r*exposure,color.g*exposure,color.b*exposure)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  geo.computeVertexNormals()
  const fruit=place(m.group,new T.Mesh(geo,m.skin),x,y,z)
  fruit.userData.nearDetail=true
  fruit.scale.set(r,r,r*(.94+rand()*.1))
  for(let i=0;i<4;i++){
    const b=a+i*PI/2,tip=rand()*.28+.55
    const pt=(t,s,h)=>[x+r*(t*cos(b)-s*sin(b)),y+r*h,z+r*(s*cos(b)+t*sin(b))]
    for(const s of [-1,1]){
      const end=pt(tip,.03,.59+rand()*.16)
      m.quad('detail:leaf',s>0?0x83792d:0x686929,pt(0,0,.75),pt(.29,s*.22,.81),pt(.46,s*.168,.76),pt(.36,0,.87))
      m.quad('detail:leaf',0x726327,pt(.36,0,.87),pt(.46,s*.168,.76),end,end)
    }
  }
  m.beam([x,y+r*.68,z],[x+.011,y+r*.96,z-.006],.009,.01,0x4d4118,'detail:wood',true)
}

// Cast cash with square holes, mixed verdigris and worn rims.
function change(m,h){
  for(const [x,z,count] of [[.87,1.03,6],[.976,1.052,2],[.81,1.141,1],[.67,1.054,1],[.93,.947,1]]){
    for(let k=0;k<count;k++){
      const cx=x+.003*sin(5*k),y=h+.007*(k+1),a=x*15+k
      const point=(i,r,dy=0)=>[cx+r*cos(a+i*PI/8),y+dy,z+r*sin(a+i*PI/8)]
      const hole=i=>point(i,.009/Math.max(Math.abs(cos(i*PI/8)),Math.abs(sin(i*PI/8))))
      for(let i=0;i<16;i++){
        const p=point(i,.037),q=point(i+1,.037)
        m.quad('detail:glaze',k%2?0x9b793e:0x697057,point(i,.032),hole(i),hole(i+1),point(i+1,.032))
        m.quad('detail:glaze',0xc49a55,p,point(i,.032),point(i+1,.032),q)
        m.quad('detail:glaze',0x7b5733,p,q,point(i+1,.037,-.007),point(i,.037,-.007))
      }
    }
  }
}

// A steelyard on a stand. The pan hangs at the short end opposite the poise.
function scale(m,top,rand){
  const z=.893
  m.box(.615,top+.035,.64,.42,.07,.31,dark)
  m.box(.615,1.345,.58,.047,1.14,.05,dark)
  m.box(.615,1.9,.76,.05,.053,.47,bamboo)
  m.beam([.615,1.71,.58],[.615,1.9,.819],.031,.028,dark)
  const y=x=>1.606+.063*(x-.615)
  const cord=(a,b)=>m.beam(a,b,.006,.006,0x693718,'detail:wood')
  for(const x of [.574,.656])cord([.615,1.9,z],[x,y(x),z])
  m.beam([.344,y(.344),z],[1.182,y(1.182),z],.023,.023,dark,'detail:wood',true)
  for(let i=0;i<30;i++){
    const x=.708+.015*i
    m.box(x,y(x),z+.012,.004,i%5===0?.023:.011,.002,brass,'detail:glaze')
  }
  for(const x of [.44,1.06])m.box(x,y(x),z,.028,.034,.034,brass,'detail:glaze')
  cord([1.06,y(1.06),z],[1.06,1.37,z])
  m.lathe(1.06,1.247,z,[[.04,0],[.046,.02],[.033,.091],[.009,.141],[0,.141]],0x795231,'detail:glaze',10)
  for(let i=0;i<3;i++){
    const a=tau*i/3+.8
    cord([.44,y(.44),z],[.44+.158*sin(a),1.226,z+.158*cos(a)])
  }
  m.lathe(.44,1.17,z,[[.004,0],[.084,.006],[.169,.051],[.163,.061],[.08,.018],[0,.014]],brass,'detail:glaze',20)
  persimmon(m,.444,1.245,z,.08,rand)
}

export function harvest({detail,obstacle,shade,wicker,materials}){
  const map=paint(1024,oilPaper)
  const oiled=new T.MeshStandardMaterial({name:'柿枝油纸',map,side:T.DoubleSide,vertexColors:true,
    roughness:.77,emissive:0xffdb9a,emissiveMap:map,emissiveIntensity:.088})
  const group=new T.Group()
  const m={...meshWriter({...materials,oiled}),group,skin:fruitSkin()}
  const rand=rng(7854)
  const x=-5.61,z=48.58
  parasol(m,materials)
  const top=table(m,0,0,.84,2.32,.86,true)
  for(const [cx,cz,h,scale] of [[-.77,.84,top,1.72],[-.05,.84,top+.006,1.72],[.54,.8,.014,1.53]]){
    if(wicker)place(group,wicker.clone(),cx,h,cz).scale.setScalar(scale)
    m.quad('detail:contact',0xffffff,[cx-.48,h+.002,cz+.34],[cx+.48,h+.002,cz+.34],
      [cx+.48,h+.002,cz-.34],[cx-.48,h+.002,cz-.34])
    if(h<.1)continue
    const layers=cx>-.5?2:3
    for(let k=0;k<layers;k++)for(let j=0;j<3-k;j++)for(let i=0;i<4-k;i++){
      const dx=(i-1.5+k*.5)*.141, dz=(j-1+k*.5)*.137
      persimmon(m,cx+dx+rand()*.008,h+.122+.091*k,cz+dz+rand()*.008,.071+.007*rand(),rand)
    }
  }
  scale(m,top,rand)
  change(m,top+.001)
  group.add(m.finish('油纸伞'))
  group.name='五味斋旁·秋果'
  // Reserve the approach to the balance. Store spares beside the next stall.
  group.userData.stock=[['barrel',x+1.46,z+3.75],['pannier',x+1.32,z+2.91]]
  place(detail,group,x,0,z,PI/2)
  shade(x+.74,z,2.19,3.46,detail)
  shade(x+.19,z,.91,.85,detail)
  obstacle(x+.84,z,.86,2.32,1.92)
  obstacle(x+.19,z,.43,.43,3.23)
}
