// Outside the main wall (+2.70). The last .11 m before the roadside
// stands is kept clear. All heights include the existing stone apron.
const ink=0x493124,oak=0x724630,elm=0x996543,stone=0x81796c
const signs=[-1,1]

export function rowPorch(p,output){
  const emit=(kind,x,z,...args)=>output(kind,x,z-(p.style===0||p.style===4?p.inset:0),...args)
  const {style,door,half,head}=p
  function post(x,z,w,beam,left,right){
    const span=style===3?.463:.578
    emit('post',x,z,w,w,beam+.086,.084)
    emit('capital',x,z,w+.116,w+.072,beam+.002,beam-.11)
    // Only exposed shoulders under the beam need separate contacts.
    if(left)emit('leftBrace',x-span/2,z,span,.131,beam+.017,beam-.419)
    if(right)emit('rightBrace',x+span/2,z,span,.131,beam+.017,beam-.419)
  }
  switch(style){
    case 0:
      // A single projecting lintel, barely proud of the jambs.
      emit('brow',door,2.847,2*half+.606,.358,head+.312,head+.156)
      break
    case 1:
      // Three open bays. The inner two columns line up with the end
      // stile of the doorway and the meeting stile of the tall windows.
      for(const x of [-3.162,-.171,1.497,3.162])
        post(x,3.425,.212,3.268,x!==-3.162,x!==3.162)
      emit('tie',0,3.425,6.746,.201,3.566,3.268)
      emit('pent',0,3.172,6.924,1,3.944,3.302)
      break
    case 2:
      // The deep reveal is left completely open. A low masonry seat
      // hugs the blind base of the wall below the horizontal light.
      emit('seat',1.59,2.973,3.188,.566,.566,.084)
      break
    case 3:
      for(const s of signs)post(door+s*1.286,3.405,.346,2.768,s>0,s<0)
      emit('tie',door,3.405,3.07,.257,3.062,2.768)
      emit('gable',door,3.172,3.296,1,3.966,2.859)
      break
    case 4:
      // The masonry returns continue the edges of the recessed portal.
      for(const s of signs)emit('pier',door+s*1.176,3.173,.38,.754,3.09,.084)
      emit('coping',door,3.133,2.902,.912,3.329,2.994)
      break
    case 5:
      // Extend the sill into a working counter. The entrance alongside
      // has neither a projecting column nor a lowered roof in its path.
      emit('counter',.9175,3.302,2.323,.544,1.037,.084)
      for(const x of [-.338,3.176])post(x,3.412,.178,2.497,false,false)
      emit('tie',1.419,3.412,3.78,.156,2.734,2.497)
      emit('pent',1.446,3.166,3.986,1.012,3.118,2.45)
      break
  }
}

// Parameterise a slope from its low left corner, looking up the fall
// line. The same cross-section works for the two verges of a gate and
// for a shed. The tile crests stay within 4 cm of the contact plane.
function boards(m,at,width,run,fine){
  // The working hatch has a light board awning with exposed laps.
  const n=fine?4:1
  for(let j=0;j<n;j++){
    const t=j/n,v=(j+1)/n,a=at(0,t,.022),b=at(1,t,.022)
    m.quad('wood',j===2?elm:0x865c3e,a,b,at(1,v,.005),at(0,v,.005),[0,t,width*.48,v])
    m.quad('wood',ink,at(0,t,j?.005:-.079),at(1,t,j?.005:-.079),b,a)
    for(const s of [0,1]){
      const l=s?t:v,r=s?v:t
      m.quad('wood',oak,at(s,l,-.079),at(s,r,-.079),at(s,r,s?.005:.022),at(s,l,s?.022:.005))
    }
  }
  m.quad('wood',oak,at(1,0,-.079),at(0,0,-.079),at(0,1,-.079),at(1,1,-.079),[0,0,width*.54,run])
  if(fine)for(let i=0;i<7;i++){
    const s=(i+.4)/6.8
    m.beam(at(s,.02,.023),at(s,.97,.023),.068,.025,oak,'wood',true)
    m.beam(at(s,.04,-.113),at(s,.94,-.113),.083,.095,elm,'wood',true)
  }
}

