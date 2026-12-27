// Stations are centred on the room plan. The cook tends the fire from
// the room (-Z), with the steaming baskets and wok facing the open sash.
const oak=0x603c28,elm=0x9b673d,cane=0xc29150,red=0x963e29,iron=0x393632
const paper=0xf3d7a0,clay=0x92684d,signs=[-1,1]

function bench(m,x,w,y){
  for(const s of signs){
    const u=x+s*(w/2-.095)
    for(const z of [-.457,.457])m.box(u,(y-.072)/2,z,.097,y-.072,.094,oak)
    m.box(u,.215,0,.083,.09,.968,elm)
    m.box(u,y-.131,0,.074,.125,.921,oak)
    m.box(x,y-.131,s*.459,w-.19,.113,.081,oak)
  }
  m.box(x,.282,0,w-.145,.044,.787,elm)
  m.box(x,y-.036,0,w,.072,1.12,elm)
  // The table and each small contact shadow sample the same plank.
  // Keep all rings within the existing wood draw and under fixed objects.
  return (u,z,r)=>{
    const point=(k,h)=>[u+h*Math.sin(k*Math.PI/7),y+.0016,z+h*Math.cos(k*Math.PI/7)]
    const uv=([a,,b])=>w<1.12?[(.56-b)*.46,a-x+w/2]:[(a-x+w/2)*.48,.56-b]
    const rim=[r+.041,r+.025,r+.011,r,r*.71,0]
    for(let i=1;i<rim.length;i++)for(let j=0;j<14;j++){
      const p=point(j,rim[i-1]),q=point(j+1,rim[i-1]),a=point(j+1,rim[i]),b=point(j,rim[i])
      m.quad('wood',elm,p,q,a,b,[...uv(p),...uv(q),...uv(a),...uv(b)],[1,.939,.801,.579,.337,.276][i])
    }
  }
}

// A bent handle is anchored at both ends. The middle span also serves
// as the hand grip on the steamer lid.
function bail(m,x,y,z,r,h,width,tint){
  let last=[x-r,y,z]
  for(let i=1;i<=8;i++){
    const t=Math.PI*i/8,next=[x-r*Math.cos(t),y+h*Math.sin(t),z]
    m.beam(last,next,width,width,tint)
    last=next
  }
}

function firebox(m){
  // The two flues share a partition and a thick, soot-darkened lintel.
  m.box(.276,.097,0,1.696,.194,1.046,0x786557,'stone')
  m.box(.276,.481,.189,1.696,.574,.668,clay,'stone')
  m.box(.276,.399,-.154,1.59,.402,.028,0x30251f,'stone')
  for(const [x,w] of [[-.454,.236],[.272,.432],[1.002,.244]])
    m.box(x,.399,-.333,w,.41,.374,clay,'stone')
  for(const x of [-.14,.684]){
    for(const s of signs){
      const u=x+s*.232
      m.box(u,.354,-.534,.097,.322,.072,0x81543c,'stone')
      m.beam([u,.509,-.537],[x+s*.126,.604,-.537],.073,.102,0x9b694d,'stone',true)
      m.beam([x+.04,.232,-.195],[x+s*.081,.232,-.545],.08,.076,s<0?0x493426:oak,'wood',true)
    }
    m.box(x,.594,-.536,.241,.106,.074,0x73503b,'stone')
  }
  m.box(.276,.685,-.332,1.696,.166,.378,0x8a6043,'stone')
  m.box(.276,.825,0,1.744,.114,1.113,0x847668,'stone')
  for(const x of [-.14,.684])
    m.lathe(x,.882,.035,[[.38,0],[.38,.049],[.344,.083],[0,.083]],0x574b40,'stone',20)
}

