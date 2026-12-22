import {meshWriter} from '../architecture/mesh.js'
import {table} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {slantStreetKit} from './slantStreetKits.js'
import {stoneLaneKit} from './stoneLaneKits.js'

const oak=0x593223,elm=0x98603a,brass=0xc99754,pearl=0xf2d6ab,jade=0x557f73
const signs=[-1,1]

// Two strands hang from the display bar above a silk sorting tray. Keep
// the cord visible at street distance and add individual beads up close.
function strings(m,n,x,y){
  for(const t of signs)m.box(x+t*.76,y+.68,-.24,.075,1.36,.09,elm)
  m.box(x,y+1.34,-.24,1.72,.08,.11,oak)
  m.box(x,y+.042,.22,1.52,.084,.49,0x782923,'loom')
  for(const t of signs){
    const pt=i=>[x+.063*i,y+1.32-(.63+.19*t)*(1-i*i/100),-.24+t*.046]
    for(let j=-10;j<=10;j++){
      if(j<10)m.beam(pt(j),pt(j+1),.025,.024,brass)
      const [a,h,z]=pt(j)
      n.lathe(a,h,z,[[0,-.037],[.034,-.014],[.034,.014],[0,.037]],t>0?pearl:jade,'glaze',6)
    }
    for(let j=-5;j<=5;j++)
      n.lathe(x+j*.12,y+.084,.22+t*.105,[[0,0],[.045,.04],[0,.087]],pearl,'glaze',6)
  }
}

// A tensioned bow loops round the vertical spindle. The stock sits in
// the foot block directly beneath it, between two shallow parts trays.
function bow(m,n,x,y){
  m.box(x,y+.057,0,.45,.114,.38,oak)
  m.box(x,y+.52,0,.062,.83,.062,brass)
  m.lathe(x,y+.8,0,[[.11,0],[.14,.06],[.08,.16],[0,.16]],elm)
  for(const t of signs){
    const tip=[x+t*.82,y+.57,0]
    m.beam(tip,[x+t*.43,y+.49,.26],.056,.056,elm)
    m.beam([x+t*.43,y+.49,.26],[x,y+.47,.31],.056,.056,oak)
    n.beam(tip,[x,y+.58,.034*t],.018,.018,pearl)
    m.lathe(x+t*.57,y,-.22,[[.16,0],[.2,.11],[.17,.11],[0,.045]],jade,'glaze')
    for(let j=-1;j<=1;j++)
      n.lathe(x+t*.57+j*.077,y+.066,-.22,[[0,0],[.04,.04],[0,.08]],pearl,'glaze',6)
  }
}

function spices(m,n,x,y){
  m.box(x,y+.58,-.32,1.68,1.16,.31,oak)
  for(let j=0;j<4;j++)for(let i=-2;i<=2;i++){
    const u=x+i*.326,h=y+.16+j*.28
    m.box(u,h,-.15,.302,.25,.075,elm)
    n.box(u,h+.056,-.107,.185,.068,.015,pearl,'paper')
    n.box(u,h-.046,-.088,.064,.054,.064,brass)
  }
  m.lathe(x,y,.23,[[.23,0],[.29,.1],[.31,.32],[.26,.32],[.22,.14],[0,.14]],jade,'glaze',12)
  m.beam([x-.12,y+.14,.23],[x+.35,y+.75,.28],.078,.079,elm)
  for(const t of signs){
    const u=x+t*.62
    m.lathe(u,y,.18,[[.15,0],[.18,.24],[.13,.34],[.13,.39],[0,.39]],0xc69862,'glaze',10)
    n.box(u,y+.41,.18,.265,.048,.26,oak)
  }
}

export function panLanesKit(art,lot){
  if(lot.frame==='slant')return slantStreetKit(art,lot)
  const kit=stoneLaneKit(art,lot)
  if(!lot.prototype.startsWith('pan/'))return kit
  const m=meshWriter(art),n=meshWriter(art)
  const {use,w,h,d,name}=lot
  for(const sign of signs){
    const x=sign*w/3,y=table(m,x,.16,0,1.88,1.05)
    if(use==='spice')spices(m,n,x,y)
    else if(use==='drill')bow(m,n,x,y)
    else strings(m,n,x,y)
    kit.contacts.push([x,0,1.88,1.05,y+(use==='spice'?1.16:use==='drill' ? .96 : 1.38),.16])
  }
  if(use!=='drill')silkLamp(n,-w/6,h-.32,d/2+.34,.78)
  for(const [group,out] of [[kit.body,m],[kit.detail,n]]){
    const stock=out.finish(name+'·案货')
    group.add(...stock.children.slice())
    if(stock.userData.lamps)group.userData.lamps=stock.userData.lamps
  }
  return kit
}
