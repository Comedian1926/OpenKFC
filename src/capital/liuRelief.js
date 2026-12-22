// Original shallow stonework on the two bays facing Deng's gate.
// The relief is carved in low ridges. Each [x,y,r] marks a section
// across a limb, with the apex lifted out of the wall along local +Z.
const edge=0x887563,deep=0x574c3e,stone=0xb09b7e,light=0xcebb96
function horse(m,grazing){
  const coat=grazing?0x776657:0x8b6248
  const side=grazing?-.84:1
  function point(x,y,z){return [side*x,1.425+y,.179+z]}
  function ridge(rows,color,depth,along=false){
    let prev
    for(const [x,y,r] of rows){
      const p=k=>point(x+(along?0:k*r),y+(along?k*r:0),.003+depth*(1-Math.abs(k)))
      const row=[p(-1),p(0),p(1)]
      // Horizontal strips run left to right. Vertical strips run down.
      if(prev)for(let j=0;j<2;j++){
        const a=[prev[j],row[j],row[j+1],prev[j+1]]
        m.quad('stone',color,...(side<0?a.reverse():a))
      }
      prev=row
    }
  }
  function line(x,y,a,b,w,c=deep,h=.027){
    m.beam(point(x,y,h),point(a,b,h),w,w,c,'stone',true)
  }
  function leg(x,y,knee,hock,foot,fore,near){
    const [k,l]=knee,[u,v]=hock,[a,b]=foot
    const r=fore?.069:.105,z=near?.055:.023,c=near?coat:deep
    ridge([[x,y,r],[k,l,fore?.043:.066],[u,v,.029],[a-.023,b+.063,.019],[a,b+.021,.028]],c,z)
    ridge([[a-.007,b+.048,.029],[a+.013,b+.012,.052],[a+.012,b,.049]],deep,z+.005)
  }
  if(grazing){
    leg(-.284,.006,[-.188,-.162],[-.304,-.286],[-.299,-.486],false,false)
    leg(.252,-.028,[.197,-.199],[.151,-.324],[.14,-.486],true,false)
    leg(-.351,.017,[-.317,-.163],[-.453,-.279],[-.532,-.486],false,true)
    leg(.304,.005,[.353,-.193],[.386,-.321],[.448,-.486],true,true)
  }else{
    leg(-.28,.02,[-.223,-.114],[-.391,-.213],[-.714,-.375],false,false)
    leg(.276,.014,[.344,-.129],[.516,-.238],[.804,-.328],true,false)
    leg(-.321,.019,[-.229,-.135],[-.334,-.271],[-.39,-.486],false,true)
    leg(.301,.039,[.388,-.084],[.584,-.136],[.452,-.321],true,true)
  }
  ridge([[-.47,.073,.014],[-.437,.064,.118],[-.344,.056,.176],[-.229,.042,.161],
    [-.12,.02,.143],[.02,.018,.161],[.152,.04,.166],[.258,.063,.164],
    [.354,.065,.138],[.417,.077,.062],[.419,.083,.01]],coat,.069,true)
  if(grazing){
    ridge([[.26,.071,.132],[.397,.044,.123],[.496,-.047,.109],[.605,-.122,.092],
      [.719,-.177,.066],[.774,-.173,.018]],coat,.063,true)
    ridge([[.7,-.104,.051],[.731,-.183,.107],[.741,-.264,.068],[.786,-.389,.05],
      [.779,-.447,.047],[.764,-.466,.019]],coat,.067)
    ridge([[.307,.218,.024],[.433,.169,.042],[.545,.072,.057],[.68,-.074,.017]],deep,.05,true)
    line(.777,-.145,.864,-.083,.033)
    line(.739,-.124,.791,-.036,.025)
    line(.777,-.218,.764,-.21,.021,deep,.061)
    ridge([[-.408,.178,.026],[-.53,.072,.045],[-.588,-.136,.041],
      [-.689,-.274,.05],[-.747,-.38,.006]],deep,.045)
  }else{
    ridge([[.476,.443,.042],[.415,.384,.084],[.354,.291,.104],
      [.315,.179,.132],[.31,.071,.103],[.283,.021,.042]],coat,.058)
    ridge([[.164,.205,.014],[.255,.311,.058],[.34,.419,.048],[.454,.455,.01]],deep,.037,true)
    ridge([[.481,.447,.046],[.52,.396,.111],[.545,.301,.094],[.612,.264,.057],
      [.683,.191,.061],[.681,.156,.042],[.671,.14,.018]],coat,.068)
    line(.485,.434,.468,.525,.035)
    line(.522,.432,.561,.537,.026)
    line(.567,.367,.583,.365,.021,deep,.056)
    ridge([[-1.088,.153,.003],[-.93,.086,.031],[-.816,.063,.056],
      [-.708,.088,.063],[-.594,.157,.058],[-.528,.174,.045],[-.412,.164,.028]],deep,.046,true)
  }
  // Broken turf and reeds at the foot of each field.
  for(const [x,y,w] of [[-.73,-.51,.61],[.36,-.534,.67],[.81,-.485,.37]]){
    ridge([[x-w/2,y,.002],[x,y+.015,.021],[x+w/2,y,.004]],edge,.018,true)
  }
  for(const [x,s] of [[1.054,.84],[-1.078,.5]]){
    for(let j=-2;j<=2;j++)ridge([[x+j*.096,-.49+s*(.38-Math.abs(j)*.083),.001],
      [x+j*.039,-.375,.017],[x,-.49,.006]],0x736f58,.02)
  }
}

