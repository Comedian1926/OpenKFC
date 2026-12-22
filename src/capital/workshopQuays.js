import {meshWriter} from '../architecture/mesh.js'
import {wardView} from './wardView.js'
import {workshopQuaySites} from './workshopQuaysPlan.js'
import {waterAnchor} from '../swimWake.js'

const tar=0x493127,oak=0x895836,elm=0xae794d,hemp=0xc39b65,indigo=0x456775
const ash=0x988c77,wet=0x676b60,stone=0xb2a691,iron=0x433c34
const water=waterAnchor-.03,bed=water-.53
const boards=[0x996847,0x875938,0x986542,0xa67348,0x91613d]

function approach({m,far,block},width){
  // Stop clear of the 4.2 m road. The last course caps the old coping
  // (top +.066), including its 195 mm projection beyond the water cut.
  block(0,-1.47,1.74,1.98,.04,-.13)
  block(0,-.08,width,.8,.11,-.32)
  for(let j=0;j<4;j++)for(const s of [-1,1])
    m.box(s*.435,-.045,-2.2125+j*.495,.859,.17,.482,(j+s)%3?ash:stone,'stone')
  // Continuous mortar bed below the joints, even where the centre seam
  // lies on the path into the river.
  m.box(0,-.11,-.08,width-.018,.426,.782,wet,'stone')
  const n=Math.ceil(width/1.25)
  for(let j=0;j<n;j++)m.box(width*((j+.5)/n-.5),-.105,-.08,width/n-.009,.43,.8,j%2?stone:ash,'stone')
  far.box(0,-.105,-.08,width,.43,.8,ash)
}

function post({m,n,far,block},x,z,h){
  block(x,z,.26,.26,h,bed)
  far.box(x,(h+bed)/2,z,.23,h-bed,.23,tar)
  m.lathe(x,0,z,[[.13,bed],[.13,water],[.118,h-.06],[.097,h],[0,h]],tar,'wood',9)
  for(let j=0;j<3;j++)n.lathe(x,h-.235+.042*j,z,[[.119,0],[.139,.018],[.123,.042]],hemp,'wood',9)
}

function pail({m,n,block},x,z,y){
  block(x,z,.5,.5,y+.62,y)
  m.lathe(x,y,z,[[.19,0],[.235,.42],[.205,.42],[.168,.043],[0,.043]],elm,'wood',11)
  for(const h of [.08,.33]){
    const r=.195+.11*h
    n.lathe(x,y+h,z,[[r,0],[r+.009,.034]],iron,'wood',11)
  }
  for(const s of [-1,1])m.beam([x+s*.215,y+.35,z],[x+s*.13,y+.6,z],.028,.029,iron)
  m.box(x,y+.6,z,.29,.044,.045,oak)
}

function wellRest(ctx){
  // Local +Z is towards the street. Stay on the well side of the door.
  const {m,far,block}=ctx
  block(0,0,1.54,2.68,.04,-.15)
  for(let j=-2;j<=2;j++)m.box(0,-.055,j*.536,1.54,.19,.524,j%2?stone:ash,'stone')
  const x=1.82
  block(x,0,1.62,.82,.39,-.15)
  for(const s of [-1,1])m.box(x+s*.59,.049,0,.25,.48,.67,ash,'stone')
  m.box(x,.325,0,1.62,.13,.82,stone,'stone')
  far.box(x,.17,0,1.62,.44,.82,ash)
  for(const s of [-1,1])pail(ctx,x+s*.48,0,.39)
  m.box(x,.424,.321,1.59,.068,.082,oak)
}

