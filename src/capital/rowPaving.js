// Outer ends of the flagstones, in metres from the parcel frontage.
// The work bay gets its own footing. Only the open galleries need a
// platform all the way across the building. The other ends return to earth.
const edges={
  5:[
    [[-3.61,.18],[-3.29,.57],[-1.44,.938],[-1.06,.781],[.19,.233],[2.63,.108]],
    [[-2.92,.947],[-.238,1.01],[1.84,.881],[3.93,.978]],
    [[-3.51,.356],[-2.19,.855],[-1.11,1.01],[-.551,.969],[1.215,.746],[2.497,.21]],
    [[-3.132,.28],[-2.592,.586],[-.665,.956],[-.203,.574],[.522,.978],[3.12,.633],[3.949,.997]]
  ],
  14:[
    [[-2.937,.588],[-1.128,.957],[-.773,.679],[.336,.186],[2.559,.116]],
    [[-2.57,.944],[-.176,.992],[1.665,.884],[3.374,.958]],
    [[-2.777,.568],[-.427,.964],[.252,.635],[2.866,.734],[3.203,.612]],
    [[-2.91,.288],[-2.103,.946],[-.37,.991],[.274,.894],[1.632,.169]],
    [[-2.721,.964],[-1.479,.997],[-.61,.963],[-.075,.546],[1.544,.205],[2.825,.169]],
    [[-2.752,.26],[-1.998,.788],[-.692,.98],[.196,.935],[2.133,.911],[2.942,.711],[3.36,.951]]
  ],
  18:[
    [[-2.777,.433],[-1.517,.948],[-.693,.886],[.83,.184],[2.453,.583],[2.996,.471]],
    [[-2.357,.929],[-.19,1.005],[1.361,.879],[3.014,.937]],
    [[-2.735,.355],[-1.544,.833],[-.72,.972],[.611,.213],[2.158,.701],[2.764,.613]],
    [[-2.45,.35],[-1.426,.898],[-.18,.697],[.454,.994],[2.434,.828],[3.05,.988]]
  ],
  2:[
    [[-3.958,.552],[-1.516,.214],[.68,.121],[1.967,.526],[3.787,.997],[4.49,.561]],
    [[-3.277,.988],[-1.573,.949],[1.422,.909],[2.248,.944],[4.4,1.01]],
    [[-2.792,.104],[-.186,.193],[1.136,.379],[1.865,.994],[3.615,.928],[4.479,.981]],
    [[-3.337,.34],[-.235,.139],[1.631,.259],[2.43,.988],[3.755,.912],[4.48,.971]]
  ],
  15:[
    [[-3.139,.499],[-2.149,1.01],[-.917,.817],[.473,.312],[3.147,.157],[3.747,.569]],
    [[-2.962,1.01],[-.655,.973],[1.317,.89],[3.614,.96]],
    [[-2.947,.63],[-1.303,.949],[-.293,.644],[1.91,.177],[2.504,.107]],
    [[-2.895,.224],[-1.011,.93],[-.108,.43],[.561,.989],[2.96,.461],[3.628,.947]]
  ]
}

// Both the collision shell and the stone mesh use these extents. A
// recessed bay starts at the real wall. The gap outside it has no floor
// floating above the steps. The workroom stays level with the rear hall.
export function streetFooting(p,floor,emit){
  const {width,depth,type,style,inset,cut}=p
  const a=width/2,b=depth/2
  emit(0,-inset/2,width,depth-inset,floor,-.286,0x8d8172,'stone')
  if(inset)emit((cut+a)/2,b-inset/2,a-cut,inset,floor,-.286,0x8d8172,'stone')
  const tones=[0x75695a,0x817568,0x72685b,0x867966,0x786e63]
  let l=-a+.018,i=0
  function flag(r,lip,back){
    const w=r-l,d=lip+back
    if(w>.001&&d>.001){
      const color=tones[(i+style+type)%tones.length]
      const level=.09+[.003,.011,0,.008,.005][(i+type)%5]
      emit(l+w/2,b+lip-d/2,w,d,level,-.213,color,'flag')
      i++
    }
    l=r
  }
  for(const [r,lip] of edges[type][style]){
    if(inset&&l<cut){
      // Cut the apron back beside a deep door, leaving just the
      // doorstep and the blocks carrying a projecting pier or seat.
      const end=Math.min(r,cut)
      const reach=style===4?lip-.69:style===0&&l>=p.door+p.half?lip-.31:lip
      flag(end,reach,inset)
    }
    if(r>l)flag(r,lip,0)
  }
  if(inset&&l<cut)flag(cut,-inset+.18,inset)
}

export function flagstone(m,x,z,w,d,hi,lo,color,fine){
  if(!fine||w<.095||d<.115){
    m.box(x,(hi+lo)/2,z,w,hi-lo,d,color,'stone')
    return
  }
  // A short arris around a worn, slightly splayed nose. Leave the
  // narrow dark joint backed by stone rather than exposing the ground.
  const l=x-w/2+.006,r=x+w/2-.006,f=z+d/2,k=z-d/2
  const seam=Math.min(.043,w*.09,d*.14),chip=seam*(1.61+.5*Math.sin(23*x))
  const outline=[[l,k],[l,f-seam],[l+seam,f],[r-chip,f-.013],[r,f-chip],[r,k]]
  const ring=outline.map(([u,v])=>[u+(x-u)*.017,hi,v+(z-v)*.014])
  const rim=outline.map(([u,v])=>[u,hi-.019,v])
  for(let i=0;i<ring.length;i++){
    const j=(i+1)%ring.length,a=ring[i],b=ring[j],c=rim[i],e=rim[j]
    const uv=(u,v)=>[u*.61,v*.64]
    m.quad('stone',color,[x,hi,z],a,b,b,[...uv(x,z),...uv(a[0],a[2]),...uv(b[0],b[2]),0,0])
    m.quad('stone',color,c,e,b,a,[0,0,.71,.032],.95)
    m.quad('stone',color,[c[0],lo,c[2]],[e[0],lo,e[2]],e,c,[0,0,Math.hypot(e[0]-c[0],e[2]-c[2]),hi-lo],.78)
  }
  m.box(x,lo+.072,z-.016,w,.144,d-.032,0x4c443d,'stone')
}
