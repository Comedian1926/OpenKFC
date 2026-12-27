// North lane. The kitchen borrows a single deep eave for the doorway and
// the two service bays. Opposite it the lamp maker has an inset vestibule,
// a transverse gable and a separate hood above the papering bench.
import {northStorage} from './northStorage.js'

const ink=0x4c3024,oak=0x744631,elm=0xa06c42,ash=0xbd8a51,soot=0x423028
const signs=[-1,1],tau=Math.PI*2

// A round glazing bar let into the rails, with half-lapped joints. Its
// edges are continuous at the return so light cannot leak between chords.
function rim(m,x,y,z,r,t,d,color,fine){
  const n=fine?32:12
  function at(i,u,v){
    const a=tau*i/n
    return [x+u*Math.cos(a),y+u*Math.sin(a),z+v]
  }
  for(let i=0;i<n;i++){
    const section=[[r-t,0],[r,0],[r,d],[r-t,d],[r-t,0]]
    for(let k=1;k<section.length;k++){
      const a=section[k-1],b=section[k]
      if(k===1&&!fine)continue
      m.quad('wood',k===3?color:ink,at(i,...a),at(i+1,...a),at(i+1,...b),at(i,...b),
        [i*r*tau/n,0,(i+1)*r*tau/n,t])
    }
  }
}

export function northSash(m,style,x,y,w,h,fine){
  const low=y-h/2,high=y+h/2
  if(style==='kitchen'){
    // Two sliding leaves abut at the taller centre stile. A tied-off reed
    // shutter covers only the bottom of the half by the hearth.
    m.box(x,y,2.991,.081,h,.115,ink)
    const n=fine?4:2
    for(const s of signs){
      const u=x+s*w/4
      for(let i=1;i<n;i++)m.box(u+w*(i/n-.5)/2,y,2.974,.033,h,.065,oak)
      for(const v of [low+.164,high-.208])m.box(u,v,2.989,w/2,.041,.085,oak)
    }
    m.box(x+w*.25,low+.22,3.027,w*.458,.434,.041,0xbd8d59)
    if(fine){
      for(let j=0;j<13;j++)m.box(x+w*.25,low+.027+j*.032,3.05,w*.458,.026,.018,
        [0xba844c,0xcd9a5a,0xc58f54,0xa47648,0xb4824f][j%5])
      m.box(x+w*.25,low+.439,3.048,w*.48,.041,.053,elm)
      for(const t of [.103,.401])m.box(x+w*t,low+.224,3.058,.026,.438,.027,ink)
    }
    return
  }
  // One fixed paper leaf beside the recessed door, a smaller fan above
  // the work shelf. The two frames share the same bent split-bamboo rim.
  if(style==='moon'){
    const r=.445
    rim(m,x,y,2.955,r,.052,.085,oak,fine)
    for(const s of signs){
      m.box(x,y+s*(r+.027),2.981,w,.059,.088,ink)
      m.box(x+s*(r+.027),y,2.98,.068,h,.098,ink)
      for(const t of signs){
        m.beam([x+s*r,y+t*.256,2.986],[x+s*.256,y+t*r,2.986],.056,.039,oak)
        if(fine)for(const k of [.114,.31])
          m.box(x+s*k,y+t*(r/2+h/4),2.986,.032,h/2-r,.061,elm)
      }
    }
    if(!fine)return
    rim(m,x,y,2.969,r-.06,.012,.032,elm,true)
    // Offset muntins leave the middle of the paper light intact.
    for(const k of [-.22,-.16,.18]){
      const v=Math.sqrt((r-.061)**2-k*k)
      m.box(x+k,y,2.979,.028,2*v,.047,oak)
    }
    for(const [u,v] of [[-.12,.174],[.092,-.116]]){
      const edge=Math.sign(u)*Math.sqrt((r-.06)**2-v*v)
      m.box(x+(edge-u*1.5)/2,y+v,2.998,Math.abs(edge+u*1.5),.027,.045,oak)
    }
  }else{
    const foot=low+.226
    m.box(x,foot,2.992,w,.051,.098,oak)
    m.box(x,high-.138,2.996,w,.048,.087,oak)
    const n=fine?3:2
    for(let i=-n;i<=n;i++){
      const k=i/n
      m.beam([x+k*.109,foot,2.974],[x+k*w*.458,high-.138,2.974],.042,.029,oak)
    }
    if(fine)for(const s of signs)m.box(x+s*.312,low+.116,2.965,.051,.23,.083,ink)
  }
}

