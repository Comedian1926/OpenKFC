import {cane,spray} from './southwestVine.js'
import {rng} from '../craft.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {meshWriter} from '../architecture/mesh.js'
import {parasolPeg} from './rowProps.js'
import {earthenPot} from './rowHarvest.js'

const leaves=[0x486525,0x6e8d3e,0x97a849,0x91a749,0x4b792e,0x799244]
const flowers=[
  [0xc94c5a,0xee7976,0xffbbb3,0xf38a7e],
  [0xe2d39c,0xfff4d1,0xf6e6ae,0xfff0b2],
  [0xcd6f34,0xee9036,0xffbe4a,0xffdc74],
  [0x925277,0xc66993,0xe48ba0,0xf8b9c6]
]
const tau=2*Math.PI
// Blossom faces tip outwards, away from the centre of the plant. The
// little tuft of stamens sits in the cup rather than on a flat decal.
function blossom(m,base,t,tilt,r,family,fine){
  const c=Math.cos(t),s=Math.sin(t),u=Math.sin(tilt),v=Math.cos(tilt)
  const at=(a,w,h)=>{
    const l=r*w*Math.cos(a),q=r*w*Math.sin(a),d=l*u+h*r*v
    return [base[0]+d*c-s*q,base[1]-v*l+u*r*h,base[2]+d*s+c*q]
  }
  const n=fine?7:5
  const centre=at(0,0,.316)
  for(let i=0;i<n;i++){
    const a=tau*i/n+t
    const rim=.963+.123*Math.sin(3*a+base[1]),curl=.41+.21*Math.sin(3*a+.74)
    const left=at(a-.557,.67,.229),tip=at(a,rim,curl)
    const right=at(a+.59,.651,.27),tone=family[(i+1)%3+1]
    if(fine){
      const l=at(a-.284,.927*rim,curl+.136),q=at(a+.236,.913*rim,curl+.08)
      m.quad('leaf',tone,base,left,l,tip)
      m.quad('leaf',tone,base,tip,q,right,undefined,.917)
      m.quad('leaf',family[i%3],base,at(a,.483,.348),at(a+.368,.627,.588),at(a+.873,.471,.486))
    }else m.quad('leaf',tone,base,left,tip,right)
    m.quad('leaf',0xe7a339,at(a,.294,.474),at(a+tau/n,.294,.474),centre,centre)
  }
}
function cluster(m,x,y,z,w,h,v,seed,fine){
  const rand=rng(seed),color=flowers[v]
  const low=h<.31
  const count=low?6:fine?15:9
  const lean=(seed%7-3)*w*.113
  for(let i=0;i<count;i++){
    const t=i*2.399+rand()*.448,c=Math.cos(t),s=Math.sin(t)
    const radius=Math.sqrt((i+.12)/count)*(.853+.24*rand())
    const size=(.9-.43*radius**2+rand()*.207)*h
    const tip=[x+w*c*radius+lean*size/h,y+size,z+w*s*radius]
    const root=[x+.21*w*c*radius,y-.041,z+.211*w*s*radius]
    const knot=[x+w*c*radius*.47+lean*.35,y+size*.641,z+w*s*radius*.48]
    m.beam(root,knot,.015,.012,0x69752e,'leaf')
    m.beam(knot,tip,.011,.009,0x778338,'leaf')
    const n=fine?3:2
    for(let j=0;j<n;j++){
      const a=t+(j%2?1:-1)*(.351+j*.477),len=w*(.447+rand()*.38)
      const b=.07+.84*j/n,p=basePoint(b,root,knot,tip)
      const at=(d,l,h)=>[p[0]+len*(Math.cos(a)*d+Math.sin(a)*l),p[1]+len*h,p[2]+len*(Math.sin(a)*d-Math.cos(a)*l)]
      const end=at(1,.053,.08+.64*rand()),mid=at(.48,0,.337),shade=leaves[(j+i)%6]
      for(const sign of [-1,1]){
        const q=at(.302,sign*.216,.276)
        const l=at(.664,sign*.168,.35+sign*.092)
        m.quad('leaf',shade,p,q,l,mid,undefined,sign>0?1:.78)
        m.quad('leaf',shade,mid,l,end,end,undefined,sign>0?.978:.824)
      }
    }
    if(i%4!==3){
      const r=low?.032+rand()*.036:(.048+rand()*.059)*(fine?1:1.23)
      blossom(m,tip,t,1.49-.928*radius,r,color,fine)
    }
  }
}
function basePoint(t,a,b,c){
  const f=t<.6?t/.6:(t-.6)/.4
  return b.map((k,j)=>t<.6?a[j]*(1-f)+k*f:k*(1-f)+c[j]*f)
}

