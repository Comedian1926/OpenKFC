import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel,screen} from '../architecture/joinery.js'
import {branch,hanging,table,teaService} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'

const signs=[-1,1],oak=0x915a38,dark=0x513223,red=0x903924,pine=0x365c53
const brass=0xc4914e,stone=0x998e7b,lime=0xdacbae,paper=0xe1c791

// The upper roof sits on an open lantern, carried across the short span
// by two trusses. No false ceiling between the lamp standards and ridge.
function lantern(m,n,far,lot,roof){
  const {crown,roof:{collar:[a,b]},eave,rise,d}=lot
  const bottom=eave+rise,top=crown.eave
  roof(crown,'jade',0x526c65)
  for(const s of signs){
    const x=s*a
    m.box(x,eave-.35,0,.37,.48,d+.27,red)
    m.box(x,bottom-.14,0,.28,.29,b*2+.42,pine)
    for(const t of signs){
      m.box(x,(eave+top)/2,t*b,.3,top-eave,.3,red)
      m.beam([x,eave-.21,t*(d/2-.25)],[x,bottom-.26,t*b],.21,.24,oak)
    }
  }
  for(let i=0;i<4;i++){
    const u=i%2?b:a,v=i%2?a:b,count=i%2?3:6
    for(const out of [m,n,far])out.face(i)
    for(const out of [m,far]){
      out.box(0,bottom,v,2*u,.22,.24,pine)
      out.box(0,top-.28,v,2*u+.31,.42,.33,red)
      out.box(0,(bottom+top)/2,v,2*u,top-bottom-.25,.075,paper,'paper')
    }
    for(let k=0;k<count;k++){
      const x=u*(2*k/count-1)
      m.box(x,(top+bottom)/2,v,.153,top-bottom,.18,dark)
      screen(n,x+u/count,(top+bottom-.12)/2,v+.05,2*u/count-.18,top-bottom-.42,6,1)
      corbel(n,x,top-.17,v,true,false)
    }
  }
  for(const out of [m,n,far])out.face(0)
}

function petalCup(m,x,y,z,r){
  m.lathe(x,y,z,[[r*.33,0],[r,.67*r],[r*.68,.82*r],[0,.81*r]],brass,'stone',10)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    const pt=(u,k,h)=>[x+r*k*Math.sin(a+u),y+h*r,z+r*k*Math.cos(a+u)]
    const A=pt(0,.39,.11),B=pt(.41,.97,.71),C=pt(0,1,1.32),D=pt(-.41,.97,.71)
    m.quad('loom',i%2?0xdf895a:0xc14b32,A,B,C,D)
    m.quad('loom',0xffbc6e,D,C,B,A)
  }
  m.lathe(x,y+r*.79,z,[[r*.21,0],[r*.24,r*.38],[0,r*1.01]],0xffdf96,'lantern',6)
}

