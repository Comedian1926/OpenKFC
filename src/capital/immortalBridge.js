// 《东京梦华录》卷七 · 三月一日开金明池琼林苑
// Three rises within the game's existing crossing. The short outer spans,
// timber sections and spacing of the piles are design decisions.
export const crown=2.419
export function immortalHeight(t){
  const a=Math.abs(t)
  if(a<=6)return 1.02+(crown-1.02)*(.5+.5*Math.cos(Math.PI*a/6))
  if(a<7.75)return 1.02+.30*(.5-.5*Math.cos(Math.PI*(a-6)/1.75))
  if(a>=12)return 0
  return 1.32*(.5+.5*Math.cos(Math.PI*(a-7.75)/4.25))
}

const red=0xa73822,umber=0x62301c,brass=0xc59850
export function lakeBents(m,width){
  // Four transverse bents carry three spans. Braces meet the underside
  // of each span without extending into the walkway.
  for(const t of [-12,-6,6,12]){
    const h=immortalHeight(t)
    m.box(0,h-.554,t,width+.35,.315,.47,red)
    for(const a of [-2.47,-1.25,0,1.25,2.47]){
      m.box(a,(h-.71-2.62)/2,t,.294,h+1.91,.294,umber)
      m.box(a,h-.79,t,.419,.17,.419,red)
      for(const sign of [-1,1]){
        const b=t+sign*1.66
        if(Math.abs(b)<12)m.beam([a,h-1.55,t],[a,immortalHeight(b)-.434,b],.171,.184,red,'wood',true)
      }
    }
  }
}

// Paired throwing bowls on low stands. Keep the coins on the flat bottoms.
export function bridgeBowls(m,obstacle,x,z){
  for(const s of [-1,1]){
    const a=s*2.046,h=crown+.461
    for(const i of [-1,1])for(const j of [-1,1]){
      m.box(a+i*.283,crown+.217,j*.419,.087,.421,.086,umber)
    }
    m.box(a,h-.036,0,.732,.072,1.04,red)
    m.box(a,h+.012,0,.682,.024,.987,umber)
    const profile=[[.167,0],[.169,.036],[.208,.041],[.291,.192],[.305,.198],[.305,.226],
      [.278,.226],[.276,.201],[.193,.061],[0,.061]]
    m.lathe(a,h+.024,0,profile,s<0?0xa05a35:0x735040,'stone',24)
    for(let i=0;i<6;i++){
      const u=a+.128*Math.cos(i*2.4)*Math.sqrt(i/5),v=.128*Math.sin(i*2.4)*Math.sqrt(i/5)
      const y=h+.085
      m.lathe(u,y,v,[[.029,0],[.029,.006],[0,.006]],i%2?brass:0x86916a,'wood',12)
      m.box(u,y+.0065,v,.012,.001,.012,0x492913)
    }
    obstacle(x+a,z,.732,1.04,h+.25)
  }
}
