// The same cuts are used for the paper, the daylight slots and the wall.
// Keep the panel faces inside the jambs and leave the door axis unobstructed.
const ash=0x766f63,stone=0x928677,ink=0x503326,oak=0x785039,elm=0x9d7046,red=0x814433
const signs=[-1,1],floor=.146

function entrance(m,p,z,fine){
  const {style,door,half,recess,head,outer}=p
  const color=[oak,ink,ink,red][style],back=z-recess
  const size=style===1?.145:.111
  m.box(door,head+.077,back-.024,2*half+2*size+.083,.154,.217,color)
  m.box(door,.159,back-.056,2*half,.035,.166,style===2?ash:oak,style===2?'stone':'wood')
  for(const s of signs){
    const x=door+s*(half+size/2)
    m.box(x,(head+floor)/2,back-.041,size,head-floor,.216,color)
    if(fine){
      m.box(x,.299,back-.037,size,.306,.237,ash,'stone')
      m.box(x,head-.138,back+.066,size,.056,.054,elm)
    }
  }
  if(!recess){
    if(style===1)m.box(door,head+.201,z+.019,2*half+.482,.104,.171,oak)
    if(style===0&&fine)for(const s of signs)
      m.box(door+s*(half-.142),head+.079,z+.104,.083,.071,.063,ink)
    return
  }
  // The deeper entries are lined with masonry. The shorter rebate under
  // a projecting gable has a single timber casing instead.
  const deep=style===2,span=half+.22,t=deep?.165:.11
  const layer=deep?'stone':'wood',jamb=deep?ash:color
  m.box(door,outer+.081,z+.008,2*(span+t)+.085,.162,.224,jamb,layer)
  for(const s of signs){
    m.box(door+s*(span+t/2),(outer+floor)/2,z+.012,t,outer-floor,.182,jamb,layer)
    if(deep){
      m.box(door+s*(half+.038),.452,z-recess/2,.074,.612,recess,stone,'stone')
      if(fine){
        m.box(door+s*(half+.038),head+.148,z-recess/2,.074,.126,recess,ink)
        m.box(door+s*(span+t/2),outer-.096,z+.047,t+.057,.192,.225,stone,'stone')
      }
    }
  }
  if(deep){
    m.box(door,outer-.022,z-recess/2,span*2,.055,recess,oak)
    if(fine)for(let i=-2;i<=2;i++)
      m.box(door+i*half*.438,outer-.083,z-recess/2,.082,.103,recess,ink)
  }else{
    // Exposed ends of the short lintel pins under the side roof.
    for(const s of signs)m.box(door+s*(span-.224),outer+.082,z+.134,.107,.097,.098,elm)
  }
}

function plinth(m,p,z,fine){
  const {type,style,width,door,half,recess}=p
  const span=half+(recess?.22:0),gallery=style===1
  const top=gallery?.34:type===18?.711:type===2?.616:style===2?.521:.418
  const sections=p.inset?[[-width/2,door-span,-p.inset],[door+span,p.cut,-p.inset],[p.cut,width/2,0]]:
    [[-width/2,door-span,0],[door+span,width/2,0]]
  for(const [a,b,offset] of sections){
    m.face(0,0,offset)
    const x=(a+b)/2,w=b-a
    m.box(x,(top+floor)/2,z+.026,w,top-floor,.083,ash,'stone')
    if(gallery)continue
    m.box(x,top+.03,z+.034,w,.06,.128,type===18?ink:stone,type===18?'wood':'stone')
    if(!fine||type!==18&&type!==2)continue
    const n=Math.ceil(w/(type===18?.591:1.063))
    for(let i=0;i<n;i++){
      const u=a+(i+.5)*w/n
      m.panel('stone',u,(top+floor)/2,z+.069,w/n-.014,top-floor-.015,
        [0x897d6e,0x88786b,0x807469][i%3],[u*.61,0,(u+w/n)*.61,top-floor])
    }
  }
  m.face(0)
}

