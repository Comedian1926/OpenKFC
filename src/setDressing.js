import * as T from 'three'
import { meshWriter } from './architecture/mesh.js'
import { mat, paint, place, rng, shadeTexture } from './craft.js'
import { quaySacks } from './market/quaySacks.js'
import { bridges } from './layout.js'

const { cos, sin, PI, abs } = Math
const timber = 0x815432, plank = 0xb37c47, straw = 0xc89c5b
const iron = 0x443a31, cord = 0xb38b58, twine = 0x816038

function materials() {
  const texture = draw => typeof document === 'undefined' ? null : paint(256,draw)
  const wood = mat(0xffffff, { vertexColors:true, map:texture((c,n) => {
    const rnd = rng(21522)
    c.fillStyle = '#efe7d8'
    c.fillRect(0,0,n,n)
    for (let j=0; j<2150; j++) {
      c.fillStyle = j%3 ? '#ffffff29' : '#39201025'
      c.fillRect(rnd()*n,rnd()*n,2+66*rnd(),0.5+1.8*rnd())
    }
  }) })
  const cloth = mat(0xffffff, { vertexColors:true, side:T.DoubleSide, map:texture((c,n) => {
    const rnd = rng(220)
    c.fillStyle = '#943622'
    c.fillRect(0,0,n,n)
    for (let i=0; i<2200; i++) {
      c.fillStyle = i%2 ? '#f5e4bb1e' : '#44261d35'
      c.fillRect(rnd()*n,rnd()*n,1,rnd()*24)
    }
    c.strokeStyle = '#eeca81'
    for (const i of [7,18]) {
      c.lineWidth = i===7 ? 6 : 2
      c.strokeRect(i,i,n-2*i,n-2*i)
    }
    // A pierced coin within a flower, in the style of a shop seal.
    c.translate(128,115)
    c.scale(1,0.65)
    c.lineWidth = 6
    for (const r of [42,51,88]) {
      c.beginPath()
      c.arc(0,0,r,0,PI*2)
      c.stroke()
    }
    c.strokeRect(-18,-18,36,36)
    for (let i=0; i<12; i++) {
      c.rotate(PI/6)
      c.beginPath()
      c.ellipse(0,69,12,17,0,0,2*PI)
      c.stroke()
    }
  }) })
  const ground = mat(0xffffff,{ vertexColors:true, side:T.DoubleSide })
  ground.userData.noShadow = true
  return { wood, cloth, ground }
}

// Short framed freight cases bound with hemp, with diagonal boards on the ends.
function caseAt(m,x,y,z,w,h,d) {
  for (let i=0; i<5; i++) {
    m.box(x,y+h*(i+0.5)/5,z,w,h*0.194,d,i%2 ? 0x91623b : 0xa67345)
  }
  for (const s of [-1,1]) {
    const face = z+s*(d/2+0.025)
    for (const f of [-1,1]) {
      m.box(x+f*(w/2-0.036),y+h/2,face,0.071,h,0.059,timber)
      m.box(x,y+h/2+f*(h/2-0.034),face,w-0.144,0.068,0.052,plank)
    }
    m.beam([x-w/2+0.08,y+0.078,face],[x+w/2-0.08,y+h-0.078,face],0.048,0.072,timber)
    const u=x+s*w*0.258
    for (const f of [-1,1]) {
      m.box(u,y+h/2,z+f*(d/2+0.06),0.038,h,0.029,cord)
      m.box(u,y+h/2+f*(h/2-0.008),z,0.038,0.023,d+0.136,cord)
    }
  }
}

function barrel(m,x,z) {
  m.lathe(x,0,z,[[0.289,0],[0.324,0.16],[0.353,0.42],[0.321,0.716],
    [0.308,0.834],[0.282,0.834],[0.282,0.805],[0,0.805]],0xa36a3a,'wood',14)
  for (const [r,h] of [[0.313,0.061],[0.352,0.275],[0.345,0.561],[0.324,0.745]]) {
    m.lathe(x,0,z,[[r,h],[r+0.006,h+0.049],[r,h+0.058]],iron,'wood',14)
  }
  for (let i=0;i<14;i++) {
    const a=PI*i/7
    const p=(r,h)=>[x+r*sin(a),h,z+r*cos(a)]
    m.beam(p(0.292,0),p(0.355,0.42),0.012,0.01,timber)
    m.beam(p(0.355,0.42),p(0.311,0.831),0.012,0.01,timber)
  }
  for (const i of [-1,0,1]) m.box(x,0.806,z+i*0.135,i ? 0.486 : 0.56,0.006,0.009,timber)
  m.box(x-0.11,0.816,z,0.052,0.018,0.497,plank)
}

