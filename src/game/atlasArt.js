// Gold linework on the same north-up survey as the minimap. Pictograms sit
// above the streets, with a fine leader to the surveyed entrance.
import {rng} from '../craft.js'

function tier(x,y,width,height){
  const w=width/2,h=height
  return `<g transform="translate(${x} ${y})">
    <path fill="#142828" d="M${-.72*w} 0H${.72*w}V${h}H${-.72*w}Z"/>
    <path stroke-width="1.7" d="M${-.6*w} 1v${h} M${.6*w} 1v${h} M${-.2*w} 1v${h} M${.2*w} 1v${h}"/>
    <path stroke-width="2.6" stroke-dasharray="2 2" d="M${-.54*w} ${h*.45}h${1.08*w}"/>
    <path fill="#193436" d="M${-w} -4Q${-.65*w} -2 ${-.27*w} -12H${.27*w}Q${.65*w} -2 ${w} -4L${.82*w} 1H${-.82*w}Z"/>
    <path d="M${-.36*w} -15l2 3h${.72*w-4}l2 -3 M${-w} -6Q${-w} -1 ${-.64*w} -2H${.64*w}Q${w} -1 ${w} -6 M${-.82*w} ${h}h${1.64*w}"/>
    <path opacity=".75" stroke-width="4.5" stroke-dasharray="1 2" d="M${-.47*w} -5.4h${.94*w}"/>
  </g>`
}
const gate=tier(0,-4,57,11)+'<path fill="#182724" d="M-32 7h64l3 13H6v-6a6 6 0 0 0-12 0v6h-29Z"/><path d="M-35 4h70M-28 11h14m28 0h14"/>'
const motifs={
  gate, palace:tier(-25,9,24,9)+tier(25,9,24,9)+tier(0,-6,42,10)+tier(0,6,55,12),
  tower:tier(0,-15,32,9)+tier(0,-4,44,9)+tier(0,7,57,12),
  temple:tier(0,-16,18,5)+tier(0,-9,27,6)+tier(0,-1,35,6)+tier(0,8,43,11)+'<path d="M0 -36v8"/>',
  house:tier(0,3,58,15)+'<path d="M-30 22h60M-11 18v4m22-4v4"/>',
  bridge:'<path fill="#193436" d="M-39 13Q0 -27 39 13v4Q0 -15 -39 17Z"/><path d="M-39 7Q0 -33 39 7M-29 6v-9m13 1v-10m16 6v-9m16 13v-10m13 18v-9M-35 21h23m3-5h24m4 5h16"/>',
  boat:'<path d="M-32 8Q0 12 32 5L21 16h-42ZM-4 9v-39M0 -24Q16 -14 19 1L0 4ZM-9 -17Q-20 -11 -23 3h14ZM-24 21h29m4 0h23"/>',
  fair:tier(0,0,48,12)+'<path d="M-29 21v-23m58 23v-23M-34 -2h10m5 19h38m5-19h10"/><path stroke-width="6" stroke-linecap="round" d="M-29 4v5m58-5v5"/>'
}
export function landmark(type){
  return `<svg aria-hidden="true" viewBox="-42 -38 84 68">${motifs[type]}<path d="M-38 25h20m3 0h39m4 0h9M-18 29H8" opacity=".65"/></svg>`
}

