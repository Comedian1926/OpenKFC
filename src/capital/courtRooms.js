import {chancery} from './chancery.js'
import {serviceBench} from './mealService.js'
// Local +Z is the entrance. Use the hall writer so the small fittings
// share the existing surface batches, shadow pass and district lifetime.
const ink=0x42281f,red=0x8d3523,brass=0xc19b62,cedar=0x78442c,jade=0x6c9585
const paper=0xe2d2a6,blue=0x425663,clay=0xb27144
const spines=[blue,0x556454,0x984d31,0x685041,0xb08a55]

export function fitRooms(m,block,{name,type,w,d,h,eave}){
  const front=d/2,back=-front,ceiling=h+eave
  const box=(x,y,z,a,b,c,color,slot)=>m.box(x,h+y,z,a,b,c,color,slot)
  const post=(x,z,height,r=.078)=>box(x,height/2,z,r,height,r,ink)
  function rug(x,z,a,b,tone){
    for(const [i,color] of [ink,brass,tone].entries()){
      const u=(a-i*.137)/2,v=(b-i*.137)/2,y=h+.021+i*.007
      m.quad('loom',color,[x-u,y,z+v],[x+u,y,z+v],[x+u,y,z-v],[x-u,y,z-v],[0,0,u*.96,v*2])
    }
  }
  function table(x,z,a,b,y){
    box(x,y-.05,z,a,.1,b,cedar)
    box(x,y-.17,z,a-.18,.15,b-.11,ink)
    for(const s of [-1,1]){
      const u=x+s*(a/2-.18)
      for(const t of [-1,1])post(u,z+t*(b/2-.115),y-.1,.094)
      box(u,.22,z,.068,.081,b-.12,cedar)
      box(x,y-.111,z+s*(b/2-.044),a-.24,.024,.027,brass)
    }
    block(x,z,a,b,h+y)
  }
  function boundBooks(x,y,z,n,seed){
    for(let i=0;i<n;i++){
      const u=x+.017*Math.sin(i+seed),v=y+.036+.074*i
      box(u,v,z,.46,.072,.305,spines[(seed+i)%5])
      m.panel('stone',u,h+v,z+.154,.425,.048,paper)
      m.panel('wood',u-.14,h+v,z+.157,.027,.062,ink)
    }
  }
  function vessel(x,y,z,r,tall,tone){
    m.lathe(x,h+y,z,[[.64*r,0],[r,tall*.57],[r*.87,tall*.81],[r*.55,tall*.91],
      [r*.59,tall],[r*.38,tall],[r*.36,tall*.83]],tone,'glaze',10)
  }
  function dish(x,y,z,r){
    m.lathe(x,h+y,z,[[r*.36,0],[r,.095],[r*.93,.112],[r*.42,.047],[0,.044]],0xd1d6b2,'glaze',10)
  }
  function scroll(x,y,z){
    box(x,y+.014,z,.91,.024,.5,paper,'stone')
    for(const s of [-1,1])m.beam([x+s*.45,h+y+.047,z-.3],[x+s*.45,h+y+.047,z+.3],.078,.078,brass,'stone',true)
    for(let j=0;j<8;j++){
      const u=x-.31+j*.086,v=h+y+.027,t=z-.12-.04*(j%3)
      m.quad('wood',ink,[u,v,z+.17],[u+.013,v,z+.17],[u+.013,v,t],[u,v,t])
    }
    box(x+.65,y+.033,z+.02,.21,.065,.145,0x343738,'stone')
    m.lathe(x-.71,h+y,z-.06,[[.074,0],[.09,.197],[.066,.197],[.063,.155]],cedar,'wood',8)
    for(let j=-2;j<=2;j++)m.beam([x-.71,h+y+.18,z-.06],[x-.71+j*.049,h+y+.45-j*.016,z-.06+j*.024],.021,.023,ink)
  }
  function shelving(x,z,a,rows,store){
    const pitch=store?.57:.44,height=rows*pitch+.34
    m.panel('wood',x,h+height/2,z-.168,a,height,ink)
    for(const s of [-1,0,1])box(x+s*a/2,height/2,z,.081,height,.51,cedar)
    for(let j=0;j<=rows;j++){
      const level=.22+j*pitch
      box(x,level,z,a+.15,.082,.56,j===rows?red:cedar)
      if(j===rows)break
      for(const s of [-1,1]){
        const u=x+s*a/4,y=level+.041
        if(store){
          vessel(u-.23,y,z,.161,.32,j%2?jade:clay)
          vessel(u+.19,y,z,.127,.253,j%2?paper:jade)
        }else{
          boundBooks(u-.22,y,z,2+(j+(s+1)/2)%3,j+1)
          box(u+.22,y+.136,z,.36,.272,.32,spines[(j+3)%5])
          m.panel('stone',u+.22,h+y+.15,z+.163,.096,.152,paper)
        }
      }
    }
    block(x,z,a+.13,.56,h+height)
  }
  function hanging(x,z,length,tone){
    box(x,eave-.68,z,length+.24,.22,.24,ink)
    m.panel('beamPaint',x,ceiling-.68,z+.126,length,.154,0xe1c586,[0,0,3,1])
    for(let i=0;i<16;i++){
      const point=(j,y)=>[x+length*(j/16-.5),y,z+(j%2)*.078]
      const lip=j=>ceiling-.99-.38*Math.abs(Math.cos(j*Math.PI/8))
      m.quad('loom',tone,point(i,lip(i)),point(i+1,lip(i+1)),point(i+1,ceiling-.77),point(i,ceiling-.77),[i/8,0,(i+1)/8,1])
    }
  }
  m.face(0)
  if(type==='collection'){
    // Baohe: viewing a handscroll brought from the collection. No claim
    // that a specific painting or the entire archive stood in this room.
    const x=-6.34,z=-1.77,y=h+.89
    table(x,z,3.68,1.32,.86)
    box(x,.875,z,3.29,.03,1.13,paper,'fibrePaper')
    const a=1.32,b=.443
    m.quad('landscape',0xfff6de,[x-a,y+.003,z+b],[x+a,y+.003,z+b],
      [x+a,y+.003,z-b],[x-a,y+.003,z-b],[0,0,1,1])
    for(const s of [-1,1]){
      const u=x+s*1.48
      m.beam([u,y+.06,z-.58],[u,y+.06,z+.58],.119,.12,cedar,'wood',true)
      for(const t of [-1,1])box(u,.95,z+t*.602,.082,.08,.044,brass,'gilt')
      shelving(s*6.27,back+.92,3.14,5,false)
    }
    table(6.38,z,3.32,1.15,.86)
    scroll(5.9,.86,z)
    for(let i=0;i<3;i++)boundBooks(7.39,.86,z+(i-1)*.351,2+i,i+2)
  }else if(type==='reserve'){
    // Huangyi: screened storage between uses. No staged funeral.
    for(const sign of [-1,1]){
      const x=sign*4.76,z=-1.94
      table(x,z,2.72,1.13,.74)
      for(let j=-1;j<=1;j++){
        const u=x+j*.82
        if(sign<0){
          const n=[3,2,4][j+1],top=.74+n*.122
          for(let k=0;k<n;k++){
            const left=u+Math.sin(j+k)*.017,y=.801+k*.122
            box(left,y,z,.716,.122,.81,k%2?0xae8c63:0xdcc18d,'fibrePaper')
            // The folded lip is on the aisle side. Leave room for the ties.
            box(left,y+.021,z+.408,.684,.012,.006,0xb29265,'fibrePaper')
          }
          for(const s of [-1,1]){
            const p=u+s*.204
            box(p,top+.008,z,.033,.016,.844,ink)
            for(const f of [-1,1])box(p,(.74+top)/2,z+f*.418,.033,top-.74,.008,ink)
          }
          box(u,top+.006,z+.122,.187,.012,.358,0xe3cfac,'fibrePaper')
          box(u,top+.018,z+.214,.066,.012,.066,red)
        }else{
          box(u,.96,z,.73,.44,.779,0xa36136)
          box(u,1.22,z,.76,.08,.804,0xc38b57)
          for(const s of [-1,1]){
            box(u+s*.255,.96,z+.395,.035,.44,.011,ink)
            box(u+s*.255,1.266,z,.035,.012,.804,ink)
            box(u+s*.255,1.22,z+.409,.035,.08,.014,ink)
          }
          box(u,1.117,z+.405,.091,.167,.035,brass,'gilt')
          box(u,1.158,z+.428,.149,.034,.012,ink)
        }
      }
    }
  }else if(type==='attendance'){
    // The kitchen faces this hall. Portable rails wait in the south bay
    // between meal services, leaving the east door and centre aisle open.
    for(const [x,z] of [[-6.54,-2.41],[-5.87,-1.36]]){
      for(const s of [-1,1]){
        const u=x+s*1.31
        box(u,.066,z,.254,.132,.68,ink)
        box(u,.644,z,.12,1.024,.121,0xc1482a)
        box(u,1.182,z,.146,.052,.146,brass,'gilt')
      }
      for(const y of [.317,1.02])box(x,y,z,2.5,.1,.087,0xca502e)
      for(let j=-5;j<=5;j++)box(x+j*.216,.6685,z,.051,.603,.045,0xba7d4a)
      block(x,z,2.874,.68,h+1.208)
    }
    // A register, writing kit and a divided tray for duty markers.
    table(6.13,-1.81,3.24,1.1,.85)
    scroll(5.6,.85,-1.8)
    box(7.05,.89,-1.77,.86,.08,.54,ink)
    for(let j=-2;j<=2;j++){
      const x=7.05+j*.155
      box(x,.954,-1.77,.116,.048,.416,j===1?red:0xd5ad71)
      box(x,.985,-1.65,.092,.014,.03,ink)
    }
    boundBooks(7.17,.85,-2.20,2,1)
    hanging(0,back+.71,w*.48,red)
  }else if(type==='residence'){
    const cool=name==='太子宫'
    const tone=cool?0x46615c:0x983f30
    const x=-w*.305,z=back+3.11
    rug(x,z+.52,4.42,3.66,tone)
    // Raised sleeping platform and tied curtains. Keep the open side
    // towards the tea table, away from the standing screen at the rear.
    box(x,.263,z,3.39,.46,1.89,ink)
    box(x,.534,z,3.58,.114,2,cedar)
    box(x,.67,z,3.31,.157,1.83,0xe5b879,'loom')
    box(x-.4,.798,z,2.42,.1,1.72,tone,'courtSilk')
    box(x+1.19,.851,z,.38,.2,1.17,0xdcc291,'loom')
    for(const s of [-1,1]){
      for(const t of [-1,1])post(x+s*1.72,z+t*.953,2.86,.112)
      box(x,2.74,z+s*.95,3.65,.206,.127,red)
      m.panel('beamPaint',x,h+2.74,z+s*.95+.068,3.44,.144,0xeec480,[0,0,3,1])
      for(let i=0;i<6;i++){
        const p=(j,y,a)=>[x+s*(1.65-a*j/6),h+y,z+.956+(j%2)*.053]
        const quad=(y,a,t,b)=>{
          const points=[p(i,y,a),p(i+1,y,a),p(i+1,t,b),p(i,t,b)]
          m.quad('loom',i%2?tone:0xa87649,...(s===1?points.reverse():points))
        }
        quad(.21,.43,1.41,.19)
        quad(1.41,.19,2.65,.84)
      }
      box(x+s*1.55,1.41,z+.98,.27,.091,.15,brass)
    }
    box(x,2.88,z,3.66,.105,2.18,tone,'loom')
    box(x,1.66,z-.91,3.36,1.93,.07,tone,'loom')
    block(x,z,3.66,2.18,h+2.93)
    const u=w*.29
    table(u,z,2.38,.78,.84)
    // Bronze mirror with a dark rim on a small dressing stand.
    box(u,1.12,z-.17,.093,.59,.098,ink)
    for(let j=0;j<20;j++){
      const p=(k,r)=>[u+r*Math.cos(k*Math.PI/10),h+1.52+r*Math.sin(k*Math.PI/10),z-.093]
      m.quad('gilt',brass,p(j,.445),p(j+1,.445),p(j+1,.381),p(j,.381))
      m.quad('stone',0x88978a,p(j,.38),p(j+1,.38),p(j,0),p(j,0))
    }
    vessel(u+.79,.84,z,.145,.38,jade)
    box(u-.74,.94,z,.53,.2,.34,red)
    box(u-.74,1.045,z,.55,.051,.36,brass)
    hanging(0,back+.64,w*.53,tone)
  }else if(type==='banquet'){
    hanging(0,back+.69,w-.96,red)
    for(const s of [-1,1]){
      const x=s*3.73
      rug(x,0,3.61,6.76,red)
      for(const t of [-1,1]){
        const z=t*1.65
        table(x,z,1.96,.83,.61)
        box(x,.621,z,1.72,.017,.71,red,'loom')
        for(const a of [-1,1]){
          dish(x+a*.35,.63,z+.09,.19)
          vessel(x+a*.62,.63,z-.19,.085,.136,jade)
        }
        vessel(x,.63,z-.13,.125,.29,0xe9ca91)
        box(x,.12,z-.9,.82,.18,.59,0xb47542,'courtSilk')
        block(x,z-.9,.82,.59,h+.21)
      }
      shelving(s*w*.365,back+.88,2.62,4,true)
    }
    table(0,back+1.21,3.85,.96,.94)
    for(let i=-2;i<=2;i++)vessel(i*.68,.94,back+1.21,.185,i%2?.35:.55,i%2?brass:jade)
  }else if(type==='service'){
    for(const s of [-1,1]){
      shelving(s*6.99,back+.89,3.31,4,true)
      const x=s*3.05,z=back+1.38
      box(x,.46,z,3.32,.92,1.38,0x968976,'stone')
      box(x,.954,z,3.44,.096,1.46,0x605956,'stone')
      for(const t of [-1,1]){
        const u=x+t*.82
        box(u,.413,z+.696,.74,.53,.025,ink)
        m.panel('stone',u,h+.4,z+.717,.61,.399,0x2d2520)
        m.lathe(u,h+1,z,[[.25,0],[.55,.24],[.57,.282],[.51,.29],[.28,.09],[0,.09]],0x514e44,'stone',12)
        for(let i=0;i<3;i++)box(u+.17*(i-1),.195,z+.75,.13,.098,.34,cedar)
      }
      block(x,z,3.44,1.73,h+1.29)
      const prep=s*4.36
      table(prep,1.17,3.38,1.16,.86)
      if(s===1)serviceBench(m,prep,h+.86,1.17)
      else{
        box(prep,.912,1.17,1.21,.104,.74,0xb88554)
        for(let i=-1;i<=1;i++)dish(prep+.99,.86,1.17+i*.33,.154)
        vessel(prep-1.14,.86,1.17,.24,.5,clay)
      }
      for(let j=0;j<3;j++){
        const a=s*(6.98+j*.87)
        vessel(a,0,2.21,.39,.87,j===1?jade:clay)
        block(a,2.21,.76,.76,h+.87)
      }
    }
  }else if(type==='office'){
    chancery(m,{name,w,d,h},{box,rug,table,boundBooks,shelving})
  }else if(type==='study'||type==='library'||type==='council'){
    const library=type==='library',council=type==='council'
    const x=-w*.246,z=-.06*d
    const length=council?3.72:2.18
    rug(x,z+.25,length+1.09,2.96,0x664434)
    table(x,z,length,.87,.842)
    scroll(x,.842,z)
    if(council){
      for(const s of [-1,1])boundBooks(x+s*1.36,.842,z,4,1)
      table(-x,z,3.22,1.16,.842)
      scroll(-x,.842,z)
      hanging(0,back+.55,w*.49,red)
    }
    for(const s of [-1,1]){
      const a=s*(w*.25-.34)
      shelving(a,back+.71,Math.min(2.75,w*.19),library?6:4,false)
      if(library){
        shelving(s*(w/2-2.14),front-1.12,2.86,5,false)
      }
    }
  }
}
