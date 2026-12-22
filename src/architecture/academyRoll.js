// Song shi 157 records monthly entries for conduct and scholarship.
// The binding and page design are original. No personal names or marks.
const conduct='M8 31Q23 23 33 6M5 63Q26 48 35 31M22 49V95M47 15H88M39 42H96M75 44V86Q75 96 60 90'
const scholarship='M7 10H94M34 3V17M67 3V17M12 26H46M29 19V34M6 34H51M21 35Q19 44 6 46M36 36V42H48V39M12 52H44M29 46V62M8 64L49 60M56 31H80L79 51Q79 63 90 63L94 54M68 20Q68 51 52 65M56 41L74 54M24 72H78M8 80H94M43 81L27 92L74 90M65 84L79 96'

export function paintRoll(c){
  c.fillStyle='#e4cea0'
  c.fillRect(0,0,768,512)
  for(let j=0;j<2;j++){
    const a=j*384
    const shade=c.createLinearGradient(a,0,a+384,0)
    shade.addColorStop(0,j?'#70421b80':'#70421b29')
    shade.addColorStop(.11,'#fff8db18')
    shade.addColorStop(.89,'#fff8db18')
    shade.addColorStop(1,j?'#70421b29':'#70421b80')
    c.fillStyle=shade
    c.fillRect(a,0,384,512)
    c.save()
    c.translate(a+150,23)
    c.scale(.84,.84)
    c.strokeStyle='#2f211e'
    c.lineWidth=j?6:4.5
    c.lineCap=c.lineJoin='round'
    c.stroke(new Path2D(j?conduct:scholarship))
    c.restore()
    c.strokeStyle='#94472d'
    c.lineWidth=3
    c.strokeRect(a+32,124,320,338)
    c.fillStyle='#a05b39'
    for(let k=1;k<8;k++)c.fillRect(a+31+40*k,124,2,338)
    // Interrupted strokes indicate line density only. Leave blank columns.
    for(let k=2-j;k<8;k++){
      const x=a+52+40*k
      c.fillStyle=k===4?'#843624':'#493325'
      for(let i=0;i<6+(j+3*k)%5;i++){
        const y=151+31*i
        c.fillRect(x-8,y-6,12+i%5,3)
        c.fillRect(x-6+i%6,y-10,3,15)
        if((k+i)%3)c.fillRect(x-6,y+3,15,3)
        if(i%2)c.fillRect(x+4,y-9,3,11)
      }
    }
  }
}

export function academyRoll(m,x,h,z){
  // At the east desk the bench faces local -z. UV top points away
  // from the seated reader. Each leaf rises towards its outer edge.
  m.box(x,h+.012,z+.122,.939,.024,.651,0x374a4c)
  for(const s of [-1,1]){
    const u=x+s*.222
    for(let k=0;k<3;k++)m.box(u,h+.031+k*.014,z+.122,.441,.014,.61,k%2?0xbfa47b:0xedce96,'fibrePaper')
    const a=x+(s-1)*.222,b=a+.444
    const low=h+.067,high=h+.084
    const left=s<0?high:low,right=s<0?low:high,t=s<0?0:.5
    for(const v of [z+.427,z-.183]){
      const edge=[[a,h+.066,v],[b,h+.066,v],[b,right,v],[a,left,v]]
      if(v<z)edge.reverse()
      m.quad('fibrePaper',0xd0b480,...edge)
    }
    m.box(x+s*.443,h+.075,z+.122,.002,.018,.61,0xc5a67b,'fibrePaper')
    m.quad('academyRoll',0xffffff,[a,left,z+.427],[b,right,z+.427],
      [b,right,z-.183],[a,left,z-.183],[t,0,t+.5,1])
  }
  for(let j=0;j<3;j++){
    const y=h+.077*j,u=x-.789+j*.018,v=z-.063-j*.04
    m.box(u,y+.036,v,.446,.072,.614,0xdbc190,'fibrePaper')
    m.box(u,y+.073,v,.455,.008,.625,[0x733327,0x505e58,0x9b683d][j])
    m.box(u,y+.079,v,.033,.004,.628,0xddb985)
    for(const s of [-1,1])m.box(u,y+.04,v+s*.314,.033,.079,.006,0xddb985)
    m.box(u+.138,y+.079,v-.11,.065,.004,.256,0xdac08c,'fibrePaper')
  }
  // A paperweight and a brush laid across the back of the writing area.
  for(const s of [-1,1])m.box(x+.19*s,h+.021,z-.359,.063,.042,.14,0x596f63,'stone')
  m.beam([x-.298,h+.054,z-.359],[x+.24,h+.054,z-.359],.024,.024,0x976033)
  m.beam([x+.24,h+.054,z-.359],[x+.31,h+.054,z-.359],.021,.021,0x2c221e)
}