// The stipple, ridges and wisps are drawn once per viewport, never in the frame loop.
export function finishChart(ctx){
  const rand=rng(810),w=1000*Math.max(1,ctx.canvas.width/ctx.canvas.height),h=w*ctx.canvas.height/ctx.canvas.width
  ctx.save()
  ctx.scale(ctx.canvas.width/w,ctx.canvas.width/w)
  const wash=(x,y,r,c)=>{
    const g=ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,c);g.addColorStop(1,'transparent')
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  for(let i=0;i<70;i++)wash(rand()*w,rand()*h,40+rand()*150,i%2?'#84bba216':'#0b1b25a1')
  function ridge(x,y,r){
    ctx.save()
    ctx.translate(x,y);ctx.scale(r,r)
    const outline=new Path2D('M-115 0Q-62 -14 -48 -38L-36 -41L-15 -72L-4 -76L4 -89L14 -74L25 -69L40 -41Q51 -43 72 -19L116 0')
    const fade=ctx.createLinearGradient(0,-90,0,0)
    fade.addColorStop(0,'#668574');fade.addColorStop(.44,'#284644');fade.addColorStop(1,'#102c3000')
    ctx.fillStyle=fade;ctx.fill(outline)
    ctx.strokeStyle='#c9bf8577';ctx.lineWidth=1.2;ctx.stroke(outline)
    ctx.clip(outline)
    for(let i=0;i<90;i++){
      const x=rand()*170-85,y=rand()*-98
      ctx.strokeStyle=i%3?'#0b232876':'#c8b87967'
      ctx.lineWidth=rand()*2
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-5,y+12);ctx.lineTo(x-4,y+15);ctx.lineTo(x-18,y+25);ctx.stroke()
    }
    ctx.restore()
  }
  for(const [x,y] of [[70,207],[w-108,h-100],[76,h-77],[w-72,241]]){
    for(let i=0;i<6;i++)ridge(x+rand()*178-89,y-rand()*56,.65+rand()*1.1)
    for(let i=0;i<36;i++){
      ctx.fillStyle='#bdbf942e'
      ctx.fillRect(x+rand()*200-100,y-rand()*36,rand()*105,.5+rand())
    }
  }
  // Cloud ribbons on the margins and small pine groups between ridges.
  for(const [x,y,scale] of [[-65,h*.39,1.2],[w+65,h*.78,-1.3],[w*.29,h*.93,.74],[w*.72,h*.12,-.8]]){
    ctx.save()
    ctx.translate(x,y);ctx.scale(scale,Math.abs(scale))
    ctx.strokeStyle='#dbbc7477';ctx.lineWidth=1.25
    ctx.stroke(new Path2D('M-24 6h92q24 0 8 -7h-18q-9 0 -8 -6t14 -6h21q10 -1 5 -6t-35 -4h64q19 0 11 7t-16 2q-8 -4 13 -4 M92 4h87q20 0 4 -5h-62q-25 -3 -4 -7h39q28 -3 -9 -4h-6m-25 21h105m-74 5h35m-9 -21h62'))
    ctx.restore()
  }
  for(const [x,y] of [[72,h*.85],[w*.88,h*.88],[w*.1,h*.2],[w*.05,h*.4],[w*.95,h*.28]]){
    for(let j=0;j<11;j++){
      ctx.save();ctx.translate(x+rand()*90-45,y+rand()*32)
      const scale=.26+rand()*.58
      ctx.scale(scale,scale)
      ctx.lineWidth=1.7;ctx.strokeStyle='#99b38caa';ctx.fillStyle='#102d2c'
      const pine=new Path2D('M0 -38l-7 12 4 -1 -10 11 7 -1 -11 11 14 -3v8h4v-8l16 3 -10 -12 6 1 -11 -11 6 1Z')
      ctx.fill(pine);ctx.stroke(pine);ctx.restore()
    }
  }
  for(let i=0;i<62000;i++){
    ctx.fillStyle=i%2?'#d5dfb017':'#03111644'
    ctx.fillRect(rand()*w,rand()*h,1.5,1.5)
  }
  for(let i=0;i<480;i++){
    ctx.fillStyle='#f2d48d72'
    ctx.fillRect(rand()*w,rand()*h,rand()*3,.4+rand()*1.3)
  }
  const shade=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.36,w/2,h/2,Math.max(w,h)*.75)
  shade.addColorStop(0,'transparent');shade.addColorStop(1,'#041117d9')
  ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
  ctx.restore()
}
