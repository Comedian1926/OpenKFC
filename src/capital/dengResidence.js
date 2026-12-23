import {wrapped} from './woven.js'
import {dengStone,sill} from './gateStone.js'
import {bambooPillow,foldedCover} from './household.js'
import {dengQin} from './dengQin.js'
import {lineResidence} from './estateLining.js'
import {coping,riverRelief,lightBay,mat,silkWork} from './dengJoinery.js'
// Dongjing Meng Hua Lu II records the west side of the road. The plan,
// oblique guest route and musical gathering are original reconstructions.
import {place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {columnBase,corbel,rafterEnds,screen} from '../architecture/joinery.js'
import {tiledRoof} from '../architecture/roof.js'
import {volumes} from '../architecture/sanctuary.js'
import {table,teaService} from '../architecture/shops.js'

const dark=0x422b23,oak=0x805339,lacquer=0x763328,ash=0x9f9580,cream=0xe2d1ae
const bronze=0x617266,brass=0xb79356,deep=0x383536,sides=[-1,1]

function roof(m,block,w,d,y,r,seed){
  m.box(0,y-.045,0,w,.135,d,oak)
  for(const s of sides)m.box(0,y-.244,s*(d/2-.13),w,.322,.23,lacquer)
  for(let x=-w/2+.4;x<w/2;x+=1.46)m.box(x,y-.32,0,.147,.228,d+.54,dark)
  rafterEnds(m,w,d/2,y,1,.52,false)
  tiledRoof(m,w+1.86,d+2,r,'slate',y,0,null,false,0,0,false,seed)
  block(0,0,w+1.86,d+2,y+r,y-.47)
}
function post(m,block,x,z,b,h){
  m.lathe(x,b,z,[[.239,0],[.238,.142],[.183,.216],[.18,.294]],ash,'stone',12)
  columnBase(m,x,b,z,false)
  m.lathe(x,b+.32,z,[[.156,0],[.133,h-b-.4]],lacquer,'wood',12)
  corbel(m,x,h-.24,z,false,false)
  block(x,z,.32,.32,h)
}
function lattice(m,block,x,z,w,b,h){
  m.box(x,b+.46,z,w,.92,.148,oak)
  const span=h-b-1.24
  m.box(x,b+.92+span/2,z,w,span,.09,0xd4c195,'paper')
  screen(m,x,b+.92+span/2,z+.052,w,span,Math.ceil(w/.55),true)
  for(const y of [b+.91,h-.32])m.box(x,y,z,w+.08,.11,.205,dark)
  block(x,z,w,.19,h)
}
// A gauze shade on a bamboo frame. Shorten the drop under low passage beams.
function lamp(m,x,z,y,beamBottom=null){
  const k=Math.min(1,(y-2.11)/1.14)
  const base=y-.856*k,frame=0x61361f
  const profile=[[.125,0],[.208,.094],[.208,.451],[.125,.547]]
  if(beamBottom===null){
    m.box(x,y-.15*k,z,.026*k,.30*k,.026*k,dark)
  }else{
    // Keep the original foot inside the shade cap. The gate lamp axis
    // sits 15 mm ahead of the beam face, so the seat reaches back into it.
    const foot=y-.30*k,seat=beamBottom-.04,length=seat-foot
    m.box(x,seat+.06,z-.04,.24,.12,.26,brass,'stone')
    for(const s of sides)m.box(x+s*.08,seat+.06,z+.09,.038,.038,.022,deep,'stone')
    // Flared collars overlap the cap below and the socket above.
    m.lathe(x,foot,z,[[.07,0],[.07,.043],[.031,.075],
      [.031,length-.07],[.07,length-.035],[.07,length+.02]],0xe9ba83,'stone',10)
  }
  m.lathe(x,base,z,profile.map(([r,h])=>[r*k,h*k]),0xd6945c,'lantern',10)
  // Ten narrow ribs meet the upper and lower caps without crossing the shade.
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    const points=profile.map(([r,h])=>[x+k*(r+.003)*Math.sin(a),base+h*k,z+k*(r+.003)*Math.cos(a)])
    for(let j=1;j<points.length;j++)m.beam(points[j-1],points[j],.012*k,.011*k,frame)
  }
  for(const h of [0,.547]){
    m.lathe(x,base+h*k,z,[[0,-.026*k],[.145*k,-.026*k],[.145*k,.026*k],[0,.026*k]],frame,'wood',10)
  }
  m.lathe(x,base,z,[[.046*k,-.247*k],[.024*k,-.111*k],[.039*k,-.079*k],[.016*k,-.026*k]],0x943824,'wood',8)
}
function gate(m,block){
  m.box(0,.037,0,7.68,.1,3.32,ash,'stone')
  block(0,0,7.68,3.32,.087)
  sill(m,block,2.76,.087,.208,ash)
  for(const s of sides){
    for(const x of [1.62,3.61])for(const z of [-1.24,1.24])post(m,block,s*x,z,.087,4.24)
    m.box(2.86*s,1.91,-.22,2.54,3.82,.36,cream,'lime')
    // Local +X points north. The street walls in grounds() end at
    // +3.78 and -3.825 before their stone returns project into the bay.
    const lip=.091/2,jamb=2.86-2.54/2,wallFront=-.22+.36/2
    const end=(s>0?3.78:3.825)-lip
    m.box(s*(jamb+end)/2,.225,wallFront+lip/2,end-jamb,.45,lip,ash,'stone')
    block(2.86*s,-.22,2.54,.36,4)
    for(let j=0;j<6;j++){
      const z=-.12-j*.232
      m.box(s*1.455,1.59,z,.115,3.015,.226,j%2?lacquer:0x803c2b)
      for(const y of [.49,1.51,2.73])m.box(s*1.383,y,z,.04,.041,.041,brass,'stone')
    }
    // The six boards were separated by open 6 mm slots. Recess a continuous
    // timber leaf between the face boards and the three cross rails. The
    // revealed opening and the walkable width remain unchanged.
    m.box(s*1.515,1.59,-.7,.034,2.99,1.384,0x583324)
    block(s*1.455,-.7,.152,1.53,3.1)
    for(const y of [.34,1.84,2.98])m.box(1.55*s,y,-.7,.093,.123,1.52,dark)
    dengStone(m,1.87*s)
    block(1.87*s,.47,.6,.6,.67)
    // Match the underside of the front beam in roof() without moving the shade.
    const beamBottom=4.24-.244-.322/2
    lamp(m,s*2.61,1.58,3.69,beamBottom)
  }
  m.box(0,3.414,-.03,3.53,.688,.44,lacquer)
  m.box(0,3.128,.198,3.65,.13,.19,dark)
  // Bed each square shoulder in the lintel at z=.19, clear of the lower rail.
  // Carry the grain along the tapered cheeks and across the broad bevel.
  for(const u of [-1.12,-.41,.41,1.12]){
    const y=3.38
    m.box(u,y,.206,.32,.32,.056,dark)
    const square=(r,z)=>[[u-r,y-r,z],[u+r,y-r,z],[u+r,y+r,z],[u-r,y+r,z]]
    const root=square(.14,.23),rim=square(.13,.43),end=square(.094,.478)
    for(let i=0;i<4;i++){
      const j=(i+1)%4,shade=i===0 ? .72 : 1
      m.quad('wood',0x995d35,root[i],root[j],rim[j],rim[i],
        [0,0,0,.28,.1,.27,.1,.01],shade)
      m.quad('wood',0xbc7c49,rim[i],rim[j],end[j],end[i],
        [.1,.01,.1,.27,.13,.234,.13,.046],shade)
    }
    m.quad('wood',0xe9ba83,...end,[0,0,.094,.188])
  }
  block(0,0,3.53,.48,3.82,3.07)
  roof(m,block,7.83,3.16,4.24,1.78,281)
}
// Calling cards, an open shallow tray and two waiting benches.
function porter(m,block){
  m.box(0,.083,0,6.88,.228,3.21,ash,'stone')
  block(0,0,6.88,3.21,.197)
  lightBay(m,0,-1.49,3.22,.197,3.4)
  for(const s of sides){
    m.box(2.5*s,1.68,-1.49,1.84,3.37,.206,cream,'lime')
    m.box(1.65*s,1.68,-1.36,.132,3.37,.155,oak)
    for(let i=0;i<3;i++)m.box(2.51*s,.715+i*.073,-.76,1.16,.074,.437,i%2?dark:0x9b6b47,'reed')
  }
  block(0,-1.49,6.82,.19,3.4)
  for(const s of sides){
    m.box(s*3.35,1.68,0,.18,3.37,3.08,cream,'lime')
    block(s*3.35,0,.18,3.08,3.4)
    post(m,block,s*3.28,1.43,.197,3.43)
    const x=s*2.2
    m.box(x,.644,-.75,1.56,.1,.49,oak)
    for(const t of sides)m.box(x+t*.58,.4,-.75,.128,.408,.414,dark)
    block(x,-.75,1.56,.49,.694)
  }
  const top=table(m,0,.197,-.15,1.77,.72)
  block(0,-.15,1.77,.72,top)
  m.box(.32,top+.02,-.12,.72,.043,.46,lacquer)
  for(const s of sides){
    m.box(.32+.35*s,top+.052,-.12,.029,.067,.46,dark)
    m.box(.32,top+.052,-.12+s*.22,.72,.067,.03,dark)
  }
  for(let j=0;j<5;j++)m.box(.19+.06*j,top+.05+.012*j,-.13,.312,.012,.175,cream,'mulberry')
  m.box(-.43,top+.033,-.16,.24,.066,.19,deep,'stone')
  m.box(-.43,top+.085,-.16,.297,.038,.232,bronze,'glaze')
  roof(m,block,6.93,3.2,3.43,1.17,283)
}
function stool(m,block,x,y,z){
  m.lathe(x,y,z,[[.229,0],[.232,.053],[.183,.082],[.254,.194],[.248,.272],[.178,.371],[.251,.405],[.25,.45],[0,.45]],oak,'wood',14)
  for(const h of [.056,.39])m.lathe(x,y+h,z,[[.233,0],[.237,.018]],brass,'stone',14)
  m.lathe(x,y+.45,z,[[.245,0],[.23,.04],[0,.051]],0x956637,'loom',14)
  block(x,z,.48,.48,y+.5)
}
// A waisted soundboard with seven strings and thirteen harmonic markers.
function qin(m,block){
  const y=.487,h=table(m,0,y,-.58,2.17,.77)
  block(0,-.58,2.17,.77,h)
  dengQin(m,h,-.58)
  stool(m,block,0,y,-1.59)
  stool(m,block,1.24,y,1.17)
  stool(m,block,-1.65,y,.94)
}
function musicHall(m,block){
  const b=.42,h=4.88
  m.box(0,.19,0,10.64,.46,6.5,ash,'stone')
  block(0,0,10.64,6.5,b)
  m.box(0,.1,3.58,3.42,.22,.7,ash,'stone')
  block(0,3.58,3.42,.7,.21)
  m.box(0,2.41,-3.06,3.65,4.82,.21,cream,'lime')
  mat(m,0,b+.024,-.47,5.12,4.84)
  block(0,-3.06,10.47,.21,h)
  for(const s of sides){
    lightBay(m,3.414*s,-3.06,3.26,b,h)
    m.face(s>0?1:3,5.15*s,0)
    lightBay(m,0,0,3.03,b,h)
    for(const t of sides)m.box(t*2.302,2.41,0,1.626,4.82,.206,cream,'lime')
    m.face(0)
    block(5.15*s,0,.195,6.22,h)
    for(const u of [1.78,5.06]){
      post(m,block,u*s,2.92,b,h)
      m.box(u*s,2.61,-2.91,.2,4.46,.18,oak)
    }
    lattice(m,block,3.42*s,2.88,3.2,b,h)
    lamp(m,s*2.16,3.37,4.11)
    m.box(3.4*s,1,-2.88,3.27,1.27,.19,oak)
    m.box(3.4*s,1.594,-2.85,3.37,.118,.36,oak)
  }
  // Open the centre bay to daylight. Folding screens stop short of the passage.
  m.box(0,2.76,-2.908,2.49,3.04,.126,lacquer)
  m.panel('loom',0,2.76,-2.83,2.32,2.88,0xffeed7,[.005,.01,.24,.99])
  for(let i=0;i<23;i++)m.box(0,b+.012,-2.86+i*.254,9.98,.024,.249,i%3?oak:0x754932)
  qin(m,block)
  const y=table(m,3.52,b,-.8,1.13,.79,true)
  block(3.52,-.8,1.13,.79,y)
  m.lathe(3.52,y,-.8,[[.126,0],[.105,.044],[.206,.096],[.211,.18],[.172,.23],[.191,.26],[.149,.274],[.127,.16],[0,.16]],bronze,'glaze',16)
  for(const s of sides)m.box(3.52+.195*s,y+.236,-.8,.049,.162,.071,brass,'stone')
  for(let i=-1;i<=1;i++)m.beam([3.52,y+.17,-.8],[3.52+i*.04,y+.543,-.8],.009,.009,oak,'wood',true)
  roof(m,block,10.68,6.54,h,2.53,287)
}
function southWing(m,block){
  const b=.22
  m.box(0,.1,0,8.92,.24,4.31,ash,'stone')
  block(0,0,8.92,4.31,b)
  for(let i=0;i<17;i++)m.box(0,b+.009,-1.92+i*.246,8.68,.018,.241,i%2?0x875d41:oak)
  mat(m,-.322,b+.018,.241,2.37,3.04)
  m.box(.12,2.32,-1.927,1.48,1.92,.078,dark)
  m.panel('loom',.12,2.32,-1.874,1.36,1.78,0xe2be94,[.515,.08,.735,.95])
  for(const u of [-1.56,1.269])m.box(u,1.912,-1.901,.138,3.794,.166,oak)
  lamp(m,-1.64,-.62,3.43)
  // A light well behind the silk chest, sheltered by the high south wall.
  lightBay(m,-2.47,-2.05,2.41,b,3.7)
  for(const [u,w] of [[-4.06,.79],[1.59,5.73]])m.box(u,1.85,-2.05,w,3.7,.19,cream,'lime')
  block(0,-2.05,8.91,.19,3.7)
  for(const s of sides){
    m.box(4.36*s,1.85,0,.18,3.7,4.23,cream,'lime')
    block(4.36*s,0,.18,4.23,3.7)
    for(const u of [1.29,4.28])post(m,block,u*s,1.97,b,3.92)
    lattice(m,block,2.78*s,1.97,2.91,b,3.92)
  }
  // The family rest alcove is screened from the courtyard, with a small
  // dressing chest and a folded cover at the foot of the couch.
  m.box(2.7,.508,-.89,2.84,.576,1.62,oak)
  wrapped(m,'plain',2.7,.843,-.89,2.81,.105,1.59,0xcaab81)
  m.quad('damask',0xe1bb89,[1.297,.896,-.098],[4.103,.896,-.098],[4.103,.896,-1.682],[1.297,.896,-1.682],[.012,.008,.484,.989])
  bambooPillow(m,3.57,.896,-.94)
  foldedCover(m)
  block(2.7,-.89,2.84,1.62,1.151)
  lattice(m,block,2.7,.62,3.09,b,2.7)
  m.box(-2.41,.628,-1.27,2.26,.81,.94,dark)
  m.box(-2.41,1.074,-1.27,2.33,.09,.982,lacquer)
  for(const u of [-3.11,-1.71])m.box(u,.886,-.778,.119,.304,.068,brass,'stone')
  silkWork(m)
  block(-3.986,-.74,.43,1.83,2.245)
  stool(m,block,-3.07,.238,-.16)
  block(-2.41,-1.27,2.33,.98,1.122)
  roof(m,block,8.95,4.44,3.92,1.46,289)
}
// The roof tucks underneath the inner gate and the chamber eaves.
// An open bay leads into the garden. A low rail backs the resting bench.
function passage(m,block){
  m.box(0,.054,0,5.76,.13,2.24,ash,'stone')
  block(0,0,5.76,2.24,.119)
  for(let i=0;i<19;i++)m.box(-2.727+i*.303,.139,0,.299,.04,2.11,i%3?oak:0x76422d)
  for(const x of [-2.64,.08,2.64]){
    for(const z of [-.88,.88])post(m,block,x,z,.119,2.79)
    m.box(x,2.41,0,.16,.183,2.32,dark)
  }
  m.box(1.36,.551,-.815,2.53,.107,.44,oak)
  for(const x of [.48,2.28])m.box(x,.343,-.811,.126,.38,.398,dark)
  for(const y of [.68,1.064])m.box(1.36,y,-.964,2.53,.082,.1,lacquer)
  for(let j=1;j<12;j++)m.box(.08+j*.211,.873,-.964,.041,.38,.052,oak)
  block(1.36,-.814,2.53,.446,1.105)
  lamp(m,.46,-1.04,2.72)
  m.box(0,2.715,0,5.76,.127,2.08,oak)
  for(const z of [-.88,.88])m.box(0,2.55,z,5.76,.22,.185,lacquer)
  rafterEnds(m,5.76,1.04,2.79,1,.38,false)
  tiledRoof(m,6.12,2.86,.61,'porch',2.79,0,null,false,0,0,false,297)
  block(0,0,6.12,2.86,3.4,2.31)
}
// South return. Local +Z looks north across the stones, +X towards the hall.
// Leave the two end bays open for the hall stair and the chamber threshold.
function southReturn(m,block){
  const h=2.96,frames=[-4.18,-1.94,.74,3.16],back=-1.12,front=1.08
  for(const x of frames){
    post(m,block,x,x===frames[0]?1.42:front,0,h)
    // Turn the outer arm towards the chamber rather than into the walk.
    m.face(2)
    post(m,(u,v,...args)=>block(-u,-v,...args),-x,-back,0,h)
    m.face(0)
    m.box(x,h-.367,.056,.157,.172,2.88,dark)
  }
  for(const z of [front,back]){
    m.box(-.4,h-.22,z,8.09,.213,.195,lacquer)
    m.box(-.4,h-.094,z,8.21,.074,.253,oak)
  }
  // Stone border and staggered pavers run to the raised timber deck.
  for(const s of sides)m.box(-.05,.021,s*1.202,8.95,.056,.191,ash,'stone')
  for(let i=0;i<3;i++){
    const n=i===1?10:11
    for(let j=0;j<n;j++)m.box(-4.51+(j+.5)*8.92/n,.016,i*.731-.731,8.92/n-.013,.058,.717,(j+i)%4?ash:0x877d6c,'stone')
  }
  block(-.05,0,8.95,2.59,.049)
  // A single viewing bay. Four joined lozenges sit between the handrails.
  const centre=-.6
  for(const y of [.235,.845])m.box(centre,y,front,2.62,.095,.142,lacquer)
  for(let i=0;i<4;i++){
    const x=centre+(i-1.5)*.604
    for(const s of sides)for(const t of sides)
      m.beam([x+s*.3,.54,front],[x,.54+t*.263,front],.045,.061,oak)
    m.box(x,.54,front,.088,.53,.078,dark)
  }
  block(centre,front,2.62,.155,.895)
  lamp(m,.45,1.27,h-.14)
  m.box(0,h-.052,0,8.77,.109,2.52,oak)
  rafterEnds(m,8.43,1.17,h, .465,.31,false)
  tiledRoof(m,9.16,3.27,.582,'porch',h,0,null,false,0,0,false,299)
  block(0,0,9.16,3.27,h+.582,h-.46)
}
// A copyist's desk across the north window, a separate service room on
// the opposite side of the planting. The kitchen opens onto the guest path.
function northRoom(m,block,study){
  const w=study?4.76:3.72,d=study?6.14:3.38,b=study?.24:.2,h=study?3.68:3.17
  const side=w/2-.16,front=d/2-.17
  m.box(0,b/2,0,w,b,d,ash,'stone')
  block(0,0,w,d,b)
  const boards=Math.ceil(d/.26)
  for(let j=0;j<boards;j++)m.box(0,b+.011,d*((j+.5)/boards-.5),w-.26,.022,d/boards-.006,j%3?oak:0x75503a)
  m.box(0,h/2,-front,w-.17,h,.2,cream,'lime')
  block(0,-front,w-.17,.2,h)
  for(const s of sides){
    m.face(s>0?1:3,s*side,0)
    if(study&&s<0)m.box(0,h/2,0,d-.32,h,.2,cream,'lime')
    else lightBay(m,0,0,d-.32,b,h)
    m.face(0)
    block(side*s,0,.21,d-.32,h)
    post(m,block,side*s,front,b,h)
    if(study){
      lattice(m,block,s*1.64,front,1.125,b,h)
      m.box(1.071*s,(h+b)/2,front,.129,h-b,.218,lacquer)
    }else{
      m.box(s*1.411,1.163,front,.135,1.9,.91,oak)
      block(s*1.411,front,.135,.91,2.12)
      for(const y of [.398,1.273,2.023])m.box(s*1.411,y,front,.159,.068,.931,dark)
    }
    lamp(m,s*(side-.35),front+.377,h-.287)
  }
  roof(m,block,w,d,h,study?1.39:1.06,study?393:397)
  return b+.022
}

