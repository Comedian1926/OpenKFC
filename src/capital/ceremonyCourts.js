import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {ceremonyFlights} from './ceremonyPlan.js'

const red=0x933822,ox=0x672c21,ink=0x41261e,elm=0x91603f,pine=0x335a50
const blue=0x436b70,gold=0xc29853,stone=0xb6a994,ivory=0xe3c99d,sides=[-1,1]

function cover(m,block,hw,hd,eave,rise,hip,wing,jade){
  const roof={hw,hd,eave,rise,hip,wing,sweep:jade?.35:.16,tint:jade?0x64817a:0x717e78}
  tiledRoof(m,2*hw,2*hd,rise,jade?'jade':'slate',eave,0,null,false,0,0,false,0,roof)
  block(0,0,2*hw,2*hd,eave+rise,eave-.52,roof)
}

// The roll is unsealed on the reader's stand, tied into packets in the
// petition offices. The public side of the desk remains free throughout.
function desk(m,n,block,x,y,z,open){
  for(const s of sides){
    const u=x+s*1.04
    m.box(u,y+.11,z,.19,.22,1,ox)
    m.box(u,y+.51,z,.13,.84,.66,red)
    m.box(u,y+.86,z,.22,.15,.94,ox)
    n.beam([u,y+.36,z],[u-s*.35,y+.91,z],.092,.081,elm)
  }
  m.box(x,y+.68,z,2.06,.14,.13,ink)
  m.box(x,y+.96,z,2.76,.128,1.06,ox)
  n.box(x,y+.974,z,2.78,.028,1.08,gold,'gilt')
  block(x,z,2.76,1.06,y+(open?1.19:1.37),y)
  if(open){
    n.box(x,y+1.034,z,1.62,.02,.69,ivory,'mulberry')
    for(const s of sides){
      const u=x+s*.8
      n.beam([u,y+1.102,z-.44],[u,y+1.102,z+.44],.067,.066,gold,'gilt',true)
      n.box(u,y+1.095,z,.145,.144,.71,ivory,'mulberry')
    }
    for(let i=-6;i<=6;i++)n.box(x+.104*i,y+1.048,z-.03,.018,.008,i%3?.48:.35,ink)
  }else for(const s of sides)for(let i=0;i<(s===1?1:2);i++){
    const u=x+s*.63-.07*i,h=y+1.107+.17*i
    n.box(u,h,z,.9,.164,.58,i?pine:ink)
    n.box(u,h+.037,z,.92,.044,.59,red)
    n.box(u,h,z,.114,.175,.616,gold,'gilt')
  }
}

function rail(m,n,block,x,z,u,v,y,ends=true){
  const w=Math.abs(u-x),d=Math.abs(v-z),count=Math.ceil((w+d)/.49)
  for(const h of [.21,.97])m.beam([x,y+h,z],[u,y+h,v],.126,.119,h>.5?red:ox,'wood',true)
  for(let j=ends?0:1;j<=(ends?count:count-1);j++){
    const a=x+(u-x)*j/count,b=z+(v-z)*j/count
    if(j%5===0||j===count){
      m.box(a,y+.558,b,.137,1.116,.137,ox)
      n.box(a,y+1.108,b,.168,.069,.168,gold,'gilt')
    }else n.box(a,y+.583,b,.071,.782,.07,pine)
  }
  block((x+u)/2,(z+v)/2,w+.14,d+.14,y+1.06,y)
}

