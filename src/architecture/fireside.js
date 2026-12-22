import {rng} from '../craft.js'

const {sin,cos,PI}=Math, tau=PI*2
const wood='detail:wood',glaze='detail:glaze',dough='detail:dough'
const clay=0x513127,scorch=0x302722,split=0xefbb70,reed=0x995429

// Retain the same footprint, but cut the two fireboxes back into the front
// course so the firewood disappears into the stove even from an oblique angle.
export function stove(m,x,z){
  const rand=rng(144)
  m.box(x,.443,z-.13,2.36,.878,.689,0x534237,'stone')
  m.box(x,.07,z+.32,2.37,.14,.336,0x6b5b4f,'stone')
  const brick=(cx,w,j)=>{
    const n=Math.ceil(w/.37)
    for(let k=0;k<n;k++){
      const tone=[0x91715a,0x856958,0x836252,0x795f52,0x8b7766][Math.floor(rand()*5)]
      m.box(x+cx+w*((k+.5)/n-.5),.2+j*.123,z+.344,w/n-.007,.119,.287+rand()*.011,tone,'stone')
    }
  }
  for(let j=0;j<6;j++){
    if(j<4){
      for(const s of [-1,1])brick(.996*s,.367,j)
      brick(0,.744,j)
    }else brick(0,2.372,j)
  }
  m.box(x,.913,z,2.46,.088,1.013,0x59493e,'stone')
  for(const s of [-1,1]){
    const u=x+.593*s
    m.box(u,.97,z,1.18,.054,.99,0x827266,'stone')
    m.box(u,.373,z+.218,.435,.46,.02,0x1d100b)
    m.box(u,.323,z+.239,.398,.286,.018,0x8f2207,'detail:coals')
    m.panel('detail:embers',u,.237,z+.548,.684,.371,0xffffff)
    for(let i=0;i<34;i++){
      const d=.38*(rand()-.5)
      const h=.021+rand()*.044,r=.016+rand()*.023
      m.lathe(u+d,.14+rand()*.027,z+.32+rand()*.158,[[r*.86,0],[r,h*.47],[r*.57,h],[0,h]],
        [0xff941a,0xe93a07,0x75210a,0x45221c,0xa02a0e][i%5],'detail:coals',5)
    }
    for(let i=0;i<5;i++){
      const d=(i-2)*.074
      m.beam([u+d*.71,.263,z+.26],[u+d,.24+rand()*.065,z+.48+.055*rand()],.066,.066,i%2?0x563122:0x33251d,wood,true)
    }
    for(let k=0;k<3;k++)m.box(u,.39+k*.061,z+.366,.435,.022,.251,scorch,'detail:stone')
  }
}

export function contact(m,x,y,z,r){
  const h=y+.002
  m.quad('detail:contact',0xffffff,[x-r,h,z+r],[x+r,h,z+r],[x+r,h,z-r],[x-r,h,z-r])
}

export function earthenPot(m,x,y,z,r){
  contact(m,x,y,z,r*1.16)
  const shape=p=>p.map(([u,h])=>[u*r,h*r])
  m.lathe(x,y,z,shape([[.57,0],[.65,.03],[.89,.29],[.98,.51],[1,.68],[.965,.873],[.895,.988],[.739,1.078],[.739,1.111],[.814,1.13],[.814,1.18],[.686,1.18],[.67,1.08],[0,1.05]]),clay,'glaze',40)
  m.lathe(x,y,z,shape([[.81,1.131],[.838,1.144],[.838,1.174],[.81,1.185]]),0xb97c4a,glaze,40)
  m.lathe(x,y,z,shape([[.76,1.177],[.77,1.22],[.63,1.256],[.37,1.35],[.15,1.37],[0,1.37]]),0x573629,'glaze',36)
  m.lathe(x,y,z,shape([[.1,1.36],[.087,1.415],[.171,1.456],[.166,1.515],[.13,1.535],[0,1.535]]),scorch,'glaze',28)
  for(const [radius,h] of [[.995,.57],[1,.654],[1,.716],[.498,1.304],[.348,1.35]]){
    m.lathe(x,y,z,shape([[radius,h],[radius+.01,h+.013],[radius,h+.03]]),0xa77851,glaze,40)
  }
  for(const s of [-1,1]){
    const point=a=>[x+s*r*(.904+.32*sin(a)),y+r*(.787+.13*sin(a)),z+.301*r*cos(a)]
    for(let j=0;j<10;j++)m.beam(point(PI*j/10),point(PI*(j+1)/10),r*.143,r*.145,clay,glaze)
  }
}

