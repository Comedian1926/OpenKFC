// Yingzao Fashi, juan 15. The module fits the existing game bays.
// The bedding closes the joints. Stone edging covers the exposed outer course.
export function hallPaving(m,w,d){
  const pitch=.408,r=.202,y=.24,edge=0xbcb3a2
  const nx=Math.floor(w/(2*pitch)-.5),nz=Math.floor(d/(2*pitch)-.5)
  const u=(2*nx+1)*pitch,v=(2*nz+1)*pitch
  const a=(w+.515-u)/2,b=(d+.515-v)/2
  m.box(0,.199,0,u,.066,v,0x6b6560,'stone')
  for(const s of [-1,1]){
    m.box(s*(u+a)/2,.203,0,a,.074,v,edge,'stone')
    m.box(0,.203,s*(v+b)/2,w+.515,.074,b,edge,'stone')
  }
  const shades=[0xb9aca0,0xb7afa6,0xb1a99d,0xb3ada7,0xb9b3ab]
  // Change the crop between bricks so the lime wash does not repeat at every joint.
  let seed=w*73+d
  function sample(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  for(let j=-nz;j<=nz;j++)for(let i=-nx;i<=nx;i++){
    const x=pitch*i,z=pitch*j,s=sample()*.63,t=sample()*.63
    const colour=shades[Math.floor(sample()*shades.length)]
    m.quad('stone',colour,[x-r,y,z+r],[x+r,y,z+r],[x+r,y,z-r],[x-r,y,z-r],[s,t,s+.36,t+.36])
  }
}
