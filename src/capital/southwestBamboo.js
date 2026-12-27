const cane=0xd5a262,split=0xe4bc78,rind=0x996239,cord=0x65442c
const turn=2*Math.PI

// The reed map has a seven-pixel course. Each raised weft passes over two
// courses, then dives under the next two. Stagger the crossings for twill.
function weave(m,point,r,angle,n,tint,steps,fine){
  const c=Math.cos(angle),s=Math.sin(angle),pitch=r/(n+.5)
  const uv=([u,v])=>[.48+(u*c+v*s)*.65,.395+(v*c-u*s)*7/(256*pitch)]
  const centre=point(0,0,.014)
  for(let i=0;i<steps;i++){
    const a=i*turn/steps,b=(i+1)*turn/steps
    const p=[r*Math.cos(a),r*Math.sin(a)],q=[r*Math.cos(b),r*Math.sin(b)]
    m.quad('reed',tint,point(...p,.014),point(...q,.014),centre,centre,
      [...uv(p),...uv(q),...uv([0,0]),0,0])
  }
  if(!fine)return
  for(let i=-n;i<=n;i++){
    const limit=Math.sqrt((n+.5)**2-(Math.abs(i)+.42)**2)
    const at=(side,t,h)=>{
      const u=(i+side*.42)*pitch,v=t*pitch
      return point(u*c-v*s,u*s+v*c,h)
    }
    const col=[split,cane,0xc28d51,0xdbb173][(i+2*n)%4]
    for(let j=i-2*n-4;j<n+1;j+=4){
      const a=Math.max(-limit,j-.47),b=Math.min(limit,j+1.47)
      if(b-a<.45)continue
      const mid=(a+b)/2
      for(const [l,h,y,z] of [[a,mid,.013,.019],[mid,b,.019,.013]])
        m.quad('wood',col,at(-1,l,y),at(1,l,y),at(1,h,z),at(-1,h,z),[.1,0,.12,.04])
    }
  }
}

function tray(m,fine,x,y,rx,ry,small){
  const steps=fine?(small?24:32):10
  const depth=small?.09:.115
  const point=(u,v,d)=>[x+u*rx,y+v*ry,3+d]
  const ring=(a,r,h)=>point(Math.cos(a)*r,Math.sin(a)*r,h*depth)
  const rim=small?.72:.79
  weave(m,point,rim,small?-.28:.72,small?5:8,small?0xffe3bd:0xedba89,steps,fine)
  // Section from the inside of the bowl, over the bound lip and back
  // against the lime wall. Dark lashings continue down the outer edge.
  const section=fine?
    [[rim,.014/depth],[.94,.77],[.918,.96],[.968,1],[1,.83],[.839,0]]:
    [[rim,.014/depth],[.926,.93],[1,1],[.839,0]]
  for(let i=0;i<steps;i++){
    const a=i*turn/steps,b=(i+1)*turn/steps
    const lash=fine&&(small?[2,8,15,21]:[0,5,10,14,20,25,30]).includes(i)
    const colors=fine?[0xf6d9ac,rind,small?cane:split,cane,0xbc804b]:[0xffe5ba,cane,rind]
    for(let k=0;k<section.length-1;k++){
      const p=section[k],q=section[k+1]
      m.quad(k?'wood':'reed',lash&&k?cord:colors[k],
        ring(a,...p),ring(a,...q),ring(b,...q),ring(b,...p),
        [i/steps,.04,i/steps,.23,(i+1)/steps,.23,(i+1)/steps,.04])
    }
  }
  const peg=[x+(small?.046:-.024),y+ry+(small?.133:.187),3.067]
  m.box(peg[0],peg[1],3.043,.036,.034,.086,cord)
  for(const s of [-1,1])
    m.beam(peg,ring(Math.PI/2+s*.49,.939,.48),.014,.016,rind)
}

// Keep the cut ends on the raised stone and bend the tips back against
// the plaster above the projecting timber wainscot.
function splints(m,fine){
  const lengths=[1.69,1.85,1.43,1.74,1.55,1.81,1.58]
  for(let i=0;i<lengths.length;i+=fine?1:2){
    const dx=(i-3)*.023,z=.005*(i%3)
    const foot=[.091+dx,fine?.228:.085,3.158+z],tie=[.044+dx,.948,3.153+z]
    const end=[.013+dx*1.12,lengths[i],3.013+z]
    const col=[cane,split,rind][i%3],w=fine?.022:.04
    m.beam(foot,tie,.014,w,col)
    m.beam(tie,end,w,.013,col,'wood',true)
  }
  for(const [x,y] of [[.077,.413],[.045,.924]]){
    m.box(x,y,3.161,.179,.032,.044,cord)
    if(fine)m.beam([x-.033,y+.014,3.184],[x+.031,y-.021,3.184],.013,.017,rind,'wood',true)
  }
}

export function bambooWall(m,fine){
  tray(m,fine,-3.35,1.894,.411,.393,false)
  tray(m,fine,-3.056,1.078,.247,.209,true)
  splints(m,fine)
}
