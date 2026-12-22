import {extents} from '../capital/bearing.js'

// Openings only raise alpha in the ground band. Roof heights and the
// three directional lamp bands can therefore be painted independently.
// One packed list of JS numbers per page keeps double precision without
// retaining two objects per opening. Keep a single owner at page seams.
export function fixedRegions(){
  const pages=new Map()
  const page=x=>Math.floor(x/64)
  let margin=0

  // Local +Z points out. Centre the lobe half a reach inside the door.
  function opening(x,z,c,s,width,left,right,reach=4.5){
    const [rx,rz]=extents(width/2+1.55,reach/2,[c,s])
    const u=x-s*reach/2,v=z-c*reach/2,key=page(u)*1024+page(v)
    let list=pages.get(key)
    if(!list)pages.set(key,list=[])
    list.push(u,v,rx,rz,c,s,width/2,left,right,reach)
    margin=Math.max(margin,rx,rz)
  }

  function paint(data,n,x0,z0,{left,top,right,bottom}){
    const i1=page(x0+right/2+margin),j1=page(z0+bottom/2+margin)
    for(let i=page(x0+left/2-margin);i<=i1;i++)for(let j=page(z0+top/2-margin);j<=j1;j++){
      const list=pages.get(i*1024+j)
      if(!list)continue
      for(let p=0;p<list.length;p+=10){
        const u=list[p]-x0,v=list[p+1]-z0,rx=list[p+2],rz=list[p+3]
        const l=Math.max(left,Math.floor(2*(u-rx))),r=Math.min(right,Math.ceil(2*(u+rx)))
        const a=Math.max(top,Math.floor(2*(v-rz))),b=Math.min(bottom,Math.ceil(2*(v+rz)))
        if(l>=r||a>=b)continue
        const c=list[p+4],s=list[p+5],halfWidth=list[p+6],lo=list[p+7],hi=list[p+8],reach=list[p+9]
        for(let m=a;m<b;m++)for(let t=l;t<r;t++){
          const dx=t*.5+.25-u,dz=m*.5+.25-v
          const across=dx*c-dz*s,depth=reach/2-dx*s-dz*c
          if(across<lo||across>hi||depth<0||depth>=reach)continue
          const lane=Math.max(0,1-Math.abs(across)/(halfWidth+depth*.34))
          const k=4*(m*n+t)+3
          data[k]=Math.max(data[k],Math.round(255*lane*(1-depth/reach)))
        }
      }
    }
  }
  return {opening,paint}
}
