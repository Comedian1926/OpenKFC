// Keep the public trades and survey rectangles in bridgeMarket. The reuse
// survey can import this register without pulling in Three or the mesh writers.
export const northQuayPrototypes=Object.freeze({
  'rainbow-north-70':'market/skidShed',
  'rainbow-north-104':'market/hopperStore'
})

// Local +Z faces the towpath. Each roof is also a separate travel surface.
// hw follows the ridge, including on the quarter-turned cart passage.
export function northQuayPlan(lot){
  const prototype=northQuayPrototypes[lot.id]
  if(!prototype)return
  const {w,d,eave,rise}=lot,a=w/2-.16,b=d/2-.16
  if(prototype==='market/skidShed'){
    const lane=2.38
    const spine={x:0,z:0,hw:b+.98,hd:lane+.7,eave:eave+1.23,rise,side:true,
      gable:'loft',lined:true,local:true,hip:0,wing:0,tint:0x686b66}
    const wings=[-1,1].map(s=>({
      x:s*(a+lane+.4)/2,z:-s*1.12,hw:(a-lane+1.02)/2,hd:2.96,
      eave:eave-.16,rise:.94,hip:.32,wing:.19,tint:0x80796c
    }))
    return {prototype,a,b,lane,spine,wings,roofs:[spine,...wings]}
  }
  const door=a/5,wall=b-3.48
  const bin={x:0,z:(wall-b)/2,hw:a+.99,hd:(wall+b)/2+.94,eave:eave+1.18,
    rise,local:true,hip:.58,wing:.21,tint:0x686d6c}
  const porch={x:0,z:(wall+b+.98)/2,hw:a+.74,hd:(b-wall+.96)/2,eave,
    rise:1.02,hip:.24,wing:.22,tint:0x81796b}
  return {prototype,a,b,door,wall,bin,porch,roofs:[bin,porch]}
}
