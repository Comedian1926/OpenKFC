import {DoubleSide,MeshStandardMaterial} from 'three'
import {paint,rng} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {datum} from './relief.js'
import {addressKey} from './trades.js'

// Eight carved blocks. A cartouche occupies the middle of each strip so
// the print can also be cut down to a square for a counter panel.
const blocks=[
  ['花果','#885232','#ffdfa0','M0-22 C-44-46-56 13-12 35 Q0 41 12 35 C56 13 44-46 0-22 M-7-18 Q4-30 8-44 M1-30 Q-23-51-34-38 Q-21-24 1-30 M18-13 Q30-4 23 9'],
  ['酒肆','#83392b','#ffda95','M-11-41 H11 V-22 Q9-17 25-8 C40 6 27 36 19 38 H-19 C-27 36-40 6-25-8 Q-9-17-11-22 Z M-15-32 H15 M-27 3 H27 M-26 23 H26 M0 4 L10 13 0 22-10 13 Z'],
  ['素茶','#356057','#fae3ab','M-37-2 Q-32 34 0 34 Q32 34 37-2 Z M-27 36 H27 M-20-13 C-32-24-9-26-18-37 M0-13 C-12-24 13-31 3-44 M20-13 C8-24 30-25 21-36'],
  ['生藥','#4a6040','#f3de9e','M-17 42 Q5 12 6-25 M6-15 Q-9-40 11-47 Q21-28 6-15 M2 1 Q-25 2-31-24 Q-8-25 2 1 M-5 16 Q0-9 34-15 Q32 12-5 16 M-10 29 Q-32 30-39 9 Q-22 9-10 29'],
  ['客店','#374d61','#eac996','M-45-8 Q-13-13 0-37 Q13-13 45-8 L33-3 H-33 Z M-27 4 V32 H27 V4 M-9 32 V9 H9 V32 M-36 37 H36 M0-43 V-37'],
  ['腳店','#62503e','#f1ce88','M-37 33 Q-14 8-1-34 Q10 6 37 33 M-42 33 H42 M-17-27 Q-31-25-36-15 M16-28 Q23-35 34-24 M-13 32 Q-5 15 7 14 L2 23 14 33'],
  ['湯餅','#73412f','#ffda9a','M-40 2 Q-28 34 0 34 Q28 34 40 2 Z M-22 38 H22 M-33-13 L32-38 M-31-5 L36-26 M-17-17 V-1 M-6-20 V-1 M5-23 V-1'],
  ['蒸餅','#945c32','#ffe5a8','M-38 10 Q-38-15 0-24 Q38-15 38 10 Q0 20-38 10 M-39 18 V33 Q0 43 39 33 V18 M0-23 Q-17-12-17 0 M0-23 Q17-12 17 0 M-10-29 Q0-39-10-45 M9-29 Q19-39 9-45']
]
export const printTrades=blocks.map(([trade])=>trade)