function sheet(m,{id,x,y,w,h},z,color){
  const span=Math.min(.97,w/h*.484),u=id*2+(1-span)*(id%2?.77:.26)
  m.panel('room',x,y,z,w,h,color,[u,.016,u+span,.984])
  m.face(2)
  m.panel('room',-x,y,.015-z,w,h,0xd5c5ae,[u+span,.016,u,.984])
  m.face(0)
}

function shutters(m,l,r,lo,hi,z,fine){
  const n=fine?Math.ceil((r-l)/.243):2,y=(lo+hi)/2,w=(r-l)/n
  // One continuous backing keeps the joints dark from either room.
  m.box((l+r)/2,y,z-.098,r-l,hi-lo,.043,ink)
  for(let i=0;i<n;i++){
    const color=[0x795139,0x805a40,0x916644,0x84583a][i%4]
    m.box(l+(i+.5)*w,y,z-.061,w-.008,hi-lo,.045,color)
  }
  const d=(hi-lo)*.306
  for(const s of signs)m.box((l+r)/2,y+s*d,z-.014,r-l,.084,.063,ink)
  if(!fine)return
  m.beam([l+.09,y-d,z-.013],[r-.09,y+d,z-.013],.046,.058,oak)
  m.box(r-.164,y,z+.027,.211,.044,.046,elm)
  m.box(r-.215,y,z+.055,.032,.038,.029,ink)
}

// Slender sliding leaves with a high band of small lights. Each bottom
// rail is let into the timber skirt directly below its own opening.
function leaves(m,l,r,lo,hi,z,fine,base){
  const n=Math.max(2,Math.round((r-l)/.635)),w=(r-l)/n
  const rail=hi-(hi-lo)*.292,bottom=base+.18
  m.box((l+r)/2,(lo+bottom)/2,z+.023,r-l,lo-bottom,.078,oak)
  m.box((l+r)/2,bottom,z+.048,r-l,.074,.091,ink)
  m.box((l+r)/2,rail,z-.023,r-l,.056,.09,oak)
  for(let i=0;i<n;i++){
    const u=l+(i+.5)*w
    if(i)m.box(l+i*w,(hi+bottom)/2,z+.006,.066,hi-bottom,.117,ink)
    if(!fine)continue
    m.box(u,(lo+bottom)/2,z+.069,w-.115,lo-bottom-.18,.033,elm)
    for(const s of signs)m.box(u+s*w*.161,(hi+rail)/2,z-.039,.029,hi-rail,.071,oak)
    m.box(u,(lo+rail)/2,z-.032,.032,rail-lo,.074,elm)
    m.box(u,lo+.187,z-.03,w,.037,.066,oak)
  }
}

// Large linked diamonds meet at the mid-line. The outer edges of the
// last two diamonds end directly in the jambs, without a half repeat.
function diamonds(m,l,r,lo,hi,z,fine){
  const count=Math.max(2,Math.round((r-l)/.762))
  const w=(r-l)/count,y=(lo+hi)/2,h=(hi-lo)*.391
  for(const s of signs)m.box((l+r)/2,y+s*h,z-.021,r-l,.058,.082,ink)
  for(let i=0;i<count;i++){
    const x=l+w*(i+.5)
    for(const s of signs)for(const t of signs)
      m.beam([x+s*w/2,y,z-.031],[x,y+t*h,z-.031],.072,.041,oak)
    if(fine){
      m.box(x,y,z-.044,.026,h*2,.054,elm)
      m.box(x,y,z-.017,w,.033,.069,oak)
      for(const s of signs)m.box(x,y+s*(hi-lo)*.446,z-.039,.05,(hi-lo)*.108,.063,ink)
    }
  }
}

