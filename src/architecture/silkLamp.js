// Gourd tassel, bamboo ribs and lacquered copper collars for the hanging lamps.
// Shared UVs leave the upper and lower bands aligned at every diameter.
export function silkLamp(m,x,y,z,size=1,bracket=true){
  const red=0x973324, bronze=0x9d6835, gold=0xd3a459
  const bottom=y-.84*size
  m.lampAnchor?.(x,y-.524*size,z,size)
  if(bracket)m.box(x,y+.019,z-.235,.082,.075,.605,0x513932)
  m.hanging(y,-size,x,z)
  m.box(x,y-.115*size,z,.029,.23*size,.029,0x543229)
  const turn=(profile,col,layer,sides=10)=>{
    m.lathe(x,bottom,z,profile.map(([r,h])=>[r*size,h*size]),col,layer,sides)
  }
  turn([[.12,0],[.193,.063],[.221,.136],[.228,.32],[.22,.51],[.19,.578],[.12,.632]],0xffefcc,'lantern',12)
  // Close both ferrules so the wick pin and pendant sit in solid collars.
  for(const t of [-.029,.661])turn([[.079,t-.009],[.079,t+.009],[0,t+.009]],0x62432a,'wood',10)
  for(const [lit,s] of [[0,-1],[.632,1]]){
    const rim=[[.151,-.012],[.15,.017],[.096,.042],[.065,.052]]
    if(s<0)rim.reverse()
    turn(rim.map(([r,h])=>[r,lit+s*h]),0x64432b,'wood',8)
    if(size>=.9)turn([[.151,lit-.006],[.153,lit+.006]],gold,'detail:stone',12)
  }
  if(size<.9){
    m.box(x,bottom-.111*size,z,.039,.183*size,.039,red)
    m.hanging()
    return
  }
  turn([[.044,-.276],[.026,-.15],[.009,-.127],[.016,-.071],[.028,-.047]],red,'wood',6)
  turn([[.011,-.146],[.03,-.122],[.026,-.096],[.009,-.08]],bronze,'detail:stone',8)
  turn([[.027,-.179],[.03,-.162]],gold,'detail:stone',8)
  for(let j=0;j<5;j++){
    const t=j*2*Math.PI/5
    const pt=(r,h)=>[x+r*size*Math.cos(t),bottom-h*size,z+r*size*Math.sin(t)]
    m.beam(pt(.017,.156),pt(.047,.256+.033*Math.cos(3*t)),.012,.012,j%2?red:0xaa4925,'detail:wood')
  }
  m.hanging()
}

export function paintLamp(c){
  const w=c.canvas.width,h=c.canvas.height
  c.scale(w/512,h/256)
  const g=c.createLinearGradient(0,0,0,256)
  for(const [t,col] of [[0,'#591709'],[.12,'#ce3513'],[.4,'#fd7627'],[.57,'#ffac44'],[.84,'#dc4512'],[1,'#621a0b']])g.addColorStop(t,col)
  c.fillStyle=g
  c.fillRect(0,0,512,256)
  c.fillStyle='#4816076e'
  for(let y=8;y<256;y+=12)c.fillRect(0,y,512,1.8)
  c.fillStyle='#5b1f0f55'
  for(let j=0;j<12;j++)c.fillRect(j*512/12,0,2.4,256)
  for(let k=0;k<2;k++){
    c.save()
    if(k){c.translate(0,256);c.scale(1,-1)}
    c.fillStyle='#641910'
    c.fillRect(0,4,512,25)
    c.fillStyle='#efa04d'
    c.fillRect(0,6,512,2)
    c.fillRect(0,26,512,2)
    for(let x=0;x<512;x+=32){
      c.beginPath()
      c.moveTo(x,18);c.lineTo(x+16,10);c.lineTo(x+32,18);c.lineTo(x+16,24)
      c.fill()
    }
    c.restore()
  }
  for(let i=0;i<4;i++){
    c.save()
    c.translate(64+128*i,128)
    c.strokeStyle='#762412ad';c.lineWidth=3.8
    for(const r of [43,47]){
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
    }
    for(let j=0;j<8;j++){
      c.rotate(Math.PI/4)
      c.beginPath()
      c.moveTo(0,-6);c.quadraticCurveTo(15,-20,0,-37);c.quadraticCurveTo(-15,-20,0,-6)
      c.stroke()
    }
    c.restore()
  }
}
