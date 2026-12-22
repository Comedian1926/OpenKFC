import {Vector3} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {rng} from '../craft.js'

const {sin,cos,PI}=Math

// Measure from the top of the cut. Both ends of a bar drown below
// -.347. The second lobe leaves a water pocket between two sandy ribs.
function bar(m,fan,fine){
  const n=fine?20:10
  const profile=f=>sin(PI*f)**.48*(fan?.66+.33*cos(4*PI*f+1):.86+.14*sin(7*f))
  let last
  for(let i=0;i<=n;i++){
    const f=i/n,x=f-.5
    const lobe=profile(f)
    const w=.11+lobe*(.84+.05*sin(31*f)),y=-.411+.286*lobe
    const row=[[x,y,0],[x,y+.025*sin(21*f),w*(.31+.08*cos(16*f))],
      [x,y*.65-.121,w*(.71+.09*sin(23*f))],[x,-.49,w]]
    if(last)for(let j=0;j<3;j++){
      const c=(fan?[0x787041,0xab905d,0x62503d]:[0x746440,0x98814f,0x584638])[j]
      m.quad('stone',c,last[j],last[j+1],row[j+1],row[j],
        [j*.24,(i-1)*5/n,(j+1)*.24,i*5/n],.88+.12*cos(37*f+j))
    }
    last=row
  }
  if(!fine)return
  // Thin washed gravel streaks, broken into small groups on the ridge.
  const r=rng(fan?921:37)
  for(let i=0;i<22;i++){
    const x=(r()-.5)*.84,z=.08+.32*r(),w=.003+.006*r(),d=w*7
    const f=x+.5,lobe=profile(f)
    const y=-.39+.286*lobe-.062*z+.021*r()
    const p=[x,y,z],col=[0x706351,0xb1a084,0x877860][i%3]
    const foot=[[x-w,-.44,z],[x,-.44,z+d],[x+w,-.44,z],[x,-.44,z-d]]
    for(let j=0;j<4;j++){
      const a=foot[j],b=foot[(j+1)%4]
      const lip=([u,,v])=>[u,y-.024-.01*sin(u*56),v]
      m.quad('stone',col,lip(a),lip(b),p,p)
      m.quad('stone',col,b,a,lip(a),lip(b),undefined,.71)
    }
  }
}

// The woven face leans back into the fill. Alternate the split bamboo
// round the stakes in pairs and bind the head with a darker cord.
function bamboo(m,fine){
  const stake=i=>(i-4)*.118,front=y=>.734-.43*y
  for(let i=0;i<=8;i++){
    const x=stake(i),y=-.061-.042*(1+cos(i*4.4))
    if(fine){
      m.beam([x,-.46,front(-.46)],[x,y,front(y)],.015,.085,0x80552d,'wood',true)
      m.box(x,y-.051,front(y-.051),.019,.019,.109,0x4d3425,'wood')
    }else m.quad('wood',0x815e38,[x-.01,-.39,.96],[x+.01,-.39,.96],[x+.01,y,.79],[x-.01,y,.79])
  }
  for(let i=0;i<8;i++){
    const a=stake(i),b=stake(i+1),h=i=>-.175+.018*sin(i*2)
    const top=j=>[stake(j),h(j),front(h(j))-.071]
    m.quad('stone',0x8a754e,[a,h(i)+.033,0],top(i),top(i+1),[b,h(i+1)+.033,0],[0,0,.32,.42])
    // A continuous earth face behind the paired strips closes the
    // slits between rows when seen obliquely along the water.
    if(fine)m.quad('stone',0x554435,[a,-.46,.84],[b,-.46,.84],top(i+1),top(i),[0,0,.3,.11])
    if(!fine){
      m.quad('wood',i%2?0x99703d:0x805933,[a,-.42,.93],[b,-.42,.93],top(i+1),top(i))
      continue
    }
    for(let k=0;k<7;k++){
      const edge=(j,t)=>{
        const y=-.419+.038*(k+t)+.011*sin(j*2+k*.6)
        return [stake(j),y,front(y)+((j+Math.floor(k/2))%2?.057:-.057)]
      }
      const col=[0x876543,0xc79554,0xb38746,0xb08c51][k%4]
      const p=edge(i,1),q=edge(i+1,1)
      m.quad('wood',col,edge(i,0),edge(i+1,0),q,p,[0,0,.38,.024])
      m.quad('wood',col,p,q,[b,q[1],q[2]-.021],[a,p[1],p[2]-.021],[0,0,.38,.016])
    }
  }
  for(const s of [-1,1]){
    const i=4+4*s,x=stake(i),y=-.175+.018*sin(i*2)
    const a=[x,y+.033,0],b=[x,y,front(y)-.071],c=[x,-.46,.84],d=[x,-.46,0]
    m.quad('stone',0x65533c,...(s<0?[d,c,b,a]:[a,b,c,d]))
  }
}

