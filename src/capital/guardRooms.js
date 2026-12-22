// The same local dimensions drive the mesh and the streaming collision cache.
// u increases away from the carriageway on either side. v faces the street.
const oak=0x74432b,dark=0x422821,brass=0xad864e,linen=0xc3ab7c,blue=0x395861
export function gateWing(kind,sign,m,contact){
  const west=kind==='drum',open=west?sign>0:sign<0
  const wall=west?0xbba686:0x938880
  const fit=west?(open?'ledger':'rest'):(open?'repair':'stores')
  function solid(u,v,w,d,h,color,layer){
    if(contact)contact(sign*u,v,w,d,h)
    else m.box(sign*u,h/2,v,w,h,d,color,layer)
  }
  solid(2.98,0,3.04,6.8,.11,0x83715d,'stone')
  solid(4.39,0,.22,6.74,3.48,wall,'lime')
  solid(2.98,-3.27,3.04,.21,1.02,wall,'lime')
  solid(2.98,3.35,3.04,.28,1.13,wall,'lime')
  solid(1.51,-2.985,.22,.79,3.48,wall,'lime')
  solid(1.51,1.46,.22,3.96,3.48,wall,'lime')
  if(contact){
    contact(sign*1.47,-.52,.21,.27,2.98)
    contact(sign*1.51,-2.59,.22,.2,2.98)
    contact(sign*1.5,2.33,.25,2.32,2.81)
    if(fit==='ledger'){
      contact(sign*3.94,-1.73,.61,2.54,2.3)
      contact(sign*2.95,2.56,2.47,.93,.95)
      contact(sign*2.94,1.45,1.03,.41,.58)
    }else if(fit==='rest'){
      contact(sign*3.65,1.7,1.13,2.55,.66)
      contact(sign*3.84,-1.68,.78,1.64,1.16)
    }else if(fit==='repair'){
      contact(sign*3.89,.83,.72,3.65,1.06)
      contact(sign*3.99,-2,.48,1.98,2.24)
    }else{
      contact(sign*2.95,2.62,2.47,.93,2.47)
      contact(sign*3.84,-1,.79,3.26,2.4)
    }
    return
  }
  const b=(u,y,v,w,h,d,color=oak,layer)=>m.box(sign*u,y,v,w,h,d,color,layer)
  const pot=(u,y,v,profile,color,layer)=>m.lathe(sign*u,y,v,profile,color,layer,12)
  b(2.98,3.22,0,3.02,.54,6.68,dark)
  b(1.51,2.75,-1.56,.29,.56,2.14,oak)
  b(1.51,1.49,-2.59,.22,2.98,.2,dark)
  for(const v of [-2.6,-.52,1.36,3.02])b(2.98,2.9,v,2.89,.19,.18,oak)
  for(const u of [1.63,4.27])b(u,.24,1.36,.08,.3,3.65,dark)
  for(const v of [-3.27,3.35]){
    b(2.98,.28,v,3.07,.56,.33,0x756f62,'stone')
    b(2.98,2.93,v,3.02,.72,.22,wall,'lime')
    for(const h of [1.06,2.55])b(2.98,h,v,2.82,.16,.37,dark)
    for(const u of [1.77,4.18])b(u,1.8,v,.18,1.53,.25,oak)
  }
  // Daylight from the court, with bars set behind the stone sill.
  for(let j=0;j<12;j++)b(1.9+.194*j,1.81,-3.27,.051,1.41,.076,dark)
  b(2.98,2.25,-3.27,2.53,.07,.11,oak)
  if(open){
    b(2.98,1.14,3.32,2.46,.09,.63,oak)
    for(let i=0;i<13;i++)b(1.94+i*.17,2.38,3.39,.055,.31,.09,dark)
    b(2.98,2.22,3.39,2.29,.074,.12,oak)
  }else b(2.98,1.82,3.3,2.36,1.48,.13,dark)
  function table(u,v,w,d,h){
    b(u,h-.05,v,w,.1,d,oak)
    b(u,h-.155,v,w-.1,.115,d-.1,dark)
    for(const i of [-1,1])for(const j of [-1,1])
      b(u+i*(w/2-.086),h/2,v+j*(d/2-.085),.093,h,.093,oak)
  }
  function chest(u,v,w,d,y){
    b(u,y+.29,v,w,.58,d,0x88492e)
    b(u,y+.6,v,w+.045,.096,d+.045,dark)
    for(const i of [-1,1])b(u,y+.33,v+i*d*.36,w+.03,.66,.07,0x423630)
    b(u-w/2-.018,y+.5,v,.054,.21,.128,brass)
  }
  if(fit==='ledger'){
    // Return slips on the outer ledge, ink and register inside.
    for(let i=0;i<4;i++){
      const u=2.35+.023*i
      b(u,1.222+i*.071,3.34,.67,.065,.42,linen,'paper')
      b(u,1.252+i*.071,3.34,.69,.014,.43,i%2?blue:dark,'loom')
      b(u+.16,1.226+i*.071,3.34,.037,.078,.44,oak)
    }
    b(3.71,1.28,3.3,.32,.19,.29,dark)
    b(3.71,1.396,3.3,.35,.049,.32,oak)
    b(3.71,1.352,3.46,.072,.103,.027,brass)
    table(2.95,2.56,2.47,.93,.95)
    table(2.94,1.45,1.03,.41,.58)
    b(2.88,.96,2.51,.94,.018,.59,linen,'paper')
    for(let j=0;j<11;j++)b(2.49+j*.078,.971,2.5,.005,.003,.49,0x985539)
    pot(3.79,.95,2.42,[[.132,0],[.122,.22],[.137,.24],[.1,.24],[.09,.18]],dark,'glaze')
    for(let j=-2;j<=2;j++)m.beam([sign*3.79,1.13,2.42],[sign*(3.79+j*.063),1.51-.021*j*j,2.42+j*.025],.019,.019,brass)
    b(2.15,1,2.54,.28,.1,.4,0x302d29,'stone')
    for(const v of [-2.94,-.52])b(3.94,1.21,v,.6,2.22,.105,dark)
    for(let k=0;k<4;k++){
      const y=.38+.47*k
      b(3.94,y,-1.73,.61,.072,2.54,oak)
      for(let j=0;j<6;j++){
        const v=-2.68+.37*j
        if((k===1&&j<4)||(k===3&&j>2)){
          for(let i=0;i<3-(j%2);i++){
            b(3.94,y+.087+i*.103,v,.46,.093,.32,linen,'paper')
            b(3.94,y+.136+i*.103,v,.47,.013,.33,oak)
            b(3.94,y+.09+i*.103,v-.07,.48,.106,.023,dark)
          }
          continue
        }
        b(3.93,y+.21,v,.43,.35,.31,(k+j)%3?blue:0x814330,'loom')
        b(3.706,y+.21,v,.023,.27,.105,linen,'paper')
      }
    }
  }else if(fit==='rest'){
    // A drying rail with cloth draped over it, above the wash chest.
    for(const v of [-2.48,-.65])b(4.11,2.23,v,.33,.097,.1,oak)
    b(3.97,2.24,-1.57,.09,.08,2.04,oak)
    for(let i=0;i<9;i++){
      const h=.81+.06*Math.sin(i*1.7)
      b(3.91+.031*Math.cos(2*i),2.3-h/2,-2.28+i*.081,.072,h,.089,i===0||i===8?blue:linen,'loom')
      b(3.89+.031*Math.cos(2*i),2.36-h,-2.28+i*.081,.076,.028,.088,blue,'loom')
    }
    table(3.65,1.7,1.13,2.55,.52)
    b(3.65,.59,1.7,1.1,.14,2.49,linen,'loom')
    b(3.65,.74,2.57,.73,.17,.37,0x897451,'loom')
    for(let i=0;i<3;i++)b(3.67,.71+i*.093,.92,1.02-i*.046,.097,.82,blue,'loom')
    chest(3.84,-1.68,.78,1.64,.11)
    for(let j=0;j<2;j++){
      const v=-1.99+j*.63
      pot(3.82,.758,v,[[.11,0],[.205,.19],[.14,.3],[.085,.34],[.11,.39],[0,.39]],0x725341,'glaze')
    }
  }else if(fit==='repair'){
    // Hanging loops of strap leather, and a roll on the street ledge.
    for(let j=0;j<4;j++){
      const u=2.11+.16*j,h=.49+.109*(j%3)
      for(const i of [-1,1])b(u+.033*i,2.21-h/2,3.38+i*.04,.045,h,.047,j%2?linen:0x9d6238,'loom')
      b(u,2.21-h,3.38,.104,.044,.14,brass)
    }
    pot(3.65,1.185,3.27,[[.224,0],[.224,.05],[.17,.055],[.17,.31],[.224,.32],[.224,.36],[0,.36]],0xa0764a)
    for(let j=0;j<6;j++)pot(3.65,1.25+.038*j,3.27,[[.173,0],[.18,.016],[.173,.037]],linen,'loom')
    table(3.89,.83,.72,3.65,1.06)
    for(const v of [-2.44,-1.52]){
      // Layered, convex hide-covered rounds hung on pegs.
      for(let j=0;j<7;j++){
        const r=.44-.052*j
        const x=sign*(4.17-j*.043)
        for(let i=0;i<16;i++){
          const point=k=>[x,1.58+r*Math.sin(k*Math.PI/8),v+r*Math.cos(k*Math.PI/8)]
          m.beam(point(i),point(i+1),.079,.083,j===0?dark:j===6?brass:v<-2?0x8a3929:blue)
        }
      }
      b(3.89,1.58,v,.15,.17,.17,brass)
    }
    for(let i=0;i<6;i++)b(3.89,1.08+.032*i,1.74,.53,.033,1.3-.046*i,0x915632,'loom')
    for(const v of [-.65,-.26,.18])pot(3.91,1.06,v,[[.16,0],[.16,.04],[.1,.05],[.1,.21],[.16,.22],[.16,.26],[0,.26]],linen)
  }else{
    // Overhead shelf on brackets with bound cloth packs.
    for(const v of [-2.47,-1.1,.39]){
      b(4.19,1.6,v,.12,1.13,.101,oak)
      m.beam([sign*4.17,1.33,v],[sign*3.69,1.77,v],.085,.09,oak)
    }
    b(3.91,1.82,-1.05,.71,.09,3.34,oak)
    for(let j=0;j<5;j++){
      const v=-2.29+j*.61,h=.34+.064*(j%3)
      b(3.93,1.86+h/2,v,.59,h,.54,j%2?0x876446:blue,'loom')
      for(const i of [-1,1])b(3.93,1.86+h/2,v+i*.156,.61,h+.015,.048,linen,'loom')
    }
    for(const u of [1.84,4.06])b(u,1.3,2.62,.13,2.37,.87,dark)
    for(let k=0;k<3;k++){
      const y=.31+.71*k
      b(2.95,y,2.62,2.47,.094,.93,oak)
      for(let i=0;i<3;i++){
        const u=2.28+i*.67
        b(u,y+.305,2.64,.61,.52,.68,k===1?blue:0xa68a5e,'loom')
        b(u,y+.305,2.64,.065,.54,.704,dark)
      }
    }
    for(const v of [-1.83,-.18])chest(3.84,v,.79,1.52,.11)
  }
}