// Five short descending courses and a final working tread. Its surface
// is 39 cm above mean water so a swimmer can climb back on without jumping.
function waterSteps(ctx){
  const {site:{lot,width,reach},m,n,far,block}=ctx
  const ferry=lot==='B30',hand=lot==='B17'||lot==='B55'?-1:1
  const wing=ferry?0:1.03,run=ferry?2.06:Math.min(1.26,reach-1.01)
  const w=width-wing,x=-hand*wing/2,end=.32+run
  for(let j=0;j<6;j++){
    const d=j===5?reach-end:run/5,z=j===5?end+d/2:.32+(j+.5)*d
    const h=.11+(water+.39-.11)*(j+1)/6
    block(x,z,w,d,h,bed)
    const count=Math.ceil(w/1.45)
    m.box(x,(h+bed)/2,z,w-.02,h-bed-.012,d,wet,'stone')
    for(let k=0;k<count;k++){
      const a=x+w*((k+.5)/count-.5)
      m.box(a,(h+bed)/2,z,w/count-.009,h-bed,d-.006,j<3?ash:wet,'stone')
      n.box(a,h-.018,z+d/2-.025,w/count-.018,.04,.05,j<3?stone:0x808578,'stone')
    }
    far.box(x,(h+bed)/2,z,w,h-bed,d,ash)
  }
  if(ferry){
    for(const s of [-1,1]){
      const a=s*(width/2-.18)
      post(ctx,a,.5,1.04)
      post(ctx,a,reach-.25,.32)
      for(const out of [m,far])out.beam([a,.92,.5],[a,.2,reach-.25],.1,.11,elm,'wood',true)
      // Height varies along +Z. The controller's slope runs along axis X.
      block(a,(reach+.25)/2,.14,reach-.75,.62,-1,-.72/(reach-.75))
      for(let j=0;j<7;j++){
        const pt=t=>[a,.55-.72*t-.42*t*(1-t),.5+t*(reach-.75)]
        n.beam(pt(j/7),pt((j+1)/7),.039,.039,hemp)
      }
    }
    return
  }
  const a=hand*(width-wing)/2,h=lot==='B54'?.11:-.21
  block(a,(reach+.32)/2,wing,reach-.32,h,bed)
  for(const out of [m,far])out.box(a,(bed+h)/2,(reach+.32)/2,wing,h-bed,reach-.32,wet,'stone')
  const z=(reach+.32)/2
  if(lot==='B54'){
    pail(ctx,a,z-.41,h)
    pail(ctx,a,z+.24,h)
    post(ctx,a,reach+.14,1.14)
  }else if(lot==='B14'||lot==='B55'){
    // Open stone rinsing trough or a pair of flat beating blocks.
    const basin=lot==='B14'
    block(a,z,.88,1.48,h+.31,h)
    if(basin){
      m.box(a,h+.06,z,.88,.12,1.48,ash,'stone')
      for(const s of [-1,1]){
        m.box(a+s*.393,h+.215,z,.094,.19,1.48,stone,'stone')
        m.box(a,h+.215,z+s*.69,.69,.19,.1,ash,'stone')
      }
      n.box(a+.09,h+.169,z+.29,.29,.092,.37,iron,'stone')
    }else{
      for(const s of [-1,1])m.box(a,h+.155,z+s*.37,.88,.31,.726,stone,'stone')
      n.box(a,h+.367,z,.118,.114,1.03,elm)
    }
  }else{
    const paper=lot==='B11',silk=lot==='B17',top=paper?.92:silk?1.52:1.83
    const tone=paper?hemp:silk?0xe6d5ab:indigo
    block(a,z,.82,1.64,top+.065,h)
    for(const out of [m,far]){
      for(const s of [-1,1])out.box(a,(top+h)/2,z+s*.72,.106,top-h,.112,oak)
      out.box(a,top,z,.12,.12,1.64,elm)
    }
    // A sloping papermaker's screen, loose hanks or a bolt of wet silk.
    const dx=paper?-.36:.094
    if(paper)m.box(a+dx,.07,z,.09,.094,1.51,oak)
    const count=paper?1:silk?6:2
    for(let j=0;j<count;j++){
      const b=z+1.26*((j+.5)/count-.5)
      m.beam([a,top,b],[a+dx,.07,b],(silk?.124:1.24/count),.044,tone,'reed',true)
    }
    if(paper){
      for(let j=-5;j<=5;j++)n.beam([a-.026,top,z+j*.116],[a+dx-.026,.07,z+j*.116],.019,.026,oak)
      for(const s of [-1,1])m.beam([a,top,z+s*.68],[a+dx,.07,z+s*.68],.067,.074,elm)
    }
  }
}

