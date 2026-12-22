import {rng} from '../craft.js'


const {PI,cos,sin}=Math
const wood=0x966340,bark=0x553320,reed=0xc39153,rim=0x483731
// Wrap the first fold over a shared line instead of suspending each
// length on a separate wooden roller. The cut ends hang at uneven heights.
export function drape(m,x,y,z,w,h,pattern,fold){
  const pt=(u,v)=>{
    const ripple=sin(15*u+.94*v)+.33*sin(39*u-2*v)
    return [x+w*(u-.5)+.059*v*v,y-h*v+.036*v*ripple,
      z+.062+fold*ripple*(.26+.83*v)+.04*sin(v*PI)]
  }
  m.hanging(y,h)
  const tex=(u,v)=>[pattern*.25+.005+u*.24,.99-v*.978]
  for(let i=0;i<20;i++){
    const a=i/20,b=(i+1)/20
    for(let j=0;j<6;j++){
      const f=j/6,t=(j+1)/6
      m.quad('loom',0xfff6df,pt(a,t),pt(b,t),pt(b,f),pt(a,f),[...tex(a,t),...tex(b,t),...tex(b,f),...tex(a,f)])
    }
    const turn=u=>[x+w*(u-.5),y+.069,z-.014]
    const back=u=>[x+w*(u-.5),y-.149,z-.062]
    m.quad('loom',0xf6d7af,pt(a,0),pt(b,0),turn(b),turn(a),[...tex(a,.08),...tex(b,.08),...tex(b,0),...tex(a,0)])
    m.quad('loom',0xb79870,turn(a),turn(b),back(b),back(a),[...tex(a,0),...tex(b,0),...tex(b,.1),...tex(a,.1)])
    m.beam(pt(a,1),pt(b,1),.014,.017,reed,'detail:wood')
  }
  m.hanging()
}
function shadow(m,x,z,w,d,y=.022){
  m.quad('detail:contact',0xffffff,[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d])
}
function tub(m,x,z,r,h,handle=false){
  const y=.017
  shadow(m,x,z,r*1.53,r*1.47)
  m.lathe(x,y,z,[[r*.83,0],[r,h],[r-.032,h],[r-.039,h*.69]],wood,'wood',22)
  for(const a of [.16,.79]){
    const b=r*(.83+.17*a)+.008
    m.lathe(x,y+h*a,z,[[b,0],[b+.005,.036]],rim,'stone',22)
  }
  for(let j=0;j<22;j++){
    const a=j*PI/11
    const at=t=>[x+sin(a)*r*(.83+.17*t),y+h*t,z+cos(a)*r*(.83+.17*t)]
    m.beam(at(0),at(1),.009,.009,bark,'detail:wood')
  }
  m.lathe(x,y+h*.71,z,[[r*.93,0],[0,0]],0x435d59,'glaze',24)
  if(handle){
    for(const s of [-1,1])m.box(x+s*(r-.011),h+.045,z,.043,.297,.069,bark)
    m.box(x,h+.185,z,r*2+.04,.054,.057,wood)
  }
}
function broom(m,x,z){
  m.beam([x,.369,z],[x+.256,1.913,z-.336],.05,.051,reed,'wood',true)
  for(let j=-9;j<=9;j++){
    const a=x+.021*j
    m.beam([a,.022,z+.08*cos(j*7)],[x+.02+.005*j,.493,z-.031],.034,.047,j%3===0?0xb38541:0xd1a562,'detail:wood',true)
  }
  for(let i=0;i<3;i++)m.box(x+.013,.355+.048*i,z-.022,.206-i*.031,.023,.106,rim)
}
function woodpile(m,x){
  const random=rng(425)
  for(const a of [-.73,.68])m.box(x+a,.095,.701,.106,.173,.796,bark)
  for(const s of [-1,1])m.box(x+s*.85,.434,.65,.074,.819,.123,wood)
  for(let row=0;row<6;row++)for(let i=0;i<[9,8,9,8,7,4][row];i++){
    const px=x+(i-4+(row%2)*.5)*.188+.025*(random()-.5),py=.267+.153*row+.017*random(),pz=.942+.231*random()
    const a=random()*PI,r=.09+.023*random(),cut=[px,py,pz+.003]
    const loop=Array.from({length:7},(_,k)=>{
      const size=r*(.957+.119*random()),t=a+k*PI*2/7
      return [size*cos(t),size*sin(t)]
    })
    const at=(k,d=1,z=pz)=>[px+d*loop[k%7][0],py+d*loop[k%7][1],z]
    for(let k=0;k<7;k++){
      m.quad('wood',k%2?bark:0x70422a,at(k),at(k,1,.334),at(k+1,1,.334),at(k+1))
      m.quad('wood',k===2?0xab7542:0xd8a362,at(k),at(k+1),cut,cut,[0,0,.08,.08])
      for(const d of [r*5,.83])m.quad('detail:wood',0xa16d3c,at(k,d,pz+.005),at(k+1,d,pz+.005),
        at(k+1,d-.061,pz+.005),at(k,d-.061,pz+.005))
    }
    m.beam([px,py,pz+.008],at(i%3+2,.91,pz+.008),.007,.008,bark,'detail:wood')
  }
  shadow(m,x,.702,1.417,.774)
  tub(m,x+1.266,.803,.281,.487,true)
  broom(m,x-.997,.557)
}

