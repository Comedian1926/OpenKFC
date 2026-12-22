// Fine work sits on top of complete wall, door and balcony assemblies. The
// detail meshes can be culled independently without opening holes in a wall.
const detail='detail:wood', enamel='detail:beamPaint'
const walnut=0x543527, ink=0x39271e, ochre=0xa87a40, gilt=0xd6b16b
const lacquer=0x964830, jade=0x42645b, pine=0x29453f
const {sin,cos,PI}=Math

// Recessed backs are embedded in the substrate. Three facets are sufficient
// for the raised centre and two angled shoulders of each moulded strip.
function moulding(m,x0,y0,x1,y1,z,w,d,color) {
  const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy)
  const nx=-dy*w/(2*len),ny=dx*w/(2*len)
  const at=(x,y,k)=>[x+k*nx,y+k*ny,z+(Math.abs(k)<1 ? d : 0)]
  const section=[-1,-.63,.63,1]
  for(let i=0;i<3;i++){
    const a=section[i],b=section[i+1]
    m.quad(detail,color,at(x0,y0,a),at(x1,y1,a),at(x1,y1,b),at(x0,y0,b),
      [0,0,len*.62,w],i===0 ? .61 : i===2 ? .89 : 1)
  }
}

function lozenge(m,x,y,z,rx,ry,width,depth,color) {
  const ring=[[x-rx,y],[x,y+ry],[x+rx,y],[x,y-ry]]
  for(let i=0;i<4;i++)moulding(m,...ring[i],...ring[(i+1)%4],z,width,depth,color)
}

// A narrow raised brass boss. The triangular faces meet at the centre.
function boss(m,x,y,z,r,depth,color,n=7) {
  const edge=j=>[x+r*cos(j*PI*2/n),y+r*sin(j*PI*2/n),z]
  const tip=[x,y,z+depth]
  for(let j=0;j<n;j++)m.quad(detail,color,edge(j),edge(j+1),tip,tip)
}

// The leaf divisions and crosspieces line up with the silk screen's drawn
// grid. Pulling them forward creates a real reveal against the paper at dusk.
export function screen(m,x,y,z,w,h,leaves,craft) {
  const dx=w/leaves,dy=h/8
  const divider=Math.min(.057,dx*.119)
  const l=x-w/2,b=y-h/2
  for(let i=1;i<leaves;i++){
    const u=l+dx*i
    moulding(m,u,b,u,b+h,z,divider,.058,walnut)
  }
  for(let j=0;j<8;j++) {
    const v=b+(j+.5)*dy
    moulding(m,l,v,l+w,v,z,.024,.024,ink)
  }
  if(craft<2)return
  for(let i=0;i<leaves;i++){
    const u=l+(i+.5)*dx
    moulding(m,u,b,u,b+h,z,.024,.028,ink)
    if(i%4===1 || i%4===2){
      for(const j of [1,6])lozenge(m,u,b+(j+.5)*dy,z,dx*.207,dy*.418,.028,.034,ochre)
    }
  }
  for(const sign of [-1,1]) {
    const v=y+sign*(h*.5-.067)
    moulding(m,l,v,l+w,v,z+.007,.054,.052,walnut)
  }
}

export function apron(m,x,y,z,w,formal) {
  const lip=w*.5-.058
  for(const s of [-1,1]){
    moulding(m,x-lip,y+s*.17,x+lip,y+s*.17,z,.039,.034,ochre)
    moulding(m,x+s*lip,y-.177,x+s*lip,y+.177,z,.041,.034,walnut)
  }
  if(!formal)return
  const r=Math.min(w*.14,.34)
  lozenge(m,x,y,z,r,.152,.043,.042,jade)
  boss(m,x,y,z,.061,.044,gilt)
  for(const s of [-1,1]){
    moulding(m,x+s*r,y,x+s*lip,y,z,.041,.032,walnut)
    boss(m,x+s*(lip-.112),y,z+.028,.04,.019,gilt)
  }
}

