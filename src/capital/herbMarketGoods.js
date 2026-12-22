import {table,teaService} from '../architecture/shops.js'
import {volumes} from '../architecture/sanctuary.js'

const walnut=0x4a2d23,oak=0x8e5636,straw=0xc9a064,jade=0x618276,red=0xab4231
const paper=0xead7ad,brass=0xc1964b,stone=0x999384,ink=0x2e3937,both=[-1,1]
const stock=[0xc49145,0x799449,0xbd4d28,0xe4c488]

function pot(n,x,y,z,r,tint){
  n.lathe(x,y,z,[[.66,0],[1,.69],[.98,1.37],[.62,1.74],[.62,1.9],[.75,1.92],[.75,2],[.26,2.15],[.26,2.31],[0,2.31]]
    .map(([u,v])=>[u*r,v*r]),tint,'glaze',10)
  n.lathe(x,y,z,[[1.01*r,.89*r],[1.01*r,1.18*r]],paper,'glaze',10)
}
function packet(n,x,y,z){
  n.box(x,y+.071,z,.42,.142,.35,paper,'fibrePaper')
  for(const s of both)n.beam([x+s*.21,y+.14,z],[x,y+.19,z],.35,.018,0xd6b888,'fibrePaper',true)
  n.box(x,y+.1,z,.019,.2,.363,walnut)
  n.box(x,y+.118,z,.439,.097,.019,walnut)
  n.box(x,y+.207,z,.078,.019,.061,red)
}
function scale(m,n,x,y,z){
  m.box(x,y+.048,z,.51,.096,.37,walnut)
  m.box(x,y+.53,z,.056,.97,.063,oak)
  m.beam([x-.78,y+.85,z+.07],[x+.78,y+.99,z+.07],.041,.045,brass,'stone',true)
  n.box(x,y+.93,z+.09,.025,.19,.055,red)
  for(const s of both){
    const a=x+s*.66,b=y+.32+s*.06,v=z+.07
    n.lathe(a,b,v,[[.108,0],[.245,.084],[.245,.106],[.22,.096],[0,.033]],brass,'glaze',12)
    for(let j=0;j<3;j++){
      const t=j*Math.PI*2/3
      n.beam([a,b+.606,v],[a+.232*Math.sin(t),b+.092,v+.232*Math.cos(t)],.013,.013,walnut)
    }
    if(s>0)n.lathe(a,b+.035,v,[[.084,0],[.062,.142],[.03,.15],[.044,.192],[0,.2]],ink,'stone',8)
    else for(let i=-2;i<=2;i++)n.box(a+i*.05,b+.074,v,.046,.05,.21,straw)
  }
}

// Repeat the old charity hall's tied gourd over the two counter windows.
function sign(m,x,y,z){
  m.box(x,y,z-.29,.094,.091,.79,walnut)
  m.box(x,y-.23,z,.035,.46,.035,ink)
  m.lathe(x,y-1.49,z,[[0,0],[.24,.04],[.32,.26],[.29,.45],[.12,.62],[.2,.8],[.16,.95],[.058,1.03],[.063,1.14],[0,1.14]],brass,'glaze',12)
  m.lathe(x,y-.901,z,[[.157,0],[.157,.083]],red,'wood',10)
  for(const s of both)m.beam([x,y-.85,z+.146],[x+s*.142,y-1.29,z+.317],.047,.047,red)
}

function cabinet({m,n,block},x){
  for(const out of [m,n])out.face(1,x,0)
  m.box(0,1.51,0,3.36,2.7,.69,walnut)
  for(const t of both)m.box(0,1.51+t*1.29,0,3.51,.136,.94,oak)
  for(let j=0;j<5;j++)for(let k=0;k<6;k++){
    const a=(j-2)*.635,b=.514+k*.4,open=j===1&&k===2
    const front=open?.872:.438
    if(open){
      m.box(a,b-.158,.6,.58,.051,.49,oak)
      for(const t of both)m.box(a+t*.28,b,.6,.036,.32,.49,oak)
      for(let i=-2;i<=2;i++)n.box(a+i*.092,b+.077,.62,.081,.138,.25,straw)
    }
    m.box(a,b,front-.052,.602,.366,.104,(j+k)%2?oak:0x7c422b)
    n.panel('medicineTags',a+.152,b,front+.005,.212,.19,0xffffff,
      [(144*j+4)/768,1-(128*k+124)/768,(144*j+140)/768,1-(128*k+4)/768])
    n.box(a-.115,b+.021,front+.036,.07,.062,.072,brass,'stone')
    n.box(a-.115,b-.038,front+.076,.128,.064,.025,brass,'stone')
  }
  for(const out of [m,n])out.face(0)
  block(x,0,.94,3.51,2.87,.16)
  block(x+.66,.635,.46,.61,1.51,1.12)
}