function gallery(m,n,far,block,lot){
  const {w,d,base,upper:y}=lot,a=w/2,b=d/2
  const step=.32,count=17,run=step*count/2,flight=6.48,half=1.04
  function floor(x,z,w,d){
    m.box(x,y-.13,z,w,.26,d,oak)
    block(x,z,w,d,y,y-.26)
  }
  function rail(x,z,w,d){
    block(x,z,w+.12,d+.12,y+1.04,y)
    for(const h of [.16,.98])m.box(x,y+h,z,w+.12,.116,d+.12,red)
    const count=Math.ceil((w+d)/.46)
    for(let i=0;i<=count;i++){
      const u=i/count-.5
      n.box(x+u*w,y+.57,z+u*d,.083,.79,.083,oak)
    }
  }
  // The balcony projects into the nave at the overlook. Each stair goes
  // up towards the river, leaving a continuous aisle at the street door.
  floor(0,(b+run)/2,w,b-run)
  floor(0,(run+1.28)/2,2*(flight-half),run-1.28)
  rail(0,1.28,2*(flight-half),0)
  rail(0,b,w,0)
  m.box(0,y-.23,b,w+.3,.4,.34,pine)
  m.box(0,y-.23,1.28,2*(flight-half),.37,.24,red)
  far.box(0,y+.18,(b+run)/2,w,1,b-run,red)
  for(const s of signs){
    const x=s*flight
    // Carry the inner edge on the second pair of bay lines. The knees
    // project into the side bays, outside the central crossing.
    const pier=s*1.5*w/lot.bays
    m.lathe(pier,base,1.28,[[.29,0],[.29,.17],[.21,.31],[0,.31]],stone,'stone',10)
    m.lathe(pier,base+.28,1.28,[[.19,0],[.16,y-base-.51]],red,'wood',10)
    m.beam([pier,y-1.02,1.28],[pier-s*.96,y-.29,1.28],.16,.18,pine)
    block(pier,1.28,.46,.46,y,base)
    for(const u of [pier,pier/3]){
      m.box(u,y-.33,(1.28+b)/2,.21,.27,b-1.24,dark)
      n.box(u,y-.461,(1.28+b)/2,.17,.029,b-1.2,brass)
    }
    rail(s*a,(b+run)/2,0,b-run)
    rail(s*(flight+half+a)/2,run,a-flight-half,0)
    rail(s*(flight-half),(1.28+run)/2,0,run-1.28)
    for(let i=0;i<count;i++){
      const z=-run+(i+.5)*step,h=base+(y-base)*(i+1)/count
      m.box(x,(base+h)/2,z,2*half,h-base,step,oak)
      n.box(x,h-.037,z-step/2+.028,2*half,.066,.059,dark)
      block(x,z,2*half,step,h,base)
      if(i%2===0)for(const t of signs){
        const u=x+t*half
        m.box(u,h+.42,z,.095,.94,.095,red)
        const length=i===count-1?step:2*step
        block(u,z+(length-step)/2,.11,length,h+.93,base)
      }
    }
    for(const t of signs){
      const u=x+t*half
      m.beam([u,base+.98,-run],[u,y+.98,run],.125,.125,dark)
      m.beam([u,base+.1,-run],[u,y+.1,run],.14,.2,pine)
    }
    // The wooden standards carry three tiers of gilt lotus lamps.
    const u=s*3.36
    m.lathe(u,base,-.68,[[.86,0],[.86,.2],[.6,.4],[.36,.55],[0,.55]],stone,'stone',12)
    m.lathe(u,base+.51,-.68,[[.22,0],[.14,4.33],[.25,4.53],[0,4.89]],red,'wood',10)
    block(u,-.68,1.75,1.75,base+5.4,base)
    for(let j=0;j<3;j++){
      const h=base+1.34+j*1.17,r=.79-.14*j
      m.lathe(u,h,-.68,[[.18,0],[r,.13],[r,.23],[0,.23]],brass,'stone',12)
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3
        petalCup(n,u+(r-.12)*Math.cos(a),h+.23,-.68+(r-.12)*Math.sin(a),.164)
      }
      m.lampAnchor(u,h+.46,-.68,1.12)
    }
    silkLamp(n,s*w/10,lot.eave-.39,b+.43,1.06)
    silkLamp(n,s*w/10,y-.26,b+.43,.8)
  }
}

function trough(m,n,block,x,y,z,dye){
  const r=dye?.87:.65
  m.lathe(x,y,z,[[r*.68,0],[r*.68,.33],[r,.61],[r,.92],[r*.87,.92],[r*.85,.58],[0,.58]],
    dye?dark:stone,dye?'wood':'stone',14)
  m.lathe(x,y,z,[[r*.86,.74],[0,.74]],dye?0x263c56:0x598585,'glaze',14)
  block(x,z,2*r,2*r,y+.96,y)
  for(const h of [.62,.83])n.lathe(x,y,z,[[r+.012,h],[r+.012,h+.041]],brass,'stone',14)
  if(dye){
    m.beam([x-.34,y+.72,z],[x+.23,y+1.9,z],.096,.096,oak)
    block(x,z,.78,.12,y+1.96,y+.7)
  }else{
    m.box(x,y+.97,z,1.43,.072,.088,oak)
    n.lathe(x-.27,y+1,z,[[.08,0],[.153,.12],[.128,.13],[0,.03]],brass,'wood',9)
    n.beam([x-.17,y+1.11,z],[x+.57,y+1.18,z],.047,.047,oak)
  }
}

