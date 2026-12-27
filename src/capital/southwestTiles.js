import {families,halfWidth,halfDepth,height} from './roofPlan.js'
import {fittedProfiles} from './fittedProfiles.js'

// Linear gains over the original clay, not new material slots. Each patch
// is a short run of replacement courses on one pitch (metres before scale).
const finishes={
  酱灶长屋:{clay:[.91,.81,.72],age:.77,phase:7.14,patch:[2.83,2.81,1.19,1.26],fresh:[.57,.637,.694],
    // Renewed pans above the vent. [channel, first course, last course]
    relaid:[[8,4,7],[9,3,8],[10,1,7],[11,2,6],[12,2,3],[13,3,4],[18,2,2]]},
  竹灯门楼:{clay:[.755,.924,1.061],age:.41,phase:9.58,patch:[-3.77,2.63,1.02,1.441],fresh:[1.241,1.151,.993],
    relaid:[[-20,10,11],[-19,10,11],[-17,6,9],[-16,5,11],[-15,5,9],[-14,4,6],[-12,3,4],[-9,2,2]]},
  人字门厦:{clay:[.52,.79,1.21],age:.67,phase:1.25,patch:[-3.93,2.12,1.92,1.3],fresh:[1.04,.99,.88]},
  通檐廊:{clay:[1.09,.97,.85],age:.43,phase:3.64,patch:[3.58,2.55,1.71,1.64],fresh:[.42,.61,.81]},
  竹帘半廊:{clay:[.65,.87,.91],age:.92,phase:5.43,patch:[3.06,2.04,1.91,1.39],fresh:[1.18,1.19,1.12]},
  山面窗厦:{clay:[1.08,1.14,1.28],age:.31,phase:2.34,patch:[-.46,2.69,1.56,1.56],fresh:[.57,.65,.67]}
}
const clamp=v=>Math.max(0,Math.min(1,v))

// Damp pockets on the slopes next to the existing courtyard trees. Each
// ellipse is in the unscaled horizontal frame of a complete roof, so it
// crosses a hip without a change in tint or a mirrored patch at the back.
const shade={
  酱灶长屋:[[-6.32,.59,1.63,2.8],[-5.19,3.58,1.17,1.74],[-4.19,4.42,.79,.61]],
  竹灯门楼:[[-4.29,-3.91,2.49,2.15],[5.26,.23,1.46,2.03],[-2.648,4.62,.564,.97]],
  人字门厦:[[5.13,3.99,2.16,1.29],[-3.42,-3.79,2.34,1.78]],
  通檐廊:[[-5.64,1.03,1.05,2.47]],
  竹帘半廊:[[4.69,3.63,2.04,1.94],[5.34,-2.56,1.92,2.86],[2.13,4.18,1.66,.85]],
  山面窗厦:[[-4.14,3.18,2.18,2.49]]
}

// All pitches retain the 24 cm channel grid of the baked tile surface.
// Course counts, exposed laps and the section of the cover tiles vary.
export const rolls={
  酱灶长屋:{courses:15,width:.077,rise:.062,drift:.012,phase:7.14},
  竹灯门楼:{courses:18,width:.069,rise:.086,drift:.012,phase:9.58},
  人字门厦:{courses:17,width:.071,rise:.079,drift:.012,phase:1.2},
  通檐廊:{courses:14,width:.078,rise:.071,drift:.007,phase:3.6},
  竹帘半廊:{courses:18,width:.075,rise:.073,drift:.016,phase:5.4},
  山面窗厦:{courses:15,width:.067,rise:.084,drift:.008,phase:2.3}
}

// The nose overlaps the narrow head below it. Smooth the broad arc
// across four facets and keep a separate normal on the cut clay lip.
export function rolledClay(m,fit,point,a,b,tint,shade,lift){
  const crown=fit.rise+lift-.089,lip=[],foot=[],head=[]
  for(let j=0;j<=4;j++){
    const u=j/4,t=Math.PI*(u-.5),x=fit.width*Math.sin(t),h=Math.cos(t)
    const vertex=(v,r,y)=>({pos:point(v,x*r,y*h-.005),uv:[.22*u,v]})
    foot.push(vertex(a,1,crown+.005))
    head.push(vertex(b,.89,crown-.015))
    lip.push({pos:point(a,x*.93,(crown-.018)*h-.008),uv:[.22*u,a-.018]})
  }
  m.tileStrip(tint,foot,head,0,4,shade,'stone')
  m.tileStrip(tint,lip,foot,0,4,.58*shade,'stone')
}