function timberStage(ctx){
  const {site:{lot,width:w,reach},m,n,far,block}=ctx
  const cargo=lot==='B31',oars=lot==='B25'
  const start=cargo?2.54:.32,h=cargo?-.34:.11
  if(cargo){
    const d=start-.32,z=(start+.32)/2,slope=(h-.11)/d
    block(0,z,w,d,(h+.11)/2,-.69,slope)
    const plank=(out,x,y,width,depth,tone)=>out.beam([x,.11+y,.32],[x,h+y,start],width,depth,tone,'wood',true)
    plank(far,0,-.11,w,.22,oak)
    for(let i=0;i<9;i++)plank(m,w*((i+.5)/9-.5),-.062,w/9-.008,.12,boards[i%5])
    for(const s of [-1,1])plank(m,s*(w/2-.16),-.216,.21,.2,tar)
    for(let j=1;j<=7;j++)n.box(0,.11+(h-.11)*j/8,.32+d*j/8,w-.05,.029,.054,elm)
  }
  const d=reach-start,z=(start+reach)/2,count=Math.ceil(d/.245)
  block(0,z,w,d,h,h-.38)
  far.box(0,h-.16,z,w,.32,d,oak)
  for(let i=0;i<count;i++){
    const b=start+(i+.5)*d/count
    m.box(0,h-.063,b,w,.126,d/count-.008,boards[i%5])
    for(const s of [-1,1])n.box(s*(w/2-.38),h+.003,b,.031,.008,.035,iron)
  }
  for(const s of [-1,1]){
    const x=s*(w/2-.17)
    m.box(x,h-.232,z,.224,.218,d,tar)
    for(const b of [start+.19,reach-.19]){
      post(ctx,x,b,h+(b>z?.77:.49))
      m.beam([x,water,b],[x-s*.74,h-.3,b],.12,.135,oak)
      if(s===1)m.box(0,h-.313,b,w-.3,.135,.17,tar)
    }
  }
  if(oars){
    // Two iron-bound crutches, three differently cut blades facing the river.
    const x=.98
    block(x,z,.79,3.97,1.19,h)
    for(const b of [z-1.22,z+.89]){
      for(const s of [-1,1])m.box(x+s*.326,.65,b,.075,1.08,.09,tar)
      m.box(x,.844,b,.78,.096,.115,elm)
      n.box(x,.726,b,.74,.049,.14,iron)
    }
    for(let i=-1;i<=1;i++){
      const a=x+i*.206,b=z+1.16+.06*i
      m.box(a,.937,z-.378,.076,.082,3.1,elm)
      m.box(a,.935,b+.338,.174,.067,.72,i===0?indigo:oak)
      n.box(a,.938,b+.6,.18,.071,.06,hemp)
    }
  }else if(cargo){
    const x=.88
    block(x,z,.66,1.18,h+.76,h)
    for(const out of [m,far])out.box(x,h+.38,z,.65,.76,1.18,elm)
    for(const s of [-1,1]){
      m.box(x,h+.38,z+s*.37,.678,.78,.062,tar)
      n.box(x+s*.327,h+.63,z,.019,.045,1.17,oak)
    }
  }else{
    // Furled awnings on raised dunnage. Leave the centre open for carrying.
    for(const s of [-1,1]){
      const x=1.46*s
      block(x,z,.94,2.57,.82,h)
      for(const b of [z-.85,z+.85])m.box(x,.22,b,.94,.22,.19,oak)
      for(let j=0;j<2;j++){
        const a=x+(j-.5)*.435
        m.box(a,.547,z,.422,.434,2.57,j?hemp:indigo,'reed')
        for(const b of [z-.85,z+.85])n.box(a,.547,b,.446,.459,.06,oak)
      }
      far.box(x,.46,z,.94,.7,2.57,hemp)
    }
  }
}

export function workshopQuays(scene,art,low,solid){
  const view=wardView()
  const groups=workshopQuaySites.filter(o=>o.width||o.well).map(site=>{
    const {id,name,width,well}=site
    const axis=well?[-1,0]:site.axis,[u,v]=axis
    const [x,z]=well?[site.door[0],site.door[1]-2.44]:[site.x,site.z]
    const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art)
    function block(a,b,w,d,h,min,slope){
      const o={owner:id,x:x+a*u-b*v,z:z+a*v+b*u,w:w/2,d:d/2,h,min,axis}
      if(slope)Object.assign(o,{w:d/2,d:w/2,axis:[-v,u],slope})
      solid.push(o)
    }
    const ctx={site,m,n,far,block}
    if(well)wellRest(ctx)
    else{
      approach(ctx,width)
      if(['B25','B26','B31'].includes(site.lot))timberStage(ctx)
      else waterSteps(ctx)
    }
    const body=m.finish(name),detail=n.finish(name+'·近景'),shell=far.finish(name+'·远景')
    for(const group of [body,detail,shell]){
      group.position.set(x,0,z)
      group.rotation.y=Math.atan2(-v,u)
      group.userData.site=id
      group.visible=false
      for(const mesh of group.children){
        mesh.castShadow=group===body
        if(group===detail)mesh.layers.set(1)
      }
      scene.add(group)
    }
    return {body,detail,shell,x,z}
  })
  return function cull(p,zoom=1,camera){
    const scale=Math.min(1.8,Math.max(.85,zoom))
    view.sync(camera)
    for(const {body,detail,shell,x,z} of groups){
      const distance=Math.hypot(p.x-x,(p.y??1)-1,p.z-z),r=distance/scale
      const visible=r<(low?285:425)&&view.inView(x,z,distance,6)
      body.visible=visible&&r<(low?74:112)+(body.visible?8:0)
      detail.visible=body.visible&&r<(low?31:53)+(detail.visible?5:0)
      shell.visible=visible&&!body.visible
    }
  }
}
