import {templeInterior,templeFurniture} from './templePaper.js'
import {silkLamp} from '../architecture/silkLamp.js'

// Four surveyed paper and ink shops. Local +z faces the street, y=0 is paving.
// Keep the side bay, commissioned sign and roof tied to the original lot.
export function paperRoom(plot){
  if(!plot?.shop)return
  if(plot.id===2164414609&&plot.trade==='筆墨')return 'ink'
  if(plot.id===1643658010&&plot.trade==='書畫')return 'books'
  if(plot.trade!=='紙畫')return
  if(plot.id===3859594114)return 'gallery'
  if(plot.id===3035419196)return 'mounting'
}

const dark=0x462b20,oak=0x855133,elm=0xa16a40,ink=0x303531,flax=0xe2c89c
const signs=[-1,1]
export function scroll(m,x,z,y,w,h,i){
  m.box(x,y,z,w,h,.045,[0x634435,0x43544a,0x75553c][i])
  m.panel('scroll',x,y,z+.026,w*.83,h*.8,0xf3dfbb,[.025,i/3+.008,.975,(i+1)/3-.008])
  for(const s of signs)m.beam([x-w*.5-.063,y+s*h*.49,z],[x+w*.5+.063,y+s*h*.49,z],.048,.053,dark,'wood',true)
}
function rolls(m,x,y,z,n){
  for(let i=0;i<n;i++){
    const u=x+i*.129,h=.42+.057*((i*3)%5)
    m.lathe(u,y,z,[[.057,0],[.057,h],[.015,h],[.015,h+.034],[0,h+.034]],i%2?flax:0xc5ac7a,'fibrePaper',10)
    m.lathe(u,y+h*.45,z,[[.059,0],[.059,.034]],i%3?ink:0x92442d,'wood',10)
  }
}

function gallery(m,table){
  // Left-hand viewing table with a partially opened handscroll.
  table(m,-2.59,-3.66,2.52,1.03)
  m.box(-2.59,1.072,-3.66,2.094,.012,.704,flax,'fibrePaper')
  m.quad('scroll',0xf5e5c3,[-3.49,1.08,-3.39],[-1.69,1.08,-3.39],[-1.69,1.08,-3.93],[-3.49,1.08,-3.93],[.03,.34,.96,.657])
  for(const s of signs){
    const x=-2.59+s*.999
    m.beam([x,1.144,-4.11],[x,1.144,-3.21],.063,.063,dark,'wood',true)
    m.beam([x,1.144,-4],[x,1.144,-3.32],.129,.126,flax,'fibrePaper',true)
  }
  // Right-hand stock press, divided by format.
  for(const x of [2.51,3.34,4.17])m.box(x,1.46,-5.68,.089,2.44,.63,dark)
  for(let j=0;j<4;j++){
    const y=.345+.752*j
    m.box(3.34,y,-5.68,1.82,.066,.67,oak)
    if(j<3)rolls(m,2.69,y+.034,-5.56,4+j)
    if(j<3)for(let k=0;k<=j+2;k++){
      m.box(3.76,y+.069+k*.071,-5.57,.607,.066,.37,flax,'fibrePaper')
      m.box(3.76,y+.104+k*.071,-5.57,.625,.012,.382,k%2?ink:0x704232)
    }
  }
}
function mounting(m,table){
  // Right-hand preparation table, sheets, paste basin, flat brush and ruler.
  table(m,1.67,-3.94,3.66,1.33)
  for(let i=0;i<4;i++)m.box(1.31+.013*i,1.076+i*.012,-3.98,2.23,.012,1.016,flax,'fibrePaper')
  m.box(1.29,1.13,-4.354,2.39,.029,.075,elm)
  m.lathe(2.966,1.066,-4.16,[[.134,0],[.246,.15],[.239,.173],[.205,.132],[0,.123]],0x7b9481,'glaze',18)
  m.lathe(2.966,1.198,-4.16,[[.19,0],[0,.001]],0xd6c6a5,'fibrePaper',18)
  m.box(2.17,1.148,-3.838,.102,.036,.33,oak)
  m.box(2.17,1.148,-3.634,.27,.042,.093,dark)
  m.box(2.17,1.143,-3.533,.259,.028,.124,0xba884d,'fibrePaper')
  // A narrow printed strip is being squared on the backing. Keep the
  // paste brush, straightedge and two corner weights outside the image.
  m.quad('scroll',0xe7d0ae,[.402,1.121,-3.62],[1.904,1.121,-3.62],
    [1.904,1.121,-4.24],[.402,1.121,-4.24],[.04,.672,.96,.989])
  for(const x of [.321,1.983]){
    m.box(x,1.126,-3.93,.067,.012,.724,ink)
    m.box(x,1.15,-3.93,.056,.036,.192,0x687e71,'stone')
  }
  for(let i=0;i<10;i++)m.box(.274+i*.20,1.147,-4.366,.008,.006,i%2?.032:.05,ink)
  // Three framed drying boards have exposed feet and a lower cross rail.
  for(let i=0;i<3;i++){
    const x=2.79-i*1.813
    for(const s of signs){
      m.box(x+s*.834,1.526,-6.19,.091,2.572,.086,dark)
      m.box(x+s*.834,.298,-6.19,.12,.116,.55,oak)
      m.box(x,1.68+s*1.04,-6.17,1.694,.088,.086,oak)
    }
    m.box(x,1.68,-6.18,1.604,2.06,.048,elm)
    if(i!==1){
      m.panel('fibrePaper',x,1.68,-6.15,1.387,1.888,flax,[0,0,1,1])
      // One board holds bare sizing paper, the other the mounted sheet.
      for(const s of signs){
        m.box(x+s*.539,2.651,-6.126,.085,.189,.064,dark)
        m.box(x+s*.539,2.672,-6.09,.055,.03,.017,elm)
      }
      if(i===0){
        m.box(x,1.699,-6.135,1.151,1.619,.024,0x47554e)
        m.panel('scroll',x,1.699,-6.12,.946,1.289,0xf3dfbb,[.025,.008,.975,.325])
      }
    }
    else scroll(m,x,-6.11,1.68,1.18,1.858,2)
  }
  table(m,-3.47,-4.74,1.36,.81)
  rolls(m,-3.931,1.067,-4.76,8)
}

