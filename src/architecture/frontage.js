import {tiledRoof} from './roof.js'

const oak=0x76523b, dark=0x462f26, gilt=0xb59154, vermilion=0x88412d
const cloth=[0x8e392f,0x39565a,0x536747,0xb88955,0x455369,0x8c543c]

// Two kinds of silk cut from one atlas. The left half holds a fine patterned
// brocade and its hem, the right half holds vertical wine and tea pennants.
export function paintSilk(c) {
  c.fillStyle='#f4eadd'
  c.fillRect(0,0,512,512)
  for(let j=0;j<512;j+=3){
    c.fillStyle=j%2?'#4c392821':'#fffdf8a8'
    c.fillRect(0,j,512,1)
  }
  for(let i=0;i<256;i+=32)for(let j=0;j<460;j+=32) {
    c.save()
    c.translate(i+16,j+16)
    c.rotate(Math.PI/4)
    c.strokeStyle='#78613748'
    c.lineWidth=2
    c.strokeRect(-9,-9,18,18)
    c.strokeRect(-4,-4,8,8)
    c.restore()
  }
  for(const y of [15,25,474,491]){
    c.fillStyle='#704a28c0'
    c.fillRect(0,y,256,4)
  }
  for(let i=0;i<2;i++){
    const x=256+128*i
    c.fillStyle=i?'#314d48':'#87291e'
    c.fillRect(x+4,0,120,512)
    c.strokeStyle='#d9b576'
    c.lineWidth=2
    c.strokeRect(x+12,13,104,486)
    c.strokeRect(x+16,17,96,478)
    c.fillStyle='#fce4af'
    c.textAlign='center'
    c.textBaseline='middle'
    c.font='700 87px Song, serif'
    const chars=i?'茶坊':'酒肆'
    for(const j of [0,1])c.fillText(chars[j],x+64,184+j*131)
    for(const y of [73,432]){
      c.beginPath()
      c.arc(x+64,y,25,0,Math.PI*2)
      c.stroke()
      c.save()
      c.translate(x+64,y)
      c.rotate(Math.PI/4)
      c.strokeRect(-15,-15,30,30)
      c.restore()
    }
  }
}

// A hanging silk swag. When gathered to the sides the central opening
// stays high while long pleated tails run down the adjacent columns.
function valance(m,x,y,z,w,color,depth){
  const edge=(u,bot)=>{
    const fold=Math.cos(10*Math.PI*u)
    return [x+w*(u-.5),y-.39*Math.sin(u*Math.PI)-bot*(depth+fold*.041),z+.057*fold]
  }
  m.hanging(([a,b])=>(y-.39*Math.sin(((a-x)/w+.5)*Math.PI)-b)/depth,depth)
  for(let i=0;i<20;i++){
    const a=i/20,b=(i+1)/20
    m.quad('damask',color,edge(a,1),edge(b,1),edge(b,0),edge(a,0),[a*.495,0,b*.495,1])
  }
  m.hanging()
  for(const s of [-1,1]){
    m.lathe(x+s*w*.5,y-.25,z,[[.092,0],[.199,.134],[.096,.286],[0,.319]],gilt,'wood',7)
    for(let j=0;j<3;j++){
      const p=x+s*(w/2-j*.092)
      const h=.95+j*.255
      m.hanging(y-.11,h)
      m.quad('damask',color,[p-.09,y-h,z+.135],[p+.09,y-h-.07,z+.118],[p+.061,y-.11,z],[p-.061,y-.11,z],[0,0,.48,1])
      m.hanging()
    }
  }
}

