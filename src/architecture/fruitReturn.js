import {meshWriter} from './mesh.js'
import {awning} from './southStreet.js'

// The rim is higher on the deep pear basket. Seat separate rings of
// produce on its floor, then rest the second course in the gaps.
export function basket(m,x,z,r,h,kind,y=.905){
  m.lathe(x,y,z,[[.81*r,0],[.85*r,.018],[r,h],[r-.022,h],[.8*r,.029],[0,.029]],0xba884e,'wood',18)
  for(let j=0;j<16;j++){
    const t=j*Math.PI/8
    const side=(u,v)=>[x+Math.sin(t)*u,y+v,z+Math.cos(t)*u]
    m.beam(side(.84*r,.009),side(r,h+.004),.018,.016,j%3?0xe0bb7b:0x755032,'detail:wood')
  }
  const pear=kind===1
  const color=[[0xb5411b,0xd46421,0x963829],[0xa09e44,0xd4bd64,0xbbad55],[0xdd7521,0xe6992a,0xbc601f]][kind]
  const rings=[[[9,.215,0],[2,.074,0],[5,.122,.109]],
    [[7,.185,0],[1,0,0]],[[10,.198,0],[3,.071,0],[4,.099,.093]]][kind]
  for(const [n,d,lift] of rings)for(let i=0;i<n;i++){
    const angle=i*Math.PI*2/n+n*.43
    const px=x+d*Math.sin(angle),pz=z+d*Math.cos(angle),py=y+.029+lift
    const a=[.072,.078,.06][kind]*(.973+.024*Math.sin(i*5+n))
    const profile=pear?[[.56,0],[1,.78],[.83,1.32],[.42,1.83],[.32,2.22],[0,2.22]]:
      [[.55,0],[1,.64],[.91,1.33],[.52,1.67],[0,1.59]]
    m.lathe(px,py,pz,profile.map(([u,v])=>[a*u,a*v]),color[(i+n)%3],'detail:glaze',8,fruitShade)
    const top=py+a*(pear?2.22:1.61)
    if(pear)m.beam([px,top-.01,pz],[px+.028*Math.cos(i),top+.039,pz+.014],.009,.009,0x583621,'detail:wood')
    else m.lathe(px,top-.005,pz,[[.024,0],[.009,.016],[0,.018]],0x686037,'detail:glaze',5)
  }
}

function fruitShade(k,a,c){
  const f=[.47,.76,.94,1,1,.87][k]*(.97+.03*Math.cos(3*a))
  return {r:c.r*f,g:c.g*f,b:c.b*f}
}

// West side of the surveyed fruit shop, first bay beside the towpath.
// The building faces north. Local +X points west, +Z points to the river.
export const fruitSite=2969124924
export function fruitReturn(materials){
  const m=meshWriter(materials)
  const elm=0x79452c,oak=0xa46539,dark=0x512e20
  m.face(1,4.5,2.57)
  // Trestle feet sit outside the stepped plinth, whose edge is at .34 m.
  for(const s of [-1,1]){
    const x=s*.94
    for(const z of [.43,1.04]){
      m.box(x,.424,z,.084,.848,.084,elm)
      m.beam([x,.425,z],[x-s*.328,.812,z],.059,.065,oak)
    }
    m.box(x,.257,.735,.089,.087,.724,oak)
    m.box(x,.795,.735,.107,.099,.813,dark)
  }
  m.box(0,.277,.735,2.151,.079,.071,elm)
  for(let i=0;i<4;i++)m.box(0,.874,.399+i*.211,2.31,.062,.205,i%2?elm:oak)
  m.box(0,.947,1.136,2.33,.094,.049,dark)
  for(const s of [-1,1])m.box(1.14*s,.951,.718,.048,.099,.803,elm)
  basket(m,-.736,.694,.354,.088,0)
  basket(m,.011,.761,.334,.144,1)
  basket(m,.728,.633,.318,.065,2)

  // A drying pole hung from two projecting brackets. Unequal drop lengths
  // leave part of the lattice exposed under the striped weather cloth.
  awning(m,0,3.109,-.035,2.495,1.447,0x567874,3)
  m.box(0,2.455,.58,2.316,.059,.064,oak)
  for(const s of [-1,1])m.box(s*1.065,2.624,.58,.055,.36,.055,elm)
  for(const [i,n] of [4,5,3,0,0,4,3].entries()){
    if(!n)continue
    const x=(i-3)*.263+.038*Math.sin(i*7)
    m.box(x,2.415-n*.073,.58,.014,.146*n+.103,.014,0xd0a46a,'detail:wood')
    for(let j=0;j<n;j++){
      const r=.073+.013*Math.sin(i+j),h=.093+.017*Math.cos(i+j*2)
      const u=x+.011*Math.sin(j+i),v=2.272-j*.146
      m.lathe(u,v,.58,[[.023,0],[r,h*.25],[r*1.1,h*.6],[r*.71,h*.94],[0,h]],
        (i+j)%3?0xd06a27:0xa83b1c,'detail:glaze',8,fruitShade)
      m.lathe(u,v+h-.006,.58,[[.046,0],[.014,.021],[0,.023]],0x725332,'detail:glaze',5)
    }
  }
  return m.finish('州桥果行·桥侧晾果架')
}

export function fruitClearance(x,z,obstacle,shade){
  const west=x-4.5,at=z-2.57
  obstacle(west-.58,at,1.16,2.35,1.26)
  obstacle(west-.73,at,1.46,2.69,3.17,2.01)
  shade(west-.76,at,1.79,3.03)
}
