// See docs/rebuild/prefecture-sources.md. The stele itself is 96 × 214 × 24 cm.
// The footing, east bay and lettering treatment are reconstruction choices.
const title=[
  // 開封　府題　名記, vertical pairs read from the right.
  'M5 96V12Q5 5 12 5H40V38H5M5 21H40M95 96V12Q95 5 88 5H60V38H95M60 21H95M22 50H78M20 70H80M38 50V74Q38 89 25 94M62 50V94',
  'M9 19H48M28 4V37M4 37H53M10 57H47M28 43V80M5 87L51 76M57 31H97M80 5V85Q80 97 66 92M56 48L66 60',
  'M51 4V16M94 16H24Q13 16 13 29V71Q13 85 5 94M44 28Q39 46 22 59M36 47V95M50 47H95M76 28V86Q76 95 63 92M50 59L61 70',
  'M9 6H40V36H9ZM9 21H40M5 47H44M24 47V81M24 63H42M11 58Q11 86 4 93M10 74Q24 94 56 94H94M52 6H95M77 6L67 22M54 22H91V73H54ZM54 39H91M54 56H91M62 73L50 84M81 73L94 85',
  'M39 4Q34 21 10 34M34 16H86Q67 48 7 59M24 25L52 43M22 60H84V92H22Z',
  'M24 5L30 14M4 23H47M11 36H41M11 49H41M10 63H41V92H10ZM55 11H90V48H56V81Q56 92 68 92H86Q95 92 95 78'
]

export function paintStele(c){
  let seed=1105
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  c.fillStyle='#514e48'
  c.fillRect(0,0,512,1024)
  for(let i=0;i<500;i++){
    const x=512*rand(),y=1024*rand(),r=7+rand()*73
    const haze=c.createRadialGradient(x,y,0,x,y,r)
    haze.addColorStop(0,i%2?'#cfc3ad18':'#13171425')
    haze.addColorStop(1,'#675f5400')
    c.fillStyle=haze
    c.fillRect(x-r,y-r,r*2,r*2)
  }
  for(const [i,d] of title.entries()){
    c.save()
    c.translate(302-91*Math.floor(i/2),36+92*(i%2))
    c.scale(.71,.84)
    const path=new Path2D(d)
    c.lineJoin=c.lineCap='round'
    c.lineWidth=7;c.strokeStyle='#26241f';c.stroke(path)
    c.translate(.4,1.8)
    c.lineWidth=4.1;c.strokeStyle='#cbbd9e';c.stroke(path)
    c.restore()
  }
  // Preserve the 21 column rhythm without inventing an official list.
  c.strokeStyle='#272720'
  c.strokeRect(22,227,468,768)
  c.strokeStyle='#a89d86'
  c.strokeRect(24,229,464,764)
  // Inscribed names are larger than their paired vertical glosses.
  // Suggest eroded brush strokes at this scale, never substitute fictional names.
  const dark=new Path2D(),light=new Path2D()
  function traces(x,y,size,n){
    for(let a=0;a<n;a++){
      const u=x+size*(rand()-.5)*.73,v=y+size*rand()*.73
      const len=size*(.18+.27*rand())
      const dx=a%3===0?0:a%3===1?len:-.43*len
      const dy=a%3===1?-.08*len:len
      dark.moveTo(u,v);dark.lineTo(u+dx,v+dy)
      light.moveTo(u,v+.84);light.lineTo(u+dx,v+dy+.84)
    }
  }
  for(let j=0;j<21;j++){
    const x=476-j*22
    c.fillStyle='#28282080'
    c.fillRect(x-11,232,1,758)
    for(let k=0;k<11;k++){
      const entry=j*11+k
      if(entry>=183)break
      const y=236+68*k
      const size=entry<138?12:10+rand()*4
      const length=rand()<.73?3:2
      for(let i=0;i<length;i++)traces(x,y+i*13,size,14)
      for(const side of [-1,1]){
        const rows=side===1?4:2+Math.floor(rand()*3)
        for(let i=0;i<rows;i++)traces(x+side*4.5,y+length*13+1+i*6,5.6,7)
      }
    }
  }
  c.lineWidth=1.35;c.strokeStyle='#201e1b';c.stroke(dark)
  c.lineWidth=.96;c.strokeStyle='#b9af97';c.stroke(light)
  for(let i=0;i<9700;i++){
    c.fillStyle=i%3?'#201b1536':'#d2c9b54d'
    c.fillRect(512*rand(),1024*rand(),rand()*2,rand()*4)
  }
}

export function prefectureStele(m,x,y,z){
  const body=0x817970
  m.box(x,y+.067,z,1.276,.134,.612,0xa39b8e,'stone')
  m.box(x,y+.167,z,1.104,.066,.441,body,'stone')
  // The flat face and the rounded crown share a continuous inscription UV.
  const p=(a,b,s=1)=>[x+a,y+.2+b,z+s*.12]
  let a=.48,b=0
  for(let j=0;j<=12;j++){
    const angle=j*Math.PI/24
    const u=.14+.34*Math.cos(angle),v=1.8+.34*Math.sin(angle)
    m.quad('stele',0xffffff,p(-a,b),p(a,b),p(u,v),p(-u,v),
      [.5-a/.96,b/2.14,.5+a/.96,b/2.14,.5+u/.96,v/2.14,.5-u/.96,v/2.14])
    m.quad('stone',body,p(a,b,-1),p(-a,b,-1),p(-u,v,-1),p(u,v,-1))
    m.quad('stone',body,p(a,b),p(a,b,-1),p(u,v,-1),p(u,v))
    m.quad('stone',body,p(-a,b,-1),p(-a,b),p(-u,v),p(-u,v,-1))
    a=u;b=v
  }
  m.quad('stone',body,p(-a,b),p(a,b),p(a,b,-1),p(-a,b,-1))
}
