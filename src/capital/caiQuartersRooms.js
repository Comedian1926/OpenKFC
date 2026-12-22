import {roomX} from './bridgeBackstreetVisits.js'

const wood=0x935b37,dark=0x523425,cane=0xcc9d5c,rind=0x506a48,stem=0x83924b
const pale=0xeee1b5,sides=[-1,1]
const local=new Set(['roots','leaf','gourd','sprouts','drying'])

// Split by bay, preserving the sparse indices expected by the parent
// kits. A rack in the left bay must never move a right-hand bench.
export function rooms(m,n,block,l){
  return l.rooms.map((row,i)=>{
    const keep=[]
    row.forEach((kind,j)=>{
      if(!local.has(kind)){keep[j]=kind;return}
      const x=(j?-1:1)*(l.freight?1.32-l.w/2:roomX(l,i)),y=l.deck[i]
      if(kind==='sprouts'||kind==='drying'){
        const hanging=kind==='drying'
        for(const t of sides){
          m.box(x,y+.09,t*1.08,1.14,.18,.19,dark)
          m.box(x,y+1.11,t*1.08,.13,2.22,.13,wood)
          n.beam([x,y+1.69,t*1.08],[x,y+2.1,t*.65],.08,.09,dark)
        }
        m.box(x,y+2.14,0,.15,.16,2.42,dark)
        if(hanging){
          // Looped cords carry strings of split roots, at uneven heights.
          for(let k=-3;k<=3;k++){
            const z=k*.28
            n.box(x,y+1.66,z,.028,1.16,.029,cane)
            for(let a=0;a<4;a++){
              const h=y+1.93-a*.22-.04*(k&1),s=(k+a)%2?1:-1
              m.beam([x,h,z],[x+s*.13,h-.29,z+.08],.09,.062,a%2?cane:pale)
            }
          }
        }else for(const h of [.36,.96,1.56]){
          m.box(x,y+h,0,1.15,.1,2.19,wood)
          for(const t of sides){
            m.lathe(x,y+h+.05,t*.51,[[.37,0],[.47,.19],[.43,.21],[.38,.16],[0,.16]],cane,'wood',10)
            n.lathe(x,y+h+.21,t*.51,[[.39,0],[.29,.08],[0,.11]],pale,'loom',9)
            for(let a=-2;a<=2;a++)n.beam([x+.125*a,y+h+.27,t*.51],
              [x+.125*a+.07,y+h+.37,t*.54],.036,.046,stem)
          }
        }
        block(x,0,1.16,2.42,y+2.24,y)
        return
      }

      const height=kind==='roots'?.32:.63,top=y+height
      for(const s of sides)for(const t of sides)
        m.box(x+s*.47,y+height/2,t*.87,.11,height,.12,dark)
      m.box(x,top-.07,0,1.26,.14,2.12,wood)
      for(const t of sides){
        const z=t*.51
        m.lathe(x,top,z,[[.37,0],[.49,.18],[.44,.21],[.4,.12],[0,.12]],cane,'wood',12)
        for(const h of [.07,.15])n.lathe(x,top+h,z,[[.38+h*.68,0],[.4+h*.68,.025]],dark,'wood',12)
        for(let k=-1;k<=1;k++){
          const u=x+k*.219,v=z+.05*(1-k*k)
          if(kind==='roots'){
            m.lathe(u,top+.12,v,[[.026,0],[.113,.29],[.092,.42],[0,.43]],pale,'stone',7)
            for(const s of sides)n.beam([u,top+.54,v],[u+.046*s,top+.71,v+s*.14],.089,.047,rind)
          }else if(kind==='gourd'){
            m.lathe(u,top+.12,v,[[.064,0],[.117,.08],[.105,.25],[.05,.32],[0,.33]],
              k?stem:rind,'glaze',8)
            n.beam([u,top+.44,v],[u+.052,top+.51,v],.032,.03,dark)
          }else{
            m.lathe(u,top+.12,v,[[.06,0],[.096,.26],[.056,.33],[0,.34]],stem,'wood',7)
            for(let a=0;a<6;a++){
              const b=a*Math.PI/3,dx=.14*Math.cos(b),dz=.14*Math.sin(b),h=top+.45+.061*(a%3)
              const base=[u,top+.16,v],tip=[u+dx,h,v+dz]
              const p=s=>[u+.72*dx+s*.49*dz,h-.08,v+.72*dz-s*.49*dx]
              for(const s of sides)n.quad('loom',a%2?rind:stem,base,p(s),tip,p(-s))
            }
          }
        }
      }
      block(x,0,1.26,2.12,top+(kind==='roots'?.71:.58),y)
    })
    return keep
  })
}

// Reed blinds hang in the end bays of the dry stores. Keep both door
// heads clear. The stacked rolls and short ties remain under the eave.
export function blinds(m,n,far,l){
  if(!['store','sprout','dry','leaf','jar','gate'].includes(l.use))return
  const y=(l.deck[1]??l.h)-.58,z=l.d/2+.37
  for(const t of sides){
    const x=t*(l.w-l.pitch)/2,w=l.pitch-.35,h=t<0?.46:.74
    for(const out of [m,far]){
      out.box(x,y,z,w+.25,.092,.1,dark)
      out.box(x,y-h/2,z,w,h,.046,cane,'loom')
      out.box(x,y-h,z,w+.06,.119,.132,wood)
    }
    for(const s of sides){
      const u=x+s*w*.36
      m.box(u,y+.1,z-.18,.074,.26,.46,dark)
      n.box(u,y-h/2,z+.05,.043,h+.15,.043,dark)
    }
    for(let j=.075;j<h;j+=.075)n.box(x,y-j,z+.025,w,.016,.014,wood)
  }
}
