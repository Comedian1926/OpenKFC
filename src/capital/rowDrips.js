// Covers for the small return roofs. Leave the walkable pan, its timber
// soffit and the distant silhouette in rowPitch. The seven bespoke houses
// have separate roof meshes with their own ends.
import {mouth,worn,tongue} from './dripData.js'
import {lowSurface,pans,spans} from './rowPitch.js'

// Continue the course UVs over the eave ends. The Blender UVs on the
// standalone objects are in metres. Here a repeat must span eight pans,
// otherwise these faces appear to belong to a different material.
function fitting(m,kit,vertex,texcoord,shade){
  for(const [color,xyz,loops] of kit){
    const points=[],uv=[]
    for(let j=0;j<xyz.length;j+=3){
      points.push(vertex(xyz[j],xyz[j+1],xyz[j+2]))
      uv.push(texcoord(xyz[j],xyz[j+1],xyz[j+2]))
    }
    for(let k=0;k<loops.length;k+=9){
      const a=loops[k],b=loops[k+3],c=loops[k+6]
      m.quad('tiles',color,points[a],points[b],points[c],points[c],[...uv[a],...uv[b],...uv[c],0,0],shade)
    }
  }
}

export function rowDrips(m,p){
  m.face(p.side,p.x,p.z)
  const n=pans(p),k=spans(p),width=p.w/n,half=p.d*.5
  // The first 48/59 cm are hidden under the high roof. The run starts
  // behind that shadow, resting on the actual facets of the lower pitch.
  const start=p.side?.32:.41
  const steps=Math.round((p.d-start)/.337)
  const seat=p.side?(x,z)=>lowSurface(p,p.x+z,p.z-x):(x,z)=>lowSurface(p,p.x+x,p.z+z)
  const phase=p.w*5.51+p.d*3.17
  const breakAt=Math.floor(n*(p.side?.66:.28))
  for(let i=0;i<n;i++){
    const centre=(i+.5)*width-p.w*.5
    const chip=i===breakAt||i===breakAt+1||i===n-4
    const kit=chip?worn:mouth
    const key=phase+i*1.17,scale=.976+.073*Math.sin(key*3.7)
    const color=(!chip&&i>n*.7&&i<n*.84)?0x928c7d:0x88867f
    const shade=(chip?.82:1)+.12*Math.cos(key*.47)+.037*Math.cos(key*4.3)
    const finish=p.d+kit[0][1][2]*.001*scale
    // Read the barrel section from the actual back edge of its Blender end.
    // Offset each height relative to the existing 13 mm deep pan flanks.
    // Continue the final facet beyond the boarded edge. The support
    // query deliberately clamps out there for feet overhanging the lip.
    function height(x,z){
      const y=seat(x,z)
      if(z<=half)return y
      return y+(z-half)*(y-seat(x,half-.035))/.035
    }
    function place(x,h,distance){
      const a=centre+x*width/240,z=distance-half
      return [a,height(a,z)+h*.001+Math.abs(x)*.013/60,z]
    }
    // On a return the lot ends 3 mm beyond the drainage pan. Trim the
    // bevel of the nose at the edge without moving the seat or the neck.
    const nose=z=>p.side&&z>0?.002-(58-z)*.00023:z*.001*scale
    const turn=.72+.08*Math.cos(key)
    fitting(m,kit,(x,h,z)=>place(x,h,p.d+nose(z)),
      (x,h,z)=>[(i+.5+x/216)/8,(turn-(z+153)/357+(z>0?h/860:0))/8],shade)
    if(i){
      const x=centre-width*.5
      fitting(m,tongue,(u,h,v)=>{
        const a=x+u*width/240,z=half+nose(v)
        return [a,height(a,z)+h*.001,z]
      },(u,h,v)=>[(i+u/240)/8,(.62-v/322+h/654)/8],shade)
    }
    // Each change of slope runs through a full cross-section. Intermediate
    // laps stagger along the flow, keeping both feet of the barrel buried.
    const joints=[start]
    for(let j=1;j<k;j++)joints.push(j*p.d/k)
    // Relief is only needed at the last overlap and one repair higher
    // up the side roof. The smaller joints live in the clay material.
    for(const j of p.side?[Math.floor(steps*.38),steps-1]:[steps-1]){
      const s=(j+.139*Math.sin(key)+.046*Math.sin(j*1.83+key*2.4))/steps
      const lap=start+s*(finish-start)
      if(joints.every(d=>Math.abs(d-lap)>.092))joints.push(lap)
    }
    joints.sort((a,b)=>a-b)
    joints.push(finish)
    const section=kit[0][1]
    const ring=(distance,v,lift)=>Array.from({length:5},(_,j)=>{
      const x=section[j*3],h=section[j*3+1]
      const pos=place(x,h+(j===0||j===4?0:lift),distance)
      return {pos,uv:[(i+.5+x/216)/8,(v+turn)/8]}
    })
    let prev=ring(start,steps,0)
    for(let j=1;j<4;j++){
      const c=prev[j+1].pos
      m.quad('tiles',color,prev[0].pos,prev[j].pos,c,c,[0,0,.063,.038],shade*.73)
    }
    for(let j=1;j<joints.length;j++){
      const d=joints[j]
      const v=steps*(finish-d)/(finish-start)
      const end=j===joints.length-1
      const smooth=end||Math.abs(d*k/p.d-Math.round(d*k/p.d))<1e-6
      const lip=ring(d-(smooth?0:.014),smooth?v:v+.048,smooth?0:5.1+1.42*Math.sin(j*.79+key))
      const value=shade*(.97+.082*Math.cos(key*2.39+j*3.63))
      m.tileStrip(color,lip,prev,0,4,value)
      if(smooth)prev=lip
      else{
        prev=ring(d,v,0)
        m.tileStrip(color,prev,lip,0,4,value*.68)
      }
    }
  }
  m.face(0)
}
