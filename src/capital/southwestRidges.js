import {meshWriter} from '../architecture/mesh.js'
import {ridgeLift} from '../architecture/rooflines.js'
import {halfWidth,halfDepth,height,hipCap} from './roofPlan.js'
import {rng} from '../craft.js'

// Dimensions in the canonical roof frame. The masonry core still carries
// the ridge and the travel surface. A few centimetres of fired clay fold
// over its sides, leaving the bedding exposed at the joints.
const caps={
  酱灶长屋:{length:.64,wall:0x736459,top:0x695c54,bead:0x817667,curve:.017},
  竹灯门楼:{length:.41,wall:0x5a6067,top:0x485459,bead:0x999b8d,curve:.033},
  人字门厦:{length:.46,wall:0x696b6a,top:0x555e64,bead:0x77746a,curve:.038},
  通檐廊:{length:.69,wall:0x867d68,top:0x6f6c62,bead:0x9a8f77,curve:.016},
  竹帘半廊:{length:.38,wall:0x56605b,top:0x515853,bead:0x87816b,curve:.027},
  山面窗厦:{length:.51,wall:0x777971,top:0x555e66,bead:0x9e9984,curve:.034}
}

function crown(m,f,cap,rand){
  const half=halfWidth*f.ratio,limit=half+(f.skirt?-.31:.124)
  const y=x=>height+ridgeLift(f,x,half,1)
  const n=Math.round(2*limit/cap.length)
  let start=-limit
  for(let j=1;j<=n;j++){
    const end=j===n?limit:limit*(2*(j+.17*(rand()-.5))/n-1)
    const a=start+.008,b=end-.008
    const light=.81+.29*rand(),rise=.218+cap.curve-rand()*.006
    const radius=.171+.008*rand()
    const p=(x,z,h)=>[x,y(x)+h,z]
    // A projecting lower course, a recessed band and a shallow convex cap.
    for(const s of [-1,1]){
      const l=s>0?a:b,r=s>0?b:a
      const section=[[radius+.009,.022],[radius+.009,.082],[radius,.091],
        [radius,.178],[.135,.226],[.069,rise-.004],[0,rise]]
      for(let k=1;k<section.length;k++){
        const [u,h]=section[k-1],[v,t]=section[k]
        const col=k<3?cap.bead:k<5?cap.wall:cap.top
        const uv=[.71*l,h,.71*r,t]
        m.quad('stone',col,p(l,s*u,h),p(r,s*u,h),p(r,s*v,t),p(l,s*v,t),uv,light)
      }
    }
    // Close the exposed end of the suspended ridge against its bargeboard.
    if(!f.skirt&&(j===1||j===n)){
      const x=j===1?a:b,z=j===1?1:-1
      m.quad('stone',cap.wall,p(x,-radius*z,.01),p(x,radius*z,.01),
        p(x,.135*z,.226),p(x,-.135*z,.226),[0,0,.38,.22])
      m.quad('stone',cap.top,p(x,-.135*z,.226),p(x,.135*z,.226),
        p(x,.069*z,rise),p(x,-.069*z,rise),[0,0,.38,.055])
    }
    start=end
  }
}

function hips(m,f,cap,rand){
  // Split at the very same eighths as the supporting hips. A single
  // straight line from eave to ridge would float above the swept edge.
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const at=t=>[sx*halfWidth*(1-(1-f.ratio)*t/f.skirt),
      height*t*(.53+.47*t)+f.wing*(1-t/f.skirt)**2+.68*f.sweep*t*t+hipCap.lift,
      sz*halfDepth*(1-t)]
    for(let i=0;i/8<f.skirt;i++){
      const a=at(i/8),b=at(Math.min((i+1)/8,f.skirt))
      const delta=b.map((v,k)=>v-a[k]),length=Math.hypot(...delta)
      const n=Math.ceil(length/(cap.length*.93))
      const pt=t=>a.map((v,k)=>v+t*delta[k])
      for(let j=0;j<n;j++){
        const size=rand()*.014
        m.beam(pt((j+.024)/n),pt((j+.976)/n),hipCap.width+.018+size,
          hipCap.depth+.029+size,rand()<.32?cap.wall:cap.top,'stone',true)
      }
    }
  }
}

// A few leaves lodge between two rolls below the yard trees. Use the
// same pitch as the clay and keep their tips inside the eave. Each row
// specifies a channel, its distance from the ridge and a small cluster.
const pockets={
  酱灶长屋:[[-17,3.86,6],[-16,4.12,4],[-21,4.09,3]],
  竹灯门楼:[[-16,-3.45,6],[-12,-3.97,4],[22,2.68,3]],
  人字门厦:[[19,3.83,6],[20,3.48,3],[22,4.06,4],[-14,-3.77,5]],
  竹帘半廊:[[8,4.03,3],[13,3.64,3],[16,3.83,7],[17,3.49,4],[18,3.9,5],[19,4.2,2]],
  山面窗厦:[[-22,4.22,3],[-20,3.7,4],[-17,3.55,2]]
}
function leafFall(m,f,front,pitch,rand){
  const colours=[0x776636,0x978446,0x856036,0x62613a,0xb59148]
  for(const [lane,near,n] of pockets[front]??[]){
    for(let i=0;i<n;i++){
      const x=.24*(lane+.5)+.037*(rand()-.5),z=near+.59*(rand()-.5)
      const l=.086+.09*rand(),w=.044+.037*rand(),a=rand()*2.1-1.05
      const col=colours[Math.floor(rand()*colours.length)]
      const p=(u,v,h)=>{
        const tx=x+u*l*Math.sin(a)+v*w*Math.cos(a),tz=z+u*l*Math.cos(a)-v*w*Math.sin(a)
        const t=1-Math.abs(tz)/halfDepth,span=pitch(f,0,1,t)[0]
        return [tx,pitch(f,0,tx/span,t)[1]+h,tz]
      }
      const stem=p(-.5,0,.011),tip=p(.47,0,.043),rib=p(-.12,0,.039)
      m.quad('stone',col,stem,p(-.11,-.5,.018),tip,rib,[0,0,.07,.11])
      m.quad('stone',col,stem,rib,tip,p(-.08,.5,.017),[0,0,.07,.11],.76)
    }
  }
}

export function ridgeTiles(art,f,front,pitch){
  const m=meshWriter(art),rand=rng(963+f.id),cap=caps[front]
  crown(m,f,cap,rand)
  if(f.skirt)hips(m,f,cap,rand)
  leafFall(m,f,front,pitch,rand)
  return m.finish('瓦脊·'+front).children[0].geometry
}
