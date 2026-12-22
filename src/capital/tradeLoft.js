import {gallerySill,galleryParts} from './tradeGallery.js'
// All distances run inward from the facade. The two flights meet beside
// the right wall, leaving the centre aisle and left exhibition bay intact.
const oak=0x925e3c,dark=0x573626,plaster=0xcfbb9e,red=0x87412f
export const shopRise=3.6
export function tradeLoft(w,d,count,eave,box,rail,gallery=false,through=false){
  const l=-w/2,r=w/2
  const start=.74,end=2.9,edge=4.285,front=1.77,back=4.58
  box(l,r,0,d,eave,eave-.146,dark)
  if(gallery){
    box(l,-gallerySill,0,.164,6.27,shopRise,plaster,'lime')
    box(gallerySill,r,0,.164,6.27,shopRise,plaster,'lime')
    box(l,r,0,.164,eave,6.27,plaster,'lime')
    galleryParts(w,box)
  }else box(l,r,0,.164,eave,shopRise,plaster,'lime')
  box(l,r,d-.182,d,eave,through?3.64:0,plaster,'lime')
  for(const a of [l,r-.153])box(a,a+.153,0,d,eave,3.46,plaster,'lime')
  for(let j=1;j<count;j++){
    const floor=.24+j*shopRise,lo=floor-shopRise,mid=lo+shopRise/2
    const slab=(a,b,p,q)=>box(a,b,p,q,floor,floor-.204,dark)
    slab(l,start,0,d)
    slab(start,edge,0,front)
    slab(start,edge,back,d)
    slab(edge,r,0,d)
    box(end,edge,front,back,mid,mid-.18,oak)
    for(const s of [1,-1]){
      const p=s===1?front:3.26,q=s===1?3.09:back
      const x=s===1?start:end,y=s===1?lo:mid
      for(let k=0;k<9;k++){
        const a=x+s*k*.24,b=a+s*.24
        box(Math.min(a,b),Math.max(a,b),p,q,y+(k+1)*.2,y+k*.2,k%2?oak:0x825331)
      }
      for(const depth of [p,q])rail(x,depth,y,x+s*(end-start),depth,y+1.8)
    }
    for(const t of [front,back]){
      rail(end,t,mid,edge,t,mid)
      rail(start,t,floor,edge,t,floor)
    }
    rail(edge,front,mid,edge,back,mid)
    rail(edge,front,floor,edge,back,floor)
    if(j===count-1)rail(start,front,floor,start,3.12,floor)
    // A separate trade-specific workbench sits against the left wall.
    box(-.44*w,-.133*w,.27,3.19,floor+2.68,floor,null)
  }
}
export function loftShell(m,w,d,count,eave,gallery=false,through=false){
  m.face(0,0,d/2)
  tradeLoft(w,d,count,eave,(a,b,p,q,h,min,c,layer='wood')=>{
    if(c!==null)m.box((a+b)/2,(h+min)/2,-(p+q)/2,b-a,h-min,q-p,c,layer)
  },(a,p,y,b,q,h)=>{
    m.beam([a,y+.911,-p],[b,h+.911,-q],.08,.099,red,'wood',true)
    const n=Math.ceil(Math.hypot(a-b,p-q)/.5)
    for(let j=0;j<=n;j++){
      const t=j/n
      m.box(a+t*(b-a),y+(h-y)*t+.454,-p-t*(q-p),.061,.908,.061,oak)
    }
  },gallery,through)
  for(let j=1;j<count;j++){
    const y=.24+j*shopRise
    for(const z of [-.176,-d+.195]){
      if(gallery&&j===1&&z===-.176)continue
      m.box(0,y+1.73,z,3.46,1.71,.064,dark)
      m.box(0,y+1.73,z+(z< -1?.052:-.052),3.211,1.48,.055,0xd3b285,'paper')
      for(let k=-4;k<=4;k++)m.box(k*.356,y+1.73,z,.052,1.57,.18,oak)
    }
    for(const s of [-1,1])m.box(s*(w/2-.18),y+1.64,-d/2,.146,3.29,.18,red)
  }
  m.face(0)
}
