// See docs/rebuild/temple-sources.md for the surviving volume and what is inferred.
// Two alternating fields, each with six columns of seventeen interrupted ink marks.
// Marks indicate type density at walking distance and do not transcribe a text.
export function paintFolds(c){
  c.fillStyle='#efda9e'
  c.fillRect(0,0,512,512)
  for(let page=0;page<2;page++){
    const a=page*256
    const shade=c.createLinearGradient(a,0,a+256,0)
    shade.addColorStop(0,page?'#fff6d644':'#713b1452')
    shade.addColorStop(1,page?'#713b1452':'#fff6d644')
    c.fillStyle=shade
    c.fillRect(a,0,256,512)
    c.fillStyle='#30231a'
    for(const y of [42,469])c.fillRect(a+28,y,200,2)
    for(let j=0;j<6;j++)for(let i=0;i<17;i++){
      const x=a+36+33*j,y=50+25*i,k=(i*7+j*3+page*5)%13
      c.fillRect(x+k%4,y,14,3)
      c.fillRect(x+6+k%5,y-2,3,18)
      c.fillRect(x,y+6,19-k%6,3)
      if(k%3)c.fillRect(x+1,y+4,3,10)
      if(k%2)c.fillRect(x+14,y+5,3,12)
      if(k!==3)c.fillRect(x+k%6,y+13,13,3)
    }
  }
}

const indigo=0x25374d
function closed(m,x,h,z){
  for(const dh of [.003,.041])m.box(x,h+dh,z,.15,.006,.29,indigo)
  m.box(x,h+.022,z,.144,.032,.284,0xe1c384,'fibrePaper')
  m.box(x-.046,h+.045,z+.044,.023,.002,.151,0xd2ad60)
}
export function sutraDesk(m,x,h,z){
  // Reader sits on the north side. Lay out a continuous folded sheet on
  // the east desk. Leave its partner at the west desk ready for packing.
  m.box(x,h+.004,z,1.28,.008,.565,0x76512f,'loom')
  if(x<0){
    for(let i=0;i<5;i++)for(let k=0;k<(i===4?1:3);k++)
      closed(m,x+(i-2)*.21,h+.008+k*.044,z)
    return
  }
  for(let j=0;j<3;j++)closed(m,x-.524,h+.008+j*.044,z+.03)
  closed(m,x+.519,h+.008,z-.035)
  const rise=.052,run=Math.sqrt(.144**2-rise**2)
  for(let j=0;j<6;j++){
    const a=x+(j-3)*run,b=x+(j-2)*run
    const l=h+.009+(j%2)*rise,r=h+.009+(1-j%2)*rise
    const u=(j%2)*.5
    m.quad('sutra',0xffffff,[a,l,z+.142],[b,r,z+.142],[b,r,z-.142],[a,l,z-.142],
      [u+.001,1,u+.499,0])
    m.quad('fibrePaper',0xe5c483,[a,l-.001,z-.142],[b,r-.001,z-.142],
      [b,r-.001,z+.142],[a,l-.001,z+.142])
  }
}
