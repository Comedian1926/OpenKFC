// Front wall of the 6.8 m row houses. The porch sits beyond the door trim.
// Keep a separate inner face on every closed light for views from the room.
const soot=0x4b3226,oak=0x755037,elm=0x9d7047,cedar=0x864432,slate=0x736960
const sides=[-1,1],floor=.146

function paper(m,{id,x,y,w,h},z,tint){
  const span=Math.min(.97,w/h*.484),u=id*2+(1-span)*(id%2?.77:.26)
  m.panel('room',x,y,z,w,h,tint,[u,.016,u+span,.984])
  m.face(2)
  m.panel('room',-x,y,.014-z,w,h,0xd7cdb4,[u+span,.016,u,.984])
  m.face(0)
}

// The back jambs stop at the cut in the inner wall. On the recessed
// houses the second pair belongs to the wider opening on the street.
function doorway(m,{door:x,half,head,recess,outer,style},fine){
  const z=2.7-recess,wood=[oak,soot,oak,cedar,soot,elm][style]
  const w=half*2
  for(const s of sides){
    const u=x+s*(half+.065)
    m.box(u,(head+floor)/2,z-.034,.13,head-floor,.229,wood)
    if(fine)m.box(u,.304,z-.02,.129,.316,.248,slate,'stone')
  }
  m.box(x,head+.081,z-.012,w+.35,.162,.254,wood)
  m.box(x,.156,z-.06,w,.032,.173,soot)
  if(!recess){
    if(style===3){
      m.box(x,head+.214,2.71,w+.552,.105,.213,soot)
      for(const s of sides){
        m.box(x+s*(half+.107),head+.08,2.722,.183,.16,.177,cedar)
        if(fine)for(const d of [.19,.39])
          m.box(x+s*(half-d),head+.081,2.809,.086,.078,.101,elm)
      }
    }else if(fine)for(const s of sides)
      m.box(x+s*(half-.107),head+.078,2.81,.094,.087,.085,soot)
    return
  }
  const brick=style===4,span=half+.22,t=brick?.215:.133
  const layer=brick?'stone':'wood',color=brick?0x736f69:style===2?soot:wood
  for(const s of sides){
    const u=x+s*(span+t/2)
    m.box(u,(outer+floor)/2,2.705,t,outer-floor,brick?.236:.204,color,layer)
    if(fine&&brick){
      // Alternate the bonded ends in the thick masonry return.
      for(let i=0;i<12;i++){
        const h=(outer-floor)/12,d=i%2?.384:.247
        m.box(x+s*(span-.005),floor+h*(i+.5),2.82-d/2,.019,h-.01,d,i%3?0x817b72:0x69645e,'stone')
      }
    }
    if(fine&&recess>.3){
      m.box(x+s*(half+.183),.328,2.7-recess/2,.075,.364,recess,slate,'stone')
      m.box(x+s*(half+.172),head+.099,2.7-recess/2,.103,.146,recess,oak)
    }
  }
  m.box(x,outer+.082,2.698,span*2+2*t+.112,.164,.23,color,layer)
  if(style===2){
    // Boarded soffit and exposed beams emphasize the depth of the entry.
    m.box(x,outer+.02,2.7-recess/2,span*2,.049,recess,oak)
    for(const s of sides)m.box(x+s*.883,2.984,2.7-recess/2,.105,.554,.129,soot)
    m.box(x,head+.176,2.7-recess/2,span*2,.108,.114,soot)
    if(fine)for(let i=-2;i<=2;i++)m.box(x+i*.48,outer-.045,2.7-recess/2,.091,.104,recess,elm)
  }
  if(brick)m.box(x,outer+.199,2.707,span*2+.576,.079,.29,0x958777,'stone')
}