// A cut flowering branch and a low training pot give the two ends
// different outlines. The small buds sit on the twig, clear of the slats.
function branch(m,x,y,z,fine,dormant=false){
  const pts=[[x,y,z],[x-.063,y+.224,z],[x+.076,y+.549,z+.08],[x+.029,y+.743,z+.036],[x+.147,y+.924,z]]
  cane(m,pts,.021,fine)
  const rand=rng(581)
  for(let i=0;i<5;i++){
    const s=i%2?1:-1,k=1+i%3,p=pts[k]
    const q=[p[0]+s*(.21+.08*rand()),p[1]+.062+rand()*.091,p[2]+.255*(rand()-.5)]
    const r=[q[0]+.042*s,q[1]+.082,q[2]-.062]
    cane(m,[p,q,r],.009,fine)
    if(dormant){
      // Only a few buds remain on the cut twig. Keep the forks visible.
      if(i!==2)blossom(m,r,1.8*i,.91,.043,flowers[0],false)
      if(fine)blossom(m,basePoint(.61,p,q,r),2*i,.82,.025,flowers[2],false)
      continue
    }
    spray(m,q,i*2.43,.17,.085,182+i,fine)
    for(let j=0;j<(fine?5:3);j++){
      const b=basePoint(.13+.85*rand(),p,q,r)
      blossom(m,b,j*2.47,.53+rand()*.74,.034+rand()*.035,flowers[i%2?0:3],false)
    }
  }
}

function runner(m,fine){
  const p=[[-1.313,.034],[-1.21,.171],[-1.233,.301],[-1.062,.173],[-.865,.162],[-.433,.21],[-.239,.091]]
  const points=p.map(([x,z],i)=>[x,[1.66,1.909,2.255,2.338,2.354,2.305,2.35][i],z])
  // Return to the trellis along the left upright.
  points[0][2]=-.106
  cane(m,points,.018,fine)
  for(let j=1;j<points.length;j++){
    const [x,y,z]=points[j]
    spray(m,points[j],j%2?.18:2.892,-.48,.098,442+j,fine)
    if(j<3||j===5)continue
    const drop=.208+(j%3)*.096
    for(let k=0;k<4;k++){
      const b=[x+k*.014,y-k*drop*.25,z+.041*k]
      const q=[x+(k+1)*.014,y-(k+1)*drop*.25,z+.041*(k+1)]
      m.beam(b,q,.006,.007,0x71802f,'leaf')
      spray(m,q,k%2?0:3.12,-.81,.081,821+j*k,fine)
    }
  }
}

function potLayout(cut){
  return cut?[[-.88,.071,.213,.383,.263,.654],[.074,.068,.211,.392,.232,.426],
    [1.006,-.054,.277,.19,.262,.341]]:
    [[-.907,-.031,.282,.483,.325,.841],[.074,-.031,.231,.421,.26,.564],
      [.869,-.11,.242,.243,.267,.422]]
}

// The tied rush sleeve stays on the root ball. Let the clipped stems
// protrude at different heights, with a double turn of twine at the waist.
export function wrappedStems(m,x,y,z,r,h,fine,layer){
  const n=fine?15:8,at=(i,w,t)=>{
    const a=tau*i/n
    return [x+r*w*Math.cos(a),y+h*t,z+r*w*Math.sin(a)]
  }
  for(let i=0;i<n;i++){
    const p=at(i,.85,-.041),q=at(i+1,.85,-.041)
    const a=at(i,.53,.681+.06*Math.sin(i*2.63)),b=at(i+1,.53,.681+.06*Math.sin((i+1)%n*2.63))
    m.quad(layer,i%3?0xb08548:0x987043,q,p,a,b)
    if(fine)m.beam(p,a,.009,.009,0xd6b879,layer)
    if(i%2===0)m.beam(at(i,.18,.22),at(i,.62,.858+.13*Math.sin(i*2.06)),.014,.012,
      i%3?0x735331:0x67582c,layer)
  }
  for(const y0 of [.261,.328]){
    const w=r*(.85-.32*(y0+.041)/.722)
    m.lathe(x,y+h*y0,z,[[w-.006,0],[w+.005,.003],[w+.004,.014],[w-.008,.017]],0x624123,layer,n)
  }
}

