// Palace Museum, Wanhesong (231964). Use measured proportions only.
// Local X runs from the tail to the forehead. Hardware, pads, string
// spacing and intermediate curves are reconstructions for this room.
const outline=[[-.643,.0745],[-.57,.075],[-.531,.064],[-.474,.062],[-.413,.075],
  [.106,.09],[.169,.081],[.252,.082],[.313,.102],[.556,.099],[.643,.095]]
const lacquer=0x412b25,rim=0x251d1d,wood=0x8e4e32
const marks=[1/8,1/6,1/5,1/4,1/3,2/5,1/2,3/5,2/3,3/4,4/5,5/6,7/8]

export function dengQin(m,h,z){
  const base=h+.014
  const point=([x,r],t)=>[x,base+.059-.014*t*t,z+r*t]
  const bottom=(a,t)=>[a[0],base,z+a[1]*t]
  for(const x of [-.52,.512])m.box(x,h+.007,z,.077,.014,.183,0x947456,'loom')
  for(let i=1;i<outline.length;i++){
    const a=outline[i-1],b=outline[i]
    for(let j=-4;j<4;j++){
      const u=j/4,v=u+.25
      m.quad('wood',lacquer,point(a,v),point(b,v),point(b,u),point(a,u))
    }
    m.quad('wood',rim,bottom(a,-1),bottom(b,-1),bottom(b,1),bottom(a,1))
    for(const s of [-1,1]){
      const [l,r]=s===1?[a,b]:[b,a]
      m.quad('wood',rim,bottom(l,s),bottom(r,s),point(r,s),point(l,s))
    }
  }
  for(const s of [-1,1]){
    const end=s<0?outline[0]:outline.at(-1)
    for(let j=-4;j<4;j++){
      const l=j*s/4,r=l+s/4
      m.quad('wood',rim,bottom(end,l),point(end,l),point(end,r),bottom(end,r))
    }
  }
  const bridge=.557,tail=bridge-1.171
  for(const x of [tail,bridge])m.box(x,base+.064,z,.019,.027,x===bridge?.17:.127,wood)
  for(let i=-3;i<=3;i++){
    const a=[tail,base+.079,z+i*.012],b=[bridge,base+.079,z+i*.018]
    const gauge=.0034-.00018*i
    m.beam(a,b,gauge,gauge,0xf9e7b9,'fibrePaper',true)
    m.beam(b,[.602,base+.053,b[2]],gauge,gauge,0xdcc898,'fibrePaper',true)
    m.box(.604,base+.056,b[2],.013,.009,.01,0xae8653)
  }
  for(const f of marks){
    const radius=f===.5?.008:.0055
    m.lathe(bridge-f*1.171,base+.045,z+.062,[[radius,0],[radius,.01],[0,.011]],0xf4e8c2,'stone',10)
  }
}
