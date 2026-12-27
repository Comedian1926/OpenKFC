import {pentRoof,readingGable} from './homeRangesArt.js'

const ink=0x563828,oak=0x784c32,elm=0xa46b43,stone=0x8c8072
const signs=[-1,1]

// Carved shoulders flare out over the two blank returns of the flower
// house. The curved underside is a solid sweep, clear of the jamb reveal.
function shoulders(m,fine){
  const profile=fine?[[0,.56],[.108,.52],[.132,.408],[.18,.39],[.222,.294],
    [.294,.217],[.414,.161],[.51,.168],[.563,.116],[.65,.113],[.687,.045]]:[[0,.56],[.25,.25],[.687,.045]]
  for(const s of signs){
    const x=-2+s*1.012
    m.box(x+s*.293,2.613,3.203,.771,.122,.217,oak)
    const pt=([u,v],z)=>[x+s*u,2.577-v,z]
    for(let i=1;i<profile.length;i++){
      const a=profile[s>0?i-1:i],b=profile[s>0?i:i-1]
      const top=p=>[p[0],0]
      m.quad('wood',0x99603b,pt(a,3.267),pt(b,3.267),pt(top(b),3.267),pt(top(a),3.267),
        [a[0],a[1],b[0],b[1],b[0],0,a[0],0])
      m.quad('wood',ink,pt(a,3.119),pt(b,3.119),pt(b,3.267),pt(a,3.267))
      m.quad('wood',oak,pt(b,3.119),pt(a,3.119),pt(top(a),3.119),pt(top(b),3.119))
    }
    if(!fine)continue
    // Narrow fretwork beside the open leaves keeps the flower trellis
    // rhythm without covering the limewash or the doorway.
    for(const y of [.628,1.128,2.052])m.box(x+s*.428,y,3.094,.704,.079,.117,ink)
    for(const u of [.18,.39,.605]){
      m.box(x+s*u,1.327,3.083,.052,1.47,.077,oak)
      m.box(x+s*u,1.117,3.16,.084,.079,.031,elm)
    }
    m.beam([x+s*.19,1.143,3.114],[x+s*.61,2.026,3.114],.039,.048,elm)
    m.beam([x+s*.61,1.143,3.084],[x+s*.19,2.026,3.084],.034,.048,elm)
  }
}

// Extend the gallery beam to the door bay with paired projecting arms
// seated on the old cantilevers. Tie the outer ribs into the front plate.
function galleryFrame(m,{door,half},fine){
  m.box(1.755,2.943,3.861,4.482,.155,.156,ink)
  for(const s of signs){
    const x=door+s*(half+.192)
    m.box(x,2.876,3.85,.338,.121,.21,oak)
    m.beam([x,2.745,3.891],[x+s*.443,2.939,3.891],.091,.092,elm)
    m.beam([x,2.745,3.891],[x-s*.443,2.939,3.891],.091,.092,elm)
    m.box(x,2.773,3.842,.15,.201,.172,ink)
    if(!fine)continue
    m.box(x,2.828,3.85,.219,.069,.232,0xbb8351)
    m.box(x,2.741,3.85,.186,.056,.214,oak)
    m.box(x,2.947,3.958,.143,.128,.067,elm)
  }
  if(fine){
    m.box(1.755,2.971,3.949,4.482,.031,.032,elm)
    for(let i=-2;i<=2;i++)m.box(door+i*.31,3.112,3.432,.093,.206,.841,oak)
  }
}

// Two top-hung leaves over the work window. One is propped out for
// ventilation, the other rests on a short peg. The original sash stays
// behind both. Stops and props remain within the window bay.
function workShutters(m,fine){
  for(const [a,b,lip,y] of [[.589,2.259,3.786,2.327],[2.286,3.415,3.468,2.121]]){
    const x=(a+b)/2,w=b-a,hinge=3.214,top=2.764
    const pt=(u,t,k=0)=>[u,top+(y-top)*t+k,hinge+(lip-hinge)*t+k]
    m.box(x,y,lip,w,.083,.079,ink)
    m.box(x,top,hinge,w,.085,.097,oak)
    for(const u of [a+.037,b-.037]){
      m.beam(pt(u,0),pt(u,1),.078,.077,oak,'wood',true)
      m.beam([u,y-.265,3.194],pt(u,.94,-.022),.045,.046,elm)
    }
    const n=fine?Math.round(w/.185):1
    for(let i=0;i<n;i++){
      const l=a+w*i/n+.004,r=a+w*(i+1)/n-.004
      const c=i%3===1?0x794729:0x98683c
      m.quad('wood',c,pt(l,1),pt(r,1),pt(r,0),pt(l,0),[0,0,r-l,.64])
      m.quad('wood',oak,pt(r,1,-.014),pt(l,1,-.014),pt(l,0,-.014),pt(r,0,-.014))
    }
    if(fine){
      for(const t of [.19,.84])m.beam(pt(a,t,.022),pt(b,t,.022),.045,.042,ink,'wood',true)
      m.beam(pt(a+.076,.19,.021),pt(b-.076,.84,.021),.057,.048,elm)
    }
  }
}