function tray(n,x,y,z,r,i){
  n.lathe(x,y,z,[[0,0],[r*.94,0],[r,.103],[r*.95,.114],[r*.9,.056],[0,.056]],straw,'wood',12)
  n.lathe(x,y,z,[[r*.9,.055],[r*.64,.115],[0,.136]],stock[i%4],'wood',12)
  for(let j=0;j<13;j++){
    const a=j*2.4,k=r*Math.sqrt(j/23)
    n.box(x+k*Math.sin(a),y+.131-j*.002,z+k*Math.cos(a),.054,.032,.087,j%4?stock[i%4]:stock[(i+1)%4])
  }
}
function desk({m,block},x,y,z,h){
  const top=table(m,x,y,z,2.06,1.14)
  block(x,z,2.06,1.14,top+h,y)
  return top
}
function casebook(n,x,y,z){
  n.box(x,y+.026,z,.93,.052,.73,paper,'fibrePaper')
  for(let i=0;i<10;i++){
    const u=x-.356+i*.078
    for(let j=0;j<4;j++)n.box(u,y+.056,z-.252+j*.128,.019,.005,.052+.047*Math.sin(i+j)**2,ink)
  }
  n.box(x+.29,y+.058,z+.248,.106,.008,.111,red)
  n.box(x-.69,y+.036,z,.276,.072,.38,ink,'stone')
  n.beam([x-.78,y+.088,z+.109],[x-.12,y+.088,z+.376],.033,.031,oak)
}
function mortar(n,x,y,z){
  n.lathe(x,y,z,[[.24,0],[.36,.16],[.38,.33],[.29,.36],[.25,.22],[0,.13]],stone,'stone',12)
  n.beam([x,y+.16,z],[x+.31,y+.81,z-.18],.117,.126,walnut,'wood',true)
}
function drying({m,n,block},x,z,i){
  for(const s of both)for(const t of both)m.box(x+s*.75,1.06,z+t*.348,.066,1.8,.066,oak)
  for(let j=0;j<3;j++){
    const h=.58+j*.571
    m.box(x,h-.041,z,1.66,.082,.854,oak)
    for(const t of both)tray(n,x+t*.39,h,z,.362,i+j+(t>0?1:0))
  }
  block(x,z,1.66,.854,1.96,.16)
}

