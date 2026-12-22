import {motifUV} from './inlay.js'
// Front elevation in metres, +Z towards the street. The inked recess,
// tapered ridge and cut edges share a profile so the curls cast real shadows.
const {sin,cos,PI,hypot}=Math
const wood='detail:wood',bronze='detail:gilt',dark=0x41271e
// Stain, ground pigment, rubbed rim, petal count, lintel half opening.
const designs={
  noodles:[0x874127,0x433228,0xb67b45,5,1.44],
  stage:[0x982e1d,0x254b49,0xd9a451,8,2.64],
  silk:[0x834139,0x4a2731,0xdcb374,6,1.22],
  inn:[0x684331,0x274d4b,0x9e9d70,4,1.754],
  herbs:[0x405345,0x163b36,0xc39550,5,1.047],
  feast:[0xa53924,0x602418,0xe5ae59,10,1.83],
  wine:[0x632e22,0x352720,0xb4844b,6,1.4],
  cake:[0x984f31,0x523828,0xd4a465,7,1.44]
}

function flower(m,x,y,z,r,n,rim){
  const p=(a,l,h)=>[x+cos(a)*r*l,y+sin(a)*r*l,z+h*r]
  const tri=(a,b,c,col)=>m.quad(bronze,col,a,b,c,c)
  for(let i=0;i<n;i++){
    const a=2*PI*i/n,d=PI/n
    const v=p(a,.1,0),mid=p(a,.63,.22),tip=p(a,1+.034*sin(7*i),.03)
    const l=p(a-d*.87,.68,.009),h=p(a+d*.87,.68,.009)
    tri(v,l,mid,rim);tri(mid,l,tip,0xba8044)
    tri(mid,tip,h,rim);tri(v,mid,h,0x93512a)
    tri(p(a-d,.24,.136),p(a+d,.24,.136),[x,y,z+r*.39],0xebc886)
  }
}

function scroll(m,x,y,z,points,r,stain,rim){
  let previous,len=0
  for(let i=0;i<points.length;i++){
    const [u,v,scale=1]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)]
    const dx=b[0]-a[0],dy=b[1]-a[1],w=r*scale/hypot(dx,dy)
    const p=(k,h)=>[x+u-dy*k*w,y+v+dx*k*w,z+h]
    const row=[p(-1,-.066),p(-1,0),p(-.25,.014),p(.25,.014),p(1,0),p(1,-.066)]
    if(previous){
      const next=len+.48*hypot(u-a[0],v-a[1])
      for(let j=0;j<6;j++){
        const k=(j+1)%6
        m.quad(wood,j===2?rim:j===5?dark:stain,previous[j],row[j],row[k],previous[k],
          [len,j*r,next,(j+1)*r],j===0||j===4?.64:1)
      }
      len=next
    }
    previous=row
  }
  // The root disappears into the rail. The free tip has a closed end.
  m.quad(wood,stain,previous[0],previous[5],previous[4],previous[1],[0,0,r,.065])
  m.quad(wood,rim,previous[1],previous[4],previous[3],previous[2],[0,0,r,.014])
}

function bracket(m,x,y,z,dir,k,[stain,ground,rim,n]){
  // The S-curve starts in the post and returns into the underside of
  // the lintel. The two inner curls reverse their cut on opposite jambs.
  const carve=(path,r,tint=stain,d=0)=>scroll(m,x,y,z+d,
    path.map(([u,v,w])=>[dir*u*k,-v*k,w]),r*k,tint,rim)
  carve([[0,.52,1.4],[.14,.51],[.2,.48],[.228,.41],[.22,.328],[.245,.269],
    [.31,.235],[.451,.219],[.53,.19],[.584,.124],[.63,.078],[.757,.06],[.8,-.04]],.041)
  carve([[.119,-.013],[.119,.296],[.15,.368],[.224,.388],[.302,.364],[.337,.307],
    [.331,.241],[.283,.184],[.222,.158],[.171,.18,.78],[.159,.223,.66],[.192,.249,.5]],.033,ground,.014)
  carve([[.438,-.03],[.5,.042],[.511,.101],[.478,.157],[.389,.17],[.33,.128,.9],
    [.338,.077,.78],[.381,.056,.67],[.407,.091,.5]],.028,stain,.011)
  m.box(x+dir*.084*k,y-.26*k,z-.043,.099*k,.59*k,.104,stain,wood)
  m.box(x+dir*.086*k,y-.54*k,z-.043,.153*k,.057,.127,ground,wood)
  m.box(x+dir*.086*k,y-.564*k,z-.043,.147*k,.015,.131,rim,wood)
  m.box(x+dir*.23*k,y-.28*k,z-.018,.127*k,.116*k,.067,stain,wood)
  flower(m,x+dir*.23*k,y-.28*k,z+.026,.094*k,n,rim)
}

// The four rails meet at the stiles. Moulding and hardware are a near
// layer, but the recessed boards remain visible after the detail cut.
export function wainscot(m,kind,x,y,z,w,h){
  const [stain,ground,rim,n]=designs[kind]
  const count=Math.max(2,Math.round(w/1.26)),step=w/count
  for(let i=0;i<count;i++){
    const px=x+step*(i+.5-count/2)
    m.box(px,y,z,step-.015,h,.049,ground)
    m.box(px,y,z+.023,step-.124,h-.103,.028,stain,wood)
    for(const s of [-1,1]){
      m.box(px,y+s*(h/2-.039),z+.036,step-.099,.019,.023,rim,wood)
      m.box(px+s*(step/2-.049),y,z+.036,.018,h-.06,.023,rim,wood)
      m.box(px+s*(step/2-.137),y,z+.043,.024,h*.41,.024,dark,wood)
      m.box(px+s*step*.235,y,z+.044,step*.259,.016,.02,rim,wood)
    }
    m.panel('inlay',px,y,z+.039,step-.146,h-.117,0xd6a575,motifUV(kind,true))
    flower(m,px,y,z+.042,h*.163,n,rim)
  }
}