// A reed blind bows between its cords. Roll the spare mat around the
// bottom spindle, leaving enough depth for the existing raised casement.
function wovenDrop(m,x,z,w,top,base,fine){
  const left=x-w/2,right=x+w/2,r=x<2?.052:.077,axis=base+r
  m.box(x,top-.036,z,w+.055,.076,.086,oak)
  const edge=t=>z+.037*Math.sin(t*Math.PI)
  const at=(u,t,d)=>[u,top+(axis-top)*t,edge(t)+d]
  const n=fine?6:1
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n
    for(const s of signs){
      const l=s>0?left:right,h=s>0?right:left
      m.quad('reed',0xffecca,at(l,b,s*.012),at(h,b,s*.012),at(h,a,s*.012),at(l,a,s*.012),
        [0,(top-axis)*b,1,(top-axis)*a])
    }
    if(fine)for(const u of [-.342,.342])m.beam(at(x+w*u,a,.017),at(x+w*u,b,.017),.029,.025,oak)
  }
  // Round spindle and two separate bindings on the outer roll.
  const point=(u,a,k)=>[u,axis+k*Math.sin(a),z+k*Math.cos(a)]
  function roll(l,h,k,col){
    const steps=fine?10:6
    for(let j=0;j<steps;j++){
      const a=Math.PI*2*j/steps,b=Math.PI*2*(j+1)/steps
      m.quad('wood',col,point(l,a,k),point(h,a,k),point(h,b,k),point(l,b,k),[0,j/steps,1,(j+1)/steps])
      if(k===r)for(const s of signs){
        const u=s>0?h:l,tip=point(u,0,0)
        m.quad('wood',oak,point(u,s>0?b:a,k),point(u,s>0?a:b,k),tip,tip)
      }
    }
  }
  roll(left,right,r,0xbd8c4c)
  if(fine)for(const s of signs){
    const u=x+s*w*.342
    roll(u-.021,u+.021,r+.005,0x593625)
    m.box(x+s*(w/2+.025),axis,z,.067,.048,.047,ink)
    const tip=at(u,1,r)
    m.beam(tip,[u+s*.035,axis-.12,z+.058],.015,.012,elm,'wood',true)
  }
}

// The serving counter is made up of three frames. The left stile aligns
// with the closed leaf, the two wider panels carry the shelf brackets.
function counterPanels(m,lo,hi,h,windows){
  const divide=(windows[0][1]+windows[1][0])/2
  const bays=[lo,divide,-1.237,hi],y=(h+.21)/2
  const cuts=[[.18,.44,.62,.85],[.29,.54,.73],[.19,.41,.62,.79]]
  const stains=[0x825638,0x7c4d30,0x925f3c,0x76482d,oak]
  for(let j=0;j<3;j++){
    const l=bays[j],r=bays[j+1],edges=[0,...cuts[j],1]
    for(let i=1;i<edges.length;i++){
      const a=l+(r-l)*edges[i-1],b=l+(r-l)*edges[i]
      m.box((a+b)/2,y,3.031,b-a-.006,h-.21,.078,stains[(i+2*j)%5])
    }
    m.box((l+r)/2,h-.11,3.074,r-l,.054,.069,oak)
  }
  for(const x of [lo+.048,divide,bays[2],hi-.044])
    m.box(x,y,3.069,.098,h-.21,.113,ink)
  // A short diagonal let into the blind panel. Keep the two working
  // bays flat below the shelf.
  m.beam([lo+.083,.294,3.086],[divide-.044,h-.136,3.086],.081,.049,0x895839,'wood',true)
}

// The basket maker has wide overlapping boards, held against the wall by
// the window posts. A shorter bottom board has a butt joint at the prop.
function lapBoards(m,lo,hi,h,windows){
  const [l,r]=windows[0],splice=2.259
  for(const [a,b,base,top,z,c] of [[lo,splice,.213,.414,3.047,0x76482f],
    [splice,hi,.213,.414,3.046,0x93613e],[lo,hi,.405,.633,3.035,0x75472e],
    [lo,hi,.626,h,3.022,0x875938]]){
    m.box((a+b)/2,(top+base)/2,z,b-a,top-base,.072,c)
  }
  for(const x of [l,splice,r])m.box(x,(h+.212)/2,3.083,.108,h-.212,.085,ink)
}

