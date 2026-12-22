// Work surfaces are measured from the .16 m stone floor. Keep bulky
// stock in the body pass, reserving weave, leaves and thread for close views.
const oak=0x503426,elm=0x93613b,cane=0xbd965a,silk=0xe8dba7,sides=[-1,1]
function leaves(n,x,y,z,r){
  for(let i=0;i<25;i++){
    const a=2.4*i,b=Math.sin(a),c=Math.cos(a),t=Math.sqrt(i/25)
    const u=x+r*c*t,v=z+r*b*t,h=y+.18*(1-t*t)
    const point=(p,q,k)=>[u+p*c-q*b,h+k,v+p*b+q*c]
    const tip=point(.16,0,.046),stem=point(-.1,0,0),mid=point(0,0,.076)
    const green=[0x65813b,0x466331,0x849847][i%3]
    for(const s of sides){
      const edge=point(.01,s*.084,.024)
      n.quad('wood',green,stem,...(s>0?[edge,tip,mid]:[mid,tip,edge]))
    }
  }
}
function basket(m,n,x,y,z,full){
  m.lathe(x,y,z,[[.32,0],[.5,.49],[.48,.68],[.427,.68],[.43,.52],[0,.07]],cane,'reed',12)
  for(const [h,r] of [[.08,.356],[.51,.506],[.635,.499]])
    n.lathe(x,y+h,z,[[r,0],[r,.039]],elm,'wood',12)
  for(const s of sides){
    n.beam([x+s*.46,y+.63,z],[x+s*.24,y+.92,z],.041,.047,elm)
    n.box(x+s*.12,y+.92,z,.26,.047,.047,elm)
  }
  if(full){
    m.lathe(x,y+.57,z,[[.425,0],[.41,.107],[0,.18]],0x536833,'wood',10)
    leaves(n,x,y+.66,z,.36)
  }
}

// Empty baskets hang by bent handles above the returning poles. Loaded
// baskets rest on the opposite waist-high transfer bench.
export function exchange(m,n,block){
  for(const s of sides){
    const x=3.19*s
    for(const t of sides){
      const z=t*1.72
      for(const a of sides)m.box(x+a*.58,.59,z,.12,.86,.13,oak)
      m.box(x,.99,z,1.5,.12,.17,elm)
      m.box(x,1.48,z,.12,2.64,.14,elm)
      n.beam([x,.33,z],[x,1,-z*.1],.086,.096,oak)
    }
    m.box(x,2.69,0,.16,.15,3.66,oak)
    for(let i=-2;i<=2;i++)m.box(x+i*.31,1.1,0,.29,.1,3.57,cane,'reed')
    for(const i of [-1,0,1]){
      const z=i*1.1
      if(s>0)basket(m,n,x,1.15,z,true)
      else{
        basket(m,n,x,1.62,z,false)
        n.box(x,2.59,z,.046,.21,.046,oak)
        n.box(x,2.51,z,.08,.05,.13,oak)
      }
    }
    if(s<0)for(const k of [-1,0,1]){
      const u=x+.18*k
      n.beam([u,1.18,-1.69],[u,1.26,0],.094,.047,cane)
      n.beam([u,1.26,0],[u,1.18,1.69],.094,.047,cane)
    }
    block(x,0,1.56,3.69,2.78,.16)
  }
}

export function nursery(m,n,block){
  for(const s of sides){
    // Narrow service aisles between the two runs of sliding bamboo trays.
    for(const row of [0,1]){
      const x=s*(3.02+2.35*row)
      for(const a of sides)for(const b of sides){
        m.box(x+.61*a,1.53,b*2.62,.102,2.74,.11,oak)
        n.beam([x+.61*a,.34,b*2.62],[x+.61*a,1.41,b*1.65],.077,.065,elm)
      }
      for(let k=0;k<4;k++){
        const y=.52+.66*k
        for(const a of sides)m.box(x+.61*a,y,0,.126,.105,5.46,elm)
        for(let j=-1;j<=1;j++){
          if(row&&j===s&&k===3)continue
          const u=x-(j===0&&k===1?s*.25:0),z=j*1.66
          m.box(u,y+.09,z,1.36,.074,1.54,cane,'reed')
          for(const t of sides){
            n.box(u+.65*t,y+.17,z,.054,.107,1.55,elm)
            n.box(u,y+.17,z+.74*t,1.26,.107,.055,elm)
          }
          if(row===0&&k<3&&j===0)leaves(n,u,y+.135,z,.44)
          if(row===1&&k<3)for(let i=0;i<14;i++)
            n.lathe(u+.43*Math.cos(2.4*i),y+.125,z+.57*Math.sin(2.4*i),
              [[.031,0],[.045,.045],[.031,.086],[0,.097]],silk,'wood',5)
        }
      }
      block(x-s*.12,0,1.62,5.5,2.9,.16)
    }
  }
}

