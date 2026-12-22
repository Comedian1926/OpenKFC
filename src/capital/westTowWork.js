import {wheel} from '../architecture/landmarks.js'
import {table,teaService} from '../architecture/shops.js'

const oak=0x4e3023,elm=0x925a38,reed=0xc39858,rope=0xe3c78f,iron=0x47423e
const jade=0x4c7068,rust=0x9c4d30,straw=0xb78b4a,base=.14,hands=[-1,1]

// A single tall wheel runs between the two panniers. Prop the handles
// on two short legs while the packages are being transferred.
function barrow(m,n,block,x){
  wheel(m,[x,.88,-.23],.685,.11,true,12)
  m.box(x,.88,-.23,.97,.153,.153,iron)
  for(const s of hands){
    const u=x+s*.24,a=x+s*.65
    m.beam([u,.86,-1.36],[x+s*.49,1.07,1.99],.12,.14,oak)
    m.box(u,.84,1.09,.12,1.51,.11,elm)
    m.box(a,.94,-.2,.77,.14,2.37,elm)
    m.box(a+s*.33,1.18,-.2,.065,.45,2.36,oak)
    for(const t of hands){
      const z=-.2+t*.56
      m.box(a,1.31,z,.56,.6,1.02,t>0?jade:reed,'loom')
      for(const k of hands)n.box(a,1.32,z+k*.32,.582,.62,.045,rope)
    }
    m.box(u,1.43,-.19,.064,.97,1.65,elm)
    n.box(u,1.93,-.19,.11,.056,1.79,oak)
  }
  block(x,-.2,2.04,2.4,1.96,base)
  block(x,1.51,1.11,1.05,1.14,base)
}

// Two suspended slings under a ridge beam. The pole goes through both
// bights and the bound load sits low enough for a shoulder transfer.
function cradle(m,n,block,x,h){
  m.box(x,h-.35,0,.24,.34,3.76,oak)
  for(const s of hands){
    const z=s*.81
    for(const k of hands){
      m.beam([x,h-.35,z],[x+k*.52,.89,z],.05,.048,rope)
      n.box(x+k*.52,.74,z,.046,.32,.05,rope)
    }
    m.box(x,.59,z,1.12,.083,.11,oak)
    m.box(x,.91,s*.55,.91,.56,1.04,s>0?rust:straw,'loom')
  }
  m.box(x,1.47,0,.1,.095,3.24,elm)
  block(x,0,1.15,2.26,h-.25,.56)
}

function chest(m,n,block,x,y,z,count){
  for(let j=0;j<count;j++){
    const u=y+j*.69
    m.box(x,u+.318,z,1.52,.636,.88,j%2?jade:elm)
    m.box(x,u+.657,z,1.57,.066,.91,oak)
    for(const s of hands)n.box(x+s*.57,u+.347,z,.076,.694,.938,iron)
    n.box(x,u+.53,z+.46,.151,.223,.056,iron)
    n.box(x,u+.52,z+.509,.223,.059,.054,reed)
  }
  block(x,z,1.58,.99,y+.69*count,y)
}

// Three bent hoops on a low former. The first two bays carry a split
// bamboo skin. Leave the last uncovered so its joints can be inspected.
function former(m,n,block,x){
  const pt=(j,z,r=1.34)=>[x+r*Math.cos(j*Math.PI/12),.51+r*Math.sin(j*Math.PI/12),z]
  for(const s of hands){
    m.box(x+s*1.34,.32,0,.17,.36,3.98,oak)
    for(const z of [-1.86,0,1.86])n.box(x+s*1.34,.52,z,.23,.18,.16,elm)
  }
  for(let j=0;j<12;j++){
    for(const z of [-1.86,-.65,.65,1.86])
      m.beam(pt(j,z),pt(j+1,z),.106,.088,reed)
    const a=pt(j,-1.86,1.4),b=pt(j,.65,1.4),c=pt(j+1,.65,1.4),d=pt(j+1,-1.86,1.4)
    m.quad('loom',j%2?straw:reed,a,d,c,b)
    m.quad('loom',straw,b,c,d,a)
    n.beam(a,pt(j,1.86,1.4),.035,.035,rope)
  }
  block(x,0,2.88,4.02,1.97,base)
}

