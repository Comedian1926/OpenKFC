import {meshWriter} from '../architecture/mesh.js'
import {datum} from './relief.js'
import {workshopWingSites} from './workshopWingsPlan.js'

const oak=0x805238,elm=0xaa7749,dark=0x543725,stone=0x9b917e,clay=0x595958
const brass=0xc59350,iron=0x453d32,hemp=0xcfaa72,wax=0xffdc8b

function covering({site,m,n,far,block},{a,b,profile,sharedLeft,rightStart}){
  const p=profile[0][0],q=profile.at(-1)[0],span=b-a
  const heights=profile.map(row=>row[1]),eave=Math.min(...heights),high=Math.max(...heights)
  const gable=profile.length===3
  // Use the delivery section convention for clamped foot probes. A
  // separate underside stops a jump before it can enter the rafters.
  const section=profile.flatMap(([z,y])=>[site.z+z,y])
  if(gable)section.splice(2,2,site.z-.085,high-.06,site.z-.084,high+.105,
    site.z+.084,high+.105,site.z+.085,high-.06)
  const x=(a+b)/2,z=(p+q)/2
  const roof={section,side:false,hw:span/2,hd:(q-p)/2,hip:0,wing:0,eave,rise:high-eave,ridgeWidth:gable?.085:0}
  block(x,z,span,q-p,high+(gable?.105:0),eave-.14,roof)
  block(x,z,span,q-p,eave-.14,eave-.55)
  for(let i=1;i<profile.length;i++){
    const [u,h]=profile[i-1],[v,k]=profile[i]
    const A=[a,h,u],B=[a,k,v],C=[b,k,v],D=[b,h,u]
    const under=([x,y,z])=>[x,y-.14,z]
    const length=Math.hypot(v-u,k-h)
    for(const out of [m,far]){
      out.quad(out===m?'tiles':'wood',clay,A,B,C,D,[a/1.92,0,a/1.92,length/1.92,b/1.92,length/1.92,b/1.92,0])
      out.quad('wood',dark,...[D,C,B,A].map(under))
      const edge=rightStart==null?D:[b,h+(k-h)*(rightStart-u)/(v-u),rightStart]
      for(const [e,f] of [[A,B],[B,C],[C,edge],[D,A]]){
        if(sharedLeft&&e===A)continue
        if(gable&&e[2]===0&&f[2]===0)continue
        out.quad('wood',oak,f,e,under(e),under(f))
      }
    }
    const count=Math.ceil(span/.39)
    for(let j=0;j<count;j++){
      const t=a+span*(j+.5)/count
      m.beam([t,h-.203,u],[t,k-.203,v],.092,.13,elm,'wood',true)
      for(const offset of [-.25,.25]){
        const r=t+offset*span/count
        n.beam([r,h+.012,u],[r,k+.012,v],.058,.043,clay,'wood',true)
      }
    }
    if(!sharedLeft)m.beam([a+.058,h-.08,u],[a+.058,k-.08,v],.128,.22,dark,'wood',true)
    const start=rightStart??u
    m.beam([b-.058,h-.08+(k-h)*(start-u)/(v-u),start],[b-.058,k-.08,v],.128,.22,dark,'wood',true)
  }
  if(gable){
    for(const out of [m,far])out.box(x,high,z,span,.21,.17,clay)
    m.box(x,high-.33,z,span-.24,.18,.17,dark)
    for(const s of [-1,1])m.beam([x+s*(span/2-.4),high+.05,0],[x+s*(span/2-.04),high+.22,0],.16,.12,clay,'stone',true)
  }
}