function ringPull(m,x,y,z,large){
  const r=large ? .117 : .079
  const d=large ? .022 : .014
  const back=y+.74*r
  for(let i=0;i<12;i++) {
    const plate=j=>{
      const a=j*PI/6
      return [x+1.17*r*cos(a),back+1.17*r*sin(a),z]
    }
    const pin=[x,back,z+.034]
    m.quad(detail,i%2 ? ochre : 0x966835,plate(i),plate(i+1),pin,pin)
    const point=(j,k)=>{
      const a=j*PI/6,th=k*PI*.5
      const radius=r+d*cos(th)
      return [x+radius*cos(a),y+radius*sin(a),z+.077+d*sin(th)]
    }
    for(let j=0;j<4;j++){
      m.quad(detail,j===0?gilt:ochre,point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1))
    }
  }
  boss(m,x,y+r,z+.017,d*2.21,.096,0xe0b76b,8)
}

// Hinge straps, ring pulls and three distinct patterns of door panels.
export function doorLeaf(m,x,y,z,w,hand,style,timber) {
  const official=style==='court'
  const temple=style==='temple'
  const r=w*.5-.071
  const near=x-hand*r, hinge=x+hand*r
  for(const s of [-1,1]){
    const u=x+r*s
    moulding(m,u,y+.253,u,y+2.534,z,.086,.052,timber)
  }
  if(official) {
    // Clenched studs on the civic doors. Leave a clear strip for the handles.
    const cols=5
    for(let j=0;j<6;j++)for(let i=0;i<cols;i++) {
      const u=x+r*(i+.5)*2/cols-r
      const v=y+(j<2 ? .62+j*.274:1.431+(j-2)*.294)
      boss(m,u,v,z,.039,.046,gilt,7)
    }
  }else{
    screen(m,x,y+1.862,z+.017,w-.208,1.16,2,1)
  }
  const barColor=temple?ochre:ink
  for(const h of [.49,2.443]){
    const end=hinge-hand*w*.26
    moulding(m,hinge,y+h,end,y+h,z+.069,.092,.026,barColor)
    boss(m,end,y+h,z+.084,.052,.026,gilt)
  }
  if(!official){
    const rx=Math.min(.394,r*.77)
    lozenge(m,x,y+.781,z+.005,rx,.249,.062,.039,temple?ochre:walnut)
    if(temple){
      lozenge(m,x,y+.781,z+.022,rx*.74,.152,.035,.027,gilt)
      boss(m,x,y+.781,z,.074,.052,gilt,10)
    }
  }
  ringPull(m,near+hand*.111,y+1.058,z+.081,official||temple)
}

export function railPattern(m,x,y,z,w,formal) {
  const rx=w*.153
  lozenge(m,x,y+.497,z,rx,.206,.059,.052,formal?ochre:walnut)
  if(formal){
    moulding(m,x-w*.477,y+.497,x+w*.477,y+.497,z,.063,.038,lacquer)
    boss(m,x,y+.497,z+.033,.059,.036,gilt)
  }
}

// The ends rise towards the purlin. Split the underside into a saddle and
// projecting shoulders. The carved front has a continuous painted motif.
function bow(m,x,y,z,span,depth) {
  const points=[[-1,-.012],[-.82,-.107],[-.48,-.119],[-.29,-.224],[.29,-.224],[.48,-.119],[.82,-.107],[1,-.012]]
  const pt=(i,h=0,v=0)=>[x+span*points[i][0],y+(h ? .074 : points[i][1]),z-depth*v]
  for(let i=0;i<points.length-1;i++){
    const uv=j=>(points[j][0]+1)*.5
    m.quad(enamel,0xffedca,pt(i),pt(i+1),pt(i+1,1),pt(i,1),[uv(i),0,uv(i+1),1])
    m.quad(detail,pine,pt(i,0,1),pt(i+1,0,1),pt(i+1),pt(i),[uv(i),0,uv(i+1),.18])
    m.quad(detail,jade,pt(i+1,0,1),pt(i,0,1),pt(i,1,1),pt(i+1,1,1))
  }
  m.box(x,y+.092,z-depth*.5,span*2+.021,.046,depth+.018,gilt,detail)
  for(const s of [-1,1])m.box(x+s*(span-.018),y+.016,z-depth*.5,.067,.135,depth+.006,ochre,detail)
}

export function columnBase(m,x,y,z,rich) {
  m.lathe(x,y+.274,z,[[.209,0],[.209,.063],[.174,.096],[.163,.158]],rich?0xa89c81:0x746559,detail,8)
  m.lathe(x,y+.424,z,[[.172,0],[.171,.039]],rich?ochre:ink,detail,8)
}