function scoreRoom(m,block){
  const b=northRoom(m,block,true)
  // Slotted shelves, bound volumes and rolled scores under the west wall.
  for(const x of [-1.64,-.55,.55,1.64])m.box(x,b+1.065,-2.447,.09,2.13,.608,dark)
  for(let j=0;j<4;j++){
    const y=b+.181+.473*j
    m.box(0,y,-2.447,3.376,.062,.632,oak)
    for(let i=-1;i<=1;i++){
      const x=1.09*i
      if((i+j)%2)volumes(m,x,y+.031,-2.436,2+(i+j+1)%3,j===3?lacquer:bronze)
      else for(let t=-2;t<=2;t++){
        const u=x+.164*t
        m.beam([u,y+.12,-2.725],[u,y+.12,-2.183],.133,.133,cream,'wood',true)
        m.box(u,y+.12,-2.171,.061,.064,.097,dark)
      }
    }
  }
  m.box(0,b+2.121,-2.45,3.52,.087,.682,lacquer)
  block(0,-2.45,3.54,.69,b+2.17)
  mat(m,.168,b+.018,-.227,2.76,2.911)
  const y=table(m,.305,b+.044,-.06,1.962,.918)
  block(.305,-.06,1.962,.918,y)
  stool(m,block,.72,b+.044,-1.096)
  // Unrolled music copy between two winding rods. Abstract ink marks, no
  // claim to reconstruct a particular score or the resident's handwriting.
  m.box(.32,y+.007,0,1.043,.014,.61,0xe9d3a6,'fibrePaper')
  for(const s of sides){
    const x=.32+s*.514
    m.beam([x,y+.037,-.352],[x,y+.037,.352],.031,.031,dark,'wood',true)
    m.beam([x,y+.037,-.307],[x,y+.037,.307],.073,.073,cream,'wood',true)
  }
  for(let i=0;i<9;i++)for(let j=0;j<6-(i%3);j++){
    const x=-.06+i*.091,z=-.21+j*.08
    m.box(x,y+.017,z,.034,.006,.011,deep)
    m.box(x+.012,y+.017,z+.014,.008,.006,.027,deep)
    if((i+j)%3)m.box(x-.008,y+.017,z+.033,.023,.006,.008,deep)
  }
  m.lathe(-.43,y,-.192,[[.112,0],[.123,.043],[.098,.051],[.089,.033],[0,.032]],deep,'stone',14)
  m.beam([-.416,y+.019,-.02],[-.342,y+.029,.307],.018,.018,oak,'wood',true)
  m.face(1,1.061,0)
  volumes(m,0,y,0,2,bronze)
  m.face(0)
  m.face(1,-2.093,0)
  m.box(0,1.917,0,1.189,1.944,.082,dark)
  m.panel('loom',0,1.917,.045,1.098,1.852,cream,[.265,.035,.491,.946])
  m.face(0)
}