function silkSign(m,x,y,z,tea,scale=1,street=false) {
  const w=.76*scale,h=street ? 1.102 : 2.32*scale
  m.box(x,y+.04,z,w+.32,.065,.091,dark)
  const u=tea ? .75 : .5
  m.hanging(y,h)
  const point=(t,a)=>[x+a*w+.093*t*Math.sin(4*t),y-t*h,z+.098*Math.sin(t*6)+a*.116*t]
  for(let j=0;j<7;j++){
    const t=j/7,b=(j+1)/7
    m.quad('damask',0xffffff,point(b,-.5),point(b,.5),point(t,.5),point(t,-.5),[u+.003,1-b,u+.246,1-t])
    if(street) {
      // Read the same characters when approaching from the other end of the street.
      const back=(t,a)=>{
        const p=point(t,a)
        p[2]-=.012
        return p
      }
      m.quad('damask',0xffffff,back(b,.5),back(b,-.5),back(t,-.5),back(t,.5),[u+.003,1-b,u+.246,1-t])
    }
  }
  for(const s of [-1,1]) {
    const p=point(1,s*.43)
    const fringe=street ? .145 : .253
    m.box(p[0],p[1]-fringe*.47,p[2],.05,fringe,.038,vermilion)
  }
  m.hanging()
}

function gallery(m,x,y,z,w,hang,lift=0){
  m.face(0,x,z)
  m.box(0,y+.1,-.77,w+.3,.23,1.85,dark)
  m.box(0,y+.23,-.73,w+.39,.094,1.91,oak)
  for(const h of [.36,.88,1.08])m.box(0,y+h,.135,w,.086,.089,h===.88?gilt:vermilion)
  const count=Math.ceil(w/.39)
  for(let j=0;j<=count;j++)m.box(w*(j/count-.5),y+.682,.14,.053,.795,.055,vermilion)
  for(const s of [-1,1]){
    m.box(s*w/2,y+.68,-.68,.11,.77,1.61,oak)
    m.lathe(s*w/2,y,0,[[.156,.19],[.149,3.1]],vermilion)
    m.beam([s*w*.36,y-1.13,-1.55],[s*w*.36,y+.02,-.14],.158,.25,vermilion)
    m.box(s*w/2,y+2.81,-.37,.428,.183,1.26,dark)
    m.box(s*w/2,y+2.98,-.236,.683,.187,.91,gilt)
    hang(m,s*(w*.5-.29),y+2.89,.409,1.03)
  }
  m.box(0,y+3.105,0,w+.85,.24,.45,vermilion)
  if(lift){
    m.box(0,y+3.155+lift*.5,-.22,w+.53,lift,.92,0x435952)
    m.box(0,y+3.095+lift,.23,w+.74,.089,.11,gilt)
  }
  valance(m,0,y+2.99,.059,w-.41,0xa34634,.28)
}

// An attached gallery spans the entrance. Lower pavilions project on either
// side of it, supported on braces above pedestrian head height.
export function innFront(m,w,d,hang,plaque,materials,sign) {
  const z=d/2
  for(const s of [-1,1]){
    const x=s*w*.354
    gallery(m,x,4,z+.83,w*.189,hang,.44)
    tiledRoof(m,w*.269,4.52,1.38,'porch',7.65,x,null,false,z-.41)
    m.face(0)
    m.beam([x+s*1.98,6.58,z+.8],[x+s*1.98,6.58,z+1.74],.115,.116,oak)
    silkSign(m,x+s*1.98,6.54,z+1.69,false,1.17)
  }
  gallery(m,0,8,z-.034,w*.297,hang)
  tiledRoof(m,w*.397,5.13,1.795,'porch',11.24,0,null,false,z-1.431)
  m.face(0)
  const width=w*.335
  for(const s of [-1,1]){
    const px=s*(width*.5-.55)
    m.box(px,2.91,z+.727,.249,.23,1.535,vermilion)
    m.beam([px,2.25,z],[px,2.935,z+1.17],.14,.145,dark)
    hang(m,px,2.894,z+1.734,1.384)
  }
  m.box(0,3.072,z+1.325,width-.31,.219,.227,vermilion)
  valance(m,0,3.006,z+1.392,width-1.22,0xa43728,.16)
  // The ridge sits forward of the upper gallery columns, clear of their bases.
  tiledRoof(m,width,3.12,1.04,'porch',3.383,0,null,true,z+.267)
  m.face(0)
  for(const s of [-1,1])m.box(s*.96,3.063,z+1.62,.137,.16,.53,dark)
  plaque(m,materials,sign,0,2.962,z+1.901,2.36,.71)
}