export function slope(m,at,width,run,fine,tint){
  const n=fine?Math.ceil(width/.214):1
  const profile=fine?[[0,.005],[.29,.005],[.411,.034],[.54,.039],[.698,.005],[1,.005]]:
    [[0,.021],[1,.021]]
  const a=at(0,0,-.079),b=at(1,0,-.079),c=at(1,1,-.079),d=at(0,1,-.079)
  m.quad('wood',oak,b,a,d,c,[0,0,width*.54,run])
  for(const s of [0,1]){
    const lo=s?0:1,hi=1-lo
    m.quad('wood',ink,at(s,lo,-.079),at(s,hi,-.079),at(s,hi,profile[0][1]),at(s,lo,profile[0][1]))
  }
  for(let j=0;j<n;j++)for(let k=1;k<profile.length;k++){
    const [i,h]=profile[k-1],[l,v]=profile[k],u=(j+i)/n,r=(j+l)/n
    const p=at(u,0,h),q=at(r,0,v)
    m.quad('tiles',tint,p,q,at(r,1,v),at(u,1,h),[u*width*.63,0,r*width*.63,run*.68])
    m.quad('tiles',0x55564f,at(u,0,-.079),at(r,0,-.079),q,p,[0,0,(r-u)*width,.1])
  }
  m.beam(at(.01,.05/run,-.124),at(.99,.05/run,-.124),.098,.091,ink,'wood',true)
  if(fine)for(let i=1;i<n;i+=2)
    m.beam(at(i/n,.058,-.122),at(i/n,.98,-.122),.092,.092,elm,'wood',true)
}

export function shed(m,boarded,x,z,w,d,top,base,fine){
  const low=base+.22,high=top-.04
  const at=(s,t,h)=>[x+w*(s-.5),low+(high-low)*t+h,z+d*(.5-t)]
  if(boarded)boards(m,at,w,d,fine)
  else slope(m,at,w,d,fine,0x636564)
  // The inner plate is tenoned into the front wall.
  m.box(x,high-.193,z-d/2+.089,w-.238,.166,.179,ink)
  for(const s of [.019,.981])m.beam(at(s,.049,-.127),at(s,.946,-.127),.124,.159,oak,'wood',true)
}

function gate(m,x,z,w,d,top,base,fine){
  const edge=base+.22,peak=top-.04,face=z+d/2
  for(const s of signs){
    const at=(u,t,h)=>[x+s*w*(1-t)/2,edge+(peak-edge)*t+h,z+s*d*(.5-u)]
    slope(m,at,d,w/2,fine,0x545959)
    for(const v of [face-.084,z-d/2+.145])
      m.beam([x+s*(w/2-.075),edge-.092,v],[x,peak-.124,v],.136,.147,ink,'wood',true)
    // The pair of side purlins are supported by the gate's head beam.
    m.box(x+s*1.374,edge-.018,z,.144,.259,d-.092,oak)
  }
  m.box(x,peak-.026,z,.146,.132,d,0x484844,'tiles')
  // Plastered tympanum tucked behind the two dark verge boards.
  const l=[x-w/2+.113,edge-.04,face-.205],r=[x+w/2-.113,edge-.04,face-.205]
  const apex=[x,peak-.094,face-.205],rear=p=>[p[0],p[1],p[2]-.105]
  m.quad('lime',0xc6b697,l,r,apex,apex,[0,0,1.65,0,.825,.46,.825,.46])
  m.quad('lime',0xc6b697,rear(r),rear(l),rear(apex),rear(apex))
  m.box(x,(peak+edge)/2-.081,face-.147,.168,peak-edge+.089,.163,ink)
  m.box(x,edge+.021,face-.171,w-.108,.123,.172,oak)
  for(const s of signs){
    m.beam([x+s*.857,edge+.048,face-.143],[x+s*.075,peak-.21,face-.143],.107,.099,oak)
    if(fine){
      m.box(x+s*.56,edge+.285,face-.161,.083,.516,.089,elm)
      m.box(x+s*.106,edge+.142,face-.116,.114,.149,.143,elm)
    }
  }
  if(fine)m.box(x,peak-.24,face-.104,.51,.091,.116,elm)
}

function shaft(m,style,x,z,w,d,top,base,fine){
  const gate=style===3,foot=gate?.676:style===1?.377:.26
  const width=gate?.241:style===1?.167:.134
  m.box(x,(base+foot)/2,z,w,foot-base,d,gate?0x79756c:stone,'stone')
  m.box(x,(foot+top)/2,z,width,top-foot,width,gate?0x783923:oak)
  if(fine){
    m.box(x,foot+.023,z,w-.012,.061,d-.012,ink)
    m.box(x,foot-.115,z,w+.009,.066,d+.009,0x625b50,'stone')
  }
}

