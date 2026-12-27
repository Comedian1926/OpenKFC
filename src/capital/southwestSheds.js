import {rng} from '../craft.js'

// Dimensions are the full eaves in the shed's own frame. The front (+Z)
// faces the yard. Clamp overhanging feet to the edge of the last course.
const oak=0x583b29,elm=0x8d603e,ink=0x3e2b21,rock=0x827464
const signs=[-1,1]
export function shedHeight({kind,d},u,v){
  const t=Math.max(-1,Math.min(1,2*v/d))
  return kind==='wood'?2.46-.36*t:Math.abs(v)<=.072?3.16:3.16-.82*Math.abs(t)
}

// A closed roof slab, including both cut verges. Use the grain along
// the fall of the straw and the tile map across the rolls.
function pitch(m,a,front,rear,yf,yr,h,thatch){
  const p=(x,down=0)=>[x,yf-down,front],q=(x,down=0)=>[x,yr-down,rear]
  const length=Math.hypot(front-rear,yr-yf)
  const uv=thatch?[0,0,0,a*3,length*.45,a*3,length*.45,0]:[0,0,a/.88,length/1.76]
  m.quad(thatch?'wood':'tiles',thatch?0xbe995e:0x838480,p(-a),p(a),q(a),q(-a),uv)
  m.quad('wood',ink,p(a,h),p(-a,h),q(-a,h),q(a,h))
  const edge=thatch?0x9e733f:oak
  m.quad('wood',edge,p(-a,h),p(a,h),p(a),p(-a),[0,0,a,.22])
  m.quad('wood',edge,q(a,h),q(-a,h),q(-a),q(a),[0,0,a,.22])
  for(const s of signs){
    const [l,r]=s>0?[p,q]:[q,p]
    m.quad('wood',edge,l(s*a,h),r(s*a,h),r(s*a),l(s*a),[0,0,length*.5,.22])
  }
}

// Bark runs back into the stack. Offset successive courses so the last
// round sits in the saddle between two logs instead of balancing on one.
function fuel(m,x,z,w,d,rows,fine,random){
  const n=Math.max(4,Math.round(w/.226)),step=w/n
  const high=.152+rows*.178
  if(!fine){
    m.box(x,(high+.15)/2,z,w,high-.15,d,0x755332)
    return
  }
  const cuts=[0xb38552,0x96683d,0xd1a56e,0xb07c49,0x855739]
  m.box(x,(high-.036)/2,z-.09,w-.055,high-.328,d-.18,ink)
  for(let j=0;j<rows;j++){
    const last=j===rows-1,skip=j%2
    const start=last?1:0,end=n-skip-(last?1:0)
    for(let i=start;i<end;i++){
      const u=x+(i+.5+.5*skip+random()*.084-.042)*step-w/2
      const y=.249+j*.178+.021*(random()-.5)
      const v=z+d/2+.142*random(),radius=step*(.446+.056*random())
      const angle=random()*6.28,cut=cuts[Math.floor(random()*cuts.length)]
      const sides=random()<.48?5:7,section=[]
      for(let k=0;k<sides;k++){
        const t=angle+k*2*Math.PI/sides,size=1-random()*.145
        section.push([u+radius*size*Math.cos(t),y+.111*size*Math.sin(t),v])
      }
      for(let k=0;k<sides;k++){
        const a=section[k],b=section[(k+1)%sides]
        m.quad('wood',k%3?oak:ink,b,a,[a[0],a[1],z-d/2],[b[0],b[1],z-d/2])
        if(k>0&&k<sides-1)m.quad('wood',cut,section[0],a,b,b)
      }
      if(random()<.4){
        const a=section[0],b=section[1]
        m.quad('wood',oak,[a[0],a[1],v+.003],[a[0]*.88+b[0]*.12,a[1]*.88+b[1]*.12,v+.003],
          [u,y,v+.003],[u,y,v+.003])
      }
    }
  }
}