export function shopStyle(sign,seed){
  if(/茶/.test(sign))return 1
  if(/楼|酒|店/.test(sign))return 0
  if(/绸|绣/.test(sign))return 4
  return 2+Math.abs(Math.trunc(seed)+(sign.charCodeAt(0)||0))%4
}

export function counter(m,x,y,z,w,style) {
  m.box(x,y+1.8,z-.693,w,1.69,.127,dark)
  for(const s of [-1,1])m.box(x+s*(w*.5-.068),y+1.814,z-.344,.123,1.668,.699,oak)
  m.panel('paper',x,y+1.84,z-.617,w*.73,1.449,0xc6a578,[0,.503,1,.747])
  m.box(x,y+1.117,z-.107,w+.036,.153,.948,oak)
  m.box(x,y+1.745,z-.342,w-.174,.083,.479,dark)
  for(const k of [0,1]) {
    const n=Math.max(2,Math.floor(w/.51))
    for(let i=0;i<n;i++){
      const px=x+w*.81*((i+.5)/n-.5),py=y+(k?1.783:1.193),pz=z+(k?-.355:.045)
      if(style===4){
        const count=2+((i*5+k)%3)
        for(let j=0;j<count;j++){
          m.box(px,py+.046+j*.092,pz+j*.013,.388-j*.014,.092,.383,cloth[(i+k+j)%6])
        }
        m.box(px,py+.046*count,pz+.201,.057,.09*count,.032,0xbba07a)
      } else if(style>=2){
        const h=.31+(i%2)*.09
        m.box(px,py+h/2,pz,.352,h,.31,cloth[(i+k+style)%6])
        m.box(px,py+.146,pz+.16,.085,.227,.01,0xd9ba8a)
      } else {
        const h=.32+.056*((i+k)%3)
        m.lathe(px,py,pz,[[.101,0],[.156,h*.64],[.149,h*.82],[.091,h]],i%2?0x516c68:0x845032,'stone',6)
        m.box(px,py+h,pz,.191,.046,.183,style?0xb48c51:vermilion)
      }
    }
  }
}

export function canopy(m,x,z,w,style) {
  const col=cloth[style]
  m.hanging(([a,,b])=>b>z+1.18?1:.45*Math.sin(Math.PI*(b-z-.124)/1.055)*Math.cos(Math.PI*(a-x)/w),.28)
  const ends=(u,v)=>[x+(u-.5)*w,2.94-.32*v-.106*Math.sin(v*Math.PI)+.044*Math.sin(u*Math.PI*6),z+.124+v*1.055]
  for(let i=0;i<10;i++) {
    const a=i/10,b=(i+1)/10
    for(let j=0;j<3;j++){
      const p=j/3,q=(j+1)/3
      m.quad('damask',col,ends(a,q),ends(b,q),ends(b,p),ends(a,p),[a*.49,1-q,b*.49,1-p])
    }
    const l=ends(a,1),r=ends(b,1)
    const edge=(pt,k)=>[pt[0],pt[1]-.211-(k%2)*.091,pt[2]+.054]
    m.quad('damask',col,edge(l,i),edge(r,i+1),r,l,[a*.49,0,b*.49,.313])
  }
  m.hanging()
  for(const s of [-1,1])m.beam([x+s*w*.458,2.086,z],[x+s*w*.458,2.642,z+1.16],.063,.081,oak)
  m.box(x,2.609,z+1.159,w+.206,.06,.078,dark)
}

export function projectingSign(m,x,z,tea) {
  m.beam([x,3.32,z],[x,3.32,z+1.713],.076,.072,dark,'wood',true)
  m.beam([x,2.764,z],[x,3.321,z+.887],.066,.074,oak)
  m.face(1,x,z+1.331)
  silkSign(m,0,3.267,0,tea,.704,true)
  m.face(0)
}
