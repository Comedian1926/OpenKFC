import {bindRoom} from '../capital/roomApertures.js'
// Tingyu faces north. Local +x is west, +z faces the river.
// Deck panels, stair flight and furnishings share one plan with travel.
import {table,teaService,porcelain,hanging} from './shops.js'
import {silkLamp} from './silkLamp.js'
import {screen} from './joinery.js'

const oak=0x6f4231,elm=0xa8764c,red=0x873d2b,ink=0x402721,gilt=0xc19453
const low=.258,high=4.2335
const deck=[[-7.88,7.88,-1.8,5.225],[-7.88,7.88,-5.225,-4],
  [-7.88,-3,-4,-1.8],[3,7.88,-4,-1.8]]
const seats=[[-4.65,low,2.15],[4.65,low,2.15],[4.88,low,-1.68],
  [-4.45,high,2.1],[4.45,high,2.1],[-4.9,high,-1.24]]
const steps=20,run=6/steps,rise=(high-low)/steps
const signs=[-1,1]

export function rainContacts(x,z,roof,obstacle){
  const add=(a,b,...rest)=>obstacle(x-a,z-b,...rest)
  add(0,0,16,10,roof.eave+roof.rise,7.53,roof)
  add(0,0,16.515,10.515,low)
  add(0,5.542,5.25,.52,.11)
  add(0,-4.86,16,.3,3.98)
  add(0,4.96,3.12,.32,3.98,2.53)
  for(const s of signs){
    for(const b of [-1.42,.64])add(s*2.1,b,.33,.33,3.97,low)
    add(s*7.86,0,.3,10,3.98)
    add(s*4.775,4.86,6.45,.4,3.98)
    add(s*1.51,4.29,.19,1.22,2.59)
    add(s*6.94,0,.32,8.85,7.59,high)
    add(0,s*4.285,14.16,.32,7.59,high)
    add(0,-2.9+s*1.03,6,.12,high+1,low)
  }
  for(const [l,r,b,f] of deck)add((l+r)/2,(b+f)/2,r-l,f-b,high,3.9655)
  for(let i=0;i<steps;i++)add(-3+(i+.5)*run,-2.9,run,1.98,low+(i+1)*rise)
  for(const [a,y,b] of seats){
    add(a,b,1.8,.94,y+1,y)
    for(const s of signs)add(a,b+s*.96,1.29,.4,y+.51,y)
  }
  add(-6.86,-2.25,1,3.55,2.49)
  add(-5.21,-2.3,1.13,2.68,1.27)
  add(0,-.79,4.16,.17,high+2.6,high)
}

function teaBench(m,x,y,z){
  const top=table(m,x,y,z,1.8,.94,y===high)
  teaService(m,x-.21,top+.009,z)
  porcelain(m,x+.56,top,z-.13,.091,.21,0x76968b)
  for(const s of signs){
    const a=z+.96*s
    m.box(x,y+.46,a,1.29,.092,.4,elm)
    m.box(x,y+.36,a,1.13,.14,.19,red)
    for(const t of signs){
      m.box(x+t*.49,y+.21,a,.128,.42,.29,oak)
      m.box(x+t*.49,y+.052,a,.16,.104,.34,ink)
    }
  }
}

function pantry(m){
  m.face(1,-6.86,-2.25)
  for(const s of signs)m.box(1.72*s,1.365,0,.093,2.25,1,oak)
  m.box(0,1.365,-.46,3.4,2.25,.08,ink)
  for(let i=0;i<5;i++){
    const y=.32+i*.53
    m.box(0,y,0,3.43,.083,1,elm)
    if(i<4)for(let j=0;j<6-i%2;j++){
      const x=-1.39+j*.546
      porcelain(m,x,y+.042,.135,.17,.32+(i+j)%3*.049,i<2?0x764732:0x92a697)
    }
  }
  const top=table(m,0,low,1.65,2.68,1.13)
  teaService(m,-.69,top,1.69)
  for(let i=0;i<3;i++)porcelain(m,.23+i*.379,top,1.55,.158,.249,0xc99856)
  m.face(0)
}

