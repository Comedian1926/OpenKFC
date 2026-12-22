import {datum} from './relief.js'
import {marketZ} from './stoneMarketPlan.js'
import {shopVolumes} from './lintels.js'

const oak=0x73432d,black=0x432d26,elm=0x926348,stone=0x99948b,slate=0x626566

// All distances are local to the eaves with +Z facing the street. The
// octagonal plinth spreads the load without a sharp corner on the footpath.
function pier(m,u,y,v,h){
  m.lathe(u,y,v,[[.218,-.07],[.218,.115],[.184,.159],[.176,.32],[.136,.378]],stone,'stone',8)
  m.lathe(u,y,v,[[.135,.32],[.114,h]],oak,'wood',12)
  for(const [level,w,d] of [[h-.26,.31,.34],[h-.135,.54,.46],[h,.78,.62]])
    m.box(u,y+level,v,w,.136,d,level===h?black:elm)
}

export function innSupports(m,lot,block,w,z,depth,floor,y){
  const h=floor-y-.42
  m.box(0,y+h+.052,-.13,w*2+.4,.24,.28,black)
  for(const u of [-w,w]){
    pier(m,u,y,-.13,h)
    block(lot.x+u,z-.13,.18,.18,h+.25,0,y)
    m.beam([u,y+h-.78,-.13],[u-Math.sign(u)*.92,y+h,-.13],.143,.162,oak)
    m.beam([u,y+h-.73,-.17],[u,y+h+.04,-1.28],.158,.162,elm)
  }
  // Return the upper walk to the actual lower roof, closing the gap
  // visible when approaching from the side. A recessed screen behind
  // the open bays catches the cast shadow of the upper beam.
  m.box(0,floor-.079,-depth-.4,2*w,.155,.82,oak)
  for(let i=0;i<3;i++){
    const span=2*w/3,x=(i-1)*span,v=-depth+.03
    m.box(x,floor+.98,v,span,2.06,.1,black)
    for(const s of [-1,1]){
      const a=x+s*span*.25
      m.panel('paper',a,floor+1.24,v+.062,span*.44,1.17,0x998971,[0,0,1,1])
      for(let k=-2;k<=2;k++)m.box(a+k*span*.087,floor+1.24,v+.092,.044,1.21,.04,oak)
      for(const t of [.66,1.53,1.84])m.box(a,floor+t,v+.09,span*.46,.052,.066,elm)
    }
    m.box(x-span/2,floor+1.29,v,.14,2.62,.19,black)
  }
  block(lot.x,z-depth-.4,w,.41,floor-y,floor-y-.16,y)
  block(lot.x,z-depth,w,.08,floor-y+2.1,floor-y,y)
}

// A lean-to tiled roof follows the tea room's full lower wall. Use the
// same curved section for the drip, dark soffit and tile rolls.
export function teaArcade(m,lot,block){
  const {x}=lot,y=datum(x,lot.z),z=marketZ+4.56
  const half=4.87,run=3.47
  m.face(2,x,z)
  const roof=(u,t,dy=0)=>[u,y+3.67+.62*t*(.57+.43*t)+.32*(u/half)**6*(1-t)**2+dy,-run*t]
  const n=44
  for(let j=0;j<n;j++){
    const l=half*(2*j/n-1),r=half*(2*(j+1)/n-1)
    for(let k=0;k<4;k++){
      const a=k/4,b=(k+1)/4
      m.quad('tiles',slate,roof(l,a),roof(r,a),roof(r,b),roof(l,b),[j/8,a*1.9,(j+1)/8,b*1.9])
      m.quad('wood',black,roof(l,a,-.105),roof(l,b,-.105),roof(r,b,-.105),roof(r,a,-.105))
      m.beam(roof(l,a,.009),roof(l,b,.009),.06,.062,slate,'stone')
      if(j%2===0)m.beam(roof(l,a,-.14),roof(l,b,-.14),.087,.116,oak)
      if(j===0||j===n-1){
        const u=j===0?l:r
        m.beam(roof(u,a,-.052),roof(u,b,-.052),.129,.239,black,'wood',true)
      }
    }
    m.beam(roof(l,0,-.067),roof(r,0,-.067),.134,.152,black)
    m.beam(roof(l,0,.007),roof(r,0,.007),.159,.068,slate,'stone')
  }
  // Stepped collision bands approximate the curve and leave the walkway open.
  for(let k=0;k<4;k++){
    const top=roof(0,(k+1)/4)[1]-y
    block(x,z+run*(k+.5)/4,half,run/8,top,top-.41,y)
  }
  m.box(0,y+3.32,-.698,9.23,.212,.251,black)
  for(const u of [-4.22,-1.23,.72,4.56]){
    pier(m,u,y,-.698,3.21)
    block(x-u,z+.698,.178,.18,3.44,0,y)
    m.beam([u,y+2.87,-.7],[u,y+3.52,-.079],.126,.14,oak)
    m.beam([u,y+3.36,-.04],[u,y+3.36,-1.25],.141,.128,elm,'wood',true)
    for(const sign of [-1,1])m.beam([u,y+2.76,-.7],[u+sign*.52,y+3.29,-.7],.087,.123,oak)
  }
  // The trade sign has moved past the normal streamed lintel query.
  for(const p of shopVolumes(lot))block(p.x,p.z,p.w,p.d,p.h,p.min,y)
}

// Sloping stone cheeks frame the flared staircase. Step centres and widths
// use the same tea-shed frame as the treads.
export function stairCheeks(m,x,z,y,block){
  for(const s of [-1,1]){
    const u=s*1.984
    m.beam([u,y+.875,1.35],[u,y+.241,2.94],.237,.156,stone,'stone',true)
    for(let k=0;k<5;k++){
      const t=(k+.5)/5,v=1.35+t*1.59,h=.875-t*.634
      m.box(u,y+h/2-.04,v,.205,h+.04,.324,0x766e62,'stone')
      block(x-u,z-v,.118,.16,h+.077,0,y)
    }
  }
}