// Short, overlapping courses break up the thickness at the lip. Each
// bundle runs downslope. The tenons of the cross poles bite into the mat.
function thatch(m,w,b,height,random){
  const colors=[0xc2a36d,0xd2b278,0xc09e6d,0xb99761,0xc7a776]
  for(let row=0;row<3;row++){
    const low=b*(1-row*2/3),high=low-2*b/3
    let x=-w/2
    while(x<w/2){
      let right=Math.min(w/2,x+.095+random()*.182)
      if(w/2-right<.066)right=w/2
      const tip=low+(row?.055:.005)+random()*.048,back=high+(row===2?.006:0)
      const depth=row?.033:.162+.124*random()
      const col=colors[Math.floor(random()*colors.length)]
      const rise=.028+.012*random(),offset=random()
      const pt=(u,v,dy)=>[u,height(v)+dy,v]
      const l=pt(x,tip,rise),r=pt(right,tip,rise-.007)
      const left=pt(x,back,.008),end=pt(right,back,.008)
      m.quad('wood',col,l,r,end,left,[0,offset,0,offset+.14,.78,offset+.14,.78,offset])
      m.quad('wood',row?0x86603c:col,pt(x,tip+.009,-depth),pt(right,tip+.009,-depth+.016),
        r,l,[0,0,0,.16,.24,.16,.24,0])
      m.quad('wood',0x9b7643,pt(x,back,0),pt(x,tip,-depth),l,left)
      m.quad('wood',0xb79051,pt(right,tip,-depth+.016),pt(right,back,0),end,r)
      x=right
    }
  }
  for(const v of [-.65,.07,.76]){
    const z=b*v
    m.box(0,height(z)+.027,z,w-.108,.036,.058,0x795439)
    for(const s of signs)m.box(s*(w/2-.32),height(z)+.029,z,.047,.036,.079,0xb6905a)
  }
}

function woodshed(m,part,fine){
  const {w,d}=part,a=w/2,b=d/2,l=a-.31,r=b-.31
  const height=v=>shedHeight(part,0,v),random=rng(Math.round(w*1000+d*100))
  pitch(m,a,b,-b,height(b),height(-b),.176,true)
  for(const s of signs){
    const z=s*r,y=height(z)-.232
    m.box(0,y,z,w-.32,.143,.144,oak)
    for(const x of [-l,0,l]){
      m.box(x,y/2,z,.134,y,.137,oak)
      if(!fine)continue
      m.box(x,.052,z,.215,.264,.214,rock,'stone')
      if(x)m.beam([x,y-.52,z],[x-Math.sign(x)*.46,y,z],.092,.106,elm)
    }
  }
  // Back boards, side rails and two unequal piles on a raised sill.
  m.box(0,1.113,-r,2*l-.08,2.037,.084,0x6a4a32)
  m.box(0,.036,0,2*l+.042,.232,2*r,rock,'stone')
  for(const s of signs){
    for(const y of [.46,1.12])m.box(s*l,y,0,.089,.119,2*r,elm)
    const tall=s===(w>4.3?-1:1)
    fuel(m,s*l/2,-.065,l-.205,2*r-.374,tall?7:4,fine,random)
    if(!fine)continue
    m.beam([s*l,.172,-r],[s*l,1.45,r],.072,.095,oak)
    if(tall)continue
    // Riven kindling leans against the low stack, bound above its foot.
    const x=s*l*.68
    for(let i=-4;i<=4;i++){
      const u=x+i*.049
      m.beam([u,.15,r-.044],[u-.207*s,1.05+random()*.34,r-.195],.047,.061,
        i%2?elm:0xad8051,'wood',true)
    }
    for(const h of [.462,.517])m.box(x-s*.065,h,r-.047,.505,.039,.039,0xb28b56)
  }
  if(!fine)return
  const rafters=Math.ceil(w/.49)
  for(let i=0;i<rafters;i++){
    const x=w*((i+.5)/rafters-.5)
    m.beam([x,height(b)-.19,b],[x,height(-b)-.19,-b],.075,.093,oak,'wood',true)
  }
  thatch(m,w,b,height,random)
}

