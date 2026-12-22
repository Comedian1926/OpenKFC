// Narrow bays are built in metres, with an independent lintel, verge
// and sill. The main opening may abut either jamb.
const ink=0x432a21,cedar=0x8b5c39,stone=0x847d6d
export function serviceBay(m,b,z,h){
  const {room,at,width:w,tone,side}=b.design
  m.face(0,at,z)
  m.box(0,h/2,-.821,w,h,1.327,ink)
  m.box(0,.115,-.036,w,.23,.513,stone,'stone')
  m.box(0,h-.348,-.017,w,.696,.236,tone)
  m.box(0,2.742,-.031,w,.341,.234,ink)
  const plaster=[0xe0d4b9,0xc2ad91,0xddd0b1,0xc6b49b][(b.id>>>18)%4]
  for(const a of [-1,1]){
    m.box(a*(w/2-.071),1.483,.003,.139,2.658,.195,tone)
    m.box(a*(w/2-.071),.312,.007,.155,.169,.236,stone,'stone')
  }
  if(room==='gate'||room==='door'){
    const planks=Math.max(4,2*Math.round(w/.432))
    for(let k=0;k<planks;k++){
      const dx=(w-.225)/planks
      m.box((k+.5-planks/2)*dx,1.41,-.099,dx-.008,2.376,.134,k%3?tone:cedar)
    }
    for(const a of [-1,1]){
      for(const y of [.49,2.21])m.box(a*w*.22,y,-.013,w*.43,.105,.058,ink)
      m.box(a*w*.09,1.273,.007,.075,.134,.094,0xbd8542)
    }
    if(room==='gate')m.box(0,1.026,.021,w-.18,.151,.093,cedar)
  }else if(room==='rack'){
    for(const y of [.456,1.069,1.751,2.472])m.box(0,y,-.041,w-.192,.078,.345,tone)
    m.box(0,.338,-.016,w-.193,.213,.289,stone,'stone')
    if(!['fruit','kiln'].includes(b.design.type)){
      // Shallow returns hold wrapped stock rather than another display counter.
      for(const [j,y] of [.495,1.108,1.79].entries()){
        const n=Math.max(2,Math.floor(w/.47)),step=(w-.261)/n
        for(let k=0;k<n;k++){
          const mask=(b.id>>>(k+3*j))&7
          if(mask===0||mask===2&&j===0)continue
          const x=step*(k+.5-n/2),h=.166+.043*mask
          m.box(x,y+h/2,-.014,step*.864,h,.222,[0xb38553,0x836043,0xbaa571,0x5b6c57][mask%4])
          m.box(x,y+h/2,-.009,.024,h+.009,.235,0xd6b980)
        }
      }
    }
  }else{
    m.box(0,1.403,-.045,w-.161,2.412,.13,plaster,'lime')
    m.box(0,.426,.031,w-.174,.498,.128,stone,'stone')
    if(room==='screen'||room==='blind'){
      const y=room==='blind'?1.985:1.706,height=room==='blind'?.762:1.289
      m.box(0,y,.035,w*.791,height+.155,.099,tone)
      const strip=(b.id%3)*.25
      m.panel('paper',0,y,.092,w*.669,height,0xc4aa81,[0,strip+.005,1,strip+.245])
      m.box(0,y-height/2-.086,.082,w*.87,.087,.194,cedar)
    }
    if(room==='moon'){
      const r=Math.min(.716,w*.333),steps=24
      const point=(i,l,d)=>[l*Math.cos(i*Math.PI*2/steps),1.686+l*Math.sin(i*Math.PI*2/steps),d]
      for(let j=0;j<steps;j++){
        const a=point(j,r,.059),c=point(j+1,r,.059),uv=p=>[.5+p[0]/r*.46,.835+(p[1]-1.686)/r*.15]
        m.quad('scroll',0xfff3d3,a,c,[0,1.686,.059],[0,1.686,.059],[...uv(a),...uv(c),.5,.835,0,0])
        m.quad('wood',tone,a,point(j,r+.081,.139),point(j+1,r+.081,.139),c)
        m.quad('wood',ink,point(j,r+.081,.139),point(j,r+.081,.016),point(j+1,r+.081,.016),point(j+1,r+.081,.139))
      }
    }
  }
  // The common edge must reach the underside of the pitched roof.
  m.box(side*(w*.5-.042),h/2,-1.623,.074,h,3.257,tone)
  m.face(0)
}
