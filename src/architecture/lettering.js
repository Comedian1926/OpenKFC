import {periodText} from './periodText.js'
import {rng} from '../craft.js'

// Each shop has a ground, a pigment, an edge colour and a writing hand.
// The same palette appears again on its smaller trade signs.
export const liveries={
  五味斋:['#592316','#ffdf93','#d3954a','Ink'],
  张记绸庄:['#eed4aa','#52262c','#a34a42','Ink'],
  三元楼:['#842522','#ffda81','#eea550','Song'],
  清风客栈:['#273f42','#f4ecce','#819990','Ink'],
  同春堂:['#174940','#ffdfa4','#c69a48','Song'],
  丰乐楼:['#fae0a8','#77231d','#a23f24','Ink'],
  豐樂樓:['#33221b','#ffda88','#bc914f','Ink'],
  孙羊正店:['#31211a','#e7b273','#b15132','Ink'],
  梨香斋:['#e9b881','#53231a','#6c4326','Song'],
  松月茶寮:['#d6c69b','#193e39','#957d51','Ink'],
  陈家茶坊:['#344736','#f3ddb8','#a3ad77','Ink'],
  汴绣坊:['#772832','#ffe6b1','#c68469','Song'],
  长庆酒肆:['#95422b','#fff0cb','#d89344','Ink'],
  墨香阁:['#e1cfab','#2c2a22','#705b41','Ink'],
  春和楼:['#203938','#f7d591','#c59156','Song'],
  paper:['#f6dda8','#40271c','#b45836','Ink'],
  vermilion:['#952416','#ffe7af','#d88743','Ink'],
  blue:['#1f3546','#eee2c6','#8eabb0','Song'],
}
const tau=Math.PI*2
function flower(c,x,y,r,col){
  c.save();c.translate(x,y);c.fillStyle=col
  for(let i=0;i<8;i++){
    c.rotate(tau/8)
    c.beginPath();c.ellipse(0,r*.63,r*.159,r*.399,0,0,tau);c.fill()
  }
  c.beginPath();c.arc(0,0,r*.185,0,tau);c.fill()
  c.restore()
}

function write(c,text,style,w,h,vertical,plain){
  const [bg,ink,trim,hand]=liveries[style]||liveries.清风客栈
  const random=rng(1187+text.charCodeAt(0))
  const short=Math.min(w,h),single=text.length===1
  c.fillStyle=bg
  c.fillRect(-3,-3,w+6,h+6)
  const shade=c.createLinearGradient(0,0,vertical?w:0,vertical?0:h)
  for(const [k,col] of [[0,'#160b05b0'],[.14,'#391a081a'],[.47,'#ffdda120'],[.94,'#170e1027'],[1,'#24190d91']])shade.addColorStop(k,col)
  c.fillStyle=shade;c.fillRect(0,0,w,h)
  if(!plain&&!single){
    c.strokeStyle=trim;c.lineWidth=1.65
    c.strokeRect(7,7,w-14,h-14)
    if(hand==='Song'){
      c.lineWidth=1;c.strokeRect(12,12,w-24,h-24)
      for(const x of [19,w-19])for(const y of [19,h-19])c.strokeRect(x-7,y-7,14,14)
    }else{
      for(const side of [-1,1])flower(c,w/2+(vertical?0:side*(w/2-27)),h/2+(vertical?side*(h/2-27):0),14,trim)
    }
  }
  const size=Math.min(short*(single?.61:plain?.74:.68),((vertical?h:w)-(plain||single?8:71))/text.length)
  const step=size*(vertical?1.11:1.13)
  c.textBaseline='middle';c.textAlign='center'
  c.font=(hand==='Ink'?'':'bold ')+size+'px Kai,'+hand+',serif'
  for(const [j,letter] of Array.from(text).entries()){
    c.save()
    const k=(j-(text.length-1)/2)*step
    c.translate(w/2+(vertical?0:k),h/2+(vertical?k:0)+size*.029)
    if(hand==='Ink'){
      c.rotate((random()-.5)*.11)
      const f=.973+.096*random()
      c.scale(f,f)
    }
    c.fillStyle='#140a0533';c.fillText(letter,1,1.5)
    c.fillStyle=ink;c.fillText(letter,0,0)
    c.restore()
  }
  if(hand==='Ink'&&!plain&&!single){
    c.fillStyle='#ac2817';c.fillRect(21,h-37,19,20)
    c.strokeStyle='#ffde9b';c.lineWidth=1.35;c.strokeRect(23,h-35,15,16)
    c.fillStyle='#ffde9b';c.font='14px Kai,Ink';c.fillText('印',30.5,h-26)
  }
  // A thin, uneven wash unifies ink and ground without changing the atlas UVs.
  const patina=c.createLinearGradient(0,0,vertical?w:0,vertical?0:h)
  patina.addColorStop(0,'#3522195c')
  patina.addColorStop(.58,'#80644729')
  patina.addColorStop(1,'#64453247')
  c.fillStyle=patina
  c.fillRect(0,0,w,h)
  // Distress both paint and timber. Long scratches follow the grain.
  for(let i=0;i<w*h/39;i++){
    c.fillStyle=i%2?'#35170420':'#ffdeb91c'
    const len=1+random()**5*98
    c.fillRect(w*random(),h*random(),vertical?1:len,vertical?len:1)
  }
}

// Pack upright cloth signs sideways to share one draw material with fascias.
// UV order for the vertical strips rotates them back on the mesh.
export function lettering(texture){
  const n=2048,height=4096,row=128
  const atlas=texture(n,height,()=>{},0)
  const cache=new Map()
  let x=0,y=0
  function label(text,style=text,vertical=false,plain=false){
    const key=[text,style,vertical,plain].join('|')
    if(cache.has(key))return cache.get(key)
    const length=text.length===1?128:Math.min(960,Math.ceil((text.length*104+(plain?12:76))/16)*16)
    if(x+length>n){x=0;y+=row}
    if(y+row>height)throw Error('Shop lettering atlas full at '+text)
    if(atlas){
      const c=atlas.image.getContext('2d',{willReadFrequently:true})
      c.save()
      c.translate(x,y);c.beginPath();c.rect(0,0,length,row);c.clip()
      c.translate(3,3)
      if(vertical){c.translate(0,row-6);c.rotate(-Math.PI/2)}
      write(c,periodText(text,vertical),style,(vertical?row:length)-6,(vertical?length:row)-6,vertical,plain)
      c.restore()
      atlas.needsUpdate=true
    }
    const a=(x+4)/n,b=(x+length-4)/n,l=1-(y+row-4)/height,t=1-(y+4)/height
    const uv=vertical?[b,l,b,t,a,t,a,l]:[a,l,b,t]
    cache.set(key,uv)
    x+=length
    return uv
  }
  return {atlas,label}
}
