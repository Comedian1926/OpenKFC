import {table,teaService} from '../architecture/shops.js'

const oak=0x543523,elm=0x92613c,hemp=0xc59c5a,linen=0xe0c996,ink=0x34332d
const stone=0x837968,red=0xa64429,jade=0x55736b,iron=0x565047,both=[-1,1]

// Work in the two side bays. Everything stays off the through axis. A
// single fitted bay upstairs leaves room to turn round the stair opening.
function bay(m,n,block,x,y,kind){
  const stop=(w,d,h)=>block(x,0,w,d,y+h,y)
  const board=(h,w=1.45,d=1.96)=>{
    m.box(x,y+h-.07,0,w,.14,d,elm)
    for(const t of both)for(const s of both)m.box(x+t*(w/2-.12),y+(h-.14)/2,s*(d/2-.12),.12,h-.14,.12,oak)
  }
  const bench=()=>table(m,x,y,0,1.55,1.86)
  if(kind==='drum'){
    board(.65,1.62,1.62)
    m.lathe(x,y+.65,0,[[.57,0],[.72,.41],[.57,.87]],red,'wood',16)
    m.lathe(x,y+1.52,0,[[.61,0],[.61,.055],[0,.055]],linen,'wood',16)
    for(const h of [.69,1.45])n.lathe(x,y+h,0,[[.62,0],[.62,.06]],ink,'wood',16)
    for(const t of both)n.beam([x-.41,y+1.62,t*.32],[x+.36,y+1.62,-t*.17],.045,.045,elm)
    return stop(1.62,1.62,1.65)
  }
  if(['tags','flags','coats','belts','hooks','lamps','slings','net'].includes(kind)){
    // The tally rail has six different notches. A partially stripped rack
    // of padded straps marks the change from a waiting to a working crew.
    for(const t of both){
      m.box(x,y+.08,t*1.14,1.15,.16,.24,oak)
      m.box(x,y+1.13,t*1.14,.12,2.26,.12,elm)
      n.beam([x,y+1.59,t*1.14],[x,y+2.08,t*.67],.095,.1,oak)
    }
    m.box(x,y+2.12,0,.15,.13,2.53,oak)
    const count={tags:7,flags:3,coats:3,lamps:3,net:9}[kind]??5
    for(let i=0;i<count;i++){
      const z=(i-(count-1)/2)*2.04/count,h=y+2.08
      if(kind==='flags'){
        m.box(x,h-.32,z,.078,1.75,.079,elm)
        m.box(x,h-.53,z+.21,.052,.93,.42,[red,jade,hemp][i],'loom')
        n.box(x,h-.92,z+.21,.061,.04,.42,linen)
      }else if(kind==='tags'){
        n.box(x,h-.21,z,.032,.46,.038,red)
        m.box(x,h-.7,z,.08,.68,.21,i===3?red:hemp)
        for(let j=0;j<=i%3;j++)n.box(x,h-.58-j*.09,z,.09,.031,.136,ink)
      }else if(kind==='coats'||kind==='belts'){
        const coat=kind==='coats',w=coat?.5:.23
        for(const t of both){
          m.beam([x,h,z],[x+t*.24,h-1.51,z],w,.083,coat?hemp:i%2?jade:linen,'loom')
          n.box(x+t*.2,h-1.25,z,.135,.11,w+.02,oak)
          if(coat)for(let j=-2;j<=2;j++)n.beam([x+t*.12,h-.46,z+j*.085],[x+t*.34,h-1.55,z+j*.1],.041,.036,linen)
        }
      }else if(kind==='lamps'){
        m.box(x,h-.21,z,.04,.43,.04,iron)
        m.lathe(x,h-1,z,[[.16,0],[.26,.24],[.26,.45],[.16,.61],[0,.61]],red,'wood',8)
        for(const a of [0,.58])n.box(x,h-1+a,z,.33,.06,.33,ink)
      }else if(kind==='net'){
        m.box(x,h-.88,z,.032,1.76,.032,hemp)
        if(!i)for(let j=0;j<=8;j++)n.box(x,h-.22*j,0,.037,.037,2.1,hemp)
      }else{
        const hook=kind==='hooks',col=hook?iron:hemp
        m.box(x,h-.55,z,.069,1.11,.069,col)
        for(let j=0;j<6;j++){
          const at=k=>[x+.21*(1-Math.cos(k*Math.PI/6)),h-1.1-.24*Math.sin(k*Math.PI/6),z]
          n.beam(at(j),at(j+1),.064,.064,col)
        }
        if(!hook)m.beam([x+.42,h-1.1,z],[x,h,z],.06,.06,hemp)
      }
    }
    return stop(1.15,2.53,kind==='flags'?2.65:2.26)
  }
  if(kind==='wheel'||kind==='blocks'){
    const r=kind==='wheel'?.86:.48
    for(const t of both){
      m.box(x+t*.49,y+.61,0,.15,1.22,.21,oak)
      m.box(x+t*.49,y+.09,0,.22,.18,1.49,elm)
      for(let i=0;i<12;i++){
        const at=j=>[x+t*.24,y+1.1+r*Math.sin(j*Math.PI/6),r*Math.cos(j*Math.PI/6)]
        m.beam(at(i),at(i+1),.11,.11,elm)
        if(!(i%2))n.beam([x+t*.24,y+1.1,0],at(i),.07,.07,hemp)
      }
    }
    m.box(x,y+1.1,0,1.5,.18,.18,iron)
    n.box(x+.73,y+1.32,0,.09,.51,.095,elm)
    n.box(x+.84,y+1.55,0,.26,.09,.085,oak)
    return stop(1.9,2,1.17+r)
  }
  if(kind==='twist'||kind==='test'){
    const test=kind==='test'
    for(const t of both){
      m.box(x,y+.71,t*1.78,.32,1.42,.32,oak)
      m.box(x,y+.12,t*1.78,1.46,.24,.42,elm)
      m.box(x,y+1.12,t*1.78,1.1,.13,.13,iron)
    }
    for(let j=-1;j<=1;j++)for(let i=0;i<14;i++){
      const at=k=>[x+j*(test?.22:.43)*(1-k/17),y+1.13-(test?.08:.27)*Math.sin(k*Math.PI/14),1.78-k*3.56/14]
      m.beam(at(i),at(i+1),.065,.065,hemp)
    }
    if(test){
      n.box(x,y+.77,0,.06,.58,.06,hemp)
      m.box(x,y+.41,0,.49,.32,.4,iron,'stone')
    }else m.box(x,y+.91,.32,.78,.21,.26,elm)
    return stop(1.46,4,1.42)
  }
  if(kind==='scale'){
    m.box(x,y+.1,0,1.42,.2,2.45,elm)
    m.box(x-.36,y+1.19,0,.16,2.38,.16,oak)
    m.box(x,y+2.23,0,.93,.13,.14,oak)
    m.box(x,y+1.91,0,.055,.62,.055,hemp)
    m.box(x,y+1.63,0,.11,.115,2.42,elm)
    for(let j=0;j<3;j++){
      const a=j*2.094
      n.beam([x,y+1.6,.69],[x+.43*Math.cos(a),y+.7,.69+.43*Math.sin(a)],.029,.029,hemp)
    }
    m.lathe(x,y+.56,.69,[[0,0],[.46,.14],[.46,.19],[0,.07]],0x957343,'stone',10)
    n.box(x,y+1.36,-.86,.04,.52,.04,hemp)
    m.lathe(x,y+.86,-.86,[[.21,0],[.14,.28],[0,.28]],iron,'stone',8)
    return stop(1.42,2.45,2.38)
  }
  if(kind==='bed'||kind==='bench'||kind==='pallet'||kind==='poles'){
    const seat=kind==='bench',poles=kind==='poles',w=seat?.62:1.42
    board(.48,w,2.66)
    if(kind==='bed'){
      m.box(x,y+.56,0,w,.16,2.62,jade,'loom')
      n.box(x,y+.74,-1,.89,.2,.41,linen,'loom')
      n.box(x,y+.78,.72,1.23,.28,.72,hemp,'loom')
    }else if(!seat)for(let j=-3;j<=3;j++)
      m.box(x+j*.19,y+.56,0,poles?.11:.16,.14,poles?3.94:2.67,j%2?elm:hemp)
    return stop(w,poles?3.94:2.67,kind==='bed'?.92:seat?.48:.63)
  }
  if(['jars','clock','bin','tubs','pot','rice','coils'].includes(kind)){
    if(kind==='coils'){
      board(.35)
      for(let j=0;j<7;j++)m.lathe(x,y+.35+j*.109,0,[[.68,0],[.69,.07],[.63,.11],[.26,.11],[.26,0]],j%2?hemp:0xae7841,'wood',12)
      return stop(1.45,1.96,1.13)
    }
    if(kind==='rice'||kind==='pot'){
      m.box(x,y+.46,0,1.3,.92,1.4,stone,'stone')
      m.box(x+.66,y+.32,0,.04,.47,.54,ink)
      m.lathe(x,y+.92,0,[[.38,0],[.61,.24],[.61,.32],[0,.19]],iron,'stone',12)
      n.lathe(x,y+1.16,0,[[.55,0],[0,.06]],kind==='rice'?linen:jade,'stone',10)
      n.beam([x,y+1.22,0],[x+.46,y+1.62,.26],.07,.07,elm)
      return stop(1.38,1.4,1.62)
    }
    for(let i=-1;i<=1;i++){
      const h=kind==='clock'?1.22-i*.59:kind==='tubs'?.55:1.08+.14*i
      const jar=kind==='jars'||kind==='clock',z=i*1.12
      m.lathe(x,y,z,[[.32,0],[.49,h*.52],[jar?.26:.52,h],[.23,h],[0,h-.08]],jar?jade:elm,jar?'stone':'wood',10)
      if(jar)n.lathe(x,y+h,z,[[.3,0],[.26,.1],[0,.14]],kind==='clock'?iron:red,'wood',10)
      else for(const j of [.35,.84])n.lathe(x,y+j*h,z,[[j<.5?.45:.52,0],[j<.5?.47:.52,.06]],oak,'wood',10)
      if(kind==='bin')m.lathe(x,y+h,z,[[.47,0],[0,.2]],hemp,'stone',9)
      if(kind==='clock'&&i<1)n.beam([x,y+h-.2,z],[x,y+h-.33,z+.89],.08,.08,iron)
    }
    return stop(1.06,3.32,kind==='clock'?1.97:kind==='tubs'?.55:1.44)
  }
  if(['chest','sacks','bales','cloth','hemp','straw'].includes(kind)){
    const chest=kind==='chest',bundle=kind==='hemp'||kind==='straw'
    board(.29)
    for(let j=0;j<(chest?1:3);j++){
      const h=y+.29+.35*j
      if(bundle){
        for(let i=-3;i<=3;i++)m.box(x+i*.184,h+.17,0,.17,.34,2.46+.08*i,kind==='hemp'?linen:hemp,'loom')
      }else if(kind==='sacks'){
        for(const s of both)m.lathe(x,h,s*.49,j===0?[[.4,0],[.48,.18],[.42,.35],[0,.35]]:[[.37,0],[.46,.21],[.38,.35],[0,.35]],hemp,'loom',8)
      }else m.box(x,h+(chest?.4:.17),0,1.28,chest?.8:.34,1.73,chest?elm:kind==='cloth'&&j%2?red:jade,chest?'wood':'loom')
    }
    for(const s of both)n.box(x,y+(chest?1.1:1.35),s*.56,1.29,.048,.08,chest?iron:oak)
    if(chest)n.box(x+.65,y+.85,0,.04,.24,.17,iron)
    return stop(1.46,bundle?2.74:1.97,chest?1.16:1.39)
  }
  const top=bench()
  if(kind==='cups')teaService(n,x,top,0)
  else if(kind==='book'||kind==='slips'||kind==='seals'){
    for(const t of both){
      const h=kind==='book'?.08:t>0?.24:.16
      m.box(x,top+h/2,t*.39,.84,h,.71,linen,'paper')
      for(let i=-3;i<=3;i++)n.box(x+i*.088,top+h+.005,t*.39,.018,.01,.5,ink)
      if(kind==='seals')n.box(x,top+h+.106,t*.39,.17,.2,.17,red)
      if(kind==='slips')n.box(x,top+h+.02,t*.39,.09,.04,.72,oak)
    }
    n.box(x+.61,top+.045,0,.21,.09,.33,ink,'stone')
  }else if(kind==='splice'||kind==='sew'){
    if(kind==='sew')m.box(x,top+.045,0,1.19,.09,1.55,jade,'loom')
    for(let j=-1;j<=1;j++)for(let i=0;i<8;i++){
      const at=k=>[x+.19*Math.cos(k+j*2.09),top+.17+.07*Math.sin(k+j*2.09),k*.19-.76]
      n.beam(at(i),at(i+1),.057,.057,hemp)
    }
    m.beam([x-.63,top+.06,-.6],[x-.37,top+.23,.41],.11,.08,iron)
  }else if(kind==='comb'||kind==='pegs'){
    m.box(x,top+.07,0,.5,.14,1.61,oak)
    for(let j=-5;j<=5;j++)n.box(x,top+.35,j*.14,.074,.45,.065,kind==='comb'?iron:elm)
  }else if(kind==='weights'||kind==='wax'){
    for(let j=-1;j<=1;j++)m.lathe(x,top,j*.56,[[.244,0],[.18,.32+.09*j],[0,.32+.09*j]],kind==='wax'?hemp:iron,'stone',8)
  }else if(kind==='shoes'){
    for(const t of both)for(const s of both){
      m.box(x,top+.05,t*.4+s*.136,.65,.1,.24,hemp,'loom')
      n.box(x+.09,top+.15,t*.4+s*.136,.14,.13,.25,oak)
    }
  }else throw Error('Missing water gate fitting '+kind)
  stop(1.55,1.86,1.34)
}
export function waterGateGoods(m,n,block,l){
  const {use,w,d,deck}=l
  // The small sample frames face the visitor. Full-length stays stretch
  // between braced end posts on the blind rear wall of the two long sheds.
  if(use==='test'||use==='twist'){
    const half=w/2-2.55,z=-d/2+.52,load=use==='test'
    for(const t of both){
      m.box(t*half,1.43,z,.23,2.54,.23,oak)
      m.beam([t*half,1.76,z],[t*(half-.92),.16,z],.13,.16,elm)
      for(const h of [1.32,1.91,2.41])n.box(t*half,h,z,.27,.134,.31,iron)
    }
    for(let j=0;j<3;j++){
      const at=i=>{
        const k=i/16
        return [half*(2*k-1),1.32+j*.54-(load?.08:.58)*Math.sin(Math.PI*k),z+.12]
      }
      for(let i=0;i<16;i++)m.beam(at(i),at(i+1),.061,.061,hemp)
    }
    block(0,z,2*half+.28,.36,2.7,.16)
  }
  if(use==='rain'||use==='wind'){
    // Cargo sling and return line hang from a bracket clear of the stair.
    const u=-w/2+1.4,v=d/2-.89
    m.box(u,deck[1]-.29,v,2.38,.19,.27,elm)
    for(const t of both){
      m.box(u+t*.35,2.3,v,.058,1.51,.058,hemp)
      n.beam([u+t*.35,1.56,v],[u,1.32,v],.058,.058,hemp)
    }
    m.box(u,1.3,v,1.46,.13,.14,oak)
    block(u,v,1.46,.19,deck[1]-.22,1.23)
  }
  l.rooms.forEach((room,i)=>room.forEach((kind,j)=>bay(m,n,block,(j?1:-1)*(l.w/2-1.32),l.deck[i],kind)))
}
