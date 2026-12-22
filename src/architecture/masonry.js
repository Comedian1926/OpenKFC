import {rng} from '../craft.js'

const {PI,sin,cos}=Math

// The carved base stops at the post collar. The back of each flute stays
// embedded in the drum so detail culling never opens the stone silhouette.
export function drumBase(m,x,z,kind){
  const warm=kind==='feast'||kind==='stage'
  const ash=warm?0xb4a994:0xa29b87, dark=0x615f54
  const random=rng(Math.round(x*8191)+kind.charCodeAt(0))
  m.lathe(x,.24,z,[[.217,0],[.225,.018],[.223,.045],[.205,.056],[.196,.072],
    [.199,.086],[.218,.117],[.218,.155],[.207,.188],[.172,.224],
    [.169,.241],[.184,.248],[.184,.265],[.167,.278],[.128,.278]],ash,'stone',24)
  for(const [r,h] of [[.207,.049],[.2,.076],[.173,.23],[.186,.25]]){
    m.lathe(x,.24+h,z,[[r,0],[r+.003,.005],[r,.011]],dark,'detail:stone',24)
  }
  const petals=warm?16:12
  for(let j=0;j<petals;j++){
    const a=j*PI*2/petals
    const p=(i,h,r)=>[x+r*sin(a+i*PI/petals),.24+h,z+r*cos(a+i*PI/petals)]
    const top=p(0,.21,.197),end=p(0,.082,.204)
    const ridge=p(0,.147,.228+random()*.006)
    const color=random()<.17?0x938d79:ash
    for(const s of [-1,1]){
      const edge=p(.89*s,.147,.217)
      const shoulder=p(.47*s,.182,.215)
      const pts=s<0?[end,ridge,shoulder,edge]:[end,edge,shoulder,ridge]
      m.quad('detail:stone',color,...pts,[0,0,.09,.12],s<0?.74:1.14)
      const tip=s<0?[ridge,top,shoulder]:[ridge,shoulder,top]
      m.quad('detail:stone',color,...tip,tip[2],[0,0,.05,.06])
    }
  }
  // Crop the contact patch at the leading edge of the raised threshold.
  const f=.254,b=z-.36
  m.quad('detail:contact',0xffffff,[x-.36,.242,f],[x+.36,.242,f],[x+.36,.242,b],[x-.36,.242,b],
    [0,.5-(f-z)/.72,1,1])
}

// Short fired bricks, staggered joints and a projecting stone course shield
// the porous lime coat from street splash. Geometry stays inside the sill.
export function brickSkirt(m,x,y,z,width,seed){
  const random=rng(seed)
  const tones=[0x797869,0x8b887b,0x737772,0x736e63,0x928e81,0x847c71]
  const left=x-width/2+.079,right=x+width/2-.079
  m.box(x,y+.421,z+.04,width,.565,.138,0x55544b,'stone')
  for(let j=0;j<5;j++){
    const bottom=y+.24+j*.091
    let start=left
    for(let k=0;start<right-.006;k++){
      let end=start+(k===0&&j%2?.18:.338)+random()*.06
      if(right-end<.112)end=right
      const front=z+.112+random()*.012
      const l=start+.003,r=end-.003,a=bottom+.003,b=bottom+.087
      const chip=.003+random()**4*.026
      const tone=tones[Math.floor(random()*tones.length)]
      const uv=[l*1.73,a,r*1.73,b]
      m.quad('detail:stone',tone,[l,a,front],[r,a,front],[r,b-chip,front],[l,b-.003,front],uv)
      m.quad('detail:stone',tone,[l,b-.003,front],[r,b-chip,front],[r,b,z+.108],[l,b,z+.108],uv,.78)
      start=end
    }
  }
  m.box(x,y+.706,z+.077,width-.14,.049,.122,0xa5a08b,'stone')
  m.box(x,y+.734,z+.062,width-.14,.014,.085,0x665c4d,'detail:stone')
}

// Each tread has its own eased arris and a shallow depression in the middle.
export function wornStep(m,z,width,seed){
  const random=rng(seed)
  m.box(0,.044,z,width,.088,.52,0x645d4f,'stone')
  const count=5
  let start=-width/2
  for(let i=0;i<count;i++){
    const end=i===count-1?width/2:width*((i+1)/count-.5)+(random()-.5)*.29
    const l=start+.004,r=end-.004
    const tint=[0x918978,0xa69881,0xa49b89,0x918d80,0xb3a691][i]
    const section=[]
    for(let j=0;j<=8;j++){
      const u=j/8,px=l+(r-l)*u
      const loss=.006+random()**4*.031
      const y=.111-.008*sin(PI*u)**2
      const row=[[px,.064,z+.261],[px,y-loss*.56,z+.261],[px,y,z+.26-loss],[px,y,z-.26]]
      if(j)for(let k=0;k<3;k++){
        m.quad('stone',tint,section[k],row[k],row[k+1],section[k+1],[(px-(r-l)/8)*.74,k/3,px*.74,(k+1)/3],k?.98:.69)
      }
      section.splice(0,4,...row)
    }
    start=end
  }
}