function matFrame(m,n,block,x,y){
  for(const s of hands){
    const u=x+s*.98
    m.box(u,y+.095,0,.17,.19,1.63,elm)
    m.beam([u,y+.18,.44],[u,y+2.39,-.37],.121,.146,oak)
    m.beam([u,y+.16,-.69],[u,y+1.59,-.06],.098,.101,elm)
    m.box(x,y+1.21+s*1.04,.045-s*.38,2.29,.14,.124,elm)
  }
  // Alternate bound edges on the woven lower part and expose the warp.
  for(let j=0;j<17;j++){
    const u=x-.86+j*.1075
    n.beam([u,y+.23,.42],[u,y+2.24,-.328],.024,.027,rope)
  }
  for(let j=0;j<14;j++)
    m.box(x,y+.272+j*.084,.422-j*.031,1.82,.088,.066,j%5?reed:jade,'loom')
  n.box(x,y+1.54,-.015,2.19,.07,.087,rust)
  block(x,0,2.28,1.72,y+2.43,y)
}

function bundles(m,n,block,x,y,rows){
  for(let j=0;j<rows;j++)for(let k=-1;k<=1;k++){
    const u=x+k*.46,h=y+.23+j*.46
    m.box(u,h,0,.43,.43,2.77,j%2?reed:straw,'loom')
    for(const s of hands)n.box(u,h,s*.84,.46,.46,.074,oak)
    for(let i=-2;i<=2;i++)n.box(u+i*.078,h,1.4,.029,.4,.037,rope)
  }
  block(x,0,1.4,2.84,y+.46*rows,y)
}

function splitBench(m,n,block,x){
  const top=table(m,x,base,0,1.84,.95)
  for(let j=0;j<7;j++){
    const z=-.32+j*.106
    m.box(x,top+.052,z,1.66,.095,.084,j%2?reed:straw)
    for(const s of hands)n.box(x+s*.47,top+.053,z,.044,.106,.1,elm)
  }
  n.box(x+.17,top+.214,0,.047,.25,.54,iron)
  n.box(x+.17,top+.299,.442,.089,.088,.39,oak)
  block(x,.073,1.86,1.13,top+.33,base)
}

function stove(m,n,block,x,bamboo){
  m.box(x,.66,0,1.52,1.04,1.28,0x817869,'stone')
  m.box(x,.6,.66,.64,.51,.055,0x271e19)
  for(let i=-1;i<=1;i++)n.box(x+.14*i,.39,.7,.11,.11,.51,elm)
  m.lathe(x,1.18,0,[[.36,0],[.62,.21],[.63,.28],[.55,.28],[0,.22]],iron,'stone',16)
  if(bamboo){
    m.lathe(x,1.46,0,[[.54,0],[.54,.78],[.45,.78],[.45,.07]],elm,'wood',12)
    for(let j=-3;j<=3;j++)
      m.beam([x+.11*j,1.49,0],[x+.21*j,2.96+.12*Math.sin(j),.31],.077,.085,reed)
    for(const h of [1.55,2.08])n.lathe(x,h,0,[[.553,0],[.553,.071]],iron,'stone',12)
  }else{
    n.lathe(x,1.415,0,[[.5,0],[0,0]],rope,'glaze',12)
    n.beam([x-.13,1.43,.08],[x+.49,1.83,-.32],.052,.049,reed)
  }
  block(x,.11,1.53,1.71,bamboo?3.1:1.83,base)
}

