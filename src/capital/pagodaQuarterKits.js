import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {screen,rafterEnds,corbel,apron} from '../architecture/joinery.js'
import {hanging} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {quarterFlight} from './pagodaQuarterVisits.js'
import {dress} from './pagodaQuarterArt.js'

const stone=0x978c80,oak=0x573123,elm=0xa46d46,red=0x903b2a,lime=0xd7c5a8
const pine=0x305651,gilt=0xc89d52,paper=0xf1dfb9,both=[-1,1]

function landing({m,n,far,block},l,i){
  const {x,half,width,at}=quarterFlight(l),y=l.deck[i],base=l.deck[i-1]
  const turn=l.transverse,a=(turn?l.d:l.w)/2,b=(turn?l.w:l.d)/2
  for(const out of [m,n,far])out.face(turn?1:0)
  function box(u,v,w,d,lo,hi,col){
    m.box(u,(lo+hi)/2,v,w,hi-lo,d,col)
    block(...at(u,v),turn?d:w,turn?w:d,hi,lo)
  }
  function guard(u,v,w,d){
    for(const h of [.18,.97])m.box(u,y+h,v,w+.12,.1,d+.12,red)
    const k=Math.ceil((w+d)/.43)
    for(let j=0;j<=k;j++){
      const p=u+w*(j/k-.5),q=v+d*(j/k-.5)
      n.box(p,y+.56,q,.069,.83,.069,oak)
      if(!(j%2))n.box(p,y+1.035,q,.123,.057,.123,gilt)
    }
    block(...at(u,v),(turn?d:w)+.12,(turn?w:d)+.12,y+1.06,y)
  }
  for(const t of both){
    const edge=x+t*width/2
    box(0,t*(b+half)/2,a*2,b-half,y-.2,y,elm)
    box((edge+t*a)/2,0,a-edge*t,2*half,y-.2,y,elm)
    guard(edge,0,0,2*half)
    m.beam([edge,base+.09,half],[edge,y-.03,-half],.14,.18,oak)
    m.beam([edge,base+.96,half],[edge,y+.84,-half],.1,.1,red)
    for(let j=0;j<=8;j++)n.box(edge,base+.54+j*.39,half*(1-j/4),.074,.89,.074,elm)
    block(...at(edge,0),turn?half*2:.14,turn?.14:half*2,y,base)
    for(const out of [m,far]){
      out.box(0,y-.2,t*b,a*2+.38,.38,.38,pine)
      out.box(t*a,y-.2,0,.38,.38,b*2,oak)
    }
  }
  if(i===l.levels-1)guard(x,half,width,0)
  const run=half/8
  for(let j=1;j<=16;j++){
    const h=base+(y-base)*j/16,v=half-(j-.5)*run
    box(x,v,width,run,i>1?h-.18:base,h,elm)
    n.box(x,h-.027,v+run/2-.014,width,.054,.058,oak)
  }
  far.box(0,y-.1,0,a*2,.2,b*2,elm)
  for(const out of [m,n,far])out.face(0)
}

function elevation({m,n,far,block},l,side){
  const end=side%2,k=side>1?-1:1,b=(end?l.w:l.d)/2,length=end?l.d:l.w
  const count=end?Math.max(2,Math.round(length/3.07)):l.bays
  const grid=end?Array.from({length:count+1},(_,i)=>length*(i/count-.5)):l.grid
  const {formal,frame,deck,h}=l,timber=formal?red:oak
  for(const out of [m,n,far])out.face(side)
  function solid(x,z,w,d,hi,lo=0){
    if(end)block(k*z,-k*x,d,w,hi,lo)
    else block(k*x,k*z,w,d,hi,lo)
  }
  for(const out of [m,far]){
    out.box(0,h-.29,b,length+.36,.45,.32,timber)
    out.box(0,h-.26,b+.19,length+.41,.14,.085,formal?pine:elm)
  }
  solid(0,b,length+.36,.4,h,h-.52)
  if(!end||l.roof.hip>.58)rafterEnds(n,length,b,h,l.over,l.roof.wing,formal)
  for(const [j,u] of grid.entries()){
    if(!end||j&&j<count){
      m.lathe(u,.16,b,[[.2,0],[.2,.1],[.164,.16],[.154,.24]],stone,'stone',8)
      m.lathe(u,.4,b,[[.139,0],[.124,h-.51]],timber,'wood',10)
      far.box(u,h/2,b,.26,h,.26,timber)
      solid(u,b,.31,.31,h)
      solid(u,b,.4,.4,.4)
      if(formal||!end&&(!j||j===count))corbel(n,u,h-.29,b-.34,formal,false)
      if(formal)n.box(u,h-.6,b,.34,.13,.34,pine)
    }
    if(j===count)break
    const w=grid[j+1]-u-.24,x=u+(w+.24)/2
    for(const [i,y] of deck.entries()){
      const top=(deck[i+1]??h)-(deck[i+1]?.32:.5)
      const row=i?l.upper[i-1]:k>0?l.front:l.rear
      const open=frame==='porch'||frame==='gallery'||i&&frame==='loft'
      const kind=end?(open?'R':(j+i)%2?'W':'B'):row[k===1?j:count-1-j]
      if(kind==='O')continue
      if(kind==='D'){
        const head=Math.min(formal?3.48:3.11,top)
        m.box(x,head,b,w,.14,.28,pine)
        solid(x,b,w,.28,head+.07,head-.07)
        if(head<top){
          m.box(x,(head+top)/2,b,w,top-head,.1,paper,'paper')
          screen(n,x,(head+top)/2,b+.06,w,top-head,8,1)
          solid(x,b,w,.17,top,head)
        }
        for(const t of both){
          const post=x+t*(w/2-.027)
          if(!open){
            m.box(post,(head+y)/2,b-.131,.117,head-y,.3,timber)
            solid(post,b-.131,.12,.31,head,y)
            for(const dy of [.54,head-.34])n.box(post,dy,b-.131,.15,.074,.31,gilt)
          }
          if(!side&&(formal||t<0))silkLamp(n,post,head,b+.38,formal?.82:.61)
        }
        continue
      }
      const counter=kind==='C',rail=kind==='R',cap=kind==='B'?top:y+(counter?.84:.98)
      const high=kind==='W'?top:cap
      if(rail){
        m.box(x,y+.16,b,w,.11,.15,timber)
        for(let p=-2;p<=2;p++)m.box(x+w*p/5,y+.57,b,.08,.8,.08,timber)
        if(formal)for(const t of both)n.beam([x,y+.18,b],[x+t*w*.42,cap,b],.054,.052,gilt)
      }else{
        m.box(x,(y+cap)/2,b,w,cap-y,.18,counter?elm:lime,counter?'wood':'lime')
        if(counter){
          apron(n,x,y+.45,b+.1,w,false)
          if(!side)hanging(n,x,top-.08,b+.27,w-.09,.61,frame==='shop'?1:2)
        }
        if(kind==='W'){
          m.box(x,(cap+top)/2,b,w,top-cap,.084,paper,'paper')
          screen(n,x,(cap+top)/2,b+.05,w,top-cap,Math.max(5,Math.round(w*3)),formal?2:1)
        }
      }
      if(kind!=='B')m.box(x,cap,b,w,.11,counter?.57:.22,timber)
      far.box(x,(high+y)/2,b,w+.05,high-y,.17,rail||counter?elm:lime)
      solid(x,b,w,counter?.57:.23,high+.055,y)
    }
  }
  for(const out of [m,n,far])out.face(0)
}

