// Local +Z faces the lane. Keep the old centre step and clear route to
// (0,0). The short returns end before the stock, clear of the rear desks.
// Each run owns its infill, intersecting runs share the tallest upright.
export function storeFrame(l){
  const {use,w,d,h,rise,over}=l,a=w/2,b=d/2
  const pillars=new Map(),walls=[],roofs=[]
  function post(x,z,y){
    const key=x+','+z
    if(!pillars.has(key)||pillars.get(key).y<y)pillars.set(key,{x,z,y})
  }
  // O = open intercolumniation. D = original stepped entrance.
  function run(turn,at,axes,kinds,y=h){
    for(const [i,u] of axes.entries()){
      const x=turn?at:u,z=turn?u:at
      post(x,z,y)
      if(!i)continue
      const span=u-axes[i-1]
      walls.push({x:turn?x:x-span/2,z:turn?z-span/2:z,turn,span,y,kind:kinds[i-1]})
    }
  }
  const row=(z,...args)=>run(false,z,...args)
  const side=(x,...args)=>run(true,x,...args)
  // Structural axes, not drip edges. The lower roof tucks into the
  // joint under the taller hall. Never grow beyond the old tree reserve.
  function hall(left,right,back,front,turn,y=h,r=rise,frames=[]){
    const edge=(k,limit)=>k===limit?over:y===h?.17:.055
    const x0=left-edge(-left,a),x1=right+edge(right,a)
    const z0=back-edge(-back,b),z1=front+edge(front,b)
    const hw=(turn?z1-z0:x1-x0)/2,hd=(turn?x1-x0:z1-z0)/2
    roofs.push({left,right,back,front,turn,x:(x0+x1)/2,z:(z0+z1)/2,frames,
      profile:{hw,hd,eave:y,rise:r,hip:0,wing:0,cap:.179,tint:l.roof.tint}})
  }
  switch(use){
    case 'rack':{
      // Long weapons pass under the clear-span west lintel. The shield
      // hatch turns back into the short, much lower, east gable.
      const j=1.36,q=b-.46,k=3.02
      hall(-a,j,-b,b,false,h,rise,[-1.36])
      hall(j,a,-b,q,true,k,.82)
      row(b,[-a,j],'O')
      row(q,[j,a],'C',k)
      row(-b,[-a,-1.36,j],'WB')
      row(-b,[j,a],'B',k)
      side(-a,[-b,-.22,b],'RO')
      side(j,[-b,q,b],'OB')
      side(a,[-b,.28,q],'WR',k)
      break
    }
    case 'shaft':{
      // Two loading turns. Enter beside the arrow tubs, turn across the
      // apron, then pass the short return into the tall pole-setting bay.
      const j=1.09,q=1.37,k=2.96,p=3.32
      hall(-j,j,-b,b,true,h,rise,[q,-.48])
      hall(-a,-j,-b,q,false,k,.49)
      hall(j,a,-b,b,false,p,.37)
      row(-b,[-a,-j],'B',k)
      row(-b,[-j,j],'W')
      row(-b,[j,a],'W',p)
      row(b,[j,a],'R',p)
      row(q,[-a,-j],'O',k)
      side(-a,[-b,-.64,q],'BC',k)
      side(a,[-b,.81,b],'BR',p)
      side(-j,[-b,q],'O')
      side(j,[-b,.48,b],'OW')
      // The left jamb is set back. A flying lintel carries the gable
      // out to the old door line, leaving the return open under it.
      break
    }
    case 'arms':{
      // Project the guarded door between two recessed magazines. A pair
      // of second jambs carries the inner lintel at the back of the porch.
      const j=1.35,k=3.44,q=1.54
      hall(-j,j,-b,b,false)
      hall(-a,-j,-b,b,true,k,1.34,[.26])
      hall(j,a,-b,q,true,3.22,1.07)
      row(b,[-a,-j],'B',k)
      row(b,[-j,j],'D')
      row(q,[j,a],'W',3.22)
      row(.26,[-j,j],'O')
      row(-b,[-a,-j],'B',k)
      row(-b,[-j,j],'B')
      row(-b,[j,a],'B',3.22)
      side(-a,[-b,.26,b],'BW',k)
      side(a,[-b,-.33,q],'WB',3.22)
      side(-j,[-b,.26,b],'OW')
      side(j,[-b,.26,q,b],'ORB')
      break
    }
    case 'rig':{
      // A low open saddling bay on the left. A short rail keeps straps
      // clear of the transfer opening at the front of the other bay.
      const j=1.31,k=2.95
      hall(-j,a,-b,b,false,h,rise,[j])
      hall(-a,-j,-b,b,true,k,.82,[.22])
      row(-b,[-a,-j],'W',k)
      row(-b,[-j,j,a],'BB')
      row(b,[-a,-j],'O',k)
      row(b,[-j,j,a],'DR')
      side(-a,[-b,.22,b],'BO',k)
      side(-j,[-b,b],'O')
      side(a,[-b,b],'B')
      break
    }
    case 'water':{
      // A low full-width wash portico crosses the front of a higher
      // hall. The left counter is sheltered behind the outer colonnade.
      const j=1.25,q=1.44,k=2.94
      hall(-a,a,-b,q,true,h,rise,[-.73])
      hall(-a,a,q,b,false,k,.32,[-j,j])
      row(-b,[-a,-j,j,a],'BBW')
      row(q,[-a,-j,j,a],'COO')
      row(b,[-a,-j,j,a],'ODR',k)
      side(-a,[-b,q],'B')
      side(a,[-b,-.73,q],'WR')
      for(const x of [-a,a])side(x,[q,b],'O',k)
      break
    }
    case 'coat':{
      // Wide end gable and two unequal drying bays. Only the shield
      // screen returns to the inner pair of columns.
      const j=1.3,q=1.53
      hall(-a,a,-b,b,true,h,rise,[-.72,q])
      row(-b,[-a,-j,j,a],'WWB')
      row(q,[-a,-1.08],'W')
      row(b,[-j,j,a],'DO')
      side(-a,[-b,-.72,q],'BB')
      side(-1.08,[.14,q],'W')
      side(a,[-b,-.72,q,b],'BWO')
      break
    }
    default:return
  }
  return {pillars:[...pillars.values()],walls,roofs}
}