// The cook can reach bowls over the serving table, hang a split-bamboo
// strainer to dry, and take the fan from the hearth end of the same rail.
function teaRack(m,block){
  const cane=0xc59958,reed=0x997041
  m.box(-.14,2.238,-1.365,2.76,.108,.114,oak)
  for(const x of [-1.37,-.637,1.094]){
    m.box(x,2.238,-1.3,.05,.047,.038,brass)
    m.box(x,2.126,-1.388,.093,.474,.07,dark)
  }
  m.box(-1,1.765,-1.244,.972,.056,.35,oak)
  for(const x of [-1.37,-.637]){
    m.box(x,1.886,-1.366,.058,.768,.1,dark)
    m.beam([x,1.49,-1.37],[x,1.738,-1.105],.056,.052,oak,'wood',true)
  }
  block(-1,-1.244,.972,.35,1.793,1.465)
  for(let i=0;i<4;i++){
    const x=-1.325+i*.217
    m.lathe(x,1.793,-1.234,[[.041,0],[.041,.016],[.063,.03],[.094,.082],
      [.096,.089],[.087,.089],[.077,.065],[.048,.033],[0,.026]],i===2?bronze:0xb6bca4,'glaze',14)
  }
  function peg(x,span=.058){
    m.beam([x,2.242,-1.36],[x,2.28,-1.186],.031,.031,dark,'wood',true)
    for(const s of sides)m.beam([x+s*span,2.131,-1.246],[x,2.285,-1.23],.012,.011,reed)
  }
  function weave(x,y,rx,ry){
    const point=a=>[x+rx*Math.sin(a),y+ry*Math.cos(a),-1.249]
    for(let i=0;i<24;i++)m.beam(point(i*Math.PI/12),point((i+1)*Math.PI/12),.042,.031,reed)
    for(let i=-8;i<=8;i++){
      const t=i/9,h=Math.sqrt(1-t*t)
      m.box(x+rx*t,y,-1.256,rx*.094,ry*h*2,.01,i%3?cane:reed)
      m.box(x,y+ry*t,-1.245,rx*h*2,ry*.086,.012,i%3?reed:cane)
    }
  }
  peg(-.092)
  weave(-.092,1.816,.332,.332)
  peg(.457,.013)
  m.beam([.457,2.15,-1.251],[.404,1.561,-1.235],.039,.031,oak,'wood',true)
  m.lathe(.398,1.489,-1.227,[[0,0],[.069,.013],[.111,.067],[.112,.085],[.1,.085],
    [.088,.055],[.054,.028],[0,.02]],reed,'wood',12)
  peg(.879,.012)
  weave(.879,1.687,.184,.205)
  m.beam([.88,2.138,-1.245],[.88,1.571,-1.219],.03,.031,dark,'wood',true)
  for(let i=-2;i<=2;i++)m.beam([.88,1.883,-1.217],
    [.88+.064*i,1.507+.011*i*i,-1.216],.012,.013,reed)
}