// Fired in batches, then weathered in place. The broad kiln bands cross
// the hips continuously. Rain follows a channel down to the nearest eave.
function pigment(out,finish,pockets,x,z,hip,barrel,lane,course){
  const {age,phase,clay,fresh,patch:[u,v,w,d]}=finish
  const end=hip?1-(halfWidth-Math.abs(x))/hip:-1
  const face=Math.abs(z)/halfDepth
  const down=clamp(Math.max(end,face)),side=clamp(.5+3*(end-face))
  const streak=(across,along)=>.5+.32*Math.sin(across*1.83+phase+along*.09)
    +.18*Math.sin(across*3.21-phase+along*.13)
  const run=streak(x,z)*(1-side)+streak(z,x)*side
  const damp=age*down*(.27+.73*run)
  const firing=.17*Math.sin(x*.78+phase+.18*z)+.11*Math.cos(z*.87-.31*x+phase*2)
  // The larger patch remains visible on the coarse mesh. At close range
  // stagger its ends by a few courses, retaining the entire barrel and lip.
  const edge=Math.sin(x*2.49+phase)+.43*Math.cos(x*7.4)
  const border=Math.max(Math.abs(x-u+.19*Math.sin(3*z))/w,Math.abs(z-v+.33*edge)/d)
  let repair=clamp((1-border)*(barrel?3.1:1.6))*(.84+.15*Math.cos(3.13*x+phase))
  const light=(1+firing+.08*(1-down))*(1-.34*damp)
  let cover=0
  for(const [cx,cz,rx,rz] of pockets){
    const dx=(x-cx)/rx,dz=(z-cz)/rz
    cover=Math.max(cover,1-dx*dx-dz*dz)
  }
  let stain=clamp(cover*1.46)*(.33+.67*age)*(.7+.23*Math.cos(8.1*x+phase+z)+.11*Math.sin(4.1*z-5.7*x))
  if(finish.relaid){
    // Break up the continuous damp edge with exposed dry troughs.
    stain*=.646+.184*Math.cos(7*x-1.9*z)+.157*Math.sin(4.52*z+3*x)
    if(barrel){
      const changed=finish.relaid.some(([j,a,b])=>j===lane&&course>=a&&course<=b)
      repair=changed?.893+.101*Math.sin(lane*4.51+course*2.73):repair*.45
    }
  }
  for(let k=0;k<3;k++){
    const old=clay[k]*light*(1+(k===0?-.18:k===1?.07:-.06)*damp)
    const tile=old+(fresh[k]-old)*repair
    const lichen=k===0?.76:k===1?1.26:.29
    out[k]=tile+(lichen-tile)*stain
  }
}

// Operate on freshly built, unscaled prototypes. The walls, ridge, drip
// course, shared shaders and all attributes except vertex colour are kept.
export function finishTiles(model,front,art){
  const profile=fittedProfiles.find(p=>p.front===front)
  const finish=finishes[front]
  if(!profile||!finish)return model
  const {skirt,ratio}=families[profile.family]
  const hip=skirt?halfWidth*(1-ratio)/skirt:0
  const longRun=Math.hypot(halfDepth,height),shortRun=Math.hypot(hip,height)
  const rgb=[1,1,1]
  model.traverse(mesh=>{
    if(!mesh.isMesh)return
    const {position,color,rollSlot}=mesh.geometry.attributes
    if(!rollSlot&&mesh.material!==art.tiles)return
    for(let i=0;i<color.count;i++){
      if(!rollSlot)pigment(rgb,finish,shade[front],position.getX(i),position.getZ(i),hip,false)
      else if(!i||rollSlot.getX(i)!==rollSlot.getX(i-1)||rollSlot.getZ(i)!==rollSlot.getZ(i-1)){
        // Decode wardRoofs' signed 24 cm channel and 1/256 course height.
        const side=rollSlot.getZ(i)>>5,end=side%2
        const across=rollSlot.getX(i)*.24
        const t=rollSlot.getY(i)*.24/256/(end?shortRun:longRun)
        const along=end?halfWidth-hip*t:halfDepth*(1-t)
        const sign=side<2?1:-1
        pigment(rgb,finish,shade[front],sign*(end?along:across),sign*(end?-across:along),hip,true,
          rollSlot.getX(i),rollSlot.getZ(i))
      }
      color.setXYZ(i,color.getX(i)*rgb[0],color.getY(i)*rgb[1],color.getZ(i)*rgb[2])
    }
    color.needsUpdate=true
  })
  return model
}