function furnishings(m,n,block,lot){
  const {w,d,key,use,base:y}=lot,a=w/3,b=d/2
  const counter=(x,z,w,d,h)=>{
    const top=table(m,x,y,z,w,d)
    block(x,z,w,d,top+h,y)
    return top
  }
  function rack(x,z,width,pattern){
    for(const s of signs){
      m.box(x+s*width/2,y+1.41,z,.106,2.82,.106,oak)
      m.box(x+s*width/2,y+.083,z,.17,.166,.61,dark)
    }
    m.box(x,y+2.67,z,width+.34,.1,.15,dark)
    block(x,z,width+.24,.6,y+2.82,y)
    for(const s of signs)hanging(n,x+s*width*.24,y+2.61,z+.061,width*.405,s<0?1.94:2.3,pattern+(s>0?1:0))
  }
  for(const s of signs){
    const x=s*a
    if(use==='basin'){
      trough(m,n,block,x,y,-1.74,false)
      m.box(x,y+.43,1.86,1.54,.14,.57,oak)
      for(const t of signs)m.box(x+t*.57,y+.19,1.86,.13,.4,.49,dark)
      block(x,1.86,1.54,.57,y+.5,y)
    }else if(use==='arbour'){
      for(const t of signs){
        const z=t*(b-.58)
        if(key==='air')rack(x,z,2.1,t===s?2:0)
        else{
          const top=counter(x,z,2.33,.78,1.56)
          m.lathe(x,top,z,[[.21,0],[.33,.32],[.23,.54],[.26,.61],[0,.61]],pine,'glaze',10)
          branch(n,x,top+.53,z,.76,72+5*s+t)
          for(const k of signs)n.lathe(x+k*.72,top,z,[[.18,0],[.22,.14],[0,.14]],brass,'wood',8)
        }
      }
    }else if(use==='vat'){
      for(const t of signs)trough(m,n,block,x,y,t*1.73,true)
      rack(x,-b+.45,2.03,s>0?2:0)
    }else if(use==='tea'){
      const h=counter(x,.22,2.6,1.06,.33)
      teaService(n,x,h,.22)
      for(const t of signs){
        const z=.22+t*1.06
        m.box(x,y+.41,z,2.27,.108,.37,oak)
        for(const k of signs)m.box(x+k*.83,y+.18,z,.14,.36,.31,dark)
        block(x,z,2.27,.37,y+.47,y)
      }
    }else if(use==='lamp'){
      const h=counter(x,.61,2.19,1.18,.59)
      for(let j=-1;j<=1;j++)petalCup(n,x+j*.67,h,.61,j?.252:.31)
      m.box(x,2.83,-1.54,2.21,.14,.14,pine)
      for(const t of signs){
        m.box(x+t,1.5,-1.54,.115,2.69,.115,oak)
        silkLamp(n,x+t*.51,2.79,-1.21,.82)
      }
      block(x,-1.4,2.1,.69,2.9,y)
    }else{
      rack(x,-2.68,3.11,s>0?2:0)
      const h=counter(x,.66,3.5,1.59,.29)
      n.box(x,h+.02,.66,3.12,.04,1.33,pine,'loom')
      for(const t of signs){
        n.box(x,h+.05,.66+t*.57,3.09,.022,.045,brass)
        n.beam([x+t*1.51,h+.14,-.12],[x+t*1.51,h+.14,1.44],.21,.21,red,'loom')
        for(let j=0;j<4;j++)n.box(x+t*(.3+j*.29),h+.06,.66,.1,.03,.45,brass)
      }
    }
  }
}

