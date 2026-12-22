// A closed, axis-aligned brick or timber room. Both shell and floor must
// survive baking as independent, unchanged draws in the current eye list.
// Opening rectangles include the entire reveal, ignoring bars and shutters.
const anchors=new WeakMap()
export function bindRoom(group,materials,interior,openings,halfTurn=false,side=0){
  const parts=materials.map(m=>group.children.filter(o=>o.material===m&&!o.userData.nearDetail))
  if(new Set(materials).size!==materials.length||parts.some(a=>a.length!==1))return
  const room={interior,openings,halfTurn,side,count:parts.length}
  const refs=[]
  for(const [i,[o]] of parts.entries()){
    o.userData.ownBatch=true
    const g=o.geometry,p=g.attributes.position,index=g.index
    const ref={room,bit:1<<i,p,index,pv:p.version,iv:index.version}
    anchors.set(g,ref)
    refs.push(ref)
  }
  return refs
}

export function roomAnchor(g){
  const a=anchors.get(g)
  if(a&&g.attributes.position===a.p&&g.index===a.index&&
     a.pv===a.p.version&&a.iv===a.index.version)return a
}

// Join only a closed loft and the shop directly below it. The connector
// has four inward faces on the upper draw. A missing draw disables the join.
export function connectShopStair(lower,upper){
  if(!lower||!upper)return
  const a=lower[0].room,b=upper[0].room
  const cut=a.openings.at(-1),[hole]=b.openings
  if(a.openings.length<2||b.openings.length!==1||cut[0]!=='y'||hole[0]!=='y'||
     cut[1]!==1||hole[1]!==-1||cut.slice(2).some((v,i)=>v!==hole[i+2]))return
  const refs=[...lower,...upper],interior=a.interior.slice()
  interior[3]=b.interior[3]
  const room={interior,openings:a.openings.slice(0,-1),side:a.side,halfTurn:a.halfTurn,count:refs.length,
    shaft:[...cut.slice(2),a.interior[3],b.interior[2]],upper:b.interior}
  refs.forEach((ref,i)=>{ref.joint={room,bit:1<<i}})
}

// A ray to a point outside a sealed room must exit through an aperture.
// For each rectangle, bound the whole target by the four side planes of
// its cone. Keep boxes touching a plane or straddling the interior.
export function roomView(){
  const cones=[]
  let x,y,z,x0,x1,y0,y1,z0,z1
  function prepare(room,origin,eye,guard){
    const [l,r,b,t,n,s]=room.interior
    x=eye.x;y=eye.y;z=eye.z
    x0=origin.x+l;x1=origin.x+r
    y0=origin.y+b;y1=origin.y+t
    z0=origin.z+n;z1=origin.z+s
    if(!(x>x0+guard&&x<x1-guard&&y>y0+guard&&y<y1-guard&&z>z0+guard&&z<z1-guard))return false
    if(room.shaft){
      const [left,right,back,front,low,high]=room.shaft
      const u=x-origin.x,v=z-origin.z,h=y-origin.y
      if(!(u>left+guard&&u<right-guard&&v>back+guard&&v<front-guard&&
           h>=low-guard&&h<=high+guard))return false
    }
    for(let i=0;i<room.openings.length;i++){
      const [axis,sign,lo,hi,low,high]=room.openings[i]
      const floor=axis==='y',alongX=axis==='x',u=alongX?z-origin.z:x-origin.x
      const d=floor?(sign>0?y1-y:y-y0):alongX?(sign>0?x1-x:x-x0):(sign>0?z1-z:z-z0)
      const q=cones[i]??={}
      q.floor=floor;q.alongX=alongX;q.sign=sign;q.depth=d
      q.left=(lo-u-.05)/d;q.right=(hi-u+.05)/d
      const offset=floor?origin.z-z:origin.y-y
      q.bottom=(low+offset-.05)/d;q.top=(high+offset+.05)/d
    }
    // Compute the cone at the actual lower doorway before expanding
    // the retained volume to include the upper floor overhang.
    if(room.upper){
      x0=Math.min(x0,origin.x+room.upper[0])
      x1=Math.max(x1,origin.x+room.upper[1])
      z0=Math.min(z0,origin.z+room.upper[4])
      z1=Math.max(z1,origin.z+room.upper[5])
    }
    cones.length=room.openings.length
    return true
  }
  function hidden({min:a,max:b}){
    if(a.x<=x1&&b.x>=x0&&a.y<=y1&&b.y>=y0&&a.z<=z1&&b.z>=z0)return false
    for(const q of cones){
      const {floor,alongX,sign,depth,left,right,bottom,top}=q
      const lower=floor?a.y-y:alongX?a.x-x:a.z-z,upper=floor?b.y-y:alongX?b.x-x:b.z-z
      const far=sign>0?upper:-lower
      if(far<depth)continue
      const near=Math.max(depth,sign>0?lower:-upper)
      if((alongX?b.z-z:b.x-x)<left*(left<0?far:near)||
         (alongX?a.z-z:a.x-x)>right*(right>0?far:near)||
         (floor?b.z-z:b.y-y)<bottom*(bottom<0?far:near)||(floor?a.z-z:a.y-y)>top*(top>0?far:near))continue
      return false
    }
    return true
  }
  // Water below a sealed floor must be seen through the single doorway.
  // Clip in the horizontal plane, retaining the union for multi-exit rooms
  // by leaving those polygons untouched.
  function clipWater(poly,level){
    if(cones.length!==1||cones[0].floor||level+.05>=y0||!poly.cut)return
    const {alongX,sign,depth,left,right,bottom,top}=cones[0]
    // a * lateral + b * outward + c >= 0, relative to the eye.
    function plane(a,b,c){
      const nx=alongX?sign*b:a,nz=alongX?a:sign*b
      poly.cut(nx,nz,c-nx*x-nz*z+.001)
    }
    plane(0,1,-depth)
    plane(1,-left,0)
    plane(-1,right,0)
    plane(0,-bottom,level+.05-y)
    plane(0,top,y-level+.05)
  }
  return {prepare,hidden,clipWater}
}
