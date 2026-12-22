import {table,teaService,porcelain} from '../architecture/shops.js'

const cedar=0x87492f,oak=0x503025,reed=0xc99b54,ink=0x363638,blue=0x345365
const red=0xa73824,paper=0xe8dabb,jade=0x5a7e70,both=[-1,1]

// A standing frame holds the drum off the sill. Laced hide around the
// bulge, two stud rings and crossed beaters on the return.
function drum({m,n,block},x,y){
  for(const t of both){
    m.box(x+t*.83,y+1.08,0,.14,2.16,.16,cedar)
    m.box(x+t*.83,y+.09,0,.27,.18,1.47,oak)
    n.beam([x+t*.83,y+.14,t*.65],[x+t*.83,y+.92,0],.09,.09,cedar)
    m.box(x,y+.84,t*.42,1.8,.16,.15,oak)
    n.beam([x-t*.83,y+2.06,0],[x+t*.25,y+2.25,.09],.05,.05,reed,'wood',true)
  }
  m.lathe(x,y+.77,0,[[.54,0],[.67,.31],[.69,.52],[.64,.83],[.54,1.01],[0,1.01]],red,'wood',20)
  m.lathe(x,y+1.78,0,[[.55,0],[.55,.04],[0,.04]],paper,'paper',20)
  for(let i=0;i<18;i++){
    const point=(j,h,r)=>[x+r*Math.cos(j*Math.PI/9),y+h,r*Math.sin(j*Math.PI/9)]
    for(const t of both){
      n.beam(point(i,1.28,.702),point(i+t*.5,1.28+t*.41,.61),.031,.032,reed)
      n.beam(point(i,1.28+t*.44,.56),point(i,1.28+t*.44,.627),.06,.06,reed,'stone',true)
    }
  }
  block(x,0,1.94,1.48,y+2.2,y)
}

function writing({m,n,block},x,y,z,kind){
  const seal=kind==='sign',h=table(m,x,y,z,1.86,1.16,seal)
  block(x,z,1.86,1.16,h+.18,y)
  if(kind==='tea'){teaService(n,x,h,z);return}
  // Mount a ruled sheet between two rollers. Both desks in the hearing
  // hall face the same case, with a red seal and an inkstone on each.
  m.box(x,h+.021,z,1.04,.035,.71,paper,'paper')
  for(const t of both)n.beam([x+t*.52,h+.058,z-.43],[x+t*.52,h+.058,z+.43],.084,.085,reed,'wood',true)
  for(let i=-4;i<=4;i++)n.box(x+i*.095,h+.042,z,.011,.007,.49-.035*(i%3),ink)
  m.box(x-.716,h+.048,z-.14,.237,.096,.36,ink,'stone')
  m.box(x+.72,h+.045,z+.08,.224,.09,.223,seal?red:blue)
  if(seal){
    n.lathe(x+.72,h+.09,z+.08,[[.064,0],[.047,.074],[.07,.125],[0,.125]],reed,'stone',8)
    n.box(x+.34,h+.046,z+.21,.115,.01,.1,red)
  }else{
    n.lathe(x+.72,h+.09,z+.08,[[.078,0],[.092,.18],[.074,.18]],jade,'glaze',10)
    for(let i=-1;i<=1;i++)n.beam([x+.72,h+.1,z+.08],[x+.72+.08*i,h+.48,z+.11],.024,.024,reed)
  }
}

// Tall open pigeonholes have a different silhouette from the tagged
// return bags. Each packet has two exposed roller ends and a tie.
function pigeonholes({m,n,block},x,y,z,count,bags=false){
  const h=count*.51+.18
  // Turn the open faces towards the cross aisle, including the end-on
  // lockers at the porter and the carry passage.
  const side=z>0?2:z<0?0:x>0?3:1
  const swap=side%2
  block(x,z,swap?.85:1.94,swap?1.94:.85,y+h,y)
  for(const out of [m,n])out.face(side,x,z)
  x=z=0
  m.box(x,y+h/2,z-.347,1.84,h,.072,oak)
  for(const t of both)m.box(x+t*.92,y+h/2,z,.092,h,.78,cedar)
  for(let j=0;j<=count;j++){
    const a=y+.134+j*.51
    m.box(x,a,z,1.87,.078,.76,cedar)
    if(j===count)continue
    for(let k=-1;k<=1;k++){
      const u=x+k*.586
      if(k!==1)m.box(u+.293,a+.25,z,.046,.49,.718,oak)
      if((j+k+4)%6===0)continue
      if(bags){
        m.box(u,a+.228,z,.38,.37,.51,j%2?jade:blue,'loom')
        n.box(u,a+.26,z,.396,.044,.53,reed)
      }else for(const t of both){
        n.beam([u+t*.105,a+.159,z-.28],[u+t*.105,a+.159,z+.327],.184,.22,paper,'paper',true)
        n.box(u+t*.105,a+.159,z+.349,.103,.102,.078,oak)
        n.box(u+t*.105,a+.159,z+.11,.193,.231,.052,red)
      }
      n.box(u,a,z+.4,.205,.088,.041,reed)
    }
  }
  for(const out of [m,n])out.face(0)
}

