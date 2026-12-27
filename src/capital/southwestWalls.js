import {rng} from '../craft.js'

// A line of limewash is lost to rising damp at the foot and water running
// off displaced tiles at the top. Both sides keep a continuous plaster UV.
export function limewash(m,{w,h,x,z}){
  const top=h-.185,random=rng(Math.round((17*x+z)*1000))
  for(const side of [1,-1]){
    const span=w/2-.176
    const count=Math.ceil(span*12)
    const leak=span*(random()*1.57-.82)
    function edge(i){
      const u=span*(i*2/count-1)
      const damp=.41+.115*random()+.132*Math.max(0,Math.cos(3.14*u+z))
      const run=.048+.08*random()+.28*Math.exp(-((u-leak)**2)*31)
      return [.35,damp,top-run,top].map(y=>[side*u,y,side*.151])
    }
    let left=edge(0)
    for(let i=1;i<=count;i++){
      const right=edge(i)
      for(const [row,tone] of [[0,0x948165],[2,0x99876c]]){
        const p=[left[row],right[row],right[row+1],left[row+1]]
        m.quad('lime',tone,...p,p.flatMap(([a,b])=>[a/1.8,b/1.8]),.84+.14*random())
      }
      left=right
    }
  }
}

// The woody leader climbs out of one masonry joint and follows the eave.
// Only a few older walls have trained vines. Side shoots cluster around
// the forks and curl over the tile lip instead of filling a rectangular panel.
export function creeper(m,{w,h,x},side){
  const random=rng(Math.round(100*x)),a=side*(w/2-.24),y=h-.28
  const colors=[0x718045,0x486135,0x596d2e,0x829242,0x485834,0x8d9046]
  function leaf([u,v,z],angle,r){
    const c=Math.cos(angle),s=Math.sin(angle)
    const p=(t,k,bend)=>[u+r*(c*t-s*k),v+r*(s*t+c*k),z+r*bend]
    const tip=p(1,0,.11),base=p(0,0,0),mid=p(.48,0,.33)
    const tint=colors[Math.floor(random()*colors.length)]
    for(const d of [-1,1]){
      const edge=p(.41,d*.41,.08)
      const face=d>0?[base,mid,tip,edge]:[base,edge,tip,mid]
      m.quad('stone',tint,...face,[0,0,.16,.16],d>0?.89:1)
    }
  }
  function shoot(from,to,n,scale){
    let last=from
    for(let i=1;i<=n;i++){
      const t=i/n
      const p=from.map((a,j)=>a+(to[j]-a)*t+(random()-.5)*.046)
      m.beam(last,p,.012*scale,.016*scale,0x614730)
      for(let j=0;j<3;j++)leaf(p,2.1*j+i*1.32+random(),scale*(.062+.087*random()))
      last=p
    }
    return last
  }
  const root=[a,.31,.203]
  const bend=shoot(root,[a-side*.17,y*.74,.236],7,.97)
  const fork=shoot(bend,[a-side*.47,y,.267],6,1.13)
  shoot(bend,[a+side*.095,y+.15,.293],7,1.06)
  const end=shoot(fork,[a-side*Math.min(w-.54,1.39),y+.13,.297],10,1)
  shoot(fork,[fork[0]-side*.205,y-.44,.234],6,.86)
  shoot(end,[end[0]+side*.047,y-.23,.244],5,.78)
}