// The damp line is irregular above the footing. Keep it below the sill
// and behind the projecting stones and timber of the jambs.
function weathering(m,left,right,z,random){
  const n=Math.ceil((right-left)/.19)
  let x=left,y=.62
  for(let i=1;i<=n;i++){
    const u=left+(right-left)*i/n
    const v=.346+.204*random()+.14*Math.abs(2*i/n-1)
    m.quad('stone',0x9f876a,[x,.274,z+.008],[u,.274,z+.008],[u,v,z+.008],[x,y,z+.008],
      [x,.137,u,.137,u,v/2,x,y/2])
    x=u;y=v
  }
  const blocks=Math.ceil((right-left)/.48)
  for(let i=0;i<blocks;i++){
    const span=(right-left)/blocks
    m.box(left+span*(i+.5),.156,z+.034,span-.012,.26+.052*random(),.079,
      random()<.5?0x796c5b:0x90826e,'stone')
  }
}

// Louvered drying vents above the grain boards, or an outward-tilted
// plank shutter on brackets over the blackened hearth recess.
function vent(m,x,z,w,grain,fine){
  const y=grain?1.709:1.486,h=grain?.462:.783
  m.box(x,y,z+.023,w,h,.055,0x281d16)
  for(const s of signs){
    m.box(x,y+s*h/2,z+.073,w+.157,.087,.144,oak)
    m.box(x+s*w/2,y,z+.064,.084,h,.107,oak)
  }
  if(!fine)return
  if(grain){
    for(const k of [-1,0,1])m.box(x,y+k*.107,z+.063,w,.049,.058,elm)
    m.box(x,y,z+.094,.068,h,.049,ink)
  }else{
    const count=Math.ceil(w/.16)
    for(let i=1;i<count;i++)m.box(x+w*(i/count-.5),y,z+.064,.035,h,.049,elm)
    for(const s of signs){
      const u=x+s*w*.407
      m.beam([u,y-.18,z+.082],[u,y+.214,z+.26],.045,.049,elm)
    }
    m.beam([x,y+.424,z+.059],[x,y+.176,z+.274],w+.097,.074,0x794d32,'wood',true)
  }
}

