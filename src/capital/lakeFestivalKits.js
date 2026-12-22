import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {spans,crown} from './lakeFestivalPlan.js'

const red=0xad3926,blue=0x276368,gold=0xe0ad56,ivory=0xf1d99e
const ink=0x452821,elm=0x905638,rope=0xb48b57,sides=[-1,1],tau=2*Math.PI

// Split silk tails with a fixed selvedge. Drop and windBind share the
// same seam on the two rendering paths, including the weighted hem.
function tail(m,x,y,z,w,h,tone){
  const at=(u,t)=>[x+w*u,y-h*t*(1-.17*Math.max(0,1-2*Math.abs(u))*t*t),
    z+t*(.14+.087*Math.sin(u*9+t*4))]
  m.hanging(y,h)
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const a=i/6-.5,b=(i+1)/6-.5,u=j/6,v=(j+1)/6
    m.quad('windCloth',j===4?ivory:i===0||i===5?gold:tone,
      at(a,v),at(b,v),at(b,u),at(a,u),[a+.5,1-v,b+.5,1-u])
  }
  m.hanging()
}

// Two flared pontoons with rising ends, tied across by the staging.
function hull(m,n,z,tone){
  const pt=(t,s,h)=>[t*(5.55+.61*h),-.48+1.12*h+.96*t**4,
    z+s*(.29+.34*h)*(1-.91*t**4)]
  for(let k=-8;k<8;k++){
    const a=k/8,b=(k+1)/8
    m.quad('wood',elm,pt(a,1,1),pt(b,1,1),pt(b,-1,1),pt(a,-1,1))
    m.quad('wood',ink,pt(a,-1,0),pt(b,-1,0),pt(b,1,0),pt(a,1,0))
    for(const s of sides){
      const l=s>0?a:b,r=s>0?b:a
      for(const [u,v,c] of [[0,.55,ink],[.55,.91,tone],[.91,1,gold]])
        m.quad('wood',c,pt(l,s,u),pt(r,s,u),pt(r,s,v),pt(l,s,v))
      n.beam(pt(a,s,.56),pt(b,s,.56),.056,.06,rope)
    }
  }
  for(const s of sides){
    m.quad('wood',ink,pt(s,s,0),pt(s,-s,0),pt(s,-s,1),pt(s,s,1))
    m.beam(pt(s,0,.93),[s*6.26,1.98,z],.16,.18,gold,'wood',true)
  }
}

function drum(m,n){
  // Lacquered barrel, raised skins and nail heads facing both banks.
  const at=(i,r,z)=>[r*Math.cos(i*tau/20),2.8+r*Math.sin(i*tau/20),z]
  for(const s of sides){
    m.box(s*1.35,2.82,0,.17,3.78,.18,red)
    m.beam([s*1.35,1,-1.34],[s*1.35,3,0],.14,.14,elm)
    m.beam([s*1.35,1,1.34],[s*1.35,3,0],.14,.14,elm)
    m.box(s*1.16,2.8,0,.39,.14,.14,gold)
    for(let i=0;i<20;i++){
      const a=s*i,b=s*(i+1)
      m.quad('wood',red,at(a,1.09,0),at(b,1.09,0),at(b,.95,s*.65),at(a,.95,s*.65))
      m.quad('wood',gold,at(a,.95,s*.65),at(b,.95,s*.65),at(b,.85,s*.66),at(a,.85,s*.66))
      m.quad('wood',ivory,at(a,.85,s*.66),at(b,.85,s*.66),at(a,0,s*.66),at(a,0,s*.66))
      n.box(...at(a,.895,s*.67),.06,.06,.043,ink)
    }
    tail(m,s*1.88,4.52,.03,.67,2.12,blue)
    m.beam([0,5.95,0],[s*2.26,4.55,0],.052,.052,rope)
  }
  m.box(0,4.58,0,4.88,.16,.2,red)
  m.lathe(0,4.64,0,[[.11,0],[.09,1.43],[.31,1.53],[0,2.13]],gold)
}

function prize(m,n){
  const bar=7.67
  m.lathe(0,.95,0,[[.22,0],[.14,bar],[.33,bar+.16],[0,bar+.81]],red)
  m.box(0,bar,0,6.72,.18,.19,gold)
  // A hanging roundel of gathered silk carried clear of the spar.
  m.box(0,bar,.56,.16,.15,1.3,ink)
  m.box(0,7.3,1.12,.058,.75,.059,gold)
  m.lathe(0,5.44,1.12,[[.09,0],[.56,.22],[.78,.76],[.57,1.31],[.1,1.52]],red,'loom',16)
  n.lathe(0,6.1,1.12,[[.785,0],[.8,.085],[.785,.17]],gold,'loom',16)
  tail(m,0,5.5,1.12,.54,1.41,red)
  for(const s of sides){
    m.beam([0,3.99,0],[s*2.48,1,0],.15,.16,elm)
    m.beam([0,8.41,0],[s*3.22,bar,0],.056,.056,rope)
    m.beam([0,7.49,0],[s*3.52,1.17,s*1.38],.048,.048,rope)
    tail(m,s*1.57,bar-.06,.1,.93,3.75,red)
    tail(m,s*2.75,bar-.06,.1,.72,2.9,blue)
    n.lathe(0,2.21+s*.19,0,[[.226,0],[.226,.13]],gold)
  }
}