export function rainHall(m){
  m.face(0)
  for(let i=0;i<32;i++){
    m.box(0,.249,(i-15.5)*.3,15.6,.018,.296,i%3?0x916343:0x835438)
  }
  for(const s of signs){
    const x=s*2.1
    for(const z of [-1.42,.64]){
      m.lathe(x,low,z,[[.19,0],[.19,.087],[.155,.156],[.155,.217]],0xb69e82,'stone')
      m.lathe(x,low+.215,z,[[.142,0],[.122,2.94],[.155,3.12]],red)
      m.box(x,3.47,z,.52,.21,.41,oak)
      for(const t of signs)m.beam([x,2.92,z],[x+t*.55,3.63,z],.113,.144,elm)
    }
    m.box(x,3.71,0,.254,.38,9.54,oak)
    hanging(m,s*1.58,3.48,.64,.69,1.12,2)
  }
  m.box(0,3.68,.64,15.76,.36,.238,red)
  for(const [l,r,b,f] of deck){
    m.box((l+r)/2,4.082,(b+f)/2,r-l,.233,f-b,ink)
    const n=Math.ceil((f-b)/.29),d=(f-b)/n
    for(let i=0;i<n;i++)m.box((l+r)/2,4.194,b+(i+.5)*d,r-l,.079,d-.002,i%3?oak:0x78503a)
  }
  for(let i=0;i<steps;i++){
    const x=-3+(i+.5)*run,y=low+(i+1)*rise
    m.box(x,y-rise/2,-2.9,run,rise,2,oak)
    m.box(x-.017,y-.027,-2.9,run+.034,.054,2,elm)
    m.box(x-.131,y+.001,-2.9,.018,.003,1.95,gilt)
  }
  for(const s of signs){
    const z=-2.9+s*1.03
    m.beam([-3,low,z],[3,high,z],.22,.16,ink,'wood',true)
    m.beam([-3,low+1,z],[3,high+1,z],.1,.12,red,'wood',true)
    for(let j=0;j<=20;j++){
      const x=-3+j*run,y=low+j*rise,w=j%5?.048:.113
      m.box(x,y+.5,z,w,1.09,w,oak)
      if(j%5===0)m.box(x,y+1.066,z,.133,.045,.133,gilt)
    }
    // Guard the open well above the rising handrail.
    m.box(0,high+.055,z,6,.11,.112,oak)
    for(const x of [-3,3])m.box(x,high+.5,z,.127,1.06,.127,red)
    m.box(0,high+.934,z,6,.104,.107,red)
    for(let j=-9;j<=9;j++)m.box(j*.3,high+.46,z,.054,.94,.054,oak)
  }
  // Stepped cupboards close the inaccessible wedge under the flight.
  for(let i=1;i<10;i++){
    const x=-2.7+i*.6,h=i*2*rise-.11
    m.box(x,low+h/2,-2.9,.592,h,1.94,oak)
    m.box(x,low+h/2,-1.91,.506,h-.085,.052,elm)
    m.box(x,low+h/2,-1.876,.428,h-.16,.029,red)
    m.box(x-.144,low+Math.min(.83,h*.57),-1.843,.058,.072,.054,gilt)
  }
  m.box(0,7.64,0,14.16,.22,8.85,oak)
  for(const y of [3.78,7.33]){
    for(const z of [-1.45,1.4,3.49])m.box(0,y,z,y>5?14:15.8,.32,.235,red)
    for(const x of [-4.5,4.5])silkLamp(m,x,y-.16,1.74,.91)
  }
  for(const seat of seats)teaBench(m,...seat)
  pantry(m)
  // A freestanding paper screen separates the stair landing from the view.
  for(const x of [-2,0,2])m.box(x,high+1.3,-.79,.14,2.6,.16,red)
  for(const y of [.28,2.46])m.box(0,high+y,-.79,4.16,.129,.16,oak)
  m.box(0,high+1.37,-.79,4,2.08,.05,0xe6cda0,'lime')
  screen(m,0,high+1.37,-.76,4,2.08,8,2)
}

// Half-turn into world axes. Leave a generous reveal around the river
// window and the whole stair opening, including the projecting handrail.
export function rainUpperRoom(group,{wood,paper,stone}){
  bindRoom(group,[wood,paper,stone],[-6.85,6.85,high-.09,7.53,-4.285,4.285],[
    ['z',-1,-1.55,1.55,5.05,6.72],
    ['y',-1,-3.12,3.12,1.68,4.12]
  ],true)
}