function apothecary(m,art,x){
  const random=rng(104)
  for(const s of [-1,1])for(const t of [-1,1]){
    const px=x+1.354*s,pz=.794+.309*t
    m.box(px,.373,pz,.11,.741,.104,bark)
    m.box(px,.251,.798,.086,.111,.829,wood)
    shadow(m,px,pz,.221,.201)
  }
  m.box(x,.737,.785,3.026,.12,.886,wood)
  m.box(x,.299,.771,2.799,.109,.096,bark)
  for(let i=0;i<3;i++){
    const px=x+(i-1)*.931,z=.782,y=.802
    m.lathe(px,y,z,[[.358,0],[.414,.095],[.391,.107],[.354,.028],[0,.028]],reed,'wood',32)
    for(let k=0;k<42;k++){
      const a=k*PI/21
      m.beam([px+sin(a)*.36,y,z+cos(a)*.36],[px+sin(a)*.417,y+.098,z+cos(a)*.417],.013,.012,0x794327,'detail:wood')
    }
    for(let k=0;k<85;k++){
      const a=random()*2*PI,r=.316*Math.sqrt(random()),t=random()*PI
      const u=px+r*cos(a),v=z+r*sin(a),h=y+.046+(.338-r)*.18*random()
      if(i===0)m.lathe(u,h,v,[[.039,0],[.045,.012],[0,.015]],k%3?0xe1b761:0xffde98,'detail:wood',6)
      else{
        const pt=(l,b,q)=>[u+l*cos(t)+b*sin(t),h+q,v+l*sin(t)-b*cos(t)]
        m.quad('detail:wood',i===1?k%3?0x678041:0xaab25b:k%3?0xcd6021:0xf29938,pt(-.07,0,0),pt(0,-.03,.018),pt(.071,0,.015),pt(0,.03,.029))
      }
    }
    const herb=['生薑','薄荷','陳皮'][i]
    m.box(px,.627,1.257,.382,.223,.03,bark)
    m.panel('plaque',px,.631,1.276,.35,.184,0xffffff,art.label(herb,'paper',false,true))
    for(const s of [-1,1])m.box(px+.125*s,.76,1.263,.012,.119,.014,reed)
    // Tied bunches hang from a rail behind the trays.
    const cx=px+.117+.13*random(),drop=1.27+.26*random()
    m.box(cx,2.211,.347,.017,.637,.022,reed)
    for(let j=-4;j<=4;j++){
      const end=[cx+.051*j+.067*(random()-.5),drop+random()*.34,.395+.161*random()]
      m.beam([cx,2.002,.351],end,.027,.02,reed,'detail:wood')
      for(let k=1;k<6;k++){
        const t=k/6
        const b=[cx+(end[0]-cx)*t,2+(end[1]-2)*t,.351+(end[2]-.351)*t]
        const s=random()<.5?1:-1
        m.beam(b,[b[0]+(.04+.08*random())*s,b[1]-.071-.08*random(),b[2]+.104*random()],.038,.014,j%3?0x93934a:0x616532,'detail:wood',true)
      }
    }
    m.box(cx,1.958,.348,.096,.052,.083,0x9b4323)
  }
  m.box(x,2.525,.35,3.342,.075,.081,bark)
  for(const s of [-1,1])m.box(x+s*1.534,2.51,.158,.074,.086,.43,bark)
}
function clothYard(m,x,silk){
  const w=silk?3.542:2.749
  for(const s of [-1,1]){
    const a=x+s*w/2
    m.beam([a,2.326,.048],[a,2.317,.702],.061,.067,bark)
    m.beam([a,2.017,.099],[a,2.323,.596],.047,.053,wood)
  }
  const cord=t=>[x+w*(t-.5),2.331-(silk?.035:.186)*sin(PI*t),.657]
  for(let j=0;j<18;j++)m.beam(cord(j/18),cord((j+1)/18),.028,.033,reed)
  for(const [u,f,h,c] of silk?[[.153,.75,1.277,3],[.418,.836,1.446,0],[.78,1.131,1.242,1]]:
    [[.152,.527,.737,2],[.488,.897,1.018,2],[.832,.37,.621,2]]){
    const [px,y,z]=cord(u)
    drape(m,px,y-.024,z,f,h,c,.042)
    for(const s of [-1,1])m.box(px+s*f*.39,y,z,.037,.153,.099,wood)
  }
  if(silk){
    for(const [i,paint] of [0x385258,0x38334a,0x71342c].entries()){
      const px=x+(i-1)*1.042,z=.798,r=.421
      shadow(m,px,z,.589,.584)
      m.lathe(px,.017,z,[[.309,0],[.39,.129],[r,.527],[.398,.648],[.423,.686],[.418,.729],[.365,.73],[.346,.581]],i===1?0x715044:0x583527,'glaze',32)
      m.lathe(px,.643,z,[[.37,0],[0,0]],paint,'glaze',32)
      m.beam([px-.45,.781,z+.121+i*.09],[px+.44,.781,z-.108-i*.04],.044,.049,0xc69461,'wood',true)
    }
  }else{
    tub(m,x-.549,.818,.463,.284)
    tub(m,x+.568,.742,.253,.494,true)
    for(let j=0;j<13;j++)m.box(x-.58,.222+j*.033,.957-j*.038,.276,.038,.048,j%2?wood:reed)
    for(const dx of [-.145,.145])m.beam([x-.58+dx,.171,1.016],[x-.58+dx,.687,.428],.031,.055,bark,'wood',true)
  }
}
export function laneWork(m,art,x,kind){
  if(kind==='noodles')woodpile(m,x-.219)
  else if(kind==='herbs')apothecary(m,art,x)
  else clothYard(m,x,kind==='silk')
}