// The plaster has its own broken lower edge. Keep the brickwork behind it
// and the returning lip in the main mesh so distant views never expose holes.
export function wornBay(m,x,y,z,width,seed,tint){
  const random=rng(seed*743+51)
  const left=x-width/2,right=x+width/2
  const outer=z+.208
  m.box(x,y+1.385,z+.067,width,2.62,.16,0x665747,'stone')
  brickSkirt(m,x,y,z+.114,width,seed)
  // Different runoff sites per bay. The lower wash line breaks into
  // small ledges at mortar joints and crumbles further at projecting corners.
  const peaks=[[random()*.23,.14+random()*.61,.06+.15*random()],
    [.25+.52*random(),.12+random()*.45,.045+random()*.055],
    [.85+.12*random(),.06+random()**2*.71,.09+random()*.13]]
  const count=143,edge=[]
  for(let j=0;j<=count;j++){
    const u=j/count
    let h=0
    for(const [p,a,w] of peaks)h+=a*Math.exp(-(((u-p)/w)**2))
    const px=left+width*u
    const wave=.026*Math.sin(u*95+seed)+.047*Math.sin(u*35+seed)+.013*Math.sin(243*u)
    const broken=h+wave+.07*(random()-.53)
    const step=.089*Math.round(broken/.089)
    const loss=Math.max(0,broken*.57+step*.43+.023*(random()-.5))
    edge.push([px,y+.734+loss,outer])
  }
  const top=y+2.695
  const stained=edge.map(([x,y,z])=>[x,y+.01+random()**2*.072,z])
  for(let i=0;i<count;i++){
    const a=edge[i],b=edge[i+1]
    const uv=p=>[p[0]/2.84+seed*.017,p[1]/2.84]
    const c=[b[0],top,outer],d=[a[0],top,outer]
    const u=stained[i],v=stained[i+1]
    m.quad('lime',tint,u,v,c,d,[...uv(u),...uv(v),...uv(c),...uv(d)])
    m.quad('lime',0xbca582,a,b,v,u,[...uv(a),...uv(b),...uv(v),...uv(u)])
    const flake=p=>[p[0],p[1]-.014,outer-.018]
    const back=p=>[p[0],p[1]-.031,outer-.062]
    m.quad('stone',0xb59c75,flake(a),flake(b),b,a,[0,0,.076,.025])
    m.quad('stone',0x876d50,back(a),back(b),flake(b),flake(a),[0,0,.076,.043],.64)
  }
  for(const p of [edge[0],edge.at(-1)]){
    const a=[p[0],top,outer],b=[p[0],top,outer-.07],c=[p[0],p[1],outer-.07]
    m.quad('stone',0x998674,...(p===edge[0]?[c,p,a,b]:[p,c,b,a]))
  }
  const color=[0x927860,0x786a59,0x68635a,0x746555,0x7a7465,0x8b7563]
  for(let j=0;j<12;j++){
    let l=left+.046
    const bottom=y+.729+.089*j
    for(let k=0;l<right-.049;k++){
      const r=Math.min(right-.047,l+((j%2&&k===0)?.155:.315)+.042*random())
      const i=Math.max(0,Math.floor((l-left)*count/width)-1)
      const end=Math.min(count,Math.ceil((r-left)*count/width)+1)
      if(r-l>.012&&edge.slice(i,end+1).some(p=>p[1]>bottom)){
        const h=bottom+.077+random()*.006,d=outer-.05+random()*.016
        const tone=color[Math.floor(random()*color.length)]
        const a=[l+.004,bottom,d],b=[r-.005,bottom,d],c=[r-.005,h-random()*.015,d],e=[l+.004,h,d]
        m.quad('stone',tone,a,b,c,e,[0,0,.322,.078])
        m.quad('stone',tone,e,c,[c[0],h,outer-.062],[e[0],h,outer-.062],[0,0,.322,.028],1.17)
        m.quad('stone',tone,b,[b[0],bottom,outer-.062],[c[0],h,outer-.062],c,[0,0,.018,.084],.58)
      }
      l=r
    }
  }
}
