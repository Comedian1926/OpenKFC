import {meshWriter} from '../architecture/mesh.js'
import {rng} from '../craft.js'

const {sin,cos,PI}=Math

// Normalised length and projection measured from the old water-facing
// stonework. Y is in metres relative to the cap, water at -.347.
// Lay the headers across the joints of the drowned lower course.
function repair(m,fine){
  const r=rng(614)
  for(let row=0;row<2;row++){
    const n=fine?7+row:3+row
    let left=-.5
    for(let i=0;i<n;i++){
      const right=i===n-1?.5:(i+1+(r()-.5)*.36)/n-.5
      const a=left+.0015,b=right-.0015
      const bottom=row?-.226:-.5,top=row?-.047-r()*.024:-.231
      const f=(row?.61:.89)+.09*r(),lip=f-.07
      const col=row?[0xb2a993,0x8d8a76,0xa79f8c][i%3]:0x736e59
      const tint=.77+.29*r()
      m.quad('stone',col,[a,bottom,f],[b,bottom,f],[b,top-.022,f],[a,top-.022,f],[0,0,.5,.13],tint)
      m.quad('stone',col,[a,top-.022,f],[b,top-.022,f],[b,top,lip],[a,top,lip],[0,0,.5,.023],tint)
      m.quad('stone',col,[a,top,lip],[b,top,lip],[b,top,0],[a,top,0],[0,0,.5,.16],tint)
      if(fine||i===0)m.quad('stone',col,[a,bottom,0],[a,bottom,f],[a,top-.022,f],[a,top,0],[0,0,.18,.1],.62)
      if(fine||i===n-1)m.quad('stone',col,[b,bottom,f],[b,bottom,0],[b,top,0],[b,top-.022,f],[0,0,.18,.1],.62)
      left=right
    }
  }
}

// A dark wet rim curves inwards on the double spit. The two intermediate
// contours meander independently, leaving patches of pale grit on top.
function slope(m,kind,fine){
  const stone=kind==='riprap',fence=kind==='wattle',fork=kind==='inlet'
  const colors=stone?[0x686254,0x847967,0x4e4842]:[0x797138,0x918059,0x554838]
  const n=fine?16:8
  let prev
  for(let i=0;i<=n;i++){
    const t=i/n,x=t-.5
    const lobe=sin(t*PI)**.62*(fork?.69+.29*cos(11*t+1):.86+.13*sin(7*t+.7))
    const width=fence?.82+.047*sin(12*t):.12+lobe*(.82+.09*sin(27*t))
    const top=fence?-.205:Math.min(-.087,-.405+.305*lobe+.028*sin(22*t))
    const row=[[x,top,0],[x,top-.017,width*(.22+.11*sin(19*t))],
      [x,top*.5-.18,width*(.66+.061*cos(28*t))],[x,-.49,width]]
    if(prev)for(let k=0;k<3;k++)
      m.quad('stone',colors[k],prev[k],prev[k+1],row[k+1],row[k],
        [k*.28,(i-1)*4/n,(k+1)*.28,i*4/n],.82+.14*sin(i*3+k))
    if(fence&&(i===0||i===n)){
      const foot=[x,-.49,0]
      for(let k=0;k<3;k++)
        m.quad('stone',0x645337,row[i?k:k+1],row[i?k+1:k],foot,foot)
    }
    prev=row
  }
  if(!fine||fence)return
  // Splintered faces on the slope. Sink the feet into the fill.
  const r=rng(stone?190:178)
  for(let i=0;i<(stone?34:11);i++){
    const x=(r()-.5)*.89,z=(.15+.58*r())*cos(x*PI)
    const w=(stone?.026:.009)*(.6+.94*r()),d=Math.min(w*5.2,z*.92)
    const h=-.33+(.24-.23*z)*cos(x*PI)*(fork?.69+.29*cos(11*(x+.5)+1):1)+r()*.056
    const cap=[x+w*.17,h,z],color=[0x817969,0x595246,0x978974,0x655e50][i%4]
    const ring=[]
    for(let j=0;j<5;j++){
      const a=j*PI*.4+i
      ring.push([x+cos(a)*w,h-.027-r()*.035,z+d*sin(a)])
    }
    for(let j=0;j<5;j++){
      const a=ring[j],b=ring[(j+1)%5]
      m.quad('stone',color,b,a,cap,cap,[0,0,.16,.13],.87+.22*r())
      m.quad('stone',color,a,b,[b[0],-.47,b[2]],[a[0],-.47,a[2]],[0,0,.18,.14],.71)
    }
  }
}

// Pollard rods woven alternately inside and outside the same stake line.
// X is stretched by 4–9 m per instance so cut the post widths separately.
function hurdle(m,fine){
  for(let j=0;j<=8;j++){
    const x=(j-4)*.117,h=.392+.039*cos(j*3)
    m.box(x,-.48+h/2,.76,.015,h,.103,0x63452d)
    if(fine)m.box(x,-.48+h,.76,.016,.009,.108,0xaf9365)
  }
  for(let k=0;k<(fine?7:3);k++){
    const h=fine?.039:.097,y=-.417+(k+.5)*h
    const edge=(j,t)=>[(j-4)*.117,y+t*h+.007*sin(j+k),.76+(j%2===k%2?.075:-.075)]
    for(let j=0;j<8;j++){
      const col=[0x876340,0x735637,0x987247][k%3]
      m.quad('wood',col,edge(j,0),edge(j+1,0),edge(j+1,1),edge(j,1),[0,0,.46,.046])
      if(fine){
        const a=edge(j,1),b=edge(j+1,1)
        m.quad('wood',col,a,b,[b[0],b[1],b[2]-.035],[a[0],a[1],a[2]-.035],[0,0,.46,.023])
      }
    }
  }
}