export function corbel(m,x,y,z,rich,corner) {
  // The tip of the sloping arm extends past the front crossbar.
  const reach=rich ? .97 : .752
  m.beam([x,y-.103,z+.008],[x,y-.294,z+reach],.159,.123,rich?lacquer:walnut,detail,true)
  m.box(x,y-.265,z+reach,.183,.135,.077,rich?ochre:ink,detail)
  if(rich){
    bow(m,x,y-.123,z+.765,.522,.185)
    m.box(x,y-.061,z+.839,.198,.207,.277,jade,detail)
    m.box(x,y+.025,z+.851,.334,.089,.332,ochre,detail)
    for(const s of [-1,1]){
      m.beam([x+s*.156,y-.347,z+.14],[x+s*.423,y-.109,z+.644],.091,.1,jade,detail)
    }
  }
  if(!corner)return
  // The end column is shared by two elevations. Each corner has one diagonal
  // support with a spreading fan of short arms inside the upswept roof.
  const far=rich ? 1.045 : .747
  for(const k of [0,.34,-.34]){
    const ex=x-far*Math.min(1,1+k),ez=z+far*Math.min(1,1-k)
    m.beam([x,y-.192,z],[ex,y+(k===0 ? .343 : .118),ez],k===0 ? .213 : .127,.152,
      k===0?lacquer:jade,detail,true)
    m.box(ex,y+(k===0 ? .303 : .095),ez,.164,.093,.167,ochre,detail)
  }
}

export function spanSupport(m,x,y,z) {
  m.box(x,y-.124,z+.108,.235,.233,.288,walnut,detail)
  m.beam([x,y-.084,z+.12],[x,y-.14,z+.674],.138,.132,lacquer,detail,true)
  bow(m,x,y+.014,z+.591,.392,.193)
}

// The terminals support the fascia and follow the same fourth-power sweep
// as the eaves. Kept shy of the end columns for the diagonal brackets.
export function rafterEnds(m,width,z,y,over,wing,rich) {
  const span=width+.29
  const n=Math.ceil(span/(rich ? .302 : .421))
  const lip=z+over-.093
  const start=lip-(rich ? 1.15 : .72)
  for(let j=0;j<n;j++){
    const x=span*((j+.5)/n-.5)
    const curl=wing*(Math.abs(x)/(width*.5+over))**4.5
    const outer=y-.265+curl,inner=y-.158+curl*.77
    const l=x-.052,r=x+.052
    const A=[l,inner-.065,start],B=[r,inner-.065,start]
    const C=[r,outer-.064,lip],D=[l,outer-.064,lip]
    const E=[l,inner+.065,start],F=[r,inner+.065,start]
    const G=[r,outer+.064,lip],H=[l,outer+.064,lip]
    const color=j%3===0 ? walnut : 0x8d5134
    m.quad(detail,color,A,B,C,D,[0,0,.12,1],.69)
    m.quad(detail,color,D,H,E,A,[0,0,.13,1])
    m.quad(detail,color,C,B,F,G,[0,0,1,.13])
    m.quad(detail,rich?ochre:walnut,D,C,G,H)
  }
}

export function shutter(m,x,y,z,w){
  const dx=w*.39
  for(let j=0;j<6;j++) {
    const a=x+dx*((j+.5)/6-.5)
    moulding(m,a,y-.5,a,y+.5,z,.046,.048,walnut)
  }
  for(const s of [-1,1]){
    moulding(m,x-dx/2,y+.314*s,x+dx/2,y+.314*s,z+.008,.062,.057,ochre)
  }
  lozenge(m,x,y,z+.049,dx*.207,.302,.062,.045,walnut)
}

// The backs of swung-open doors are solid, with two raised panels separated
// by a cross rail. The caller chooses the local frame on each jamb.
export function openLeaf(m,hand) {
  for(const [y,h] of [[.837,.6],[1.843,1.13]]){
    const w=.879
    for(const s of [-1,1]){
      moulding(m,-w/2,y+s*h/2,w/2,y+s*h/2,.002,.079,.052,walnut)
      moulding(m,s*w/2,y-h/2,s*w/2,y+h/2,.002,.076,.055,walnut)
    }
    lozenge(m,0,y,.003,.378,h*.414,.051,.036,ochre)
    boss(m,0,y,0,.063,.036,gilt)
  }
  ringPull(m,hand*.433,1.145,.019,false)
}
