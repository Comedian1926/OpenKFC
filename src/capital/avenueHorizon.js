// Special silhouettes within courtHorizon. Keep the real rows, material
// prefixes and palace court switches as the sole owners of the handoff.
import {brocadeHomesWalls} from './brocadeHomesPlan.js'

const oak=0x583723,elm=0x95603b,red=0x913d2c,lime=0xdac6a5,jade=0x335554
const both=[-1,1]

// Coordinates are in the original kit, including the signs of the rear
// and side openings. Reverse the winding on the opposite elevation.
function frame(t,draw){
  return (quad,paint)=>{
    const c=Math.cos(t.yaw),s=Math.sin(t.yaw)
    const p=(u,h,v)=>[t.x+c*u+s*v,t.y+h,t.z-s*u+c*v]
    function panel(end,v,a,b,lo,hi,color,sign=Math.sign(v)){
      if(hi<=lo||b<=a)return
      if(end?sign>0:sign<0)[a,b]=[b,a]
      const at=(u,h)=>end?p(v,h,u):p(u,h,v)
      paint.setHex(color)
      quad(at(a,lo),at(b,lo),at(b,hi),at(a,hi))
    }
    function slab(a,b,back,front,h,color,lip=h){
      paint.setHex(color)
      quad(p(a,lip,front),p(b,lip,front),p(b,h,back),p(a,h,back))
    }
    draw(panel,slab)
  }
}

// A single address can have three offset gables. A rectangular body per
// pitch would put walls through the pole bench and the open loading bay.
function stores(t){
  for(const r of t.roofs)if(r.f.turn)r.yaw=t.yaw+Math.PI/2
  const {walls,pillars}=t.lot.joinery
  return frame(t,(panel,slab)=>{
    const {w,d}=t.lot
    slab(-w/2,w/2,-d/2,d/2,.14,0x978e7e)
    for(const {x,z,turn,span,y,kind} of walls){
      const u=turn?z:x,v=turn?x:z
      const top=kind==='R'?1.13:kind==='C'?.92:y-.34
      panel(turn,v,u-span/2,u+span/2,y-.34,y,oak)
      if(kind!=='D'&&kind!=='O')panel(turn,v,u-span/2,u+span/2,0,top,lime)
    }
    for(const {x,z,y} of pillars)panel(false,z+Math.sign(z)*.11,x-.11,x+.11,0,y-.34,oak)
  })
}

function frontage(t){
  const l=t.lot,{w,d,h,deck}=l,a=w/2,b=d/2
  const tea=t.group.id==='tow-exchange',wine=t.group.id==='wine-avenue'
  return frame(t,(panel,slab)=>{
    for(const k of both){
      const side=k*a,z=k*b,top=deck[1]??h
      function wall(end,v,r,opening){
        if(!opening)panel(end,v,-r,r,0,top,lime)
        else{
          panel(end,v,-r,-opening,0,top,lime)
          panel(end,v,opening,r,0,top,lime)
          panel(end,v,-opening,opening,Math.min(3,top-.42),top,oak)
        }
      }
      wall(true,side,b,wine?1.08:l.corner&&k===l.hand?1.38:0)
      if(wine){
        const row=k>0?l.front:l.rear
        for(const [i,u] of l.posts.entries()){
          panel(false,z+k*.13,u-.13,u+.13,0,h-.49,oak)
          if(i<row.length&&!'OD'.includes(row[i]))
            panel(false,z,u+.13,l.posts[i+1]-.13,0,row[i]==='C'?1.07:top-.49,lime)
        }
      }else wall(false,z,a,tea&&k>0?1.5*l.pitch:k>0||!l.corner&&l.through?l.pitch/2:0)
      panel(false,z+k*.12,-a,a,h-.49,h,jade)
      for(let i=1;i<deck.length;i++){
        const y=deck[i],head=(deck[i+1]??h)-.49
        panel(false,z+k*.2,-a,a,y-.39,y,jade)
        panel(true,side+k*.18,-b,b,y-.39,y,red)
        const screened=wine&&['actor','inn','red'].includes(l.use)
        if(!l.link&&(!(tea||wine)||k<0||screened)){
          const opening=l.balcony&&i===deck.length-1||screened&&k>0?l.pitch/2:0
          if(opening){
            panel(false,z,-a,-opening,y,head,lime)
            panel(false,z,opening,a,y,head,lime)
          }else panel(false,z,-a,a,y,head,lime)
        }else if(l.link===k){
          panel(false,z,-a,-l.pitch/2,y,y+1,red)
          panel(false,z,l.pitch/2,a,y,y+1,red)
        }else panel(false,z,-a,a,y,y+1,red)
        panel(true,side,-b,b,y,wine||tea&&i===2?y+1:head,wine?elm:lime)
      }
      if(tea)for(let i=0;i<=5;i++){
        const u=i*l.pitch-a
        panel(false,z+k*.1,u-.16,u+.16,0,h,red)
      }
      if(l.work==='gate'){
        const u=k*(l.pitch/2+.19)
        panel(false,b+1.52,u-.115,u+.115,0,3.09,red)
      }
    }
    if(l.work==='gate')panel(false,b+1.52,-l.pitch/2-.39,l.pitch/2+.39,2.72,3.09,jade)
    if(l.work==='terrace')slab(-a+.19,a-.19,-b-2.25,-b-.25,.12,elm)
    if(l.use==='wain'){
      slab(-a-.36,a+.36,b,b+1.95,4.017,0x6e7168,3.437)
      for(const u of l.posts)panel(false,b+1.64,u-.105,u+.105,0,3.22,elm)
    }
    if(l.link||l.balcony){
      const y=deck.at(-1),inn=l.frame==='inn'
      const half=l.link?1.34:inn?a:l.grid.at(-2)
      const edge=l.link?6.5:b+(inn?1.69:1.71)
      for(const k of inn?both:[l.link??1]){
        slab(-half,half,k>0?b:-edge,k>0?edge:-b,y,elm)
        if(!l.link){
          panel(false,k*edge,-half,half,y-.39,y,jade)
          panel(false,k*edge,-half,half,y+.92,y+1.04,red)
        }
        for(const s of both){
          const u=s*(l.link?1.22:half)
          panel(true,u,k>0?b:-edge,k>0?edge:-b,y+.9,y+1.04,red)
          panel(true,u,k>0?b:-edge,k>0?edge:-b,y-.4,y,oak)
        }
      }
    }
  })
}