export function pagodaCourtKit(art,lot){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const {name,w,d,bays,eave:h,over,use,cross,through,base,crown}=lot
  const a=w/2,b=d/2,pitch=w/bays,open=cross||use==='tea'
  function roof(form,style,tint){
    const {hw,hd,rise,eave,collar}=form,inset=collar?.map(v=>2*v)
    const profile={...form,tint}
    if(!form.hip)Object.assign(profile,{gable:use==='lamp'?'round':'loft',lined:true})
    tiledRoof(m,2*hw,2*hd,rise,style,eave,0,inset,false,0,0,false,0,profile,over)
    tiledRoof(far,2*hw,2*hd,rise,'house',eave,0,inset,false,0,0,false,0,form.hip?profile:{...form,tint,hip:.06})
    block(0,0,2*hw,2*hd,eave+rise,eave-.53,form)
  }
  roof(lot.roof,crown||use==='basin'?'jade':'slate',crown?0x53655e:open?0x7e7971:0x636e72)
  if(crown)lantern(m,n,far,lot,roof)

  m.box(0,base-.13,0,w+.54,.26,d+.54,stone,'stone')
  block(0,0,w+.54,d+.54,base)
  for(const s of signs){
    const face=s>0?0:2
    if(!cross){
      for(const out of [m,far])out.box(s*a,(h+base)/2,0,.22,h-base,d,lime,'lime')
      m.box(s*a,.45,0,.27,.58,d,stone,'stone')
      block(s*a,0,.24,d,h,base)
    }
    for(const out of [m,far]){
      out.box(0,h-.34,s*b,w+.42,.48,.34,crown?pine:dark)
      out.box(s*a,h-.3,0,.27,.37,d+.47,oak)
    }
    if(!through&&s<0){
      for(const out of [m,far])out.box(0,(h+base)/2,-b,w,h-base,.19,lime,'lime')
      block(0,-b,w,.19,h,base)
    }
    for(let i=0;i<=bays;i++){
      const x=i*pitch-a
      if(s>0&&(!crown||i!==1&&i!==bays-1))m.box(x,h-.32,0,.24,.31,d+1.2,oak)
      m.lathe(x,base,s*b,[[.235,0],[.23,.13],[.17,.24],[0,.24]],stone,'stone',9)
      m.lathe(x,base+.22,s*b,[[.16,0],[.14,h-base-.42]],crown?red:oak,'wood',10)
      block(x,s*b,.37,.37,h,base)
      if(open||crown||i===0||i===bays)far.box(x,h/2,s*b,.29,h,.29,crown?red:oak)
      n.face(face)
      corbel(n,x*s,h-.21,b,!!crown,false)
      n.face(0)
      if(i===0||i===bays)m.beam([x,h-1.32,s*b],[x-Math.sign(x)*.96,h-.48,s*b],.13,.15,crown?red:oak)
    }
    if(crown){
      // The street elevation has low screened wings. Viewed from the
      // river the entire upper gallery remains open.
      if(s<0)m.box(0,lot.upper-.23,-b,w+.27,.46,.36,red)
      n.face(2)
      silkLamp(n,s*pitch*.5,lot.upper-.15,b+.39,.78)
      n.face(0)
    }else if(s>0||through&&!cross){
      n.face(face)
      silkLamp(n,(cross?.32:.53)*pitch,h-.33,b+.42,.76)
      n.face(0)
    }
    if(!through&&s<0||open)continue
    const top=crown?lot.upper-.44:h-.53
    for(let j=0;j<bays;j++){
      if(j===(bays-1)/2)continue
      const x=(j+.5)*pitch-a
      m.box(x,.58,s*b,pitch,.84,.19,lime,'lime')
      m.box(x,1,s*b,pitch,.116,.28,dark)
      m.box(x,(top+1)/2,s*b,pitch,top-1,.065,paper,'paper')
      n.face(face)
      screen(n,s*x,(top+1)/2,b+.054,pitch-.24,top-1,7,1)
      n.face(0)
      block(x,s*b,pitch,.21,top+.5,base)
      far.box(x,top/2,s*b,pitch,top,.16,lime,'lime')
    }
  }
  if(crown)gallery(m,n,far,block,lot)
  else furnishings(m,n,block,lot)
  return {body:m.finish(name),detail:n.finish(name+'·近景'),shell:far.finish(name+'·远景'),contacts}
}
