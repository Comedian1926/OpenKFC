// Dongjing Meng Hua Lu, III, "Fire prevention" lists implements kept
// in official buildings below the lookout. A compact store under the
// tower is an interpretation for this corner, not a garrison floor plan.
const brick=0x9e9688,stone=0xa39c8b,oak=0x80533a,dark=0x442d20,iron=0x504942
const sides=[-1,1]

function bucket(m,x,z,k){
  const ring=(y,r,h)=>m.lathe(x,y*k,z,[[r*k,0],[r*k,h*k]],iron,'iron',16)
  m.lathe(x,0,z,[[.209,0],[.288,.557],[.26,.557],[.182,.054],[0,.054]].map(p=>p.map(v=>v*k)),oak,'wood',16)
  for(const h of [.089,.446])ring(h,.218+.14*h,.044)
  for(const s of sides)m.box(x+s*.285*k,.655*k,z,.041*k,.429*k,.069*k,dark)
  m.beam([x-.314*k,.85*k,z],[x+.314*k,.85*k,z],.061*k,.061*k,oak,'wood',true)
}
function fork(m,x,z,h){
  m.lathe(x,.688,z,[[.031,0],[.026,h]],0x936438,'wood',8)
  m.lathe(x,h+.57,z,[[.038,0],[.038,.175]],iron,'iron',8)
  for(const s of sides){
    const elbow=[x+s*.124,h+.83,z]
    m.beam([x,h+.72,z],elbow,.037,.044,iron,'iron')
    m.beam(elbow,[x+s*.15,h+1.077,z],.033,.034,iron,'iron',true)
  }
}
export function coil(m,x,y,w,h,turns,swing){
  // Wind continuously from the wall towards the aisle. Weight pulls the
  // bight down from the peg. Lash the upper turns and leave a loose end.
  const z=.13,rope=0xf3ce8c
  m.box(x,y,z-.03,.069,.074,.414,dark)
  m.box(x,y+.034,.296,.069,.142,.046,oak)
  const line=(a,b,t=.03)=>m.beam(a,b,t,t,rope,'detail:reed',true)
  function point(i){
    const t=i/20,a=t*2*Math.PI,d=(1-Math.cos(a))/2
    return [x+w*(.72+.32*d)*Math.sin(a)+swing*d,
      y+.056-(h+.016*Math.sin(t*3.6))*d,.068+.031*t]
  }
  for(let i=0;i<turns*20;i++)line(point(i),point(i+1))
  let p=point(turns*20)
  for(const next of [[x+.095,y+.016,.256],[x+.118,y-.122,.27],
    [x+.061,y-.24,.253],[x+.052+swing,y-h*.78,.243],[x+.095+swing,y-h-.109,.221]]){
    line(p,next)
    p=next
  }
  for(const s of sides)m.box(x+s*w*.774,y-.144,z+.013,.049,.075,turns*.032+.06,0x80522e,'detail:wood')
}
export function fireRoom(m,block){
  function solid(x,y,z,w,h,d,tint,layer){
    m.box(x,y,z,w,h,d,tint,layer)
    block(x,z,w,d,y+h/2,y-h/2)
  }
  solid(0,.31,0,6,.62,6,stone,'stone')
  for(let j=0;j<2;j++){
    const z=3.22+.44*j,h=(2-j)*.62/3
    solid(0,h/2,z,2.51,h,.44,stone,'stone')
    m.box(0,h-.035,z+.208,2.55,.069,.09,0x918879,'stone')
  }
  // No screen behind the entry. Carry the brickwork over the door
  // on a heavy lintel and admit daylight through three deep reveals.

  for(const s of sides){
    solid(s*1.8,2.06,2.2,1.2,2.88,.4,brick,'brick')
    m.box(s*1.18,1.96,2.21,.17,2.68,.56,dark)
    m.box(s*1.18,.784,2.21,.218,.328,.598,stone,'stone')
    // Open door leaves are folded against the inner returns.
    m.box(s*1.214,1.96,1.422,.101,2.64,1.13,oak)
    block(s*1.214,1.422,.101,1.13,3.28,.62)
    for(const y of [.81,1.95,3.04])m.box(s*1.156,y,1.422,.053,.083,1.13,iron,'iron')
  }
  solid(0,3.382,2.2,2.4,.236,.55,dark,'wood')
  for(const side of [1,2,3]){
    m.face(side)
    const edge=side===2?2:2.4,half=side===2?.78:.56
    for(const s of sides){
      m.box(s*(edge+half)/2,2.06,2.2,edge-half,2.88,.4,brick,'brick')
      m.box(s*half,2.35,2.2,.088,1.29,.49,oak)
      m.box(0,2.35+s*.65,2.2,half*2+.21,.094,.55,dark)
    }
    m.box(0,1.16,2.2,half*2,1.08,.4,brick,'brick')
    m.box(0,3.25,2.2,half*2,.5,.4,brick,'brick')
    for(let j=-3;j<=3;j++)m.box(j*half/4,2.35,2.22,.042,1.29,.059,oak)
    m.box(0,2.35,2.18,2*half,.051,.041,dark)
  }
  m.face(0)
  block(0,-2.2,4,.4,3.5,.62)
  for(const s of sides)block(s*2.2,0,.4,4.8,3.5,.62)
  for(const z of [-1.72,-.59,.59,1.72])m.box(0,3.394,z,4,.212,.18,oak)
  // Rear desk with stitched registers, inkstone and brushes.
  solid(0,1.424,-1.596,2.12,.098,.704,oak,'wood')
  block(0,-1.596,2.12,.704,1.424,.62)
  for(const s of sides){
    for(const z of [-1.862,-1.328])m.box(s*.928,1.015,z,.104,.79,.104,dark)
    m.box(s*.928,.83,-1.595,.085,.09,.573,oak)
  }
  for(let j=0;j<3;j++){
    m.box(.64,1.504+j*.057,-1.62,.49,.054,.331,0xc9ad7b,'mulberry')
    m.box(.64,1.531+j*.057,-1.62,.509,.011,.343,0x525442)
  }
  m.box(-.13,1.48,-1.56,.68,.012,.416,0xd6bd86,'mulberry')
  for(let j=0;j<8;j++){
    m.box(-.422+j*.083,1.487,-1.56,.002,.002,.367,0x875344,'detail:wood')
  }
  for(let j=0;j<3;j++)m.box(-.13,1.487,-1.718+j*.158,.582,.002,.002,0x875344,'detail:wood')
  m.box(-.77,1.499,-1.481,.227,.051,.16,iron,'stone')
  for(const x of [-.63,-.793])m.beam([x,1.486,-1.849],[x+.054,1.486,-1.597],.014,.015,oak,'detail:wood',true)
  // West rack, facing the aisle.
  m.face(1,-1.84,-.636)
  for(const y of [.654,1.88])m.box(0,y,0,2.37,.075,.308,dark)
  for(const x of [-1.119,1.119])m.box(x,1.403,0,.095,1.566,.277,oak)
  for(let i=0;i<4;i++)fork(m,-.889+.434*i,.05,[1.89,2.01,1.78,1.93][i])
  for(const x of [.656,.958]){
    m.box(x,1.268,.042,.054,1.15,.054,oak)
    m.box(x,1.754,.062,.268,.165,.07,iron,'iron')
    m.box(x-.116,1.754,.062,.05,.212,.082,0x908e81,'iron')
  }
  m.face(3,1.84,-.636)
  for(const s of sides){
    m.box(s*1.09,1.446,0,.116,1.652,.131,oak)
    m.box(s*1.09,.692,0,.176,.144,.254,dark)
    m.beam([s*1.09,1.685,0],[s*.73,2.12,0],.073,.079,oak)
  }
  m.box(0,2.13,0,2.313,.159,.122,oak)
  m.box(0,.876,0,2.18,.093,.091,dark)
  coil(m,-.672,2.13,.251,.861,5,.057)
  coil(m,.061,2.13,.307,.733,6,-.028)
  coil(m,.744,2.13,.203,.511,4,-.035)
  m.face(0)
  for(const s of sides)block(s*1.708,-.636,.584,2.37,3.17,.62)
  for(const [x,z,k] of [[-2.06,3.51,1.14],[-1.61,4.07,.82],[1.834,3.62,1]]){
    bucket(m,x,z,k)
    block(x,z,k*.61,k*.61,.89*k)
  }
}