function steamers(m){
  const x=-.14,z=.035
  m.lathe(x,.96,z,[[.265,0],[.33,.09],[.346,.131],[.341,.154],[.285,.158]],iron,'glaze',24)
  // Each basket nests inside a raised lower hoop. The darker ties sit
  // on the laps of the split bamboo, staggered away from one another.
  for(let j=0;j<3;j++){
    const y=1.107+j*.164
    m.lathe(x,y,z,[[.308,0],[.322,.03],[.322,.151],[.307,.164]],j===1?0xc28947:cane,'reed',24)
    m.lathe(x,y,z,[[.323,.01],[.328,.014],[.328,.036],[.323,.042]],0x88502a,'wood',24)
    for(const s of signs){
      const t=.41+j*1.96+s*Math.PI/2,u=x+.321*Math.sin(t),v=z+.321*Math.cos(t)
      m.box(u,y+.093,v,.032,.109,.032,0x92592c,'reed')
    }
  }
  m.lathe(x,1.597,z,[[.308,0],[.335,.012],[.333,.053],[.271,.071],[0,.09]],cane,'reed',24)
  bail(m,x,1.678,z,.098,.079,.029,oak)
}

function wok(m){
  const x=.684,z=.035
  m.lathe(x,.952,z,[[.162,0],[.239,.054],[.299,.133],[.351,.238],
    [.367,.245],[.365,.267],[.339,.263],[.286,.157],[.212,.082],[.13,.042],[0,.034]],iron,'glaze',28)
  for(const s of signs){
    const u=x+s*.341
    for(const t of signs)m.beam([u,1.188,z+t*.073],[u+s*.072,1.271,z+t*.073],.024,.026,iron,'glaze')
    m.box(u+s*.072,1.271,z,.027,.028,.173,iron,'glaze')
  }
  // The paddle rests against the back rim, its blade inside the bowl.
  m.beam([.646,1.006,-.002],[.711,1.124,-.183],.115,.024,elm,'wood',true)
  m.beam([.711,1.119,-.173],[.937,1.421,-.54],.04,.044,oak,'wood',true)
}

function cuttingBoard(m){
  // Knife with a honed lower bevel. The blade meets the end-grain board
  // along its edge, clear of a few slices of ginger on the cook's side.
  m.box(-.851,.874,-.25,.467,.082,.475,0xbe925b)
  const x=-.881
  for(const s of signs){
    const p=(z,y,t=.008)=>[x+s*t,y,z]
    function face(tint,a,b,c,d){
      if(s>0)m.quad('glaze',tint,d,c,b,a)
      else m.quad('glaze',tint,a,b,c,d)
    }
    face(0x65605a,p(-.419,.947),p(-.152,.939),p(-.17,1.086),p(-.414,1.108))
    face(0xbdb39e,p(-.409,.914,.001),p(-.162,.914,.001),p(-.152,.939),p(-.419,.947))
    face(iron,p(-.414,1.108),p(-.17,1.086),p(-.172,1.093,0),p(-.415,1.115,0))
    for(const [z,v] of [[-.205,-.223],[-.279,-.245],[-.234,-.279],[-.346,-.318],[-.334,-.349]])
      m.beam([x+s*.071,.914,z],[x+s*.169,.914,v],.004,.004,0x937349)
  }
  for(const [a,b] of [[[-.414,1.108],[-.419,.947]],[[-.152,.939],[-.17,1.086]]]){
    const pt=(s,[z,y])=>[x+.008*s,y,z]
    m.quad('glaze',iron,pt(1,a),pt(-1,a),pt(-1,b),pt(1,b))
  }
  const handle=t=>[x,1.081+t*.061,-.396-t*.15]
  m.beam(handle(0),handle(1),.044,.046,oak,'wood',true)
  for(const t of [0,.683,.873])m.beam(handle(t),handle(t+.091),.049,.05,t?elm:0x8b6335)
  for(const [x,z,r,h] of [[-1.011,-.159,.037,.028],[-.988,-.219,.041,.015],
    [-.993,-.29,.036,.012],[-.962,-.323,.037,.019]]){
    m.lathe(x,.915,z,[[r*.91,0],[r,h*.8],[r*.88,h]],0xbb823b,'wood',9)
    m.lathe(x,.915+h,z,[[r*.88,0],[0,0]],0xeac47a,'wood',9)
  }
}