function baseCourse(m,p,fine){
  const {style,door,half,recess}=p,span=half+(recess?.22:0)
  const top=[.439,.36,.318,.517,.83,.342][style]
  const sections=p.inset?[[-3.4,door-span,-p.inset],[door+span,p.cut,-p.inset],[p.cut,3.4,0]]:
    [[-3.4,door-span,0],[door+span,3.4,0]]
  for(const [a,b,offset] of sections){
    m.face(0,0,offset)
    const x=(a+b)/2,w=b-a
    m.box(x,(top+floor)/2,2.723,w,top-floor,.085,slate,'stone')
    if(style===4||style===3)m.box(x,top+.035,2.731,w,.07,.127,0x978572,'stone')
    if(!fine||style!==4&&style!==0)continue
    // Broken joints in the long brick plinth, larger stones at the hearth.
    const rows=style===4?4:1
    for(let j=0;j<rows;j++){
      const h=(top-floor)/rows,n=Math.ceil(w/(style===4?.512:.87))
      let l=a
      for(let i=1;i<=n;i++){
        const r=i===n?b:a+w*(i-(j%2?.41:0))/n
        m.panel('stone',(l+r)/2,floor+(j+.5)*h,2.767,r-l-.012,h-.011,
          [0x888179,0x82796c,0x8b8176,0x7a766f][(i+3*j)%4],[l*.56,0,r*.56,h])
        l=r
      }
    }
  }
  m.face(0)
}

// Four full-height leaves extend down over the solid wall as framed skirts.
// Stagger the thin wooden rails behind the meeting stiles.
function gallery(m,l,r,lo,hi,fine){
  const x=(l+r)/2,w=r-l,y=(lo+hi)/2
  m.box(x,1.613,2.691,.084,2.546,.137,soot)
  m.box(x,.564,2.72,w,.408,.071,oak)
  m.box(x,.369,2.738,w,.083,.101,soot)
  for(const s of sides){
    const u=x+s*w/4
    m.box(u,hi-.407,2.673,w/2,.068,.077,oak)
    m.box(u,lo+.209,2.667,w/2,.042,.073,elm)
    if(!fine)continue
    m.box(u,.564,2.755,w/2-.167,.248,.031,elm)
    for(const t of sides){
      m.box(u+t*w/12,y,2.65,.029,hi-lo,.058,oak)
      m.box(u+t*w/12,hi-.203,2.681,.037,.366,.043,elm)
    }
  }
}

// A fan-shaped sash has two bent rails joined by radial splints. The
// short uprights in the spandrels connect the outer arc to the square head.
function fan(m,l,r,lo,hi,fine){
  const x=(l+r)/2,y=lo+.175,radius=hi-y-.076
  const at=(a,d,z=0)=>[x+Math.sin(a)*d,y+Math.cos(a)*d,2.675+z]
  const n=fine?24:12
  m.box(x,y,2.678,r-l,.074,.129,cedar)
  for(const d of [radius,.241]){
    const profile=[[d-.027,.044],[d+.027,.044],[d+.027,-.044],[d-.027,-.044]]
    for(let i=0;i<n;i++){
      const a=(i/n-.5)*Math.PI,b=((i+1)/n-.5)*Math.PI
      for(let j=0;j<4;j++){
        const p=profile[j],q=profile[(j+1)%4]
        m.quad('wood',j?oak:cedar,at(a,...p),at(b,...p),at(b,...q),at(a,...q),
          [a*d,0,b*d,.054])
      }
    }
  }
  for(let i=-5;i<=5;i++){
    const a=i*Math.PI/12
    m.beam(at(a,.235),at(a,radius),.066,.033,oak)
  }
  if(!fine)return
  for(const s of sides){
    for(const d of [.47,.757,.957,1.081,1.208]){
      const v=y+Math.sqrt(Math.max(0,radius**2-d**2))
      m.box(x+s*d,(v+hi)/2,2.663,.031,hi-v,.062,oak)
    }
    m.box(x+s*.68,lo+.083,2.674,.055,.167,.074,cedar)
  }
}

