import {silkLamp} from '../architecture/silkLamp.js'
import {hanging} from '../architecture/shops.js'

const red=0x993627,gold=0xd3a857,oak=0x542d25,both=[-1,1]

// The right half of the shared damask atlas contains two vertical signs.
// Reverse the winding and the horizontal UV together on the street side.
function pennant(m,x,y,z,tea,height){
  const u=tea?.75:.5
  m.box(x,y,z,.87,.068,.08,oak)
  m.hanging(y,height)
  const at=(i,s,face)=>{
    const t=i/9
    return [x+s*.365+.072*t*Math.sin(t*4),y-height*t,z+.08*Math.sin(t*7)+s*.055*t+face*.008]
  }
  for(const face of both)for(let i=0;i<9;i++){
    m.quad('damask',0xffffff,at(i+1,-face,face),at(i+1,face,face),at(i,face,face),at(i,-face,face),
      [u+.004,1-(i+1)/9,u+.246,1-i/9])
  }
  for(const t of both){
    const [a,b,c]=at(9,t,0)
    m.box(a,b-.098,c,.046,.224,.032,red)
  }
  m.hanging()
}

// Gathered silk under the painted crossbeam of the theatrical bays.
// Only the ends fall below the beam, keeping a clear view of the stage.
function festoon(n,x,y,z,width){
  n.hanging(y,.72)
  const at=(j,k)=>{
    const u=j/16,t=Math.sin(Math.PI*u)
    return [x+(u-.5)*width,y-.37*t-k*(.18+.13*t),z+.076*Math.cos(8*Math.PI*u)+k*.033]
  }
  for(let j=0;j<16;j++)n.quad('damask',red,at(j,1),at(j+1,1),at(j+1,0),at(j,0),[j/32,0,(j+1)/32,.95])
  n.hanging()
  for(const t of both)n.lathe(x+t*width/2,y-.23,z,[[.04,0],[.112,.14],[.067,.22],[0,.25]],gold,'detail:wood',8)
}

export function nightFront(m,n,far,l){
  const {use,w,d,h,deck,pitch,front}=l,a=w/2,b=d/2,head=(deck[1]??h)-.45
  const play=['song','strings','drum','show','actor'].includes(use)
  const wine=['moon','red','gateway','high','feast','drink','brew','cellar','inn'].includes(use)
  const lantern=use==='lamp'||use==='tall'
  const tea=use==='tea'||use==='soup'||use==='tall'
  const top=h-.42
  for(let i=0;i<front.length;i++){
    const span=l.posts[i+1]-l.posts[i],x=l.posts[i]+span/2
    if(play||use==='red'||lantern)festoon(n,x,head,b+.24,span-.22)
    else if(front[i]==='C')hanging(n,x,head-.07,b+.26,span-.4,.67,wine?1:2)
    if(lantern||use==='moon'||use==='high'||use==='gateway')silkLamp(n,x,top,b+.39,.85)
  }
  if(l.stair){
    for(const y of deck.slice(1)){
      n.panel('beamPaint',0,y-.19,b+.194,w,.235,0xffe1b8,[0,0,front.length,1])
      for(const t of both){
        const x=t*(a-.25)
        m.beam([x,y-1.16,b-.49],[x,y-.2,b+.32],.132,.13,oak)
        if(wine||lantern)silkLamp(n,x,y-.39,b+.38,.77)
      }
    }
  }
  silkLamp(m,-pitch/2,head,b+.42,.75)
  if(l.stair||play||wine)silkLamp(m,pitch/2,head,b+.42,.75)
  if(!wine&&!tea)return
  // A double-sided wine pennant on each end reads from the cross street,
  // even when the long side of the building is hidden by the old shops.
  for(const t of both){
    for(const out of [m,far]){
      out.face(t>0?1:3)
      const y=l.stair?deck[1]+2.53:head
      if(l.stair)out.box(0,y,a,d,.19,.19,oak)
      out.box(0,y,a+.24,.115,.105,.66,oak)
      out.beam([0,y-.61,a],[0,y,a+.51],.075,.09,oak)
      if(out===m)pennant(m,0,y,a+.51,tea,l.stair?1.96:1.02)
      else out.box(0,y-(l.stair?.98:.51),a+.51,.71,l.stair?1.96:1.02,.05,tea?0x345552:red)
      out.face(0)
    }
  }
}
