import {screen} from '../architecture/joinery.js'

const oak=0x523022,elm=0x95603b,lime=0xdecbaa,stone=0x978e7e,red=0x8b3729
const both=[-1,1]

// In the roof's own frame the ridge is X. Keep each pair of pitches,
// underside, timber verges and ridge bedding in the silhouette mesh too.
function gable(m,n,far,block,r){
  const {x,z,left,right,back,front,turn,frames,profile}=r
  const {hw,hd,rise,eave:h,tint}=profile,axis=turn?1:0
  const lo=turn?z-front:left-x,hi=turn?z-back:right-x
  const rear=turn?left-x:back-z,street=turn?right-x:front-z
  const peak=t=>h+rise*t*(.53+.47*t)
  const ridge=peak(1)
  block(x,z,turn?2*hd:2*hw,turn?2*hw:2*hd,ridge,h-.38,{...profile,turn})
  for(const out of [m,far]){
    const rows=out===m?6:3
    for(const s of both){
      n.face(s<0?axis+2:axis,x,z)
      out.face(s<0?axis+2:axis,x,z)
      const at=(u,t,dy=0)=>[u,peak(t)+dy,hd*(1-t)]
      for(let i=0;i<rows;i++){
        const t=i/rows,v=(i+1)/rows
        const a=at(-hw,t),b=at(hw,t),c=at(hw,v),d=at(-hw,v)
        out.quad('tiles',tint,a,b,c,d,[-hw/1.92,t*hd/1.92,hw/1.92,v*hd/1.92])
        out.quad('wood',elm,at(-hw,t,-.16),at(-hw,v,-.16),at(hw,v,-.16),at(hw,t,-.16),
          [-hw/3,0,hw/3,hd/rows],.7)
        // End boards follow the same curved edge. The closed cheek sits
        // on the end tie, inboard of the overhanging roof and verge.
        for(const e of both){
          const u=e*hw,f=s*e<0?s*lo:s*hi
          const p=e>0?t:v,q=e>0?v:t
          out.quad('wood',oak,at(u,p,-.16),at(u,q,-.16),at(u,q),at(u,p))
          const bottom=(k,u=f)=>[u,h-.18,hd*(1-k)]
          out.quad('lime',lime,bottom(p),bottom(q),at(f,q,-.14),at(f,p,-.14))
          const inner=f-e*.105
          out.quad('lime',lime,bottom(q,inner),bottom(p,inner),at(inner,p,-.14),at(inner,q,-.14),[0,0,1,1],.72)
          out.quad('wood',oak,bottom(q),bottom(p),bottom(p,inner),bottom(q,inner))
          // Sink the verge into the soffit. The end section of a tilted
          // timber projects past its centreline, even without an end cap.
          if(out===m){
            const verge=k=>at(u-e*.079,Math.max(.085/hd,k),-.08)
            n.beam(verge(t),verge(v),.133,.2,oak)
          }
        }
      }
      out.quad('drip',stone,at(-hw,0,-.16),at(hw,0,-.16),at(hw,0),at(-hw,0))
      if(out===m){
        out.box(0,h-.183,hd-.1,2*hw,.1,.14,oak)
        out.box(0,peak(.5)-.24,hd*.5,2*hw,.17,.16,elm)
      }
    }
    out.face(axis,x,z)
    out.box(0,ridge+.074,0,2*hw,.21,.285,0x76797a,'stone')
    out.face(0)
  }
  m.face(axis,x,z)
  n.face(axis,x,z)
  m.box(0,ridge-.24,0,2*hw,.2,.18,oak)
  for(const v of [rear,street])m.box((lo+hi)/2,h-.107,v,hi-lo+.21,.19,.19,elm)
  for(const u of [lo,hi,...frames.map(k=>turn?z-k:k-x)]){
    m.box(u,h-.185,(rear+street)/2,.19,.24,street-rear+.17,oak)
    m.box(u,h+rise/2-.16,0,.16,rise,.16,elm)
    for(const s of both){
      const foot=s<0?rear:street
      m.beam([u,h-.16,foot],[u,peak(.5)-.24,s*hd*.5],.12,.13,oak)
      m.beam([u,peak(.5)-.24,s*hd*.5],[u,ridge-.24,0],.12,.13,oak)
      if(rise>.9)n.beam([u,h-.1,foot*.66],[u,h+rise*.51,0],.088,.104,elm)
    }
  }
  m.face(0)
  n.face(0)
}