// The narrow cupboards are on the shopkeeper's side of each display.
// All drawers remain inside the solid counter footprint.
export function cupboard(m,w,shop,side){
  for(const sign of signs){
    m.box(sign*(w/2-.042),1.47,.014,.095,2.32,.081,dark)
    m.box(0,1.47+sign*1.11,.014,w,.109,.081,dark)
  }
  m.box(0,1.47,.055,w,.107,.121,oak)
  if(shop==='gallery'||shop==='books'){
    for(let j=-1;j<=1;j++){
      const x=j*w/3.31
      for(let k=0;k<3;k++){
        const y=.59+k*.312
        m.box(x,y,.034,w/3.36,.284,.085,k===1?oak:0x68402d)
        m.box(x,y,.089,.118,.041,.057,elm)
      }
      m.box(x,2.016,.019,w/3.38,.934,.041,dark)
      m.panel('scroll',x,2.016,.045,w/4.29,.79,flax,[.05,.009+(j+1)/3,.95,(j+2)/3-.009])
    }
  }else{
    for(const sign of signs){
      m.box(sign*w*.24,.931,.04,w*.449,.917,.069,oak)
      m.box(sign*.085,.923,.097,.056,.179,.06,elm)
    }
    // Flat paste brushes drying handle-up on pegs.
    for(let j=-2;j<=2;j++){
      const x=j*w*.165,y=1.85+.051*Math.sin(j+side)
      m.box(x,2.339,.058,.047,.048,.136,dark)
      m.box(x,(2.38+y)/2,.079,.072,2.38-y,.041,j%2?oak:elm)
      m.box(x,y,.079,.218,.076,.057,ink)
      m.box(x,y-.092,.079,.205,.121,.051,flax,'fibrePaper')
    }
  }
}
export function paperInterior(m,shop,table){
  if(shop==='books'||shop==='ink')return templeInterior(m,shop,table,scroll,rolls)
  silkLamp(m,shop==='gallery'?-2.64:1.78,3.15,-2.93,.74)
  if(shop==='gallery')gallery(m,table)
  else mounting(m,table)
}

export function paperFurniture(shop,block){
  if(shop==='books'||shop==='ink')templeFurniture(shop,block)
  else if(shop==='gallery'){
    block(-2.59,-3.66,2.52,1.03,1.215)
    block(3.34,-5.68,1.82,.67,2.68)
  }else{
    block(1.67,-3.94,3.66,1.33,1.31)
    block(.977,-6.19,5.45,.55,2.82)
    block(-3.47,-4.74,1.36,.81,1.77)
  }
}