export function reeling(m,n,block){
  // Round firebox, recessed pan, floating cocoons and a guide comb.
  const x=-3.39
  m.lathe(x,.16,0,[[.98,0],[.94,.81],[.79,.92],[.66,.91]],0x887560,'stone',14)
  m.lathe(x,1,0,[[.62,0],[.82,.23],[.76,.24],[.69,.12],[0,.12]],0x49352a,'gilt',16)
  m.lathe(x,1.14,0,[[.68,0],[0,0]],0x849188,'glaze',16)
  n.box(x,.51,.93,.49,.38,.1,0x33231d)
  for(let j=0;j<30;j++){
    const r=.105*Math.sqrt(j)
    n.lathe(x+r*Math.sin(2.4*j),1.135,r*Math.cos(2.4*j),
      [[.05,0],[.044,.058],[0,.09]],silk,'wood',6)
  }
  for(const s of sides)n.box(x+.32,1.43,s*.82,.073,.99,.071,elm)
  n.box(x+.32,1.88,0,.079,.089,1.82,oak)
  for(let i=-3;i<=3;i++){
    const z=i*.145
    n.box(x+.32,1.97,z,.043,.18,.042,cane)
    n.beam([x,1.19,z],[x+.32,1.92,z+.035],.012,.012,silk,'loom')
  }
  block(x,0,2,2.04,2.06,.16)
  // Hexagonal horizontal swift carried between two uprights.
  for(const s of sides){
    m.box(3.5,.29,s*1.24,2.23,.26,.27,oak)
    m.box(3.5,.99,s*1.24,.21,1.66,.19,elm)
    n.beam([2.57,.36,s*1.24],[3.5,1.36,s*1.24],.09,.11,elm)
  }
  m.box(3.5,1.58,0,.16,.16,3.39,oak)
  const pin=(i,z,r=.84)=>[3.5+r*Math.cos(i*Math.PI/3),1.58+r*Math.sin(i*Math.PI/3),z]
  for(let i=0;i<6;i++){
    m.beam(pin(i,-1),pin(i,1),.11,.11,cane,'wood',true)
    for(const s of sides)n.beam([3.5,1.58,.89*s],pin(i,.89*s),.083,.074,elm)
    for(let j=-2;j<=2;j++){
      const z=.28*j
      m.beam(pin(i,z,.91),pin(i+1,z,.91),.148,.038,silk,'loom')
    }
  }
  n.box(3.5,1.24,1.68,.12,.76,.12,oak)
  n.box(3.5,.91,1.87,.12,.12,.48,cane)
  block(3.5,.18,2.28,3.92,2.51,.16)
}

export function family(m,n,block){
  // Alcove screened from the open work table and porch.
  m.box(-3.96,.44,-1.71,2.83,.56,1.85,elm)
  m.box(-3.96,.79,-1.71,2.78,.14,1.82,0x526e6c,'loom')
  n.box(-4.91,.96,-1.71,.49,.2,1.21,0xc5a879,'loom')
  m.box(-2.25,1.52,-1.43,.14,2.72,3.35,0xc6ae83,'reed')
  block(-3.96,-1.71,2.83,1.85,1.06,.16)
  block(-2.25,-1.43,.14,3.35,2.88,.16)
  for(const s of sides)for(const t of sides)m.box(3.65+1.1*s,.55,-.56+.59*t,.13,.78,.13,elm)
  m.box(3.65,1,-.56,2.56,.12,1.53,elm)
  basket(m,n,4.25,1.06,-.56,true)
  n.box(3.07,1.1,-.56,.99,.08,1.14,cane,'reed')
  leaves(n,3.07,1.14,-.56,.36)
  n.box(3.06,1.21,.015,.56,.065,.1,0x534342,'gilt')
  block(3.65,-.56,2.56,1.53,2,.16)
}
