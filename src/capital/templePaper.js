// The trade comes from the Xiangguo market account. The two street lots
// and their interiors are fictional. Local +Z looks out toward the river.
import {books,brushRack} from './wares.js'
import {silkLamp} from '../architecture/silkLamp.js'

const oak=0x825337,ebony=0x372322,reed=0xd9b980,ink=0x29252a,celadon=0x76968d
function inkCases(m,x,y,z,n){
  for(let i=0;i<n;i++){
    const u=x+.21*i
    m.box(u,y+.034,z,.192,.068,.386,i%2?oak:ebony)
    m.box(u,y+.092,z,.134,.05,.327,ink)
    m.box(u,y+.119,z+.064,.082,.006,.076,i%3?0xaa773e:0x985141)
  }
}
// Bristle pressure tapers along each ink test. Leave space for the wrist.
function testStroke(m,x,z,dx,dz,r,colour){
  let a,b
  for(let i=0;i<=12;i++){
    const t=i/12,w=r*(.06+Math.sin(Math.PI*Math.pow(t,.64)))*(i===12?.1:1)
    const u=x+dx*t+.024*Math.sin(t*4.1),v=z+dz*t
    const c=[u-w,1.087,v],d=[u+w,1.087,v]
    if(i)m.quad('fibrePaper',colour,c,d,b,a)
    a=c;b=d
  }
}
function writing(m,table){
  // The customer tests ink on the west side. The east shelf holds boxed sticks.
  table(m,-1.9,-3.91,3.23,1.25)
  brushRack(m,-2.86,-4.24)
  m.box(-1.6,1.076,-3.78,1.176,.018,.742,0xdac497,'fibrePaper')
  testStroke(m,-1.28,-4.07,-.139,.506,.019,ink)
  testStroke(m,-1.39,-4.01,.104,.354,.012,0x493b30)
  testStroke(m,-1.64,-3.97,-.226,.368,.027,ink)
  testStroke(m,-1.94,-4.06,-.069,.466,.038,0x655648)
  inkCases(m,-3.23,1.066,-3.655,3)
  m.lathe(-.679,1.066,-3.63,[[.192,0],[.207,.065],[.19,.092],[.142,.093],[.13,.069],[0,.069]],0x494549,'stone',16)
  m.lathe(-.679,1.136,-3.63,[[.13,0],[0,.002]],0x211f22,'glaze',16)
  m.lathe(-.64,1.066,-4.23,[[.091,0],[.134,.15],[.11,.18],[.09,.17],[0,.11]],celadon,'glaze',14)
  m.beam([-2.3,1.087,-4.15],[-2.285,1.087,-3.58],.038,.036,reed,'wood',true)
  m.beam([-2.285,1.087,-3.58],[-2.28,1.087,-3.46],.042,.029,ink,'wood',true)
  table(m,2.434,-4.46,1.44,2.13)
  for(let j=0;j<4;j++)inkCases(m,1.964,1.066,-5.19+.48*j,5-j%2)
  // Drying rails and storage drawers occupy the back wall.
  for(const x of [-2.83,-.7,1.43]){
    m.box(x,.679,-6.12,2.095,.842,.744,ebony)
    for(const d of [-.67,0,.67])for(let j=0;j<3;j++){
      const y=.446+j*.244
      m.box(x+d,y,-5.73,.619,.218,.055,oak)
      m.box(x+d,y,-5.685,.106,.035,.047,reed)
    }
    m.box(x,2.539,-6.04,2.13,.085,.115,oak)
    for(const d of [-1,1])m.box(x+d,1.81,-6.08,.081,1.476,.097,ebony)
    if(x>0){
      for(let j=0;j<3;j++){
        const y=1.36+j*.388
        m.box(x,y,-6.105,1.926,.052,.51,oak)
        for(let k=0;k<3;k++)books(m,x-.596+k*.594,-6.059,2+(j+k)%3,y+.026)
      }
      continue
    }
    for(let k=-5;k<=5;k++){
      if(x< -2?k===0||k===1:k===-4||k===3||k===4)continue
      const u=x+k*.161,v=1.766+.036*((k+5)%4)+(x< -2?.24:0)
      m.box(u,2.451,-6.015,.012,.172,.012,reed)
      m.beam([u,2.394,-6],[u,v,-6],.031,.032,k%3?oak:reed,'wood',true)
      m.lathe(u,v,-6,[[0,-.134],[.041,-.052],[.027,.019]],k%4?0xdcc290:ink,'fibrePaper',8)
      m.box(u,v+.041,-6,.06,.058,.06,ink)
    }
  }
  silkLamp(m,-1.27,3.16,-3.62,.68)
}
function bookshop(m,table,scroll,rolls){
  // Keep the main reading aisle to the left of the open album.
  for(const x of [-3.34,-1.29]){
    m.box(x,1.45,-6.462,2.038,2.34,.066,oak)
    for(const d of [-.98,.98])m.box(x+d,1.472,-6.156,.096,2.423,.697,ebony)
    for(let j=0;j<5;j++){
      const y=.344+j*.55
      m.box(x,y,-6.156,2.038,.067,.675,oak)
      if(j<4)for(let k=-1;k<=1;k++)books(m,x+k*.612,-6.036,2+((k+1+j*3+(x<-2?1:0))%5),y+.034)
    }
    m.box(x,2.678,-6.145,2.09,.092,.765,ebony)
  }
  table(m,1.645,-3.865,3.22,1.28)
  books(m,2.817,-4.044,4)
  books(m,.486,-4.105,2)
  m.box(1.61,1.08,-3.776,1.49,.028,.853,ebony)
  for(const s of [-1,1]){
    const x=1.61+s*.36
    for(let j=0;j<5;j++)m.box(x,1.099+j*.012,-3.776,.704-j*.004,.011,.795-j*.003,j%2?0xd6bd89:0xe2cfa2,'fibrePaper')
    m.quad('scroll',0xede0bf,[x-.31,1.162,-3.43],[x+.31,1.162,-3.43],[x+.31,1.162,-4.116],[x-.31,1.162,-4.116],s<0?[.03,.345,.49,.65]:[.49,.345,.97,.65])
  }
  for(const [x,i] of [[.61,1],[4.07,2]])scroll(m,x,-6.506,1.792,.812,2.07,i)
  table(m,-3.73,-3.373,1.34,1.515)
  rolls(m,-4.17,1.066,-3.787,7)
  books(m,-3.74,-3.025,2)
  for(const x of [-2.846,2.924])silkLamp(m,x,3.17,-3.151,.58)
}
export function templeInterior(m,kind,table,scroll,rolls){
  if(kind==='ink')writing(m,table)
  else bookshop(m,table,scroll,rolls)
}
export function templeFurniture(kind,block){
  if(kind==='ink'){
    block(-1.9,-3.91,3.23,1.25,1.24)
    block(2.434,-4.46,1.44,2.13,1.22)
    block(-.7,-6.12,6.36,.9,2.59)
  }else{
    block(-2.315,-6.156,4.14,.77,2.73)
    block(1.645,-3.865,3.22,1.28,1.37)
    block(-3.73,-3.373,1.34,1.515,1.74)
  }
}
