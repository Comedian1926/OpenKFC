// Map only the original street lattice. Palace finishes and room
// lamps clone it, and some of those clones even keep the same name.
const enabled=new URLSearchParams(globalThis.location?.search).get('streetFinish')!=='0'
const papers=new WeakSet()

export function streetPaper(source){
  if(enabled)papers.add(source)
}

// meshWriter.box uses metres for V, but this canvas stacks four lighting
// variants of ONE sash. Address the second-lightest quarter once, with an
// eight-texel inset on the 2048-high atlas. Both materialColor and
// materialEmissive already read this UV, including on merged/proxy draws.
export function streetFinish(source,w,h,d,front,side){
  if(!papers.has(source)||source.userData.courtFinish)return
  // Thin notes, stacks of goods, and small fittings share the paper slot.
  const depth=Math.min(w,d),span=Math.max(w,d)
  if(depth<.055||depth>.16||span<1||h<.8)return
  const face=w>d?front:side
  // Four framed leaves per repeat. Keep the existing horizontal density
  // but end at a stile instead of cutting through a diamond.
  face[2]=Math.round(face[2]*4)/4
  face[1]=.25+8/2048
  face[3]=.5-8/2048
}