function store(m,part,fine){
  const {w,d}=part,a=w/2,b=d/2,l=a-.255,r=b-.302
  const grain=w>=5,random=rng(Math.round(w*1000))
  const wall=grain?0xcfb98a:0xb29a81,tile=grain?0x6a6e6b:0x514c45
  const spring=3.128-.82*r/b-.067
  const door=(grain?-.23:.26)*l,half=grain?.738:.515
  m.box(0,.105,0,2*l+.113,.37,2*r+.12,rock,'stone')
  // Leave the doorway open through the plaster. The closed leaves sit
  // behind the timber reveal, with a separate stone threshold in front.
  m.box(0,1.301,-r+.068,2*l,2.074,.136,wall,'stone')
  for(const s of signs){
    const end=door+s*half,width=l-s*end
    m.box((end+s*l)/2,1.298,r-.07,width,2.066,.14,wall,'stone')
    m.box(end,1.235,r+.023,.134,2.004,.15,ink)
    m.box(door+s*half*.496,1.179,r-.071,half*.984,1.813,.083,oak)
    const mid=(end+s*l)/2
    if(s<0||grain)vent(m,mid,r,Math.min(width-.359,grain?1.22:1.498),grain,fine)
    if(grain){
      m.box(mid,.66,r+.025,width-.072,.753,.072,0x795135)
      m.box(mid,1.065,r+.066,width-.048,.097,.12,ink)
    }
    m.box(s*(l-.069),1.301,0,.138,2.074,2*r-.26,wall,'stone')
    for(const t of signs)m.box(s*l,1.337,t*r,.134,2.19,.134,oak)
    const p=(z,y)=>[s*l,y,z]
    // Continue the plaster above the plate until it intersects the
    // soffit. The spring follows the roof when the depth changes.
    const ridge=p(0,3.061)
    m.quad('stone',wall,p(s*r,2.338),p(-s*r,2.338),p(-s*r,spring),p(s*r,spring))
    m.quad('stone',wall,p(s*r,spring),p(-s*r,spring),ridge,ridge)
    m.box(s*l,2.322,0,.148,.165,2*r+.153,oak)
    m.box(0,(2.211+spring)/2,s*r,2*l+.175,spring-2.211,.16,ink)
    if(fine){
      m.box(s*(l+.028),2.674,0,.11,.795,.125,elm)
      for(const t of signs){
        m.beam(p(t*r,spring-.086),p(0,2.975),.124,.143,oak)
        m.beam(p(t*r*.86,2.359),p(0,2.76),.102,.101,elm)
      }
      const n=grain?4:3,step=(half-.046)/n
      for(let j=0;j<n;j++)
        m.box(door+s*(j+.5)*step,1.189,r-.024,step-.01,1.794,.037,j%2?elm:0x765038)
      for(const y of [.483,1.173,1.917])m.box(door+s*half/2,y,r+.014,half-.059,.089,.068,oak)
      if(grain){
        m.beam([door+s*(half-.069),.503,r+.024],[door+s*.066,1.904,r+.024],.06,.093,elm)
        for(let i=1;i<width/.25;i++)m.box(mid+s*(i*.25-width/2),.66,r+.057,.038,.76,.049,oak)
      }
      m.box(door+s*.092,1.179,r+.056,.089,.159,.04,ink)
      weathering(m,Math.min(end,s*l),Math.max(end,s*l),r,random)
    }
  }
  m.box(door,2.154,r+.034,2*half+.317,.159,.178,oak)
  m.box(door,.123,r+.125,2*half+.219,.406,.272,0x998773,'stone')
  if(fine&&grain){
    // A timber locking bar held between two mortised keepers.
    m.box(door,1.181,r+.092,2*half+.291,.093,.107,0xb3844b)
    for(const s of signs)m.box(door+s*half,1.162,r+.156,.072,.196,.069,ink)
  }
  if(fine)for(const face of [1,2,3]){
    m.face((part.turn+face)%4,part.x,part.z)
    const extent=face===2?l:r,depth=face===2?r:l
    weathering(m,-extent+.052,extent-.052,depth,random)
    if(face!==2){
      if(!grain)vent(m,0,depth,extent*.91,false,true)
      else for(const s of signs)m.beam([0,.33,depth+.036],[s*extent,2.27,depth+.036],.071,.104,oak)
    }
  }
  m.face(part.turn,part.x,part.z)
  // The rolls rise above the board and terminate just inside the ridge cap.
  pitch(m,a,b,0,2.308,3.128,.114,false)
  pitch(m,a,0,-b,3.128,2.308,.114,false)
  m.box(0,3.094,0,w+.062,.132,.144,tile,'tiles')
  if(!fine)return
  const n=Math.round(w/.22)
  for(const s of signs){
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5),color=random()<.15?0x787468:grain?0x888b86:0x67706b
      const point=(k,z)=>[x+s*.058*Math.cos(k*Math.PI/3),3.127-.82*Math.abs(z)/b+.04*Math.sin(k*Math.PI/3),z]
      const v=s*(b+.022),u=s*.046
      m.quad('tiles',0x656762,point(0,v),point(1,v),point(2,v),point(3,v))
      for(let k=0;k<3;k++){
        m.quad('tiles',color,point(k+1,v),point(k,v),point(k,u),point(k+1,u),[0,0,.06,b*.55])
      }
    }
    for(const t of signs)
      m.beam([s*(a-.06),2.185,t*b],[s*(a-.06),3.005,0],.109,.141,ink,'wood',true)
  }
}

export function drawShed(m,{x,z,w,d,kind,turn=0},fine){
  m.face(turn,x,z)
  if(kind==='wood')woodshed(m,{w,d,kind},fine)
  else store(m,{x,z,w,d,kind,turn},fine)
  m.face(0)
}
