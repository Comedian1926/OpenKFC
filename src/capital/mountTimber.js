// Install a Blender fitting in the active facade frame, in metres.
// The compact table stores mm and per-corner UVs. A reflection reverses
// corner order together with its texture coordinates.
export function mountTimber(m,kit,x,y,z,sx=1,sy=1,sz=1,layer='wood'){
  const mirror=sx*sy*sz<0
  for(const [color,xyz,loops] of kit){
    const points=[]
    for(let j=0;j<xyz.length;j+=3)
      points.push([x+xyz[j]*sx*.001,y+xyz[j+1]*sy*.001,z+xyz[j+2]*sz*.001])
    for(let j=0;j<loops.length;j+=9){
      const a=j,b=mirror?j+6:j+3,c=mirror?j+3:j+6
      const tip=points[loops[c]]
      m.quad(layer,color,points[loops[a]],points[loops[b]],tip,tip,[
        loops[a+1]*.001,loops[a+2]*.001,loops[b+1]*.001,loops[b+2]*.001,
        loops[c+1]*.001,loops[c+2]*.001,0,0])
    }
  }
}
