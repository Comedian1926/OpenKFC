// Hose-like sweep along a continuous line with two cut ends. A slightly
// skewed weave follows the lay, rather than restarting on every segment.
function line(m,turns,sides,point,tint){
  const count=16*turns
  const ring=i=>Array.from({length:sides},(_,j)=>point(i/16,2*Math.PI*j/sides))
  let a=ring(0)
  for(let i=0;i<count;i++){
    const b=ring(i+1)
    for(let j=0;j<sides;j++){
      const k=(j+1)%sides,u=i/16,v=j/sides*.32,d=.32/sides
      m.quad('reed',tint,a[j],b[j],b[k],a[k],
        [u,v+u/2,u+.0625,v+(u+.0625)/2,u+.0625,v+d+(u+.0625)/2,u,v+d+u/2])
    }
    if(!i||i===count-1){
      const edge=i?b:a
      const c=edge[0].map((_,k)=>edge.reduce((n,p)=>n+p[k]/sides,0))
      for(let j=0;j<sides;j++){
        const p=edge[j],q=edge[(j+1)%sides]
        m.quad('reed',0xb79568,i?q:p,i?p:q,c,c)
      }
    }
    a=b
  }
}

export function spareLine(m,x,y,z,turns,phase){
  // The first turn lies against the board. The rise is concentrated at
  // the crossover, with the same pitch thereafter to support each course.
  const radius=.242+.009*Math.cos(phase),gauge=.036
  const height=t=>Math.floor(t)+Math.min(1,Math.max(0,(t%1-.72)/.28))
  const radial=a=>radius+.009*Math.sin(a*3+phase)
  line(m,turns,6,(t,b)=>{
    const a=phase+t*Math.PI*2,r=radial(a)+gauge*Math.cos(b)
    return [x+r*Math.sin(a),y+.032+.068*height(t)+gauge*Math.sin(b),z+r*Math.cos(a)]
  },turns===4?0xf6daad:0xffedc0)
  // A pair of ties around the bundle, away from the raised end.
  for(const da of [1.24,3.82]){
    const a=phase+da,r=radial(a),top=y+.068*(turns-1)+.069
    const p=(s,h)=>[x+(r+s*.039)*Math.sin(a),h,z+(r+s*.039)*Math.cos(a)]
    for(const s of [-1,1])m.beam(p(s,y+.01),p(s,top),.022,.017,0x8c4929,'wood',true)
    m.beam(p(-1,top),p(1,top),.022,.017,0x8c4929,'wood',true)
  }
}

export function wellGear(m){
  const x=.03,z=.184
  // Finish the winding at the near tangent, exactly above the bridle.
  line(m,10,6,(t,b)=>{
    const a=-t*2*Math.PI,r=z+.024*Math.cos(b)
    return [x+(t-10)*.051+.024*Math.sin(b),1.74+r*Math.sin(a),r*Math.cos(a)]
  },0xffe3af)
  m.beam([x,1.74,z],[x,1.135,z],.042,.042,0xf8d19a,'reed',true)
  for(const s of [-1,1]){
    m.beam([x+s*.192,.89,z],[x,1.151,z],.028,.028,0xffebc5,'reed',true)
    m.box(x+s*.197,.871,z,.027,.104,.048,0xb28250)
  }
  for(let j=0;j<3;j++)m.box(x,1.135+.018*j,z,.066,.013,.066,0xcb9452)
  // A full bucket just lifted out of the well, with lighter cut edges,
  // two hoops and alternating wet staves. Keep the water below the rim.
  const base=.495
  const point=(i,r,h)=>[x+r*Math.sin(i*Math.PI/8),base+h,z+r*Math.cos(i*Math.PI/8)]
  for(let i=0;i<16;i++){
    const a=i+.019,b=i+1-.019
    m.quad('wood',i%3?0xdba56a:0xb98757,point(a,.172,0),point(b,.172,0),point(b,.208,.36),point(a,.208,.36),[0,0,.36,.08])
  }
  m.lathe(x,base,z,[[.169,0],[.205,.36],[.18,.36],[.149,.043],[0,.043]],0xcda575,'wood',16)
  m.lathe(x,base+.357,z,[[.211,0],[.211,.012],[.179,.012],[.179,0]],0xf2cd91,'wood',16)
  for(const h of [.067,.284])m.lathe(x,base+h,z,[[.175+h*.1,0],[.178+h*.1,.03]],0xab9882,'iron',16)
  m.lathe(x,base+.303,z,[[.177,0],[0,0]],0x789b91,'glaze',16)
  for(const [r,h] of [[.348,.004],[.379,.002],[.468,.001]]){
    m.lathe(x,.23,z,[[r,0],[r-.012,h],[r-.024,0]],0x769589,'glaze',24)
  }
}