function teaKitchen(m,block){
  const b=northRoom(m,block,false)
  teaRack(m,block)
  const y=table(m,-1.12,b,-.28,.88,1.823)
  block(-1.12,-.28,.88,1.823,y)
  teaService(m,-1.12,y,.233)
  for(const x of [-1.335,-1.021]){
    m.lathe(x,y,-.68,[[.103,0],[.116,.025],[.128,.239],[.11,.277],[.072,.286],[.084,.316],[0,.316]],bronze,'glaze',14)
    m.lathe(x,y+.316,-.68,[[.09,0],[.094,.043],[.026,.059],[0,.082]],oak,'wood',12)
  }
  // Brick firebox with open fuel recess and a lidded kettle.
  for(const x of [.711,1.399])m.box(x,b+.309,-.899,.215,.618,.86,0x946446,'stone')
  m.box(1.055,b+.315,-1.232,.483,.63,.184,deep,'stone')
  for(let j=-1;j<2;j++)m.beam([1.055+j*.123,b+.073,-1.138],[1.055+j*.14,b+.073,-.361],.109,.112,oak,'wood',true)
  m.box(1.055,b+.683,-.899,1.016,.175,.971,ash,'stone')
  m.lathe(1.055,b+.771,-.899,[[.246,0],[.274,.021],[.241,.075],[.21,.091],[.23,.263],[.153,.344],[.165,.377],[.044,.416],[.045,.469],[0,.469]],deep,'stone',18)
  m.beam([.875,b+1.01,-.899],[.719,b+1.157,-.899],.07,.076,deep,'stone',true)
  for(let i=0;i<10;i++){
    const handle=a=>[1.055+.213*Math.cos(a*.31416),b+1.036+.342*Math.sin(a*.31416),-.899]
    m.beam(handle(i),handle(i+1),.026,.028,bronze,'stone',true)
  }
  block(1.055,-.865,1.016,1.053,b+1.32)
  m.lathe(1.21,b,.57,[[.219,0],[.334,.411],[.311,.622],[.339,.652],[.32,.688],[.274,.678],[.283,.512],[0,.48]],0x644835,'glaze',18)
  m.lathe(1.21,b+.575,.57,[[.285,0],[0,.001]],bronze,'glaze',18)
  block(1.21,.57,.65,.66,b+.69)
}

