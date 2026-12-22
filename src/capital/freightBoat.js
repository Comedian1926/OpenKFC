import {meshWriter} from '../architecture/mesh.js'
const oak=0x714834,tar=0x412a22,red=0x843b26,reed=0xc39b64,elm=0x966640
// Heights are relative to the quay, water at -1.09. The cargo well is
// flanked by a small aft cabin and lashed bales forward. A clear transverse
// deck receives the shore plank between them.
export function freightBoat(art,fine,underway=false){
  const m=meshWriter(art)
  const n=fine?20:10,centre=2.98
  const cabin=underway?.56:0
  const half=t=>1.219-.897*Math.abs(t)**3.31
  function strake(t,s,h){
    const lift=Math.abs(t)**3.63*(t>0?.48:.256)
    return [5.64*t*(.883+.117*h),-1.49+h*1.23+lift,centre+s*half(t)*(.67+.33*h)]
  }
  for(let i=0;i<n;i++){
    const a=2*i/n-1,b=2*(i+1)/n-1
    const top=(t,s)=>strake(t,s,1)
    m.quad('wood',i%3?elm:oak,top(a,1),top(b,1),top(b,-1),top(a,-1))
    for(const s of [-1,1]){
      const l=s===1?a:b,r=s===1?b:a
      for(const [bottom,high,tint] of [[0,.45,tar],[.45,.87,oak],[.87,1,red]]){
        m.quad('wood',tint,strake(l,s,bottom),strake(r,s,bottom),strake(r,s,high),strake(l,s,high))
      }
      if(fine){
        for(const h of [.52,.84])m.beam(strake(l,s,h),strake(r,s,h),.072,.081,tar)
        if(underway||s>0||Math.abs(a+b)>.39)m.beam(top(l,s),top(r,s),.124,.148,tar)
        if(s===1)m.beam(top(a,-1),top(a,1),.029,.024,tar)
      }
    }
  }
  for(const t of [-1,1]){
    const a=t
    m.quad('wood',tar,strake(t,a,0),strake(t,-a,0),strake(t,-a,1),strake(t,a,1))
    m.box(5.58*t,t===1?.13:-.08,centre,.146,.42,.89,red)
    if(!underway)m.beam([t*4.55,-.08,centre-.67],[t*1.96,.43,1.21],.05,.05,reed,'reed')
  }
  // Low timber cabin with a lifted tile-grey board roof, open at the bow.
  m.box(-3.81,.64-cabin/2,centre,.126,1.732-cabin,1.934,oak)
  for(const s of [-1,1]){
    const z=centre+s*.966
    m.box(-2.51,.208,z,2.65,.86,.093,red)
    m.box(-2.51,1.369-cabin,z,2.71,.137,.145,tar)
    for(const x of [-3.81,-2.47,-1.2])m.box(x,.64-cabin/2,z,.132,1.752-cabin,.132,tar)
    if(fine){
      m.box(-2.51,.647,z,2.66,.084,.165,elm)
      for(let k=1;k<=15;k++)m.box(-3.81+k*.164,1.015-cabin/2,z,.052,.78-cabin,.053,oak)
    }
    for(let i=0;i<4;i++){
      const ridge=(x,j)=>[x,1.85-cabin-.586*j/4+.166*(j/4)**3+.127*((x+2.53)/1.72)**4,centre+s*j*.34]
      for(let j=0;j<4;j++){
        const a=-4.25+.86*j,b=a+.86,l=s<0?a:b,r=s<0?b:a
        m.quad('wood',0x525347,ridge(l,i),ridge(r,i),ridge(r,i+1),ridge(l,i+1))
        if(fine)m.beam(ridge(l,i),ridge(l,i+1),.073,.066,tar)
        if(i===3)m.beam(ridge(l,4),ridge(r,4),.101,.103,red)
        if(i===0&&s===1)m.beam(ridge(l,0),ridge(r,0),.148,.149,tar)
      }
    }
  }
  for(let i=0;i<3;i++)for(const s of [-1,1]){
    const x=1.23+i*.982,z=centre+s*.424,h=i===1?1.14:.72
    m.box(x,h/2-.204,z,.953,h,.79,i?reed:elm,'reed')
    if(fine)for(const a of [-.31,.31]){
      m.box(x+a,h-.191,z,.046,.045,.83,tar)
      for(const t of [-1,1])m.box(x+a,h/2-.19,z+t*.4,.048,h,.047,tar)
    }
  }
  // Struck mast and spars lie along the offshore gunwale under bridges.
  m.beam([-3.51,1.03,centre+1.18],[4.21,.43,centre+.78],.164,.173,elm,'wood',true)
  for(const x of [-.6,.6])m.box(x,.15,centre+1.1,.15,.847,.123,tar)
  if(underway){
    m.box(.02,.011,centre-.786,1.978,.11,.63,oak)
    for(const x of [-.62,.62])m.box(x,.088,centre-.786,.074,.072,.71,reed,'reed')
    return m.finish('汴河·行船舱货船')
  }
  // 36 cm rise is divided over the length of the gangboard.
  for(const x of [-.209,.209])m.beam([x,-.013,.91],[x,-.311,2.63],.4,.101,elm,'wood',true)
  for(let i=0;i<6;i++)m.box(0,.015-i*.046,1.079+i*.265,.82,.052,.044,tar)
  return m.finish('汴河·落桅舱货船')
}