function dining(m,n,block,x,y,meal){
  const top=table(m,x,y,0,1.82,.87)
  if(meal)for(const s of hands){
    const a=x+s*.45
    n.lathe(a,top,0,[[.095,0],[.19,.16],[.175,.16],[0,.118]],jade,'glaze',12)
    for(const k of hands)n.box(a+k*.017,top+.169,0,.018,.017,.48,reed)
  }else teaService(n,x,top,0)
  block(x,0,1.82,.88,top+.28,y)
  for(const s of hands){
    m.box(x,y+.43,s*1.07,1.58,.1,.4,elm)
    for(const k of hands)m.box(x+k*.66,y+.19,s*1.07,.125,.38,.32,oak)
    block(x,s*1.07,1.58,.4,y+.48,y)
  }
}

function shoes(m,n,block,x){
  for(const s of hands)m.box(x+s*.76,1.08,-.45,.105,1.88,.46,oak)
  for(let j=0;j<4;j++){
    const y=.28+j*.48
    m.box(x,y,-.45,1.67,.071,.51,elm)
    for(let i=0;i<6;i++){
      const u=x+(i-2.5)*.217
      n.box(u,y+.073,-.41,.15,.073,.363,j%2?reed:oak)
      for(const s of hands)n.beam([u+.073*s,y+.1,-.43],[u,y+.22,-.316],.032,.056,straw)
    }
  }
  block(x,-.43,1.68,.57,2.04,base)
}

export function westTowWork(m,n,block,{use,w,h}){
  const u=w*.32
  if(use==='barrow'||use==='relay')barrow(m,n,block,-u)
  if(use==='sling')cradle(m,n,block,-u,h)
  if(['sling','barrow','case'].includes(use))chest(m,n,block,u,base,0,use==='case'?3:2)
  if(use==='case'||use==='parcel'){
    chest(m,n,block,-u,base,-1,2)
    chest(m,n,block,-u,base,.63,1)
  }
  if(use==='parcel'||use==='relay'){
    for(const z of [-1.51,0,1.51])chest(m,n,block,-u,3.34,z,z===0?3:2)
    const top=table(m,-1.47,3.34,0,1.54,.93)
    for(let j=0;j<7;j++)n.box(-1.73,top+.034+j*.065,0,.62,.064,.5,j%2?jade:rope,'paper')
    block(-1.47,0,1.54,.93,top+.46,3.34)
  }
  if(use==='canopy'){
    former(m,n,block,-u)
    matFrame(m,n,block,-u,3.34)
    bundles(m,n,block,-1.43,3.34,2)
  }
  if(use==='loft'||use==='mat'){
    matFrame(m,n,block,-u,base)
    if(use==='loft')bundles(m,n,block,-u,3.34,4)
    else bundles(m,n,block,u,base,2)
  }
  if(use==='split'||use==='steam'||use==='clogs')splitBench(m,n,block,u)
  if(use==='split')bundles(m,n,block,-u,base,3)
  if(use==='steam')stove(m,n,block,-u,true)
  if(use==='clogs')shoes(m,n,block,-u)
  if(use==='meal')stove(m,n,block,u,false)
  if(['hostel','meal','rest'].includes(use))dining(m,n,block,-u,base,use==='meal')
  if(use==='rest')dining(m,n,block,u,base,false)
  if(use==='hostel'){
    dining(m,n,block,2.42,3.34,false)
    for(const x of [1.98,4.39]){
      m.box(x,6.79,0,1.78,.5,3.74,oak)
      m.box(x,7.1,0,1.74,.12,3.7,reed,'loom')
      n.box(x,7.28,-1.37,1.27,.24,.41,rope,'loom')
      n.box(x,7.31,1.22,1.73,.3,1.07,jade,'loom')
      block(x,0,1.78,3.74,7.46,6.54)
      for(const s of hands)m.box(x+.86,7.85,s*1.77,.11,2.62,.11,elm)
      m.box(x+.86,8.32,0,.057,1.65,3.51,rope,'loom')
      block(x+.86,0,.11,3.64,9.16,6.54)
    }
  }
}