function wing(m,x,z,w,d,top,base,fine){
  const h=top-base
  m.box(x,(base+top)/2,z,w-.076,h,d-.04,0x817e73,'stone')
  m.box(x,(base+.568)/2,z,w,.568-base,d,0x70695e,'stone')
  m.box(x,.621,z,w-.012,.11,d-.009,0x9d9180,'stone')
  m.box(x,top-.159,z,w,.146,d,0x625c55,'stone')
  if(!fine)return
  // Bond the end of each return into the next course. Long headers
  // alternate with paired stretchers around a lighter inset panel.
  const front=z+d/2-.018
  for(let j=0;j<12;j++){
    const y=.765+j*.177
    for(const s of signs){
      const v=j%2?.341:.187
      m.box(x+s*.155,y,front-v/2,.014,.165,v,0x746f64,'stone')
    }
    if(j%2)m.box(x,y,front,.313,.165,.025,0x8a8377,'stone')
    else for(const s of signs)m.box(x+s*.081,y,front,.151,.165,.024,0x78736b,'stone')
  }
  for(const s of signs){
    const u=x+s*.156
    m.box(u,1.764,z-.105,.015,1.941,.406,0xc1b7a3,'lime')
    for(const k of signs){
      m.box(u,1.764+k*.977,z-.105,.038,.062,.446,stone,'stone')
      m.box(u,1.764,z-.105+k*.204,.038,1.962,.043,stone,'stone')
    }
  }
}

function counter(m,x,z,w,d,top,base,fine){
  m.box(x,top-.052,z,w,.104,d,0xa06e45)
  m.box(x,top-.143,z+.183,w-.066,.081,.089,ink)
  for(const s of signs){
    const u=x+s*(w/2-.133)
    m.box(u,.507,z+.143,.128,.846,.134,oak)
    m.box(u,.167,z+.143,.174,.166,.184,stone,'stone')
    m.box(u,.87,z,.109,.124,d-.024,oak)
    if(fine)m.beam([u,.59,z+.14],[u,.88,z-.203],.086,.085,elm)
  }
  // The low shelf and two open ends are visible from the lane.
  m.box(x,base+.177,z+.039,w-.177,.067,.342,oak)
  m.box(x,.568,z-.144,w-.173,.674,.056,0x805537)
  if(fine){
    m.box(x,.58,z+.024,.059,.677,.359,ink)
    m.box(x+w*.217,.56,z+.021,w*.421,.047,.35,elm)
    for(const s of signs)m.box(x+s*.477,.818,z+.189,.307,.061,.081,elm)
  }
}

export function rowPorchArt(m,p,fine,knee){
  m.face(0)
  rowPorch(p,(kind,x,z,w,d,top,base)=>{
    const h=top-base,y=(top+base)/2
    switch(kind){
      case 'brow':
        m.box(x,y-.021,z-.029,w-.163,h-.042,d-.058,oak)
        m.box(x,top-.031,z,w,.062,d,0x635e52,'stone')
        if(fine)for(const s of signs)m.box(x+s*(p.half+.093),y,z+.092,.147,.11,.163,ink)
        break
      case 'seat':
        m.box(x,y-.05,z-.056,w-.182,h-.1,d-.112,0x8a8677,'stone')
        m.box(x,top-.059,z,w,.118,d,0xaaa18d,'stone')
        if(fine){
          for(const u of [x-w/2+.249,x+.338,x+w/2-.262])
            m.box(u,y-.053,z+.167,.276,h-.106,.143,0x787568,'stone')
          m.box(x-.427,y-.048,z+.179,1.126,.271,.039,0x9b9688,'lime')
        }
        break
      case 'post':shaft(m,p.style,x,z,w,d,top,base,fine);break
      case 'capital':
        m.box(x,y,z,w,h,d,ink)
        if(fine)m.box(x,base+.017,z,w-.056,.047,d+.021,elm)
        break
      case 'leftBrace':
      case 'rightBrace':{
        const a=kind==='leftBrace'?-w/2:w/2
        knee(m,fine,x-a,z,2*a,top)
        break
      }
      case 'tie':
        m.box(x,y,z,w,h,d,ink)
        if(fine){
          m.box(x,base+.049,z+d/2,w-.08,.041,.044,elm)
          m.box(x,top-.046,z+d/2,w-.053,.066,.037,oak)
        }
        break
      case 'pent':shed(m,p.style===5,x,z,w,d,top,base,fine);break
      case 'gable':gate(m,x,z,w,d,top,base,fine);break
      case 'pier':wing(m,x,z,w,d,top,base,fine);break
      case 'coping':
        m.box(x,y-.036,z,w-.221,h-.074,d-.104,0x736c61,'stone')
        m.box(x,top-.114,z,w-.086,.074,d-.053,0xb1a283,'stone')
        m.box(x,top-.049,z,w,.098,d,0x656962,'stone')
        if(fine)for(const s of signs){
          m.box(x+s*1.177,y+.019,z+d/2-.084,.421,.156,.152,0x908579,'stone')
          m.box(x+s*.697,y-.039,z+d/2-.057,.121,.137,.091,0x574939)
        }
        break
      case 'counter':counter(m,x,z,w,d,top,base,fine);break
    }
  })
}