export function printAtlas(){
  return paint(1024,ctx=>{
    const random=rng(7513)
    blocks.forEach(([,dye,ink,path],i)=>{
      ctx.save()
      ctx.translate(256+(i%2)*512,128+(i>>1)*256)
      ctx.fillStyle=dye
      ctx.fillRect(-256,-128,512,256)
      ctx.strokeStyle=ctx.fillStyle=ink
      ctx.lineJoin=ctx.lineCap='round'
      // Selvedge and a running lozenge border, with the warp showing
      // through the ink. The outside eight texels are a mip guard.
      for(const s of [-1,1]){
        ctx.fillRect(-244,s*104-2,488,4)
        ctx.fillRect(-244,s*83,488,2)
        ctx.lineWidth=2
        for(let k=-7;k<=7;k++){
          const x=k*32,y=s*94
          ctx.beginPath()
          ctx.moveTo(x-14,y)
          ctx.lineTo(x,y-7)
          ctx.lineTo(x+14,y)
          ctx.lineTo(x,y+7)
          ctx.closePath()
          ctx.stroke()
          ctx.fillRect(x-2,y-2,4,4)
        }
      }
      for(const r of [62,69]){
        ctx.lineWidth=r===62?4:2
        ctx.beginPath()
        ctx.arc(0,0,r,0,Math.PI*2)
        ctx.stroke()
      }
      ctx.lineWidth=5
      ctx.stroke(new Path2D(path))
      for(const side of [-1,1]){
        ctx.save()
        ctx.scale(side,1)
        ctx.lineWidth=3
        ctx.stroke(new Path2D('M80 0 Q106-30 139-12 C200 24 192-58 157-38 Q139-28 159-20 M80 0 Q106 30 139 12 C200-24 192 58 157 38 Q139 28 159 20 M186 0 Q212-29 232 0 Q212 29 186 0'))
        ctx.restore()
      }
      ctx.restore()
    })
    // Apply the slub and broken pigment once at load, never per frame.
    const image=ctx.getImageData(0,0,1024,1024),pixels=image.data
    for(let y=0;y<1024;y++){
      const weft=(y%3===0?-.085:.024)+random()*.055
      for(let x=0;x<1024;x++){
        const k=(y*1024+x)*4
        const fade=1+weft+(x%4===0?-.09:0)+random()*.18-.09
        for(let c=0;c<3;c++)pixels[k+c]*=fade
      }
    }
    ctx.putImageData(image,0,0)
  })
}

export function marketPrints(doors){
  const linen=new MeshStandardMaterial({map:printAtlas(),roughness:.92,side:DoubleSide,vertexColors:true})
  linen.name='青石市·夹缬铺帘'
  const m=meshWriter({linen})
  for(const lot of doors){
    const index=printTrades.indexOf(lot.trade)
    if(index<0)continue
    const {x,z,d,w,side}=lot,key=addressKey(x,z),y=datum(x,z)
    const scale=w/5,u0=(index%2)*.5+.25,v0=1-(index>>1)*.25-.125
    const dye=[0xfff2d8,0xd8ecff,0xefd8bf,0xe6f0df][key%4]
    m.face(side,x,z)
    // Alternate the long and short drops. Never cover the entry or the
    // bracing, and leave the existing hanging sign in front of the print.
    for(const s of [-1,1]){
      const centre=s*3.15*scale
      const marked=s===lot.stand?.sign
      const drop=marked ? .455 : .575
      const width=2.91*scale
      const hem=t=>[centre+(t-.5)*width,
        y+2.71-drop-.066*Math.sin(Math.PI*t)+.019*Math.cos(6*Math.PI*t),
        d+.349+.035*Math.sin(8*Math.PI*t+key%5)]
      const rail=t=>[centre+(t-.5)*width,y+2.71,d+.305]
      // The seal is round even on a wide bay. Only the trailing scrolls
      // take up extra width. The panel over the counter seal repeats a vine.
      const radius=.084*(drop+.066)/(.228*width)
      const cut=j=>{
        if(!marked)return [j/16,u0+.08+.15*Math.abs(j%8-4)/4]
        if(j<6)return [j/6*(.5-radius),u0-.235+j/6*.151]
        if(j>10)return [1-(16-j)/6*(.5-radius),u0+.235-(16-j)/6*.151]
        return [.5+(j-8)*radius/2,u0+(j-8)*.042]
      }
      for(let j=0;j<16;j++){
        const [a,left]=cut(j),[b,right]=cut(j+1)
        m.quad('linen',dye,hem(a),hem(b),rail(b),rail(a),
          [left,v0-.114,right,v0+.114],j%4===2?.82:1)
      }
      if(!marked)
        m.panel('linen',centre,y+.64,d+.155,.36,.466,dye,[u0-.086,v0-.112,u0+.086,v0+.112])
    }
  }
  const group=m.finish('青石市·行当纹样')
  for(const mesh of group.children)mesh.castShadow=false
  return group
}
