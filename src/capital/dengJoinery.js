const wood=0x60412e,ink=0x41332a,stone=0x908575
// Low pitched coping. Each half has its own eave, rolled covers and drip ends.
export function coping(m,x,z,w,d,y){
  const half=Math.max(w,d)/2+.13,depth=Math.min(w,d)/2+.23
  const n=Math.ceil(half*2/.26)
  for(const s of [0,2]){
    m.face(s+(w>d?0:1),x,z)
    const at=(u,t,r=0)=>[u,y+.34-.215*t+r,t*depth]
    m.quad('tiles',0x777370,at(-half,1),at(half,1),at(half,0),at(-half,0),[0,0,half*1.2,.24])
    m.box(0,y+.09,depth-.03,2*half,.085,.091,0x534f49,'stone')
    for(let i=0;i<=n;i++){
      const u=half*(2*i/n-1)
      const tint=[0x797976,0x626361,0x716f66][i%3]
      for(let j=0;j<4;j++){
        const pt=(a,t)=>at(u-.071*Math.cos(a*Math.PI/4),t,.073*Math.sin(a*Math.PI/4))
        m.quad('detail:stone',tint,pt(j,1.05),pt(j+1,1.05),pt(j+1,0),pt(j,0))
        const center=at(u,1.05,-.017)
        m.quad('detail:stone',0x55524d,pt(j+1,1.05),pt(j,1.05),center,center)
      }
    }
  }
  m.face(w>d?0:1,x,z)
  m.box(0,y+.38,0,half*2+.064,.14,.156,0x5c5851,'stone')
  m.face(0)
}

// Carved river landscape facing the street. Overlapping strata are separate
// planes with a shaded bevel at the skyline, no lettering or painted decal.
export function riverRelief(m){
  m.face(1,-208.312,31.79)
  for(const s of [-1,1]){
    m.box(0,1.43+s*.762,.016,3.16,.068,.093,stone,'stone')
    m.box(1.511*s,1.43,.016,.069,1.57,.09,stone,'stone')
  }
  const hills=[
    [[-.14,.06,.07,.21,.26,.43,.31,.34,.2,.16,.27,.18,.08,.12,-.11],0xa5997d],
    [[.29,.23,.35,.14,.04,.08,-.04,-.09,-.21,-.16,.02,.15,.03,.13,.06],0x8c866f],
    [[-.12,-.14,-.23,-.19,-.26,-.29,-.39,-.39,-.37,-.33,-.29,-.21,-.24,-.09,.11],0x686a59]
  ]
  for(const [j,[profile,tint]] of hills.entries()){
    const z=.014+j*.022
    for(let i=0;i<profile.length-1;i++){
      const x=-1.4+i*.2,a=1.43+profile[i],b=1.43+profile[i+1]
      m.quad('stone',tint,[x,.724,z],[x+.2,.724,z],[x+.2,b,z],[x,a,z])
      m.quad('stone',0xc3b088,[x,a,z],[x+.2,b,z],[x+.2,b+.024,z-.021],[x,a+.024,z-.021])
    }
  }
  for(let i=0;i<24;i++){
    const moon=a=>[.69+.166*Math.cos(a*Math.PI/12),1.904+.166*Math.sin(a*Math.PI/12),.011]
    const center=[.69,1.904,.011]
    m.quad('stone',0xb1724d,moon(i),moon(i+1),center,center)
  }
  for(const [x,y,r] of [[-.89,1.98,.14],[-.56,2.063,.08],[.21,1.857,.1]]){
    for(const s of [-1,1])m.beam([x,y,.036],[x+s*r,y+r*.377,.036],.017,.015,ink,'stone',true)
  }
  for(let i=0;i<6;i++)m.box(.42*Math.cos(5*i),.802+.04*i,.063,.46+.18*Math.sin(i),.012,.019,0xc3b98e,'stone')
  m.face(0)
}

export function mat(m,x,y,z,w,d){
  m.box(x,y+.014,z,w,.028,d,ink)
  m.box(x,y+.034,z,w-.122,.018,d-.122,0xc69f6a,'reed')
  for(const s of [-1,1])m.box(x,y+.046,z+s*(d/2-.13),w-.18,.008,.022,0x6d5032)
}

// Open transoms and a middle band of joinery, with an actual view outside.
export function lightBay(m,x,z,width,b,h){
  m.box(x,b+.566,z,width,1.132,.205,0xe2d1ae,'lime')
  m.box(x,h-.352,z,width,.704,.205,0xe2d1ae,'lime')
  for(const y of [b+1.1,h-.71])m.box(x,y,z,width+.035,.133,.29,wood)
  const n=Math.ceil(width/.22),low=b+1.15,high=h-.73
  for(let i=0;i<=n;i++){
    const u=x+(i/n-.5)*width
    m.box(u,(low+high)/2,z,i%5?.038:.081,high-low,.093,wood)
  }
  for(const y of [low+.27,high-.33])m.box(x,y,z,width,.048,.11,ink)
}

