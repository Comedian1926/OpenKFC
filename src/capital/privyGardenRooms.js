import {table,teaService} from '../architecture/shops.js'
import {volumes} from '../architecture/sanctuary.js'
import {silkLamp} from '../architecture/silkLamp.js'

const ink=0x492d21,elm=0x8f5736,red=0x993b26,gold=0xb99358,jade=0x396763
const paper=0xead6a3,blue=0x405779,both=[-1,1]

function cabinet({m,n,block,low},x,y,z,album){
  for(const s of both)m.box(x+s*1.1,y+1.12,z,.12,2.24,.67,ink)
  for(let i=0;i<5;i++){
    const h=y+.15+i*.5
    m.box(x,h,z,2.21,.082,.63,elm)
    if(i===4||low&&i%2)continue
    for(const t of both){
      const u=x+t*.54
      if(album)volumes(n,u,h+.041,z,2+i%3,t>0?jade:blue)
      else{
        m.box(u,h+.196,z,.96,.31,.56,i%2?red:ink)
        n.box(u,h+.298,z,.99,.049,.59,gold)
        for(const s of both)n.box(u,h+.205,z+s*.285,.17,.116,.023,gold)
      }
    }
  }
  block(x,z,2.32,.67,y+2.24,y)
}
function rack({m,n,block},x,y,z,kind){
  for(const t of both){
    m.box(x+t*1.23,y+1.13,z,.097,2.25,.12,ink)
    m.box(x+t*1.23,y+.079,z,.22,.158,.79,elm)
  }
  m.box(x,y+2.21,z,2.75,.119,.13,elm)
  if(kind==='lantern'){
    for(const t of [-1,0,1])silkLamp(n,x+t*.79,y+2.14,z+.18,t?.81:1.14)
  }else if(kind==='frames'){
    for(const t of both){
      const u=x+t*.58
      m.box(u,y+1.97,z,.029,.49,.029,ink)
      for(const h of [.85,1.77])m.lathe(u,y+h,z,[[.23,0],[.23,.046]],elm,'wood',10)
      for(let i=0;i<10;i++){
        const a=Math.PI*i/5,c=Math.cos(a),s=Math.sin(a)
        for(const h of [.87,1.79])n.beam([u+.22*c,y+h,z+.22*s],[u+.42*c,y+1.33,z+.42*s],.03,.026,gold)
      }
    }
  }else{
    const painted=kind==='painting'
    for(const t of both){
      const u=x+t*.55
      m.box(u,y+1.34,z,.94,1.65,.049,painted?paper:t>0?red:jade,painted?'paper':'loom')
      if(painted){
        n.face(2)
        n.panel('landscape',-u,y+1.34,-z+.028,.87,1.53,0xfff8e2)
        n.face()
      }
      for(const h of [.51,2.15])m.box(u,y+h,z,1.03,.071,.086,gold)
    }
  }
  block(x,z,2.62,.79,y+2.28,y)
}

function desk(work,x,y,z,kind){
  const {m,n,block}=work,top=table(m,x,y,z,2.32,.96)
  if(kind==='tea')teaService(n,x,top,z)
  else if(kind==='bowl'){
    m.lathe(x,top,z,[[.26,0],[.415,.24],[.405,.29],[.37,.29],[.25,.067],[0,.067]],0x8ba696,'glaze',14)
    for(const s of both)for(let i=0;i<3;i++)
      n.lathe(x+s*.76,top+i*.054,z,[[.065,0],[.137,.108],[.122,.108],[0,.024]],paper,'glaze',10)
  }else{
    volumes(n,x-.71,top,z,3,kind==='album'?red:jade)
    m.box(x+.25,top+.014,z,1.03,.028,.69,paper,'paper')
    for(let i=0;i<7;i++)n.box(x-.14+i*.109,top+.031,z,.019,.007,.48-.05*(i%3),ink)
    m.box(x+.94,top+.046,z,.21,.092,.34,ink,'stone')
    n.box(x+.71,top+.076,z+.18,.084,.097,.082,red)
  }
  block(x,z,2.32,.96,top+.29,y)
}

export function privyRooms(work,l){
  const {m,n,block}=work,{w,d,use,deck:[y,upper]}=l
  if(l.bridge){
    for(const t of both)for(const s of both){
      const x=s*w/6,z=t*d/2
      m.beam([x,y+2.61,z],[x+s*.94,upper-.32,z],.143,.16,red)
      n.beam([x,upper+2.03,z],[x+s*.77,l.roof.eave-.5,z],.104,.111,gold)
    }
    return
  }
  for(const s of both){
    const x=s*(w/2-2),z=d/2-1.19
    if(upper){
      desk(work,x,y,z,use)
      if(use==='painting')rack(work,x,upper,z,use)
      else if(use==='album')desk(work,x,upper,z,use)
      else cabinet(work,x,upper,z,s<0)
      continue
    }
    if(use==='tea'||use==='bowl')desk(work,x,y,0,use)
    else if(use==='frames'||use==='lantern')rack(work,x,y,0,use)
    else if(use==='silk')rack(work,x,y,-d/2+.62,use)
    else if(use==='paper'||use==='dry'){
      const v=-d/2+.47
      m.box(x,y+.71,v,2.51,.108,.74,elm)
      for(const t of both)m.box(x+t*1.03,y+.34,v,.127,.681,.61,ink)
      m.box(x,y+.784,v,2.05,.04,.62,paper,'paper')
      for(const t of both)n.box(x+t*.95,y+.86,v,.09,.113,.61,jade,'stone')
      block(x,v,2.51,.74,y+.916,y)
    }else{
      const v=use==='spring'?-d/2+.34:d/2-.34
      m.box(x,y+.45,v,2.26,.104,.49,elm)
      for(const t of both){
        m.box(x+t*.89,y+.21,v,.116,.42,.39,ink)
        n.box(x+t*.62,y+.51,v,.72,.034,.41,s>0?jade:red,'loom')
      }
      block(x,v,2.26,.49,y+.53,y)
    }
  }
}
