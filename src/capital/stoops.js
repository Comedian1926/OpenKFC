import {covered,dipping} from './rowJarLids.js'
import {dyeDay} from './rowDye.js'
import {flowerTable,winterFlowers} from './rowFlowers.js'
import {basket,mandarins,winnow} from './rowHarvest.js'
import {flagstone} from './rowPaving.js'
import {workKits} from './southwestStoops.js'
import {yawOf} from './bearing.js'
import {meshWriter} from '../architecture/mesh.js'
import {hanging,branch} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {rng} from '../craft.js'
import {bays} from './stoopPlan.js'

const wood=0x79442c,dark=0x432a21,hemp=0xc49453,clay=0x766352
const palettes=[
  [0x563425,0x59746d,0x974528],
  [0x748678,0x5b3a2e,0x465359],
  [0x623527,0x473329,0xab8751]
]
export const editions=[2,3,3,3,2,2,2]
function frame(m,fine,high){
  for(const s of [-1,1]){
    m.box(s*1.29,high/2,-.12,.114,high,.108,wood)
    m.box(s*1.29,.135,-.12,.25,.27,.27,clay,'stone')
    if(fine){
      m.box(s*1.29,.29,-.12,.19,.056,.19,dark)
      m.beam([s*1.29,high-.49,-.12],[s*.93,high-.07,-.12],.082,.093,dark)
      for(let j=0;j<3;j++)m.box(s*1.29,high-.063+j*.033,-.12,.173,.021,.183,hemp)
    }
  }
  m.box(0,high-.04,-.12,2.96,.11,.14,dark)
}
function dye(m,fine,v,row){
  frame(m,fine,2.52)
  if(row)return dyeDay(m,fine,v)
  for(const [x,w,h,k] of v?[[-.611,1.01,1.87,1],[.553,.95,1.47,0]]:[[-.74,.72,1.62,0],[.07,.73,1.86,2],[.86,.61,1.36,3]]){
    if(fine)hanging(m,x,2.443,-.062,w,h,k,.059,true)
    else m.panel('loom',x,2.443-h/2,-.06,w,h,0xffffff,[k*.25+.005,.007,k*.25+.245,.99])
  }
  for(const [x,r] of [[-.87,.32],[.33,.27]]){
    m.lathe(x,0,.103,[[r*.81,0],[r,.41],[r*.9,.41],[r*.79,.26],[0,.26]],0xb8814a,'wood',fine?14:7)
    if(fine){
      for(const y of [.086,.33])m.lathe(x,y,.103,[[r*(.84+.46*y),0],[r*(.86+.46*y),.039]],dark,'wood',14)
      m.lathe(x,.32,.103,[[r*.81,0],[0,0]],0x253644,'glaze',14)
    }
  }
}
// Vary firing and glaze thickness around the shoulder. Below the drip
// line the unglazed foot picks up dust from the stone, even in shade.
function firedJar(m,x,r,h,glaze,variant){
  const shoulder=[.68,.72,.65][variant]
  const profile=[[.57,0,.42],[.64,.029,.86],[.64,.071,1.05],[.68,.09,.59],
    [.715,.121,.95],[.82,.215,.86],[.951,.39,1],[1,.55,1.13],
    [.99,shoulder,1.27],[.975,shoulder+.023,.74],[.986,shoulder+.042,1.36],
    [.95,shoulder+.076,1.17],[.815,.877,1.3],[.693,.924,.75],
    [.672,.946,.64],[.74,.962,1.2],[.753,.991,.89],[.721,1,.49]]
  const rings=profile.map(([radius,y])=>[radius*r,y*h])
  const fired={r:0,g:0,b:0}
  m.lathe(x,.15,0,rings,glaze,'glaze',18,(i,a,c)=>{
    const streak=Math.sin(9*a+x*21)+.55*Math.cos(5*a+i*.47)
    const wear=i<4?1:i===4?.55+.25*streak:i===5?.11+.06*streak:0
    const light=profile[i][2]*(1+.094*streak+.048*Math.cos(7*a-i*1.6))
    fired.r=light*(c.r*(1-wear)+.343*wear)
    fired.g=light*(c.g*(1-wear)+.181*wear)
    fired.b=light*(c.b*(1-wear)+.093*wear)
    return fired
  })
  // Sweep a continuous thrown handle into the neck and shoulder.
  // The end rings are buried in the wall, so no cap can float in the gap.
  for(const sign of [-1,1]){
    let last
    for(let i=0;i<=6;i++){
      const t=i*Math.PI/6,cs=Math.cos(t),sn=Math.sin(t)
      const u=.796-.075*cs+.254*sn,y=.831+.071*cs
      const tangent=Math.atan2(-.071*h*sn,sign*r*(.075*sn+.254*cs))
      const ring=[]
      for(let k=0;k<6;k++){
        const a=k*Math.PI/3,rad=.017+.006*cs*cs
        const q=rad*Math.cos(a)
        ring.push([x+sign*r*u-q*Math.sin(tangent),.15+h*y+q*Math.cos(tangent),rad*Math.sin(a)])
      }
      if(last)for(let k=0;k<6;k++){
        const next=(k+1)%6
        m.quad('glaze',glaze,last[k],last[next],ring[next],ring[k],[0,0,1,1],.82+.23*Math.cos((k+.5)*Math.PI/3)*Math.cos(tangent))
      }
      last=ring
    }
  }
}
function jars(m,fine,v,row){
  const glaze=palettes[v]
  // Bedding stones belong to the vessel, not a single display plinth.
  // Preserve the middle vessel in reach of the original work position.
  if(!row)m.box(0,.075,0,2.94,.15,.914,clay,'stone')
  for(const [j,x,r,h] of [
    [[0,-.96,.41,.76],[1,-.16,.346,.62],[2,.68,.439,.81]],
    [[2,-1.02,.31,.54],[0,-.28,.41,.8],[1,.58,.37,.62]],
    [[0,-.81,.426,.80],[1,.15,.42,.77],[2,.97,.28,.43]]
  ][v]){
    if(row){
      const offset=x<-.48?-.103:x>.48?.086:-.016
      m.face(0,0,offset*(v===1?-1:1))
      flagstone(m,x,0,r*1.814,r*1.792,.15,-.092,[0x8a745e,0x837763,0x776c5e][j],fine)
      if(fine)m.lathe(x,.137,0,[[r*.713,0],[r*.664,.026],[r*.57,.029]],0x877050,'reed',14)
    }
    if(fine)firedJar(m,x,r,h,glaze[j],j)
    else m.lathe(x,.15,0,[[.64*r,0],[r,h*.53],[r*.97,h*.76],[r*.68,h*.92],[r*.73,h]],glaze[j],'glaze',7)
    if(row&&r<.326){
      dipping(m,x,r,h,fine)
      continue
    }
    if(row&&(v===0?x>.49:v===1?x>.49:x<-.48)){
      covered(m,x,r,h,fine,v===1?0x7f8d86:v===2?0xd9b382:0xbe6343)
      continue
    }
    m.lathe(x,.15+h,0,[[r*.94,0],[r*.94,.045],[r*.3,.138],[0,.148]],hemp,'reed',fine?14:6)
    if(fine){
      m.lathe(x,.15+h,0,[[r*.956,.014],[r*.967,.024],[r*.957,.035]],0xa17543,'reed',14)
      for(let k=0;k<6;k++){
        const a=k*Math.PI/3
        m.beam([x+.9*r*Math.cos(a),.19+h,.9*r*Math.sin(a)],[x,.296+h,0],.016,.02,wood)
      }
    }
  }
}
function flowers(m,fine,v,row,paper){
  const glaze=palettes[v]
  if(!paper){
    frame(m,fine,2.356)
    for(let i=-4;i<=4;i++)m.box(i*.326,2.41,.009,.099,.084,.993,wood)
    m.box(0,2.338,.384,2.92,.093,.109,dark)
  }
  if(row)return flowerTable(m,fine,v,glaze,paper)
  m.box(0,.53,-.044,2.83,.098,.81,wood)
  for(const s of [-1,1])for(const t of [-1,1])m.box(s*1.17,.268,t*.28,.106,.536,.108,dark)
  for(const [i,x] of [-.83,.074,.842].entries()){
    const r=[.29,.247,.194][i],h=[.49,.442,.357][i]
    if(fine){
      // Leave the mouth open for the stems.
      m.lathe(x,.58,0,[[r*.62,0],[r,h*.48],[r*.77,h*.96],[r*.85,h],[r*.7,h],[0,h*.79]],glaze[i],'glaze',16)
      branch(m,x,.58+h*.86,0,[.86,.65,.49][i],681+i*17+v*83)
    }else{
      m.lathe(x,.58,0,[[.7*r,0],[r,h*.5],[r*.78,h],[0,h]],glaze[i],'glaze',6)
      m.box(x,.74+h,0,r,.338,r,0x82803d)
    }
  }
  if(fine)silkLamp(m,.764,2.278,.308,.77)
  else m.lathe(.764,1.631,.308,[[.087,0],[.166,.083],[.166,.404],[.087,.48]],0xffedcf,'lantern',8)
}
// Wheelwright bay. The rim leans on a trestle and two staves stand
// against the back rail. All of it stays within the existing work bay.
function wheelwright(m,fine){
  for(const x of [-1.24,1.23]){
    m.box(x,.52,-.32,.106,1.04,.12,dark)
    m.box(x,.082,0,.14,.126,.95,wood)
  }
  m.box(0,.91,-.32,2.69,.12,.124,wood)
  for(const x of [-1.06,-.84,-.65]){
    m.beam([x,.037,.27],[x+.11,1.46,-.435],.12,.074,hemp)
    if(fine)for(const t of [.48,.51,.54])
      m.box(x+.11*t,1.46*t,.27-.705*t,.139,.028,.099,dark)
  }
  const n=fine?24:12,cx=.45
  const point=(angle,r,z=0)=>[cx+r*Math.cos(angle),.769+r*Math.sin(angle),.048-.235*r*Math.sin(angle)+z]
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n
    m.beam(point(a,.648),point(b,.648),.114,.114,wood)
    if(fine)m.beam(point(a,.706),point(b,.706),.032,.124,0x393630)
    if(i%(n/12)===0)m.beam(point(a,.091),point(a,.625),.048,.053,i%3?wood:0x926342)
    m.beam(point(a,.089),point(b,.089),.075,.266,dark)
  }
  m.beam(point(0,0,-.14),point(0,0,.185),.123,.123,0x997449)
}
function baskets(m,fine,v,row){
  if(v===2)return wheelwright(m,fine)
  m.box(0,.458,0,2.73,.113,.91,dark)
  for(const x of [-1.16,1.16])for(const z of [-.31,.31])m.box(x,.214,z,.118,.434,.111,wood)
  for(const [x,r,h] of v?[[-.83,.31,.531],[0,.412,.385],[.864,.351,.578]]:[[-.864,.393,.448],[.009,.334,.584],[.873,.374,.36]]){
    if(row)m.face(0,0,x<-.4?.071:x>.4?-.087:.018)
    const a=.515
    if(row&&x<-.4){
      basket(m,x,a,.006,r,.238,fine)
      if(v)mandarins(m,x,a+.116,.006,r*.917,fine)
      else basket(m,x+.026,a+.108,-.027,r*.813,.22,fine)
      continue
    }
    if(row&&x>.4){
      basket(m,x,a,-.132,r*.826,.273,fine)
      winnow(m,x+.093,a+.296,.284,.303,fine)
      continue
    }
    m.lathe(x,a,0,[[.74*r,0],[r,h],[.9*r,h],[.65*r,h*.17],[0,h*.17]],0xbf955f,'reed',fine?16:8)
    if(!fine){
      for(const s of [-1,1])m.beam([x+s*r*.92,a+h,0],[x,a+h+.381,0],.044,.05,hemp)
      continue
    }
    m.lathe(x,a+h-.04,0,[[r,0],[r*1.017,.045],[r*.88,.052]],wood,'wood',16)
    for(let i=0;i<9;i++){
      const at=k=>{
        const u=r*.92*Math.cos(k*Math.PI/9),t=row?x*(v?-.63:.447):0
        return [x+u*Math.cos(t),a+h+.382*Math.sin(k*Math.PI/9),u*Math.sin(t)]
      }
      m.beam(at(i),at(i+1),.035,.04,hemp)
    }
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6,at=(s,y)=>[x+s*r*Math.cos(t),a+y,s*r*Math.sin(t)]
      m.beam(at(.746,0),at(1,h),.019,.024,0x865e38)
    }
  }
}
function wall(m,fine,v){
  m.box(0,.201,0,2.96,.402,.32,0x746658,'stone')
  m.box(0,.784,0,2.908,.78,.258,v?0x988470:0xcbb296,'lime')
  for(const s of [-1,1])m.box(1.38*s,.77,0,.175,.93,.31,dark)
  for(const s of [-1,1]){
    m.face(s===1?0:2)
    m.beam([-1.483,1.187,.189],[1.483,1.187,.189],.067,.068,wood,'wood',true)
    m.quad('tiles',0x696c68,[-1.49,1.214,.222],[1.49,1.214,.222],[1.49,1.36,0],[-1.49,1.36,0],[0,0,2,.3])
    if(fine){
      for(let j=-9;j<=9;j++)m.beam([j*.156,1.216,.207],[j*.156,1.354,0],.064,.05,0x82817a,'tiles',true)
      for(let j=-3;j<=3;j++)m.box(j*.41,.283,.16,.396,.157,.013,j%2?clay:0x675b4e,'stone')
    }
  }
  m.box(0,1.372,0,2.98,.076,.087,0x666861,'tiles')
}
function fence(m,fine,v){
  const r=rng(316+v*431)
  for(const x of [-1.375,0,1.375])m.box(x,.451,0,.107,.902,.111,wood)
  for(const y of [.254,.664])m.box(0,y,.07,2.937,.081,.07,dark)
  for(let k=-8;k<=8;k++){
    const x=k*.154
    m.beam([x,.014,-.074],[x+(v?-.095:.087)*r(),.735+.18*r(),-.074],fine?.075:.107,.057,
      [0x957048,0x785637,0xad8248][Math.floor(r()*3)],'wood',true)
    if(fine)for(const y of [.25,.662])m.box(x,y,0,.018,.087,.241,hemp)
  }
}
// A hollow stone wash trough with an inclined board and a hooped pail.
function wash(m,fine,v){
  const stone=v?0x827768:0x737670,s=v?1:-1,x=-.41*s
  for(const u of [-.68,.68])m.box(x+u,.114,0,.34,.228,.82,clay,'stone')
  m.box(x,.276,0,1.98,.13,.96,stone,'stone')
  for(const k of [-1,1]){
    m.box(x,.48,k*.422,1.98,.29,.116,stone,'stone')
    m.box(x+k*.92,.48,0,.14,.29,.728,stone,'stone')
  }
  m.box(x,.48,0,1.704,.04,.73,0x38504a,'glaze')
  const board=x-.42*s
  m.beam([board,.5,.27],[board,.76,-.46],.38,.052,0xa28156,'wood',true)
  if(fine)for(let i=0;i<11;i++)
    m.box(board,.547+i*.016,.228-i*.045,.348,.028,.026,0x85603d)
  // Tall sockets behind the trough keep the poles clear of both the
  // scrub board and the bucket. Cloth stops above the working surface.
  for(const k of [-1,1]){
    const u=k*1.415
    m.box(u,1.12,-.342,.075,2.24,.078,wood)
    m.box(u,.138,-.342,.156,.276,.181,clay,'stone')
    if(fine)for(const h of [2.12,2.15,2.18])m.box(u,h,-.32,.096,.018,.183,hemp)
  }
  m.beam([-1.486,2.15,-.266],[1.486,2.15,-.266],.068,.07,dark,'wood',true)
  for(const [u,w,h,k] of [[-.83,.72,.87,v?2:1],[.1,.88,1.19,v?1:0],[.926,.46,.69,3]]){
    if(fine)hanging(m,s*u,2.146,-.221,w,h,k,.043,true,false)
    else m.panel('loom',s*u,2.146-h/2,-.221,w,h,0xffffff,[k*.25+.005,.007,k*.25+.245,.99])
  }
  const b=.993*s,n=fine?16:8
  m.box(b,.146,0,.79,.292,.78,clay,'stone')
  m.lathe(b,.293,0,[[.236,0],[.311,.45],[.27,.45],[.205,.046],[0,.046]],0xb28b59,'wood',n)
  for(const h of [.064,.36]){
    const r=.243+h*.17
    m.lathe(b,.293+h,0,[[r,0],[r+.006,.043]],0x39332c,'wood',n)
  }
  for(const k of [-1,1])m.box(b+k*.281,.85,0,.041,.314,.062,wood)
  m.box(b,1,0,.63,.06,.061,dark)
}
const builds=[dye,jars,flowers,baskets,wall,fence,wash]
export function stoopModel(art,id,fine,v=0,row=false,paper=false){
  const m=meshWriter(art)
  builds[id](m,fine,v,row,paper)
  return m.finish((fine?'巷居·':'巷居远景·')+bays[id][0])
}
export function stoopKits(art,batch){
  const fitted=workKits(art,batch)
  const kits=editions.map((count,i)=>Array.from({length:count},(_,v)=>[
    batch(stoopModel(art,i,false,v),128,false),
    batch(stoopModel(art,i,true,v),48,true)
  ]))
  const bare=[],sheltered=[]
  function rowBay(id,v,paper=false){
    const winter=paper?sheltered:bare
    if(id===2)winter[v]=[]
    return [false,true].map(fine=>{
      const model=stoopModel(art,id,fine,v,true,paper)
      if(id===2)winter[v].push(batch(winterFlowers(art,model,fine,v,paper),16,fine))
      return batch(model,16,fine)
    })
  }
  const rows=kits.map((variants,id)=>id>3?variants:
    variants.map((original,v)=>id===3&&v===2?original:rowBay(id,v)))
  const paper=[0,1].map(v=>rowBay(2,v,true))
  return (items,p,low,zoom,t,place,tint,row=false,cold=false,front)=>{
    for(const o of items){
      const r=Math.hypot(o.x-p.x,o.z-p.z,p.y-1.3)/Math.min(1.5,zoom)
      if(r>(low?52:87))continue
      t.position.set(o.x,-.032,o.z)
      t.rotation.y=yawOf(o)
      t.scale.set(o.scale,1,1)
      t.updateMatrix()
      const stocks=row&&cold&&o.id===2?(o.parasol?sheltered:bare):o.parasol?paper:(row?rows:kits)[o.id]
      const kit=front&&o===items[0]?fitted[front]:stocks[o.finish%editions[o.id]]
      place(kit[Number(r<(low?18:32))],tint)
    }
  }
}
