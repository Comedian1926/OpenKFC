// A strip of moulded bricks on a polygon chord. Inward and outward reliefs
// use the same mould with reversed tangent and depth. Keep the centre below
// the upper belt so the rim never cuts the head of the seated figure.
export function votiveRow(m,p,r,base,side,layer,l,u){
  const count=2*Math.floor(r/.88),size=r/count
  const recess=0x564739,clay=0xb29269
  for(let j=0;j<count;j++){
    if(j/count<l||(j+1)/count>u)continue
    const point=(x,y,z)=>p((j+.5+side*x)/count,r+side*(.08+size*z),base+1.47+size*y)
    const patch=(color,a,b,c,d)=>m.quad(layer,color,point(...a),point(...b),point(...c),point(...d))
    const slab=(y,w,h,top,z,col)=>patch(col,[-w,y,z],[w,y,z],[top,h,z],[-top,h,z])
    slab(-.48,.48,.48,.48,0,j%3?0x997854:0x927553)
    // A square rim slopes into the niche. Eight facets give the opening a
    // rounded profile without paying a cylinder mesh per brick.
    const ring=(i,radius,z)=>{
      const a=Math.PI*i/4
      return [radius*Math.cos(a),radius*Math.sin(a),z]
    }
    for(let i=0;i<8;i++){
      patch(i<4?0xd0ab76:0x846040,ring(i,.44,.01),ring(i+1,.44,.01),ring(i+1,.386,.061),ring(i,.386,.061))
      if(i%2===0)patch(recess,ring(i,.386,.061),ring(i+1,.386,.061),ring(i+2,.386,.061),[0,0,.015])
    }
    slab(-.266,.184,-.211,.274,.077,0xb0885b)
    slab(-.205,.277,-.087,.153,.095,clay)
    slab(-.096,.15,.087,.119,.107,j%2?0xc4a67b:clay)
    slab(.086,.066,.231,.095,.104,0xd1af7b)
    slab(.231,.093,.285,.041,.104,0x916a40)
  }
}

// On the entrance storey separate the brown facing from the mortar bed.
// Stagger joints, trim the end bricks against the open portal, and stop
// short of the lower ledge and lintel.
export function brownFacing(band,r,base,top,k,l,u){
  const colors=[0x704530,0x754c37,0x62402e,0x79513b,0x69442e]
  const rows=17,dy=(top-base-.91)/rows
  for(let i=0;i<rows;i++){
    const h=base+.36+i*dy
    for(let j=0;j<=8;j++){
      const start=(j-(i%2)*.5)/8
      const a=Math.max(l,start)+.002,b=Math.min(u,start+.125)-.002
      if(b>a)band(r+.058,h,h+dy-.016,colors[(i*3+j*7+k)%5],'stone',a,b)
    }
  }
}
