// Game reconstruction inside the polygonal roofs. Local heights
// follow the original gallery belts, then the whole tower is scaled once.
const oak=0x875031,red=0x88311f,dark=0x45241b,gold=0xbb8943,stone=0xa18c71
const sides=[-1,1],pitch=1.64,half=.56,reach=pitch-half,step=2*reach
const corners=[[-1,1],[-1,-1],[1,-1],[1,1],[-1,1]]
export const towerSides=n=>n===9?6:8
// Preserve the stair envelope at the last landing as the tier count grows.
export const tierRadius=(n,i)=>5.8-i*(n===13?.171:.205)
export const tierHeight=i=>i?8.52+(i-1)*4.34:1.83
export function towerStair(n,m,emit){
  const top=tierHeight(n-1),faces=towerSides(n),angle=Math.PI*2/faces
  function piece(x,h,z,w,a,d,col=oak,material='wood'){
    if(m)m.box(x,h-a/2,z,w,a,d,col,material)
    else emit(x,z,w,d,h,h-a)
  }
  // The old stone pedestal is 1.83 m above the pavement. The last
  // tread meets the platform outside the paired jambs.
  for(let j=0;j<10;j++){
    const z=10.48-j*.37,h=(j+1)*.183
    piece(0,h,z,2.78,h,.37,j%2?stone:0x998b76,'stone')
    for(const s of sides)piece(s*1.466,h+.194,z,.152,h+.194,.37,0x746958,'stone')
  }
  piece(0,1.83,6.28,2.81,1.83,1.38,stone,'stone')
  if(m){
    for(const s of sides){
      m.box(s*1.212,3.41,5.385,.238,3.16,.392,red)
      m.box(s*1.144,3.15,4.79,.114,2.64,1.12,oak)
      for(const y of [2.31,3.89])m.box(s*1.144,y,4.79,.181,.081,1.142,gold)
      for(const z of [7.09,8.95,10.43]){
        const y=2.064-(z-7.09)*.49
        m.lathe(s*1.462,y,z,[[.106,0],[.103,.641],[.144,.695],[.049,.79]],stone,'stone',10)
      }
      m.beam([s*1.46,2.688,7.09],[s*1.46,1.047,10.43],.104,.128,stone,'stone')
    }
    m.box(0,4.91,5.42,2.67,.29,.421,red)
    m.box(0,5.178,5.42,3.27,.24,.531,dark)
  }else{
    for(let j=0;j<24;j++){
      const width=faces===6?6.3*Math.sin(angle):6.3
      const x=-width+(j+.5)*2*width/24
      const z=faces===6?6.3-Math.abs(x)*Math.tan(angle/2):Math.min(6.3-Math.abs(x)*.414214,(6.3-Math.abs(x))/.414214)
      emit(x,0,2*width/24,2*z,1.83,0)
    }
    for(const s of sides)emit(s*1.211,4.966,.269,1.493,5.27,1.83)
    emit(0,5.42,2.62,.43,5.3,4.765)
    // Thin overlapping chord slices follow the perimeter, leaving the
    // south portal clear only on the ground tier.
    for(let i=0;i<n;i++){
      const r=tierRadius(n,i),h=i===n-1?top+3:tierHeight(i+1)
      for(let k=0;k<faces;k++){
        const a=k*angle,b=a+angle
        const u=r*Math.sin(a),v=r*Math.cos(a),dx=r*Math.sin(b)-u,dz=r*Math.cos(b)-v
        const slices=faces===6?8:6
        for(let j=0;j<slices;j++){
          const x=u+dx*(j+.5)/slices,z=v+dz*(j+.5)/slices
          if(!i&&z>4&&Math.abs(x)<1.34)continue
          emit(x,z,Math.abs(dx)/slices+.13,Math.abs(dz)/slices+.13,h,tierHeight(i)-.32)
        }
      }
    }
  }
  // Square stair winding round a timber relic core. Landing widths,
  // tread heights and intermediate handrails share the same construction.
  piece(0,top-.201,0,2.09,top-2.031,2.09,red)
  const landing=(x,z,h)=>piece(x,h,z,2*half,.156,2*half,dark)
  landing(-pitch,pitch,1.83)
  for(let i=1;i<n;i++){
    const start=tierHeight(i-1),rise=(tierHeight(i)-start)/4,count=i===1?8:6
    for(let j=0;j<4;j++){
      const [sx,sz]=corners[j],[ex,ez]=corners[j+1]
      const dx=(ex-sx)/2,dz=(ez-sz)/2,x=sx*pitch+dx*half,z=sz*pitch+dz*half,y=start+j*rise
      const stride=step/count,dh=rise/count
      for(let k=0;k<count;k++){
        const u=(k+.5)*stride,a=x+dx*u,b=z+dz*u,h=y+(k+1)*dh
        piece(a,h,b,dx?stride:2*half,dh+.047,dz?stride:2*half,k%2?oak:0x915a39)
        if(m)m.box(a-dx*stride*.5,h-.022,b-dz*stride*.5,dx?.046:2*half,.044,dz?.046:2*half,gold)
      }
      landing(ex*pitch,ez*pitch,y+rise)
      const ax=x+dz*(half-.035),az=z-dx*(half-.035)
      if(m){
        for(const h of [.04,.941])m.beam([ax,y+h,az],[ax+dx*step,y+rise+h,az+dz*step],.077,.086,red,'wood',true)
        for(let k=0;k<=count;k++){
          const width=k%3?.039:.079
          m.box(ax+dx*stride*k,y+dh*k+.491,az+dz*stride*k,width,.982,width,oak)
        }
      }else emit(ax+dx*reach,az+dz*reach,dx?step:.09,dz?step:.09,y+rise+.97,y)
      // Guard both outside edges of each quarter landing. The first
      // landing remains accessible from the ground-floor entrance aisle.
      for(const side of sides){
        const px=ex*(pitch+(side>0?.509:0)),pz=ez*(pitch+(side<0?.509:0))
        const high=y+rise
        if(m){
          for(const a of [.092,.941])m.box(px,high+a,pz,side>0?.08:1.1,.084,side<0?.08:1.1,red)
          for(const offset of [-.496,0,.496])m.box(px+(side<0?offset:0),high+.47,pz+(side>0?offset:0),.066,.94,.066,oak)
        }else emit(px,pz,side>0?.09:1.1,side<0?.09:1.1,high+.97,high)
      }
      if(m){
        m.face(3-j)
        m.box(0,y+.41,1.058,1.84,.083,.052,gold)
        for(const s of sides)m.box(s*.871,y+1.46,1.058,.054,2.14,.051,dark)
        m.box(0,y+2.497,1.058,1.84,.074,.052,gold)
        m.face(0)
      }
    }
  }
  // The final landing opens onto the upper shrine. Keep the last two
  // flights uncovered for headroom, including the turn at the SE corner.
  piece(-.56,top,0,3.28,.171,2.16,oak)
  piece(.32,top+.79,-.26,1.23,.79,.896,dark)
  if(m){
    m.box(.32,top+.838,-.26,1.35,.096,.97,red)
    m.lathe(.32,top+.886,-.26,[[.286,0],[.297,.082],[.124,.173],[.263,.337],[.193,.516],[.27,.557],[.067,.717],[0,.987]],gold,'wood',16)
  }
}

export function towerContacts(n,x,z,scale,height,obstacle,vertical=scale){
  towerStair(n,null,(a,b,w,d,h,low)=>obstacle(x+a*scale,z+b*scale,w*scale,d*scale,h*vertical,low*vertical))
  const half=tierRadius(n,n-1)
  obstacle(x,z,2*half*scale,2*half*scale,height,(tierHeight(n-1)+2.58)*vertical)
}