export function lintel(m,kind,eave){
  const design=designs[kind], [stain,ground,rim,n,door]=design
  const special=['wine','silk','herbs'].includes(kind)
  const post=special?4.903:4.864
  const y=2.927,depth=special?.192:.113
  for(const s of [-1,1]){
    const x=s*door
    const start=Math.max(door+.137,kind==='wine'?1.983:kind==='inn'?2.205:1.637)
    const w=post-.15-start,px=s*(start+w/2)
    // Recess the ground between two narrow fillets. The ornament is laid
    // behind the lamp hook and turns back towards the end of the beam.
    m.box(px,y,depth,w,.381,.067,ground)
    for(const t of [-1,1]){
      m.box(px,y+t*.177,depth+.039,w+.04,.032,.049,stain,wood)
      m.box(px,y+t*.147,depth+.042,w-.03,.013,.021,rim,wood)
      m.box(px+t*w*.49,y,depth+.036,.037,.317,.04,stain,wood)
    }
    // Divide long spans at the central joint to keep blossoms round.
    const count=w>2.5?3:2,span=(w-.087)/count
    for(let j=0;j<count;j++){
      m.panel('inlay',px+span*(j+.5-count/2),y,depth+.035,span,.266,0xfff5e8,motifUV(kind))
    }
    for(const t of [-1,1]){
      const a=px+t*(w*.5-.179)
      m.box(a,y,depth+.045,.204,.24,.048,ground,wood)
      flower(m,a,y,depth+.071,.103,n,rim)
    }
    const dz=special?.768:.959
    for(const u of [x,post*s]){
      const top=eave-(special?.357:.367)
      m.box(u,top,dz,.175,.143,.032,ground,wood)
      flower(m,u,top,dz+.018,.066,n,rim)
      // Joint straps, collars and the exposed wedge below the end grain.
      m.box(u,top-.09,dz-.095,.217,.044,.152,stain,wood)
      m.box(u,top-.119,dz-.095,.162,.018,.133,rim,wood)
      m.box(u,top-.154,dz-.098,.095,.06,.109,ground,wood)
    }
    const rich=kind==='stage'||kind==='feast'
    // Swags and side drapes hang in front of the inside scrolls.
    const setback=kind==='stage'||kind==='silk'||kind==='wine'||kind==='herbs'
    bracket(m,x,2.608,setback?.012:.158,-s,rich?1.07:kind==='herbs'?.65:.86,design)
    bracket(m,s*post,2.608,.151,-s,rich?.96:.82,design)
    // Keep the opening clear of scroll ends on the hanging couplets.
    if(kind!=='inn'&&kind!=='stage'&&kind!=='silk')bracket(m,x,2.608,.149,s,.73,design)
  }
}

export function carvedScreen(m,kind,x,w,s){
  const [stain,ground,rim,n]=designs[kind]
  const count=kind==='feast'?5:kind==='inn'?4:3
  const width=w-.245,unit=width/count,base=1.054,height=1.464
  const top=base+height,cy=(base+top)*.5,z=-.099
  const u=s<0?.003:.997
  m.panel('mulberry',x,cy,-.163,width,height,0xffeed6,[u,.005,1-u,.995])
  for(const y of [base,top])m.box(x,y,z,width+.15,.089,.193,stain)
  for(let i=0;i<=count;i++)m.box(x-width*.5+i*unit,cy,z,.065,height,.126,stain)
  for(let i=0;i<count;i++){
    const px=x-width*.5+(i+.5)*unit,a=unit/2-.047
    const stick=(u,v,j,k,d=.022,c=ground)=>m.beam([px+u,cy+v,z],[px+j,cy+k,z],.044,d,c,wood)
    for(const t of [-1,1]){
      stick(a*t,-.697,a*t,.697,.017,rim)
      for(const h of [.462,.563])stick(-a,h*t,a,h*t,.027,stain)
      for(const k of [-1,0,1])stick(k*a*.62,.562*t,k*a*.62,.70*t,.025,stain)
      if(kind==='inn'){
        stick(a*t*.67,-.462,a*t*.67,.462)
        stick(-a,.328*t,a,.328*t)
        stick(-a,.26*t,a,.26*t,.014,stain)
      }else if(kind==='stage'){
        stick(a*t,0,0,.467,.028,stain)
        stick(a*t,0,0,-.467,.028,stain)
        stick(a*t*.64,0,0,.304,.018,rim)
        stick(a*t*.64,0,0,-.304,.018,rim)
      }else{
        stick(a*t*.86,0,0,.22)
        stick(a*t*.86,0,0,-.22)
        stick(a*t,.23,0,.46)
        stick(a*t,-.23,0,-.46)
      }
    }
    stick(0,-.462,0,.462,.026,stain)
    stick(-a,0,a,0,.026,stain)
    m.box(px,cy,z+.023,.108,.111,.038,ground,wood)
    flower(m,px,cy,z+.042,.052,n,rim)
  }
  wainscot(m,kind,x,.645,-.071,width,.553)
}