function flight(m,n,block,{upper:y,d,w},s,t){
  const {steps,run,rise,start,width,landing}=ceremonyFlights
  const a=s*t,end=start-steps*run,back=end-landing
  const v=t*d/2,z=v+t*width/2,out=v+t*width
  // Each flight is outside the deck. Its landing projects sideways through
  // a break in the long rail, with no transom across the final tread.
  const mid=a*(end+back)/2
  m.box(mid,y-.19,z,landing,.38,width,elm)
  block(mid,z,landing,width,y,y-.38)
  rail(m,n,block,a*back,out,a*end,out,y)
  rail(m,n,block,a*back,v,a*back,out,y,false)
  rail(m,n,block,-a*(w/2-.1),v,a*back,v,y)
  rail(m,n,block,a*end,v,a*(w/2-.1),v,y)
  const support=a*(end-.64)
  m.box(support,(y-.36)/2,out-t*.28,.35,y-.36,.35,red)
  m.box(support,.18,out-t*.28,.56,.36,.56,stone,'stone')
  m.box(mid,y-.52,out-t*.28,landing,.3,.39,pine)
  block(support,out-t*.28,.53,.53,y)
  for(let i=0;i<steps;i++){
    const x=a*(start-(i+.5)*run),h=(i+1)*rise
    m.box(x,(h-.068)/2,z,run,h-.068,width,i%2?ox:ink)
    m.box(x,h-.034,z,run,.068,width+.028,elm)
    block(x,z,run,width,h)
  }
  for(const b of [v,out]){
    const line=b+(b===v?t*.11:0)
    for(const h of [.14,1.01])m.beam([a*start,h,line],[a*end,y+h,line],.117,.122,red,'wood',true)
    for(let i=0;i<=steps;i+=2){
      const u=a*(start-i*run)
      if(i<steps){
        m.box(u,i*rise+.52,line,.099,1.04,.099,ox)
        // One rail contact per pair of treads, ending at the landing.
        block(u-a*run,line,2*run,.13,(i+2)*rise+1.07,i*rise)
      }
    }
  }
}

function proclamation(m,n,block,lot,colonnade){
  const {x,w,d,upper:y}=lot,s=Math.sign(x)
  m.box(0,y-.19,0,w,.38,d,elm)
  block(0,0,w,d,y,y-.38)
  for(const t of sides){
    flight(m,n,block,lot,s,t)
    rail(m,n,block,t*(w/2-.1),-d/2,t*(w/2-.1),d/2,y,false)
    m.box(0,y-.59,t*3.08,w-.13,.46,.41,pine)
    m.box(0,y-.32,t*3.4,w,.13,.122,red)
    n.face(t>0?0:2)
    n.panel('beamPaint',0,y-.572,3.292,w-.3,.344,ivory,[0,0,7,1])
    n.face(0)
    // Leave both old oblique approaches and the transverse horse track
    // beneath the floor. The outer north pair sits inboard under the cross ties.
    for(const u of [-12,-8.65,-3.2,3.2,9.6,12]){
      const a=s*u,b=t<0&&u>8?-1.1:t*3.08
      m.lathe(a,0,b,[[.392,0],[.392,.182],[.31,.24],[.32,.36],[0,.36]],stone,'stone',10)
      m.lathe(a,.32,b,[[.255,0],[.264,.38],[.213,y-.96]],red,'wood',10)
      block(a,b,.72,.72,y)
      for(let i=0;i<3;i++){
        const h=y-1.23+.19*i
        m.box(a,h,b,.72+i*.47,.182,.417,i===1?blue:ox)
        n.box(a,h+.081,b,.235,.12,.79+i*.36,i===1?gold:pine)
      }
      if(t>0)m.box(a,y-.59,0,.345,.39,d,ox)
      else if(u>8)m.beam([a,y-1.92,b],[a,y-.71,-3.08],.21,.25,ox)
    }
  }
  colonnade(m,n,block,14.4,5.44,y,10.32,lot.bays)
  desk(m,n,block,-s*4.68,y,-1.67,true)
  for(const t of sides){
    silkLamp(n,t*5.12,9.73,3.4,1.46)
    // A pleated brocade valance hangs above the two side bays only.
    const h=9.55
    n.hanging(h,.86)
    for(let i=0;i<16;i++){
      const point=(j,k)=>[4.8*t+(j-8)*.273,h-k*(.83-.21*Math.sin(Math.PI*j/16)),2.85+.092*(j%2)]
      n.quad('courtSilk',0xffe8bd,point(i,1),point(i+1,1),point(i+1,0),point(i,0),[i/4,0,(i+1)/4,1])
    }
    n.hanging()
  }
  cover(m,block,9.37,4.63,10.32,3.87,.79,.89,true)
}

