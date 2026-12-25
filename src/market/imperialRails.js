// Meng Yuanlao describes two vermilion rows. The trestles, collars,
// breaks at the lane mouths and compact dimensions are design choices.
const spans=[[-67.1,-63.1,3],[-60.75,-59.51,2],[-58.26,-54.97,3]]
// The paving and the trestles share the same six runs and lane openings.
export const imperialRailRuns=[-1,1].flatMap(s=>spans.map(([a,b,n])=>({
  x:s*3.14,a,b,n,foot:.689
})))

export function imperialRails(m,obstacle){
  const red=0x9c3726,shade=0x77291d,iron=0x493b31,wear=0xa86540
  for(const {x,a,b,n,foot} of imperialRailRuns){
    const z=(a+b)/2,d=b-a
    obstacle(x,z,.69,d,1.05)
    m.box(x,.753,z,.115,.146,d,red)
    m.box(x,.832,z,.093,.017,d-.024,wear)
    m.box(x,.354,z,.076,.078,d-.15,shade)
    for(let i=0;i<n;i++){
      const u=a+.185+i*(d-.37)/(n-1)
      m.box(x,.056,u,foot,.112,.17,shade)
      for(const t of [-1,1]){
        const v=u+t*.045
        m.beam([x+t*.268,.095,v],[x-t*.121,1.014,v],.084,.084,red)
        m.box(x+t*.255,.112,v,.106,.054,.094,iron)
        m.box(x+t*.12,1.021,v,.093,.038,.092,wear)
      }
      m.box(x,.722,u,.151,.07,.223,iron)
    }
    for(const t of [-1,1])m.box(x,.754,z+t*(d/2-.032),.127,.163,.06,iron)
  }
}