export function liuRelief(m,block){
  for(const sign of [-1,1]){
    // The grazing field ends before the lattice jamb at z=34.75.
    // Leave the full opening and the existing stone pier visible.
    const w=sign>0?1.149:1.4335
    const z=sign>0?33.52:30.311
    m.face(3,-6.07,z)
    block(-6.27,z,.1,2*w,2.147,.703)
    m.box(0,1.425,.165,2*w-.086,1.367,.031,stone,'stone')
    for(const s of [-1,1]){
      m.box(0,1.425+s*.679,.198,2*w,.085,.081,edge,'stone')
      m.box(0,1.425+s*.611,.196,2*w-.187,.027,.05,light,'stone')
      m.box(s*(w-.0435),1.425,.198,.087,1.276,.081,edge,'stone')
      m.box(s*(w-.1135),1.425,.196,.027,1.243,.05,light,'stone')
    }
    horse(m,sign>0)
  }
  m.face(0)
}

// Hitching rail on the blind bay north of the gate, clear of the window.
export function hitchBay(m,block){
  m.face(3,-6.07,26.65)
  const oak=0x593621,iron=0x423b30
  for(const s of [-1,1]){
    const x=s*1.037
    m.lathe(x,0,.736,[[.193,0],[.193,.109],[.153,.177],[.142,.832],
      [.164,.883],[.134,.919],[.129,1.152],[.166,1.18],[.117,1.285],[0,1.327]],edge,'stone',8)
    for(const h of [.291,.895])m.lathe(x,h,.736,[[.159,0],[.16,.049],[.143,.053]],iron,'stone',8)
    m.box(x,1.041,.883,.074,.082,.129,iron,'stone')
    for(let j=0;j<16;j++){
      const rim=k=>[x+.106*Math.cos(k*Math.PI/8),.95+.106*Math.sin(k*Math.PI/8),.958]
      m.beam(rim(j),rim(j+1),.022,.025,iron,'stone')
    }
  }
  m.box(0,.784,.736,2.134,.136,.121,oak)
  for(let j=-2;j<=2;j++){
    const x=-.72+j*.022
    m.box(x,.784,.736,.021,.158,.149,0xb69963,'reed')
  }
  for(let j=0;j<18;j++){
    const rope=k=>[-.72+k*.072,.798-.456*Math.sin(k*Math.PI/18),.828]
    m.beam(rope(j),rope(j+1),.023,.026,0xb69963,'reed')
  }
  m.face(0)
  block(-6.806,26.65,.443,2.461,1.327)
}