function shoot(m,color,a,b,c,d,shade=1){
  const flex=p=>Math.max(0,p[1])*.53
  m.quad('vine',color,a,b,c,d,[0,flex(a),1,flex(b),1,flex(c),0,flex(d)],shade)
}

// Slender whips spring separately from one stool. Use the willow atlas
// for upright tips and hanging fans, with the same roots on both tiers.
function osier(m,fine){
  for(let i=0;i<11;i++){
    const a=i*2.4,c=cos(a),s=sin(a),length=.25+.079*i,h=2.37-.114*i+.16*sin(6.5*i)
    function node(t,side=0){
      const w=side*(.027-.018*t),r=length*(.13+.87*t)
      return [c*r-s*w,t*h-.105,s*r+c*w]
    }
    // The atlas shader pins the petiole. Pin its supporting twig too.
    m.quad('vine',0x765137,node(0,-1),node(0,1),node(1,1),node(1,-1),[0,0,1,0])
    if(fine){
      const p=node(0),q=node(1)
      m.quad('vine',0x8b6938,[p[0]-.02*c,p[1],p[2]-.02*s],[p[0]+.02*c,p[1],p[2]+.02*s],q,q,[0,0,1,0])
    }
    for(let j=0;j<(fine?7:3);j++){
      const hanging=j%2,b=a+j*2.4,t=1-.104*j,tile=(i+j)%2+hanging*2
      const [x,y,z]=node(t),w=(fine?.28:.37),dx=cos(b),dz=sin(b)
      const tint=[0x628148,0x91a650,0x557941,0x879857][(i+j)%4]
      const leaf=(f,k)=>{
        const d=f*(hanging?.3:.58),v=k*w*(.62+.38*f)
        return [x+dx*d-dz*v,y+f*(hanging?-.78:.42)+.15*sin(f*PI),z+dz*d+dx*v]
      }
      const n=fine?2:1
      for(let k=0;k<n;k++){
        const l=k/n,r=(k+1)/n,u=tile*.25+.002,v=.503+.493*l,e=.503+.493*r
        m.quad('leaves',tint,leaf(l,-1),leaf(l,1),leaf(r,1),leaf(r,-1),
          [u,v,u+.246,v,u+.246,e,u,e],.68+.34*t)
      }
    }
  }
}

// Tufted sedge on the outer toe and lower pink spikes in the slack water.
// Stem, bract and flower share the same gust weight at every joint.
function herbs(m,fine,red){
  const r=rng(red?193:614)
  for(let i=0;i<(fine?21:10);i++){
    const a=i*2.4+r()*.34,c=cos(a),s=sin(a),reach=.16+r()*.43
    const h=red?.24+.26*r():1.44-reach*1.31+.22*r()
    const point=(t,k)=>{
      const w=k*(red?.101:.048)*(fine?1:1.42)*(.41+2.35*t)*(1-t)
      const d=.093+t*reach
      return [c*d-s*w,-.13+h*t+(red?.11:.31)*sin(PI*t)+.46*w,s*d+c*w]
    }
    const color=(red?[0x598344,0x6d934b,0x95a24c]:[0x628340,0x91a548,0x547746])[i%3]
    if(fine){
      shoot(m,color,point(0,-1),point(0,1),point(.53,1),point(.53,-1),.68)
      shoot(m,color,point(.53,-1),point(.53,1),point(1,0),point(1,0))
    }else shoot(m,color,point(0,0),point(.41,-1),point(1,0),point(.41,1))
  }
  for(let i=0;i<(fine?7:4);i++){
    const a=i*2.4,c=cos(a),s=sin(a),h=(red?.78:1.65)*(.72+.28*r())
    const edge=(t,k=0)=>[c*(.046+t*.31)-s*k,h*t-.12,s*(.046+t*.31)+c*k]
    shoot(m,red?0x944c40:0x988349,edge(0,-.016),edge(0,.016),edge(1,.009),edge(1,-.009))
    for(let j=0;j<(fine?6:2);j++){
      const t=1-.033*j,b=a+j*2.4,w=fine?.024:.051,p=edge(t),d=red?.061:.104
      const q=[p[0]+cos(b)*d,p[1]+(red?.081:.166),p[2]+sin(b)*d]
      shoot(m,red?(j%2?0xe6a1a1:0xc65356):0xc0a15d,edge(t,-w),edge(t,w),q,q)
    }
  }
}

export function eastMoatKits(art,leaves){
  const kits={}
  for(const kind of ['ashlar','riprap','wattle','spit','inlet','osier','sedge','knotweed']){
    kits[kind]=[true,false].map(fine=>{
      const m=meshWriter({...art,leaves})
      if(kind==='ashlar')repair(m,fine)
      else if(kind==='osier')osier(m,fine)
      else if(kind==='sedge'||kind==='knotweed')herbs(m,fine,kind==='knotweed')
      else{
        slope(m,kind,fine)
        if(kind==='wattle')hurdle(m,fine)
      }
      return m.finish('东濠·'+kind).children
    })
  }
  return kits
}
