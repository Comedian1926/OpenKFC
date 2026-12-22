import {Group} from 'three'
import {bake,place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {datum} from './relief.js'
import {facing,yawOf} from './bearing.js'
import {lakeHamletCourts,hamletBridge} from './lakeHamletPlan.js'
import {lakeHamletKit} from './lakeHamletKits.js'

const oak=0x503125,elm=0x896044,reed=0xa5804e
function crossing(art,body,detail,far,solid){
  const m=meshWriter(art),n=meshWriter(art),f=meshWriter(art)
  const {x,z,width,span}=hamletBridge,y=datum(x,z)
  const a=width/2,b=span/2
  for(const out of [m,f]){
    out.box(0,-.045,0,width,.27,span,elm)
    for(const side of [-1,1]){
      const u=side*(a-.13)
      for(const h of [.36,1.07])out.box(u,h,0,.13,.15,span,oak)
      for(let v=-b;v<=b;v+=b/2)out.box(u,.49,v,.2,1.42,.2,oak)
      out.box(0,-1.04,side*(b-.66),width+.32,1.97,1.29,0x948572,out===f?'wood':'stone')
    }
  }
  for(let j=0;j<36;j++)n.box(0,.097,(j-17.5)*span/36,width,.027,span/36-.019,j%3?elm:0x805335)
  for(const s of [-1,1]){
    for(const u of [-1.8,0,1.8]){
      m.box(u,-1.11,s*2.39,.34,2,.34,oak)
      m.beam([u,-1.12,s*2.39],[u,-.28,s*1.49],.21,.23,elm)
    }
    m.box(0,-.32,s*2.39,width+.24,.31,.46,oak)
    m.box(s*1.42,-.23,0,.24,.31,span,oak)
    const u=x+s*(a-.13)
    solid.push({x:u,z,w:.11,d:b+.1,h:1.2,min:0,shift:y-datum(u,z)})
  }
  // Ground inside the original moat is water. Keep the entire deck as a
  // permanent supporting contact, including the overrun at each bank.
  solid.push({x,z,w:a,d:b,h:.11,min:-.18})
  for(const [group,out] of [[body,m],[detail,n],[far,f]])place(group,out.finish('濠头板桥'),x,y,z)
}

function fences(art,walls,body,fine,far,solid){
  const m=meshWriter(art),n=meshWriter(art),f=meshWriter(art)
  const posts=new Set()
  for(const [x,z,a,b] of walls){
    const length=Math.hypot(a-x,b-z),count=Math.ceil(length/2.48)
    let last
    for(let i=0;i<=count;i++){
      const u=x+(a-x)*i/count,v=z+(b-z)*i/count,y=datum(u,v),key=u+'/'+v
      if(!posts.has(key)){
        m.box(u,y+.54,v,.13,1.42,.13,oak)
        posts.add(key)
      }
      if(last){
        const [p,h,q]=last
        m.beam([p,h+.59,q],[u,y+.59,v],.082,.81,reed,'reed')
        m.beam([p,h+1,q],[u,y+1,v],.13,.12,elm)
        n.beam([p,h+.22,q],[u,y+.22,v],.12,.093,oak)
        n.beam([p,h+.31,q],[u,y+.92,v],.108,.068,elm)
      }
      last=[u,y,v]
    }
    f.beam([x,datum(x,z)+.58,z],[a,datum(a,b)+.58,b],.16,1,elm)
    solid.push({x:(x+a)/2,z:(z+b)/2,w:Math.abs(a-x)/2+.07,d:Math.abs(b-z)/2+.07,h:1.18,min:0})
  }
  body.add(m.finish('编篱'))
  fine.add(n.finish('篱撑'))
  far.add(f.finish('田篱'))
}

// Independent of the seeded ward pages. Match the fixed courts' culling
// signature and collision convention (local roof profile, world half sizes).
export function lakeHamlet(scene,art,low,solid){
  const kits=new Map()
  const groups=lakeHamletCourts.map(({id,name,lots,walls})=>{
    const body=new Group(),detail=new Group(),far=new Group(),lamps=[]
    for(const lot of lots){
      const {x,z,use}=lot,y=datum(x,z),[c,s]=facing(lot)
      if(!kits.has(use))kits.set(use,lakeHamletKit(art,lot))
      const kit=kits.get(use)
      for(const [group,part] of [[body,kit.body],[detail,kit.detail],[far,kit.shell]]){
        place(group,part.clone(),x,y,z,yawOf(lot))
        for(const [u,h,v,r] of part.userData.lamps??[])lamps.push([x+c*u+s*v,y+h,z-s*u+c*v,r])
      }
      for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
        const a=x+c*u+s*v,b=z-s*u+c*v
        solid.push({x:a,z:b,w:(s?d:w)/2,d:(s?w:d)/2,h,min,shift:y-datum(a,b),
          roof:roof&&{...roof,side:!!s}})
      }
    }
    fences(art,walls,body,detail,far,solid)
    const bridge=id==='lake-hamlet/head'
    if(bridge)crossing(art,body,detail,far,solid)
    const main=bake(body,5120),fine=bake(detail,5120),shell=bake(far,5120)
    main.name=name
    main.userData={id,lots:lots.map(l=>l.id),lamps}
    fine.name=name+'·近景'
    shell.name=name+'·远景'
    for(const mesh of fine.children){mesh.layers.set(1);mesh.castShadow=false}
    for(const mesh of shell.children)mesh.castShadow=false
    scene.add(main,fine,shell)
    const x=lots.reduce((a,l)=>a+l.x,0)/lots.length,z=lots.reduce((a,l)=>a+l.z,0)/lots.length
    const radius=Math.max(...lots.map(l=>Math.hypot(l.x-x,l.z-z)+Math.max(l.w,l.d)/2+2),
      bridge?Math.hypot(x-hamletBridge.x,z-hamletBridge.z)+hamletBridge.span/2:0)
    main.visible=fine.visible=shell.visible=false
    return {main,fine,shell,x,z,radius}
  })
  return (p,zoom=1)=>{
    const scale=Math.max(.85,Math.min(zoom,2))
    for(const {main,fine,shell,x,z,radius} of groups){
      const d=Math.hypot(p.x-x,p.z-z,(p.y??0)-3)-radius
      main.visible=d<(low?65:96)*scale+(main.visible?8:0)
      fine.visible=main.visible&&d<(low?28:45)*scale+(fine.visible?6:0)
      shell.visible=!main.visible&&d<(low?420:640)*scale+Math.max(0,(p.y??0)-30)
    }
  }
}