// Tie each porch to its own doorway. Leave bare plaster in the deep porch
// and a long unbroken sill beneath the open working bay.
export function entrance(m,plan,fine){
  const {front,elevation:p}=plan,{door,half,head,pier}=p
  const full=front==='通檐廊',shade=front==='竹帘半廊'
  if(front==='人字门厦')shoulders(m,fine)
  if(front==='山面窗厦')workShutters(m,fine)
  if(!shade)m.box(door,head+.096,3.217,2*half+.64,.154,.172,ink)
  if(full){
    galleryFrame(m,p,fine)
    m.box(door,3.076,3.154,2.451,.112,.164,oak)
    m.box(door,2.853,3.092,2.071,.339,.087,0xd6b17a)
    for(let i=-4;i<=4;i++)m.box(door+i*.223,2.853,3.158,.049,.366,.072,ink)
  }
  if(!fine)return
  const side=door<0?1:-1
  const lo=side<0?-3.92:pier+.093,hi=side<0?pier-.093:3.92
  const h=shade?.58:full?.866:.815,width=hi-lo
  m.box((hi+lo)/2,h,3.063,width,.093,.147,oak)
  if(shade){
    m.box(door,2.659,3.055,2*half+.472,.158,.194,oak)
    for(let j=-2;j<=2;j++)m.box(door+j*.31,2.711,3.156,.093,.243,.128,ink)
    return
  }
  for(const v of [-1,1]){
    const a=v<0?(side<0?pier+.098:-3.881):door+half+.351
    const b=v<0?door-half-.351:(side<0?3.881:pier-.098)
    if(b-a<.12)continue
    m.box((a+b)/2,.302,3.038,b-a,.416,.089,stone,'stone')
    m.box((a+b)/2,.526,3.066,b-a,.072,.116,0x685946,'stone')
  }
  if(full||front==='山面窗厦'){
    if(full)counterPanels(m,lo,hi,h,p.windows)
    else lapBoards(m,lo,hi,h,p.windows)
    m.box((hi+lo)/2,.212,3.071,width,.113,.137,ink)
  }
}

export function porchPart(m,kind,x,z,w,d,top,base,fine){
  const h=top-base,y=(top+base)/2
  if(kind==='pent'||kind==='gable'){
    const roof=kind==='gable'?readingGable:pentRoof
    roof(m,x,z,w,d,base+.22,fine)
    if(fine&&kind==='gable'){
      // Pale infill set behind the verge boards, with a central king post.
      const v=z+d/2-.17
      const l=[x-w/2,base+.146,v],r=[x+w/2,base+.146,v],tip=[x,3.398,v]
      m.quad('wood',0xc29e72,l,r,tip,tip)
      m.quad('wood',oak,r,l,tip,tip)
      for(const s of signs)for(let i=1;i<=3;i++){
        const rise=(3.4-base-.146)*(1-i/4)
        m.box(x+s*i*w/8,base+.14+rise/2,v+.035,.052,rise,.065,oak)
      }
    }
  }else if(kind==='reveal'){
    m.box(x,y,z,w*.81,h,d*.85,oak)
    m.box(x,.248,z,w,.324,d,stone,'stone')
    if(fine)m.box(x,.437,z,w,.065,d,ink)
  }else if(kind==='jamb'){
    m.box(x,y,z,.171,h,.194,ink)
    const high=top-.22
    m.box(x,high+.08,3.49,.158,.16,.98,oak)
    m.beam([x,high-.39,3.206],[x,high+.056,3.815],.139,.131,elm)
    if(!fine)return
    m.box(x,high-.019,3.313,.243,.099,.386,ink)
    m.box(x,high+.015,3.595,.203,.071,.71,elm)
    m.box(x,.235,z,w,.3,d,stone,'stone')
    m.box(x,.405,z,w+.012,.057,d,0x6e6258,'stone')
    m.box(x,.46,z,.215,.069,.22,elm)
  }else if(kind==='blind'){
    wovenDrop(m,x,z,w,top,base,fine)
  }else if(kind==='transom'){
    // The rail above the cloth has two short end braces. Leave clear
    // space above the serving hatch, between the old mortises.
    m.box(x,base+.053,z,w,.106,d,ink)
    m.box(x,top-.037,z,w,.074,d+.012,oak)
    for(const s of signs){
      const end=x+s*w/2,stile=end-s*(s<0?.739:.494)
      m.box(stile,y,z,.087,h,.098,oak)
      m.beam([end,base+.094,z],[stile,top-.064,z],.071,.069,elm,'wood',true)
      if(!fine)continue
      m.box(stile,top-.089,z,.213,.072,.131,ink)
      m.box(stile,base+.122,z,.138,.065,.113,elm)
      m.beam([stile,top-.23,z],[stile-s*.155,top-.063,z],.047,.052,oak)
    }
  }
}