// The cloth unrolls over the front lip of the chest. All coordinates are
// local to the south room. A narrow border follows the folds to the hem.
export function silkWork(m){
  const y=1.12
  const path=[[-1.69,.014],[-1.31,.018],[-1.23,.051],[-1.14,.018],[-.79,.014],[-.744,-.023],[-.728,-.114],[-.706,-.367],[-.662,-.53]]
  const widths=[-.39,-.36,-.345,-.31,-.294,-.21,-.12,.04,.13,.22,.294,.31,.345,.36,.39]
  function at(i,j){
    const [z,h]=path[i],u=widths[j],fold=Math.sin(u*25)*.023
    return [-2.39+u+.02*Math.sin(i),y+h+(i>5?fold:.004*Math.cos(u*25)),z+(i>5?fold:0)]
  }
  // Keep the bamboo panel continuous in arc length across the bent cloth.
  const v=[0]
  for(let i=1;i<path.length;i++)v.push(v[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]))
  const u=j=>.625+widths[j]*.286
  for(let i=1;i<path.length;i++)for(let j=1;j<widths.length;j++){
    const k=Math.min(j,widths.length-j)
    const tint=k===2?0x693c2d:k===4?0xeeaf48:k===1?0x527463:0xffefd9
    m.quad('loom',tint,at(i-1,j),at(i-1,j-1),at(i,j-1),at(i,j),
      [u(j),.98-.96*v[i-1]/v.at(-1),u(j-1),.98-.96*v[i]/v.at(-1)])
  }
  // A second length of silk drying on a freestanding rail at the east gable.
  for(const z of [-1.62,.14]){
    m.box(-3.986,.299,z,.477,.12,.088,wood)
    m.box(-3.986,1.24,z,.076,2.01,.073,ink)
    m.beam([-3.78,.33,z],[-3.986,.69,z],.044,.048,wood)
  }
  m.box(-3.986,2.144,-.74,.078,.072,2.04,wood)
  for(const side of [-1,1]){
    const end=side===1?.618:1.305
    function silk(j,t,sign=side){
      const r=j/24
      return [-3.986+sign*(.048+t*(.068+.028*Math.cos(r*26))),2.192-(2.192-end)*t+.023*t*Math.sin(r*12),-1.38+r*1.14]
    }
    for(let j=0;j<24;j++){
      const u=i=>.261+i*.0095
      const tint=j===0||j===23?0xffca75:0xffebe1
      m.quad('loom',tint,silk(j,0),silk(j+1,0),silk(j+1,1),silk(j,1),[u(j),.98,u(j+1),.03])
      if(side===1)m.quad('loom',tint,silk(j,0),silk(j+1,0),silk(j+1,0,-1),silk(j,0,-1),[u(j),.98,u(j+1),.999])
    }
  }
  // A low winding frame with two contrasting skeins and an unfinished strand.
  for(const x of [-3.34,-2.99]){
    m.box(x,y+.027,-1.3,.078,.054,.53,wood)
    m.box(x,y+.255,-1.3,.052,.51,.052,ink)
    m.box(x,y+.49,-1.3,.072,.064,.074,wood)
  }
  for(const [h,tint] of [[.18,0xe5c995],[.357,0xa45937]]){
    for(let i=-3;i<=3;i++){
      const p=y+h+i*.011
      for(const s of [-1,1]){
        m.beam([-3.37,p,-1.3+s*.034],[-2.957,p,-1.3+s*.034],.012,.011,tint,'loom',true)
        m.box(-3.165+s*.208,p,-1.3,.011,.011,.073,tint,'loom')
      }
    }
  }
  m.beam([-2.96,y+.151,-1.266],[-2.53,y+.036,-.94],.006,.006,0xe6c99c,'loom',true)
  // Reed work basket, bound rim, four bobbins.
  m.lathe(-1.64,y,-1.32,[[.17,0],[.245,.16],[.226,.165],[.167,.044],[0,.044]],0xc99a5b,'reed',16)
  for(const h of [.07,.135,.163])m.lathe(-1.64,y+h,-1.32,[[.18+h*.43,0],[.18+h*.43,.013]],wood,'reed',16)
  for(const [i,tint] of [0xb3583a,0xf2d4a1,0x537476,0xb78a38].entries()){
    const x=-1.64+(i%2-.5)*.163,z=-1.32+(i<2?-.078:.078),h=.171+i*.013
    m.lathe(x,y+.044,z,[[.038,0],[.039,h],[0,h]],wood,'wood',10)
    m.lathe(x,y+.06,z,[[.061,0],[.066,h-.048],[.036,h-.042]],tint,'loom',12)
  }
}