function cistern(m) {
  // Turn the foot, belly, double ridge and rolled lip as a single wall.
  // The inside slopes back out to meet the water below the shoulder.
  const profile=[
    [.253,0,.46],[.275,.011,.74],[.277,.042,1],[.266,.048,.59],[.289,.076,1.07],
    [.324,.143,.86],[.391,.31,.97],[.422,.46,1.12],[.43,.565,1.05],
    [.426,.626,1.18],[.419,.651,.75],[.423,.659,1.35],[.42,.669,.72],
    [.416,.685,.86],[.418,.693,1.32],[.412,.703,.92],[.389,.752,1.2],
    [.354,.789,1.1],[.348,.812,.65],[.37,.819,.86],[.38,.835,.93],
    [.378,.852,1.04],[.366,.867,1.18],[.342,.869,1.09],[.328,.856,.71],
    [.325,.832,.57],[.317,.796,.52],[.35,.749,.63],[.379,.69,.36]]
  const clay=new T.Color(0x956041),lip=new T.Color(0x664834),tint=new T.Color()
  m.lathe(0,0,0,profile.map(([r,h])=>[r,h]),0x527675,'glaze',28,(i,a,c)=>{
    const flow=sin(9*a+.28*i)+.57*cos(13*a-.079*i)
    const foot=i<=3?1:i===4?.54+.22*flow:i===5?.12+.073*flow:0
    const rim=i>=19&&i<=24
    return tint.copy(c).lerp(rim?lip:clay,rim?.67+.18*flow:foot)
      .multiplyScalar(profile[i][2]*(1+.076*flow+.052*sin(7*a+.4*i)))
  })
  // The narrow meniscus touches the inner wall. Use independent rings
  // so the water stays level and does not inherit the lip normals.
  m.lathe(0,0,0,[[.378,.706],[.362,.7],[.334,.699],[0,.699]],
    0x263e42,'glaze',28,(i,a,c)=>tint.copy(c).multiplyScalar([.56,1.34,.91,1.02][i]))
  // Rest the bamboo dipper across both sides of the rim.
  m.beam([-.247,.887,-.299],[.288,.894,.31],.038,.033,plank,'wood',true)
  m.lathe(-.139,.809,-.174,[[.042,0],[.082,.017],[.101,.074],[.104,.097],
    [.088,.099],[.082,.071],[.066,.029],[0,.022]],straw,'wood',15)
  for(const t of [.678,.709,.74]){
    const x=-.247+.535*t,z=-.299+.609*t
    m.beam([x-.018,.892,z+.016],[x+.018,.892,z-.016],.009,.042,twine,'wood',true)
  }
}

function basket(m) {
  m.lathe(0,0,0,[[0.228,0],[0.298,0.24],[0.305,0.365],[0.277,0.37],[0.269,0.27]],0xbf8c47,'wood',12)
  for (let j=0; j<7; j++) {
    const y=j*0.054+0.02, r=Math.min(0.31,0.239+y*0.292)
    m.lathe(0,0,0,[[r,y],[r+0.006,y+0.017]],j===6 ? twine : straw,'wood',12)
  }
  for (let j=0; j<12; j++) {
    const a=PI*j/6
    m.beam([0.229*sin(a),0,0.229*cos(a)],[0.319*sin(a),0.365,0.319*cos(a)],0.022,0.018,twine)
  }
  m.lathe(0,0,0,[[0.282,0.327],[0.19,0.406],[0,0.463]],0xe1c189,'wood',12)
}

// A lashing on a square dock post and a flat rope coil beside it.
function lashings(m) {
  for (let i=0;i<4;i++) {
    const y=0.089+i*0.046
    for(const s of [-1,1]) {
      m.box(0,y,s*0.135,0.303,0.042,0.039,i%2? cord : straw)
      m.box(s*0.136,y,0,0.038,0.042,0.268,i%2? cord : straw)
    }
  }
  let last=[0,0.118,0.14]
  for (let i=0; i<=60; i++) {
    const a=i*PI/7, r=0.306-i*0.00365
    const point=[sin(a)*r,0.023,0.643-cos(a)*r]
    m.beam(last,point,0.047,0.04,i%2 ? cord : straw)
    last=point
  }
}