// Two shutters slide together along the dark top rail. The raised part of
// the kitchen hatch is on props with one end a little lower than the other.
export function northHatch(m,style,l,r,lo,hi,fine){
  const cook=style==='open',x=(l+r)/2,w=r-l
  for(const s of signs){
    const u=x+s*(w/2-.14)
    m.beam([u,lo-.311,3.04],[u,lo-.04,cook?3.193:3.278],.09,.083,oak,'wood',true)
  }
  if(cook){
    const tip=(a,t)=>[l+a*w,hi-(.161+.047*a)*t,3.071+.579*t]
    const n=fine?6:1
    for(let j=0;j<n;j++){
      const a=j/n,b=(j+1)/n
      const p=(u,t,k=0)=>{const v=tip(u,t);v[1]+=k;return v}
      m.quad('wood',j===4?0x936041:oak,p(a,1),p(b,1),p(b,0),p(a,0),[a*w,0,b*w,.577])
      m.quad('wood',ink,p(b,1,-.033),p(a,1,-.033),p(a,0,-.033),p(b,0,-.033),[b*w,0,a*w,.577])
    }
    m.beam(tip(0,1),tip(1,1),.078,.077,ink,'wood',true)
    for(const u of [.017,.983]){
      m.beam(tip(u,0),tip(u,1),.063,.063,oak,'wood',true)
      m.beam([l+w*u,hi-.56,3.03],tip(u,.865),.036,.044,elm)
    }
  }else{
    m.box(x,hi-.083,3.067,w+.063,.074,.093,ink)
    if(!fine)return
    for(const [j,d] of [[0,.074],[1,0]]){
      const u=r-.096-j*.049
      m.box(u,(lo+hi)/2,2.962+d,.163,hi-lo-.042,.062,j?oak:elm)
      for(const v of [lo+.123,hi-.231])m.box(u,v,3.001+d,.18,.049,.026,ink)
    }
  }
}

// Rounded, stepped corbels cut from the outer end of each tie beam.
function cheek(m,x,y,z,sign,scale,fine){
  const profile=fine?[[0,.5],[.093,.47],[.131,.366],[.194,.355],[.236,.251],
    [.294,.207],[.41,.196],[.48,.159],[.51,.094],[.648,.071],[.684,.021]]:
    [[0,.46],[.33,.185],[.68,.04]]
  const pt=([a,b],v)=>[x+sign*scale*a,y-b*scale,z+v]
  for(let k=1;k<profile.length;k++){
    const a=profile[sign>0?k-1:k],b=profile[sign>0?k:k-1],p=[a[0],0],q=[b[0],0]
    m.quad('wood',elm,pt(a,.071),pt(b,.071),pt(q,.071),pt(p,.071),[a[0],a[1],b[0],b[1],b[0],0,a[0],0])
    m.quad('wood',ink,pt(a,-.071),pt(b,-.071),pt(b,.071),pt(a,.071))
    m.quad('wood',oak,pt(b,-.071),pt(a,-.071),pt(p,-.071),pt(q,-.071))
  }
}

function kitchen(m,plan,fine){
  const {door,half}=plan.elevation
  m.box(door,2.553,3.137,2*half+.61,.204,.209,soot)
  for(const x of plan.posts){
    m.box(x,2.68,3.511,.172,.158,.956,ink)
    m.box(x,2.542,3.851,.289,.144,.281,oak)
    m.beam([x,2.174,3.898],[x,2.647,3.286],.123,.137,oak)
    if(fine)m.box(x,2.565,3.845,.362,.062,.324,elm)
  }
  for(const [x,s] of [[-3.76,1],[-.425,-1],[-.425,1],[3.77,-1]]){
    m.beam([x,2.219,3.88],[x+s*(s>0?.524:.496),2.663,3.88],.112,.126,oak)
    if(fine)m.box(x+s*.12,2.567,3.89,.41,.079,.169,ink)
  }
  // Rough sandstone near the hearth and a shorter repair by the door.
  for(const [a,b,high] of [[-3.91,-3.307,.39],[-.789,1.41,.734],[1.41,3.91,.734]]){
    m.box((a+b)/2,high/2+.051,3.042,b-a,high-.102,.129,0x857263,'stone')
    m.box((a+b)/2,high,3.079,b-a,.086,.181,0x665748,'stone')
    if(!fine||high<.5)continue
    const middle=(a+b)/2-.213
    for(const [l,r] of [[a,middle],[middle,b]]){
      m.box((l+r)/2,.912,3.042,r-l-.012,.261,.11,oak)
      m.box((l+r)/2,.904,3.11,r-l-.059,.157,.033,0x8e5e3e)
    }
  }
  if(!fine)return
  // A narrow cupboard below the closed leaf. The second door has been
  // mended with a lighter rail and held with a dark wooden turn-button.
  m.box(.58,1.101,3.077,1.489,.126,.175,ink)
  m.box(.656,.908,3.141,.153,.042,.043,soot)
  m.box(.667,.91,3.158,.026,.032,.031,ash)
  m.box(1.451,1.738,3.041,.137,1.977,.148,oak)
  for(const x of [-3.67,-.493])m.box(x,.304,3.066,.406,.374,.164,0x8c7967,'stone')
}