// The cookhouse has a suspended drying frame, the alms hall a double
// arcade. A bracketed lotus rosette caps the belfry above the open rail.
function frame({m,n,block},l){
  const {h,d,w,grid}=l
  for(const x of grid){
    m.box(x,h-.23,0,.22,.34,d+.27,oak)
    for(const t of both)n.beam([x,h-.93,t*d/2],[x,h-.33,t*(d/2-.63)],.094,.13,elm)
  }
  if(l.frame==='hall'||l.frame==='gate'&&l.bays===5){
    for(const s of both){
      const x=s*l.pitch*.97
      m.box(x,h-.57,0,.26,.32,d,pine)
      for(const t of both){
        const z=t*d*.28
        m.lathe(x,.16,z,[[.24,0],[.24,.15],[.16,.26],[.15,h-.65]],red,'wood',10)
        m.box(x,h-.83,z,.52,.22,.54,pine)
        block(x,z,.48,.48,h)
        for(const k of both)n.beam([x,h-1.62,z],[x+k*.8,h-.44,z],.12,.14,elm)
      }
    }
  }
  if(l.frame==='kitchen'&&l.levels===1){
    const y=(l.deck[1]??h)-.62
    for(const t of both){
      m.box(t*w*.26,y+.25,0,.075,.57,.074,oak)
      for(let j=0;j<6;j++)n.box(t*(.38+j*.21),y-.18,0,.08,.35,.11,elm)
    }
    m.box(0,y,0,w*.56,.086,.11,oak)
  }
  if(l.levels===3){
    const pt=(j,r,y)=>[r*Math.cos(j*Math.PI/6),h+y,r*Math.sin(j*Math.PI/6)]
    for(let j=0;j<12;j++){
      m.beam(pt(j,1.76,-.38),pt(j+1,1.76,-.38),.2,.22,pine)
      m.beam(pt(j,1.81,-.37),pt(j,.33,.53),.13,.15,red)
      const tip=pt(j+.5,.25,.42)
      n.quad('wood',j%2?elm:gilt,pt(j,1.61,-.27),tip,pt(j+1,1.61,-.27),pt(j+1,1.61,-.27))
    }
    n.lathe(0,h-.12,0,[[0,0],[.29,.17],[.41,.44],[.17,.66]],gilt,'stone',12)
  }
}

export function pagodaQuarterKit(art,l){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args),kit={m,n,far,block}
  const {name,w,d,roof:r,h}=l
  for(const out of [m,far]){
    const style=out===far?'house':l.formal?'jade':'slate'
    tiledRoof(out,2*r.hw,2*r.hd,r.rise,style,h,0,null,false,0,0,false,0,
      out===m?r:{hip:r.hip||.02,wing:r.wing,tint:r.tint},l.over)
    out.box(0,-.13,0,w+.47,.58,d+.47,stone,'stone')
  }
  block(0,0,r.hw*2,r.hd*2,h+r.rise,h-.26,r)
  block(0,0,w+.47,d+.47,.16)
  for(let side=0;side<4;side++)elevation(kit,l,side)
  frame(kit,l)
  for(let i=1;i<l.levels;i++){
    landing(kit,l,i)
    if(!l.formal)continue
    const eave=l.deck[i]-.24,skirt={hw:r.hw,hd:r.hd,eave,rise:.54,collar:[w/2,d/2],wing:.23,tint:r.tint}
    for(const out of [m,far])tiledRoof(out,r.hw*2,r.hd*2,.54,'house',eave,0,[w,d],false,0,0,false,0,skirt)
    block(0,0,r.hw*2,r.hd*2,eave+.54,eave-.18,skirt)
  }
  dress(kit,l)
  return {body:m.finish(name),detail:n.finish(name+'·细作'),shell:far.finish(name+'·远景'),contacts}
}