function bench({m,block},x,y,z,w,bed=false){
  m.box(x,y+.42,z,w,.115,.52,cedar)
  for(const t of both)m.box(x+t*(w/2-.22),y+.19,z,.16,.38,.43,oak)
  if(!bed)block(x,z,w,.52,y+.48,y)
}

export function prefectureRooms(kit,l){
  const {m,n,block}=kit,[y,upper]=l.deck
  switch(l.use){
    case 'gate':
      drum(kit,3.28,y)
      // A slotted rack for the red and black procession staves.
      for(const h of [.12,1.23])m.box(-3.36,y+h,0,2.17,.17,.39,oak)
      for(let j=-3;j<=3;j++){
        const x=-3.36+j*.285
        m.box(x,y+1.44,0,.075,2.82,.075,j%2?red:ink)
        n.lathe(x,y+2.85,0,[[.09,0],[.12,.16],[0,.32]],reed,'stone',6)
      }
      block(-3.36,0,2.17,.39,y+3.2,y)
      break
    case 'shelter':
      for(const t of both)bench(kit,2.11*t,y,-.96,3.53)
      writing(kit,2.7,y,.16,'tea')
      porcelain(m,-3.36,y,.37,.38,.82,jade)
      block(-3.36,.37,.76,.76,y+.88,y)
      break
    case 'petition':
      writing(kit,-2.8,y,0,'ink')
      pigeonholes(kit,2.82,y,-.85,3,true)
      break
    case 'inner':
      // Suspended bronze call bell and wooden striker.
      for(const t of both)m.box(-2.91+t*.76,y+1.42,0,.16,2.84,.19,oak)
      m.box(-2.91,y+2.79,0,1.88,.2,.22,red)
      m.lathe(-2.91,y+.92,0,[[.63,0],[.64,.12],[.53,.18],[.45,1.1],[.16,1.28],[.09,1.84]],0x847343,'stone',16)
      for(const h of [1.32,1.47,1.86])n.lathe(-2.91,y+h,0,[[.55,0],[.55,.04]],reed,'stone',16)
      n.beam([-2.91,y+1.2,.74],[-2.91,y+1.2,1.45],.13,.13,cedar,'wood',true)
      for(const z of [.8,1.4])n.beam([-2.91,y+2.86,0],[-2.91,y+1.24,z],.034,.034,oak)
      block(-2.91,.47,1.75,2.02,y+2.96,y)
      bench(kit,2.86,y,0,2.02)
      break
    case 'sign':
      for(const t of both){
        writing(kit,2.82*t,y,0,'sign')
        bench(kit,2.82*t,y,-1.04,1.73)
        // A pair of freestanding folded screens frames the open axis.
        const x=2.83*t
        for(let j=-1;j<=1;j++){
          const a=x+j*.81,z=-2.32+.23*Math.abs(j)
          m.box(a,y+1.3,z,.82,2.2,.09,j?jade:blue,'loom')
          for(const s of both){
            m.box(a+s*.39,y+1.24,z,.062,2.48,.142,oak)
            m.box(a,y+1.31+s*1.08,z,.82,.078,.15,reed)
          }
          n.box(a,y+1.38,z+.059,.58,1.62,.034,paper,'paper')
          n.box(a,y+.72,z+.082,.14,.135,.025,red)
        }
        block(x,-2.21,2.49,.45,y+2.49,y)
      }
      break
    case 'check':
      // Twin stacks and a high rail for the matching halves of tallies.
      writing(kit,-2.78,y,0,'ink')
      for(const t of both)m.box(-2.78+t*.87,y+1.29,-.41,.088,1.06,.094,oak)
      m.box(-2.78,y+1.78,-.41,1.89,.09,.09,oak)
      for(let i=-3;i<=3;i++)for(const t of both){
        const x=-2.78+i*.225+t*.044
        n.box(x,y+1.52,-.41,.075,.5,.056,t>0?reed:cedar)
        n.box(x,y+1.44+.035*i,-.375,.078,.035,.03,red)
      }
      pigeonholes(kit,2.7,y,-.95,2)
      break
    case 'relay':
      pigeonholes(kit,2.73,y,0,3,true)
      bench(kit,-2.8,y,.12,1.84)
      break
    case 'vault':
      pigeonholes(kit,-2.84,y,2.28,3)
      pigeonholes(kit,2.83,upper,2.29,5)
      pigeonholes(kit,0,upper,-1.38,4)
      break
    case 'dorm':
      writing(kit,-2.78,y,1.91,'tea')
      pigeonholes(kit,2.83,y,2.58,2,true)
      for(const t of both){
        const x=t*2.78
        bench(kit,x,upper,1.91,2.35,true)
        m.box(x,upper+.47,1.91,2.39,.16,1.32,oak)
        m.box(x,upper+.59,1.91,2.26,.11,1.26,reed,'reed')
        n.box(x+t*.82,upper+.74,1.91,.32,.21,.69,paper,'loom')
        n.box(x-t*.52,upper+.74,1.91,.91,.21,1.24,blue,'loom')
        block(x,1.91,2.39,1.32,upper+.85,upper)
      }
      break
    case 'west':
      pigeonholes(kit,-2.35,y,0,3)
      writing(kit,2.35,y,0,'ink')
      break
  }
}