// Alternating long and short returns form a stepped key around a clear
// central light. The bent ends enter the stiles instead of floating.
function keywork(m,l,r,lo,hi,z,fine){
  const w=r-l,h=hi-lo,x=(l+r)/2,y=(lo+hi)/2
  for(const s of signs){
    const a=x+s*w*.326,b=x+s*w*.154
    m.box(a,y,z-.017,.055,h,.088,red)
    if(fine)m.box(x+s*w*.412,y,z-.046,.03,h*.226,.054,elm)
    for(const t of signs){
      const v=y+t*h*.294
      m.box((a+b)/2,v,z-.03,Math.abs(a-b)+.034,.044,.078,oak)
      m.box(b,y+t*h*.395,z-.03,.044,h*.211,.078,oak)
      if(fine)m.box(x+s*w*.413,y+t*h*.113,z-.026,w*.174,.038,.072,oak)
    }
  }
  if(fine)m.box(x,y,z-.049,.036,h,.054,oak)
}

function bay(m,p,cut,light,z,fine,base){
  const [l,r,lo,hi,kind]=cut
  const x=(l+r)/2,w=r-l,y=(lo+hi)/2,h=hi-lo
  const gallery=p.style===1,deep=p.style===2
  const color=gallery?ink:p.style===3?red:oak
  const foot=gallery?base+.166:lo-.041
  for(const u of [l,r])m.box(u,(hi+foot)/2,z-.036,.101,hi-foot,.221,color)
  m.box(x,hi,z-.035,w+.153,.112,.234,color)
  const masonry=deep||p.type===18&&!gallery
  m.box(x,lo,z-.004,w+.161,.12,.316,masonry?stone:color,masonry?'stone':'wood')
  if(kind==='boards')return shutters(m,l,r,lo,hi,z,fine)
  sheet(m,light,z-.102,[0xd9cdae,0xeddcbb,0xc9bea3,0xe6cfaa][p.style])
  if(kind==='leaves')return leaves(m,l,r,lo,hi,z,fine,base)
  if(kind==='step')return keywork(m,l,r,lo,hi,z,fine)
  if(kind==='lozenge')return diamonds(m,l,r,lo,hi,z,fine)
  if(kind==='bars'){
    const n=Math.ceil(w/(fine?.175:.325))
    for(let i=1;i<n;i++)m.box(l+i*w/n,y,z-.039,.041,h,.076,ink)
    if(h>1)m.box(x,lo+.35,z-.018,w,.053,.079,oak)
  }else{
    // A pair of crossing rails bounds the small central paper square.
    const d=Math.min(.135,w*.14)
    for(const s of signs){
      m.box(x+s*d,y,z-.034,.048,h,.087,oak)
      m.box(x,y+s*d,z-.014,w,.049,.086,oak)
      if(fine&&h>1.5)m.box(x,y+s*h*.359,z-.041,w,.038,.06,elm)
    }
  }
}

function storey(m,p,cuts,lights,z,fine,base){
  if(p.style===1){
    const l=cuts[0][0],r=cuts.at(-1)[1],hi=cuts[0][3]
    m.box((l+r)/2,hi+.105,z+.017,r-l+.251,.116,.146,oak)
  }
  for(let i=0;i<cuts.length;i++)bay(m,p,cuts[i],lights[i],z,fine,base)
}

export function laneFacade(m,p,fine,replaceWindows=false){
  const z=p.depth/2
  m.face(0,0,-p.inset)
  entrance(m,p,z,fine)
  plinth(m,p,z,fine)
  if(replaceWindows){
    // The carved leaves still use the original two-sided lit paper.
    for(const light of p.lightFaces[0])sheet(m,light,z-.102,p.style===2?0xc9bea3:0xd9cdae)
  }else storey(m,p,p.windows,p.lights,z,fine,floor)
  if(!p.upper)return
  // The exposed floor edge and its drip board continue behind the gallery.
  m.box(0,3.839,z+.015,p.width,.196,.119,ink)
  if(fine)m.box(0,3.95,z+.041,p.width,.057,.137,elm)
  storey(m,p,p.upper,p.upperLights,z,fine,3.946)
}