// The table, vessels and light use the very same geometry in winter.
// Only the existing leaf layer changes, at both viewing distances.
export function winterFlowers(art,table,fine,v,paper){
  const m=meshWriter(art)
  for(const [i,[x,z,r,h]] of potLayout(v===0||v===1&&!paper).entries()){
    const y=.582+h*.846
    if(i===0)branch(m,x,y,z,fine,true)
    else wrappedStems(m,x,y,z,r*.66,i===1?.492:.246,fine,'leaf')
  }
  const display=m.finish(table.name)
  for(const part of table.children)if(part.material!==art.leaf)display.add(part.clone(false))
  return display
}

export function flowerTable(m,fine,v,glaze,paper){
  const oak=0x91633b,dark=0x65452d
  if(paper){
    const [x,z]=parasolPeg
    m.beam([x,2.334,z],[.97,2.292,.35],.058,.056,oak,'wood',true)
    m.beam([x,2.062,z],[x+.372,2.321,z+.091],.051,.046,dark)
    if(fine)for(let i=0;i<3;i++)m.box(x,2.279+.024*i,z,.13,.014,.127,0xe5b871)
  }
  for(const sign of [-1,1]){
    m.box(0,.504,.29*sign,2.68,.132,.086,oak)
    m.box(0,.179,.29*sign,2.463,.058,.064,oak)
    for(const end of [-1,1])m.box(1.162*sign,.271,end*.29,.101,.548,.101,dark)
  }
  for(let k=-2;k<=2;k++)m.box(0,.55,k*.179,2.86,.063,.173,k%3?oak:0x805337)
  // The middle pot remains where the flower seller reaches. The other
  // containers follow the work, from a low nursery flat to a tall urn.
  const cut=v===0||v===1&&!paper
  for(const [i,[x,z,r,h,w,high]] of potLayout(cut).entries()){
    const rim=i===0&&cut?.473*r:.957*r
    m.lathe(x,.581,z,[[.62*r,0],[.619*r,.033],[.548*r,.054],[.901*r,h*.338],[r,h*.617],
      [.86*rim,h*.882],[rim,h*.941],[rim,h],[.82*rim,h],[.77*rim,h*.831],[0,h*.809]],glaze[i],'glaze',fine?18:8)
    if(!i&&cut)branch(m,x,.582+h*.846,z,fine)
    else cluster(m,x,.582+h*.846,z,w,high,(v+[0,2,3][i])%4,5726+v*375+i*77,fine)
  }
  if(!paper&&v!==1)runner(m,fine)
  if(fine){
    for(const [x,z,r] of cut?[[-.502,.259,.159],[.666,.234,.152]]:[[.419,.249,.124],[1.196,.126,.146]]){
      earthenPot(m,x,.581,z,r,.143,0xc08256,true)
      cluster(m,x,.71,z,.091,.163,2,Math.round(876*x),false)
    }
    if(!cut){
      // Cuttings lie across the counter within reach of the wrapping hand.
      for(let i=0;i<4;i++){
        const tip=[-.289-i*.047,.616+i*.012,.284-.029*i]
        m.beam([.156-i*.015,.609,.307+.013*i],tip,.011,.009,0x63723d,'leaf')
        blossom(m,tip,i*1.77,.81,.048+i*.012,flowers[0],true)
      }
    }
    // Nested spares sit under the counter, behind the low stretcher.
    for(const x of [-.846,.669])for(let i=0;i<(x>0?1:3);i++)
      earthenPot(m,x+i*.01,i*.092,.093,.187-i*.008,.162,0xb97448,true,true)
    silkLamp(m,.764,2.278,.308,.77)
  }else m.lathe(.764,1.631,.308,[[.087,0],[.166,.083],[.166,.404],[.087,.48]],0xffedcf,'lantern',8)
}