function framing({site,m,n,far,block}){
  const beams=new Set()
  for(const {xs,rows} of site.frames){
    const [[p,h],[q,k]]=rows
    for(const [z,y] of rows){
      const start=xs[0],end=xs.at(-1),width=end-start
      // The longer run owns the common bearing line at the elbow.
      const key=start+':'+z
      if(beams.has(key))continue
      beams.add(key)
      for(const out of [m,far])out.box((start+end)/2,y,z,width+.44,.19,.145,dark)
      for(const x of xs){
        block(x,z,.29,.29,y,-.14)
        far.box(x,y/2,z,.18,y,.18,oak)
        m.lathe(x,0,z,[[.15,-.14],[.15,.16],[.114,.21],[0,.21]],stone,'stone',8)
        m.lathe(x,0,z,[[.1,.2],[.088,y-.08]],oak,'wood',10)
        m.box(x,y-.16,z,.38,.15,.22,elm)
        n.box(x,y-.27,z,.233,.073,.23,dark)
        for(const s of [-1,1])if(s<0?x>start:x<end)
          m.beam([x,y-.74,z],[x+s*.6,y-.08,z],.092,.105,oak)
      }
    }
    for(const x of xs){
      const y=Math.min(h,k)-.22
      for(const out of [m,far])out.box(x,y,(p+q)/2,.14,.184,q-p+.26,oak)
      if(h===k){
        m.box(x,(y+5.79)/2,0,.14,5.79-y,.145,oak)
        for(const s of [-1,1])m.beam([x,y,s*.72],[x,5.72,0],.095,.11,elm)
      }else{
        // Short strut under the raised end of each sloping principal.
        m.beam([x,h-.05,p],[x,k-.05,q],.15,.16,oak,'wood',true)
        m.beam([x,y,((p+q)/2)],[x,Math.max(h,k)-.1,h>k?p:q],.094,.096,elm)
      }
    }
  }
}

// High bay open to the cross street. A winding drum between two rails
// takes the load off the bench. The pan and travelling poise hang on
// the +Z side, leaving a continuous carrying lane on the shop side.
function balance({m,n,far,block}){
  const x=-2.93,z=.52,y=4.09
  for(const s of [-1,1]){
    for(const out of [m,far])out.box(-2.685,y-.24,s*.83,3.86,.23,.19,dark)
    m.box(x,y-.1,s*.83,.32,.31,.18,elm)
    m.beam([-4.51,3.09,s*.83],[-3.69,3.79,s*.83],.13,.14,oak)
    m.beam([-.85,3.09,s*.83],[-1.67,3.79,s*.83],.13,.14,oak)
  }
  m.box(x,y,0,.19,.19,2.02,dark)
  // The handwheel turns in the XY plane. A rope winds round the drum
  // nearer the pan, with the free end tangent to its street edge.
  const rim=i=>[x+.71*Math.cos(i*Math.PI/8),y+.71*Math.sin(i*Math.PI/8),.99]
  const drum=(i,d)=>{
    const a=i*Math.PI/8
    return [x+.17*Math.cos(a),y+.17*Math.sin(a),z+d]
  }
  for(let i=0;i<16;i++){
    m.beam(rim(i),rim(i+1),.09,.09,elm,'wood',true)
    if(i%2===0)m.beam([x,y,.99],rim(i),.057,.062,oak)
    m.quad('wood',hemp,drum(i,-.155),drum(i+1,-.155),drum(i+1,.155),drum(i,.155))
    for(const s of [-1,1]){
      const d=s*.155,centre=[x,y,z+d]
      m.quad('wood',oak,drum(i,d),drum(i+s,d),centre,centre)
    }
  }
  const pivot=x-.17
  for(const out of [m,far]){
    out.box(pivot,3.08,z,.043,2.05,.043,hemp)
    if(out===far)out.box(x,y,0,.32,.34,1.95,oak)
    out.box(-2.61,2.04,z,2.52,.092,.091,elm)
    out.box(-2.65,.71,z,2.73,.155,.59,oak)
    for(const a of [-3.76,-1.54])out.box(a,.32,z,.21,.64,.52,dark)
  }
  block(-2.65,z,2.75,.61,2.13,0)
  block(pivot,z,.06,.06,4.1,2.08)
  block(-2.685,0,3.86,2.08,4.85,3.05)
  m.box(pivot,2.06,z,.135,.19,.122,iron)
  const pan=-3.61
  for(let i=0;i<3;i++){
    const a=i*2*Math.PI/3
    m.beam([pan,2.02,z],[pan+.27*Math.sin(a),1.12,z+.27*Math.cos(a)],.018,.018,hemp)
  }
  m.lathe(pan,1,z,[[0,0],[.18,.023],[.28,.128],[.259,.129],[.17,.055],[0,.055]],brass,'wood',16)
  m.box(-1.85,1.87,z,.036,.38,.04,iron)
  m.lathe(-1.85,1.34,z,[[0,0],[.165,0],[.145,.23],[.052,.35],[0,.35]],iron,'wood',10)
  for(let i=0;i<15;i++)n.box(-2.9+i*.1,2.04,z+.047,.014,i%5?.043:.084,.009,brass)
  for(let i=0;i<3;i++){
    const a=-2.74+i*.3,h=.23-i*.046
    m.lathe(a,.785,z,[[.12,0],[.11,h],[.035,h+.05],[0,h+.05]],iron,'wood',8)
  }
}

