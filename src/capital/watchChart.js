// A watchman's working sketch. Street and water-point positions are from
// the playable quarter. No medieval map or administrative boundary implied.
export const watchSites=[
  ['望火楼',-204.3,44],['太学公井',-162,59.45],
  ['太学',-161,71],['熟药惠民南局',-184.7,91.75]
]
export function paintWatchChart(c,watch){
  const paper=c.createLinearGradient(0,0,768,768)
  for(const [t,tint] of [[0,'#b59463'],[.23,'#dfc797'],[.71,'#ecd4a4'],[1,'#bd965e']])paper.addColorStop(t,tint)
  c.fillStyle=paper
  c.fillRect(0,0,768,768)
  c.strokeStyle='#623d27'
  c.lineWidth=4
  c.strokeRect(25,22,718,724)
  c.lineWidth=2
  c.strokeRect(34,31,700,706)
  c.save()
  c.translate(367,370)
  c.scale(10,10)
  c.translate(181,-67)
  c.lineCap='round'
  c.lineJoin='round'
  function line(points,colour,width){
    c.strokeStyle=colour
    c.lineWidth=width
    c.beginPath()
    for(const [x,z] of points)c.lineTo(x,z)
    c.stroke()
  }
  // Lines flanking the lanes leave their intersections open.
  const lanes=[[[-195,36],[-195,98]],[[-212,51],[-151,50.7]],
    [[-211,86.6],[-150,86.6]],[[-162,51],[-162,58]]]
  for(const [colour,width] of [['#765134',3.6],['#edd6a9',2.7]])
    for(const points of lanes)line(points,colour,width)
  for(const [x,z,w,d,n] of [[-205,42,10,10,2],[-182,42,16,10,3],[-180,67,16,21,3],
    [-161,72,16,19,2],[-205,69,11,25,5],[-183,93,16,7,2],[-161,93,15,7,3]]){
    c.strokeStyle='#734a31'
    c.lineWidth=.32
    c.strokeRect(x-w/2,z-d/2,w,d)
    for(let j=0;j<n;j++){
      const a=z-d/2+1+j*d/n
      c.fillStyle='#856646'
      c.fillRect(x-w*.39,a,w*.78,d/n*.41)
      line([[x-w*.36,a+.6],[x+w*.36,a+.6]],'#d1b985',.17)
    }
  }
  const red='#9f3524'
  for(const [i,[,x,z]] of watchSites.entries()){
    if(i===1){
      c.beginPath()
      c.arc(x,z,1.74,0,Math.PI*2)
      c.strokeStyle='#245459'
      c.lineWidth=.72
      c.stroke()
    }else{
      c.fillStyle=red
      c.fillRect(x-1.4,z-1.4,2.8,2.8)
      c.strokeStyle='#edd09c'
      c.lineWidth=.2
      c.strokeRect(x-.96,z-.96,1.92,1.92)
    }
  }
  line([[-204.3,47],[-204.3,51],[-195,51],[-195,86.6],[-184.7,86.6],[-184.7,89]],red,.47)
  line([[-195,51],[-162,50.7],[-162,56.4]],'#245459',.42)
  c.restore()
  // The wall texture is static. Only the inspected copy shows the current post.
  if(!watch)return
  c.save()
  c.font='700 38px WindSong,serif'
  c.textBaseline='middle'
  c.textAlign='center'
  const stops=[['望火楼',134,85,'fire-watch'],['太学公井',556,238,'academy-well'],['太学',446,493],['南局',330,697]]
  for(const [label,x,y,place] of stops){
    const active=!watch.moving&&place===watch.place
    const width=label.length*40+30
    c.fillStyle=active?'#922f20':'#273d33'
    c.fillRect(x-width/2,y-29,width,58)
    c.fillStyle='#fff0c9'
    c.fillText(label,x,y+1)
    if(active){
      c.beginPath()
      c.moveTo(x-16,y+27);c.lineTo(x,y+44);c.lineTo(x+16,y+27)
      c.fillStyle='#922f20';c.fill()
    }
  }
  c.restore()
}

export function watchChart(m,block,y){
  const elm=0x754024,brass=0xb88142
  // East wall between the desk end and the window post.
  m.face(3,2,.77)
  m.box(0,y+1.39,.021,1.81,1.71,.042,elm)
  m.panel('watchChart',0,y+1.39,.045,1.76,1.67,0xfff8ea)
  for(const s of [-1,1]){
    const h=y+1.39+s*.866
    m.beam([-.923,h,.057],[.923,h,.057],.076,.079,elm,'wood',true)
    for(const t of [-1,1])m.box(.947*t,h,.057,.05,.087,.089,brass,'iron')
    m.beam([.62*s,y+2.29,.055],[0,y+2.65,.056],.02,.02,0x835d38,'reed',true)
  }
  m.box(0,y+2.65,.051,.067,.065,.109,elm)
  block(1.946,.77,.108,1.944,y+2.69,y+.48)
  m.face(0)
}
