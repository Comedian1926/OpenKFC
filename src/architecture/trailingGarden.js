import {rng} from '../craft.js'

const {sin,cos,PI}=Math
const stemWood='detail:wood', botanical='detail:vine'
const gourds=[0x587836,0x688733,0x859533,0x476b38,0x9d9a3d]
const ivy=[0x973920,0xc55322,0x9d5726,0xb17c25,0xa3321e,0x72712d]

// A folded leaf in its own plane. The second UV coordinate is the distance
// from the petiole, shared by the blade and the fine ribs on its surface.
function leaf(m,p,angle,size,tilt,col,kitchen){
  const at=(x,y,h)=>{
    const u=x*cos(angle)+y*sin(angle),v=x*sin(angle)-y*cos(angle)
    return [p[0]+size*u,p[1]+size*(v*cos(tilt)+h*sin(tilt)),p[2]+size*(h*cos(tilt)-v*sin(tilt))]
  }
  const outline=kitchen?
    [[-.25,-.19],[-.56,.05],[-.37,.26],[-.59,.43],[-.32,.57],[-.34,.77],[-.15,.74],[0,1]]:
    [[-.18,-.06],[-.37,.24],[-.56,.39],[-.32,.45],[-.42,.69],[-.18,.58],[-.11,.81],[0,1]]
  const mid=at(0,.36,.115)
  for(const s of [-1,1]){
    let prev=p,w=0
    for(const [i,[x,y]] of outline.entries()){
      const weight=Math.min(1,Math.hypot(x,y))
      const edge=at(s*x,y,-.15*y*y+(i%2?.042:-.025)*Math.abs(x))
      const tint=(s<0?.86:1.04)*(i%2?.97:1.04)
      m.quad(botanical,col,prev,edge,mid,mid,[0,w,0,weight,0,.36,0,.36],tint)
      prev=edge;w=weight
    }
  }
  const rib=kitchen?0xb2ad4b:0xe59f53
  const middle=at(0,.36,.123)
  m.quad(botanical,rib,p,at(.018,.36,.122),middle,middle,[0,0,0,.36,0,.36,0,.36])
  m.quad(botanical,rib,middle,at(.018,.36,.122),at(0,1,-.143),at(0,1,-.143),[0,.36,0,.36,0,1,0,1])
}

function tendril(m,root,dir){
  let prev=root
  for(let i=1;i<=17;i++){
    const t=i/17,a=t*PI*3.7
    const p=[root[0]+dir*(.078*t+.039*sin(a)),root[1]-.151*t+.032*(cos(a)-1),root[2]+.067*t]
    m.beam(prev,p,.004,.004,0x858039,stemWood)
    prev=p
  }
}

function gourd(m,p,k){
  const [x,y,z]=p
  const base=y-k*.433
  m.beam(p,[x+.022*k,base+.386*k,z+.027*k],.011,.012,0x766633,stemWood)
  const profile=[[0,.002],[.048,.012],[.079,.045],[.086,.089],[.076,.142],[.046,.195],
    [.037,.229],[.051,.268],[.055,.296],[.045,.324],[.021,.345],[.01,.39],[0,.395]]
  m.lathe(x+.022*k,base,z+.027*k,profile.map(([r,h])=>[r*k,h*k]),k>.81?0xc6a645:0x99a03d,'detail:dough',16)
  m.lathe(x+.022*k,base-.006,z+.027*k,[[0,0],[.015,.003],[.013,.013]],0x594322,stemWood)
}

// Two rooted plantings. The kitchen grows gourds up a bamboo frame, while
// the inn trains a red climber around the sides of the moon window.
export function balconyGarden(m,x,kitchen){
  const random=rng(kitchen?8124:5139)
  const y=5.176,z=.815,tones=kitchen?gourds:ivy
  const cane=(a,b,d)=>m.beam(a,b,d,d,0xc08f45,stemWood,true)
  if(kitchen){
    for(const s of [-1,1]){
      const xx=x+s*.69
      cane([xx,y-.053,z],[xx+s*.038,6.307,z+.068],.03)
      for(const height of [5.795,6.201])m.box(xx+s*.029,height,.882,.056,.054,.087,0x674224,stemWood)
    }
    for(const h of [5.795,6.201])cane([x-.833,h,.894],[x+.83,h,.894],.025)
  }
  for(const s of [-1,1]){
    const cx=x+s*.402
    m.lathe(cx,y,z,[[.114,0],[.144,.052],[.18,.239],[.193,.252],[.188,.306],[.157,.306],[.152,.253],[0,.252]],
      kitchen?0x436561:0x476573,'detail:glaze',20)
    for(const h of [.054,.229,.269])m.lathe(cx,y+h,z,[[h<.1?.15:.19,0],[h<.1?.15:.19,.01]],0xbb9353,stemWood,20)
    m.lathe(cx,y+.274,z,[[.15,0],[0,.005]],0x37231b,'detail:dough',14)
    for(let j=0;j<5;j++){
      const climb=j<2
      const dx=j===0?.52:j===1?-.48:j===2?.59:j===3?-.45:.13
      const reach=(kitchen?.82:1.19)*(.8+random()*.27)
      const line=t=>{
        const spread=dx*t+(climb?.14:.09)*sin(t*7+j)*t
        const v=climb?reach*t:.17*sin(PI*t)-reach*t*t
        return [cx+s*spread,y+.271+v,z+Math.min(1,t*3)*(.18+(climb?0:.21))+.05*sin(8*t+j)*t]
      }
      for(let i=1;i<=11;i++){
        const t=i/11,p=line(t)
        m.beam(line((i-1)/11),p,.012-.007*t,.012-.007*t,0x697337,stemWood)
        const turn=(i%2?1:-1)*s,sz=(kitchen?.16:.143)*(.62+.63*random())*(1.15-.34*t)
        const q=[p[0]+turn*.058,p[1]+.031,p[2]+.036]
        m.beam(p,q,.005,.005,0x6b6827,stemWood)
        const color=tones[Math.floor(random()*tones.length)]
        leaf(m,q,turn*(.41+random()*1.32)+(climb?.42:0),sz,random()*.97-.34,color,kitchen)
        if(i===9&&j%2===0)tendril(m,p,turn)
        if(kitchen&&j===0&&i===(s===1?9:10))gourd(m,p,s===1?.78:.96)
      }
    }
  }
}
