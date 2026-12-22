// Backlit mulberry paper. Wash, fibres, and the ink shadow of bamboo on the
// inside of the frame. Keep the texture independent of the city random stream.
import {rng} from '../craft.js'

export function paintPaper(c){
  const rand=rng(826)
  const light=c.createRadialGradient(664,331,16,624,301,608)
  for(const [k,col] of [[0,'#ffe7aa'],[.39,'#edcf96'],[.82,'#cb9c6f'],[1,'#977251']])light.addColorStop(k,col)
  c.fillStyle=light;c.fillRect(0,0,1024,512)
  for(let i=0;i<6600;i++){
    const x=rand()*1024,y=rand()*512
    c.beginPath();c.moveTo(x,y)
    c.lineTo(x+rand()*18-5,y+rand()*6-3)
    c.strokeStyle=i%2?'#70411f1a':'#fff3db28'
    c.lineWidth=.26+rand()
    c.stroke()
  }
  function leaf(x,y,a,l){
    c.save();c.translate(x,y);c.rotate(a);c.scale(l,l)
    c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(.28,-.16,.74,-.02,1,.23)
    c.bezierCurveTo(.61,.018,.28,.21,0,0)
    c.fill();c.restore()
  }
  for(const [x,dx,opacity] of [[958,-.46,.17],[55,.38,.33],[32,.89,.24],[799,.19,.26]]){
    c.save();c.fillStyle=c.strokeStyle='#36291e'
    c.globalAlpha=opacity
    for(let i=0;i<6;i++){
      const y=578-i*111,u=x+i*111*dx,v=u+111*dx
      c.lineWidth=11-i*.97
      c.beginPath();c.moveTo(u,y);c.quadraticCurveTo((u+v)/2+3,y-60,v,y-108);c.stroke()
      c.fillRect(v-9,y-116,17,5)
      const s=(i%2===0?1:-1)*Math.sign(dx)
      const bx=u+s*(93+rand()*62),by=y-43-rand()*75
      c.beginPath();c.moveTo(u,y);c.quadraticCurveTo(u+s*50,y-83,bx,by);c.lineWidth=2.8;c.stroke()
      for(let j=0;j<8;j++){
        const t=rand()*.68+.32
        leaf(u+(bx-u)*t,y+(by-y)*t-13*(1-t),s>0?rand()*2.7-1.26:Math.PI+rand()*2.5-1.15,34+rand()*68)
      }
    }
    c.restore()
  }
  for(let i=1;i<4;i++){
    c.fillStyle='#54371d27';c.fillRect(256*i-2,0,4,512)
  }
}
