import {meshWriter} from '../architecture/mesh.js'
import {place} from '../craft.js'
import {halls} from './courtPlan.js'

// Fit the existing audience hall's recessed panels. A short-range stone
// batch works with both the live assembly and the packed palace archive.
export function courtRelief(props,materials){
  const hall=halls.find(o=>o.type==='state')
  const {w,d,h,x,z}=hall
  const run=(w+3.5-9)/2,bays=Math.ceil(run/2.5),pitch=run/bays
  const m=meshWriter(materials),pale=0xb4a895,shade=0x847765,mid=0x9e907c
  const block=(a,b,c,u,v,t,color)=>m.box(a,b,c,u,v,t,color,'stone')
  for(const s of [-1,1]){
    const centre=s*(4.5+run/2)
    for(const [height,depth,size,color] of [
      [.235,.083,.063,mid],[.284,.067,.042,pale],
      [h-.388,.074,.043,shade],[h-.35,.088,.046,pale],[h-.155,.081,.052,mid]
    ])block(centre,height,depth,run,size,.052,color)
    for(let i=0;i<=bays;i++){
      if(i===0||i===bays)continue
      const a=s*(4.5+i*pitch)
      block(a,h*.5-.05,.05,.135,h-.62,.067,mid)
      for(const y of [.374,h-.48])block(a,y,.068,.219,.105,.075,pale)
    }
    for(let i=0;i<bays;i++){
      const a=s*(4.5+(i+.5)*pitch),b=h*.5-.07
      // Chamfered lozenges flank an eight-petal relief. All front faces
      // wind towards the courtyard, including on the west side.
      for(const side of [-1,1]){
        const u=a+side*.647
        for(let j=0;j<4;j++){
          const pt=(k,r,t)=>[u+Math.cos(k*Math.PI/2)*r,b+Math.sin(k*Math.PI/2)*r*1.56,t]
          m.quad('stone',j<2?pale:mid,pt(j,.199,.036),pt(j+1,.199,.036),pt(j+1,.147,.066),pt(j,.147,.066))
          m.quad('stone',j<2?shade:pale,pt(j,.147,.066),pt(j+1,.147,.066),pt(j+1,.119,.035),pt(j,.119,.035))
        }
      }
      const pt=(angle,r,t)=>[a+Math.cos(angle)*r,b+Math.sin(angle)*r,t]
      for(let j=0;j<8;j++){
        const t=j*Math.PI/4,r=j%2?.287:.345
        const tip=pt(t,r,.037),stem=pt(t,.042,.055),crest=pt(t,r*.53,.091)
        const flank=(sign,f,k)=>pt(t+sign*k,r*f,.036)
        const left=flank(1,.48,.38),right=flank(-1,.48,.38)
        const lobe=flank(1,.79,.225),opposite=flank(-1,.79,.225)
        m.quad('stone',mid,stem,right,crest,crest)
        m.quad('stone',pale,crest,right,opposite,tip)
        m.quad('stone',mid,crest,tip,lobe,left)
        m.quad('stone',pale,stem,crest,left,left)
      }
      block(a,b,.058,.091,.091,.057,pale)
    }
  }
  return place(props,m.finish('大庆殿·台基石刻'),x,0,z+(d+1.8)/2)
}
