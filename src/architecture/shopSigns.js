import {periodText} from './periodText.js'
import {relief} from './relief.js'
const {cos,sin,PI}=Math
const brass=0xd3a15a,ebony=0x46271e,red=0x903827

// Fan the UVs over the rounded or clipped outline. The cut ends, bevel,
// painted surface and cast shadow belong to the same physical board.
function tablet(m,x,y,z,w,h,uv,shape,edge){
  const n=shape==='coin'?32:8
  const rim=shape==='coin'?Array.from({length:n},(_,i)=>[cos(i*2*PI/n),sin(i*2*PI/n)]):
    [[-.86,-1],[.86,-1],[1,-.59],[1,.59],[.86,1],[-.86,1],[-1,.59],[-1,-.59]]
  const p=(k,d,l)=>[x+rim[k][0]*w*.5*d,y+rim[k][1]*h*.5*d,z+l]
  const [u,v,r,t]=uv
  const tex=k=>[(u+r+rim[k][0]*(r-u))*.5,(v+t+rim[k][1]*(t-v))*.5]
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    m.quad('wood',ebony,p(i,1,-.117),p(j,1,-.117),p(j,1,0),p(i,1,0))
    m.quad('wood',edge,p(i,1,0),p(j,1,0),p(j,.932,.028),p(i,.932,.028))
    m.quad('plaque',0xffffff,p(i,.932,.028),p(j,.932,.028),[x,y,z+.028],[x,y,z+.028],
      [...tex(i),...tex(j),(u+r)/2,(v+t)/2,0,0])
    m.quad('wood',ebony,p(j,1,-.117),p(i,1,-.117),[x,y,z-.117],[x,y,z-.117])
  }
}

export function merchantSign(m,art,name,x,y,z,w,h){
  const face=art.label(name)
  if(name==='五味斋'||name==='丰乐楼'){
    const coin=name==='丰乐楼'
    m.box(x,y+h*.42,z,w*.983,.098,.18,ebony)
    for(let j=-1;j<=1;j++){
      const px=x+j*w*.297,py=y+(coin?-.129*Math.abs(j):.052*Math.abs(j))
      m.hanging(py+.484,-1,px,z+.06)
      m.box(px,py+.323,z+.06,.085,.321,.08,red)
      tablet(m,px,py,z+.176,w*(coin?.254:.266),coin?.85:.739,
        art.label(periodText(name,false)[j+1],name),coin?'coin':'cut',coin?red:brass)
      if(coin)tassel(m,px,py-.408,z+.16,.317,'wood',true)
      m.hanging()
    }
  }else if(name==='同春堂'||name==='梨香斋'){
    const herbs=name==='同春堂'
    tablet(m,x,y,z+.185,herbs?2.56:2.89,.803,face,'cut',herbs?brass:ebony)
    for(const side of [-1,1]){
      const a=x+side*(herbs?1.28:1.41)
      m.lathe(a,y-.34,z+.109,[[.065,0],[.084,.097],[.084,.606],[.065,.726]],herbs?brass:0x83351e,'wood',12)
      m.box(a,y+.22,z-.006,.083,.075,.46,ebony)
    }
  }else if(name==='清风客栈'){
    // A tall enamel panel hung on a stile. No horizontal lintel inscription.
    const px=x-1.754
    m.box(px,1.997,z+.174,.697,2.523,.18,ebony)
    m.panel('plaque',px,1.997,z+.27,.611,2.424,0xffffff,art.label(name,name,true))
    for(const s of [-1,1])m.box(px,1.997+s*1.247,z+.175,.805,.092,.245,brass)
  }else if(name==='张记绸庄'){
    // Brocade edged scroll with turned wooden rollers.
    m.box(x,y,z+.1,3.026,.737,.075,0x773331)
    m.panel('plaque',x,y,z+.141,2.933,.667,0xffffff,face)
    for(const s of [-1,1]){
      m.box(x,y+s*.363,z+.129,3.272,.067,.127,red)
      for(const t of [-1,1])m.box(x+t*1.625,y+s*.363,z+.129,.095,.09,.146,brass)
      tassel(m,x+s*1.538,y-.395,z+.15,.46)
    }
  }else{
    const ornate=name==='三元楼'||name==='豐樂樓'
    const dark=name==='孙羊正店'
    const width=ornate?3.018:dark?3.57:w
    m.box(x,y,z,width+.162,h+.153,.219,ornate?red:ebony)
    if(name==='三元楼'){
      // The board sits forward of the curtain rod. Letter bearings follow
      // the painted hand instead of scaling three characters to the frame.
      const front=z+.135
      m.box(x,y,z+.118,width,h,.034,0x6d211b)
      const letters=[[-.789,.012,.604],[.011,.006,.653],[.801,-.006,.667]]
      letters.forEach(([dx,dy,size],i)=>relief(m,periodText(name,false)[i],x+dx,y+dy,front,.717,size))
      for(const s of [-1,1]){
        m.box(x,y+s*.285,front+.006,width-.08,.013,.015,0xc7924f,'detail:gilt')
        m.box(x+1.46*s,y,front+.006,.014,.583,.015,0xc7924f,'detail:gilt')
        for(const t of [-1,1]){
          m.box(x+s*1.373,y+t*.192,front+.009,.188,.026,.02,brass,'detail:wood')
          m.box(x+s*1.292,y+t*.238,front+.009,.023,.109,.022,brass,'detail:wood')
        }
        for(let k=0;k<8;k++){
          const pt=i=>[x+s*1.312+.085*cos(i*PI/4),y+.09*sin(i*PI/4),front+.018]
          m.beam(pt(k),pt(k+1),.023,.019,brass,'detail:gilt')
        }
        m.box(x+s*1.312,y,front+.015,.061,.061,.03,brass,'detail:gilt')
      }
    }else m.panel('plaque',x,y,z+.117,width,h,0xffffff,face)
    for(const s of [-1,1]){
      m.box(x,y+s*(h*.5+.033),z+.115,width+.241,.071,.088,ornate?brass:0x865233)
      if(ornate||dark){
        const k=x+s*(width*.5+.078)
        m.box(k,y,z+.101,.13,h+.296,.178,ornate?red:brass)
        for(const v of [-1,1])m.box(k,y+v*h*.488,z+.201,.135,.083,.065,brass)
        if(ornate){
          m.beam([k,y+.285,z+.08],[k+s*.73,y+.657,z+.08],.12,.116,brass)
          m.beam([k,y-.189,z+.08],[k+s*.44,y+.474,z+.08],.108,.126,red)
          tassel(m,k,y-.43,z+.09,.56)
        }
      }
    }
  }
}