// Shared hand-formed pastry profile. Angular folds gather towards a pinched
// crown on steamed buns and form a fluted mould edge on festival cakes.
function pastry(m,x,y,z,size,turn,cake,col){
  const rings=cake?[[.91,0],[1,.11],[1,.78],[.94,.98],[.62,1],[0,1]]:
    [[.62,0],[.92,.22],[1,.45],[.94,.62],[.73,.8],[.35,.96],[.16,1],[0,.89]]
  const steps=cake?20:36
  const pt=(j,k)=>{
    const [width,h]=rings[k],a=j*tau/steps+turn+.52*h
    const fold=cos(j*tau*(cake?10:12)/steps)
    const r=width*size*(1+fold*(cake?.046:.117*h**3))
    return [x+r*sin(a),y+h*size*(cake?.895:1.48)*(1+.038*fold*h*width),z+r*cos(a)]
  }
  let prev=Array.from({length:steps},(_,i)=>pt(i,0))
  for(let k=1;k<rings.length;k++){
    const next=Array.from({length:steps},(_,i)=>pt(i,k))
    for(let i=0;i<steps;i++){
      const j=(i+1)%steps
      m.quad(dough,col,prev[i],prev[j],next[j],next[i],undefined,k===1?.69:1)
    }
    prev=next
  }
}

export function festivalCake(m,x,y,z,turn,col){
  pastry(m,x,y,z,.074,turn,true,col)
  for(let i=0;i<5;i++){
    const a=turn+i*tau/5
    m.lathe(x+.028*sin(a),y+.065,z+.028*cos(a),[[.011,0],[.012,.005],[0,.009]],0xca7134,dough,6)
  }
  m.lathe(x,y+.065,z,[[.018,0],[.02,.01],[.013,.018],[0,.018]],0x922525,glaze,10)
}

export function steamer(m,x,y,z){
  contact(m,x,y,z,.49)
  for(let j=0;j<3;j++){
    const h=y+j*.161
    m.lathe(x,h,z,[[.384,0],[.401,.015],[.401,.155],[.38,.155],[.379,.085],[0,.085]],j%2?0xc18646:0xda9c55,'wood',48)
    for(const t of [.005,.131]){
      m.lathe(x,h+t,z,[[.4,0],[.414,.004],[.414,.028],[.405,.034],[.376,.034],[.376,0]],reed,wood,48)
      m.lathe(x,h+t+.013,z,[[.414,0],[.416,.006],[.414,.01]],split,wood,48)
    }
    for(let i=0;i<12;i++){
      const a=tau*(i+.32*j)/12
      const point=(v,dy)=>[x+.406*sin(a+v),h+dy,z+.406*cos(a+v)]
      for(const s of [-1,1])m.beam(point(.039*s,.029),point(-.039*s,.138),.008,.012,split,wood)
    }
  }
  for(let i=0;i<8;i++){
    const a=tau*i/7,r=i?.237:0
    pastry(m,x+r*sin(a),y+.407,z+r*cos(a),.095+.005*sin(i*11),a,false,0xffe1ad)
  }
}

export function soup(m,x,y,z){
  const r=rng(Math.round(1290+x*710))
  m.lathe(x,y,z,[[.14,0],[0,0]],0xa85c27,glaze,32)
  // Curved strips of dough break the surface; some ends dip into broth.
  for(let j=0;j<8;j++){
    const a=j*2.4,d=.083*Math.sqrt(j/8)
    const pt=(t,s)=>{
      const u=.054*t,v=.013*sin(5*t)+s*.009
      return [x+(d+v)*sin(a)+u*cos(a),y+.004+.006*cos(4*t+j),z+(d+v)*cos(a)-u*sin(a)]
    }
    for(let i=0;i<9;i++){
      const t=i/4.5-1,b=(i+1)/4.5-1
      m.quad(dough,0xffd181,pt(t,-1),pt(t,1),pt(b,1),pt(b,-1))
    }
  }
  for(let i=0;i<22;i++){
    const a=i*2.4,d=.113*Math.sqrt(r())
    m.box(x+d*sin(a),y+.011,z+d*cos(a),.012,.006,.017,i%4?0x60883a:0xb05b28,dough)
  }
}