export function markBoat(art,o){
  const m=meshWriter(art),n=meshWriter(art),tone=o.finish?red:blue
  for(const s of sides){
    hull(m,n,s*1.49,tone)
    for(let i=-2;i<=2;i++){
      const x=i*1.78
      if(s===1)m.box(x,.79,0,.27,.25,4.55,ink)
      m.box(x,1.35,s*1.84,.12,1.03,.12,tone)
      n.box(x,1.91,s*1.84,.18,.1,.18,gold)
    }
    m.box(0,1.76,s*1.84,7.27,.137,.14,tone)
    n.box(0,1.39,s*1.84,7.15,.078,.072,elm)
    n.box(s*3.4,2.01,0,.093,2.12,.096,ink)
    silkLamp(n,s*3.4,3.03,.45,.88)
  }
  m.box(0,.955,0,7.48,.15,3.9,elm)
  for(let i=-8;i<=8;i++)n.box(i*.43,1.032,0,.024,.009,3.71,ink)
  if(o.finish)prize(m,n)
  else drum(m,n)
  return [m.finish(o.name),n.finish(o.name+'·灯栏')]
}

// Open bays, the central opening unobstructed from path to bank. The
// canopy rises in a row of unequal peaks between the transverse frames.
export function silkStand(art,o,contacts){
  const m=meshWriter(art),n=meshWriter(art),tone=o.s<0||o.bays===2?blue:red
  const rows=spans(o),b=1.04,edge=o.w-.27
  for(const x of [...rows.map(r=>r.x),edge]){
    for(const s of sides){
      m.lathe(x,0,s*b,[[.16,0],[.16,.18],[.097,.22],[.082,3.61]],elm)
      contacts.push({x:o.x+x,z:o.z+s*b,w:.16,d:.16,min:0,h:3.62})
      n.lathe(x,3.08,s*b,[[.103,0],[.103,.22]],rope)
      n.beam([x,2.92,s*b],[x,3.44,.25*s],.09,.09,elm)
    }
    m.box(x,3.48,0,.155,.16,2.81,ink)
    if(Math.abs(x)===edge){
      n.face(o.s>0?0:2,x,0)
      silkLamp(n,0,3.45,1.48,.84)
      n.face(0)
    }
  }
  for(const {x,w,rise} of rows){
    const y=t=>crown(t,rise)
    m.box(x+w/2,y(.5)-.054,0,.13,.14,2.91,red)
    for(const s of sides){
      m.box(x+w/2,3.43,s*b,w,.13,.16,red)
      m.box(x+w/2,(3.41+y(.5))*.5,s*b,.1,y(.5)-3.41,.11,elm)
    }
    for(let j=0;j<8;j++){
      const u=j/8,v=(j+1)/8,a=x+u*w,c=x+v*w
      const stripe=j===0||j===7?gold:j===2||j===5?ivory:tone
      m.quad('loom',stripe,[a,y(u),1.39],[c,y(v),1.39],[c,y(v),-1.39],[a,y(u),-1.39],[0,0,.4,2])
      contacts.push({x:o.x+(a+c)/2,z:o.z,w:(c-a)/2,d:1.39,min:3.29,h:(y(u)+y(v))/2,
        axis:[1,0],slope:(y(v)-y(u))/(c-a)})
      for(const s of sides){
        const z=s*1.39
        // Bend the rib under the cloth. A straight brace between the
        // eave and the high point would pierce the sagging middle.
        m.beam([a,y(u)-.11,s*b],[c,y(v)-.11,s*b],.11,.11,elm)
        m.quad('loom',stripe,[a,3.5,z],[c,3.5,z],[c,y(v),z],[a,y(u),z],[u,0,v,1])
      }
    }
    for(let k=0;k<5;k++)tail(m,x+(k+.5)*w/5,3.5,o.s*1.39,w/5,.4+.23*Math.sin(k*Math.PI/4),k%2?tone:ivory)
  }
  return [m.finish('临水彩架'),n.finish('临水彩架·灯结')]
}

export function smallKit(art,guard,redTeam,fine){
  const m=meshWriter(art),tone=redTeam?red:blue
  if(guard){
    // Triple bound piles with a sacrificial rubbing timber on the outside.
    for(const i of [-1,0,1]){
      const z=i*1.29,h=i===0?1.9:1.49
      m.lathe(0,-.86,z,[[.188,0],[.163,h+.86],[.13,h+.93],[0,h+.93]],ink,'wood',fine?9:5)
      m.lathe(0,h-.24,z,[[.182,0],[.18,.23]],rope)
      if(fine)for(const y of [.38,.74])m.lathe(0,y,z,[[.208,0],[.208,.15]],rope)
    }
    for(const s of sides)m.box(s*.222,.63,0,.148,.27,3.1,elm)
  }else{
    for(const i of [-1,0,1]){
      const x=i*1.57,r=i?.313:.428
      m.lathe(x,-.24,0,[[r*.61,0],[r,.23],[r,.5],[r*.57,.66],[0,.66]],tone,'wood',fine?10:6)
      m.lathe(x,.137,0,[[r+.016,0],[r+.016,.107]],ivory,'wood',fine?10:6)
      if(fine&&i)m.beam([0,.22,0],[x,.15,0],.047,.049,rope)
    }
    m.box(0,.92,0,.081,1.24,.081,elm)
    m.lathe(0,1.5,0,[[.14,0],[.105,.16],[0,.28]],gold)
    m.box(0,1.15,0,.13,.45,.13,tone)
  }
  return m.finish(guard?'舟坞护桩':'竞渡浮标').children[0].geometry
}
