// Clear openings in metres, measured from the centre of the shop looking
// from the counter towards the street. These are local X intervals, never
// world E/W. Keep the loading side clear of stair rails and work benches.
const doors={
  ink:[2.58,4.155],locust:[-4.319,-2.625],pine:[-4.522,-2.753],
  'south-silk':[-4.388,-2.73],'south-stage':[2.659,4.331],
  'south-inn':[-4.368,-2.684],'south-noodles':[2.66,4.29],
  'south-feast':[-1.565,.267],'south-wine':[-.975,.949],
  'south-herbs':[-1.08,.733],'south-cake':[-.833,1.101],
  books:[1.58,3.54],tea:[2.45,4.21],silk:[-4.21,-2.45],broth:[-.48,1.12],
  brew:[-4,-2.53],fruit:[-3.96,-2.55],gallery:[-4,-2.56],mounting:[-3.83,-1.99],
  reedYard:[5.06,6.83],kilnYard:[-3.53,-1.61],
  bread:[-4.36,-2.57],kettle:[-3.44,-1.65],teaLoft:[2.98,4.39],
  teaWindow:[2.08,3.72],porcelain:[-4.41,-2.68],wicker:[-3.91,-2.05],loomShop:[-4.28,-2.61],
  boatmen:[-3.94,-2.39],fishTraps:[2.58,3.98],clayDepot:[2.52,4.26],
  clothDepot:[-3.97,-2.38],sieves:[2.63,4.37],hampers:[2.65,4.31],
  winePort:[-4.39,-2.63],reedMats:[2.55,4.29],porterInn:[-4.3,-2.6],
  poles:[-4.2,-2.53],creels:[2.54,3.98],ricePort:[-3.98,-2.56],teaDepot:[-4.31,-2.54],
  soupHouse:[-5.25,-3.14],flourMill:[-6.04,-3.72],roadOven:[3.45,5.61],
  orchard:[-5.67,-3.44],moonTea:[-5.31,-3.24],bridgeTea:[3.71,5.9]
}
export function rearOpening(shop){
  return doors[shop]
}

export function shopDaylight(field,p,shop){
  const c=Math.round(Math.cos(p.yaw)),s=Math.round(Math.sin(p.yaw))
  const {shift,span}=p.design,back=rearOpening(shop)
  field.opening(p.x+c*shift,p.z-s*shift,c,s,span*.272,-p.w/2-shift,p.w/2-shift)
  if(!back)return
  const u=(back[0]+back[1])/2
  field.opening(p.x+c*u-s*p.d,p.z-s*u-c*p.d,-c,-s,back[1]-back[0],u-p.w/2,u+p.w/2)
}

// Special shop shells use a hand-built counter instead of a generated
// facade. Describe their doorways in the same coordinates as other plots.
export function historicShop(x,z,shop,half,levels){
  const pine=shop==='pine',s=pine?0:-Math.sign(x)
  const d=pine?11:9,w=pine?11:10
  return {x:x+s*d/2,z:pine?z+d/2:z,w,d,f:levels,yaw:s*Math.PI/2,
    id:pine?'pine-tea':'south-'+(s>0?'west':'east')+'-'+z,
    ward:pine?'州桥西街':'南门大街',design:{shift:0,span:half/.136}}
}

// One reveal through the inner lining and the outer elevation. The central
// lintel remains above eye height, with a continuous stone landing below.
export function shopBack(plot,door,m,block,loft){
  const reveal=loft?.39:1.33,inside=reveal-.1
  const [lo,hi]=door,mid=(lo+hi)/2,width=hi-lo,{w,d}=plot
  const oak=0x683824,elm=0x975836,stone=0x928579
  for(const [a,b] of [[-w/2,lo],[hi,w/2]]){
    const u=(a+b)/2,l=b-a
    if(block){
      block(u,-d+reveal/2,l,reveal,3.85)
      continue
    }
    m.box(u,1.76,-d+inside,l,3.52,.19,0xcbb393,'lime')
    m.box(u,.617,-d+inside+.149,l,.749,.118,oak)
    m.box(u,1.94,-d+.09,l,3.82,.18,0xd4bc94,'lime')
    m.box(u,.422,-d,l,.47,.19,stone,'stone')
    m.box(u,.71,-d,l,.12,.24,oak)
    const count=Math.ceil(l/3.6)
    for(let i=0;i<=count;i++){
      const x=a+.091+(l-.182)*i/count
      m.box(x,1.98,-d,.182,3.58,.22,oak)
      m.box(x,.407,-d,.205,.33,.26,stone,'stone')
    }
    for(let i=0;i<count;i++){
      const x=a+(i+.5)*l/count,span=l/count-.59
      if(span<1)continue
      m.box(x,1.98,-d-.04,span,1.54,.12,elm)
      m.box(x,1.98,-d-.104,span-.18,1.32,.027,0xd2b588,'paper')
      for(let j=-3;j<=3;j++)m.box(x+j*(span-.15)/8,1.98,-d-.132,.043,1.36,.042,oak)
      for(const y of [1.49,2.47])m.box(x,y,-d-.139,span,.066,.061,oak)
    }
  }
  if(block){
    block(mid,-d+reveal/2,width,reveal,3.85,2.69)
    block(mid,-d-.57,width+.58,.52,.126)
    return
  }
  m.box(mid,3.255,-d+reveal/2-.058,width,1.13,reveal+.15,oak)
  m.box(mid,.063,-d-.57,width+.58,.126,.52,stone,'stone')
  m.box(mid,.245,-d+reveal/2-.185,width,.026,reveal+.23,elm)
  for(const x of [lo-.084,hi+.084])m.box(x,1.47,-d+reveal/2-.035,.168,2.48,reveal+.22,oak)
  m.box(0,3.47,-d-.126,w+.53,.37,.23,oak)
  m.box(mid,2.83,-d-.193,width+.79,.25,.23,elm)
  for(const x of [lo,hi])m.beam([x,2.67,-d-.13],[x,3.41,-d-.76],.124,.14,oak)
}