function panel(m,n,far,block,{x,z,turn,span,y,kind}){
  const w=span-.205,top=y-.34,base=.14
  function stop(d,h,lo){
    block(x,z,turn?d:w,turn?w:d,h,lo)
  }
  const facing=turn?(x<0?3:1):(z<0?2:0)
  for(const out of [m,n,far])out.face(facing,x,z)
  for(const out of [m,far])out.box(0,y-.19,0,span,.3,.235,oak)
  stop(.235,y,top)
  if(kind!=='O'&&kind!=='D'){
    const rail=kind==='R',counter=kind==='C',window=kind==='W'
    const sill=counter?.92:rail||window?1.13:top
    if(rail){
      for(const h of [.31,1.08])m.box(0,h,0,w,.1,.142,red)
      const count=Math.ceil(w/.32)
      for(let i=1;i<count;i++)n.box(w*(i/count-.5),.69,0,.06,.76,.06,elm)
    }else{
      m.box(0,(base+sill)/2,0,w,sill-base,.16,lime,'lime')
      if(window||counter)m.box(0,sill,0,w,.1,counter?.36:.22,oak)
      if(window){
        m.box(0,(top+sill)/2,0,w,top-sill,.062,0xefdcb6,'paper')
        screen(n,0,(top+sill)/2,.058,w-.05,top-sill,Math.ceil(w/.37),1)
        for(const h of [sill+.12,top-.1])m.box(0,h,0,w,.075,.133,elm)
      }
    }
    const high=rail||counter?sill:top
    far.box(0,(base+high)/2,0,w,high-base,.16,lime,'stone')
    stop(.16,high,base)
    if(counter||window)stop(counter?.36:.22,sill+.05,sill-.05)
  }
  for(const out of [m,n,far])out.face(0)
}

export function storeTimber(m,n,far,block,l){
  const {w,d,entry,joinery:{roofs,pillars,walls}}=l
  for(const out of [m,far])out.box(0,-.08,0,w+.4,.44,d+.4,stone,'stone')
  block(0,0,w+.4,d+.4,.14)
  const width=l.posts[2]-l.posts[1]-.22
  m.box(entry,.028,d/2+.415,width,.084,.43,stone,'stone')
  block(entry,d/2+.415,width,.43,.07,-.014)
  for(const {x,z,y} of pillars){
    for(const out of [m,far])out.box(x,y/2,z,.22,y,.22,oak)
    m.box(x,.275,z,.3,.27,.3,stone,'stone')
    n.box(x,y-.39,z,.34,.14,.34,elm)
    block(x,z,.3,.3,y)
  }
  for(const wall of walls)panel(m,n,far,block,wall)
  // A pair of knees transfers the long pole lintel to its two posts.
  // On the shaft bench only the set-back jamb needs a cantilever brace.
  if(l.use==='rack'){
    const ends=[-w/2,1.36]
    for(const x of ends){
      const u=x-Math.sign(x)*.82
      m.beam([x,l.h-.98,d/2],[u,l.h-.28,d/2],.16,.18,elm)
      block((x+u)/2,d/2,.93,.16,l.h-.2,l.h-1.06)
    }
  }
  if(l.use==='shaft'){
    const {left,front}=roofs[0],q=roofs[1].front
    m.beam([left,l.h-.94,q],[left,l.h-.16,front],.16,.16,elm)
    block(left,(front+q)/2,.16,front-q+.14,l.h-.1,l.h-1)
  }
  for(const roof of roofs)gable(m,n,far,block,roof)
}
