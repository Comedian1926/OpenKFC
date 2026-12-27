// Small goods are kept in real metres. Use the masonry atlas for painted
// and unglazed surfaces so the whole cart can ride in one opaque batch.
const straw=0xd4a967,binding=0x966133
const tau=2*Math.PI
const smooth=(k,t,c)=>c
const seeds=[0xe5852b,0xf2ad41,0xf3952a,0xe0581c,0xe8af49,0xe07329]

// A head of greens. Larger outside leaves fold back at the shoulder,
// with two unequal halves and a pale crease up the centre.
export function greens(m,x,y,z,r,fine){
  const colors=[0x779340,0x92af43,0xc1cd62,0x628348,0x9ab64c,0xafbf57]
  m.lathe(x,y,z,[[r*.34,0],[r*.68,r*.63],[r*.53,r*1.18],[0,r*1.31]],0xc5d361,'stone',6,smooth)
  const n=fine?9:5
  for(let k=0;k<n;k++){
    const t=k*2.4+x*3,c=Math.cos(t),s=Math.sin(t),h=.88+k/n*.76,d=1-.41*k/n
    const at=(u,v,j)=>[x+r*(c*u-s*j),y+r*v,z+r*(s*u+c*j)]
    const a=at(.18,.044,0),b=at(d*.805,h*.64,0),tip=at(d*.93,h,0)
    for(const side of [-1,1]){
      const p=at(d*.8,h*.4,.41*side),q=at(d,h*.84,.36*side),tone=colors[k%6]
      const parts=[[a,p,q,b],[b,q,tip,tip]]
      for(const [l,u,v,w] of parts){
        m.quad('lime',tone,l,u,v,w,undefined,side<0?.87:1.13)
        m.quad('lime',tone,u,l,w,v,undefined,side<0?1:.77)
      }
    }
    if(fine&&k%2===0)m.beam(a,b,r*.057,r*.047,0xdbd780,'lime')
  }
}

export function basket(m,x,y,z,r,h,fine){
  const n=fine?16:9
  m.lathe(x,y,z,[[.73*r,0],[r,.93*h],[.988*r,h],[.893*r,h],[.69*r,.17*h],[0,.17*h]],straw,'reed',n)
  m.lathe(x,y+h*.84,z,[[.986*r,0],[r*1.033,h*.084],[r*.999,h*.16],[.9*r,h*.163]],binding,'reed',n)
  if(!fine)return
  for(let j=0;j<n;j++){
    const t=j*tau/n,at=(a,b)=>[x+Math.cos(t)*a*r,y+b*h,z+Math.sin(t)*a*r]
    m.beam(at(.736,0),at(1.01,.907),.011,.016,j%3?binding:0xd5af68,'wood',true)
  }
  m.lathe(x,y+h*.21,z,[[.797*r,0],[.81*r,.014]],0xa37642,'reed',n)
}

// Hand-packed, with the fall of the pile biased to the back of the tray.
// There is a layer of fruit below the visible one, even on the far model.
export function mandarins(m,x,y,z,r,fine){
  m.lathe(x,y,z,[[r*.74,0],[r*.913,r*.23],[r*.619,r*.5],[0,r*.63]],0xb94e1a,'stone',10,smooth)
  const count=fine?17:8
  for(let k=0;k<count;k++){
    const t=k*2.4+.391,u=Math.sqrt((k+.5)/count)
    const d=r*(fine?.81:.72)*u,b=r*(fine?.213:.317)*(1+.091*Math.sin(k*5.4))
    const px=x+d*Math.cos(t),pz=z+d*Math.sin(t),py=y+r*(.634-u*u*.38)-b*.52-.102*d*Math.sin(t)
    m.lathe(px,py,pz,[[b*.53,0],[b,b*.62],[b*.866,b*1.32],[b*.482,b*1.61],[0,b*1.64]],
      seeds[k%seeds.length],'stone',fine?7:5,smooth)
    if(fine&&k%3===0){
      const a=[px,py+1.62*b,pz]
      const b1=[px-.31*b,py+1.854*b,pz+.52*b],c=[px+.13*b,py+2.04*b,pz+.89*b]
      const d1=[px+.33*b,py+1.72*b,pz+.362*b]
      m.quad('lime',0x597033,a,b1,c,d1)
      m.quad('lime',0x819145,d1,c,b1,a)
    }
  }
}

// Winnowing fan hung on a nail or leaning back against the fence. The
// shallow hollow, edge lashing and reinforced ribs are separate surfaces.
export function winnow(m,x,y,z,r,fine){
  const n=fine?28:12
  const center=[x,y,z]
  function pt(i,rad,depth){
    const t=i*tau/n,u=Math.cos(t)*rad*r,v=Math.sin(t)*rad*r
    return [x+u,y+v,z+depth*r-.201*v]
  }
  for(let j=0;j<n;j++){
    const a=pt(j,.79,.034),b=pt(j+1,.79,.034)
    const c=pt(j,.983,.167),d=pt(j+1,.983,.167)
    m.quad('reed',j%3?0xdab170:0xd3a668,a,b,center,center)
    m.quad('reed',0xb3834b,b,a,center,center)
    m.quad('reed',0xc3975a,c,d,b,a)
    m.quad('reed',0xae7646,a,b,d,c)
    m.beam(c,d,.034,.038,j%4?binding:straw)
    if(!fine)continue
    m.beam(pt(j,.942,.161),pt(j+1,.942,.161),.012,.013,0xe6c37c)
    if(j%2===0)m.beam([x,y,z+.002],pt(j,.939,.166),.012,.008,0xab7d47)
    const u=pt(j,.613,.034),v=pt(j+1,.613,.034)
    m.beam(u,v,.009,.007,0xc69358)
  }
}

// A beaded rim, foot ring, hollow throat and a film of dark potting soil.
export function earthenPot(m,x,y,z,r,h,color,fine,empty=false){
  const profile=fine?[[.58,0],[.61,.08],[.564,.13],[.808,.36],[.884,.85],[1,.86],[1,.974],[.94,1],
    [.765,1],[.763,.87],[.536,.235],[0,.235]]:[[.57,0],[1,.938],[.77,1],[0,.694]]
  m.lathe(x,y,z,profile.map(([a,b])=>[a*r,b*h]),color,'stone',fine?16:8,smooth)
  if(!empty)m.lathe(x,y+.79*h,z,[[r*.73,0],[r*.753,.064*h],[0,.063*h]],0x483224,'stone',10)
  if(fine)for(const level of [.773,.82])
    m.lathe(x,y+level*h,z,[[.884*r,0],[.893*r,.014*h]],0xe49c62,'stone',16)
}
