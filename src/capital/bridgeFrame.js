// A designed weave for this span. Heights are measured on the vertical
// cuts through the joints, in bridge-local metres. No piers in the river.
const stoneTop=.71
const sides=[-1,1],pitch=.492,half=.18,heel=15.15
const oak=0x653825,elm=0xb07649,red=0xad442b,rust=0x893823,hemp=0xc3965d
const low=[[6.95,3.44],[heel,1.14]]
const high=[[2.1,4.0],[9.55,2.02],[heel,1.14]]

function level(row,z){
  const i=row.findIndex(([end])=>end>=z)
  if(i===0)return row[0][1]
  const [a,y]=row[i-1],[b,h]=row[i]
  return y+(h-y)*(z-a)/(b-a)
}

// The two families trade places at the shoulders. Fit a through timber
// between their seats at each change of slope, with a shallow housing.
const keys=[high[0][0],low[0][0],high[1][0]].map(z=>{
  const a=level(low,z),b=level(high,z)
  return {z,y:(a+b)/2,h:Math.abs(a-b)-2*half+.046}
})

// In the bay over each projecting key, move the lattice to the jambs.
// Keep the handrail, both horizontal rails and the post spacing intact.
export function keyBay(z,t){
  const mid=Math.abs((z+t)/2)
  return keys.some(k=>Math.abs(k.z-mid)<(t-z)/2)
}

// One continuous arris across each mitre. Keep the long-grain UV axis
// along the span and catch light on the two lower facets from the water.
function rib(m,x,row,width,color,far){
  const w=width/2,e=.051
  const section=far?[[-w,-half],[w,-half],[w,half],[-w,half]]:
    [[-w+e,-half],[w-e,-half],[w,-half+e],[w,half-e],
    [w-e,half],[-w+e,half],[-w,half-e],[-w,-half+e]]
  const path=[...row.map(([z,y])=>[-z,y]).reverse(),...row]
  const ring=([z,y])=>section.map(([u,v])=>[x+u,y+v,z])
  let a=ring(path[0])
  for(let i=1;i<path.length;i++){
    const b=ring(path[i]),[z,y]=path[i],[prev,base]=path[i-1]
    const length=Math.hypot(z-prev,y-base)*.5
    for(let j=0;j<section.length;j++){
      const k=(j+1)%section.length
      const depth=Math.hypot(section[j][0]-section[k][0],section[j][1]-section[k][1])
      const tint=!far&&(j===1||j===7)?elm:color
      m.quad('wood',tint,a[k],b[k],b[j],a[j],[x,z*.13,x+length,z*.13+depth],j===section.length/2?.68:1)
    }
    if(i===1||i===path.length-1){
      const end=i===1?a.slice().reverse():b
      for(let k=1;k<end.length-1;k+=2)m.quad('wood',oak,end[0],end[k],end[k+1],end[k+2])
    }
    a=b
  }
}

function cross(m,z,y,length,h,d,color){
  m.beam([-length/2,y,z],[length/2,y,z],d,h,color,'wood',true)
}

function spring(m,s,far){
  // Keep the original river face and footing. Step the shore end down
  // beneath the last sloping boards instead of breaking through the deck.
  const front=14.645,step=17.55,back=18.515,ledge=.12,bottom=-2.27
  m.box(0,(bottom+ledge)/2,s*(front+back)/2,11.14,ledge-bottom,back-front,0x665b4e,'stone')
  m.box(0,(ledge+stoneTop)/2,s*(front+step)/2,11.14,stoneTop-ledge,step-front,0x665b4e,'stone')
  // A broad sill on the existing ashlar, with projecting arms carrying
  // the second seat. Keep its underside open all the way to the bank.
  const base=low.at(-1)[1]-half+.03
  cross(m,s*heel,(base+stoneTop)/2,10.99,base-stoneTop,1.02,oak)
  const toe=11.8,top=level(high,toe)-half
  cross(m,s*toe,top-.134,10.69,.29,.46,rust)
  for(const i of [-10,-6,-2,2,6,10]){
    if(far&&Math.abs(i)!==10)continue
    const x=i*pitch
    m.beam([x,stoneTop+.13,s*heel],[x,top-.416,s*(toe-.32)],.45,.34,elm,'wood',true)
  }
}

export function bridgeFrame(m,n,height){
  const far=!n
  for(let i=-10;i<=10;i++){
    const k=Math.abs(i),row=k%2?high:low,x=i*pitch
    // Both outside chords and a complete alternating pair survive the
    // reflection pass. Intermediate rows leave with the original fine mesh.
    if(far&&k<9)continue
    const writer=k>=8||k%4===0?m:n
    const color=k===10?red:k%2?elm:k%4?rust:0x9b5435
    rib(writer,x,row,k===10?.42:.358,color,far)
  }
  for(const s of sides){
    spring(m,s,far)
    for(const {z,y,h} of keys){
      m.box(0,y,s*z,10.96,h,.414,red)
      if(far)continue
      for(const side of sides){
        // Dark binding and a light end cut on the projecting tenon.
        n.box(side*5.195,y,s*z,.123,h+.094,.49,0x412c24)
        n.box(side*5.316,y,s*z,.062,h+.048,.457,hemp)
        n.box(side*5.484,y,s*z,.024,h*.67,.275,0xd7975d)
      }
    }
    // Transfer the outer chord to the deck crosspieces. Splayed braces
    // leave a run of open triangles instead of a continuous fascia.
    for(const side of sides){
      const x=side*4.87
      const [crown,shoulder,seat]=keys
      for(const [z,t] of [[crown.z,5],[shoulder.z,5],[seat.z,7.5],[seat.z,12.5],[heel,12.5]]){
        if(far&&z===seat.z)continue
        const y=level(low,z)
        m.beam([x,y+.09,s*z],[x,height(t)-.487,s*t],.255,.211,rust,'wood',true)
      }
      // Keep the hemp collars on the outside chord, following its pitch.
      if(!far)for(const z of [4.43,8.25,12.5]){
        const tip=t=>[side*10*pitch,level(low,t),s*t]
        n.beam(tip(z-.074),tip(z+.074),.456,.391,hemp,'wood',true)
      }
    }
  }
  if(far)return
  // One row of short bearing blocks below each existing deck joist.
  for(let j=-6;j<=6;j++){
    const z=j*2.5,k=Math.abs(j),row=k<2?high:low
    const bottom=level(row,Math.abs(z))+half-.022,top=height(z)-.56
    for(const i of (k<2?[-9,-5,-1,1,5,9]:[-8,-4,0,4,8])){
      const x=i*pitch
      const writer=k<2&&Math.abs(i)<9?n:m
      writer.beam([x,bottom,z],[x,top,z],.318,.324,oak,'wood',true)
    }
  }
}
