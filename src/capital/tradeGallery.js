import {addressKey} from './trades.js'

// Retrofit only ordinary upstairs shops. Hand-built Qingshi loggias,
// fitted shops, guard lodges and the experimental tea court keep their bays.
export const galleryTypes=[8,9,17,22]
const stoneBays=new Set([-56812,-54330,-44985])
export function openGallery(lot){
  if(!lot.trade||!lot.roof||lot.guard||lot.house||!galleryTypes.includes(lot.type))return false
  const {x,z}=lot
  if(x>=-595&&x< -445&&Math.abs(z-555)<16)return stoneBays.has(Math.round(x*100))
  const dining=['茶坊','腳店','酒肆','素茶','客店'].includes(lot.trade)
  return addressKey(Math.round(x*100)/100,Math.round(z*100)/100)%100<(dining?68:39)
}
export const porchLevel=3.84
export const galleryDepth=1.67
export const gallerySill=.91
const wood=0x804833,red=0x883624,dark=0x492c21,stone=0x8c8271
const sides=[-1,1]

// Wide shops project a full colonnade. Narrow ones have a recessed work
// terrace with solid cheeks under a single projecting tiled hood.
export function galleryParts(w,box){
  const full=w>11,a=full?w/2-.21:w*.299,level=porchLevel,v=galleryDepth
  box(-a-.09,a+.09,-v-.11,0,level,level-.19,wood)
  box(-a,a,-v-.06,-v+.06,level+1.02,level,null)
  const eave=full?6.92:6.53
  box(-w/2-.21,w/2+.21,-2.17,0,eave+.55,eave-.11,null)
  for(const s of sides){
    const u=a*s
    box(u-.085,u+.085,-v,0,level+1.02,level,null)
    box(u-.095,u+.095,-v-.096,-v+.096,eave,level,red)
    if(!full){
      box(u-.082,u+.082,-v+.09,0,eave-.12,level,0xcaad88,'lime')
      const p=s*w/2
      box(Math.min(p,u),Math.max(p,u),-1.93,0,level,level-.25,dark)
    }else{
      const p=u*.4
      box(p-.077,p+.077,-v-.09,-v+.09,eave,level,red)
    }
  }
}

export function drawGallery(m,w,d,fine){
  const full=w>11,a=full?w/2-.21:w*.299,y=porchLevel,z=galleryDepth
  const eave=full?6.92:6.53,b=w/2+.24
  m.face(0,0,d/2)
  if(!fine)galleryParts(w,(l,r,p,q,h,min,c,mat='wood')=>{
    if(c!==null)m.box((l+r)/2,(h+min)/2,-(p+q)/2,r-l,h-min,q-p,c,mat)
  })
  for(const h of [.22,.96])m.box(0,y+h,z,2*a,.106,.117,wood)
  m.box(0,eave-.13,z,2*b,.234,.226,red)
  m.box(0,y-.25,1.87,2*b,.28,.27,dark)
  const bays=full?5:3
  const tip=x=>[x,eave+.32*(x/b)**4,2.17]
  for(let i=0;i<bays;i++){
    const l=b*(2*i/bays-1),r=l+2*b/bays
    m.quad('tiles',full?0x617474:0x766d63,tip(l),tip(r),[r,eave+.51,-.02],[l,eave+.51,-.02],[0,0,(r-l)*.44,1])
    if(fine){
      m.beam(tip(l),tip(r),.139,.117,dark)
      for(let j=0;j<4;j++){
        const x=l+(r-l)*j/4
        m.beam([x,eave-.085,2.1],[x,eave+.38,0],.083,.101,dark)
      }
    }
  }
  for(const s of sides){
    const x=s*(w/2-.21)
    m.box(x,1.81,1.83,.21,3.62,.21,dark)
    if(full)for(const h of [.22,.96])m.box(s*a,y+h,z/2,.115,.115,z,wood)
    if(!fine)continue
    m.box(x,.27,1.83,.34,.54,.34,stone,'stone')
    m.beam([x,2.81,1.83],[x,3.56,.73],.15,.16,dark)
    m.beam([x,2.96,1.83],[x-s*.85,3.52,1.83],.136,.16,wood)
    m.box(x-s*.72,3.34,1.77,.043,.52,.043,dark)
    m.lathe(x-s*.72,2.59,1.77,[[.11,0],[.234,.12],[.22,.51],[.116,.63]],0xe89049,'lantern',10)
    m.box(x-s*.72,2.6,1.77,.27,.074,.27,dark)
    m.box(s*gallerySill,5.12,.09,.14,2.57,.23,red)
    m.box(s*1.14,5.02,.16,.36,2.31,.095,wood)
    m.box(s*1.14,5.38,.22,.24,1.24,.05,0xdab882,'paper')
    for(let k=1;k<=5;k++){
      if(full)m.box(s*a,y+.55,k*z/6,.068,.94,.065,red)
      else m.box(s*(a-.085),y+1.44,k*z/6,.059,2.51,.069,wood)
    }
  }
  if(fine){
    m.box(0,6.34,.09,2.87,.22,.32,dark)
    const count=full?30:16
    for(let j=1;j<count;j++){
      const x=a*(2*j/count-1)
      if(j%4===0)m.box(x,y+.55,z,.114,1.12,.123,red)
      else if(full)m.box(x,y+.59,z,.064,.73,.064,wood)
      else m.beam([x-.18,y+(j%2?.92:.26),z],[x+.18,y+(j%2?.26:.92),z],.053,.071,wood)
    }
    for(let k=0;k<9;k++)m.box(0,y+.005,.094+k*.185,2*a,.012,.179,k%2?0x905339:0x885035)
  }
  m.face(0)
}

// North-side flower and fruit shop in Qingshi market. Enter through the
// central aisle, climb the two flights and walk out above the road.
export function fruitGalleryWalk(){
  const x=-543.29936,z=546.38378
  const points=[[0,-8.61,0,0,.28],[0,-2.51,0,.6,.17],[0,2.43,3.68,2.43,.18],
    [3.68,2.43,3.68,3.92,.18],[3.68,3.92,0,3.92,.21],[0,3.92,0,-4,.07],
    [0,.56,0,-9,.05],[0,-.83,2,-8,-.19,0,.56],
    [3.85,-.83,15,-7,-.19,0,1.32],[-3.85,-.83,-24,-11,-.12,0,1.15],
    [0,-.83,0,2,.04],[0,3.92,3.68,3.92,-.24],[3.68,3.92,3.68,2.43,-.13],
    [3.68,2.43,0,2.43,-.27],[0,2.43,0,-9,.07],[0,-4,0,-12,.11],
    [0,-8.61,0,0,.41,0,.82]]
  return points.map(([u,q,a,b,...view])=>[x+u,z-q,x+a,z-b,...view])
}