function banner(m) {
  m.box(0,2.798,0.877,0.08,0.08,1.89,timber)
  m.beam([0,2.171,0],[0,2.798,0.64],0.071,0.066,timber)
  m.box(0,2.798,1.798,0.105,0.122,0.098,straw)
  m.hanging(2.707,1.605)
  const point=(u,v)=>[0.122*sin(8*u+3*v)*v+0.097*v,2.707-v*(1.605+0.164*cos(PI*2*u)),
    0.615+u*1.084+0.084*v*v]
  for (let j=0;j<7;j++) for (let i=0;i<10;i++) {
    const u=i/10,r=(i+1)/10,v=j/7,b=(j+1)/7
    m.quad('cloth',0xfff0d7, point(u,v),point(r,v),point(r,b),point(u,b),[u,1-v,r,1-b])
  }
  for(const u of [0.04,0.5,0.96]) {
    const z=point(u,0)[2]
    m.box(0,2.768,z,0.025,0.151,0.052,cord)
    const [x,y,d]=point(u,1)
    m.lathe(x,y-0.206,d,[[0.035,0],[0.012,0.137],[0.031,0.162],[0,0.214]],0xcf8c42,'wood',6)
  }
  m.hanging()
}

function clutter(m,rnd) {
  const leaf=[0xbc8233,0xa06932,0x918345,0xd7a747,0x906032,0x8a5e35,0xc5a45a]
  for (let i=0; i<24; i++) {
    const x=(rnd()-rnd())*1.62, z=(rnd()-rnd())*0.91
    const a=rnd()*2*PI, l=0.038+rnd()*0.071
    const pt=(u,h,v)=>[x+l*(cos(a)*u+sin(a)*v),h,z+l*(sin(a)*u-cos(a)*v)]
    const c=leaf[Math.floor(leaf.length*rnd())], y=0.002+rnd()*0.005
    for (const s of [-1,1]) {
      m.quad('ground',c,pt(-1,y,0),pt(-0.13,y+0.026,s*0.41),pt(1,y+0.008,0),pt(0,y+0.003,0),undefined,s===1?1:0.72)
    }
  }
  for (let i=0;i<6;i++) {
    const x=(rnd()-rnd())*1.28,z=(rnd()-rnd())*0.6,r=0.023+rnd()*0.061
    m.lathe(x,0,z,[[r,0],[r*0.61,r*0.41],[0,r*0.52]],i%2?0x8e7f67:0x635949,'ground',4)
  }
}

function grass(m,rnd) {
  for(let i=0;i<53;i++) {
    const x=(rnd()-rnd())*0.71,z=(rnd()-rnd())*0.177
    const dx=rnd()*0.198-0.093, dz=rnd()*0.102-0.051,h=0.062+rnd()*0.211
    const tip=[x+dx,h,z+dz]
    m.quad('ground',[0x737039,0x998349,0xb7a460,0x666336][i%4],[x-0.012,-0.008,z],[x+0.012,-0.008,z+0.014],tip,tip)
  }
}