function crock(m,y,z){
  const x=-.865
  const belly=[[.128,0],[.134,.017],[.129,.027],[.163,.058],[.187,.117],
    [.197,.192],[.194,.251],[.179,.303],[.152,.34]]
  m.lathe(x,y,z,belly.map(([r,h])=>[r,h,.012]),0x9b5d38,'stone',22,(i,a,c)=>{
    const f=(i<3?.56:i>6?.73:1)+.117*Math.cos(a*4.73+i*.314)+.074*Math.sin(a*6)
    return {r:c.r*f,g:c.g*f,b:c.b*f}
  })
  m.lathe(x,y,z,[[.152,.34,.012],[.11,.369],[.092,.397],[.093,.411],
    [.118,.419],[.119,.439],[.114,.447],[.092,.445],[.09,.419]],0x552f22,'glaze',22)
  m.lathe(x,y,z,[[.088,.412],[.095,.47],[.087,.489],[0,.489]],cane,'reed',14)
  for(const h of [.385,.397])
    m.lathe(x,y+h,z,[[.102,0],[.105,.006],[.102,.012]],0xb08850,'wood',18)
  for(const s of signs)
    m.beam([x,.398+y,z-.103],[x+s*.054,y+.298+s*.011,z-.177],.012,.013,elm)
}

function kitchen(m){
  firebox(m)
  steamers(m)
  wok(m)
  const contact=bench(m,-.879,.55,.833)
  cuttingBoard(m)
  // Stoppered sauce jar by the shutter and a second jar below the board.
  contact(-.865,.259,.132)
  crock(m,.833,.259)
  crock(m,.304,-.126)
}

// Form the paper from the same bent ribs as the bare frame. Align a
// whole panel with the window and wrap one sheet around the full body.
function frame(m,x,y,z,n,profile,layer,tint,rib){
  const point=(i,[r,h])=>{
    const a=(2*i+1)*Math.PI/n
    return [x+r*Math.sin(a),y+h,z+r*Math.cos(a)]
  }
  const height=profile.at(-1)[1]
  for(let i=0;i<n;i++){
    for(let j=1;j<profile.length;j++){
      const lo=profile[j-1],hi=profile[j],p=point(i,lo),q=point(i,hi)
      m.beam(p,q,.013,.013,rib)
      if(layer)m.quad(layer,tint,p,point(i+1,lo),point(i+1,hi),q,
        [i/n,lo[1]/height,(i+1)/n,hi[1]/height])
    }
    for(const end of [profile[0],profile.at(-1)]){
      const p=point(i,end),q=point(i+1,end)
      m.beam(p,q,.03,.034,rib)
      if(layer){
        const c=[x,y+end[1],z]
        if(end[1])m.quad('wood',elm,p,q,c,c)
        else m.quad('wood',elm,q,p,c,c)
      }
    }
  }
}

