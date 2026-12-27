// A stone seals the folded top. Let the corners of the square cloth hang
// below the neck and gather into the cord, clear of the pierced handles.
export function covered(m,x,r,h,fine,tone){
  const n=fine?24:12,y=.15+h
  const at=(i,j)=>{
    const t=i*Math.PI*2/n-Math.PI/2,c=Math.cos(t),s=Math.sin(t)
    const fold=.049*Math.sin(8*t+.17)+.031*Math.sin(13*t)
    const drop=1/Math.max(Math.abs(Math.sin(t+.31)),Math.abs(Math.cos(t+.31)))-1
    const b=[0,.72,.797,.918+fold,.952+fold][j]*r
    return [x+b*c,y+[.039,.021,-.042,-h*.141,-h*(.183+drop*.268)+fold*.09][j],b*s]
  }
  // Project the uncut square onto the mouth of the jar. At the skirt
  // continue the grain down the folds, with a single seam at the back.
  const uv=([u,,v])=>[.5+.56*(u-x),.5+.56*v]
  const wrap=(i,j)=>[i/n,[0,.8,.723,.635,.534][j]]
  for(let i=0;i<n;i++){
    const top=at(0,0),p=at(i+1,1),q=at(i,1)
    m.quad('stone',tone,p,q,top,top,[...uv(p),...uv(q),...uv(top),...uv(top)],1+.061*Math.sin(i*2.61))
    for(let j=1;j<4;j++){
      const a=at(i,j),b=at(i+1,j),u=at(i,j+1),v=at(i+1,j+1)
      m.quad('stone',tone,a,b,v,u,[...wrap(i,j),...wrap(i+1,j+1)],1+.149*Math.sin(i*2.185))
      m.quad('stone',tone,u,v,b,a,[...wrap(i,j+1),...wrap(i+1,j)],.623)
    }
    for(const lift of fine?[-.008,.009]:[0]){
      const q=k=>{
        const [px,py,pz]=at(k,2)
        return [x+(px-x)*1.021,py+lift,pz*1.021]
      }
      m.beam(q(i),q(i+1),.019,.017,0xe3b470)
    }
  }
  m.lathe(x-.021,y+.019,0,[[r*.264,0],[r*.242,.033],[r*.178,.055],[0,.057]],0x705548,'stone',7)
}

export function dipping(m,x,r,h,fine){
  const y=h+.15
  m.lathe(x,y,0,[[r*.727,0],[r*.602,.005],[r*.546,-.097],[0,-.104]],0x472a1d,'glaze',fine?18:8)
  m.lathe(x,y-.072,0,[[r*.568,0],[0,.002]],0x41241a,'glaze',fine?14:8)
  // Lean the lid against the footstone with its knob towards the street.
  const n=fine?16:9
  const pt=(i,t)=>{
    const angle=i*Math.PI*2/n,dx=Math.cos(angle)*t*r*.85,dy=Math.sin(angle)*t*r*.85
    return [x+dx,.861*r+dy,.321-.178*dy+.091*(1-t)]
  }
  const knob=pt(0,0)
  for(let i=0;i<n;i++){
    const a=pt(i,1),b=pt(i+1,1)
    m.quad('reed',0xd6aa68,a,b,knob,knob)
    m.quad('reed',0xa17644,b,a,knob,knob)
    m.beam(a,b,.022,.022,0x95632e)
    if(fine&&i%2===0)m.beam(a,knob,.013,.016,0xeab972)
  }
  const sign=x<0?1:-1
  m.beam([x-.039*sign,y-.068,0],[x+.285*sign,y+.262,-.042],.035,.046,0xba8750,'wood',true)
  if(fine)m.lathe(x+.117*sign,y+.055,-.02,[[.041,0],[.082,.054],[.073,.068],[.031,.009]],0xae7638,'wood',10)
}