export function tassel(m,x,y,z,h,layer='wood',attached=layer==='bannerCord'){
  if(!attached)m.hanging(y,h)
  m.lathe(x,y-h,z,[[.059,0],[.021,h*.58],[.038,h*.67],[.015,h*.81],[.01,h]],0xbe3922,layer,8)
  m.lathe(x,y-h*.447,z,[[.032,0],[.032,h*.103]],brass,layer==='wood'?'detail:wood':layer,8)
  if(!attached)m.hanging()
}

// Separate front and back UVs keep the writing upright on both approaches.
export function tradeFlag(m,art,x,y,title,style,length,width){
  const uv=art.label(title,style,true)
  const anchor=.76+width/2
  m.box(x,y+.07,.74,.079,.079,1.93,ebony)
  m.beam([x,y-.51,.085],[x,y+.053,.806],.08,.09,0xa06943)
  m.box(x,y+.065,1.714,.143,.145,.124,brass)
  const point=(u,t)=>[x+t*(.086*sin(u*PI*2+.7*t)+t*.159),y-length*t+.065*t*t*sin(u*PI),anchor+(u-.5)*width+.08*t*t]
  const tex=(u,v)=>[uv[0]+(uv[4]-uv[0])*v,uv[1]+(uv[3]-uv[1])*u]
  for(let i=0;i<8;i+=2)m.box(x,y+.027,point(i/8,0)[2],.035,.109,.046,brass)
  m.hanging(y,length)
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const a=i/8,b=(i+1)/8,t=j/8,s=(j+1)/8
    const A=point(a,s),B=point(b,s),C=point(b,t),D=point(a,t)
    const rect=[...tex(a,1-s),...tex(b,1-s),...tex(b,1-t),...tex(a,1-t)]
    m.quad('bannerSilk',0xffffff,A,B,C,D,rect)
    m.quad('bannerSilk',0xffffff,B,A,D,C,[...tex(1-b,1-s),...tex(1-a,1-s),...tex(1-a,1-t),...tex(1-b,1-t)])
    if(j===7)m.beam(A,B,.029,.039,brass,'bannerCord')
  }
  for(const u of [0,1])tassel(m,...point(u,1),.324,'bannerCord')
  m.hanging()
}