// Paired dips cool on two removable rails above a drip tray. At the
// return the floor stays open between the racks and the cutting bench.
function drying({m,n,far,block}){
  const x=2.52,z=-.45
  block(x,z,2.37,.55,2.26,0)
  for(const out of [m,far]){
    for(const a of [1.42,3.62])out.box(a,1.1,z,.094,2.2,.46,oak)
    out.box(x,.56,z,2.35,.12,.545,dark)
    out.box(x,2.17,z,2.34,.115,.49,elm)
  }
  for(const s of [-1,1]){
    m.box(x,.65,z+s*.247,2.32,.08,.049,elm)
    const y=s<0?1.78:2.07,b=z+s*.132
    m.box(x,y,b,2.26,.059,.062,oak)
    for(let j=0;j<10;j++){
      const a=x+(j-4.5)*.208
      for(const sign of [-1,1]){
        const u=a+sign*.044,h=.46+.046*(j%3)
        m.beam([a,y+.035,b],[u,y-.19,b],.013,.013,hemp)
        m.lathe(u,y-.19-h,b,[[0,0],[.035,0],[.033,h-.06],[.012,h],[0,h]],wax,'wood',6)
      }
    }
  }
  const a=-3.39
  block(a,1.02,.69,1.79,1.18,0)
  for(const out of [m,far]){
    out.box(a,.823,1.02,.69,.134,1.79,elm)
    for(const b of [.31,1.73])out.box(a,.38,b,.57,.76,.15,oak)
  }
  for(let i=-1;i<=1;i++){
    m.box(a+i*.18,.965,1.27,.164,.15,.94,wax)
    for(const b of [1,1.56])n.box(a+i*.18,.966,b,.172,.156,.035,dark)
  }
  m.box(a,1.015,.41,.59,.25,.137,oak)
}

export function workshopWings(scene,art,low,solid){
  const groups=workshopWingSites.map(site=>{
    const {x,z,id,name}=site,base=datum(x,z)
    function block(u,v,w,d,h,min,roof){
      const o={owner:id,x:x+u,z:z+v,w:w/2,d:d/2,min,h,shift:base-datum(x+u,z+v)}
      if(roof)o.roof=roof
      solid.push(o)
    }
    const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art)
    const ctx={site,m,n,far,block}
    for(const strip of site.strips)covering(ctx,strip)
    framing(ctx)
    if(id==='workshop-wing/B07')balance(ctx)
    else drying(ctx)
    const body=m.finish(name),detail=n.finish(name+'·近景'),shell=far.finish(name+'·远景')
    for(const group of [body,detail,shell]){
      group.position.set(x,base,z)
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
  return function cull(p,zoom=1){
    const scale=Math.min(1.6,Math.max(.85,zoom))
    for(const {body,detail,shell,x,z} of groups){
      const r=Math.hypot(p.x-x,(p.y??1)-2,p.z-z)/scale
      body.visible=r<(low?65:96)+(body.visible?7:0)
      detail.visible=body.visible&&r<(low?25:44)+(detail.visible?4:0)
      shell.visible=!body.visible&&r<(low?260:385)
    }
  }
}