export function furnish(work,l){
  const {m,n,block}=work,{key,d,pitch,deck:[base,upper]}=l
  if(l.publicShop){
    const z=d/2
    sign(m,pitch,l.roof.eave-.48,z+.55)
    if(key==='scale')scale(m,n,-pitch,1.096,z)
    for(let j=-1;j<=1;j++)packet(n,pitch+j*.59,1.096,z)
    block(pitch,z,1.68,.41,1.32,1.09)
    if(key==='scale'){
      block(-pitch,z,1.91,.64,2.14,1.09)
      for(let j=-1;j<=1;j++)pot(n,pitch+.66*j,1.096,z-.24,.075,j===0?jade:red)
    }
    const x=key==='scale'?pitch:-pitch,y=desk(work,x,base,0,.56)
    for(let i=-1;i<=1;i++)pot(n,x+i*.62,y,0,.203,[jade,0xb07243,ink][i+1])
  }else if(key==='chest'){
    cabinet(work,-3.76)
    const y=desk(work,-2.96,upper,0,.38)
    for(let j=-1;j<=1;j++)tray(n,-2.96+j*.64,y,0,.305,j+1)
    for(const s of both){
      const a=desk(work,-2.94,base,s*2.86,.55)
      for(let i=-1;i<=1;i++)pot(n,-2.94+i*.62,a,s*2.86,.204,s===1?jade:0x875239)
    }
  }else if(key==='records'||key==='pulse'){
    const x=key==='pulse'?-2.55:-2.96,y=desk(work,x,base,0,.32)
    casebook(n,x,y,0)
    volumes(n,x+.68,y,0,3,jade)
    if(key==='records'){
      for(const t of both)m.box(3+t*1.12,1.37,0,.109,2.42,.71,walnut)
      for(let j=0;j<5;j++){
        const h=.37+j*.51
        m.box(3,h,0,2.27,.078,.72,oak)
        for(let i=-1;i<=1;i++)volumes(n,3+i*.67,h+.039,0,2+(i+j+1)%3,i?jade:ink)
      }
      block(3,0,2.37,.73,2.91,base)
    }else{
      m.box(2.57,.435,0,1.53,.55,3.52,oak)
      m.box(2.57,.757,0,1.46,.094,3.42,0xb9ad87,'loom')
      m.box(2.57,.93,-1.29,.85,.252,.44,jade,'loom')
      block(2.57,0,1.53,3.52,1.06,base)
    }
  }else if(key==='wash'){
    for(const t of both){
      const x=t*2.04,z=-1.38
      m.lathe(x,.16,z,[[.41,0],[.512,.15],[.56,.76],[.48,.799],[.432,.34],[0,.34]],stone,'stone',12)
      n.lathe(x,.16,z,[[.46,.671],[0,.671]],jade,'glaze',12)
      for(let j=-2;j<=2;j++)n.beam([x+j*.067,.87,z-.21],[x+j*.092,.964,z+.29],.061,.066,straw)
      block(x,z,1.12,1.12,1,base)
    }
  }else if(key==='fire'){
    const x=-2.64
    m.box(x,.574,0,1.79,.828,1.61,0x72665b,'stone')
    m.box(x,.531,.811,.88,.5,.04,ink)
    for(let j=-2;j<=2;j++)n.box(x+j*.137,.45,.87,.111,.105,.31,j%2?red:walnut)
    m.lathe(x,.88,0,[[.33,0],[.651,.29],[.67,.36],[.611,.362],[.39,.143],[0,.136]],ink,'stone',16)
    tray(n,x,1.02,0,.42,1)
    n.beam([x,1.18,0],[x-.88,1.68,.61],.068,.069,oak)
    block(x,0,1.79,1.97,1.42,base)
    const y=desk(work,2.61,base,0,.87)
    mortar(n,2.61,y,0)
  }else if(key==='slice'){
    const x=-2.49,y=desk(work,x,base,0,.67)
    m.box(x,y+.064,0,1.77,.128,.77,straw)
    for(let j=0;j<5;j++)n.box(x-.42,y+.177,j*.116-.238,.746,.085,.081,oak)
    n.beam([x,y+.173,-.34],[x,y+.47,.4],.065,.206,ink,'stone',true)
    n.beam([x,y+.47,.4],[x,y+.611,.73],.084,.089,walnut,'wood',true)
    tray(n,x+.527,y+.128,0,.296,3)
    drying(work,2.63,-.87,3)
    for(const s of both)packet(n,-pitch+s*.35,1.096,d/2)
  }else if(key==='dry'){
    for(const s of both)for(const t of both)drying(work,s*2.67,t*1.31,s+t+2)
  }else if(key==='pill'){
    const x=-2.39,y=desk(work,x,base,0,.85)
    mortar(n,x,y,0)
    for(let j=0;j<4;j++)for(let k=0;k<6;k++)
      n.lathe(x+.51+j*.119,y,k*.126-.31,[[.038,0],[.047,.041],[.031,.082],[0,.092]],0x603425,'wood',6)
    const h=desk(work,2.37,base,0,.42)
    teaService(n,2.37,h,0)
  }
}

const varieties={
  mallow:[0x688042,0xce94a2,.86],peony:[0x486939,0xaf3842,.68],
  mint:[0x5e914e,0xc4b0cc,.49],safflower:[0x778444,0xe47633,.76],
  iris:[0x396d51,0x8e8bc8,.79],wort:[0x86905c,0xe5c36d,.61]
}
export function plant({m,n,far,block},{key,w,d}){
  const [leaf,bloom,height]=varieties[key]
  for(const out of [m,far]){
    out.box(0,.065,0,w,.42,d,stone,'stone')
    out.box(0,.287,0,w-.17,.046,d-.17,0x5c4432,'stone')
  }
  for(let i=0;i<10;i++){
    const x=(i%5-2)*.442+.055*Math.sin(i*5),z=(i<5?-.24:.24)+.051*Math.cos(i)
    const y=.31+height*(.82+.18*Math.cos(i*4))
    m.box(x,(y+.31)/2,z,.027,y-.31,.027,leaf)
    for(let j=0;j<7;j++){
      const a=i+j*2.4,b=.36+j*(y-.38)/10,l=.22+.057*Math.sin(i+j)
      const u=Math.cos(a),v=Math.sin(a),r=key==='iris'?.027:.068
      const p=[x,b,z],q=[x+u*l,b+(key==='iris'?.33:.139),z+v*l]
      const side=t=>[x+u*l*.53+t*v*r,b+.135,z+v*l*.53-t*u*r]
      m.quad('wood',leaf,p,side(-1),q,side(1))
      m.quad('wood',0x678247,p,side(1),q,side(-1))
    }
    if(i%3===1)continue
    n.lathe(x,y-.023,z,[[.029,0],[.098,.069],[.074,.109],[0,.082]],bloom,'wood',7)
    n.lathe(x,y+.069,z,[[.049,0],[0,.052]],straw,'wood',6)
  }
  block(0,0,w,d,.31+height)
}
