// Fictional river survey. The grid borrows a convention seen on the 1136
// Yu ji tu, not its geography, scale or lettering. Independent paper grain.
export function paintSurvey(c){
  let seed=812
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const ink='#503b2c',vermilion='#943923'
  c.fillStyle='#efdbaf'
  c.fillRect(0,0,1024,512)
  for(let i=0;i<200;i++){
    const x=random()*1024,y=random()*512,r=random()*81+6
    const wash=c.createRadialGradient(x,y,0,x,y,r)
    wash.addColorStop(0,'#86512715')
    wash.addColorStop(1,'#86512700')
    c.fillStyle=wash
    c.fillRect(x-r,y-r,r*2,r*2)
  }
  c.lineJoin=c.lineCap='round'
  function line(path,width,color){
    c.strokeStyle=color
    c.lineWidth=width
    c.stroke(new Path2D(path))
  }
  for(let i=1;i<24;i++)line('M'+(32+i*40)+' 16v480',1,'#683f2966')
  for(let i=1;i<12;i++)line('M32 '+(16+i*40)+'h960',1,'#683f2966')
  c.beginPath()
  c.rect(32,16,960,480)
  c.save()
  c.clip()
  // Faint overlapping contours and short downhill hatching along the banks.
  for(const [u,v,n] of [[50,117,11],[351,93,7],[574,151,6],[687,94,9],[460,460,14],[80,395,4]]){
    for(let i=0;i<n;i++){
      const x=u+31*i,y=v+random()*34,h=21+random()*46
      c.save()
      c.translate(x,y)
      c.scale(.67+random()*.7,h/48)
      const outline='M-27 2Q-11 -5 -8 -23T2 -44Q7 -44 11 -26T34 2'
      c.fillStyle='#97956c88'
      c.fill(new Path2D(outline))
      line(outline,2,ink)
      for(let k=0;k<7;k++)line('M'+(1+1.3*k)+' '+(-37+4*k)+'l'+(4+random()*10)+' 18',1,'#52412890')
      c.restore()
    }
  }
  for(const [d,w] of [
    ['M10 186Q98 166 164 238T341 296C459 283 386 191 529 220S597 314 698 318S745 389 830 345S900 249 1024 270',13],
    ['M254 0C223 83 357 109 290 174S254 251 275 309',6],
    ['M690 318Q746 259 824 232T881 123L931 0',7],
    ['M162 512C191 405 362 448 384 277',5],
    ['M638 0C660 80 523 95 527 220',4],
    ['M1024 466Q841 452 825 348',6]
  ]){
    line(d,w+3,'#394d46')
    line(d,w,'#829888')
    line(d,w*.39,'#a8b6a0')
  }
  const sites=[[114,179],[203,319],[363,227],[522,281],[643,209],[803,297],[939,317]]
  c.setLineDash([7,5])
  line('M'+sites.map(p=>p.join(' ')).join('L'),2.6,vermilion)
  c.setLineDash([])
  for(const [x,y] of sites){
    c.save()
    c.translate(x,y)
    c.fillStyle='#d6bb8d'
    c.fillRect(-14,-11,28,22)
    line('M-14 11v-22h28v22H4M-4 11h-10M-6 9h12M-8 4h16M-4 4v-6h8v6M-7 -2l7 -4 7 4',2.5,ink)
    c.restore()
  }
  c.restore()
  for(const a of [0,5]){
    c.lineWidth=a?1:2
    c.strokeStyle=ink
    c.strokeRect(32-a,16-a,960+2*a,480+2*a)
  }
  for(let x=112;x<992;x+=160){
    c.fillStyle='#82552b2e'
    c.fillRect(x,0,2,512)
    c.fillStyle='#fff6cf50'
    c.fillRect(x+2,0,3,512)
  }
  const pixels=c.getImageData(0,0,1024,512),a=pixels.data
  for(let i=0;i<a.length;i+=4){
    const n=(random()+random()-1)*22
    for(let j=0;j<3;j++)a[i+j]+=n
  }
  c.putImageData(pixels,0,0)
}