// The Zhu arcade is built by wallKit, with no pitched roof contact.
// Each span has its own live gate even after courtFallback or packBlocks.
function arcade(sites,wards,group){
  const lines=brocadeHomesWalls.filter(l=>l.gallery)
  for(const {root,rows} of wards)for(const row of rows??[]){
    const line=lines.find(l=>l.id===row.id)
    if(!line)continue
    const [u,v,a,b]=line,len=Math.hypot(a-u,b-v),w=len/Math.ceil(len/6)
    const {x,y,z}=row,id=row.id+'/'+x+'/'+z
    const t={group,id,x,y,z,yaw:-Math.atan2(b-v,a-u),radius:6,lot:{id,w},roofs:[],
      covered:()=>root.visible&&row.tier<3}
    t.joinery=frame(t,(panel,slab)=>{
      slab(-w/2,w/2,-1.88,.19,3.016,0x566466,3.426)
      for(const k of both)panel(false,k*.1,-w/2,w/2,0,2.26,lime)
      panel(false,-1.72,-w/2,w/2,2.705,2.855,oak)
    })
    sites.set(id,t)
  }
}

export function avenueHorizon(sites,wards){
  let brocade
  for(const t of sites.values()){
    if(!t.covered)continue
    const {lot:l,group:{id}}=t
    if(id==='brocade-homes')brocade=t.group
    if(id==='watch-stores'&&l.joinery)t.joinery=stores(t)
    if(id==='brocade-homes'||id==='print-ward'||id==='banquet-ward'){
      // These builders transpose open collars for travel, unlike the
      // primary pitch. Restore the local frame without changing contacts.
      if(l.side%2)for(const r of t.roofs)if(r.f.collar){
        const f=r.f
        r.f={...f,hw:f.hd,hd:f.hw,collar:[f.collar[1],f.collar[0]]}
        r.yaw=t.yaw
      }
    }
    if(id==='brocade-homes'&&['corner','gate','terrace'].includes(l.work)||
       (id==='print-ward'||id==='banquet-ward')&&l.balcony||
       id==='cai-quarters'&&l.link||id==='tow-exchange'&&l.use==='cross'||
       id==='wine-avenue'||id==='bamboo-ward'&&l.use==='wain')t.joinery=frontage(t)
    if(id==='east-regalia'&&l.skirt){
      // The two store towers have glazed upper bays on both sides.
      const garden=t.joinery
      const panes=frame(t,panel=>{
        for(const k of both)panel(false,k*l.d/2,-l.w/2,l.w/2,l.deck[1],l.roof.eave-.71,0xe8d4ad)
      })
      t.joinery=(quad,paint)=>{garden(quad,paint);panes(quad,paint)}
    }
  }
  if(brocade)arcade(sites,wards,brocade)
}