function grounds(m,block){
  // Notch the southeast corner around the public fire watch. Its south
  // staircase and the east-west lane behind the residence remain public.
  function wall(x,z,w,d,h=2.64){
    m.box(x,h/2,z,w,h,d,cream,'lime')
    m.box(x,.225,z,w+.091,.45,d+.091,ash,'stone')
    m.box(x,h,z,w+.17,.154,d+.17,dark)
    coping(m,x,z,w,d,h)
    block(x,z,w,d,h+.45)
  }
  wall(-216.75,24.87,31.8,.32)
  wall(-232.5,36.15,.34,22.58)
  wall(-220.95,47.33,23.42,.33)
  wall(-209.45,42.46,.3,9.96)
  wall(-205.25,37.59,8.61,.32)
  wall(-201.1,36.71,.32,1.77)
  wall(-201.1,26.51,.32,3.42)
  wall(-212.96,29.24,.32,8.7)
  // Terminate the partition against the wing. A continuous wall here
  // would run inside the room and conceal the freestanding silk rail.
  wall(-212.96,39.39,.32,6.01)
  wall(-212.96,46.89,.32,.93)
  // A low, solid shadow wall with inset stone and a tiled coping.
  wall(-208.59,31.79,.42,3.73,2.5)
  m.box(-208.363,1.43,31.79,.045,1.61,2.97,0x756953,'stone')
  m.box(-208.331,1.43,31.79,.029,1.483,2.84,0xc9b489,'lime')
  for(const [x,z,w,d] of [[-203.87,32,5.3,2.28],[-205.92,33.92,1.77,4.03],[-212.25,35,10.9,1.98],
      [-218.41,36.23,2.28,4.44],[-221.43,37.55,4.98,2.55],[-217.3,40.16,2.18,3.84]]){
    const n=Math.ceil(Math.max(w,d)/.65)
    for(let j=0;j<n;j++){
      const u=(j+.5)/n-.5
      m.box(x+(w>d?w*u:0),.009+j*.00012,z+(w>d?0:d*u),w>d?w/n-.017:w,.05,w>d?d:d/n-.017,j%4?ash:0x887f6e,'stone')
    }
  }
  riverRelief(m)
  // A planted basin. Keep the tall shoulder west, clear of the inner gate.
  m.lathe(-220.15,.014,29.46,[[2.19,0],[2.27,.19],[2.23,.261],[2.055,.261],[2.055,.18],[0,.18]],ash,'stone',16)
  m.lathe(-220.15,.196,29.46,[[2.06,0],[1.82,.053],[0,.07]],0x675640,'stone',16)
  block(-220.15,29.46,3.95,3.95,.273)
  for(const [x,z,h,r,lean] of [
    [-221.13,30.32,1.79,.51,.27],[-221.53,29.67,1.13,.36,-.1],
    [-220.45,30.59,.94,.45,-.19],[-219.62,30.83,.47,.33,.11],
    [-218.69,29.34,.76,.37,-.17],[-219.08,29.67,.39,.29,.08]
  ]){
    // Offset fractured ledges instead of turning each stone on a lathe.
    let prev
    for(const [t,w] of [[0,1],[.27,.84],[.39,.89],[.62,.57],[.68,.65],[.88,.39],[1,0]]){
      const ring=Array.from({length:8},(_,i)=>{
        const a=i*Math.PI/4+h,d=r*w*(1+.26*Math.sin(5*a+t*3))
        return [x+t*lean+d*Math.sin(a),.19+h*t+.127*Math.cos(a+h)*w,z+d*.79*Math.cos(a)]
      })
      if(prev)for(let i=0;i<8;i++){
        const j=(i+1)%8
        m.quad('stone',t<.38?0x535340:0x817e70,prev[i],prev[j],ring[j],ring[i])
      }
      prev=ring
    }
    block(x+lean*.5,z,r*1.85,r*1.54,h+.19)
  }
}
export function dengResidence({homes,trees,plants,materials,obstacle,structures}){
  const tree=place(trees,plants.tree('scholar',267),-220.27,.21,28.88,1.14)
  tree.scale.multiplyScalar(.68)
  obstacle(-220.27,28.88,.49,.49,3.4)
  for(const [x,z,size] of [[-221.42,29.05,.59],[-220.86,29.79,.32],[-219.49,29.32,.58],[-219.88,30.36,.46],[-220.96,28.32,.31]]){
    place(trees,plants.tree('understory',267),x,.24,z,z*3).scale.multiplyScalar(size)
  }
  function part(name,x,z,side,build,w,d){
    const m=meshWriter(materials,2863+side)
    const yaw=side*Math.PI/2,c=Math.round(Math.cos(yaw)),s=Math.round(Math.sin(yaw))
    build(m,(u,v,a,b,h,min=0)=>obstacle(x+c*u+s*v,z-s*u+c*v,s?b:a,s?a:b,h,min))
    lineResidence(homes,materials,name,x,z,side)
    place(homes,m.finish(name),x,0,z,yaw)
    if(w)structures.push({x,z,w:s?d:w,d:s?w:d,sign:build===gate?name:'',kind:'hall',floors:1,ward:true})
  }
  part('邓枢密宅',-201.1,32,1,gate,7.83,3.16)
  part('邓宅·候见房',-207.72,26.73,0,porter,6.93,3.2)
  part('邓宅·听琴堂',-227.83,37.55,1,musicHall,10.68,6.54)
  part('邓宅·谱斋',-227.61,28.42,1,scoreRoom,4.76,6.14)
  part('邓宅·茶灶间',-215.27,27.85,0,teaKitchen,3.72,3.38)
  part('邓宅·南卧房',-216.81,44.37,2,southWing,8.95,4.44)
  part('邓宅·听雨廊',-214.56,39.26,3,passage)
  part('邓宅·南窗廊',-220.27,40.75,2,southReturn)
  part('邓宅·折庭',0,0,0,grounds)
  part('邓宅·内门',-212.96,35,1,(m,block)=>{
    for(const s of sides)post(m,block,1.41*s,0,0,3.42)
    m.box(0,3.09,0,3.22,.386,.34,lacquer)
    roof(m,block,3.42,.99,3.42,.962,291)
  })
}