export function dress(town,detail,structures,obstacle,reserved=[],glaze) {
  const palette=materials(), rnd=rng(7853)
  palette.glaze=glaze??new T.MeshStandardMaterial({vertexColors:true,roughness:.31})
  const model=(name,build)=>{
    const m=meshWriter(palette)
    build(m)
    return m.finish(name)
  }
  const cases=model('货栈',m=>{
    caseAt(m,0,0,0,1.18,0.754,0.828)
    caseAt(m,-0.116,0.755,-0.018,0.811,0.614,0.626)
  })
  const bale=quaySacks()
  const barrelModel=model('木桶',m=>barrel(m,0,0))
  const jar=model('水缸',cistern)
  const pannier=model('米筐',basket)
  const flag=model('商幡',banner)
  const grassTuft=model('石隙草',m=>grass(m,rnd))
  const sweep=model('秋叶',m=>clutter(m,rnd))
  const rope=model('系缆',m=>{
    lashings(m)
    for(let j=0;j<12;j++) {
      const pt=i=>[i/6,0.215-0.176*sin(PI*i/12),0.041]
      m.beam(pt(j),pt(j+1),0.033,0.033,cord)
    }
  })
  const coil=model('盘绳',lashings)
  const shadowMat=new T.MeshBasicMaterial({
    transparent:true,opacity:0.53,depthWrite:false,
    map:typeof document==='undefined'?null:shadeTexture(),
  })
  const patch=new T.PlaneGeometry(1,1).rotateX(-PI/2)
  const positions=structures.filter(b=>b.kind==='landmark').map(b=>[b.x,b.z,b.w/2,b.d/2])
  positions.push(...reserved)
  const stalls=[],stock=[]
  // The incoming detail group contains stalls, carts, shop signs and lamp strings.
  for (const item of detail.children) {
    if(item.position.y>0.25) continue
    const bounds=new T.Box3().setFromObject(item)
    const size=bounds.getSize(new T.Vector3())
    const center=bounds.getCenter(new T.Vector3())
    positions.push([center.x,center.z,size.x/2,size.z/2])
    if(item.userData.stock)stock.push(...item.userData.stock)
    else if (abs(Math.max(size.x,size.z)-3.39)<0.09 && Math.min(size.x,size.z)>2)
      stalls.push({x:item.position.x,z:item.position.z,side:size.z>size.x})
  }
  for (const o of town.children) {
    if (o.isGroup && /^(willow|scholar|ginkgo)-/.test(o.name))
      positions.push([o.position.x,o.position.z,0.64,0.64])
  }
  for (const x of [8,20,32,45,56]) positions.push([x,15.64,0.21,0.21],[x+1.3,24.41,0.21,0.21])
  for (const z of [-88,-41,28,72]) for(const s of [-1,1])positions.push([6.7*s,z,0.33,0.78])
  positions.push([59,19.2,1.16,5.36])
  const clear=(x,z,u,v)=>positions.every(([a,b,w,d])=>abs(x-a)>u+w+0.053 || abs(z-b)>v+d+0.053)
  const radius=new Map([[cases,0.63],[barrelModel,0.36],[bale,0.59],[pannier,0.325],[jar,0.431]])
  function cargo(obj,x,z,angle=0,scale=1,y=-0.003) {
    const size=radius.get(obj)*scale
    const onDock=y< -0.01
    // Clear the aisle facing the ink shop. Keep all random draws in order.
    if(!onDock&&x===31&&z< -15&&z> -16.2){
      x=clear(28.96,z,size,size)?28.96:33.05
    }
    if (!onDock && !clear(x,z,size,size)) return false
    if (!onDock) positions.push([x,z,size,size])
    const parcel=place(detail,obj.clone(),x,y,z,angle)
    parcel.scale.setScalar(scale)
    if(x>23&&x<37&&z< -11&&z> -17){
      const bounds=new T.Box3().setFromObject(parcel,true)
      const centre=bounds.getCenter(new T.Vector3()),extent=bounds.getSize(new T.Vector3())
      obstacle(centre.x,centre.z,extent.x,extent.z,bounds.max.y,bounds.min.y)
    }
    const shade=place(detail,new T.Mesh(patch,shadowMat),x,y+0.009,z,angle)
    shade.scale.set(3.89*size,1,(obj===bale ? 2.55 : 3.55)*size)
    return true
  }

  // The four landing stages have a clear central loading lane, with rope only
  // between the paired outer posts. The planks are 7 cm below street level.
  for (const side of [-1,1]) for(const p of [-45,30]) {
    const angle=side>0 ? 0 : PI
    const dock=(obj,u,d,a=0,k=1)=>cargo(obj,p+u*side,d*side,a+angle,k,-0.07)
    for(const u of [-4,2]) {
      place(detail,rope.clone(),p+u*side,-0.07,side*11.14,angle)
      place(detail,coil.clone(),p+(u+2)*side,-0.07,side*11.14,angle)
    }
    if(p===30&&side===-1)for(let i=-3;i<=3;i++)
      obstacle(p+2*i,-11.14,.28,.28,.35,-1.9)
    const rich=p*side<0
    dock(cases,-4.33,13.11,0.105)
    dock(cases,-2.94,13.27,-0.075,0.82)
    dock(barrelModel,-5.437,12.61)
    dock(bale,-5.14,11.697,0.1)
    dock(pannier,-2.948,12.19,0.15)
    dock(rich ? cases : bale,3.369,13.134,-0.18,1.1)
    dock(barrelModel,4.599,13.314,-0.5,1.06)
    dock(barrelModel,5.172,12.466,0.52)
    dock(rich ? bale : cases,4.987,11.609,-0.046,0.82)
    dock(barrelModel,2.28,13.522)
    dock(pannier,2.736,12.151)
  }

  for (const s of [-1,1]) {
    for (const [i,x] of [-89,-64,-51,-42,-34,-25,-18,-9,9,15,24,31,36,41,49,65,74].entries()) {
      const z=s*(15.69+0.39*rnd())
      if (cargo(i%3===0 ? jar : cases,x,z,rnd()*0.31-0.155,0.86+0.17*rnd())) {
        cargo(i%2 ? barrelModel : bale,x+1.27,z+s*0.29,-0.145)
        if (i%3) cargo(pannier,x-0.915,z+s*0.55,0.211)
      }
    }
  }

  // An umbrella can be as wide as a booth but has a different walk-up side.
  for(const [type,x,z] of stock){
    const barrel=type==='barrel'
    const obj=barrel?barrelModel:pannier,scale=barrel?.883:.857
    const d=radius.get(obj)*scale*2
    if(cargo(obj,x,z,.18,scale))obstacle(x,z,d,d,barrel?.735:.392)
  }

  // Merchandise stays tight to stall ends, perpendicular to the walking lanes.
  for(const [i,{x,z,side}] of stalls.entries()) {
    const obj=[bale,jar,pannier,barrelModel][i%4]
    const a=side ? -Math.sign(x)*PI/2 : (z<0 || z<18 ? 0 : PI)
    for (const s of [i%2 ? 1 : -1, i%2 ? -1 : 1]) {
      const offset=2.321*s
      const px=x+(side?0:offset),pz=z+(side?offset:0)
      if(cargo(obj,px,pz,a+0.14*rnd(),0.883)) {
        if(i%3) cargo(pannier,px+sin(a)*0.817,pz+cos(a)*0.817,a,0.857)
        break
      }
    }
  }

  let shopNo=0
  for(const b of structures) {
    if (!b.sign || !['shop','inn','hall'].includes(b.kind)) continue
    if(b.south){shopNo++;continue}
    const axial=abs(b.x)<16 && abs(b.z)>36
    if (!axial && abs(b.z)>38) continue
    const a=axial ? -Math.sign(b.x)*PI/2 : b.z>0 ? PI : 0
    const w=axial? b.d:b.w, d=axial?b.w:b.d
    const front=(x,z)=>[b.x+x*cos(a)+(d/2+z)*sin(a),b.z-x*sin(a)+(d/2+z)*cos(a)]
    const sides=b.kind==='shop'?[shopNo%2 ? -1 : 1]:[-1,1]
    for (const s of sides) {
      const [px,pz]=front(s*w/2,0)
      const [cx,cz]=front(s*w/2,0.96)
      if((b.kind!=='shop' || shopNo%3!==1) && clear(cx,cz,axial?0.95:0.21,axial?0.21:0.95))
        place(town,flag.clone(),px,0,pz,a)
      const [x,z]=front(s*(w/2-0.673),1.113)
      const [x2,z2]=front(s*(w/2-1.491),1.202)
      if(cargo(shopNo%3===1 ? barrelModel : jar,x,z,a,1.046)) cargo(pannier,x2,z2,a,0.839)
    }
    shopNo++
  }

  // Broken drifts against the curb, with sparse small leaves crossing streets.
  for(const s of [-1,1]) {
    for (let i=0;i<67;i++) {
      const x=rnd()*170-85
      const z= i%4===0 ? 19.4+rnd()*0.94 : i%2 ? 16.21+rnd()*1.49 : 21.54+rnd()*2.52
      if (bridges.some(b=>abs(x-b.x)<b.width/2+1.87)) continue
      const scale=0.68+rnd()*0.67
      place(detail,sweep.clone(),x,0,z*s,rnd()*1.07-0.531).scale.setScalar(scale)
      if(i%2===1) place(detail,grassTuft.clone(),x,0,14.671*s).scale.setScalar(0.67+rnd()*0.79)
    }
    for(let i=0;i<35;i++) {
      const z=s*(23+rnd()*70), side=i%2 ? 1 : -1
      const x=side*(i%5===0 ? rnd()*2.18 : 3.61+rnd()*0.44)
      place(detail,sweep.clone(),x,0,z,PI/2+rnd()*0.38).scale.setScalar(0.48+rnd()*0.47)
      if (i%3) place(detail,grassTuft.clone(),side*5.49,0,z,PI/2).scale.setScalar(0.741)
    }
  }
}