function lampGate(m,{posts,elevation:{door,half}},fine){
  const y=2.661
  m.box(door,y,3.168,2*half+.654,.165,.209,ink)
  m.box(door,y+.109,3.178,2*half+.478,.052,.233,elm)
  for(const x of posts){
    const s=x<door?1:-1
    m.box(x,2.68,3.503,.199,.162,.972,oak)
    m.box(x,2.593,3.86,.352,.132,.284,ink)
    cheek(m,x,2.657,3.855,s,1.067,fine)
    m.beam([x,2.141,3.899],[x,2.623,3.271],.112,.126,oak)
    if(!fine)continue
    m.box(x,2.711,3.842,.389,.061,.367,elm)
    m.box(x,2.558,3.851,.248,.106,.256,oak)
    m.box(x,2.563,3.991,.122,.083,.034,ash)
  }
  // Shallow entrance screens stand either side of the deep jambs.
  for(const s of signs){
    const x=door+s*(half+.254)
    m.box(x,.312,3.179,.288,.422,.194,0x938678,'stone')
    m.box(x,1.518,3.165,.153,2.018,.133,oak)
    m.box(x,.511,3.199,.286,.088,.21,ink)
    if(fine){
      m.box(x,1.491,3.239,.082,1.771,.024,elm)
      for(const v of [.691,2.32])m.box(x,v,3.245,.118,.106,.032,ink)
    }
  }
  for(const [a,b,high] of [[-3.91,-2.182,.766],[.298,3.91,.729]]){
    m.box((a+b)/2,.283,3.046,b-a,.327,.124,0x91836f,'stone')
    m.box((a+b)/2,high,3.061,b-a,.106,.145,ink)
    m.box((a+b)/2,(high+.371)/2,3.026,b-a,high-.371,.064,0x92623d)
    if(fine){
      for(const u of [a+.04,b-.04])m.box(u,.553,3.073,.086,.398,.095,oak)
      m.box((a+b)/2,.391,3.076,b-a,.073,.11,oak)
    }
  }
  for(const x of [1.012,3.717]){
    m.beam([x,2.566,3.075],[x,2.951,3.599],.089,.105,oak)
    m.box(x,2.93,3.325,.11,.126,.674,ink)
  }
  // The end posts run all the way to the plate. A separate lintel
  // bridges the circular light under the left edge of the gable.
  m.box(-3.048,2.729,3.062,1.581,.115,.172,ink)
  m.box(-3.048,2.649,3.089,1.447,.046,.119,elm)
  for(const x of [-3.726,-2.355,.752,2.464,3.731]){
    m.box(x,1.949,3.036,.119,2.987,.124,oak)
    if(fine)m.box(x,1.014,3.097,.14,.075,.106,ink)
  }
  if(fine){
    for(const [u,s] of [[-3.726,1],[-2.355,-1]])
      m.beam([u,3.007,3.061],[u+s*.397,3.35,3.061],.073,.063,oak)
    m.box(-3.0,3.307,3.091,1.515,.078,.097,ink)
  }
}

export function northEntrance(m,plan,fine){
  const cook=plan.front==='酱灶长屋'
  if(cook)kitchen(m,plan,fine)
  else lampGate(m,plan,fine)
  northStorage(m,cook,fine)
}