// A standing tablet rack and two short waiting benches flank the passage.
// The central bay stays at grade, with an open view to Wende's stairs.
function ranks(m,n,block,{w,d,bays},colonnade){
  const eave=4.67,bay=w/bays
  colonnade(m,n,block,w,d,0,eave,bays)
  for(const s of sides){
    const x=s*bay
    for(const t of sides){
      const z=t*1.94
      m.box(x,.49,z,3.45,.12,.68,elm)
      for(const a of sides)m.box(x+a*1.27,.215,z,.21,.43,.53,ox)
      block(x,z,3.45,.68,.55)
      m.box(s*2.26,1.62,t*1.97,.166,3.24,1.46,red)
      for(let j=0;j<4;j++)m.box(s*2.26,.48+j*.785,t*1.97,.223,.123,1.52,ox)
      block(s*2.26,t*1.97,.22,1.49,3.24)
    }
    m.box(s*2.26,3.34,0,.26,.25,d,ox)
    const a=5.96*s
    m.box(a,.15,0,.76,.30,2.25,ink)
    for(const t of sides)m.box(a,.76,t*1.01,.173,1.32,.159,red)
    for(const h of [.52,1.07])m.box(a+.06*s,h,0,.12,.115,2.15,ox)
    for(let i=-3;i<=3;i++){
      const v=i*.268
      n.beam([a-s*.16,.29,v],[a+s*.01,1.36,v],.154,.044,i%2?ivory:0xc68548,'wood',true)
    }
    block(a,0,.75,2.24,1.42)
    silkLamp(n,2.18*s,eave-.55,3.22,1.01)
  }
  cover(m,block,8.03,4.14,eave,2.36,.52,.59,false)
}

// A recessed receiving room behind a full-width verandah. The wider
// office has an additional records bay on each side of the two desks.
function petition(m,n,block,{w,d,h,bays},platform,colonnade){
  const eave=bays===5?5.97:5.41,pitch=w/bays,front=1.56,back=-2.95
  platform(m,n,block,w,d,h,3.36,false)
  colonnade(m,n,block,w,d,h,eave,bays)
  function wall(x,z,a,b){
    m.box(x,(h+eave)/2,z,a,eave-h,b,ivory,'lime')
    m.box(x,h+.33,z,a+.054,.66,b+.054,ox)
    block(x,z,a,b,eave,h)
  }
  wall(0,back,w-.44,.2)
  for(const s of sides){
    wall(s*(w/2-.22),(front+back)/2,.18,front-back)
    for(let j=1;j<=bays/2;j++){
      const x=s*j*pitch
      wall(x,front,pitch,.17)
      for(const t of sides){
        const z=front+t*.13
        m.box(x,h+2.15,z,pitch-.31,2.02,.094,0xd2ae76,'paper')
        for(let k=-3;k<=3;k++)n.box(x+k*pitch/8,h+2.15,z+t*.072,.054,2.04,.06,ox)
        for(const dy of [1.13,1.58,2.83,3.17])m.box(x,h+dy,z+t*.062,pitch,.092,.125,ox)
      }
      m.box(x-s*pitch/2,(h+eave)/2,front,.175,eave-h,.48,red)
    }
    silkLamp(n,s*pitch/2,eave-.6,3.62,1.08)
    desk(m,n,block,s*pitch,h,-1.44,bays===5&&s<0)
    if(bays===5){
      const u=2*s*pitch
      for(const a of sides)m.box(u+1.11*a,h+1.41,-2.14,.13,2.82,.82,ink)
      for(let i=0;i<4;i++){
        const y=h+.22+i*.76
        m.box(u,y,-2.14,2.23,.09,.82,elm)
        for(const a of sides){
          n.box(u+.52*a,y+.21,-2.15,.86,.325,.71,i%2?pine:ox)
          n.box(u+.52*a,y+.24,-1.782,.144,.174,.036,gold,'gilt')
        }
      }
      block(u,-2.14,2.35,.82,h+2.82,h)
    }
  }
  m.box(0,eave-.17,0,w,.19,d,ink)
  cover(m,block,w/2+1.48,d/2+1.56,eave,bays===5?3.34:2.78,.64,.67,true)
}

export function ceremonyCourt(m,n,block,lot,platform,colonnade){
  if(lot.use==='call')proclamation(m,n,block,lot,colonnade)
  else if(lot.use==='ranks')ranks(m,n,block,lot,colonnade)
  else petition(m,n,block,lot,platform,colonnade)
}
