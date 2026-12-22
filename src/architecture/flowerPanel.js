// A carved twig is swept around a drawn centreline. The three facets of
// each leaf meet on a raised vein. All relief is cut in facade coordinates.
const {sin,cos,PI}=Math
const heart=0x4b2616,sap=0xbd713a,light=0xe6a75e
export function flowerPanel(m,x,y,z,w,kind){
  const bloom=kind==='herbs',plum=kind==='inn',silk=kind==='silk'
  const wash=bloom?0x385449:silk?0x823932:plum?0x73422d:0x673018
  m.box(x,y,z-.057,w,.367,.106,heart)
  m.box(x,y,z-.005,w-.076,.301,.026,wash)
  for(const s of [-1,1]){
    m.box(x,y+s*.165,z+.012,w+.02,.041,.074,sap)
    m.box(x,y+s*.135,z+.031,w-.038,.012,.019,light,'detail:wood')
    m.box(x+s*(w/2-.028),y,z+.004,.056,.317,.08,sap)
  }
  // Carve two winding boughs and place distinct flowers at their forks.
  const point=(u,v,d)=>[x+u,y+v,z+d]
  function blade(u,v,dx,dy,r,d,c,bend=0){
    const len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len
    const edge=(t,k)=>{
      const breadth=sin(PI*t)**.72
      const f=breadth*(bend+k*r)
      return point(u+dx*t+nx*f,v+dy*t+ny*f,d+breadth*(k===0?.034:.007)+.007*t)
    }
    for(let i=0;i<4;i++){
      const a=i/4,b=(i+1)/4
      for(const s of [-1,1]){
        const p=edge(a,s),q=edge(b,s),l=edge(a,0),h=edge(b,0)
        const vs=s<0?[p,q,h,l]:[l,h,q,p]
        m.quad('detail:wood',c,...vs,[0,0,.09,.04],s<0?.81:1.17)
      }
    }
  }
  function flower(u,v,r,n){
    for(let i=0;i<n;i++){
      const a=i*2*PI/n+.18
      blade(u,v,r*cos(a),r*sin(a),r*(n>7?.19:.35),.048,i%2?0xe3a859:0xf0b776,r*.081)
    }
    const core=point(u,v,.108)
    for(let j=0;j<10;j++){
      const ring=k=>point(u+.029*cos(k*PI/5),v+.029*sin(k*PI/5),.077)
      m.quad('detail:wood',0xffd185,ring(j),ring(j+1),core,core)
    }
  }
  for(const s of [-1,1]){
    const extent=w*.5-.127
    const at=t=>[s*t*extent,.061*sin(t*PI*3.9+(plum?.81:0)+s*.32)]
    const branch=t=>point(...at(t),.026)
    for(let j=0;j<32;j++)m.beam(branch(j/32),branch((j+1)/32),.033,.024,0xb07941,'detail:wood')
    for(const t of [.084,.24,.464,.61,.77,.89]){
      const [u,v]=at(t)
      const side=v>0?-1:1
      blade(u,v,s*.153,side*.117,.032,.032,bloom?0xbba05b:0xd0904e,side*s*.016)
      blade(u,v,s*.167,-side*.015,.021,.027,sap,-.019*s*side)
    }
    for(const t of [.34,.83]){
      const [u,v]=at(t)
      flower(u,v*.67,.087,bloom?11:plum?5:silk?6:8)
    }
    for(let i=0;i<12;i++){
      const tip=t=>point(s*(extent-.025+.071*t*cos(t*PI*2)),.071*t*sin(t*PI*2),.043)
      m.beam(tip(i/12),tip((i+1)/12),.023,.021,sap,'detail:wood')
    }
  }
  flower(0,0,.124,bloom?13:plum?5:silk?6:8)
}
