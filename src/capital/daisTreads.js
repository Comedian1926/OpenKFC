// Thin stone dressings cover the coarse collision stair of both the packed
// and live hall. Alternate broken bonds and carry each seam over the nose.
export function daisTreads(m,steps){
  const tints=[0xb1a592,0xafa38e,0xbeb4a1,0xada391,0xb6ac99,0xb6aa98,0xaba18d]
  for(let i=0;i<steps;i++){
    const v=(steps-i)*.38,y=(i+1)*.18
    const cuts=i%2?[-4.37,-3.38,-1.71,.16,1.86,3.56,4.37]:[-4.37,-2.54,-.9,.92,2.62,4.37]
    for(let j=1;j<cuts.length;j++){
      const l=cuts[j-1]+.007,r=cuts[j]-.007
      const c=tints[(i*3+j*5)%tints.length]
      const h=y+.014+.003*Math.cos(2*j+i),u=.183*i+.31*j
      const f=v+.022,b=v-.38
      const face=(a,d,uv)=>m.quad('stone',c,[l,...a],[r,...a],[r,...d],[l,...d],
        [u,uv,u+(r-l)*.52,uv+.52*Math.hypot(d[0]-a[0],d[1]-a[1])])
      face([y-.18,f],[h-.019,f],.09*i)
      face([h-.019,f],[h,v+.003],.09*i+.09)
      face([h,v+.003],[h,b],.09*i+.104)
      // The recessed mortar remains above the original stone to avoid
      // exposing pale strips or coplanar triangles in a distant view.
      if(j>1){
        m.quad('stone',0x746958,[l-.014,y-.18,v+.005],[l,y-.18,v+.005],
          [l,y+.004,v+.005],[l-.014,y+.004,v+.005])
        m.quad('stone',0x887c69,[l-.014,y+.004,v+.005],[l,y+.004,v+.005],
          [l,y+.004,b],[l-.014,y+.004,b])
      }
    }
  }
}
