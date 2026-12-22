// Additional joinery in metres. All projecting work hangs on the ledger
// or stands on an existing counter, away from the central door.
import {hanging,branch} from './shops.js'

const soot=0x43271d,gold=0xc5934a,oak=0x916043,flax=0xcca464
const cloth=[0x8b916a,0xddb474,0x678389,0xad5436,0x567369,0xe1cbaa,0x837472,0xaf4027,0x59968e,0xac6351]
const hands=[-1,1]
const {cos,sin,PI}=Math
function disc(m,x,y,z,r,c,spokes){
  const point=(i,l)=>[x+r*l*sin(i*PI/10),y+r*l*cos(i*PI/10),z]
  for(let i=0;i<20;i++){
    const bevel=.017/r
    m.quad('wood',c,point(i,1+bevel),point(i,1-bevel),point(i+1,1-bevel),point(i+1,1+bevel))
    if(i%spokes===0)m.beam(point(i,.13),point(i,1),.017,.014,oak)
  }
  m.lathe(x,y-.027,z,[[.034,0],[.058,.026],[.03,.054]],gold,'wood',8)
}

function hood(m,w,y,d,c,tiles){
  const count=Math.ceil(w/.195)
  const edge=(i,t,h=0)=>{
    const u=2*i/count-1
    return [u*w/2,y+.14-t*.363+.127*t*u**4+h,.04+t*d]
  }
  for(let i=0;i<count;i++){
    const left=i/count,right=(i+1)/count
    m.quad(tiles?'tiles':'reed',tiles?0x767773:c,edge(i,1),edge(i+1,1),edge(i+1,0),edge(i,0),[left*w,0,right*w,d])
    m.quad('wood',soot,edge(i,0,-.073),edge(i+1,0,-.073),edge(i+1,1,-.073),edge(i,1,-.073))
    m.beam(edge(i,1,-.046),edge(i+1,1,-.046),.091,.105,c,'wood',true)
  }
  for(let i=0;i<=count;i++){
    m.beam(edge(i,0,.012),edge(i,1,.012),tiles?.062:.032,tiles?.054:.025,tiles?0x928776:flax,tiles?'stone':'wood',true)
    if(i%2===0||i===count)m.beam(edge(i,0,-.102),edge(i,1,-.102),.064,.065,oak,'wood',true)
  }
}

const ledgerWidth={
  3555567518:2.19,3838827953:1.947,1215864336:1.683,
  3910009051:2.241,2402323097:1.763,2989690819:1.951
}