function lanternBench(m){
  const contact=bench(m,0,2.26,.794)
  const x=-.701,z=.132
  contact(x,z,.189)
  contact(-.013,.167,.129)
  contact(-.52,-.337,.087)
  contact(.763,.277,.113)
  m.lathe(x,.794,z,[[.189,0],[.184,.041],[.152,.053]],red,'wood',12)
  frame(m,x,.845,z,12,[[.149,0],[.238,.076],[.292,.219],[.299,.361],
    [.263,.484],[.159,.588]],'fibrePaper',0xffcf7c,0x9a4e25)
  m.lathe(x,1.426,z,[[.174,0],[.18,.037],[.13,.065],[0,.065]],red,'wood',12)
  bail(m,x,1.485,z,.12,.146,.018,oak)
  // At the window's right edge a hoop ties the exposed bowed staves.
  frame(m,-.013,.811,.167,8,[[.121,0],[.19,.089],[.227,.25],
    [.201,.367],[.132,.456]],null,null,elm)
  m.lathe(-.013,1.051,.167,[[.23,0],[.23,.02]],cane,'wood',16)
  // Paste, a broad brush and the cut leaves. The last leaf curls
  // upwards against the paperweight instead of lying flush.
  m.lathe(-.52,.794,-.337,[[.083,0],[.082,.013],[.111,.04],[.13,.079],[.132,.123],
    [.119,.127],[.106,.084],[0,.054]],0x6c867e,'glaze',24)
  m.lathe(-.52,.794,-.337,[[.131,.11],[.135,.118],[.132,.123]],0x918452,'glaze',24)
  m.lathe(-.52,.884,-.337,[[.113,0],[0,.004]],0xe0c597,'glaze',16)
  m.beam([-.493,.891,-.338],[-.37,.957,-.36],.074,.032,paper,'wood',true)
  m.beam([-.375,.956,-.36],[-.118,1.07,-.401],.028,.032,oak,'wood',true)
  m.box(.594,.818,-.263,.881,.048,.454,0xe7ccb0,'fibrePaper')
  m.box(.835,.875,-.236,.083,.066,.409,0x576759,'glaze')
  m.quad('fibrePaper',paper,[.124,.843,.021],[.726,.843,-.058],
    [.745,.843,-.439],[.152,.843,-.489])
  m.quad('fibrePaper',paper,[.726,.843,-.058],[.797,.906,-.065],
    [.796,.904,-.438],[.745,.843,-.439])
  // A cut strip beside the wet brush and two trial lengths on the stack.
  for(const [a,b,u,v,y,tint] of [[-.361,.027,-.424,-.39,.797,red],
    [.201,.573,-.251,-.22,.847,0xc35932],[.228,.661,-.334,-.37,.847,0x963e29]])
    m.quad('fibrePaper',tint,[a,y,u],[b,y,v],[b,y,v-.036],[a,y,u-.036])
  // Match the bent and split bamboo to the rack outside. The paste and
  // the green ceramic weight use the same glaze as the cup.
  m.lathe(.763,.794,.277,[[.111,0],[.146,.038],[.138,.298],
    [.152,.329],[.121,.329],[0,.182]],0x59675d,'glaze',16)
  for(const [u,v,h] of [[-.167,.023,.654],[-.08,.154,.795],[.015,-.159,.709],[.196,.021,.608],[.113,.084,.73]])
    m.beam([.763+u*.19,.987,.277+v*.19],[.763+u,.794+h,.277+v],.018,.028,cane,'wood',true)
  for(const [v,h] of [[-.181,.352],[.093,.358],[-.048,.444]])
    m.beam([-.941,h,v],[.89,h,v+.044],.121,.11,cane,'wood',true)
  for(const u of [-.606,.552])
    m.box(u,.404,-.017,.049,.199,.427,oak,'wood')
}

export const northStations={酱灶长屋:kitchen,竹灯门楼:lanternBench}

// Look up from the worktop into a closed foot, including the underside
// of the overhanging cap. The upper boss meets the cord at +.16.
function underside(m,r,y,n,tint,layer){
  const pt=i=>[r*Math.sin(2*Math.PI*i/n),y,r*Math.cos(2*Math.PI*i/n)]
  const c=[0,y,0]
  for(let i=0;i<n;i++)m.quad(layer,tint,pt(i+1),pt(i),c,c)
}

export function northShade(m,front){
  if(front==='酱灶长屋'){
    // Broad, shallow oil light protected by a flared smoke cap.
    frame(m,0,-.189,0,8,[[.115,0],[.19,.077],[.159,.264]],'lantern',0xffbf76,oak)
    m.lathe(0,.076,0,[[.146,0],[.211,0],[.213,.019],[.088,.064],[.05,.084],[0,.084]],0x563927,'wood',16)
    m.lathe(0,-.248,0,[[.064,0],[.113,.036],[.128,.061],[0,.061]],0x6a3e2d,'wood',16)
    underside(m,.064,-.248,16,0x583929,'wood')
  }else if(front==='竹灯门楼'){
    // A lacquered hexagonal shade with a short knotted pendant.
    frame(m,0,-.219,0,6,[[.142,0],[.185,.058],[.185,.282],[.134,.338]],'mulberry',0xffe5ac,red)
    m.lathe(0,.119,0,[[.13,0],[.074,.041],[0,.041]],oak,'wood',12)
    m.lathe(0,-.265,0,[[.042,0],[.131,.031],[.134,.046]],red,'wood',12)
    m.lathe(0,-.35,0,[[.043,0],[.017,.061],[.026,.074],[.018,.091]],red,'wood',8)
    underside(m,.043,-.35,8,red,'wood')
    underside(m,.042,-.265,12,red,'wood')
  }else return false
  return true
}