// The grass and the longer foxtail use the street gust's V channel.
// Give the head and its stem identical weights along their seam.
function grass(m,seed,fine){
  const r=rng(seed?572:741),n=fine?19:8
  function blade(c,a,b,p,q,shade){
    const flex=v=>Math.max(0,v[1])*.87
    m.quad('vine',c,a,b,p,q,[0,flex(a),1,flex(b),1,flex(p),0,flex(q)],shade)
  }
  for(let i=0;i<n;i++){
    const a=i*2.4+r()*.44,c=cos(a),s=sin(a),l=.17+.39*r()
    const h=(seed?1.07:.71)-.88*l+r()*.24,root=.15*r()
    function at(f,sign){
      const w=sign*(fine?.042:.073)*(1-f)*(.44+2.5*f)
      const d=root+f*l
      return [c*d-s*w,-.081+h*f+.66*l*sin(PI*f)+.37*w,s*d+c*w]
    }
    const tint=[0x788d41,0x5c743a,0xa8ad5b,0x849344][i%4]
    if(fine){
      blade(tint,at(0,-1),at(0,1),at(.37,1),at(.37,-1),.52)
      blade(tint,at(.37,-1),at(.37,1),at(.74,1),at(.74,-1),.86)
      blade(tint,at(.74,-1),at(.74,1),at(1,0),at(1,0),1.07)
    }else blade(tint,at(0,0),at(.42,-1),at(1,0),at(.42,1),.93)
  }
  if(!seed)return
  for(let i=0;i<(fine?6:3);i++){
    const a=i*2.4,c=cos(a),s=sin(a),h=1.28-.087*i
    const at=(t,w)=>[c*t*.27-s*w,h*t-.09,s*t*.27+c*w]
    blade(0x9b954a,at(0,-.012),at(0,.012),at(.84,.009),at(.84,-.009),.79)
    for(let j=0;j<(fine?5:1);j++){
      const f=.84+j*.039,w=fine?.042:.065,p=at(fine?f+.071:1.05,0)
      blade(j%2?0xd9b66a:0xc5a656,at(f,-w),at(f,w),p,p,1)
    }
  }
}

// Young upright rods and older cut-back stools share an open root crown.
// Build each bent rod from tapered rings, then hang willow sprays from
// real joints. Both detail tiers retain the same bend and tip positions.
function willow(m,old,fine){
  const r=rng(old?931:571)
  for(let i=0;i<(old?9:6);i++){
    const a=i*2.4+r()*.53,c=cos(a),s=sin(a)
    const span=(old?.33:.16)+i*(old?.089:.073),h=(old?2.71:2.38)-.129*i+.27*r()
    const node=t=>[c*span*(.1+.9*t)+.08*sin(.56*PI)*Math.min(t/.56,(1-t)/.44),h*t-.1,s*span*(.1+.9*t)]
    const ring=(f,j)=>{
      const [x,y,z]=node(f),b=j*PI*2/3,w=(old?.061:.034)*(1-.87*f)
      return [x+w*cos(b),y,z+w*sin(b)]
    }
    for(let j=0;j<3;j++)for(const [t,k] of [[0,.56],[.56,1]]){
      if(fine||j!==2)m.quad('vine',j===0?0x89603a:0x6c4b31,ring(t,j),ring(k,j),ring(k,j+1),ring(t,j+1),[0,0,1,0])
    }
    for(let j=0;j<(fine?7:3);j++){
      const t=[1,.78,.56,.89,.67,.39,.26][j],b=a+2.4*j,dx=cos(b),dz=sin(b)
      const [x,y,z]=node(t),hang=old?j!==0&&j!==6:j===1||j===4
      const tile=(i+j)%2+2*Number(hang),u=.002+tile*.25
      const tint=[0x739341,0x94aa58,0x527a42,0x718e47][(i+j)%4]
      function at(f,k){
        const w=k*(fine?.263:.38)*(.46+.54*f),d=(hang?.31:.46)*f
        return [x+dx*d-dz*w,y+(hang?-Math.min(.94,y*.88):.48)*f+.17*sin(PI*f),z+dz*d+dx*w]
      }
      const n=fine?2:1
      for(let k=0;k<n;k++){
        const p=k/n,q=(k+1)/n,v=.503+.493*p,e=.503+.493*q
        m.quad('leaves',tint,at(p,-1),at(p,1),at(q,1),at(q,-1),[u,v,u+.246,v,u+.246,e,u,e],.64+.41*t)
      }
    }
  }
}

export function westMoatKits(art,leaves){
  const kits={}
  for(const kind of ['silt','fan','bamboo','grass','foxtail','whip','stool']){
    kits[kind]=[true,false].map(fine=>{
      const m=meshWriter({...art,leaves})
      if(kind==='stool'||kind==='whip')willow(m,kind==='stool',fine)
      else if(kind==='grass'||kind==='foxtail')grass(m,kind==='foxtail',fine)
      else if(kind==='bamboo')bamboo(m,fine)
      else bar(m,kind==='fan',fine)
      const parts=m.finish('西濠·'+kind).children
      // Keep some of the fold, but light adjacent sprays as one crown.
      // The shared two-sided leaf shader uses the same normal on the back.
      for(const part of parts)if(part.material===leaves){
        const {position,normal}=part.geometry.attributes
        const n=new Vector3(),out=new Vector3()
        for(let i=0;i<position.count;i++){
          out.fromBufferAttribute(position,i)
          out.y=.46+.31*(out.y-1)
          out.normalize()
          n.fromBufferAttribute(normal,i)
          if(n.dot(out)<0)n.negate()
          n.lerp(out,.67).normalize()
          normal.setXYZ(i,n.x,n.y,n.z)
        }
      }
      return parts
    })
  }
  return kits
}