export function household(m,b){
  const {feature,shift,span,projection,paint,tone,at,width,room}=b.design
  const side=Math.sign(projection),d=Math.abs(projection),z=b.d/2
  // Fitted ledgers where a standard bracket would land against a rafter.
  const w=ledgerWidth[b.id]??Math.min(3.46,span*.287),x=shift+side*span*.314
  const tint=cloth[paint],y=2.987+.018*paint
  // Give each narrow bay a returned head, corbels and end grain.
  m.face(0,at,z)
  m.box(0,2.817,.172,width+.068,.132,.317,tone)
  for(const s of hands){
    const u=s*(width/2-.124)
    m.box(u,2.711,.197,.136,.114,.347,oak)
    m.beam([u,2.452,.071],[u,2.716,.293],.078,.089,tone)
    m.box(u,2.713,.365,.086,.066,.024,gold)
  }
  if(room==='wall'){
    const h=.099+.013*paint
    for(const s of hands)m.box(s*(width/2-.128),1.682,.042,.067,2.015,.081,soot)
    for(let k=0;k<4;k++)m.box(0,.79+k*.133,.062,width-.21,.116,h,0x92826d,'stone')
    m.box(0,1.285,.135,width-.14,.068,.245,tone)
  }
  if(room==='gate'||room==='door'||room==='screen')hood(m,width+.112,3.176,d*.74,tone,true)
  m.face(0,x,z)
  const shelf=['花架','瓷架','药匾','编篓'].includes(feature)
  const covered=['货棚','雨檐','支窗'].includes(feature)
  const level=covered?y-.226:y
  const reach=covered?d*.86:d
  for(const s of hands){
    const a=s*w*.398
    m.box(a,level,reach*.5,.09,.101,reach+.201,tone)
    m.beam([a,level-.426,.062],[a,level-.031,reach*.78],.066,.076,oak)
    m.box(a,level,reach+.104,.11,.112,.032,gold)
  }
  m.box(0,level-.043,reach,w+.146,.077,.084,tone)
  if(covered){
    hood(m,w+.327,y,d+.1,tone,feature==='雨檐')
    if(feature==='支窗'){
      for(const s of hands){
        const a=s*w*.456
        m.beam([a,1.048,.117],[a*.945,y-.347,d],.041,.043,oak,'wood',true)
      }
      for(let i=-3;i<=3;i++)m.box(i*w/7,y-.368,d,.041,.185,.057,tone)
      m.box(0,y-.464,d,w,.053,.058,tone)
    }
  }else if(shelf){
    const depth=.415+d*.21
    for(const s of hands){
      const u=s*w*.467
      m.box(u,1.946,depth-.058,.064,1.803,.07,tone)
      m.box(u,1.072,depth*.46,.089,.105,depth+.137,oak)
      m.beam([u,.831,.078],[u,1.055,depth*.78],.058,.072,tone)
    }
    const trays=feature==='药匾'?3:2
    for(let j=0;j<trays;j++){
      const h=1.253+j*(trays===3?.447:.699)
      m.box(0,h,depth*.5,w,.068,depth,tone)
      m.box(0,h+.052,depth,w+.027,.063,.04,oak)
      const n=feature==='药匾'?2:Math.max(2,Math.floor(w/.611)),step=w*.86/n
      for(let k=0;k<n;k++){
        const a=step*(k+.5-n/2),r=Math.min(.205,step*.407),base=h+.034
        if(feature==='瓷架'||feature==='花架'){
          const height=.278+.036*((paint+2*k+j)%6)
          const glaze=[0x86ad9a,0xc5c6ac,0x754531,0x577879][(paint+j+k)%4]
          const foot=r*.46
          m.lathe(a,base-.004,depth*.49,[[foot,.001],[foot,.029],[r*.723,height*.38],
            [r*.691,height*.68],[r*.307,height*.86],[r*.308,height-.033],[r*.399,height],
            [r*.226,height],[r*.22,height-.072],[0,height-.084]],glaze,'glaze',16)
          if(feature==='花架'&&j===1){
            // Keep the branches below the two low braces in the north lane.
            if(b.id===3252149752||b.id===740377946){
              const length=b.id===3252149752?.306:.359
              for(let t=-2;t<=2;t++){
                const u=a+.011*t,y=base+height-.046,z=depth*.49
                const tip=[u+t*.064,y+length-.037*Math.abs(t),z+.107*sin(t+k)]
                const mid=[u+t*.046,y+length*.57,z+.072*sin(t+k)]
                m.quad('leaf',t%2?0x7a8c55:0x566d49,[u,y-.071,z],[mid[0]+.037,mid[1],mid[2]],tip,[mid[0]-.037,mid[1],mid[2]])
              }
            }else branch(m,a,base+height-.017,depth*.49,.592,121+k+paint,.021)
          }
        }else{
          const tall=feature==='药匾'?.096:.255+.051*((k+paint+j)%4)
          m.lathe(a,base,depth*.5,[[.73*r,0],[r,tall],[r-.027,tall],[r-.047,tall-.062],[0,tall-.062]],flax,'reed',12)
          m.lathe(a,base+tall-.054,depth*.5,[[r*.78,-.006],[r+.01,.023]],oak,'wood',12)
          if(feature==='药匾')for(let q=0;q<6;q++)m.box(a+.089*sin(q),base+tall-.038+.004*q,depth*.5+.077*cos(q),.055,.073,.084,q%2?tint:0x94713d)
        }
      }
    }
  }else if(feature==='吊粮架'){
    const h=y-.271
    for(const s of hands){
      m.beam([s*w*.4,y-.432,.074],[0,y,d],.092,.1,tone)
      m.box(s*.236,h-.409,d,.026,.838,.029,flax)
      m.beam([s*.236,h-.814,d],[s*.398,h-1.013,d],.029,.029,flax)
    }
    disc(m,0,h,d,.236,oak,4)
    m.box(0,h-1.147,d,.831,.316,.481,0xa97c48,'reed')
    for(const s of hands)m.box(s*.242,h-1.147,d,.044,.334,.494,flax)
  }else if(feature==='斜格'||feature==='团扇'){
    const r=Math.min(.602,w*.367)
    for(const s of hands){
      m.box(s*r,2.014,d,.055,1.869,.065,tone)
      m.box(0,2.014+s*r,d,2*r,.063,.064,tone)
    }
    if(feature==='团扇'){
      disc(m,0,2.014,d,r,gold,2)
      disc(m,0,2.014,d+.036,r*.528,tone,5)
      m.box(0,2.014,d+.013,.049,.046,.138,oak)
    }else{
      // The east lane has a denser privacy screen beneath the high window.
      const divisions=b.id===734291833?6:4
      for(let i=1-divisions;i<divisions;i++){
        const a=i*r*2/divisions,l=r-Math.abs(a/2)
        for(const s of hands)m.beam([a/2-l,2.014+s*(a/2+l),d+s*.013],[a/2+l,2.014+s*(a/2-l),d+s*.013],.03,.037,tone)
      }
    }
  }else if(feature==='门灯'){
    // Square travelling lanterns, tenoned posts, cap, copper foot and drop.
    for(const s of hands){
      const a=s*w*.351,top=y-.247,height=.41+.015*paint
      m.hanging(top+.228,-1,a,d)
      m.box(a,top+.105,d,.031,.246,.033,soot)
      m.box(a,top-height/2,d,.263,height,.261,0xffdeb4,'lantern')
      for(const j of hands)for(const k of hands)
        m.box(a+j*.13,top-height/2,d+k*.13,.026,height+.022,.026,tone)
      for(const h of [top,top-height]){
        m.box(a,h,d,.334,.052,.334,tone)
        m.box(a,h+.017,d,.339,.012,.339,gold)
      }
      m.box(a,top-height-.082,d,.046,.136,.048,0xbb482a)
      m.hanging()
    }
    m.box(0,y-.207,d,w*.45,.326,.123,tone)
    for(let i=-1;i<=1;i++)disc(m,i*w*.15,y-.207,d+.071,.088,gold,5)
  }else if(feature==='篾排'||feature==='卷帘'){
    const h=feature==='卷帘'?.577+.077*paint:1.411
    const n=feature==='卷帘'?1:3
    for(let i=0;i<n;i++){
      const a=(i+.5-n*.5)*w/n,l=h-.114*(i%2)
      m.hanging(y-.049,-1,a,d)
      m.panel('reed',a,y-l/2-.049,d,w/n-.043,l,0xd3af77,[0,0,w/n,l])
      m.box(a,y-l-.039,d,w/n,.075,.091,oak)
      for(const s of hands)m.box(a+s*w*.307/n,y-l*.5-.047,d+.022,.026,l,.021,soot)
      m.hanging()
    }
  }else if(feature==='画轴'){
    for(let i=-1;i<=1;i++){
      const a=i*w*.326,h=1.442-.165*Math.abs(i)
      m.hanging(y-.065,-1,a,d)
      m.box(a,y-h/2-.065,d,w*.301,h,.032,tint)
      m.box(a,y-.077,d,w*.322,.036,.062,oak)
      for(const s of hands)m.box(a,y-h/2-.065+s*(h/2-.075),d+.017,w*.276,.022,.021,gold)
      m.panel('scroll',a,y-h/2-.065,d+.021,w*.26,h-.144,0xffefd8,[0,(i+1)/3+.006,1,(i+2)/3-.006])
      m.box(a,y-h-.068,d,w*.326,.066,.059,oak)
      m.hanging()
    }
  }else{
    const n=feature==='晾衣'?3:feature==='垂帛'?4:feature==='酒旗'?1:2
    for(let i=0;i<n;i++){
      const h=(feature==='晾衣'?.681:feature==='垂帛'?1.29:.939)+.112*((paint+i*3)%4)
      const a=w*(i+.5-n*.5)/n
      const length=feature==='酒旗'?h+.312:h
      hanging(m,a,y-.139,d,w/n-.143,length,(paint+i)%4,.042)
      for(const s of hands)m.box(a+s*w*.252/n,y-.081,d,.039,.148,.094,flax)
    }
  }
  m.face(0)
}
