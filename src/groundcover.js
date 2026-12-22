import * as T from 'three'
import { mat, place, rng } from './craft.js'
import { meshWriter } from './architecture/mesh.js'

const { sin, cos, PI, abs } = Math
const tau = PI * 2

// Called after the stall ends and shop fronts are dressed, before static baking.
// Small patches share one opaque material and follow the market cell culling.
export function groundCover({town, detail, shade}) {
  const rand = rng(96107)
  const pick = colors => colors[Math.floor(rand()*colors.length)]
  const soil = mat(0xffffff, {vertexColors:true, side:T.DoubleSide})
  soil.name = '石隙与野菊'
  soil.userData.noShadow = true
  const occupied = []
  const bounds = new T.Box3()
  function reserve(item) {
    if (!item.isGroup || item.position.y > .46 || item.position.y < -.05 ||
        item.name === '秋叶' || item.name === '石隙草') return
    bounds.setFromObject(item)
    if (bounds.min.y < .48 && bounds.max.y > .07)
      occupied.push([bounds.min.x,bounds.max.x,bounds.min.z,bounds.max.z])
  }
  for (const item of detail.children) reserve(item)
  for (const item of town.children) {
    if (['酒幌','茶幡','商幡','荷塘双鲤','五味齋·米行送货','城门外·卸担','太平坊·歇脚茶'].includes(item.name)) reserve(item)
  }
  const free = (x,z,r) => occupied.every(([l,h,a,b])=>x+r<l||x-r>h||z+r<a||z-r>b)
  const leaves = [0x767e46,0x929151,0x697244,0x858447,0x687045,0xb09b5b]
  const stone = [0x958978,0x726e62,0x766e64,0x8a8574,0x615f57]
  const moss = [0x535939,0x636443,0x797649,0x484e34]

  // Uneven rings give the pebbles a chipped shoulder and a lichen-coloured cap.
  function pebble(m,x,z,w,h,green) {
    const sides = green ? 5 : 6
    const rock = green ? pick(moss) : pick(stone)
    const top = green || rand()<.29 ? pick(moss) : rock
    const offset = rand()*tau, d = w*(.48+.42*rand())
    const rim = [], base = []
    for (let j=0;j<sides;j++) {
      const a = j*tau/sides+offset
      const r = .71+.46*rand()
      const dx = w*r*sin(a), dz = d*r*cos(a)
      const f = .54+rand()*.31
      base.push([x+dx,-.011,z+dz])
      rim.push([x+dx*f,h*(.47+.45*rand()),z+dz*f])
    }
    const cap = [x+w*.14,h,z-d*.1]
    for (let j=0;j<sides;j++) {
      const k = (j+1)%sides
      m.quad('soil',rock,base[j],base[k],rim[k],rim[j],undefined,.47+rand()*.24)
      m.quad('soil',top,rim[j],rim[k],cap,cap,undefined,.74+rand()*.25)
    }
  }
  function tuft(m,x,z,h) {
    m.hanging(([,y])=>y/h,h*.53)
    const count = 6+Math.floor(rand()*6)
    for (let j=0;j<count;j++) {
      const a = j*2.39996+rand()*.47
      const u = sin(a), v = cos(a)
      const spread = h*(.29+.72*rand()), w = .004+rand()*.009
      const height = h*(.52+rand()*.48), tint = pick(leaves)
      const at = (d,y,t)=>[x+u*d+v*t,y,z+v*d-u*t]
      const l=at(spread*.43,height*.69,-w), r=at(spread*.43,height*.69,w)
      const tip=at(spread,height-.11*spread,0)
      m.quad('soil',tint,at(.024,-.009,-w*.61),at(.024,-.009,w*.61),r,l,undefined,.49)
      m.quad('soil',tint,l,r,tip,tip)
    }
    m.hanging()
  }
  function daisies(m,x,z) {
    m.hanging(([,y])=>y/.42,.155)
    const hue = pick([0xdcb962,0xe1d4aa,0xcfa34c])
    const count = 3+Math.floor(rand()*3)
    for (let j=0;j<count;j++) {
      const a = j*2.39996, d = .058+rand()*.126
      const cx=x+sin(a)*d, cz=z+cos(a)*d, y=.244+rand()*.197
      const head = [cx,y,cz]
      const mid = [x+(cx-x)*.71,y*.57,z+(cz-z)*.63]
      m.beam([x,0,z],mid,.009,.009,0x4f6034,'soil')
      m.beam(mid,head,.006,.006,0x68773f,'soil')
      for (let k=0;k<3;k++) {
        const b=a+k*2.09, u=sin(b),v=cos(b)
        const pt=(s,t,h)=>[mid[0]+s*u+t*v,mid[1]+h,mid[2]+s*v-t*u]
        m.quad('soil',0x737f44,mid,pt(.06,-.019,.048),pt(.115,0,.057),pt(.05,.019,.04))
      }
      const size=.033+rand()*.019
      for(let k=0;k<10;k++) {
        const b=k*tau/10, u=sin(b),v=cos(b), r=size*(.79+.32*rand())
        const pt=(f,t,h)=>[cx+r*(u*f+v*t),y+r*(h+.26*f*cos(b-a)),cz+r*(v*f-u*t)]
        const tip=pt(1,0,.21+rand()*.17)
        m.quad('soil',hue,head,pt(.63,-.18,.08),tip,pt(.63,.18,.08))
        const heart=[cx,y+.014,cz]
        m.quad('soil',0xbe8538,pt(.31,-.095,.08),pt(.31,.095,.08),heart,heart)
      }
    }
    m.hanging()
  }

  const tiles = new Map()
  function pocket(x,z,size,flower=false) {
    if (abs(z)<14.65 || abs(x)<5.62 || !free(x,z,.37*size)) return
    const cx=36*Math.floor(x/36)+18,cz=36*Math.floor(z/36)+18
    const key=cx+','+cz
    if(!tiles.has(key))tiles.set(key,{cx,cz,m:meshWriter({soil})})
    const {m}=tiles.get(key)
    m.face(Math.floor(rand()*4),x-cx,z-cz)
    for(let j=0;j<3;j++) {
      const a=j*2.4, d=(.07+rand()*.17)*size
      pebble(m,sin(a)*d,cos(a)*d,(.085+.13*rand())*size,(.024+.024*rand())*size,true)
    }
    if (rand()<.82) {
      const w=(.085+.148*rand())*size
      pebble(m,-.09*size,.04*size,w,.68*w,false)
      pebble(m,-.16*size,-.09*size,w*.46,.35*w,false)
    }
    const tufts = 2+Math.floor(rand()*2)
    for(let j=0;j<tufts;j++) {
      const a=j*2.4,d=(.055+.116*rand())*size
      tuft(m,d*sin(a),d*cos(a),(.134+.231*rand())*size)
    }
    if (flower) daisies(m,.06,0)
    shade(x,z,1.25*size,1.06*size,detail)
    occupied.push([x-size*.15,x+size*.15,z-size*.15,z+size*.15])
  }

  // Follow the actual trunks so a moved willow takes its verge with it.
  for(const item of town.children) {
    if(!/^(scholar|willow|ginkgo)-/.test(item.name)) continue
    const {x,z}=item.position
    if(abs(x)>75 || abs(z)>90) continue
    const bank=abs(z)<17
    const first=rand()*tau
    for(let i=0;i<(bank?7:4);i++) {
      const a=first+i*2.4, d=(.79+.49*rand())*item.scale.x
      const u=x+d*sin(a), v=z+d*cos(a)
      if(abs(v)<14.83 || (bank && abs(v)>16.64)) continue
      pocket(u,v,.62+.46*rand(),i===1||bank&&i===4)
    }
  }
  for(const s of [-1,1]) {
    // Behind the parapet, away from the two landings and bridge ramps.
    for(const x of [-61,-55,-35,-32,-23,-19,-11,9,12,19,22,39,44,48,53,64]) {
      if(rand()<.26)continue
      for(let j=0;j<2;j++)pocket(x+j*.47,s*(14.79+.16*rand()),.43+.34*rand())
    }
    // Curb seams outside the avenue. The fruit yoke and cart stay clear.
    for(const z of [-77,-68,-56,-53,-49,-46,-43,-40,-36,-34,34,39,48,55,68]) {
      if(rand()<.29)continue
      pocket(s*(5.73+.15*rand()),z+.45*rand(),.48+.33*rand())
    }
    for (const x of [-63,-20,-32,66]) {
      const [z,w] = x===-63 ? [-55.85,11.4] : x===-20 ? [-26.36,10.84] :
        x===-32 ? [23.86,7.51] : [24.38,7.98]
      pocket(x+s*w,z,.76,true)
      pocket(x+s*(w-.52),z,.6)
    }
  }
  for(const [x,z] of [[15.61,17.57],[18.42,17.54],[23.39,17.53],[35.5,17.54],[42.38,17.56],
    [12.61,21.84],[18.63,21.8],[26.44,21.82],[32.36,21.8],[44.62,21.81],[50.61,21.81]])
    pocket(x,z,.48)
  // Gravel and hardy grasses collect at the drain, leaving cross streets clear.
  for(const s of [-1,1])for(const [z,n] of [[39.7,7],[45.2,4],[54.7,6],[59.6,5],[66.6,10],[72.4,4],[83.6,6],[91.4,9]]){
    for(let i=0;i<n;i++){
      const t=z+rand()*2-1
      pocket(s*(4.89+.09*rand()),t,.27+rand()*.42)
      if(i%2===0)pocket(s*(5.5+.42*rand()),t,.57+.34*rand(),i%4===0)
    }
  }
  // Follow the sheltered sides of the walls, with gaps at gates and stairs.
  for(const [x,z,X,Z] of [[-18.26,76.54,-18.24,78.1],[-18.23,80.98,-18.23,82.6],
      [-19.16,81.21,-19.18,89.85],[-30.76,78.8,-30.69,87],[-26.84,90.24,-19.61,90.29],
      [-23.86,78.72,-21.17,78.81],[-30,78.73,-28.21,78.7],[15.88,76.76,23.44,81.16],
      [15.32,82.27,21.21,84.89],[23.87,81.17,29.85,81.11],[-13.44,76.49,-17.6,76.46],
      [11.53,82.51,14.83,82.45]]){
    const length=Math.hypot(X-x,Z-z)
    for(let d=.1;d<length;d+=.28+rand()*.59){
      if(rand()<.18)continue
      pocket(x+(X-x)*d/length+rand()*.18-.09,z+(Z-z)*d/length+rand()*.22-.11,.46+rand()*.86,rand()<.17)
    }
  }
  for(const {cx,cz,m} of tiles.values())place(detail,m.finish('岸草'),cx,-.0025,cz)
}
