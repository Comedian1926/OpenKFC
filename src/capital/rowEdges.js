import {meshWriter} from '../architecture/mesh.js'
import {rng} from '../craft.js'
import {facing,yawOf} from './bearing.js'
import {addressKey} from './trades.js'
import {streetBody} from './rowVolumes.js'
import {streetHome} from './rowHouses.js'
import {flake,tuft} from './southwestGround.js'

// A narrow crossing, a broken course and a landing worn nearly level
// with the earth. Leave the road itself and the stall footings alone.
const steps=[
  [[-.45,.19,.62,.35,-.07],[.161,.143,.548,.316,.08],[.59,.18,.245,.253,.27],
   [-.048,.569,.71,.43,-.172],[.448,.539,.168,.227,.3],[-.331,.974,.417,.274,-.692]],
  [[-.61,.093,.327,.222,.071],[-.062,.26,.716,.502,-.174],[.58,.223,.487,.403,.082],
   [.27,.769,.552,.416,.316],[.693,.688,.214,.342,.27],[.26,1.156,.306,.127,-.092]],
  [[-.48,.201,.401,.452,-.195],[.007,.157,.412,.269,.276],[.513,.129,.596,.347,.045],
   [-.337,.54,.159,.115,-.252],[.276,.581,.365,.261,-.075]]
]
const shale=[0x837764,0x948675,0xa49883,0x685c50,0x756556]
const greens=[0x4c5628,0x71713b,0x736f36,0x8d8841,0x5e632f,0x5d6d36]
function leaf(m,x,y,z,angle,size,slope,shade){
  const c=Math.cos(angle),s=Math.sin(angle)
  const at=(r,h,w)=>[x+size*(r*c-s*w),y+size*h,z+size*(r*s+c*w)]
  const a=at(0,-.046,0),b=at(.33,slope*.79,0),tip=at(.94,slope*.63,0)
  for(const side of [-1,1]){
    const l=at(.24,slope*.723,side*.103),r=at(.61,slope*.906,side*.14)
    // A folded midrib catches the light on one half. Close the faces
    // underneath so a low camera can see past the leaf into the gutter.
    for(const points of [[a,l,r,b],[b,r,tip,tip]]){
      const [p,q,u,v]=points
      m.quad('stone',shade,p,q,u,v,[0,0,.16,.22],side<0?.84:1)
      if(u===v)m.quad('stone',shade,q,p,u,u,[0,0,.16,.22],side>0?.74:.9)
      else m.quad('stone',shade,v,u,q,p,[0,0,.16,.22],side>0?.74:.9)
    }
  }
}

function pocket(m,rand,x,z,h,n){
  for(let i=0;i<n;i++){
    const a=i*2.398+rand(),r=.12*rand()
    leaf(m,x+r*Math.cos(a),-.014,z+r*Math.sin(a),a,
      h*(.53+rand()*.69),.44+.81*rand(),greens[Math.floor(rand()*greens.length)])
  }
}

export function edgeModel(art,i){
  const m=meshWriter(art),rand=rng(5663+i*2149)
  const color=()=>shale[Math.floor(rand()*shale.length)]
  if(i<3){
    for(const [x,z,w,d,angle] of steps[i])flake(m,rand,x,-.004,z,w,d,angle,color(),true)
    for(let j=0;j<7;j++){
      const w=.045+rand()*.094
      flake(m,rand,(i%2?-.84:.76)+.27*rand(),-.006,.1+rand()*.758,w,w*.65,rand()*2,color())
    }
  }else{
    // Local +Z looks away from a wall. Growth follows the damp edge
    // and breaks up at old shards of fired clay.
    const damp=i===3
    const clumps=damp?[[-.48,.017,.142],[-.17,.048,.218],[.136,.154,.372],[.525,.07,.192],[.969,.283,.082]]:
      [[-.808,.097,.115],[-.12,.015,.136],[.647,.133,.19],[1.22,.068,.117]]
    for(const [x,z,size] of clumps){
      if(size>.186)pocket(m,rand,x,z,size,damp?12:6)
      const count=damp?5:3
      for(let k=0;k<count;k++)tuft(m,rand,x+.34*(rand()-.5),-.012,z+.28*rand(),size*(.3+.69*rand()))
      const w=.06+rand()*.17
      flake(m,rand,x-.156,-.003,z+.213,w,w*.62,rand()*1.31,damp?color():0x925c3f)
    }
  }
  return m.finish(i<3?'巷口·旧踏石':'墙脚·阴湿处')
}

// The plants sit on the terrain, even where the house stands on a
// level foundation. Slope the small patch, preserving vertical height.
export function rowEdgeKits(art,batch,contactAt){
  const kits=Array.from({length:5},(_,i)=>batch(edgeModel(art,i),24,false))
  return (lot,form,transform,place)=>{
    const p=streetHome(lot,form),a=p.width/2,b=p.depth/2
    const {x,z}=streetBody(lot),[c,s]=facing(lot)
    const key=addressKey(lot.x,lot.z)
    function patch(id,u,v,angle,w,h,d){
      const px=x+c*u+s*v,pz=z-s*u+c*v
      const {dx,dz}=contactAt(px,pz)
      transform.position.set(px,-.032,pz)
      transform.rotation.y=yawOf(lot)+angle
      transform.scale.set(w,h,d)
      transform.updateMatrix()
      const e=transform.matrix.elements
      e[1]=e[0]*dx+e[2]*dz
      e[9]=e[8]*dx+e[10]*dz
      place(kits[id])
    }
    if(key%5!==1){
      const angle=(key>>>8)%9*.052-.187
      patch((key>>>17)%3,p.door,b+(p.style===4&&p.inset?.234:.943),angle,
        .847+.061*((key>>>5)%5),1,.752+((key>>>14)%5)*.083)
    }
    const side=p.door<0?1:-1
    const wet=(key>>>7)%4!==0
    const outer=wet?3:4
    // Let the eaves of one neighbour cast shade on the other. Avoid the
    // accessible centre line even when a porch opens onto the passage.
    if(p.mass||key%6!==0){
      const length=.676+((key>>>12)%6)*.098
      patch(outer,side*(a+.138),b-.59-((key>>>19)%6)*.24,side*Math.PI/2,
        length,.814+((key>>>22)%7)*.086,.76)
    }
    if(lot.roof.passage||((key>>>3)&3)===1){
      patch(wet?4:3,-side*(a+.154),b-(side>0?p.inset:0)-.467,-side*Math.PI/2,
        .727,.938,.811)
    }
    if(lot.roof.passage){
      const {x:u,z:v,d}=lot.roof.passage
      patch(2,u+.267,v+d/2,-.188,1.27,.758,.92)
      patch(4,u-1.327,v+.764,Math.PI/2,1.2,1.32,.961)
    }
  }
}
