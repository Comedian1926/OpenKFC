// Southern Huimin sales office. Local +Z faces the cross street, +X west.
// The text locates it; the customer and storekeeper circulation is invented.
const sides=[-1,1],oak=0x76482e,walnut=0x482d21,red=0x85392c,brass=0xa37d49
const jade=0x759283,buff=0xc0996d,ash=0xaba187
function jar(m,x,y,z,r,h,tint){
  const rings=[[.59,0],[.62,.05],[.74,.097],[.91,.21],[1,.42],[.99,.62],
    [.97,.67],[.993,.69],[.96,.71],[.82,.815],[.57,.87],[.57,.93],[.68,.94],
    [.68,.985],[.56,1],[.74,1.014],[.74,1.052],[.53,1.091],[.13,1.11],[.18,1.16],[0,1.17]]
  const value=[.25,.4,.57,.79,1,1,.73,.47,.92,1.22,.72,.57,.82,1,.31,.68,1,1.24,.8,1,1.12]
  m.lathe(x,y,z,rings.map(([u,v])=>[r*u,h*v]),tint,'glaze',14,(k,a,c)=>{
    const f=value[k]*(1+.058*Math.sin(5*a+z*9+k*.28))
    return {r:c.r*f,g:c.g*f,b:c.b*f}
  })
}
function parcel(m,x,y,z,w,d,tint){
  const ring=(a,b,h)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j])=>[x+a*w*i,y+h,z+b*d*j])
  const bottom=ring(.431,.42,0),belly=ring(.5,.5,.056),top=ring(.44,.414,.108)
  for(let i=0;i<4;i++){
    const j=(i+1)%4,tip=[x,y+.122,z]
    m.quad('fibrePaper',tint,bottom[i],bottom[j],belly[j],belly[i])
    m.quad('fibrePaper',tint,belly[i],belly[j],top[j],top[i])
    m.quad('fibrePaper',i%2?tint:0xf5dda8,top[i],top[j],tip,tip)
  }
  for(const i of [0,1]){
    for(const s of sides){
      const point=(t,h)=>[x+(i?0:w*s*t),y+h,z+(i?d*s*t:0)]
      const path=[point(.44,0),point(.506,.056),point(.444,.11),point(0,.125)]
      for(let j=1;j<4;j++)m.beam(path[j-1],path[j],.008,.008,walnut,'wood',true)
    }
  }
  m.box(x,y+.126,z,.023,.012,.018,walnut)
  m.box(x+w*.18,y+.119,z+.03,.046,.006,.041,red)
}
// The front edge and its label must move together on both open drawers.
function extension(j,k){return j===1&&k===2?.225:j===-2&&k===4?.076:0}
export function medicineTags(m){
  for(let j=-2;j<=2;j++)for(let k=0;k<6;k++){
    const x=.588*j+.17,y=.587+.422*k+.019,z=-1.325+extension(j,k)
    const u=(2-j)*144,v=(5-k)*128
    m.box(x,y,z+.006,.193,.173,.012,walnut)
    m.panel('medicineTags',x,y,z+.014,.179,.159,0xfff6df,
      [(u+4)/768,1-(v+124)/768,(u+140)/768,1-(v+4)/768])
  }
}
function drawers(m,x){
  m.box(x,1.606,-1.834,3.14,2.796,.78,walnut)
  for(const s of sides)m.box(x+1.534*s,1.6,-1.43,.087,2.82,.18,oak)
  for(const h of [.324,2.97])m.box(x,h,-1.785,3.21,.108,1,oak)
  for(let j=-2;j<=2;j++)for(let k=0;k<6;k++){
    const u=x+.588*j,v=.587+.422*k
    const out=extension(j,k)
    if(out)m.box(u,v,-1.41+out/2,.526,.324,out+.1,walnut)
    m.box(u,v,-1.394+out,.557,.388,.138,(k+j)%2?oak:0x875538)
    m.box(u,v+.056,-1.32+out,.128,.079,.016,0x735336,'stone')
    m.box(u,v+.05,-1.282+out,.068,.036,.07,brass,'stone')
    for(const s of sides)m.box(u+s*.052,v-.007,-1.272+out,.013,.089,.019,brass,'stone')
    m.box(u,v-.052,-1.272+out,.119,.017,.02,brass,'stone')
  }
}
function shelves(m,x){
  m.box(x,1.66,-2.21,2.737,2.87,.089,oak)
  for(const s of sides)m.box(x+s*1.338,1.66,-1.846,.1,2.87,.812,walnut)
  for(const [j,y] of [.296,1.02,1.762,2.453,3.087].entries()){
    m.box(x,y-.041,-1.841,2.79,.082,.824,oak)
    if(j===4)break
    if(x<0&&j!==1||x>0&&j===1){
      for(const s of sides){
        const u=x+s*.635
        m.box(u,y+.273,-1.836,1.205,.546,.648,j%2?red:walnut)
        m.box(u,y+.546,-1.84,1.23,.051,.706,oak)
        for(const t of sides)m.box(u+t*.374,y+.27,-1.501,.044,.54,.031,0x524636,'stone')
        m.box(u,y+.444,-1.464,.129,.13,.044,brass,'stone')
      }
    }else{
      for(let i=0;i<5;i++){
        if(i===3&&j===2)continue
        const size=.147+.012*((i+j)%4)
        jar(m,x+(i-2)*.51,y,-1.733+.069*Math.sin(i+j),size,size*2.15,[jade,buff,0x78503c,0xb6ab8a][(i+2*j)%4])
      }
    }
  }
}
function balance(m,y){
  const x=.634,z=.64
  m.box(x,y+.034,z,.427,.068,.337,walnut)
  m.box(x,y+.408,z,.043,.725,.052,oak)
  m.box(x,y+.735,z+.042,.931,.036,.035,0x95784b)
  m.box(x,y+.738,z+.072,.019,.113,.019,brass,'stone')
  for(const s of sides){
    const u=x+s*.408,v=z+.042
    m.lathe(u,y+.206,v,[[0,0],[.133,.016],[.184,.063],[.18,.074],[.125,.027],[0,.015]],brass,'stone',16)
    for(const a of [0,2.094,4.189])m.beam([u+.178*Math.sin(a),y+.272,v+.178*Math.cos(a)],[u,y+.72,v],.009,.009,walnut,'wood',true)
  }
}
function counterPanel(m,x,z,w){
  // Follow the mitred frame from the case to the lip and down into the rebate.
  const loop=(inset,depth)=>{
    const l=x-w/2+inset,r=x+w/2-inset,b=.388+inset,t=1.028-inset,f=z+depth
    return [[l,b,f],[r,b,f],[r,t,f],[l,t,f]]
  }
  let outer=loop(0,.335),v=0
  // Each course has separate timber tones for the sill, stiles and head.
  for(const [inset,depth,sill,stile,head] of [
    [.014,.399,0x5b3021,0x814028,0xb97444],
    [.084,.399,0xc38150,0xcb8a55,0xbc7548],
    [.126,.358,0xdfaa70,0x965134,0x603221],
    [.148,.352,walnut,walnut,walnut]
  ]){
    const inner=loop(inset,depth)
    const end=v+Math.hypot(inner[0][0]-outer[0][0],inner[0][2]-outer[0][2])
    for(let i=0;i<4;i++){
      const j=(i+1)%4,a=outer[i],b=outer[j],c=inner[j],d=inner[i]
      const u=p=>i%2?p[1]*.46+x+i*.17:p[0]*.48+i*.17
      m.quad('wood',i===0?sill:i===2?head:stile,a,b,c,d,
        [u(a),v,u(b),v,u(c),end,u(d),end])
    }
    outer=inner
    v=end
  }
  const [a,b,c,d]=outer
  m.quad('wood',0x934e32,a,b,c,d,[a[0]*.48,a[1]+x*.17,c[0]*.48,c[1]+x*.17])
}
function counter(m,x,w,z,block){
  const h=1.191
  m.box(x,.658,z,w,.916,.683,walnut)
  // Recut only the streetmost 60 mm of the slab, keeping its original bounds.
  m.box(x,h-.058,z-.03,w+.116,.116,.767,oak)
  m.box(x,h-.018,z+.3835,w+.116,.036,.06,0xdda96b)
  m.box(x,h-.063,z+.3775,w+.1,.054,.048,0xbf7a49)
  m.box(x,h-.103,z+.3675,w+.08,.026,.028,oak)
  const n=Math.round(w/.97),pitch=w/n
  for(let i=0;i<n;i++){
    const u=x-w/2+pitch*(i+.5)
    counterPanel(m,u,z,pitch-.052)
  }
  // Preserve the rear moulding and expose the recessed case between the feet.
  m.box(x,.29,z-.025,w+.038,.126,.689,oak)
  m.box(x,.33,z+.358,w+.056,.08,.088,0xc18752)
  const foot=u=>m.box(u,.245,z+.354,.184,.09,.08,0xb16d40)
  for(const s of sides)foot(x+s*(w/2-.112))
  for(let i=2;i<n;i+=2)foot(x-w/2+i*pitch)
  block(x,z,w+.116,.827,h)
  return h
}
export function salesRoom(m,block){
  drawers(m,0)
  for(const s of sides)shelves(m,s*3.091)
  block(0,-1.68,9.02,1.36,3.1)
  for(const x of [-4.5,-1.8,1.8,4.5]){
    m.box(x,3.54,0,.237,.313,4.85,walnut)
    m.box(x,3.354,1.96,.285,.073,.83,oak)
  }
  for(let j=-3;j<=3;j++)m.box(0,3.766,j*.653,9.3,.152,.116,oak)
  // Leave a 1.45 m return at the west end and a full-width public gallery.
  const h=counter(m,-.68,7.407,.68,block)
  balance(m,h)
  // Leave the return and counter edge clear. Weigh sliced root beside the
  // balance, and keep the mortar between the jars and handover tray.
  for(let j=0;j<9;j++){
    const a=j*2.4,r=.101*Math.sqrt(j/9)
    m.lathe(.226+r*Math.sin(a),h+.24+j*.004,.682+r*Math.cos(a),
      [[.037,0],[.038,.017],[0,.018]],j%2?0xc49655:0xd7ad71,'wood',8)
  }
  const x=-2.987
  m.lathe(x,h,.68,[[.132,0],[.156,.041],[.139,.093],[.231,.19],[.247,.29],[.201,.29],[.152,.201],[0,.143]],ash,'stone',20)
  m.beam([x,h+.176,.68],[x-.162,h+.588,.8],.081,.081,oak,'wood',true)
  for(const s of sides)m.box(1.288,h+.015,.652+s*.133,.281,.029,.02,walnut)
  m.box(1.288,h+.014,.652,.29,.029,.262,oak)
  for(let i=0;i<3;i++){
    const r=.033+i*.012
    m.lathe(1.198+i*.086,h+.029,.646,[[r,0],[r,.061],[r*.48,.078],[0,.078]],brass,'stone',10)
  }
  for(const [x,z,n] of [[-.67,.74,2],[-1.092,.697,1],[1.802,.679,2],[2.27,.632,3]]){
    for(let j=0;j<n;j++)parcel(m,x+.012*j,h+j*.132,z,.353,.279,j%2?0xbb9867:0xe0c899)
  }
  for(let i=0;i<3;i++)jar(m,-3.93+i*.48,h,.567+.102*(i%2),.169,.424-.051*i,[jade,0xb6ad8d,0x935639][i])
  // Flat rimmed tray at the handover point, with room on both sides.
  m.box(-2.225,h+.023,.71,.908,.046,.578,0x733326)
  for(const s of sides){
    m.box(-2.225,h+.076,.71+s*.268,.913,.071,.038,walnut)
    m.box(-2.225+s*.436,h+.076,.71,.036,.071,.512,walnut)
  }
  parcel(m,-2.257,h+.046,.717,.34,.22,0xdac99d)
  // A waiting bench occupies the east wall without narrowing the doorway.
  m.box(-4.205,.643,1.924,.491,.104,1.422,oak)
  for(const s of sides)m.box(-4.205,.397,1.924+s*.513,.384,.394,.114,walnut)
  block(-4.205,1.924,.491,1.422,.695)
  // Two short split-bamboo shades hang from the outer header. Keep the
  // centre bay and the line of sight from the alley to the balance clear.
  for(const s of sides){
    const x=3.26*s,h=s>0?.49:.743
    m.box(x,3.192-h/2,2.593,2.49,h,.03,0xb09a68,'reed')
    for(let i=0;i<4;i++)m.box(x,3.192-h+.05*i,2.623,2.49,.014,.023,0x785535)
    m.box(x,3.176-h,2.61,2.56,.067,.069,oak)
    for(const u of [-.965,0,.965])m.box(x+u,3.17-h/2,2.647,.041,h+.045,.015,walnut)
    block(x,2.615,2.56,.09,3.19,3.14-h)
  }
}