function counter(m,l,r,lo,hi,fine){
  const w=r-l,x=(l+r)/2
  m.box(x,lo,2.75,w+.188,.11,.56,oak)
  m.box(x,.647,2.727,w,.575,.081,0x91613e)
  m.box(x,.393,2.759,w,.098,.086,soot)
  // Folded shutters occupy just the end of the opening. Keep the serving
  // board clear at the centre, with its brackets underneath the two ends.
  const n=fine?3:1
  for(let i=0;i<n;i++){
    m.box(r-.105-i*.044,(lo+hi)/2,2.598+i*.068,.166,hi-lo-.091,.056,i%2?elm:oak)
  }
  for(const s of sides){
    const u=x+s*(w/2-.136)
    m.beam([u,lo-.321,2.735],[u,lo-.057,2.971],.071,.083,soot)
    m.box(x+s*w/6,.654,2.772,.07,.55,.093,oak)
    if(fine){
      m.box(r-.186,(lo+hi)/2+s*.391,2.773,.192,.053,.034,soot)
      m.box(x+s*w/3,.674,2.767,w/3-.167,.298,.025,elm)
    }
  }
}

function windowBay(m,p,i,fine){
  const [l,r,lo,hi,kind]=p.windows[i],{x,y,w,h}=p.lights[i]
  const style=p.style,brick=style===4,wood=[soot,soot,oak,cedar,soot,oak][style]
  const bottom=style===1?.36:lo-.042
  for(const u of [l,r])m.box(u,(hi+bottom)/2,2.638,brick?.082:.107,hi-bottom,.224,wood)
  m.box(x,hi,2.639,w+.15,.112,.236,wood)
  if(kind==='hatch')return counter(m,l,r,lo,hi,fine)
  const stone=brick||style===2
  m.box(x,lo,2.687,w+.163,.112,stone?.377:.315,stone?slate:wood,stone?'stone':'wood')
  paper(m,p.lights[i],2.606,[0xd7c7a5,0xe9d6af,0xcbc4a9,0xf4dfb4,0xd2cbb4,0xe6caa2][style])
  if(style===1)return gallery(m,l,r,lo,hi,fine)
  if(style===3)return fan(m,l,r,lo,hi,fine)
  if(brick){
    // Slim brick lights retain a deep, cool reveal and a broad stone cap.
    m.box(x,hi+.08,2.698,w+.222,.082,.258,0x837f74,'stone')
    m.box(x,y,2.642,.042,h,.065,soot)
    for(const s of sides)m.box(x,y+s*.39,2.651,w,.053,.086,oak)
    if(fine)for(const u of [l,r])m.box(u,y,2.754,.073,h,.048,0x958b7f,'stone')
  }else if(style===2){
    // A sliding timber screen closes one end of the high slot.
    const end=l+.631
    m.box((l+end)/2,y,2.688,end-l,h,.064,oak)
    m.box(end,y,2.696,.081,h,.087,soot)
    m.box((end+r)/2,y,2.651,r-end,.053,.07,oak)
    for(let j=1;j<4;j++)m.box(end+(r-end)*j/4,y,2.664,.048,h,.083,soot)
    if(fine){
      for(const s of sides)m.box((l+end)/2,y+s*.221,2.731,end-l,.061,.044,elm)
      m.box(end-.115,y,2.745,.028,.152,.061,soot)
    }
  }else if(style===0){
    for(let j=1;j<6;j++)m.box(l+w*j/6,y,2.649,.059,h,.084,oak)
    if(fine)m.box(x,hi-.189,2.682,w,.048,.057,soot)
  }else{
    m.box(x,lo+.329,2.651,w,.073,.124,soot)
    for(let j=1;j<4;j++)m.box(l+w*j/4,y,2.644,.04,h,.069,oak)
    if(fine)m.box(x,hi-.209,2.661,w,.043,.074,elm)
  }
}

export function rowFacade(m,p,fine){
  m.face(0,0,-p.inset)
  doorway(m,p,fine)
  baseCourse(m,p,fine)
  if(p.style===1){
    m.box(1.5,2.991,2.704,3.21,.336,.081,oak)
    m.box(1.5,3.147,2.731,3.244,.079,.128,soot)
    for(const u of [-.038,1.497,3.031])m.box(u,1.733,2.724,.119,2.782,.116,soot)
  }
  for(let i=0;i<p.windows.length;i++)windowBay(m,p,i,fine)
}
